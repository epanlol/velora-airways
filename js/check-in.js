
/* ==================================================
   VELORA AIRWAYS
   Online Check-in System
   ================================================== */

document.addEventListener("DOMContentLoaded", () => {

    "use strict";


    /* 01. CONFIGURATION
       ============================================== */

    const CONFIG = Object.freeze({

        storageKey: "veloraBookings",

        openingHours: 48,

        closingHours: 1,

        boardingMinutes: 40,

        millisecondsPerHour: 60 * 60 * 1000,

        millisecondsPerMinute: 60 * 1000

    });


    const CABIN_NAMES = {

        economy: "Economy Class",

        "premium-economy": "Premium Economy",

        business: "Business Class",

        first: "First Class"

    };


    const state = {

        booking: null,

        segments: [],

        selectedSegment: null,

        selectedPassengers: new Set(),

        displayedRecords: [],

        currentStep: 1,

        processing: false

    };


    /* 02. DOM REFERENCES
       ============================================== */

    const $ = (id) => document.getElementById(id);


    const elements = {

        retrievalSection: $("checkin-retrieval-section"),

        retrievalForm: $("checkin-retrieval-form"),

        referenceInput: $("checkin-reference-input"),

        surnameInput: $("checkin-surname-input"),

        referenceError: $("checkin-reference-error"),

        surnameError: $("checkin-surname-error"),

        retrievalError: $("checkin-retrieval-error"),

        retrievalErrorMessage:
            $("checkin-retrieval-error-message"),

        retrieveButton: $("checkin-retrieve-button"),

        loading: $("checkin-loading"),

        interface: $("checkin-interface"),

        flightList: $("checkin-flight-list"),

        noFlights: $("checkin-no-flights"),

        passengerList: $("checkin-passenger-list"),

        selectAll: $("checkin-select-all"),

        selectionCount: $("checkin-selection-count"),

        continueFlight: $("checkin-continue-flight"),

        continuePassengers:
            $("checkin-continue-passengers"),

        declarationForm: $("checkin-declaration-form"),

        declarationError: $("checkin-declaration-error"),

        passengerError: $("checkin-passenger-error"),

        confirmationDialog:
            $("checkin-confirmation-dialog"),

        dialogError: $("checkin-dialog-error"),

        dialogConfirm: $("checkin-dialog-confirm"),

        boardingPassList: $("checkin-boarding-pass-list"),

        announcement: $("checkin-announcement")

    };


    const panels = [

        $("checkin-flight-panel"),

        $("checkin-passenger-panel"),

        $("checkin-declaration-panel"),

        $("checkin-boarding-panel")

    ];


    const declarationIds = [

        "checkin-details-confirmed",

        "checkin-baggage-confirmed",

        "checkin-documents-confirmed",

        "checkin-demo-confirmed"

    ];


    const informationSections = [

        "checkin-guide-section",

        "checkin-timeline-section",

        "checkin-travel-section",

        "checkin-faq-section",

        "checkin-support-section"

    ];


    /* 03. GENERAL UTILITIES
       ============================================== */

    function setText(id, value) {

        const element = $(id);

        if (element) {

            element.textContent = value ?? "—";

        }

    }


    function setField(root, name, value) {

        const element = root.querySelector(
            `[data-field="${name}"]`
        );

        if (element) {

            element.textContent = value ?? "—";

        }

    }


    function cloneTemplate(id) {

        const template = $(id);

        if (!template) {

            throw new Error(
                `Missing HTML template: ${id}`
            );

        }

        return template.content
            .firstElementChild
            .cloneNode(true);

    }


    function announce(message) {

        elements.announcement.textContent = message;

    }


    function normaliseReference(value) {

        return String(value || "")
            .trim()
            .toUpperCase();

    }


    function normaliseName(value) {

        return String(value || "")
            .normalize("NFKC")
            .trim()
            .replace(/\s+/g, " ")
            .toLocaleLowerCase();

    }


    function passengerName(passenger) {

        return [

            passenger.title,

            passenger.givenName,

            passenger.surname

        ].filter(Boolean).join(" ");

    }


    function cabinName(cabin) {

        return CABIN_NAMES[cabin] || cabin || "—";

    }


    function timestamp(value) {

        if (typeof value === "number") {

            return value;

        }

        return Date.parse(value);

    }


    function formatDate(value) {

        if (!value) {

            return "—";

        }

        const date = /^\d{4}-\d{2}-\d{2}$/.test(value)

            ? new Date(`${value}T12:00:00`)

            : new Date(value);


        if (Number.isNaN(date.getTime())) {

            return "—";

        }


        return new Intl.DateTimeFormat("en-GB", {

            day: "2-digit",

            month: "short",

            year: "numeric"

        }).format(date);

    }


    function formatLocalDateTime(value, timezone) {

        const date = new Date(timestamp(value));

        if (Number.isNaN(date.getTime())) {

            return "—";

        }

        const options = {

            day: "2-digit",

            month: "short",

            year: "numeric",

            hour: "2-digit",

            minute: "2-digit",

            hourCycle: "h23",

            timeZone: timezone || "Asia/Kuala_Lumpur",

            timeZoneName: "short"

        };


        try {

            return new Intl.DateTimeFormat(
                "en-GB",
                options
            ).format(date);

        } catch {

            options.timeZone = "UTC";

            return new Intl.DateTimeFormat(
                "en-GB",
                options
            ).format(date);

        }

    }


    function formatLocalTime(value, timezone) {

        const date = new Date(timestamp(value));

        if (Number.isNaN(date.getTime())) {

            return "—";

        }


        try {

            return new Intl.DateTimeFormat("en-GB", {

                hour: "2-digit",

                minute: "2-digit",

                hourCycle: "h23",

                timeZone:
                    timezone || "Asia/Kuala_Lumpur"

            }).format(date);

        } catch {

            return "—";

        }

    }


    function formatDuration(minutes) {

        const total = Number(minutes);

        if (!Number.isFinite(total) || total < 0) {

            return "—";

        }

        const hours = Math.floor(total / 60);

        const remaining = total % 60;

        return `${hours}h ${remaining}m`;

    }


    function generatePassId() {

        const bytes = new Uint8Array(6);

        window.crypto.getRandomValues(bytes);

        const code = Array.from(bytes)

            .map((byte) =>
                byte.toString(16).padStart(2, "0")
            )

            .join("")

            .toUpperCase();


        return `DEMO-${code}`;

    }


    function scrollToPanel(panel) {

        const reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;


        panel.scrollIntoView({

            behavior: reducedMotion ? "auto" : "smooth",

            block: "start"

        });


        const heading = panel.querySelector("h2");

        if (heading) {

            heading.setAttribute("tabindex", "-1");

            heading.focus({

                preventScroll: true

            });

        }

    }


    /* 04. LOCAL BOOKING STORAGE
       ============================================== */

    function readBookings() {

        let raw;

        try {

            raw = localStorage.getItem(
                CONFIG.storageKey
            );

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
                "The saved reservation database could " +
                "not be read."
            );

        }


        if (!Array.isArray(bookings)) {

            throw new Error(
                "The reservation database has an " +
                "unexpected format."
            );

        }

        return bookings;

    }


    function findBooking(reference) {

        const normalised =
            normaliseReference(reference);


        return readBookings().find((booking) =>

            normaliseReference(booking.reference)
                === normalised

        ) || null;

    }


    function writeBookings(bookings) {

        try {

            localStorage.setItem(

                CONFIG.storageKey,

                JSON.stringify(bookings)

            );

        } catch {

            throw new Error(
                "Your check-in could not be saved. " +
                "Browser storage may be unavailable or full."
            );

        }

    }


    function matchesSurname(booking, surname) {

        const input = normaliseName(surname);


        if (!input) {

            return false;

        }


        return booking.passengers.some((passenger) => {

            const savedName = passenger.surname

                || passenger.givenName;


            return normaliseName(savedName) === input;

        });

    }


    function isCancelled(booking) {

        return String(booking.status || "")

            .toLowerCase()

            === "cancelled";

    }


    function getRecords(booking = state.booking) {

        return Array.isArray(
            booking?.checkIn?.records
        )

            ? booking.checkIn.records

            : [];

    }


    function getRecord(segmentId, passengerId,
                       booking = state.booking) {

        return getRecords(booking).find((record) =>

            record.segmentId === segmentId &&

            record.passengerId === passengerId

        ) || null;

    }


    function getSegmentRecords(segmentId,
                               booking = state.booking) {

        return getRecords(booking).filter((record) =>

            record.segmentId === segmentId

        );

    }


    function validateBooking(booking) {

        if (!booking || !booking.reference) {

            throw new Error(
                "This reservation could not be retrieved."
            );

        }


        if (!Array.isArray(booking.passengers) ||

            booking.passengers.length === 0) {

            throw new Error(
                "No passengers were found in this booking."
            );

        }


        if (!booking.outbound?.itinerary?.segments?.length) {

            throw new Error(
                "No flight itinerary was found."
            );

        }

        if (
            !["confirmed", "cancelled"].includes(
                booking.status
            )
        ) {

            throw new Error(
                "This reservation does not have a supported booking status."
            );

        }
        if (booking.simulation !== true) {

            throw new Error(
                "Only demonstration reservations " +
                "are supported."
            );

        }

    }


    /* 05. FLIGHT SEGMENT MANAGEMENT
       ============================================== */

    function buildSegments(booking) {

        const segments = [];


        function append(selection, direction) {

            if (!selection?.itinerary?.segments) {

                return;

            }


            const itinerary = selection.itinerary;

            const cabin = itinerary.cabin

                || booking.search?.cabin

                || "economy";


            itinerary.segments.forEach(
                (segment, index) => {

                    segments.push({

                        ...segment,

                        originalId: segment.id,

                        id: `${direction}-${index + 1}-` +

                            `${segment.flightNumber}-` +

                            `${segment.departureDate}`,

                        direction,

                        directionLabel:

                            direction === "outbound"

                                ? "Outbound"

                                : "Return",

                        segmentNumber: index + 1,

                        segmentCount:
                            itinerary.segments.length,

                        cabin,

                        cabinName: cabinName(cabin),

                        packageId: selection.package

                    });

                }
            );

        }


        append(booking.outbound, "outbound");

        append(booking.inbound, "inbound");


        return segments;

    }


    function getSeatAssignment(segmentId,
                               passengerId,
                               booking = state.booking) {

        const savedSeat =
            booking.seatAssignments?.find((seat) =>

                seat.segmentId === segmentId &&

                seat.passengerId === passengerId

            );


        if (savedSeat?.seatNumber) {

            return {

                number: savedSeat.seatNumber,

                position: savedSeat.position || "—"

            };

        }


        const selection =
            booking.seatSelections
                ?.[segmentId]
                ?.[passengerId]
                ?.seat;


        if (selection?.number) {

            return {

                number: selection.number,

                position: selection.position || "—"

            };

        }


        return null;

    }


    function getTicket(passengerId,
                       booking = state.booking) {

        return booking.tickets?.find((ticket) =>

            ticket.passengerId === passengerId

        ) || null;

    }


    /* 06. CHECK-IN ELIGIBILITY ENGINE
       ============================================== */

    function getCheckinWindow(segment,
                              booking = state.booking,
                              now = Date.now()) {

        const departure = timestamp(
            segment.departureUTC
        );


        const opensAt = departure -

            CONFIG.openingHours *

            CONFIG.millisecondsPerHour;


        const closesAt = departure -

            CONFIG.closingHours *

            CONFIG.millisecondsPerHour;


        const result = {

            departure,

            opensAt,

            closesAt,

            eligible: false,

            status: "",

            label: "",

            title: "",

            description: ""

        };


        if (isCancelled(booking)) {

            return {

                ...result,

                status: "cancelled",

                label: "Cancelled",

                title: "Reservation cancelled",

                description:

                    "Online check-in is not available " +

                    "for cancelled reservations."

            };

        }


        if (!Number.isFinite(departure)) {

            return {

                ...result,

                status: "closed",

                label: "Unavailable",

                title: "Flight information unavailable",

                description:

                    "The scheduled departure could " +

                    "not be verified."

            };

        }


        if (now >= departure) {

            return {

                ...result,

                status: "departed",

                label: "Departed",

                title: "Scheduled departure has passed",

                description:

                    "Online check-in is no longer available."

            };

        }


        if (now < opensAt) {

            return {

                ...result,

                status: "upcoming",

                label: "Not yet open",

                title: "Online check-in opens",

                description: formatLocalDateTime(

                    opensAt,

                    segment.departureTimezone

                )

            };

        }


        if (now >= closesAt) {

            return {

                ...result,

                status: "closed",

                label: "Check-in closed",

                title: "Online check-in has closed",

                description:

                    "The check-in window closed at " +

                    formatLocalDateTime(

                        closesAt,

                        segment.departureTimezone

                    )

            };

        }


        return {

            ...result,

            eligible: true,

            status: "open",

            label: "Check-in open",

            title: "Available for online check-in",

            description:

                "Complete check-in before " +

                formatLocalDateTime(

                    closesAt,

                    segment.departureTimezone

                )

        };

    }


    function getEligiblePassengers(
        segment,
        booking = state.booking
    ) {

        if (!getCheckinWindow(
            segment,
            booking
        ).eligible) {

            return [];

        }


        return booking.passengers.filter((passenger) => {

            const alreadyCheckedIn = getRecord(

                segment.id,

                passenger.id,

                booking

            );


            const seat = getSeatAssignment(

                segment.id,

                passenger.id,

                booking

            );


            const ticket = getTicket(
                passenger.id,
                booking
            );

            return (

                !alreadyCheckedIn &&

                Boolean(seat) &&

                Boolean(ticket) &&

                ticket.status === "issued"

            );

        });

    }


    function getOverallCheckinStatus(booking) {

        const segments = buildSegments(booking);

        const total =

            segments.length * booking.passengers.length;


        let completed = 0;


        segments.forEach((segment) => {

            booking.passengers.forEach((passenger) => {

                if (getRecord(

                    segment.id,

                    passenger.id,

                    booking

                )) {

                    completed++;

                }

            });

        });


        if (total > 0 && completed === total) {

            return "checked-in";

        }


        if (completed > 0) {

            return "partially-checked-in";

        }


        return "not-checked-in";

    }


    /* 07. FORM VALIDATION
       ============================================== */

    function clearRetrievalErrors() {

        [

            elements.referenceInput,

            elements.surnameInput

        ].forEach((input) => {

            input.removeAttribute("aria-invalid");

            input.classList.remove("is-invalid");

        });


        elements.referenceError.hidden = true;

        elements.surnameError.hidden = true;

        elements.retrievalError.hidden = true;

    }


    function setInputError(input, error, message) {

        input.setAttribute("aria-invalid", "true");

        input.classList.add("is-invalid");

        error.textContent = message;

        error.hidden = false;

    }


    function showRetrievalError(message) {

        elements.retrievalErrorMessage.textContent =
            message;

        elements.retrievalError.hidden = false;

        announce(message);

    }


    function showError(element, message) {

        element.textContent = message;

        element.hidden = false;

        announce(message);

    }


    function validateRetrievalForm() {

        clearRetrievalErrors();


        const reference = normaliseReference(
            elements.referenceInput.value
        );


        const surname =
            elements.surnameInput.value.trim();


        let valid = true;


        if (!/^[A-Z0-9]{6}$/.test(reference)) {

            setInputError(

                elements.referenceInput,

                elements.referenceError,

                "Enter a valid six-character booking reference."

            );

            valid = false;

        }


        if (!surname) {

            setInputError(

                elements.surnameInput,

                elements.surnameError,

                "Enter the passenger surname or given name."

            );

            valid = false;

        }


        if (!valid) {

            elements.retrievalForm

                .querySelector('[aria-invalid="true"]')

                ?.focus();

            return null;

        }


        return {

            reference,

            surname

        };

    }


    /* 08. BOOKING RETRIEVAL
       ============================================== */

    function retrieveBooking(event) {

        event.preventDefault();


        if (state.processing) {

            return;

        }


        const details = validateRetrievalForm();


        if (!details) {

            return;

        }


        state.processing = true;

        elements.retrieveButton.disabled = true;

        elements.loading.hidden = false;


        try {

            const booking = findBooking(
                details.reference
            );


            if (!booking) {

                throw new Error(
                    "We could not find a reservation with " +
                    "that reference and passenger name. " +
                    "Please check your details."
                );

            }


            validateBooking(booking);


            if (!matchesSurname(
                booking,
                details.surname
            )) {

                throw new Error(
                    "We could not find a reservation with " +
                    "that reference and passenger name. " +
                    "Please check your details."
                );

            }


            openBooking(booking);

        } catch (error) {

            showRetrievalError(error.message);

        } finally {

            state.processing = false;

            elements.retrieveButton.disabled = false;

            elements.loading.hidden = true;

        }

    }


    function openBooking(booking) {

        state.booking = booking;

        state.segments = buildSegments(booking);

        state.selectedSegment = null;

        state.selectedPassengers.clear();

        state.displayedRecords = [];


        elements.retrievalSection.hidden = true;

        elements.interface.hidden = false;


        informationSections.forEach((id) => {

            $(id).hidden = true;

        });


        renderBookingOverview();

        renderFlights();

        renderSidebar();

        showStep(1, false);


        $("checkin-journey-title").focus();

        announce("Your reservation has been retrieved.");

    }


    function closeBooking() {

        state.booking = null;

        state.segments = [];

        state.selectedSegment = null;

        state.selectedPassengers.clear();

        state.displayedRecords = [];


        elements.interface.hidden = true;

        elements.retrievalSection.hidden = false;


        elements.flightList.replaceChildren();

        elements.passengerList.replaceChildren();

        elements.boardingPassList.replaceChildren();

        $("checkin-selected-flight").replaceChildren();

        $("checkin-declaration-summary").replaceChildren();


        elements.retrievalForm.reset();

        elements.declarationForm.reset();


        clearRetrievalErrors();


        informationSections.forEach((id) => {

            $(id).hidden = false;

        });


        elements.referenceInput.focus();

        announce("Reservation closed.");

    }


    /* 09. BOOKING OVERVIEW
       ============================================== */

    function renderBookingOverview() {

        const booking = state.booking;

        const outbound = booking.outbound.itinerary;

        const inbound = booking.inbound?.itinerary;


        const route =

            `${outbound.originCity || outbound.origin}` +

            " – " +

            `${outbound.destinationCity || outbound.destination}`;


        const dates = inbound

            ? `${formatDate(outbound.departureDate)} – ` +

              `${formatDate(inbound.departureDate)}`

            : formatDate(outbound.departureDate);


        const count = booking.passengers.length;


        setText("checkin-journey-title", route);

        setText("checkin-journey-dates", dates);

        setText(

            "checkin-passenger-count",

            `${count} passenger${count === 1 ? "" : "s"}`

        );

        setText(

            "checkin-cabin-name",

            cabinName(

                outbound.cabin || booking.search?.cabin

            )

        );

        setText(

            "checkin-booking-reference",

            booking.reference

        );


        const status = $("checkin-booking-status");

        const notice = $("checkin-notice-section");


        if (isCancelled(booking)) {

            status.textContent = "Cancelled";

            status.dataset.status = "cancelled";


            notice.hidden = false;

            setText(

                "checkin-notice-title",

                "This reservation has been cancelled."

            );

            setText(

                "checkin-notice-message",

                "Online check-in is unavailable for " +

                "cancelled reservations."

            );

        } else {

            const overall =
                getOverallCheckinStatus(booking);


            status.dataset.status = "confirmed";


            status.textContent =

                overall === "checked-in"

                    ? "Check-in completed"

                    : overall === "partially-checked-in"

                        ? "Partially checked in"

                        : "Confirmed";


            notice.hidden = true;

        }


        const manageUrl =

            "manage-booking.html?reference=" +

            encodeURIComponent(booking.reference);


        $("checkin-manage-link").href = manageUrl;

        $("checkin-finish-link").href = manageUrl;

    }


    /* 10. FLIGHT SELECTION
       ============================================== */

    function renderFlights() {

        elements.flightList.replaceChildren();


        let eligibleCount = 0;


        state.segments.forEach((segment) => {

            const card = cloneTemplate(
                "checkin-flight-template"
            );


            const windowInfo = getCheckinWindow(
                segment
            );


            const records = getSegmentRecords(
                segment.id
            );


            const eligible = getEligiblePassengers(
                segment
            );


            const allCheckedIn =

                records.length >=

                state.booking.passengers.length;


            const direction =

                `${segment.directionLabel} flight` +

                (segment.segmentCount > 1

                    ? ` · Segment ${segment.segmentNumber}` +

                      ` of ${segment.segmentCount}`

                    : "");


            setField(card, "direction", direction);

            setField(

                card,

                "flight-number",

                segment.flightNumber

            );

            setField(card, "aircraft", segment.aircraftName);

            setField(

                card,

                "departure-time",

                segment.departureTime

            );

            setField(card, "origin", segment.origin);

            setField(card, "origin-city", segment.originCity);

            setField(

                card,

                "departure-date",

                formatDate(segment.departureDate)

            );

            setField(

                card,

                "arrival-time",

                segment.arrivalTime

            );

            setField(

                card,

                "destination",

                segment.destination

            );

            setField(

                card,

                "destination-city",

                segment.destinationCity

            );

            setField(

                card,

                "arrival-date",

                formatDate(segment.arrivalDate)

            );

            setField(

                card,

                "duration",

                formatDuration(segment.durationMinutes)

            );

            setField(card, "cabin", segment.cabinName);


            const status = card.querySelector(
                '[data-field="status"]'
            );


            if (allCheckedIn && !isCancelled(state.booking)) {

                status.textContent = "Checked in";

                status.dataset.status = "checked-in";

            } else {

                status.textContent = windowInfo.label;

                status.dataset.status = windowInfo.status;

            }


            setField(

                card,

                "window-title",

                windowInfo.title

            );

            setField(

                card,

                "window-description",

                windowInfo.description

            );

            setField(

                card,

                "passenger-status",

                `${records.length} of ` +

                `${state.booking.passengers.length} ` +

                "passengers checked in"

            );


            const selectButton = card.querySelector(
                '[data-action="select-flight"]'
            );


            const viewButton = card.querySelector(
                '[data-action="view-boarding-passes"]'
            );


            selectButton.disabled = eligible.length === 0;


            if (eligible.length > 0) {

                eligibleCount++;

            }


            if (allCheckedIn) {

                selectButton.textContent = "Checked in";

            } else if (!windowInfo.eligible) {

                selectButton.textContent = "Unavailable";

            } else if (eligible.length === 0) {

                selectButton.textContent = "No eligible passengers";

            }


            const selected =

                state.selectedSegment?.id === segment.id;


            selectButton.setAttribute(

                "aria-pressed",

                String(selected)

            );


            if (selected) {

                card.classList.add("is-selected");

                selectButton.textContent = "Selected";

            }


            selectButton.addEventListener("click", () => {

                selectFlight(segment.id);

            });


            viewButton.hidden =

                records.length === 0 ||

                isCancelled(state.booking);


            viewButton.addEventListener("click", () => {

                state.selectedSegment = segment;

                state.selectedPassengers.clear();

                showBoardingPasses(records, false);

            });


            elements.flightList.append(card);

        });


        elements.noFlights.hidden = eligibleCount > 0;


        elements.continueFlight.disabled =

            !state.selectedSegment ||

            getEligiblePassengers(
                state.selectedSegment
            ).length === 0;

    }


    function selectFlight(segmentId) {

        const segment = state.segments.find((item) =>

            item.id === segmentId

        );


        if (!segment) {

            return;

        }


        if (!getEligiblePassengers(segment).length) {

            renderFlights();

            announce(
                "This flight is not available for check-in."
            );

            return;

        }


        state.selectedSegment = segment;

        state.selectedPassengers.clear();


        renderFlights();

        renderSidebar();


        announce(
            `${segment.flightNumber} selected.`
        );

    }


    function continueToPassengers() {

        if (!state.selectedSegment) {

            return;

        }


        if (!getEligiblePassengers(
            state.selectedSegment
        ).length) {

            renderFlights();

            announce(
                "No eligible passengers remain for this flight."
            );

            return;

        }


        renderSelectedFlight();

        renderPassengers();

        showStep(2);

    }


    /* 11. PASSENGER SELECTION
       ============================================== */

    function renderSelectedFlight() {

        const segment = state.selectedSegment;


        const card = cloneTemplate(
            "checkin-selected-flight-template"
        );


        setField(

            card,

            "route",

            `${segment.originCity} (${segment.origin}) – ` +

            `${segment.destinationCity} (${segment.destination})`

        );

        setField(

            card,

            "flight-details",

            `${segment.flightNumber} · ` +

            `${formatDate(segment.departureDate)} · ` +

            segment.departureTime

        );

        setField(card, "cabin", segment.cabinName);


        $("checkin-selected-flight").replaceChildren(card);

    }


    function renderPassengers() {

        elements.passengerList.replaceChildren();

        elements.passengerError.hidden = true;


        const segment = state.selectedSegment;


        const eligibleIds = new Set(

            getEligiblePassengers(segment)

                .map((passenger) => passenger.id)

        );


        state.selectedPassengers = new Set(

            [...state.selectedPassengers].filter((id) =>

                eligibleIds.has(id)

            )

        );


        state.booking.passengers.forEach(
            (passenger, index) => {

                const card = cloneTemplate(
                    "checkin-passenger-template"
                );


                const checkbox = card.querySelector(
                    '[data-field="checkbox"]'
                );


                const seat = getSeatAssignment(

                    segment.id,

                    passenger.id

                );


                const ticket = getTicket(passenger.id);


                const record = getRecord(

                    segment.id,

                    passenger.id

                );


                const eligible = eligibleIds.has(
                    passenger.id
                );


                setField(

                    card,

                    "passenger-number",

                    `PASSENGER ${index + 1}`

                );

                setField(

                    card,

                    "name",

                    passengerName(passenger)

                );

                setField(

                    card,

                    "type",

                    passenger.type === "adult"

                        ? "Adult passenger"

                        : "Passenger"

                );

                setField(

                    card,

                    "ticket-number",

                    ticket?.ticketNumber

                        ? `Ticket: ${ticket.ticketNumber}`

                        : "Demonstration ticket"

                );

                setField(

                    card,

                    "seat",

                    seat?.number || "—"

                );

                setField(

                    card,

                    "seat-position",

                    seat?.position || "Not assigned"

                );


                const status = card.querySelector(
                    '[data-field="status"]'
                );


                if (record) {

                    status.textContent = "Checked in";

                    status.dataset.status = "checked-in";

                } else if (eligible) {

                    status.textContent = "Eligible";

                    status.dataset.status = "eligible";

                } else {

                    status.textContent = seat

                        ? "Unavailable"

                        : "Seat not assigned";

                    status.dataset.status = "unavailable";

                }


                checkbox.value = passenger.id;

                checkbox.disabled = !eligible;

                checkbox.checked =
                    state.selectedPassengers.has(
                        passenger.id
                    );


                checkbox.setAttribute(

                    "aria-label",

                    `Select ${passengerName(passenger)}`

                );


                checkbox.addEventListener("change", () => {

                    if (checkbox.checked) {

                        state.selectedPassengers.add(
                            passenger.id
                        );

                    } else {

                        state.selectedPassengers.delete(
                            passenger.id
                        );

                    }


                    updatePassengerSelection();

                });


                elements.passengerList.append(card);

            }
        );


        updatePassengerSelection();

    }


    function updatePassengerSelection() {

        const eligible = getEligiblePassengers(
            state.selectedSegment
        );


        const count = state.selectedPassengers.size;


        elements.selectionCount.textContent =

            `${count} selected`;


        elements.selectAll.disabled =
            eligible.length === 0;


        elements.selectAll.checked =

            eligible.length > 0 &&

            count === eligible.length;


        elements.selectAll.indeterminate =

            count > 0 && count < eligible.length;


        elements.continuePassengers.disabled = count === 0;


        elements.passengerList

            .querySelectorAll(
                ".checkin-passenger-checkbox"
            )

            .forEach((checkbox) => {

                checkbox.checked =

                    state.selectedPassengers.has(
                        checkbox.value
                    );

            });


        renderSidebar();

    }


    function selectAllPassengers() {

        state.selectedPassengers.clear();


        if (elements.selectAll.checked) {

            getEligiblePassengers(
                state.selectedSegment
            ).forEach((passenger) => {

                state.selectedPassengers.add(
                    passenger.id
                );

            });

        }


        updatePassengerSelection();

    }


    function validateSelectedPassengers() {

        if (!state.selectedSegment) {

            throw new Error("Select a flight first.");

        }


        if (!getCheckinWindow(
            state.selectedSegment
        ).eligible) {

            throw new Error(
                "The check-in window is no longer open."
            );

        }


        if (state.selectedPassengers.size === 0) {

            throw new Error(
                "Select at least one eligible passenger."
            );

        }


        const eligibleIds = new Set(

            getEligiblePassengers(
                state.selectedSegment
            ).map((passenger) => passenger.id)

        );


        for (const id of state.selectedPassengers) {

            if (!eligibleIds.has(id)) {

                throw new Error(
                    "One or more selected passengers " +
                    "are no longer eligible."
                );

            }

        }

    }


    /* 12. TRAVEL DECLARATION
       ============================================== */

    function continueToDeclaration() {

        try {

            validateSelectedPassengers();

            elements.passengerError.hidden = true;

            renderDeclaration();

            resetDeclarations();

            showStep(3);

        } catch (error) {

            showError(

                elements.passengerError,

                error.message

            );

        }

    }


    function renderDeclaration() {

        const segment = state.selectedSegment;


        const card = cloneTemplate(
            "checkin-declaration-template"
        );


        setField(

            card,

            "flight",

            `${segment.flightNumber} · ${segment.aircraftName}`

        );

        setField(

            card,

            "route",

            `${segment.origin} – ${segment.destination}`

        );

        setField(

            card,

            "departure",

            formatLocalDateTime(

                segment.departureUTC,

                segment.departureTimezone

            )

        );

        setField(card, "cabin", segment.cabinName);


        const list = card.querySelector(
            '[data-field="passengers"]'
        );


        state.booking.passengers

            .filter((passenger) =>

                state.selectedPassengers.has(passenger.id)

            )

            .forEach((passenger) => {

                const item = document.createElement("li");


                const seat = getSeatAssignment(

                    segment.id,

                    passenger.id

                );


                item.textContent =

                    `${passengerName(passenger)} — ` +

                    `Seat ${seat?.number || "—"}`;


                list.append(item);

            });


        $("checkin-declaration-summary")

            .replaceChildren(card);

    }


    function resetDeclarations() {

        elements.declarationForm.reset();

        elements.declarationError.hidden = true;


        declarationIds.forEach((id) => {

            $(id).removeAttribute("aria-invalid");

        });

    }


    function validateDeclarations() {

        let firstInvalid = null;


        declarationIds.forEach((id) => {

            const checkbox = $(id);


            if (!checkbox.checked) {

                checkbox.setAttribute(

                    "aria-invalid",

                    "true"

                );


                if (!firstInvalid) {

                    firstInvalid = checkbox;

                }

            } else {

                checkbox.removeAttribute("aria-invalid");

            }

        });


        if (firstInvalid) {

            firstInvalid.focus();

            throw new Error(
                "Please confirm all passenger declarations " +
                "before continuing."
            );

        }

    }


    function requestConfirmation(event) {

        event.preventDefault();


        try {

            validateSelectedPassengers();

            validateDeclarations();


            elements.declarationError.hidden = true;

            elements.dialogError.hidden = true;


            setText(

                "checkin-dialog-flight",

                state.selectedSegment.flightNumber

            );

            setText(

                "checkin-dialog-route",

                `${state.selectedSegment.origin} – ` +

                state.selectedSegment.destination

            );

            setText(

                "checkin-dialog-passengers",

                state.selectedPassengers.size

            );


            if (typeof elements.confirmationDialog
                .showModal === "function") {

                elements.confirmationDialog.showModal();

            } else if (window.confirm(

                "Complete demonstration check-in " +

                "for the selected passengers?"

            )) {

                completeCheckin();

            }

        } catch (error) {

            showError(

                elements.declarationError,

                error.message

            );

        }

    }


    /* 13. BOARDING PASS RECORD GENERATION
       ============================================== */

    function getBoardingGroup(cabin, seatNumber) {

        if (cabin === "first") {

            return "1";

        }


        if (cabin === "business") {

            return "1";

        }


        if (cabin === "premium-economy") {

            return "2";

        }


        const row = parseInt(seatNumber, 10);


        return Number.isFinite(row) && row >= 25

            ? "3"

            : "4";

    }


    function createCheckinRecord(
        booking,
        segment,
        passenger
    ) {

        const seat = getSeatAssignment(

            segment.id,

            passenger.id,

            booking

        );


        if (!seat) {

            throw new Error(
                "A passenger does not have a seat assignment."
            );

        }


        const checkedInAt = new Date().toISOString();


        const boardingTimestamp =

            timestamp(segment.departureUTC) -

            CONFIG.boardingMinutes *

            CONFIG.millisecondsPerMinute;


        return {

            version: 1,

            id: generatePassId(),

            bookingReference: booking.reference,

            passengerId: passenger.id,

            passengerName: passengerName(passenger),

            segmentId: segment.id,

            direction: segment.direction,

            flightNumber: segment.flightNumber,

            aircraftId: segment.aircraftId,

            aircraftName: segment.aircraftName,

            origin: segment.origin,

            originCity: segment.originCity,

            destination: segment.destination,

            destinationCity: segment.destinationCity,

            departureDate: segment.departureDate,

            departureTime: segment.departureTime,

            departureUTC: segment.departureUTC,

            departureTimezone: segment.departureTimezone,

            arrivalDate: segment.arrivalDate,

            arrivalTime: segment.arrivalTime,

            cabin: segment.cabin,

            cabinName: segment.cabinName,

            terminal: segment.terminal || "TBA",

            gate: "TBA",

            boardingTime: formatLocalTime(

                boardingTimestamp,

                segment.departureTimezone

            ),

            boardingDate: new Intl.DateTimeFormat(

                "en-CA",

                {

                    year: "numeric",

                    month: "2-digit",

                    day: "2-digit",

                    timeZone:

                        segment.departureTimezone ||

                        "Asia/Kuala_Lumpur"

                }

            ).format(new Date(boardingTimestamp)),

            boardingGroup: getBoardingGroup(

                segment.cabin,

                seat.number

            ),

            seatNumber: seat.number,

            seatPosition: seat.position,

            ticketNumber:

                getTicket(passenger.id, booking)

                    ?.ticketNumber || null,

            checkedInAt,

            status: "checked-in",

            simulation: true,

            validForTravel: false,

            declarations: {

                passengerDetailsConfirmed: true,

                baggageSafetyConfirmed: true,

                travelRequirementsConfirmed: true,

                simulationConfirmed: true

            }

        };

    }


    /* 14. COMPLETE AND SAVE CHECK-IN
       ============================================== */

    function completeCheckin() {

        if (state.processing) {

            return;

        }


        state.processing = true;

        elements.dialogConfirm.disabled = true;

        elements.dialogError.hidden = true;


        try {

            validateDeclarations();


            // Read the latest stored booking to avoid
            // relying on outdated information.

            const bookings = readBookings();


            const index = bookings.findIndex((booking) =>

                booking.reference === state.booking.reference

            );


            if (index === -1) {

                throw new Error(
                    "This reservation no longer exists."
                );

            }


            const booking = bookings[index];

            validateBooking(booking);


            if (isCancelled(booking)) {

                throw new Error(
                    "This reservation has been cancelled."
                );

            }


            const latestSegments = buildSegments(booking);


            const segment = latestSegments.find((item) =>

                item.id === state.selectedSegment.id

            );


            if (!segment) {

                throw new Error(
                    "The selected flight is no longer " +

                    "part of this reservation."
                );

            }


            if (!getCheckinWindow(
                segment,
                booking
            ).eligible) {

                throw new Error(
                    "The check-in window is no longer open."
                );

            }


            const selectedIds = [

                ...state.selectedPassengers

            ];


            if (!selectedIds.length) {

                throw new Error(
                    "No passengers have been selected."
                );

            }


            const eligibleIds = new Set(

                getEligiblePassengers(segment, booking)

                    .map((passenger) => passenger.id)

            );


            const newRecords = [];


            selectedIds.forEach((passengerId) => {

                const passenger = booking.passengers.find(
                    (item) => item.id === passengerId
                );


                if (!passenger) {

                    throw new Error(
                        "A selected passenger could not be found."
                    );

                }


                if (getRecord(

                    segment.id,

                    passengerId,

                    booking

                )) {

                    throw new Error(
                        "A selected passenger has already " +

                        "checked in. Please retrieve your " +

                        "booking again."
                    );

                }


                if (!eligibleIds.has(passengerId)) {

                    throw new Error(
                        "A selected passenger is no longer eligible."
                    );

                }


                newRecords.push(

                    createCheckinRecord(

                        booking,

                        segment,

                        passenger

                    )

                );

            });


            const previousRecords = getRecords(booking);


            booking.checkIn = {

                ...(booking.checkIn || {}),

                records: [

                    ...previousRecords,

                    ...newRecords

                ],

                updatedAt: new Date().toISOString()

            };


            booking.checkIn.status =
                getOverallCheckinStatus(booking);


            booking.updatedAt = new Date().toISOString();


            if (!Array.isArray(booking.history)) {

                booking.history = [];

            }


            booking.history.push({

                action: "online-check-in",

                timestamp: new Date().toISOString(),

                description:

                    `${newRecords.length} passenger(s) ` +

                    `checked in for ${segment.flightNumber}.`,

                segmentId: segment.id,

                passengerIds: selectedIds

            });


            // Keep the main booking status confirmed.
            // Check-in progress is stored separately.

            bookings[index] = booking;


            writeBookings(bookings);


            state.booking = booking;

            state.segments = latestSegments;

            state.selectedSegment = segment;


            if (elements.confirmationDialog.open) {

                elements.confirmationDialog.close();

            }


            renderBookingOverview();

            showBoardingPasses(newRecords, true);


            announce(
                "Check-in completed successfully. " +

                "Your demonstration boarding passes are ready."
            );

        } catch (error) {

            const target = elements.confirmationDialog.open

                ? elements.dialogError

                : elements.declarationError;


            showError(target, error.message);

        } finally {

            state.processing = false;

            elements.dialogConfirm.disabled = false;

        }

    }


    /* 15. BOARDING PASS RENDERING
       ============================================== */

    function renderBoardingPass(record) {

        const card = cloneTemplate(
            "checkin-boarding-pass-template"
        );


        card.dataset.passId = record.id;


        const fields = {

            "cabin": record.cabinName,

            "passenger-name": record.passengerName,

            "origin": record.origin,

            "origin-city": record.originCity,

            "destination": record.destination,

            "destination-city": record.destinationCity,

            "flight-number": record.flightNumber,

            "departure-date":
                formatDate(record.departureDate),

            "departure-time": record.departureTime,

            "terminal": record.terminal,

            "gate": record.gate || "TBA",

            "boarding-time": record.boardingTime,

            "seat": record.seatNumber,

            "boarding-group": record.boardingGroup,

            "reference": record.bookingReference,

            "pass-id": record.id,

            "stub-name": record.passengerName,

            "stub-origin": record.origin,

            "stub-destination": record.destination,

            "stub-flight": record.flightNumber,

            "stub-seat": record.seatNumber,

            "stub-date": formatDate(record.departureDate),

            "stub-group": record.boardingGroup

        };


        Object.entries(fields).forEach(
            ([field, value]) => {

                setField(card, field, value);

            }
        );


        const boardingDateTime = new Date(

            timestamp(record.departureUTC) -

            CONFIG.boardingMinutes *

            CONFIG.millisecondsPerMinute

        );


        // Include the boarding date when boarding
        // occurs before midnight on the previous day.

        try {

            const parts = new Intl.DateTimeFormat(

                "en-GB",

                {

                    year: "numeric",

                    month: "2-digit",

                    day: "2-digit",

                    timeZone:

                        record.departureTimezone ||

                        "Asia/Kuala_Lumpur"

                }

            ).formatToParts(boardingDateTime);


            const values = {};


            parts.forEach((part) => {

                values[part.type] = part.value;

            });


            const boardingDate =

                `${values.year}-${values.month}-${values.day}`;


            if (boardingDate !== record.departureDate) {

                setField(

                    card,

                    "boarding-time",

                    `${record.boardingTime} · ` +

                    formatDate(boardingDate)

                );

            }

        } catch {

            // The original boarding time remains visible.

        }


        const printButton = card.querySelector(
            '[data-action="print-boarding-pass"]'
        );


        printButton.addEventListener("click", () => {

            printBoardingPass(card);

        });


        return card;

    }


    function showBoardingPasses(records, newlyCompleted) {

        state.displayedRecords = [...records];


        elements.boardingPassList.replaceChildren();


        records.forEach((record) => {

            elements.boardingPassList.append(

                renderBoardingPass(record)

            );

        });


        const count = records.length;


        setText(

            "checkin-success-message",

            newlyCompleted

                ? `Check-in is complete for ${count} ` +

                  `passenger${count === 1 ? "" : "s"}. ` +

                  "Your demonstration boarding passes are ready."

                : `Your ${count} saved demonstration ` +

                  `boarding pass${count === 1 ? "" : "es"} ` +

                  "can be viewed or printed below."

        );


        renderSidebar();

        showStep(4);

    }


    /* 16. BOARDING PASS PRINTING
       ============================================== */

    function clearPrintState() {

        document.body.classList.remove(
            "print-single-pass"
        );


        document.querySelectorAll(
            ".checkin-boarding-pass.is-print-target"
        ).forEach((card) => {

            card.classList.remove("is-print-target");

        });

    }


    function printBoardingPass(card) {

        clearPrintState();


        document.body.classList.add(
            "print-single-pass"
        );


        card.classList.add("is-print-target");


        try {

            window.print();

        } finally {

            clearPrintState();

        }

    }


    function printAllBoardingPasses() {

        if (!state.displayedRecords.length) {

            return;

        }


        clearPrintState();

        window.print();

    }


    window.addEventListener(

        "afterprint",

        clearPrintState

    );


    /* 17. CHECK-IN PROGRESS NAVIGATION
       ============================================== */

    function showStep(step, shouldScroll = true) {

        state.currentStep = step;


        panels.forEach((panel, index) => {

            panel.hidden = index + 1 !== step;

        });


        for (let index = 1; index <= 4; index++) {

            const item = $(`checkin-step-${index}`);

            const number = item.querySelector(
                ".checkin-progress-number"
            );


            item.classList.toggle(

                "is-current",

                index === step

            );


            item.classList.toggle(

                "is-complete",

                index < step || step === 4

            );


            if (index === step) {

                item.setAttribute("aria-current", "step");

            } else {

                item.removeAttribute("aria-current");

            }


            number.textContent =

                index < step || step === 4

                    ? "✓"

                    : String(index);

        }


        renderSidebar();


        if (shouldScroll) {

            scrollToPanel(panels[step - 1]);

        }

    }


    function returnToFlights() {

        try {

            const latest = findBooking(
                state.booking.reference
            );


            if (!latest) {

                throw new Error(
                    "The reservation could not be found."
                );

            }


            validateBooking(latest);


            state.booking = latest;

            state.segments = buildSegments(latest);

            state.selectedSegment = null;

            state.selectedPassengers.clear();

            state.displayedRecords = [];


            elements.boardingPassList.replaceChildren();


            resetDeclarations();

            renderBookingOverview();

            renderFlights();

            showStep(1);

        } catch (error) {

            closeBooking();

            showRetrievalError(error.message);

        }

    }


    /* 18. CHECK-IN SIDEBAR
       ============================================== */

    function renderSidebar() {

        const segment = state.selectedSegment;


        if (!segment) {

            setText("checkin-sidebar-origin", "—");

            setText("checkin-sidebar-origin-city", "—");

            setText("checkin-sidebar-destination", "—");

            setText("checkin-sidebar-destination-city", "—");

            setText("checkin-sidebar-flight", "Not selected");

            setText("checkin-sidebar-departure", "—");

            setText("checkin-sidebar-cabin", "—");

            setText("checkin-sidebar-passengers", "0");

            setText("checkin-sidebar-status", "Not started");

            setText(

                "checkin-sidebar-timing",

                "Select a flight to view its check-in availability."

            );

            return;

        }


        setText(

            "checkin-sidebar-origin",

            segment.origin

        );

        setText(

            "checkin-sidebar-origin-city",

            segment.originCity

        );

        setText(

            "checkin-sidebar-destination",

            segment.destination

        );

        setText(

            "checkin-sidebar-destination-city",

            segment.destinationCity

        );

        setText(

            "checkin-sidebar-flight",

            segment.flightNumber

        );

        setText(

            "checkin-sidebar-departure",

            `${formatDate(segment.departureDate)} · ` +

            segment.departureTime

        );

        setText(

            "checkin-sidebar-cabin",

            segment.cabinName

        );


        const records = getSegmentRecords(segment.id);


        const count = state.currentStep === 4

            ? state.displayedRecords.length

            : state.selectedPassengers.size;


        setText(

            "checkin-sidebar-passengers",

            count

        );


        const status =

            records.length === state.booking.passengers.length

                ? "Completed"

                : records.length > 0

                    ? "Partially checked in"

                    : state.currentStep >= 2

                        ? "In progress"

                        : "Flight selected";


        setText("checkin-sidebar-status", status);


        const windowInfo = getCheckinWindow(segment);


        setText(

            "checkin-sidebar-timing",

            windowInfo.description

        );

    }


    /* 19. URL PARAMETER INTEGRATION
       ============================================== */

    function readURLParameters() {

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

            parameters.get("lastname") ||

            "";


        if (reference) {

            elements.referenceInput.value =

                normaliseReference(reference).slice(0, 6);

        }


        if (surname) {

            elements.surnameInput.value =

                surname.slice(0, 100);

        }


        // Remove passenger information from the URL
        // after prefilling the retrieval form.

        if (surname) {

            try {

                const cleanURL = new URL(
                    window.location.href
                );


                cleanURL.searchParams.delete("surname");

                cleanURL.searchParams.delete("lastName");

                cleanURL.searchParams.delete("lastname");


                window.history.replaceState(

                    null,

                    "",

                    cleanURL.pathname +

                    cleanURL.search +

                    cleanURL.hash

                );

            } catch {

                // URL cleanup is optional.

            }

        }


        // Do not retrieve a reservation automatically.
        // The passenger must submit the retrieval form.

    }


    /* 20. EVENT LISTENERS
       ============================================== */

    function bindEvents() {

        elements.retrievalForm.addEventListener(

            "submit",

            retrieveBooking

        );


        elements.referenceInput.addEventListener(

            "input",

            () => {

                elements.referenceInput.value =

                    elements.referenceInput.value

                        .toUpperCase()

                        .replace(/[^A-Z0-9]/g, "")

                        .slice(0, 6);


                elements.referenceInput.removeAttribute(
                    "aria-invalid"
                );


                elements.referenceInput.classList.remove(
                    "is-invalid"
                );


                elements.referenceError.hidden = true;

                elements.retrievalError.hidden = true;

            }

        );


        elements.surnameInput.addEventListener(

            "input",

            () => {

                elements.surnameInput.removeAttribute(
                    "aria-invalid"
                );


                elements.surnameInput.classList.remove(
                    "is-invalid"
                );


                elements.surnameError.hidden = true;

                elements.retrievalError.hidden = true;

            }

        );


        $("checkin-another-booking").addEventListener(

            "click",

            closeBooking

        );


        $("checkin-close-booking").addEventListener(

            "click",

            closeBooking

        );


        elements.continueFlight.addEventListener(

            "click",

            continueToPassengers

        );


        elements.selectAll.addEventListener(

            "change",

            selectAllPassengers

        );


        $("checkin-back-passengers").addEventListener(

            "click",

            () => {

                renderFlights();

                showStep(1);

            }

        );


        elements.continuePassengers.addEventListener(

            "click",

            continueToDeclaration

        );


        $("checkin-back-declaration").addEventListener(

            "click",

            () => {

                renderPassengers();

                showStep(2);

            }

        );


        declarationIds.forEach((id) => {

            $(id).addEventListener("change", () => {

                $(id).removeAttribute("aria-invalid");

                elements.declarationError.hidden = true;

            });

        });


        elements.declarationForm.addEventListener(

            "submit",

            requestConfirmation

        );


        $("checkin-dialog-cancel").addEventListener(

            "click",

            () => {

                elements.confirmationDialog.close();

            }

        );


        elements.dialogConfirm.addEventListener(

            "click",

            completeCheckin

        );


        $("checkin-print-all").addEventListener(

            "click",

            printAllBoardingPasses

        );


        $("checkin-other-flight").addEventListener(

            "click",

            returnToFlights

        );


        // Refresh availability when the user returns
        // to this browser tab.

        document.addEventListener(

            "visibilitychange",

            () => {

                if (

                    document.visibilityState === "visible" &&

                    state.booking &&

                    state.currentStep === 1

                ) {

                    try {

                        const latest = findBooking(

                            state.booking.reference

                        );


                        if (!latest) {

                            closeBooking();

                            showRetrievalError(
                                "This reservation no longer exists."
                            );

                            return;

                        }


                        validateBooking(latest);


                        const selectedId =
                            state.selectedSegment?.id;


                        state.booking = latest;

                        state.segments =
                            buildSegments(latest);


                        state.selectedSegment =

                            state.segments.find((segment) =>

                                segment.id === selectedId

                            ) || null;


                        renderBookingOverview();

                        renderFlights();

                        renderSidebar();

                    } catch (error) {

                        closeBooking();

                        showRetrievalError(error.message);

                    }

                }

            }

        );


        // Refresh the flight selection screen when
        // the local reservation database changes.

        window.addEventListener("storage", (event) => {

            if (

                event.key === CONFIG.storageKey &&

                state.booking &&

                state.currentStep === 1

            ) {

                returnToFlights();

            }

        });

    }


    /* 21. INITIALISATION
       ============================================== */

    function initialise() {

        try {

            bindEvents();

            readURLParameters();

            clearRetrievalErrors();

            renderSidebar();


            elements.loading.hidden = true;

            elements.interface.hidden = true;

            elements.retrievalSection.hidden = false;


            console.info(
                "Velora Airways: Online check-in initialised."
            );

        } catch (error) {

            console.error(

                "Velora Airways check-in error:",

                error

            );


            showRetrievalError(

                "Online check-in could not be initialised. " +

                "Please refresh the page."

            );

        }

    }


    initialise();

});


/* ==================================================
   END OF ONLINE CHECK-IN SYSTEM
   ================================================== */
