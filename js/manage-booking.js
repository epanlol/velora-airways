
/* ==================================================
   VELORA AIRWAYS
   Manage Booking Controller
   ================================================== */

(function () {

    "use strict";

    const STORAGE_KEY = "veloraBookings";

    const state = {
        booking: null,
        surname: "",
        activeTab: "itinerary",
        cancellation: null
    };

    const $ = (id) => document.getElementById(id);

    const engine = () => window.VeloraFlightEngine;


    /* 01. GENERAL UTILITIES
       ============================================== */

    function setText(id, value) {

        const element = $(id);

        if (element) {
            element.textContent = value ?? "—";
        }

    }

    function setHidden(id, hidden) {

        const element = $(id);

        if (element) {
            element.hidden = hidden;
        }

    }

    function announce(message) {

        setText("manage-announcement", message);

    }

    function money(value) {

        return new Intl.NumberFormat("en-MY", {
            style: "currency",
            currency: "MYR",
            currencyDisplay: "code"
        }).format(Number(value) || 0);

    }

    function roundMoney(value) {

        return Math.round(
            (Number(value) + Number.EPSILON) * 100
        ) / 100;

    }

    function formatDate(value) {

        if (!value) {
            return "—";
        }

        const date = new Date(
            /^\d{4}-\d{2}-\d{2}$/.test(value)
                ? value + "T12:00:00"
                : value
        );

        if (Number.isNaN(date.getTime())) {
            return "—";
        }

        return new Intl.DateTimeFormat("en-GB", {
            day: "numeric",
            month: "short",
            year: "numeric"
        }).format(date);

    }

    function timestamp(value) {

        if (typeof value === "number") {
            return value;
        }

        return Date.parse(value);

    }

    function formatDuration(minutes) {

        const total = Number(minutes) || 0;

        return `${Math.floor(total / 60)}h ${total % 60}m`;

    }

    function normaliseName(value) {

        return String(value || "")
            .normalize("NFKC")
            .trim()
            .replace(/\s+/g, " ")
            .toLocaleLowerCase("en");

    }

    function passengerName(passenger) {

        return [
            passenger.title,
            passenger.givenName,
            passenger.surname
        ].filter(Boolean).join(" ");

    }

    function cabinName(id) {

        const names = {
            economy: "Economy",
            "premium-economy": "Premium Economy",
            business: "Business",
            first: "First Class"
        };

        return names[id] || id || "—";

    }

    function countryName(code) {

        if (!code) {
            return "Not provided";
        }

        try {

            return new Intl.DisplayNames(
                ["en"],
                { type: "region" }
            ).of(code);

        } catch {

            return code;

        }

    }

    function cloneTemplate(id) {

        const template = $(id);

        if (!template) {
            throw new Error("Missing template: " + id);
        }

        return template.content
            .firstElementChild
            .cloneNode(true);

    }

    function field(root, name, value) {

        const element = root.querySelector(
            `[data-field="${name}"]`
        );

        if (element) {
            element.textContent = value ?? "—";
        }

    }

    function icon(name) {

        const namespace = "http://www.w3.org/2000/svg";

        const svg = document.createElementNS(
            namespace,
            "svg"
        );

        svg.setAttribute("class", "icon icon-lg");
        svg.setAttribute("aria-hidden", "true");

        const use = document.createElementNS(
            namespace,
            "use"
        );

        use.setAttribute(
            "href",
            `assets/icons/icons.svg#${name}`
        );

        svg.appendChild(use);

        return svg;

    }

    function scrollToElement(element) {

        if (!element) {
            return;
        }

        const reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

        element.scrollIntoView({
            behavior: reducedMotion ? "instant" : "smooth",
            block: "start"
        });

    }


    /* 02. LOCAL BOOKING STORAGE
       ============================================== */

    function readBookings() {

        let raw;

        try {

            raw = localStorage.getItem(STORAGE_KEY);

        } catch {

            throw new Error(
                "Browser storage is unavailable. " +
                "Please enable local storage."
            );

        }

        if (!raw) {
            return [];
        }

        let bookings;

        try {

            bookings = JSON.parse(raw);

        } catch {

            throw new Error(
                "The saved reservation data could not be read."
            );

        }

        if (!Array.isArray(bookings)) {

            throw new Error(
                "The saved reservation format is not supported."
            );

        }

        return bookings;

    }

    function findBooking(reference, surname) {

        const normalisedReference = String(reference)
            .trim()
            .toUpperCase();

        const normalisedSurname = normaliseName(surname);

        return readBookings().find((booking) => {

            if (
                String(booking.reference).toUpperCase() !==
                normalisedReference
            ) {
                return false;
            }

            if (!Array.isArray(booking.passengers)) {
                return false;
            }

            return booking.passengers.some((passenger) => {

                const name = passenger.surname ||
                    passenger.givenName;

                return normaliseName(name) ===
                    normalisedSurname;

            });

        }) || null;

    }

    function updateBooking(reference, updater) {

        const bookings = readBookings();

        const index = bookings.findIndex(
            (booking) => booking.reference === reference
        );

        if (index === -1) {

            throw new Error(
                "This reservation is no longer available."
            );

        }

        const booking = bookings[index];

        const updated = updater(booking);

        updated.updatedAt = new Date().toISOString();

        bookings[index] = updated;

        try {

            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(bookings)
            );

        } catch {

            throw new Error(
                "Your changes could not be saved. " +
                "Please check your browser storage."
            );

        }

        return updated;

    }

    function addHistory(booking, action, description) {

        if (!Array.isArray(booking.history)) {
            booking.history = [];
        }

        booking.history.push({
            action: action,
            description: description,
            timestamp: new Date().toISOString()
        });

    }

    function validateBooking(booking) {

        if (
            !booking ||
            !booking.reference ||
            !booking.search ||
            !booking.outbound?.itinerary ||
            !Array.isArray(booking.passengers) ||
            booking.passengers.length === 0
        ) {

            throw new Error(
                "This reservation contains incomplete information."
            );

        }

        if (
            booking.search.tripType === "return" &&
            !booking.inbound?.itinerary
        ) {

            throw new Error(
                "The return flight information is missing."
            );

        }

        if (!Number.isFinite(getPricing(booking).total)) {

            throw new Error(
                "The booking price information is invalid."
            );

        }

    }


    /* 03. BOOKING DATA HELPERS
       ============================================== */

    function getJourneys(booking) {

        const journeys = [];

        if (booking.outbound?.itinerary) {

            journeys.push({
                direction: "outbound",
                label: "Outbound flight",
                selection: booking.outbound,
                itinerary: booking.outbound.itinerary
            });

        }

        if (booking.inbound?.itinerary) {

            journeys.push({
                direction: "inbound",
                label: "Return flight",
                selection: booking.inbound,
                itinerary: booking.inbound.itinerary
            });

        }

        return journeys;

    }

    function getSegments(booking) {

        return getJourneys(booking).flatMap(
            (journey) => journey.itinerary.segments || []
        );

    }

    function getFare(journey) {

        const selection = journey.selection;

        const packageId =
            selection.package ||
            selection.packageId ||
            "essential";

        const fare = journey.itinerary.fares?.[packageId];

        if (!fare) {

            throw new Error(
                "The selected fare information is unavailable."
            );

        }

        return {
            ...fare,
            packageId: packageId
        };

    }

    function getPricing(booking) {

        const pricing =
            booking.finalPricing ||
            booking.additionalPricing ||
            booking.pricing ||
            {};

        return {
            baseFare: Number(
                pricing.baseFare ??
                booking.pricing?.total ??
                0
            ),
            seatFees: Number(pricing.seatFees || 0),
            baggageFees: Number(pricing.baggageFees || 0),
            mealFees: Number(pricing.mealFees || 0),
            wifiFees: Number(pricing.wifiFees || 0),
            total: Number(pricing.total)
        };

    }

    function getSeatSummary(booking) {

                const seats =
            booking.seatAssignments ||
            booking.seatSummary ||
            booking.seatAssignmentSummary ||
            [];

        return Array.isArray(seats) ? seats : [];

    }

    function getExtrasSummary(booking) {

               const extras =
            booking.additionalServicesSummary ||
            booking.extrasSummary ||
            [];

        return Array.isArray(extras) ? extras : [];

    }

    function getTicketNumber(booking, passenger, index) {

        const tickets = booking.tickets || [];

        let ticket;

        if (Array.isArray(tickets)) {

            ticket = tickets.find(
                (item) => item.passengerId === passenger.id
            ) || tickets[index];

        } else {

            ticket = tickets[passenger.id];

        }

        if (typeof ticket === "string") {
            return ticket;
        }

        return ticket?.ticketNumber ||
            ticket?.number ||
            passenger.ticketNumber ||
            "Not available";

    }

    function isCancelled(booking) {

        return String(booking.status).toLowerCase() ===
            "cancelled";

    }

    function hasDeparted(booking) {

        return getSegments(booking).some((segment) => {

            const departure = timestamp(segment.departureUTC);

            return Number.isFinite(departure) &&
                departure <= Date.now();

        });

    }

    function isCompleted(booking) {

        const segments = getSegments(booking);

        return segments.length > 0 &&
            segments.every((segment) => {

                const arrival = timestamp(segment.arrivalUTC);

                return Number.isFinite(arrival) &&
                    arrival <= Date.now();

            });

    }

    function hasCheckedIn(booking) {

        const checkIn =
            booking.checkIn ||
            booking.checkin ||
            booking.checkIns;

        if (!checkIn) {
            return false;
        }

        function containsCheckIn(value) {

            if (!value || typeof value !== "object") {
                return false;
            }

            if (
                value.checkedIn === true ||
                value.completed === true ||
                value.checkedInAt ||
                value.status === "checked-in"
            ) {
                return true;
            }

            return Object.values(value).some(
                containsCheckIn
            );

        }

        return containsCheckIn(checkIn);

    }

    function getBookingStatus(booking) {

        if (isCancelled(booking)) {

            return {
                id: "cancelled",
                label: "Cancelled"
            };

        }

        if (isCompleted(booking)) {

            return {
                id: "completed",
                label: "Journey completed"
            };

        }

        if (hasDeparted(booking)) {

            return {
                id: "in-progress",
                label: "Journey in progress"
            };

        }

        return {
            id: "confirmed",
            label: "Confirmed"
        };

    }


    /* 04. FORM VALIDATION
       ============================================== */

    function clearRetrievalErrors() {

        [
            "booking-reference-input",
            "booking-surname-input"
        ].forEach((id) => {

            $(id).removeAttribute("aria-invalid");
            $(id).classList.remove("is-invalid");

        });

        setHidden("reference-error", true);
        setHidden("surname-error", true);
        setHidden("manage-form-error", true);

    }

    function inputError(inputId, errorId, message) {

        const input = $(inputId);

        input.setAttribute("aria-invalid", "true");
        input.classList.add("is-invalid");

        setText(errorId, message);
        setHidden(errorId, false);

    }

    function showRetrievalError(message) {

        setText("manage-form-error-message", message);
        setHidden("manage-form-error", false);

        announce(message);

    }

    function validateRetrievalForm() {

        clearRetrievalErrors();

        const reference = $("booking-reference-input")
            .value
            .trim()
            .toUpperCase();

        const surname = $("booking-surname-input")
            .value
            .trim();

        let valid = true;

        if (!/^[A-Z0-9]{6}$/.test(reference)) {

            inputError(
                "booking-reference-input",
                "reference-error",
                "Enter a valid six-character booking reference."
            );

            valid = false;

        }

        if (
            !surname ||
            surname.length > 100 ||
            !/^[\p{L}\p{M}\s.'’\-]+$/u.test(surname)
        ) {

            inputError(
                "booking-surname-input",
                "surname-error",
                "Enter the passenger surname or given name."
            );

            valid = false;

        }

        if (!valid) {

            document.querySelector(
                "#manage-booking-form [aria-invalid='true']"
            )?.focus();

            return null;

        }

        return { reference, surname };

    }


    /* 05. RETRIEVAL INTERFACE
       ============================================== */

    function showLandingPage() {

        state.booking = null;
        state.surname = "";
        state.cancellation = null;

        setHidden("booking-retrieval-section", false);
        setHidden("manage-loading", true);
        setHidden("manage-booking-interface", true);
        setHidden("manage-benefits-section", false);
        setHidden("manage-travel-section", false);
        setHidden("manage-faq-section", false);

        document.querySelector(".manage-hero").hidden = false;

        $("manage-booking-form").reset();

        clearRetrievalErrors();

        history.replaceState(
            null,
            "",
            window.location.pathname
        );

        scrollToElement(
            document.querySelector(".manage-hero")
        );

        $("booking-reference-input").focus({
            preventScroll: true
        });

    }

    function showBookingPage() {

        document.querySelector(".manage-hero").hidden = true;

        setHidden("booking-retrieval-section", true);
        setHidden("manage-loading", true);
        setHidden("manage-benefits-section", true);
        setHidden("manage-travel-section", true);
        setHidden("manage-faq-section", true);
        setHidden("manage-booking-interface", false);

        scrollToElement(
            document.querySelector(".manage-overview-section")
        );

        const heading = $("manage-journey-title");

        heading.setAttribute("tabindex", "-1");

        heading.focus({
            preventScroll: true
        });

    }

    async function retrieveBooking(event) {

        event.preventDefault();

        const values = validateRetrievalForm();

        if (!values) {
            return;
        }

        const button = $("retrieve-booking-button");

        button.disabled = true;

        setHidden("manage-loading", false);

        try {

            await engine().initialise();

            const booking = findBooking(
                values.reference,
                values.surname
            );

            if (!booking) {

                throw new Error(
                    "We could not locate your booking. " +
                    "Please check your reference and surname. " +
                    "The reservation must have been created " +
                    "in this browser."
                );

            }

            validateBooking(booking);

            state.booking = booking;
            state.surname = values.surname;

            renderBooking();
            activateTab("itinerary");
            showBookingPage();

            announce("Booking retrieved successfully.");

        } catch (error) {

            state.booking = null;
            state.surname = "";

            showRetrievalError(
                error.message ||
                "Unable to retrieve your booking."
            );

        } finally {

            button.disabled = false;

            setHidden("manage-loading", true);

        }

    }


    /* 06. BOOKING OVERVIEW
       ============================================== */

    function renderOverview() {

        const booking = state.booking;
        const outbound = booking.outbound.itinerary;
        const inbound = booking.inbound?.itinerary;

        setText(
            "manage-journey-title",
            `${outbound.originCity} to ${outbound.destinationCity}`
        );

        setText(
            "manage-journey-dates",
            inbound
                ? `${formatDate(outbound.departureDate)} – ` +
                  formatDate(inbound.departureDate)
                : formatDate(outbound.departureDate)
        );

        const count = booking.passengers.length;

        setText(
            "manage-passenger-count",
            `${count} passenger${count === 1 ? "" : "s"}`
        );

        setText(
            "manage-cabin-name",
            cabinName(booking.search.cabin)
        );

        setText(
            "manage-booking-reference",
            booking.reference
        );

        setText("manage-copy-status", "");

        const status = getBookingStatus(booking);

        const badge = $("manage-booking-status");

        badge.textContent = status.label;
        badge.dataset.status = status.id;

        badge.classList.toggle(
            "is-cancelled",
            status.id === "cancelled"
        );

        badge.classList.toggle(
            "is-completed",
            status.id === "completed"
        );

               const confirmationLink =
            $("manage-confirmation-link");

        if (isCancelled(booking)) {

            confirmationLink.removeAttribute("href");

            confirmationLink.setAttribute(
                "aria-disabled",
                "true"
            );

            confirmationLink.classList.add("is-disabled");

        } else {

            confirmationLink.href =
                "confirmation.html?reference=" +
                encodeURIComponent(booking.reference);

            confirmationLink.removeAttribute(
                "aria-disabled"
            );

            confirmationLink.classList.remove("is-disabled");

        }

        const checkinParams = new URLSearchParams({
            reference: booking.reference
        });

        $("manage-checkin-link").href =
            "check-in.html?" + checkinParams.toString();

        renderCheckInAvailability();

    }


    /* 07. CHECK-IN AVAILABILITY
       ============================================== */

    function renderCheckInAvailability() {

        const booking = state.booking;

        const link = $("manage-checkin-link");

        if (isCancelled(booking) || isCompleted(booking)) {

            link.setAttribute("aria-disabled", "true");
            link.classList.add("is-disabled");
            link.removeAttribute("href");

            setText(
                "manage-checkin-description",
                "Online check-in is unavailable for this booking."
            );

            return;

        }

        link.removeAttribute("aria-disabled");
        link.classList.remove("is-disabled");

        const futureSegments = getSegments(booking)
            .filter((segment) => {

                return timestamp(segment.departureUTC) >
                    Date.now();

            })
            .sort((a, b) => {

                return timestamp(a.departureUTC) -
                    timestamp(b.departureUTC);

            });

        const nextFlight = futureSegments[0];

        if (!nextFlight) {

            setText(
                "manage-checkin-description",
                "There are no upcoming flights to check in for."
            );

            link.setAttribute("aria-disabled", "true");
            link.classList.add("is-disabled");
            link.removeAttribute("href");

            return;

        }

        const hoursRemaining = (
            timestamp(nextFlight.departureUTC) - Date.now()
        ) / 3600000;

        if (hoursRemaining > 48) {

            setText(
                "manage-checkin-description",
                "Online check-in opens 48 hours before departure."
            );

                } else if (hoursRemaining > 1) {

            setText(
                "manage-checkin-description",
                "Online check-in is open for your upcoming flight."
            );

        } else {

            setText(
                "manage-checkin-description",
                "Online check-in has closed for your next flight."
            );

        }

    }


    /* 08. FLIGHT ITINERARY
       ============================================== */

    function renderSegment(segment, cabin) {

        const card = cloneTemplate(
            "manage-segment-template"
        );

        field(card, "flight-number", segment.flightNumber);

        field(
            card,
            "aircraft",
            segment.aircraftName
        );

        field(
            card,
            "duration",
            formatDuration(segment.durationMinutes)
        );

        field(
            card,
            "departure-time",
            segment.departureTime
        );

        field(
            card,
            "departure-date",
            formatDate(segment.departureDate)
        );

        field(
            card,
            "origin",
            `${segment.originCity} (${segment.origin})`
        );

        field(
            card,
            "origin-airport",
            segment.originAirport
        );

        field(
            card,
            "terminal",
            segment.terminal
                ? String(segment.terminal)
                : "Terminal information unavailable"
        );

        field(
            card,
            "arrival-time",
            segment.arrivalTime
        );

        field(
            card,
            "arrival-date",
            formatDate(segment.arrivalDate)
        );

        field(
            card,
            "destination",
            `${segment.destinationCity} (${segment.destination})`
        );

        field(
            card,
            "destination-airport",
            segment.destinationAirport
        );

        field(card, "cabin", cabinName(cabin));

        field(
            card,
            "meal",
            segment.mealIncluded
                ? "Meal included"
                : "Meal information unavailable"
        );

        return card;

    }

    function renderConnection(connection) {

        const card = cloneTemplate(
            "manage-connection-template"
        );

        field(
            card,
            "location",
            `Connection in ${connection.city} ` +
            `(${connection.airport})`
        );

        field(
            card,
            "duration",
            `${formatDuration(connection.durationMinutes)} layover`
        );

        return card;

    }

    function renderJourney(journey, target) {

        const itinerary = journey.itinerary;

        const fare = getFare(journey);

        const card = cloneTemplate(
            "manage-journey-template"
        );

        field(card, "direction", journey.label);

        field(
            card,
            "route",
            `${itinerary.originCity} to ${itinerary.destinationCity}`
        );

        field(
            card,
            "date",
            formatDate(itinerary.departureDate)
        );

        field(card, "fare", fare.packageName);

        field(
            card,
            "departure-time",
            itinerary.departureTime
        );

        field(card, "origin", itinerary.origin);
        field(card, "origin-city", itinerary.originCity);

        field(
            card,
            "duration",
            formatDuration(itinerary.durationMinutes)
        );

        field(
            card,
            "stops",
            itinerary.stops === 0
                ? "Nonstop"
                : `${itinerary.stops} stop` +
                  (itinerary.stops === 1 ? "" : "s")
        );

        field(card, "arrival-time", itinerary.arrivalTime);
        field(card, "destination", itinerary.destination);

        field(
            card,
            "destination-city",
            itinerary.destinationCity
        );

        field(
            card,
            "arrival-date",
            `Arrives ${formatDate(itinerary.arrivalDate)}`
        );

        field(
            card,
            "cabin",
            cabinName(state.booking.search.cabin)
        );

        field(
            card,
            "flight-numbers",
            itinerary.segments
                .map((segment) => segment.flightNumber)
                .join(" / ")
        );

        field(
            card,
            "baggage",
            `${fare.checkedBaggageKg} kg checked baggage`
        );

        const segmentsContainer = card.querySelector(
            '[data-field="segments"]'
        );

        itinerary.segments.forEach((segment, index) => {

            segmentsContainer.appendChild(
                renderSegment(
                    segment,
                    state.booking.search.cabin
                )
            );

            const connection = itinerary.connections?.[index];

            if (connection) {

                segmentsContainer.appendChild(
                    renderConnection(connection)
                );

            }

        });

        const statusElement = card.querySelector(
            '[data-field="status"]'
        );

        if (isCancelled(state.booking)) {

            statusElement.textContent = "Cancelled";
            statusElement.dataset.status = "cancelled";

        } else if (
            timestamp(itinerary.arrivalUTC) <= Date.now()
        ) {

            statusElement.textContent = "Completed";
            statusElement.dataset.status = "completed";

        } else if (
            timestamp(itinerary.departureUTC) <= Date.now()
        ) {

            statusElement.textContent = "In progress";

        } else {

            statusElement.textContent = "Confirmed";

        }

        target.replaceChildren(card);
        target.hidden = false;

    }

    function renderItinerary() {

        $("manage-outbound").replaceChildren();
        $("manage-inbound").replaceChildren();

        setHidden("manage-inbound", true);

        getJourneys(state.booking).forEach((journey) => {

            const target = journey.direction === "outbound"
                ? $("manage-outbound")
                : $("manage-inbound");

            renderJourney(journey, target);

        });

    }


    /* 09. FARE CONDITIONS
       ============================================== */

    function renderFareConditions() {

        const container = $("manage-fare-conditions");

        container.replaceChildren();

        getJourneys(state.booking).forEach((journey) => {

            const fare = getFare(journey);

            const card = cloneTemplate(
                "manage-fare-template"
            );

            field(card, "direction", journey.label);
            field(card, "fare", fare.packageName);

            field(
                card,
                "cabin",
                cabinName(state.booking.search.cabin)
            );

            field(
                card,
                "checked-baggage",
                `${fare.checkedBaggageKg} kg`
            );

            field(
                card,
                "cabin-baggage",
                `${fare.cabinBaggageKg} kg`
            );

            field(
                card,
                "standard-seat",
                fare.standardSeatIncluded
                    ? "Included"
                    : "Additional fee applies"
            );

            field(
                card,
                "preferred-seat",
                fare.preferredSeatIncluded
                    ? "Included"
                    : "Additional fee applies"
            );

            let changes = "Standard change fee applies";

            if (fare.changeFeeMultiplier === 0) {

                changes = "No change fee; fare difference may apply";

            } else if (fare.changeFeeMultiplier < 1) {

                changes = "Reduced change fee; fare difference may apply";

            }

            field(card, "changes", changes);

            field(
                card,
                "refund",
                fare.refundable
                    ? fare.packageId === "flex"
                        ? "Refundable"
                        : "Refundable with applicable fee"
                    : "Non-refundable"
            );

            field(
                card,
                "lounge",
                fare.loungeAccess
                    ? "Included"
                    : "Not included"
            );

            field(
                card,
                "priority",
                fare.priorityBoarding
                    ? "Included"
                    : "Not included"
            );

            container.appendChild(card);

        });

    }


    /* 10. PASSENGER INFORMATION
       ============================================== */

    function renderPassengers() {

        const container = $("manage-passenger-list");

        container.replaceChildren();

        state.booking.passengers.forEach(
            (passenger, index) => {

                const card = cloneTemplate(
                    "manage-passenger-template"
                );

                field(
                    card,
                    "passenger-number",
                    `PASSENGER ${index + 1}`
                );

                field(
                    card,
                    "name",
                    passengerName(passenger)
                );

                field(
                    card,
                    "type",
                    passenger.type === "adult"
                        ? "Adult"
                        : passenger.type || "Passenger"
                );

                field(
                    card,
                    "nationality",
                    countryName(passenger.nationality)
                );

                field(
                    card,
                    "membership",
                    passenger.membership || "Not provided"
                );

                field(
                    card,
                    "assistance",
                    passenger.assistance?.requested
                        ? String(
                            passenger.assistance.type ||
                            "Requested"
                          ).replace(/-/g, " ")
                        : "Not requested"
                );

                field(
                    card,
                    "ticket-number",
                    getTicketNumber(
                        state.booking,
                        passenger,
                        index
                    )
                );

                container.appendChild(card);

            }
        );

    }


    /* 11. SEAT ASSIGNMENTS
       ============================================== */

    function renderSeats() {

        const container = $("manage-seat-list");

        container.replaceChildren();

        const seats = getSeatSummary(state.booking);

        if (seats.length === 0) {

            const message = document.createElement("p");

            message.className = "text-muted";

            message.textContent =
                "No saved seat assignments are available.";

            container.appendChild(message);

            return;

        }

        seats.forEach((seat) => {

            const card = cloneTemplate(
                "manage-seat-template"
            );

            field(card, "passenger", seat.passengerName);

            field(
                card,
                "flight",
                `${seat.flightNumber} · ${seat.route}`
            );

            const assignment =
                seat.assignmentType === "automatic"
                    ? "Automatically assigned"
                    : "Selected seat";

            field(
                card,
                "assignment",
                seat.position
                    ? `${seat.position} · ${assignment}`
                    : assignment
            );

            field(
                card,
                "seat",
                seat.seatNumber || "Not assigned"
            );

            field(
                card,
                "price",
                Number(seat.price) > 0
                    ? money(seat.price)
                    : "Included"
            );

            container.appendChild(card);

        });

    }


    /* 12. BAGGAGE AND TRAVEL EXTRAS
       ============================================== */

    function renderBaggage() {

        const container = $("manage-baggage-allowance");

        container.replaceChildren();

        getJourneys(state.booking).forEach((journey) => {

            const fare = getFare(journey);

            const card = cloneTemplate(
                "manage-baggage-template"
            );

            field(card, "direction", journey.label);
            field(card, "fare", fare.packageName);

            field(
                card,
                "checked-baggage",
                `${fare.checkedBaggageKg} kg`
            );

            field(
                card,
                "cabin-baggage",
                `${fare.cabinBaggageKg} kg`
            );

            container.appendChild(card);

        });

    }

    function renderExtras() {

        const container = $("manage-extras-list");

        container.replaceChildren();

        const extras = getExtrasSummary(state.booking);

        setHidden(
            "manage-no-extras",
            extras.length !== 0
        );

        const icons = {
            baggage: "luggage",
            meal: "utensils",
            wifi: "wifi"
        };

        extras.forEach((extra) => {

            const card = cloneTemplate(
                "manage-extra-template"
            );

            const iconContainer = card.querySelector(
                '[data-field="icon"]'
            );

            iconContainer.appendChild(
                icon(icons[extra.type] || "gift")
            );

            field(card, "service", extra.name);
            field(card, "passenger", extra.passengerName);

            field(
                card,
                "flight",
                `${extra.flightNumber} · ${extra.route}`
            );

            field(
                card,
                "price",
                Number(extra.price) > 0
                    ? money(extra.price)
                    : "Complimentary"
            );

            container.appendChild(card);

        });

    }


    /* 13. CONTACT INFORMATION
       ============================================== */

    function renderContact() {

        const contact = state.booking.contact || {};

        setText(
            "manage-contact-email",
            contact.email || "Not provided"
        );

        setText(
            "manage-contact-phone",
            contact.fullPhone ||
            [
                contact.countryCode,
                contact.phone
            ].filter(Boolean).join(" ") ||
            "Not provided"
        );

        $("edit-contact-button").disabled =
            isCancelled(state.booking) ||
            isCompleted(state.booking);

        setHidden("manage-contact-display", false);
        setHidden("manage-contact-form", true);
        setHidden("manage-contact-error", true);
        setHidden("manage-contact-success", true);

    }

    function openContactEditor() {

        if (
            !state.booking ||
            isCancelled(state.booking) ||
            isCompleted(state.booking)
        ) {
            return;
        }

        const contact = state.booking.contact || {};

        $("edit-contact-email").value =
            contact.email || "";

        $("edit-contact-confirm-email").value =
            contact.email || "";

        $("edit-contact-country-code").value =
            contact.countryCode || "+60";

        $("edit-contact-phone").value =
            contact.phone || "";

        setHidden("manage-contact-display", true);
        setHidden("manage-contact-form", false);
        setHidden("manage-contact-error", true);
        setHidden("manage-contact-success", true);

        $("edit-contact-email").focus();

    }

    function closeContactEditor() {

        setHidden("manage-contact-display", false);
        setHidden("manage-contact-form", true);
        setHidden("manage-contact-error", true);

        $("edit-contact-button").focus();

    }

    function showContactError(message, input) {

        setText("manage-contact-error", message);
        setHidden("manage-contact-error", false);

        if (input) {

            input.setAttribute("aria-invalid", "true");
            input.focus();

        }

    }

    function saveContact(event) {

        event.preventDefault();

        if (!state.booking) {
            return;
        }

        setHidden("manage-contact-error", true);

        $("manage-contact-form")
            .querySelectorAll("input")
            .forEach((input) => {

                input.removeAttribute("aria-invalid");

            });

        const emailInput = $("edit-contact-email");

        const confirmInput = $("edit-contact-confirm-email");

        const codeInput = $("edit-contact-country-code");

        const phoneInput = $("edit-contact-phone");

        const email = emailInput.value.trim();

        const confirmEmail = confirmInput.value.trim();

        const countryCode = codeInput.value.trim();

        const phone = phoneInput.value
            .trim()
            .replace(/[\s()-]/g, "");

        if (
            !email ||
            !emailInput.validity.valid ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
        ) {

            showContactError(
                "Enter a valid fictional email address.",
                emailInput
            );

            return;

        }

        if (
            email.toLowerCase() !==
            confirmEmail.toLowerCase()
        ) {

            showContactError(
                "The email addresses do not match.",
                confirmInput
            );

            return;

        }

        if (!/^\+[1-9]\d{0,2}$/.test(countryCode)) {

            showContactError(
                "Enter a valid country calling code, such as +60.",
                codeInput
            );

            return;

        }

        if (
            !/^\d{6,14}$/.test(phone) ||
            countryCode.length - 1 + phone.length > 15
        ) {

            showContactError(
                "Enter a valid fictional phone number.",
                phoneInput
            );

            return;

        }

        try {

            state.booking = updateBooking(
                state.booking.reference,
                (booking) => {

                    if (
                        isCancelled(booking) ||
                        isCompleted(booking)
                    ) {

                        throw new Error(
                            "Contact details cannot be updated " +
                            "for this reservation."
                        );

                    }

                    booking.contact = {
                        ...booking.contact,
                        email: email,
                        countryCode: countryCode,
                        phone: phone,
                        fullPhone: `${countryCode} ${phone}`
                    };

                    addHistory(
                        booking,
                        "contact-updated",
                        "Demonstration contact information updated."
                    );

                    return booking;

                }
            );

            renderContact();

            setHidden("manage-contact-success", false);

            announce(
                "Contact information updated successfully."
            );

            $("edit-contact-button").focus();

        } catch (error) {

            showContactError(error.message);

        }

    }


    /* 14. BOOKING PRICE SUMMARY
       ============================================== */

    function renderPricing() {

        const booking = state.booking;

        const pricing = getPricing(booking);

        const count = booking.passengers.length;

        setText(
            "manage-summary-origin",
            booking.search.origin
        );

        setText(
            "manage-summary-destination",
            booking.search.destination
        );

        setText(
            "manage-summary-trip-type",
            booking.inbound
                ? "Return journey"
                : "One-way journey"
        );

        setText(
            "manage-summary-passengers",
            `${count} passenger${count === 1 ? "" : "s"}`
        );

        setText(
            "manage-summary-cabin",
            cabinName(booking.search.cabin)
        );

        setText(
            "manage-base-fare",
            money(pricing.baseFare)
        );

        setText(
            "manage-seat-fees",
            money(pricing.seatFees)
        );

        setText(
            "manage-baggage-fees",
            money(pricing.baggageFees)
        );

        setText(
            "manage-meal-fees",
            money(pricing.mealFees)
        );

        setText(
            "manage-wifi-fees",
            money(pricing.wifiFees)
        );

        setText(
            "manage-booking-total",
            money(pricing.total)
        );

    }


    /* 15. BOOKING TABS
       ============================================== */

    function activateTab(name, focus = false) {

        const tabs = Array.from(
            document.querySelectorAll(".manage-tab")
        );

        if (!tabs.some((tab) => tab.dataset.tab === name)) {
            return;
        }

        state.activeTab = name;

        tabs.forEach((tab) => {

            const selected = tab.dataset.tab === name;

            tab.classList.toggle("is-active", selected);

            tab.setAttribute(
                "aria-selected",
                String(selected)
            );

            tab.tabIndex = selected ? 0 : -1;

            const panel = $(
                tab.getAttribute("aria-controls")
            );

            if (panel) {
                panel.hidden = !selected;
            }

            if (selected && focus) {
                tab.focus();
            }

        });

    }

    function handleTabKeyboard(event) {

        const tabs = Array.from(
            document.querySelectorAll(".manage-tab")
        );

        const index = tabs.indexOf(event.currentTarget);

        let nextIndex = index;

        switch (event.key) {

            case "ArrowRight":

                nextIndex = (index + 1) % tabs.length;

                break;

            case "ArrowLeft":

                nextIndex =
                    (index - 1 + tabs.length) % tabs.length;

                break;

            case "Home":

                nextIndex = 0;

                break;

            case "End":

                nextIndex = tabs.length - 1;

                break;

            default:

                return;

        }

        event.preventDefault();

        activateTab(
            tabs[nextIndex].dataset.tab,
            true
        );

    }


    /* 16. CANCELLATION ELIGIBILITY
       ============================================== */

    function cancellationRestriction(booking) {

        if (isCancelled(booking)) {

            return "This booking has already been cancelled.";

        }

        if (hasDeparted(booking)) {

            return "This reservation cannot be cancelled " +
                "because travel has already commenced.";

        }

        if (hasCheckedIn(booking)) {

            return "This reservation cannot be cancelled " +
                "after online check-in has been completed.";

        }

        const segments = getSegments(booking);

        if (
            segments.length === 0 ||
            segments.some((segment) => {

                return !Number.isFinite(
                    timestamp(segment.departureUTC)
                );

            })
        ) {

            return "The flight schedule could not be verified.";

        }

        return null;

    }

    function renderCancellationState() {

        const booking = state.booking;

        const cancelled = isCancelled(booking);

        const restriction = cancellationRestriction(booking);

        setHidden("manage-cancelled-notice", !cancelled);

        setHidden(
            "manage-cancellation-section",
            cancelled
        );

        $("cancel-booking-button").disabled =
            Boolean(restriction);

        setText(
            "manage-cancellation-restriction",
            restriction || ""
        );

        setHidden(
            "manage-cancellation-restriction",
            !restriction
        );

        setHidden("manage-refund-summary", !cancelled);

        if (cancelled) {

            const cancellation = booking.cancellation || {};

            setText(
                "manage-cancelled-description",
                "This demonstration reservation is no longer " +
                "active. Its original details remain available " +
                "for reference."
            );

            setText(
                "manage-cancellation-date",
                formatDate(
                    cancellation.cancelledAt ||
                    booking.cancelledAt
                )
            );

            setText(
                "manage-cancellation-fees",
                cancellation.deductions != null
                    ? money(cancellation.deductions)
                    : "Not available"
            );

            setText(
                "manage-refund-amount",
                cancellation.refundableAmount != null
                    ? money(cancellation.refundableAmount)
                    : "Not available"
            );

        }

    }


    /* 17. SIMULATED REFUND CALCULATOR
       ============================================== */

    function calculateCancellation(booking) {

        const restriction = cancellationRestriction(booking);

        if (restriction) {
            throw new Error(restriction);
        }

        const configuration =
            engine().getFareConfiguration();

        const pricing = getPricing(booking);

        let refundableAmount = 0;

        const breakdown = [];

        getJourneys(booking).forEach((journey) => {

            const fare = getFare(journey);

            const packageConfiguration =
                configuration.farePackages?.[fare.packageId];

            if (!packageConfiguration) {

                throw new Error(
                    "Cancellation fare conditions are unavailable."
                );

            }

            const journeyTotal = Number(fare.total);

            if (!Number.isFinite(journeyTotal)) {

                throw new Error(
                    "The original journey price is invalid."
                );

            }

            let fee = 0;
            let refund = 0;

            if (fare.refundable) {

                const multiplier = Number(
                    packageConfiguration.refundFeeMultiplier || 0
                );

                if (multiplier > 0) {

                    journey.itinerary.segments.forEach(
                        (segment) => {

                            const regionalFee =
                                configuration.regionalFees?.[
                                    segment.region
                                ]?.refund;

                            if (
                                regionalFee == null ||
                                !Number.isFinite(
                                    Number(regionalFee)
                                )
                            ) {

                                throw new Error(
                                    "A regional refund fee is missing."
                                );

                            }

                            fee += Number(regionalFee) *
                                multiplier *
                                booking.passengers.length;

                        }
                    );

                }

                fee = Math.min(
                    journeyTotal,
                    roundMoney(fee)
                );

                refund = Math.max(
                    0,
                    roundMoney(journeyTotal - fee)
                );

            }

            refundableAmount += refund;

            breakdown.push({
                direction: journey.direction,
                farePackage: fare.packageId,
                originalAmount: journeyTotal,
                deductions: roundMoney(
                    journeyTotal - refund
                ),
                refundableAmount: refund
            });

        });

        /*
         * Demonstration policy:
         * Optional paid seats and additional services
         * are non-refundable.
         */

        refundableAmount = roundMoney(
            Math.min(
                pricing.total,
                Math.max(0, refundableAmount)
            )
        );

        const deductions = roundMoney(
            pricing.total - refundableAmount
        );

        return {
            currency: "MYR",
            originalTotal: pricing.total,
            deductions: deductions,
            refundableAmount: refundableAmount,
            actualRefund: 0,
            breakdown: breakdown,
            simulation: true
        };

    }


    /* 18. CANCELLATION DIALOG
       ============================================== */

    function openCancellationDialog() {

        if (!state.booking) {
            return;
        }

        try {

            const latestBooking = findBooking(
                state.booking.reference,
                state.surname
            );

            if (!latestBooking) {

                throw new Error(
                    "This reservation is no longer available."
                );

            }

            state.booking = latestBooking;

            state.cancellation =
                calculateCancellation(latestBooking);

            setText(
                "cancel-dialog-reference",
                latestBooking.reference
            );

            setText(
                "cancel-dialog-original-total",
                money(state.cancellation.originalTotal)
            );

            setText(
                "cancel-dialog-fees",
                money(state.cancellation.deductions)
            );

            setText(
                "cancel-dialog-refund",
                money(state.cancellation.refundableAmount)
            );

            $("cancel-booking-acknowledgement").checked = false;

            $("confirm-cancellation-button").disabled = true;

            setHidden("manage-cancellation-error", true);

            $("manage-cancellation-dialog").showModal();

        } catch (error) {

            setText(
                "manage-cancellation-restriction",
                error.message
            );

            setHidden(
                "manage-cancellation-restriction",
                false
            );

            announce(error.message);

        }

    }

    function closeCancellationDialog() {

        const dialog = $("manage-cancellation-dialog");

        if (dialog.open) {
            dialog.close();
        }

        state.cancellation = null;

    }

    function confirmCancellation() {

        if (
            !state.booking ||
            !$("cancel-booking-acknowledgement").checked
        ) {
            return;
        }

        const button = $("confirm-cancellation-button");

        button.disabled = true;

        setHidden("manage-cancellation-error", true);

        try {

            state.booking = updateBooking(
                state.booking.reference,
                (booking) => {

                    const cancellation =
                        calculateCancellation(booking);

                    const cancelledAt =
                        new Date().toISOString();

                    booking.status = "cancelled";

                    booking.cancelledAt = cancelledAt;
                    /* Synchronise ticket cancellation */

                    if (Array.isArray(booking.tickets)) {

                        booking.tickets = booking.tickets.map(
                            ticket => ({

                                ...ticket,

                                status: "cancelled",

                                cancelledAt: cancelledAt,

                                validForTravel: false

                            })
                        );

                    }

                    /* Close online check-in */

                    booking.checkIn = {

                        ...(booking.checkIn || {}),

                        status: "cancelled",

                        records: booking.checkIn?.records || [],

                        updatedAt: cancelledAt

                    };
                    booking.cancellation = {
                        ...cancellation,
                        cancelledAt: cancelledAt
                    };

                    addHistory(
                        booking,
                        "booking-cancelled",
                        "Entire demonstration reservation cancelled."
                    );

                    return booking;

                }
            );

                        /*
             * Remove the cancelled booking reference
             * from the current confirmation session.
             */

            try {

                const reference = sessionStorage.getItem(
                    "veloraConfirmedBooking"
                );

                if (reference === state.booking.reference) {

                    sessionStorage.removeItem(
                        "veloraConfirmedBooking"
                    );

                }

            } catch (error) {

                console.warn(
                    "Unable to update confirmation session:",
                    error
                );

            }

            renderBooking();

            activateTab("itinerary");

            scrollToElement(
                document.querySelector(
                    ".manage-overview-section"
                )
            );

            announce(
                "Your demonstration booking has been cancelled. " +
                "No actual refund has been issued."
            );

        } catch (error) {

            setText(
                "manage-cancellation-error",
                error.message ||
                "The reservation could not be cancelled."
            );

            setHidden(
                "manage-cancellation-error",
                false
            );

            button.disabled = false;

        }

    }


    /* 19. COPY BOOKING REFERENCE
       ============================================== */

    async function copyReference() {

        if (!state.booking) {
            return;
        }

        const reference = state.booking.reference;

        try {

            await navigator.clipboard.writeText(reference);

            setText(
                "manage-copy-status",
                "Reference copied"
            );

            announce("Booking reference copied.");

        } catch {

            const element = $("manage-booking-reference");

            const range = document.createRange();

            range.selectNodeContents(element);

            const selection = window.getSelection();

            selection.removeAllRanges();
            selection.addRange(range);

            setText(
                "manage-copy-status",
                "Reference selected. Copy it manually."
            );

        }

    }


    /* 20. COMPLETE BOOKING RENDER
       ============================================== */

    function renderBooking() {

        validateBooking(state.booking);

        renderOverview();

        renderItinerary();

        renderFareConditions();

        renderPassengers();

        renderSeats();

        renderBaggage();

        renderExtras();

        renderContact();

        renderPricing();

        renderCancellationState();

    }


    /* 21. URL PARAMETER INTEGRATION
       ============================================== */

    function loadURLParameters() {

        const parameters = new URLSearchParams(
            window.location.search
        );

        const reference =
            parameters.get("reference") ||
            parameters.get("bookingReference") ||
            parameters.get("booking") ||
            parameters.get("pnr") ||
            "";

        const surname =
            parameters.get("surname") ||
            parameters.get("lastName") ||
            "";

        if (/^[A-Za-z0-9]{6}$/.test(reference)) {

            $("booking-reference-input").value =
                reference.toUpperCase();

        }

        if (surname) {

            $("booking-surname-input").value =
                surname.slice(0, 100);

        }

        /*
         * Remove the surname from the address bar.
         * Retrieval still requires form validation.
         */

        if (surname) {

            const cleanParameters = new URLSearchParams();

            if (/^[A-Za-z0-9]{6}$/.test(reference)) {

                cleanParameters.set(
                    "reference",
                    reference.toUpperCase()
                );

            }

            const query = cleanParameters.toString();

            history.replaceState(
                null,
                "",
                window.location.pathname +
                (query ? "?" + query : "")
            );

        }

    }


    /* 22. STORAGE SYNCHRONISATION
       ============================================== */

    function refreshCurrentBooking() {

        if (!state.booking) {
            return;
        }

        try {

            const updated = findBooking(
                state.booking.reference,
                state.surname
            );

            if (!updated) {

                showLandingPage();

                showRetrievalError(
                    "This reservation is no longer available."
                );

                return;

            }

            state.booking = updated;

            renderBooking();

            activateTab(state.activeTab);

        } catch (error) {

            showLandingPage();

            showRetrievalError(error.message);

        }

    }

    function handleStorageChange(event) {

        if (
            event.key === STORAGE_KEY ||
            event.key === null
        ) {

            if ($("manage-cancellation-dialog").open) {

                closeCancellationDialog();

            }

            refreshCurrentBooking();

        }

    }


    /* 23. EVENT LISTENERS
       ============================================== */

    function bindEvents() {

        $("manage-booking-form").addEventListener(
            "submit",
            retrieveBooking
        );

        $("booking-reference-input").addEventListener(
            "input",
            (event) => {

                event.target.value = event.target.value
                    .toUpperCase()
                    .replace(/[^A-Z0-9]/g, "")
                    .slice(0, 6);

                clearRetrievalErrors();

            }
        );

        $("booking-surname-input").addEventListener(
            "input",
            clearRetrievalErrors
        );

        $("retrieve-another-booking").addEventListener(
            "click",
            showLandingPage
        );

        $("close-booking").addEventListener(
            "click",
            showLandingPage
        );

        $("manage-copy-reference").addEventListener(
            "click",
            copyReference
        );

        document.querySelectorAll(".manage-tab")
            .forEach((tab) => {

                tab.addEventListener("click", () => {

                    activateTab(tab.dataset.tab);

                });

                tab.addEventListener(
                    "keydown",
                    handleTabKeyboard
                );

            });

        document.querySelectorAll("[data-manage-tab]")
            .forEach((button) => {

                button.addEventListener("click", () => {

                    activateTab(
                        button.dataset.manageTab,
                        true
                    );

                    scrollToElement(
                        $("manage-details-section")
                    );

                });

            });

        $("manage-checkin-link").addEventListener(
            "click",
            (event) => {

                if (
                    event.currentTarget.getAttribute(
                        "aria-disabled"
                    ) === "true"
                ) {

                    event.preventDefault();

                    announce(
                        "Online check-in is unavailable."
                    );

                }

            }
        );

        $("edit-contact-button").addEventListener(
            "click",
            openContactEditor
        );

        $("cancel-contact-edit").addEventListener(
            "click",
            closeContactEditor
        );

        $("manage-contact-form").addEventListener(
            "submit",
            saveContact
        );

        $("cancel-booking-button").addEventListener(
            "click",
            openCancellationDialog
        );

        $("keep-booking-button").addEventListener(
            "click",
            closeCancellationDialog
        );

        $("cancel-booking-acknowledgement").addEventListener(
            "change",
            (event) => {

                $("confirm-cancellation-button").disabled =
                    !event.target.checked;

            }
        );

        $("confirm-cancellation-button").addEventListener(
            "click",
            confirmCancellation
        );

        $("manage-cancellation-dialog").addEventListener(
            "close",
            () => {

                state.cancellation = null;

            }
        );

        window.addEventListener(
            "storage",
            handleStorageChange
        );

        window.addEventListener(
            "pageshow",
            (event) => {

                if (event.persisted) {
                    refreshCurrentBooking();
                }

            }
        );

    }


    /* 24. INITIALISATION
       ============================================== */

    function initialise() {

        bindEvents();

        loadURLParameters();

        setHidden("manage-loading", true);

        setHidden("manage-booking-interface", true);

        if (!window.VeloraFlightEngine) {

            $("retrieve-booking-button").disabled = true;

            showRetrievalError(
                "The booking system could not be loaded. " +
                "Please refresh the page."
            );

        }

    }

    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            initialise
        );

    } else {

        initialise();

    }

})();


/* ==================================================
   END OF MANAGE BOOKING CONTROLLER
   ================================================== */
