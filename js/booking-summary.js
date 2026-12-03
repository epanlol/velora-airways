
/* ==================================================
   VELORA AIRWAYS
   Booking Summary & Confirmation
   ================================================== */

document.addEventListener("DOMContentLoaded", async () => {

    "use strict";

    const flightEngine = window.VeloraFlightEngine;
    const seatEngine = window.VeloraSeatEngine;

    const STORAGE_KEY = "veloraBookings";
    const DRAFT_KEY = "veloraBookingDraft";
    const CONFIRMED_KEY = "veloraConfirmedBooking";

    const $ = id => document.getElementById(id);

    const state = {
        draft: null,
        passengers: [],
        segments: [],
        pricing: null,
        confirming: false
    };


    /* 01. GENERAL UTILITIES
       ============================================== */

    function setText(id, value) {
        $(id).textContent = value ?? "";
    }

    function field(element, name, value) {

        const target = element.querySelector(
            `[data-field="${name}"]`
        );

        if (target) {
            target.textContent = value ?? "";
        }

    }

    function template(id) {

        return $(id)
            .content
            .firstElementChild
            .cloneNode(true);

    }

    function money(amount) {
        return flightEngine.formatMoney(amount);
    }

    function fee(amount) {

        return Number(amount) === 0
            ? "Included"
            : money(amount);

    }

    function duration(minutes) {
        return flightEngine.formatDuration(minutes);
    }

    function formatDate(value) {

        if (!value) return "";

        return new Intl.DateTimeFormat("en-MY", {
            weekday: "short",
            day: "numeric",
            month: "short",
            year: "numeric"
        }).format(
            new Date(`${value}T12:00:00`)
        );

    }

    function passengerName(passenger) {

        return [
            passenger.title,
            passenger.givenName,
            passenger.surname
        ].filter(Boolean).join(" ");

    }

    function readableText(value) {

        if (!value) return "";

        return String(value)
            .replace(/[-_]/g, " ")
            .replace(/\b\w/g, character =>
                character.toUpperCase()
            );

    }

    function countryName(code) {

        if (!code) return "Not provided";

        try {

            return new Intl.DisplayNames(
                ["en"],
                { type: "region" }
            ).of(code) || code;

        } catch {

            return code;

        }

    }

    function createIcon(name) {

        const namespace =
            "http://www.w3.org/2000/svg";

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


    /* 02. ERROR HANDLING
       ============================================== */

    function showFatalError(error) {

        $("summary-loading").hidden = true;
        $("summary-interface").hidden = true;
        $("summary-booking-bar").hidden = true;
        $("summary-error").hidden = false;

        setText(
            "summary-error-message",
            error.message ||
            "Unable to retrieve your booking."
        );

        console.error(error);

    }

    function showFormError(error) {

        const element = $("summary-form-error");

        element.textContent =
            error.message || String(error);

        element.hidden = false;

        element.focus();

        console.error(error);

    }

    function clearFormError() {

        $("summary-form-error").hidden = true;

        setText("summary-form-error", "");

    }

    function showDialogError(error) {

        const element =
            $("confirmation-dialog-error");

        element.textContent =
            error.message || String(error);

        element.hidden = false;

        console.error(error);

    }


    /* 03. BOOKING STORAGE
       ============================================== */

    function readBookings() {

        const stored = localStorage.getItem(
            STORAGE_KEY
        );

        if (!stored) return [];

        let bookings;

        try {

            bookings = JSON.parse(stored);

        } catch {

            throw new Error(
                "Saved booking information could not be read."
            );

        }

        if (!Array.isArray(bookings)) {

            throw new Error(
                "Saved booking information is invalid."
            );

        }

        return bookings;

    }

    function saveBookings(bookings) {

        try {

            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(bookings)
            );

        } catch {

            throw new Error(
                "Your browser could not save the booking. Please check your browser storage settings."
            );

        }

    }

    function generateBookingReference(bookings) {

        const characters =
            "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

        const existing = new Set(
            bookings.map(booking =>
                booking.reference
            )
        );

        for (let attempt = 0; attempt < 100; attempt++) {

            const values = new Uint32Array(6);

            window.crypto.getRandomValues(values);

            const reference = Array.from(
                values,
                value =>
                    characters[
                        value % characters.length
                    ]
            ).join("");

            if (!existing.has(reference)) {
                return reference;
            }

        }

        throw new Error(
            "Unable to generate a booking reference. Please try again."
        );

    }

    function generateTicketNumber() {

        const values = new Uint32Array(10);

        window.crypto.getRandomValues(values);

        const digits = Array.from(
            values,
            value => value % 10
        ).join("");

        return `DEMO-${digits}`;

    }


    /* 04. JOURNEY BANNER
       ============================================== */

    function renderJourneyBanner() {

        const draft = state.draft;

        const outbound =
            draft.outbound.itinerary;

        const inbound =
            draft.inbound?.itinerary;

        const separator = inbound
            ? " ⇄ "
            : " → ";

        setText(
            "journey-title",
            outbound.originCity +
            separator +
            outbound.destinationCity
        );

        setText(
            "journey-dates",
            formatDate(outbound.departureDate) +
            (
                inbound
                    ? " – " +
                      formatDate(inbound.departureDate)
                    : ""
            )
        );

        setText(
            "journey-passengers",
            `${state.passengers.length} passenger${
                state.passengers.length === 1
                    ? ""
                    : "s"
            }`
        );

        setText(
            "journey-cabin",
            seatEngine.getCabinName(
                draft.search.cabin
            )
        );

        const search = draft.search;

        const params = new URLSearchParams({

            origin: search.origin,

            destination: search.destination,

            departure: search.departureDate,

            trip: search.tripType,

            cabin: search.cabin,

            passengers: String(search.passengers)

        });

        if (search.returnDate) {

            params.set(
                "return",
                search.returnDate
            );

        }

        $("edit-flights").href =
            `flight-results.html?${params.toString()}`;

    }


    /* 05. FLIGHT SEGMENT DETAILS
       ============================================== */

    function renderSegment(segment, fare) {

        const element = template(
            "summary-segment-template"
        );

        field(
            element,
            "flight-number",
            `${segment.flightNumber} · Velora Airways`
        );

        field(
            element,
            "aircraft",
            segment.aircraftName
        );

        field(
            element,
            "duration",
            duration(segment.durationMinutes)
        );

        field(
            element,
            "departure-time",
            segment.departureTime
        );

        field(
            element,
            "departure-date",
            formatDate(segment.departureDate)
        );

        field(
            element,
            "origin",
            `${segment.originCity} (${segment.origin})`
        );

        field(
            element,
            "origin-airport",
            segment.originAirport
        );

        field(
            element,
            "terminal",
            segment.terminal
                ? `Terminal: ${segment.terminal}`
                : ""
        );

        field(
            element,
            "arrival-time",
            segment.arrivalTime
        );

        field(
            element,
            "arrival-date",
            formatDate(segment.arrivalDate)
        );

        field(
            element,
            "destination",
            `${segment.destinationCity} (${segment.destination})`
        );

        field(
            element,
            "destination-airport",
            segment.destinationAirport
        );

        field(
            element,
            "cabin",
            fare.cabinName
        );

        field(
            element,
            "meal",
            segment.mealIncluded
                ? "Meal included"
                : ""
        );

        return element;

    }


    /* 06. CONNECTION DETAILS
       ============================================== */

    function renderConnection(connection) {

        const element = template(
            "summary-connection-template"
        );

        field(
            element,
            "location",
            `Connection in ${connection.city} (${connection.airport})`
        );

        field(
            element,
            "duration",
            `${duration(connection.durationMinutes)} layover`
        );

        return element;

    }


    /* 07. COMPLETE FLIGHT ITINERARY
       ============================================== */

    function renderFlightJourney(
        containerId,
        selection,
        direction
    ) {

        const container = $(containerId);

        container.replaceChildren();

        if (!selection) {

            container.hidden = true;

            return;

        }

        container.hidden = false;

        const itinerary = selection.itinerary;

        const fare = itinerary.fares[
            selection.package
        ];

        const element = template(
            "summary-journey-template"
        );

        field(element, "direction", direction);

        field(
            element,
            "route",
            `${itinerary.originCity} to ${itinerary.destinationCity}`
        );

        field(
            element,
            "date",
            formatDate(itinerary.departureDate)
        );

        field(
            element,
            "fare",
            fare.packageName
        );

        field(
            element,
            "departure-time",
            itinerary.departureTime
        );

        field(
            element,
            "origin",
            itinerary.origin
        );

        field(
            element,
            "origin-city",
            itinerary.originCity
        );

        field(
            element,
            "arrival-time",
            itinerary.arrivalTime
        );

        field(
            element,
            "destination",
            itinerary.destination
        );

        field(
            element,
            "destination-city",
            itinerary.destinationCity
        );

        field(
            element,
            "duration",
            duration(itinerary.durationMinutes)
        );

        field(
            element,
            "stops",
            itinerary.stops === 0
                ? "Nonstop"
                : `${itinerary.stops} stop${
                    itinerary.stops === 1 ? "" : "s"
                }`
        );

        field(
            element,
            "arrival-date",
            `Arrives ${formatDate(itinerary.arrivalDate)}`
        );

        field(
            element,
            "cabin",
            fare.cabinName
        );

        field(
            element,
            "flight-numbers",
            itinerary.segments
                .map(segment => segment.flightNumber)
                .join(" · ")
        );

        const segmentsContainer =
            element.querySelector(
                '[data-field="segments"]'
            );

        itinerary.segments.forEach(
            (segment, index) => {

                segmentsContainer.appendChild(
                    renderSegment(segment, fare)
                );

                const connection =
                    itinerary.connections?.[index];

                if (connection) {

                    segmentsContainer.appendChild(
                        renderConnection(connection)
                    );

                }

            }
        );

        field(
            element,
            "baggage",
            `${fare.checkedBaggageKg} kg checked baggage per passenger`
        );

        field(
            element,
            "price",
            money(fare.total)
        );

        container.appendChild(element);

    }

    function renderFlights() {

        renderFlightJourney(
            "outbound-flight-summary",
            state.draft.outbound,
            "Outbound flight"
        );

        renderFlightJourney(
            "inbound-flight-summary",
            state.draft.inbound,
            "Return flight"
        );

    }


    /* 08. PASSENGER DETAILS
       ============================================== */

    function renderPassengers() {

        const container = $(
            "summary-passenger-list"
        );

        container.replaceChildren();

        state.draft.passengers.forEach(
            (passenger, index) => {

                const element = template(
                    "summary-passenger-template"
                );

                field(
                    element,
                    "passenger-number",
                    `Passenger ${index + 1}`
                );

                field(
                    element,
                    "name",
                    passengerName(passenger)
                );

                field(
                    element,
                    "type",
                    readableText(
                        passenger.type || "adult"
                    )
                );

                field(
                    element,
                    "nationality",
                    countryName(passenger.nationality)
                );

                field(
                    element,
                    "date-of-birth",
                    formatDate(passenger.dateOfBirth)
                );

                field(
                    element,
                    "membership",
                    passenger.membership ||
                    "Not provided"
                );

                field(
                    element,
                    "assistance",
                    passenger.assistance?.requested
                        ? readableText(
                            passenger.assistance.type
                        ) || "Requested"
                        : "Not requested"
                );

                container.appendChild(element);

            }
        );

    }


    /* 09. CONTACT INFORMATION
       ============================================== */

    function renderContact() {

        const contact = state.draft.contact;

        setText(
            "summary-contact-email",
            contact.email
        );

        setText(
            "summary-contact-phone",
            contact.fullPhone ||
            `${contact.countryCode} ${contact.phone}`
        );

    }


    /* 10. SEAT ASSIGNMENT SUMMARY
       ============================================== */

    function renderSeats() {

        const container = $("summary-seat-list");

        container.replaceChildren();

        const assignments =
            seatEngine.getSeatAssignmentSummary(
                state.draft
            );

        assignments.forEach(item => {

            const element = template(
                "summary-seat-template"
            );

            field(
                element,
                "passenger",
                item.passengerName
            );

            field(
                element,
                "flight",
                `${item.flightNumber} · ${item.route}`
            );

            field(
                element,
                "assignment",
                item.assignmentType === "automatic"
                    ? "Complimentary automatic assignment"
                    : "Manually selected seat"
            );

            field(
                element,
                "seat",
                item.seatNumber || "—"
            );

            field(
                element,
                "price",
                fee(item.price || 0)
            );

            container.appendChild(element);

        });

    }


    /* 11. ADDITIONAL SERVICES
       ============================================== */

    function getServiceIcon(item) {

        const service = String(
            item.type ||
            item.service ||
            item.name ||
            ""
        ).toLowerCase();

        if (service.includes("baggage")) {
            return "luggage";
        }

        if (
            service.includes("meal") ||
            service.includes("dining") ||
            service.includes("vegetarian") ||
            service.includes("vegan")
        ) {
            return "utensils";
        }

        if (
            service.includes("wifi") ||
            service.includes("wi-fi") ||
            service.includes("messaging") ||
            service.includes("internet")
        ) {
            return "wifi";
        }

        return "check-circle";

    }

    function renderExtras() {

        const container = $("summary-extras-list");

        container.replaceChildren();

        const extras = seatEngine.getExtrasSummary(
            state.draft
        );

        $("summary-no-extras").hidden =
            extras.length > 0;

        extras.forEach(item => {

            const element = template(
                "summary-extra-template"
            );

            const iconContainer =
                element.querySelector(
                    '[data-field="icon"]'
                );

            iconContainer.appendChild(
                createIcon(getServiceIcon(item))
            );

            field(
                element,
                "service",
                item.name
            );

            field(
                element,
                "passenger",
                item.passengerName
            );

            field(
                element,
                "flight",
                `${item.flightNumber} · ${item.route}`
            );

            field(
                element,
                "price",
                fee(item.price || 0)
            );

            container.appendChild(element);

        });

    }


    /* 12. FARE CONDITIONS
       ============================================== */

    function renderFare(selection, direction) {

        const itinerary = selection.itinerary;

        const fare = itinerary.fares[
            selection.package
        ];

        const element = template(
            "summary-fare-template"
        );

        const config =
            flightEngine.getFareConfiguration();

        const cabin =
            config.cabinClasses[itinerary.cabin];

        const packageConfig =
            config.farePackages[selection.package];

        field(element, "direction", direction);

        field(
            element,
            "name",
            `${fare.cabinName} ${fare.packageName}`
        );

        field(
            element,
            "checked-baggage",
            `${fare.checkedBaggageKg} kg`
        );

        field(
            element,
            "cabin-baggage",
            `${fare.cabinBaggageKg} kg`
        );

        field(
            element,
            "standard-seat",
            fare.standardSeatIncluded ||
            cabin.standardSeatFee === 0
                ? "Included"
                : "Additional fee applies"
        );

        field(
            element,
            "preferred-seat",
            fare.preferredSeatIncluded ||
            cabin.preferredSeatFee === 0
                ? "Included"
                : "Additional fee applies"
        );

        let changeDescription;

        if (fare.changeFeeMultiplier === 0) {

            changeDescription = "No change fee";

        } else if (fare.changeFeeMultiplier < 1) {

            changeDescription = "Reduced change fee";

        } else {

            changeDescription = "Standard change fee";

        }

        field(
            element,
            "changes",
            changeDescription
        );

        let refundDescription;

        if (!fare.refundable) {

            refundDescription = "Non-refundable";

        } else if (
            packageConfig.refundFeeMultiplier === 0
        ) {

            refundDescription = "Refundable";

        } else {

            refundDescription = "Refundable with fee";

        }

        field(
            element,
            "refund",
            refundDescription
        );

        field(
            element,
            "priority",
            fare.priorityBoarding
                ? "Included"
                : "Not included"
        );

        field(
            element,
            "lounge",
            fare.loungeAccess
                ? "Included"
                : "Not included"
        );

        field(
            element,
            "points",
            `${Math.round(fare.pointsMultiplier * 100)}% fare-package earning rate`
        );

        return element;

    }

    function renderFareConditions() {

        const container = $(
            "summary-fare-conditions"
        );

        container.replaceChildren();

        container.appendChild(
            renderFare(
                state.draft.outbound,
                "Outbound flight"
            )
        );

        if (state.draft.inbound) {

            container.appendChild(
                renderFare(
                    state.draft.inbound,
                    "Return flight"
                )
            );

        }

    }


    /* 13. CALCULATE FINAL PRICE
       ============================================== */

    function calculatePricing() {

        const draft = state.draft;

        const journeyFare =
            flightEngine.calculateJourneyFare(
                draft.outbound.itinerary,
                draft.outbound.package,
                draft.inbound?.itinerary || null,
                draft.inbound?.package || null
            );

        draft.pricing = journeyFare;

        const pricing =
            seatEngine.calculateBookingTotal(draft);

        if (
            !Number.isFinite(pricing.total) ||
            pricing.total < 0
        ) {

            throw new Error(
                "The final booking price could not be calculated."
            );

        }

        state.pricing = {

            currency: "MYR",

            outboundFare: journeyFare.outbound.total,

            inboundFare:
                journeyFare.inbound?.total || 0,

            baseFare: pricing.baseFare,

            seatFees: pricing.seatFees,

            baggageFees: pricing.baggageFees,

            mealFees: pricing.mealFees,

            wifiFees: pricing.wifiFees,

            additionalTotal: Math.round(
                (
                    pricing.seatFees +
                    pricing.baggageFees +
                    pricing.mealFees +
                    pricing.wifiFees
                ) * 100
            ) / 100,

            total: pricing.total,

            taxesIncluded: true,

            actualAmountCharged: 0

        };

        return state.pricing;

    }


    /* 14. SIDEBAR JOURNEY OVERVIEW
       ============================================== */

    function renderSidebarOverview() {

        const draft = state.draft;

        const itinerary =
            draft.outbound.itinerary;

        setText(
            "sidebar-origin",
            itinerary.origin
        );

        setText(
            "sidebar-destination",
            itinerary.destination
        );

        setText(
            "sidebar-trip-type",
            draft.inbound
                ? "Return journey"
                : "One-way journey"
        );

        setText(
            "sidebar-passenger-count",
            `${state.passengers.length} passenger${
                state.passengers.length === 1
                    ? ""
                    : "s"
            }`
        );

        setText(
            "sidebar-cabin",
            seatEngine.getCabinName(
                draft.search.cabin
            )
        );

    }


    /* 15. DISPLAY PRICE BREAKDOWN
       ============================================== */

    function renderPricing() {

        const pricing = calculatePricing();

        setText(
            "summary-outbound-price",
            money(pricing.outboundFare)
        );

        $("summary-inbound-price-row").hidden =
            !state.draft.inbound;

        setText(
            "summary-inbound-price",
            money(pricing.inboundFare)
        );

        setText(
            "summary-base-fare",
            money(pricing.baseFare)
        );

        setText(
            "summary-seat-fees",
            money(pricing.seatFees)
        );

        setText(
            "summary-baggage-fees",
            money(pricing.baggageFees)
        );

        setText(
            "summary-meal-fees",
            money(pricing.mealFees)
        );

        setText(
            "summary-wifi-fees",
            money(pricing.wifiFees)
        );

        setText(
            "summary-additional-total",
            money(pricing.additionalTotal)
        );

        setText(
            "summary-final-total",
            money(pricing.total)
        );

        setText(
            "summary-sticky-total",
            money(pricing.total)
        );

        setText(
            "payment-total",
            money(pricing.total)
        );

        setText(
            "confirmation-dialog-total",
            money(pricing.total)
        );

        setText(
            "summary-booking-description",
            `${state.passengers.length} passenger${
                state.passengers.length === 1
                    ? ""
                    : "s"
            } · ${
                state.draft.inbound
                    ? "Return journey"
                    : "One-way journey"
            }`
        );

    }


    /* 16. VALIDATE ACKNOWLEDGEMENTS
       ============================================== */

    const acknowledgementIds = [

        "review-confirmed",

        "terms-confirmed",

        "privacy-confirmed",

        "demo-confirmed"

    ];

    function validateAcknowledgements(
        focusInvalid = true
    ) {

        let firstInvalid = null;

        acknowledgementIds.forEach(id => {

            const input = $(id);

            if (!input.checked) {

                input.setAttribute(
                    "aria-invalid",
                    "true"
                );

                input.setAttribute(
                    "aria-describedby",
                    "summary-acknowledgement-error"
                );

                if (!firstInvalid) {

                    firstInvalid = input;

                }

            } else {

                input.removeAttribute("aria-invalid");

                input.removeAttribute(
                    "aria-describedby"
                );

            }

        });

        $("summary-acknowledgement-error").hidden =
            !firstInvalid;

        if (firstInvalid && focusInvalid) {

            firstInvalid.focus();

            firstInvalid.scrollIntoView({
                block: "center",
                behavior: "auto"
            });

        }

        return !firstInvalid;

    }


    /* 17. VALIDATE BOOKING READINESS
       ============================================== */

    function validateBooking() {

        const draft = state.draft;

        if (
            !draft ||
            !draft.outbound ||
            !Array.isArray(draft.passengers) ||
            !draft.passengers.length ||
            !draft.contact
        ) {

            throw new Error(
                "Your booking information is incomplete."
            );

        }

        if (
            draft.passengers.length !==
            Number(draft.search.passengers)
        ) {

            throw new Error(
                "The passenger information does not match your flight selection."
            );

        }

        if (
            draft.search.tripType === "return" &&
            !draft.inbound
        ) {

            throw new Error(
                "Your return flight selection is missing."
            );

        }

        const completion =
            seatEngine.getSeatCompletion(draft);

        if (!completion.complete) {

            throw new Error(
                "Please complete your seat assignments before reviewing your booking."
            );

        }

        const departure =
            draft.outbound.itinerary.departureUTC;

        const departureTime =
            typeof departure === "number"
                ? departure
                : Date.parse(departure);

        if (
            !Number.isFinite(departureTime) ||
            departureTime <= Date.now()
        ) {

            throw new Error(
                "Your selected flight has already departed or has an invalid departure time. Please select another flight."
            );

        }

        calculatePricing();

        return true;

    }


    /* 18. OPEN CONFIRMATION DIALOG
       ============================================== */

    function openConfirmationDialog() {

        clearFormError();

        if (!validateAcknowledgements()) {

            return;

        }

        try {

            validateBooking();

            renderPricing();

            $("confirmation-dialog-error").hidden =
                true;

            setText(
                "confirmation-dialog-error",
                ""
            );

            const dialog = $(
                "booking-confirmation-dialog"
            );

            if (
                typeof dialog.showModal === "function"
            ) {

                if (!dialog.open) {
                    dialog.showModal();
                }

            } else {

                const accepted = window.confirm(
                    `Confirm your simulated booking for ${
                        money(state.pricing.total)
                    }? No actual payment will be collected.`
                );

                if (accepted) {
                    confirmBooking();
                }

            }

        } catch (error) {

            showFormError(error);

        }

    }


    /* 19. GENERATE DEMONSTRATION TICKETS
       ============================================== */

    function generateTickets(reference) {

        const used = new Set();

        return state.draft.passengers.map(
            passenger => {

                let ticketNumber;

                do {

                    ticketNumber =
                        generateTicketNumber();

                } while (used.has(ticketNumber));

                used.add(ticketNumber);

                return {

                    passengerId: passenger.id,

                    passengerName:
                        passengerName(passenger),

                    ticketNumber,

                    bookingReference: reference,

                    status: "issued",

                    simulation: true,

                    validForTravel: false

                };

            }
        );

    }


    /* 20. PREPARE CONFIRMED BOOKING RECORD
       ============================================== */

    function createBookingRecord(reference) {

        const draft = JSON.parse(
            JSON.stringify(state.draft)
        );

        const confirmedAt =
            new Date().toISOString();

        const seatAssignments =
            seatEngine.getSeatAssignmentSummary(
                state.draft
            );

        const additionalServicesSummary =
            seatEngine.getExtrasSummary(
                state.draft
            );

        return {

            ...draft,

            version: 1,

            reference,

            airline: "Velora Airways",

            status: "confirmed",

            simulation: true,

            validForTravel: false,

            confirmedAt,

            updatedAt: confirmedAt,

            finalPricing: {
                ...state.pricing
            },

            seatAssignments,

            additionalServicesSummary,

            tickets: generateTickets(reference),

            payment: {

                method: "simulation",

                status: "simulated-complete",

                currency: "MYR",

                simulatedAmount:
                    state.pricing.total,

                actualAmountCharged: 0,

                processedAt: confirmedAt

            },

            acknowledgements: {

                ...draft.acknowledgements,

                bookingReviewed: true,

                termsAccepted: true,

                privacyAcknowledged: true,

                simulationConfirmed: true,

                bookingConfirmedAt: confirmedAt

            },

            checkIn: {

                status: "not-checked-in",

                records: []

            },

            history: [

                {

                    action: "booking-confirmed",

                    timestamp: confirmedAt,

                    description:
                        "Demonstration booking confirmed."

                }

            ]

        };

    }


    /* 21. CONFIRMATION BUTTON STATE
       ============================================== */

    function setConfirming(confirming) {

        state.confirming = confirming;

        $("confirm-booking").disabled =
            confirming;

        $("sticky-confirm-booking").disabled =
            confirming;

        $("complete-booking").disabled =
            confirming;

        $("cancel-confirmation").disabled =
            confirming;

        setText(
            "complete-booking",
            confirming
                ? "Confirming..."
                : "Confirm booking"
        );

    }


    /* 22. CONFIRM AND SAVE BOOKING
       ============================================== */

    function confirmBooking() {

        if (state.confirming) return;

        if (!validateAcknowledgements(false)) {

            const dialog =
                $("booking-confirmation-dialog");

            if (dialog.open) {
                dialog.close();
            }

            validateAcknowledgements();

            return;

        }

        setConfirming(true);

        $("confirmation-dialog-error").hidden =
            true;

        try {

            validateBooking();

            const bookings = readBookings();

            /*
             * Prevent duplicate confirmation of the
             * same booking draft in this browser.
             */

            const existing = bookings.find(
                booking =>
                    booking.createdAt ===
                        state.draft.createdAt &&
                    booking.status === "confirmed"
            );

            let record;

            if (existing) {

                record = existing;

            } else {

                const reference =
                    generateBookingReference(bookings);

                record = createBookingRecord(
                    reference
                );

                bookings.push(record);

                saveBookings(bookings);

            }

            /*
             * Store the most recently confirmed
             * reference for the confirmation page.
             */

            sessionStorage.setItem(
                CONFIRMED_KEY,
                record.reference
            );

            /*
             * Remove the unfinished booking draft
             * only after confirmation has been saved.
             */

            sessionStorage.removeItem(DRAFT_KEY);

            const params = new URLSearchParams({

                reference: record.reference

            });

            window.location.href =
                `confirmation.html?${params.toString()}`;

        } catch (error) {

            setConfirming(false);

            if (
                $("booking-confirmation-dialog").open
            ) {

                showDialogError(error);

            } else {

                showFormError(error);

            }

        }

    }


    /* 23. BOOKING FORM EVENTS
       ============================================== */

    function bindFormEvents() {

        $("booking-confirmation-form")
            .addEventListener(
                "submit",
                event => {

                    event.preventDefault();

                    if (state.confirming) return;

                    openConfirmationDialog();

                }
            );

        acknowledgementIds.forEach(id => {

            $(id).addEventListener(
                "change",
                () => {

                    const input = $(id);

                    if (input.checked) {

                        input.removeAttribute(
                            "aria-invalid"
                        );

                        input.removeAttribute(
                            "aria-describedby"
                        );

                    }

                    const complete =
                        acknowledgementIds.every(
                            item => $(item).checked
                        );

                    if (complete) {

                        $("summary-acknowledgement-error")
                            .hidden = true;

                    }

                }
            );

        });

    }


    /* 24. CONFIRMATION DIALOG EVENTS
       ============================================== */

    function bindDialogEvents() {

        const dialog = $(
            "booking-confirmation-dialog"
        );

        $("cancel-confirmation").addEventListener(
            "click",
            () => {

                if (!state.confirming) {

                    dialog.close();

                }

            }
        );

        $("complete-booking").addEventListener(
            "click",
            confirmBooking
        );

        dialog.addEventListener(
            "cancel",
            event => {

                if (state.confirming) {

                    event.preventDefault();

                }

            }
        );

        dialog.addEventListener(
            "close",
            () => {

                if (!state.confirming) {

                    $("confirmation-dialog-error")
                        .hidden = true;

                }

            }
        );

    }


    /* 25. RESTORE CONFIRMED BOOKING
       ============================================== */

    function redirectIfAlreadyConfirmed() {

        if (sessionStorage.getItem(DRAFT_KEY)) {

            return false;

        }

        const reference = sessionStorage.getItem(
            CONFIRMED_KEY
        );

        if (!reference) {

            return false;

        }

        const bookings = readBookings();

                const booking = bookings.find(
            item =>
                item.reference === reference &&
                item.status === "confirmed"
        );

        if (!booking) {

            return false;

        }

        const params = new URLSearchParams({

            reference

        });

        window.location.replace(
            `confirmation.html?${params.toString()}`
        );

        return true;

    }


    /* 26. RENDER COMPLETE SUMMARY
       ============================================== */

    function renderSummary() {

        renderJourneyBanner();

        renderFlights();

        renderPassengers();

        renderContact();

        renderSeats();

        renderExtras();

        renderFareConditions();

        renderSidebarOverview();

        renderPricing();

    }


    /* 27. INITIALISE PAGE
       ============================================== */

    async function initialisePage() {

        if (!flightEngine || !seatEngine) {

            throw new Error(
                "The booking engines could not be loaded."
            );

        }

        if (redirectIfAlreadyConfirmed()) {

            return;

        }

        await flightEngine.initialise();

        const booking =
            await seatEngine.prepareBooking();

        state.draft = booking.draft;

        state.passengers = booking.passengers;

        state.segments = booking.segments;

        validateBooking();

        renderSummary();

        bindFormEvents();

        bindDialogEvents();

        $("summary-loading").hidden = true;

        $("summary-error").hidden = true;

        $("summary-interface").hidden = false;

        $("summary-booking-bar").hidden = false;

    }


    /* 28. START APPLICATION
       ============================================== */

    try {

        await initialisePage();

    } catch (error) {

        showFatalError(error);

    }

});


/* ==================================================
   END OF BOOKING SUMMARY JAVASCRIPT
   ================================================== */
