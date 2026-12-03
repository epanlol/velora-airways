
"use strict";

/* ==================================================
   VELORA AIRWAYS
   Passenger Details Controller
   ================================================== */

document.addEventListener("DOMContentLoaded", async () => {

    const engine = window.VeloraFlightEngine;

    const STORAGE_KEY = "veloraBookingDraft";

    const $ = id => document.getElementById(id);

    let booking = null;

    let submitting = false;


    /* 01. NATIONALITY OPTIONS
       ================================================== */

    const countryCodes = (
        "AF AL DZ AD AO AG AR AM AU AT AZ " +
        "BS BH BD BB BY BE BZ BJ BT BO BA BW BR BN BG BF BI " +
        "CV KH CM CA CF TD CL CN CO KM CG CD CR CI HR CU CY CZ " +
        "DK DJ DM DO EC EG SV GQ ER EE SZ ET " +
        "FJ FI FR GA GM GE DE GH GR GD GT GN GW GY " +
        "HT HN HK HU IS IN ID IR IQ IE IL IT JM JP JO " +
        "KZ KE KI KP KR KW KG LA LV LB LS LR LY LI LT LU " +
        "MO MG MW MY MV ML MT MH MR MU MX FM MD MC MN ME MA MZ MM " +
        "NA NR NP NL NZ NI NE NG MK NO OM " +
        "PK PW PS PA PG PY PE PH PL PT QA RO RU RW " +
        "KN LC VC WS SM ST SA SN RS SC SL SG SK SI SB SO ZA SS ES LK SD SR SE CH SY " +
        "TW TJ TZ TH TL TG TO TT TN TR TM TV " +
        "UG UA AE GB US UY UZ VU VA VE VN YE ZM ZW"
    ).split(/\s+/);

    const regionNames = new Intl.DisplayNames(
        ["en"],
        { type: "region" }
    );

    const countries = countryCodes.map(code => ({

        code,

        name: regionNames.of(code)

    })).sort((a, b) =>

        a.name.localeCompare(b.name, "en")

    );


    /* 02. GENERAL UTILITIES
       ================================================== */

    function setText(id, value) {

        const element = $(id);

        if (element) {
            element.textContent = value;
        }

    }

    function setField(container, field, value) {

        const element = container.querySelector(
            `[data-field="${field}"]`
        );

        if (element) {
            element.textContent = value;
        }

    }

    function getInput(card, field) {

        return card.querySelector(
            `[data-input="${field}"]`
        );

    }

    function formatDate(date, short = false) {

        if (!date) return "";

        return new Intl.DateTimeFormat("en-GB", {

            weekday: short ? "short" : "long",

            day: "numeric",

            month: short ? "short" : "long",

            year: "numeric",

            timeZone: "UTC"

        }).format(new Date(`${date}T00:00:00Z`));

    }

    function validDate(date) {

        if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {

            return false;

        }

        const timestamp = Date.parse(
            `${date}T00:00:00Z`
        );

        return Number.isFinite(timestamp) &&

            new Date(timestamp)
                .toISOString()
                .slice(0, 10) === date;

    }

    function getAge(birthDate, travelDate) {

        const birth = new Date(
            `${birthDate}T00:00:00Z`
        );

        const travel = new Date(
            `${travelDate}T00:00:00Z`
        );

        let age = travel.getUTCFullYear() -
            birth.getUTCFullYear();

        const monthDifference =
            travel.getUTCMonth() -
            birth.getUTCMonth();

        if (

            monthDifference < 0 ||

            (
                monthDifference === 0 &&
                travel.getUTCDate() < birth.getUTCDate()
            )

        ) {

            age--;

        }

        return age;

    }

    function cleanName(value) {

        return value.trim().replace(/\s+/g, " ");

    }

    function validName(value) {

        return (

            value.length <= 80 &&

            /\p{L}/u.test(value) &&

            /^[\p{L}\p{M}\s.'’\-]+$/u.test(value)

        );

    }

    function passengerCount() {

        return Number(booking.search.passengers);

    }

    function flightNumbers(itinerary) {

        return itinerary.segments.map(

            segment => segment.flightNumber

        ).join(" / ");

    }


    /* 03. PAGE STATES
       ================================================== */

    function showError(message) {

        $("passenger-loading").hidden = true;

        $("passenger-interface").hidden = true;

        $("passenger-error").hidden = false;

        setText(
            "passenger-error-message",
            message
        );

    }

    function showInterface() {

        $("passenger-loading").hidden = true;

        $("passenger-error").hidden = true;

        $("passenger-interface").hidden = false;

    }


    /* 04. RETRIEVE BOOKING DRAFT
       ================================================== */

    function readBooking() {

        let saved;

        try {

            saved = sessionStorage.getItem(
                STORAGE_KEY
            );

        } catch (error) {

            throw new Error(

                "Browser storage is unavailable. " +
                "Please enable browser storage " +
                "and start a new booking."

            );

        }

        if (!saved) {

            throw new Error(

                "No active booking was found. " +
                "Please select your flights first."

            );

        }

        try {

            return JSON.parse(saved);

        } catch (error) {

            throw new Error(

                "Your saved booking could not be read. " +
                "Please start a new booking."

            );

        }

    }


    /* 05. VALIDATE BOOKING DRAFT
       ================================================== */

    function validateBooking() {

        if (

            !booking ||

            booking.version !== 1 ||

            !booking.search ||

            !booking.outbound ||

            !booking.outbound.itinerary

        ) {

            throw new Error(
                "Your booking information is incomplete."
            );

        }

        const search = booking.search;

        const fares = engine.getFareConfiguration();

        if (

            !Number.isInteger(passengerCount()) ||

            passengerCount() < 1 ||

            passengerCount() >
                fares.pricing.maximumPassengers

        ) {

            throw new Error(
                "The saved passenger count is invalid."
            );

        }

        if (

            !engine.getAirport(search.origin) ||

            !engine.getAirport(search.destination) ||

            search.origin === search.destination

        ) {

            throw new Error(
                "The saved journey is invalid."
            );

        }

        if (

            !["return", "one-way"].includes(
                search.tripType
            )

        ) {

            throw new Error(
                "The saved journey type is invalid."
            );

        }

        if (!fares.cabinClasses[search.cabin]) {

            throw new Error(
                "The saved cabin class is invalid."
            );

        }

        if (!validDate(search.departureDate)) {

            throw new Error(
                "The saved departure date is invalid."
            );

        }

        if (search.tripType === "return") {

            if (

                !booking.inbound ||

                !booking.inbound.itinerary ||

                !validDate(search.returnDate)

            ) {

                throw new Error(
                    "Please select your return flight first."
                );

            }

        }

        if (

            search.tripType === "one-way" &&
            booking.inbound

        ) {

            throw new Error(
                "The saved journey contains an unexpected return flight."
            );

        }

        const outbound = booking.outbound.itinerary;

        if (

            outbound.origin !== search.origin ||

            outbound.destination !== search.destination ||

            outbound.departureDate !== search.departureDate ||

            outbound.cabin !== search.cabin ||

            Number(outbound.passengers) !== passengerCount()

        ) {

            throw new Error(
                "The selected flight does not match your search."
            );

        }

        if (

            !Array.isArray(outbound.segments) ||

            outbound.segments.length === 0

        ) {

            throw new Error(
                "The selected flight information is incomplete."
            );

        }

        if (

            !outbound.fares ||
            !outbound.fares[booking.outbound.package]

        ) {

            throw new Error(
                "The selected outbound fare is invalid."
            );

        }

        if (booking.inbound) {

            const inbound = booking.inbound.itinerary;

            if (

                inbound.origin !== search.destination ||

                inbound.destination !== search.origin ||

                inbound.departureDate !== search.returnDate ||

                inbound.cabin !== search.cabin ||

                Number(inbound.passengers) !== passengerCount() ||

                !Array.isArray(inbound.segments) ||

                inbound.segments.length === 0 ||

                !inbound.fares ||

                !inbound.fares[booking.inbound.package]

            ) {

                throw new Error(
                    "The selected return flight is invalid."
                );

            }

        }

        const departureTimestamp = new Date(
            outbound.departureUTC
        ).getTime();

        if (

            !Number.isFinite(departureTimestamp) ||

            departureTimestamp <= Date.now()

        ) {

            throw new Error(

                "Your selected departure has passed. " +
                "Please choose another flight."

            );

        }

        booking.pricing = engine.calculateJourneyFare(

            booking.outbound.itinerary,

            booking.outbound.package,

            booking.inbound
                ? booking.inbound.itinerary
                : null,

            booking.inbound
                ? booking.inbound.package
                : null

        );

        if (

            !Number.isFinite(booking.pricing.total) ||

            booking.pricing.total < 0

        ) {

            throw new Error(
                "The booking price could not be calculated."
            );

        }

    }


    /* 06. FLIGHT RESULTS LINK
       ================================================== */

    function createFlightResultsLink() {

        const search = booking.search;

        const params = new URLSearchParams({

            origin: search.origin,

            destination: search.destination,

            departure: search.departureDate,

            trip: search.tripType,

            cabin: search.cabin,

            passengers: String(search.passengers)

        });

        if (search.tripType === "return") {

            params.set(
                "return",
                search.returnDate
            );

        }

        return `flight-results.html?${params.toString()}`;

    }

    function initialiseNavigation() {

        const url = createFlightResultsLink();

        $("change-flights").href = url;

        $("back-to-flights").href = url;

    }


    /* 07. JOURNEY BANNER
       ================================================== */

    function renderJourneyBanner() {

        const search = booking.search;

        const origin = engine.getAirport(
            search.origin
        );

        const destination = engine.getAirport(
            search.destination
        );

        const cabin = engine.getFareConfiguration()
            .cabinClasses[search.cabin];

        setText(

            "journey-title",

            `${origin.city} to ${destination.city}`

        );

        const dates = search.tripType === "return"

            ? `${formatDate(search.departureDate, true)} – ` +
                formatDate(search.returnDate, true)

            : formatDate(search.departureDate, true);

        setText("journey-dates", dates);

        const count = passengerCount();

        setText(

            "journey-passengers",

            `${count} passenger${count === 1 ? "" : "s"}`

        );

        setText(
            "journey-cabin",
            cabin.name
        );

    }


    /* 08. GENERATE JOURNEY SUMMARY
       ================================================== */

    function renderJourneySummary(
        container,
        selection,
        direction
    ) {

        const itinerary = selection.itinerary;

        const fare = itinerary.fares[
            selection.package
        ];

        const template = $("journey-summary-template");

        const fragment = template.content.cloneNode(true);

        setField(fragment, "direction", direction);

        setField(
            fragment,
            "origin",
            itinerary.origin
        );

        setField(
            fragment,
            "origin-city",
            itinerary.originCity
        );

        setField(
            fragment,
            "destination",
            itinerary.destination
        );

        setField(
            fragment,
            "destination-city",
            itinerary.destinationCity
        );

        setField(

            fragment,

            "date",

            formatDate(
                itinerary.departureDate,
                true
            )

        );

        const dayOffset = Math.round(

            (

                Date.parse(
                    `${itinerary.arrivalDate}T00:00:00Z`
                ) -

                Date.parse(
                    `${itinerary.departureDate}T00:00:00Z`
                )

            ) / 86400000

        );

        const offsetLabel = dayOffset > 0

            ? ` (+${dayOffset} day${dayOffset > 1 ? "s" : ""})`

            : dayOffset < 0

                ? ` (${dayOffset} day)`

                : "";

        setField(

            fragment,

            "flight-time",

            `${itinerary.departureTime} – ` +
            `${itinerary.arrivalTime}${offsetLabel}`

        );

        const stops = itinerary.stops === 0

            ? "Nonstop"

            : `${itinerary.stops} stop` +
                (itinerary.stops > 1 ? "s" : "");

        setField(

            fragment,

            "flight-number",

            `${flightNumbers(itinerary)} · ${stops}`

        );

        setField(
            fragment,
            "cabin",
            fare.cabinName
        );

        setField(
            fragment,
            "fare",
            fare.packageName
        );

        setField(

            fragment,

            "baggage",

            `${fare.checkedBaggageKg} kg checked · ` +
            `${fare.cabinBaggageKg} kg cabin`

        );

        container.replaceChildren(fragment);

        container.hidden = false;

    }


    /* 09. PRICE BREAKDOWN
       ================================================== */

    function renderPriceBreakdown() {

        const pricing = booking.pricing;

        setText(

            "outbound-price",

            engine.formatMoney(
                pricing.outbound.total
            )

        );

        $("inbound-price-row").hidden =
            !pricing.inbound;

        if (pricing.inbound) {

            setText(

                "inbound-price",

                engine.formatMoney(
                    pricing.inbound.total
                )

            );

        }

        setText(
            "summary-passengers",
            passengerCount()
        );

        setText(

            "booking-total",

            engine.formatMoney(pricing.total)

        );

    }

    function renderSidebar() {

        renderJourneySummary(

            $("outbound-summary"),

            booking.outbound,

            "Outbound flight"

        );

        if (booking.inbound) {

            renderJourneySummary(

                $("inbound-summary"),

                booking.inbound,

                "Return flight"

            );

        } else {

            $("inbound-summary").hidden = true;

        }

        renderPriceBreakdown();

    }


    /* 10. NATIONALITY SELECT
       ================================================== */

    function populateNationalities(select) {

        select.replaceChildren(

            new Option("Select nationality", "")

        );

        countries.forEach(country => {

            select.appendChild(

                new Option(
                    country.name,
                    country.code
                )

            );

        });

    }


    /* 11. FIELD VALIDATION STYLING
       ================================================== */

    function setInputError(input, errorElement, message) {

        if (!input) return;

        const invalid = Boolean(message);

        input.classList.toggle(
            "is-invalid",
            invalid
        );

        if (invalid) {

            input.setAttribute(
                "aria-invalid",
                "true"
            );

        } else {

            input.removeAttribute(
                "aria-invalid"
            );

        }

        if (errorElement) {

            errorElement.textContent = message || "";

            errorElement.hidden = !invalid;

            if (invalid && errorElement.id) {

                input.setAttribute(

                    "aria-describedby",

                    errorElement.id

                );

            } else {

                input.removeAttribute(
                    "aria-describedby"
                );

            }

        }

    }

    function setPassengerError(card, field, message) {

        const input = getInput(card, field);

        const errorElement = card.querySelector(
            `[data-error="${field}"]`
        );

        setInputError(
            input,
            errorElement,
            message
        );

    }

    function setContactError(id, message) {

        setInputError(

            $(id),

            $(`${id}-error`),

            message

        );

    }


    /* 12. SPECIAL ASSISTANCE
       ================================================== */

    function updateAssistance(card) {

        const checkbox = getInput(
            card,
            "assistanceRequested"
        );

        const select = getInput(
            card,
            "assistanceType"
        );

        const panel = card.querySelector(
            '[data-panel="assistance"]'
        );

        const requested = checkbox.checked;

        panel.hidden = !requested;

        select.disabled = !requested;

        select.required = requested;

        if (!requested) {

            select.value = "";

            setPassengerError(
                card,
                "assistanceType",
                ""
            );

        }

    }


    /* 13. GENERATE PASSENGER CARDS
       ================================================== */

    function createPassengerCard(index) {

        const template = $("passenger-template");

        const fragment = template.content.cloneNode(true);

        const card = fragment.querySelector(
            "[data-passenger-card]"
        );

        const number = index + 1;

        card.dataset.passengerIndex = String(index);

        setField(

            card,

            "passenger-heading",

            `Passenger ${number}`

        );

        setField(

            card,

            "passenger-description",

            "Adult passenger · 12 years or older"

        );

        const inputs = card.querySelectorAll(
            "[data-input]"
        );

        inputs.forEach(input => {

            const field = input.dataset.input;

            const id = `passenger-${number}-${field}`;

            input.id = id;

            input.name = `passenger${number}_${field}`;

            const label = card.querySelector(
                `[data-label="${field}"]`
            );

            if (label) {

                label.htmlFor = id;

            }

            const error = card.querySelector(
                `[data-error="${field}"]`
            );

            if (error) {

                error.id = `${id}-error`;

            }

            input.addEventListener("input", () => {

                setPassengerError(
                    card,
                    field,
                    ""
                );

            });

            input.addEventListener("change", () => {

                setPassengerError(
                    card,
                    field,
                    ""
                );

            });

        });

        populateNationalities(

            getInput(card, "nationality")

        );

        const birthDate = getInput(
            card,
            "dateOfBirth"
        );

        const origin = engine.getAirport(
            booking.search.origin
        );

        birthDate.max = engine.localDate(
            Date.now(),
            origin.timezone
        );

        birthDate.min = "1900-01-01";

        getInput(
            card,
            "assistanceRequested"
        ).addEventListener("change", () => {

            updateAssistance(card);

        });

        updateAssistance(card);

        return fragment;

    }

    function renderPassengers() {

        const list = $("passenger-list");

        list.replaceChildren();

        const fragment = document.createDocumentFragment();

        for (

            let index = 0;

            index < passengerCount();

            index++

        ) {

            fragment.appendChild(

                createPassengerCard(index)

            );

        }

        list.appendChild(fragment);

    }


    /* 14. CUSTOM CALLING CODE
       ================================================== */

    function updateCountryCode() {

        const custom = $("contact-country-code")
            .value === "other";

        $("custom-country-code-field").hidden =
            !custom;

        $("custom-country-code").disabled =
            !custom;

        $("custom-country-code").required =
            custom;

        if (!custom) {

            $("custom-country-code").value = "";

            setContactError(
                "custom-country-code",
                ""
            );

        }

    }


    /* 15. RESTORE SAVED PASSENGER DETAILS
       ================================================== */

    function restorePassengerDetails() {

        if (!Array.isArray(booking.passengers)) {

            return;

        }

        const cards = document.querySelectorAll(
            "[data-passenger-card]"
        );

        cards.forEach((card, index) => {

            const saved = booking.passengers[index];

            if (!saved) return;

            const fields = [

                "title",

                "givenName",

                "surname",

                "dateOfBirth",

                "nationality",

                "membership"

            ];

            fields.forEach(field => {

                const input = getInput(card, field);

                if (

                    input &&
                    typeof saved[field] === "string"

                ) {

                    input.value = saved[field];

                }

            });

            getInput(
                card,
                "assistanceRequested"
            ).checked = Boolean(

                saved.assistance?.requested

            );

            updateAssistance(card);

            if (saved.assistance?.requested) {

                getInput(
                    card,
                    "assistanceType"
                ).value = saved.assistance.type || "";

            }

        });

    }

    function restoreContactDetails() {

        const contact = booking.contact;

        if (!contact) return;

        $("contact-email").value =
            contact.email || "";

        $("confirm-email").value =
            contact.email || "";

        $("contact-phone").value =
            contact.phone || "";

        const select = $("contact-country-code");

        const exists = Array.from(
            select.options
        ).some(option =>

            option.value === contact.countryCode

        );

        if (exists) {

            select.value = contact.countryCode;

        } else if (contact.countryCode) {

            select.value = "other";

        }

        updateCountryCode();

        if (select.value === "other") {

            $("custom-country-code").value =
                contact.countryCode || "";

        }

    }


    /* 16. VALIDATE INDIVIDUAL PASSENGER
       ================================================== */

    function validatePassenger(card, index) {

        let valid = true;

        function error(field, message) {

            setPassengerError(
                card,
                field,
                message
            );

            if (message) {
                valid = false;
            }

        }

        const title = getInput(
            card,
            "title"
        ).value;

        const givenName = cleanName(

            getInput(card, "givenName").value

        );

        const surname = cleanName(

            getInput(card, "surname").value

        );

        const nationality = getInput(
            card,
            "nationality"
        ).value;

        const dateOfBirth = getInput(
            card,
            "dateOfBirth"
        ).value;

        const membership = getInput(
            card,
            "membership"
        ).value.trim().toUpperCase();

        const assistanceRequested = getInput(
            card,
            "assistanceRequested"
        ).checked;

        const assistanceType = getInput(
            card,
            "assistanceType"
        ).value;


        /* Title */

        error(

            "title",

            ["Mr", "Ms", "Mrs", "Mx", "Dr"].includes(title)

                ? ""

                : "Please select a title."

        );


        /* Given name */

        error(

            "givenName",

            !givenName

                ? "Please enter the passenger's given name."

                : !validName(givenName)

                    ? "Please enter a valid name."

                    : ""

        );


        /* Surname */

        error(

            "surname",

            surname && !validName(surname)

                ? "Please enter a valid surname."

                : ""

        );


        /* Nationality */

        error(

            "nationality",

            countries.some(
                country => country.code === nationality
            )

                ? ""

                : "Please select a nationality."

        );


        /* Date of birth */

        const origin = engine.getAirport(
            booking.search.origin
        );

        const today = engine.localDate(
            Date.now(),
            origin.timezone
        );

        let age = null;

        if (!validDate(dateOfBirth)) {

            error(

                "dateOfBirth",

                "Please enter a valid date of birth."

            );

        } else if (dateOfBirth > today) {

            error(

                "dateOfBirth",

                "Date of birth cannot be in the future."

            );

        } else {

            age = getAge(

                dateOfBirth,

                booking.search.departureDate

            );

            if (age < 12) {

                error(

                    "dateOfBirth",

                    "This booking currently supports " +
                    "passengers aged 12 or older."

                );

            } else if (

                age > 120 ||

                dateOfBirth < "1900-01-01"

            ) {

                error(

                    "dateOfBirth",

                    "Please check the date of birth."

                );

            } else {

                error("dateOfBirth", "");

            }

        }


        /* Horizon membership */

        error(

            "membership",

            membership &&
            !/^[A-Z0-9-]{4,20}$/.test(membership)

                ? "Use 4–20 letters, numbers or hyphens."

                : ""

        );


        /* Special assistance */

        const allowedAssistance = [

            "wheelchair-airport",

            "wheelchair-steps",

            "wheelchair-cabin",

            "visual",

            "hearing",

            "other"

        ];

        error(

            "assistanceType",

            assistanceRequested &&
            !allowedAssistance.includes(assistanceType)

                ? "Please select an assistance type."

                : ""

        );

        return {

            valid,

            passenger: {

                id: `P${index + 1}`,

                type: "adult",

                title,

                givenName,

                surname,

                nationality,

                dateOfBirth,

                age,

                membership,

                assistance: {

                    requested: assistanceRequested,

                    type: assistanceRequested

                        ? assistanceType

                        : null

                }

            }

        };

    }


    /* 17. VALIDATE CONTACT INFORMATION
       ================================================== */

    function validateContact() {

        let valid = true;

        function error(id, message) {

            setContactError(id, message);

            if (message) {
                valid = false;
            }

        }

        const email = $("contact-email")
            .value.trim();

        const confirmEmail = $("confirm-email")
            .value.trim();

        const selectedCode =
            $("contact-country-code").value;

        const countryCode = selectedCode === "other"

            ? $("custom-country-code").value.trim()

            : selectedCode;

        const rawPhone = $("contact-phone")
            .value.trim();

        const phone = rawPhone.replace(
            /[\s()-]/g,
            ""
        );

        const emailPattern =
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/;


        /* Email */

        error(

            "contact-email",

            !email ||
            !emailPattern.test(email) ||
            email.length > 254

                ? "Please enter a valid email address."

                : ""

        );


        /* Confirm email */

        error(

            "confirm-email",

            !confirmEmail

                ? "Please confirm your email address."

                : email.toLowerCase() !==
                    confirmEmail.toLowerCase()

                    ? "The email addresses do not match."

                    : ""

        );


        /* Custom calling code */

        if (selectedCode === "other") {

            error(

                "custom-country-code",

                !/^\+[1-9]\d{0,2}$/.test(countryCode)

                    ? "Enter a valid calling code, such as +60."

                    : ""

            );

        } else {

            setContactError(
                "custom-country-code",
                ""
            );

        }


        /* Mobile number */

        error(

            "contact-phone",

            !/^\d{6,14}$/.test(phone) ||

            countryCode.replace(/\D/g, "").length +
                phone.length > 15

                ? "Please enter a valid fictional mobile number."

                : ""

        );

        return {

            valid,

            contact: {

                email,

                countryCode,

                phone,

                fullPhone: `${countryCode} ${phone}`

            }

        };

    }


    /* 18. VALIDATE ACKNOWLEDGEMENTS
       ================================================== */

    function validateAcknowledgements() {

        const details = $("details-confirmed");

        const simulation = $("simulation-confirmed");

        const valid = details.checked &&
            simulation.checked;

        const error = $("acknowledgement-error");

        error.textContent = valid

            ? ""

            : "Please confirm both statements before continuing.";

        error.hidden = valid;

        [details, simulation].forEach(input => {

            if (!input.checked) {

                input.setAttribute(
                    "aria-invalid",
                    "true"
                );

                input.setAttribute(

                    "aria-describedby",

                    "acknowledgement-error"

                );

            } else {

                input.removeAttribute(
                    "aria-invalid"
                );

                input.removeAttribute(
                    "aria-describedby"
                );

            }

        });

        return valid;

    }


    /* 19. VALIDATE COMPLETE FORM
       ================================================== */

    function validateForm() {

        const passengers = [];

        let valid = true;

        const cards = document.querySelectorAll(
            "[data-passenger-card]"
        );

        cards.forEach((card, index) => {

            const result = validatePassenger(
                card,
                index
            );

            passengers.push(result.passenger);

            if (!result.valid) {

                valid = false;

            }

        });

        const contactResult = validateContact();

        if (!contactResult.valid) {

            valid = false;

        }

        if (!validateAcknowledgements()) {

            valid = false;

        }

        return {

            valid,

            passengers,

            contact: contactResult.contact

        };

    }


    /* 20. FORM ERROR HANDLING
       ================================================== */

    function showFormError(message) {

        const summary = $("passenger-form-error");

        summary.textContent = message;

        summary.hidden = false;

        const firstInvalid = $("passenger-form")
            .querySelector('[aria-invalid="true"]');

        if (firstInvalid) {

            firstInvalid.focus({
                preventScroll: true
            });

            firstInvalid.scrollIntoView({

                block: "center",

                behavior: "instant"

            });

        } else {

            summary.focus();

        }

    }

    function clearFormError() {

        $("passenger-form-error").hidden = true;

    }


    /* 21. SAVE PASSENGER DETAILS
       ================================================== */

    function savePassengerDetails(result) {

        const previousPassengers = JSON.stringify(
            booking.passengers || []
        );

        const newPassengers = JSON.stringify(
            result.passengers
        );

        booking.passengers = result.passengers;

        booking.contact = result.contact;

        booking.acknowledgements = {

            detailsConfirmed: true,

            simulationConfirmed: true,

            confirmedAt: new Date().toISOString()

        };

        booking.updatedAt =
            new Date().toISOString();

        booking.status = "passenger-details-complete";

        /*
           Reset downstream selections if passenger
           information has changed.
        */

        if (previousPassengers !== newPassengers) {

            delete booking.seats;

            delete booking.extras;

            delete booking.seatSelections;

            delete booking.additionalServices;

            delete booking.finalPricing;

        }

        sessionStorage.setItem(

            STORAGE_KEY,

            JSON.stringify(booking)

        );

    }


    /* 22. CONTINUE TO SEAT SELECTION
       ================================================== */

    function handleSubmit(event) {

        event.preventDefault();

        if (submitting) return;

        clearFormError();

        const result = validateForm();

        if (!result.valid) {

            showFormError(

                "Please review the highlighted fields " +
                "before continuing."

            );

            return;

        }

        submitting = true;

        $("continue-to-seats").disabled = true;

        try {

            savePassengerDetails(result);

            window.location.href =
                "seat-selection.html";

        } catch (error) {

            console.error(

                "Velora passenger save error:",

                error

            );

            submitting = false;

            $("continue-to-seats").disabled = false;

            showFormError(

                "Your passenger details could not be saved. " +
                "Please check that browser storage is enabled."

            );

        }

    }


    /* 23. EVENT LISTENERS
       ================================================== */

    function initialiseEvents() {

        $("passenger-form").addEventListener(

            "submit",

            handleSubmit

        );

        $("contact-country-code").addEventListener(

            "change",

            updateCountryCode

        );

        [

            "contact-email",

            "confirm-email",

            "contact-phone",

            "custom-country-code"

        ].forEach(id => {

            $(id).addEventListener("input", () => {

                setContactError(id, "");

            });

        });

        [

            "details-confirmed",

            "simulation-confirmed"

        ].forEach(id => {

            $(id).addEventListener("change", () => {

                if ($(id).checked) {

                    $(id).removeAttribute(
                        "aria-invalid"
                    );

                    $(id).removeAttribute(
                        "aria-describedby"
                    );

                }

                if (

                    $("details-confirmed").checked &&

                    $("simulation-confirmed").checked

                ) {

                    $("acknowledgement-error").hidden =
                        true;

                }

            });

        });

        /*
           Restore the submit button when returning
           through the browser's back button.
        */

        window.addEventListener("pageshow", () => {

            submitting = false;

            $("continue-to-seats").disabled = false;

        });

    }


    /* 24. INITIALISE PASSENGER PAGE
       ================================================== */

    try {

        if (!engine) {

            throw new Error(

                "The Velora Airways booking engine " +
                "could not be loaded."

            );

        }

        await engine.initialise();

        booking = readBooking();

        validateBooking();

        initialiseNavigation();

        renderJourneyBanner();

        renderPassengers();

        renderSidebar();

        initialiseEvents();

        updateCountryCode();

        restorePassengerDetails();

        restoreContactDetails();

        showInterface();

    } catch (error) {

        console.error(

            "Velora passenger page error:",

            error

        );

        showError(

            error.message ||

            "Unable to retrieve your booking."

        );

    }

});


/* ==================================================
   END OF PASSENGER DETAILS CONTROLLER
   ================================================== */
