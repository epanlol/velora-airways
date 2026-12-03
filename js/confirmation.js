
/* ==================================================
   VELORA AIRWAYS
   Booking Confirmation JavaScript
   ================================================== */

document.addEventListener("DOMContentLoaded", async () => {

    "use strict";

    const engine = window.VeloraFlightEngine;

    const STORAGE_KEY = "veloraBookings";
    const CONFIRMED_KEY = "veloraConfirmedBooking";

    const $ = id => document.getElementById(id);

    const state = {
        booking: null,
        reference: null
    };


    /* 01. GENERAL UTILITIES
       ============================================== */

    function setText(id, value) {

        const element = $(id);

        if (element) {
            element.textContent = value ?? "";
        }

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

        return engine.formatMoney(
            Number(amount) || 0
        );

    }

    function fee(amount) {

        return Number(amount) === 0
            ? "Included"
            : money(amount);

    }

    function duration(minutes) {

        return engine.formatDuration(minutes);

    }

    function formatDate(value) {

        if (!value) return "Not available";

        return new Intl.DateTimeFormat("en-MY", {

            weekday: "short",
            day: "numeric",
            month: "short",
            year: "numeric",
            timeZone: "UTC"

        }).format(
            new Date(`${value}T12:00:00Z`)
        );

    }

    function formatTimestamp(value, timezone) {

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return "Not available";
        }

        return new Intl.DateTimeFormat("en-MY", {

            day: "numeric",
            month: "long",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            hour12: false,
            timeZone: timezone || "Asia/Kuala_Lumpur",
            timeZoneName: "short"

        }).format(date);

    }

    function passengerName(passenger) {

        return [

            passenger.title,
            passenger.givenName,
            passenger.surname

        ].filter(Boolean).join(" ");

    }

    function readableText(value) {

        return String(value || "")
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

        svg.setAttribute(
            "class",
            "icon icon-lg"
        );

        svg.setAttribute(
            "aria-hidden",
            "true"
        );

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

    function announce(message) {

        setText(
            "confirmation-announcement",
            message
        );

    }


    /* 02. ERROR HANDLING
       ============================================== */

    function showError(error) {

        $("confirmation-loading").hidden = true;

        $("confirmation-interface").hidden = true;

        $("confirmation-error").hidden = false;

        setText(

            "confirmation-error-message",

            error.message ||
            "Your booking confirmation could not be retrieved."

        );

        console.error(error);

    }


    /* 03. RETRIEVE BOOKING REFERENCE
       ============================================== */

    function getBookingReference() {

        const params = new URLSearchParams(
            window.location.search
        );

        const reference = (

            params.get("reference") ||

            sessionStorage.getItem(CONFIRMED_KEY) ||

            ""

        ).trim().toUpperCase();

        if (!reference) {

            throw new Error(
                "No booking reference was provided. Please retrieve your reservation through Manage Booking."
            );

        }

        if (!/^[A-Z0-9]{6}$/.test(reference)) {

            throw new Error(
                "The booking reference is invalid."
            );

        }

        return reference;

    }


    /* 04. READ CONFIRMED BOOKINGS
       ============================================== */

    function readBookings() {

        const stored = localStorage.getItem(
            STORAGE_KEY
        );

        if (!stored) {
            return [];
        }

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

    function retrieveBooking(reference) {

        const bookings = readBookings();

        const booking = bookings.find(
            item => item.reference === reference
        );

        if (!booking) {

            throw new Error(
                "We could not find this booking in your browser. Demonstration bookings are only available on the browser where they were created."
            );

        }

        if (booking.status === "cancelled") {

            throw new Error(
                "This demonstration booking has been cancelled. Please visit Manage Booking for more information."
            );

        }

        if (

            booking.status !== "confirmed" ||

            booking.simulation !== true

        ) {

            throw new Error(
                "This reservation does not have a valid demonstration confirmation."
            );

        }

        return booking;

    }


    /* 05. VALIDATE BOOKING RECORD
       ============================================== */

    function validateBooking(booking) {

        if (

            !booking.outbound?.itinerary ||

            !booking.search ||

            !Array.isArray(booking.passengers) ||

            !booking.passengers.length ||

            !booking.contact ||

            !booking.finalPricing

        ) {

            throw new Error(
                "The saved booking information is incomplete."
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

        if (

            !Number.isFinite(
                booking.finalPricing.total
            ) ||

            booking.finalPricing.total < 0

        ) {

            throw new Error(
                "The saved payment summary is invalid."
            );

        }

        if (

            !Array.isArray(booking.tickets) ||

            booking.tickets.length !==
                booking.passengers.length

        ) {

            throw new Error(
                "The demonstration ticket information is incomplete."
            );

        }

        const passengerIds = new Set(
            booking.passengers.map(
                passenger => passenger.id
            )
        );

        const ticketIds = new Set(
            booking.tickets.map(
                ticket => ticket.passengerId
            )
        );

        if (

            passengerIds.size !==
                booking.passengers.length ||

            ticketIds.size !== passengerIds.size ||

            !booking.passengers.every(
                passenger => ticketIds.has(passenger.id)
            )

        ) {

            throw new Error(
                "Passenger and ticket information does not match."
            );

        }

        if (

            !Array.isArray(booking.seatAssignments) ||

            !Array.isArray(
                booking.additionalServicesSummary
            )

        ) {

            throw new Error(
                "Seat or additional service information is missing."
            );

        }

        return true;

    }


    /* 06. CONFIRMATION HERO
       ============================================== */

    function renderHero() {

        const booking = state.booking;

        const firstPassenger =
            booking.passengers[0];

        const name =
            firstPassenger.givenName ||
            "Traveller";

        setText(

            "confirmation-greeting",

            `Thank you, ${name}, for choosing Velora Airways. Your demonstration reservation has been successfully confirmed.`

        );

        setText(
            "booking-reference",
            booking.reference
        );

        setText(

            "booking-confirmed-date",

            formatTimestamp(
                booking.confirmedAt,
                "Asia/Kuala_Lumpur"
            )

        );

        document.title =
            `Booking ${booking.reference} | Velora Airways`;

    }


    /* 07. FLIGHT SEGMENT DETAILS
       ============================================== */

    function renderSegment(segment, fare) {

        const element = template(
            "confirmed-segment-template"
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


    /* 08. CONNECTING FLIGHTS
       ============================================== */

    function renderConnection(connection) {

        const element = template(
            "confirmed-connection-template"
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


    /* 09. FLIGHT ITINERARY
       ============================================== */

    function renderJourney(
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
            "confirmed-journey-template"
        );

        field(
            element,
            "direction",
            direction
        );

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
                    itinerary.stops === 1
                        ? ""
                        : "s"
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

        container.appendChild(element);

    }

    function renderFlights() {

        renderJourney(

            "confirmed-outbound",

            state.booking.outbound,

            "Outbound flight"

        );

        renderJourney(

            "confirmed-inbound",

            state.booking.inbound,

            "Return flight"

        );

    }


    /* 10. PASSENGERS AND DEMONSTRATION TICKETS
       ============================================== */

    function renderPassengers() {

        const booking = state.booking;

        const container = $(
            "confirmed-passengers"
        );

        container.replaceChildren();

        booking.passengers.forEach(
            (passenger, index) => {

                const element = template(
                    "confirmed-passenger-template"
                );

                const ticket = booking.tickets.find(
                    item =>
                        item.passengerId === passenger.id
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

                    countryName(
                        passenger.nationality
                    )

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

                field(

                    element,

                    "ticket-passenger",

                    passengerName(passenger)

                );

                field(

                    element,

                    "reference",

                    booking.reference

                );

                field(

                    element,

                    "ticket-number",

                    ticket?.ticketNumber ||
                    "Not available"

                );

                field(

                    element,

                    "ticket-status",

                    ticket?.status === "issued"

                        ? "Demo ticket issued"

                        : readableText(
                            ticket?.status ||
                            "Not available"
                        )

                );

                container.appendChild(element);

            }
        );

    }


    /* 11. SEAT ASSIGNMENTS
       ============================================== */

    function renderSeats() {

        const container = $("confirmed-seats");

        container.replaceChildren();

        state.booking.seatAssignments.forEach(
            item => {

                const element = template(
                    "confirmed-seat-template"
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

            }
        );

    }


    /* 12. ADDITIONAL SERVICES
       ============================================== */

    function getServiceIcon(item) {

        switch (item.type) {

            case "baggage":
                return "luggage";

            case "meal":
                return "utensils";

            case "wifi":
                return "wifi";

            default:
                return "check-circle";

        }

    }

    function renderExtras() {

        const container = $("confirmed-extras");

        container.replaceChildren();

        const extras =
            state.booking.additionalServicesSummary;

        $("confirmed-no-extras").hidden =
            extras.length > 0;

        extras.forEach(item => {

            const element = template(
                "confirmed-extra-template"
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


    /* 13. CONTACT INFORMATION
       ============================================== */

    function renderContact() {

        const contact = state.booking.contact;

        setText(

            "confirmed-contact-email",

            contact.email || "Not provided"

        );

        setText(

            "confirmed-contact-phone",

            contact.fullPhone ||

            `${contact.countryCode || ""} ${contact.phone || ""}`.trim() ||

            "Not provided"

        );

    }


    /* 14. BOOKING OVERVIEW
       ============================================== */

    function renderOverview() {

        const booking = state.booking;

        const itinerary =
            booking.outbound.itinerary;

        const fare =
            itinerary.fares[booking.outbound.package];

        setText(

            "sidebar-booking-reference",

            booking.reference

        );

        setText(
            "confirmed-origin",
            itinerary.origin
        );

        setText(
            "confirmed-destination",
            itinerary.destination
        );

        setText(

            "confirmed-trip-type",

            booking.inbound

                ? "Return journey"

                : "One-way journey"

        );

        const count =
            booking.passengers.length;

        setText(

            "confirmed-passenger-count",

            `${count} passenger${
                count === 1 ? "" : "s"
            }`

        );

        setText(

            "confirmed-cabin",

            fare.cabinName

        );

    }


    /* 15. PAYMENT SUMMARY
       ============================================== */

    function renderPayment() {

        const pricing =
            state.booking.finalPricing;

        setText(

            "confirmed-base-fare",

            money(pricing.baseFare)

        );

        setText(

            "confirmed-seat-fees",

            money(pricing.seatFees)

        );

        setText(

            "confirmed-baggage-fees",

            money(pricing.baggageFees)

        );

        setText(

            "confirmed-meal-fees",

            money(pricing.mealFees)

        );

        setText(

            "confirmed-wifi-fees",

            money(pricing.wifiFees)

        );

        setText(

            "confirmed-total",

            money(pricing.total)

        );

    }


    /* 16. ONLINE CHECK-IN INFORMATION
       ============================================== */

    function renderCheckInInformation() {

        const itinerary =
            state.booking.outbound.itinerary;

        const firstSegment =
            itinerary.segments[0];

        const departure =
            typeof firstSegment.departureUTC === "number"

                ? firstSegment.departureUTC

                : Date.parse(firstSegment.departureUTC);

        if (!Number.isFinite(departure)) {

            setText(

                "checkin-opening-time",

                "Check-in information is currently unavailable."

            );

            return;

        }

        const openingTime =
            departure - (48 * 60 * 60 * 1000);

        const closingTime =
            departure - (60 * 60 * 1000);

        const now = Date.now();

        const timezone =
            firstSegment.departureTimezone ||
            "Asia/Kuala_Lumpur";

        if (now < openingTime) {

            setText(

                "checkin-opening-time",

                `Opens ${formatTimestamp(
                    openingTime,
                    timezone
                )}`

            );

        } else if (now < closingTime) {

            setText(

                "checkin-opening-time",

                `Online check-in is open until ${
                    formatTimestamp(
                        closingTime,
                        timezone
                    )
                }.`

            );

        } else if (now < departure) {

            setText(

                "checkin-opening-time",

                "Online check-in has closed for your outbound flight."

            );

        } else {

            setText(

                "checkin-opening-time",

                "Your scheduled outbound departure time has passed."

            );

        }

    }


    /* 17. MANAGE BOOKING AND CHECK-IN LINKS
       ============================================== */

    function renderActionLinks() {

        const booking = state.booking;

        const params = new URLSearchParams({

            reference: booking.reference

        });

        $("manage-booking-link").href =
            `manage-booking.html?${params.toString()}`;

        $("confirmation-checkin-link").href =
            `check-in.html?${params.toString()}`;

    }


    /* 18. COPY BOOKING REFERENCE
       ============================================== */

    async function copyReference() {

        const reference =
            state.booking.reference;

        const status = $(
            "copy-reference-status"
        );

        try {

            if (

                navigator.clipboard &&

                window.isSecureContext

            ) {

                await navigator.clipboard.writeText(
                    reference
                );

            } else {

                const textarea =
                    document.createElement("textarea");

                textarea.value = reference;

                textarea.setAttribute(
                    "readonly",
                    ""
                );

                textarea.style.position = "fixed";

                textarea.style.left = "-9999px";

                document.body.appendChild(textarea);

                textarea.select();

                let copied;

                try {

                    copied = document.execCommand(
                        "copy"
                    );

                } finally {

                    textarea.remove();

                }

                if (!copied) {

                    throw new Error(
                        "Clipboard unavailable"
                    );

                }

            }

            status.textContent =
                "Booking reference copied.";

            status.style.color =
                "var(--success)";

            announce(
                "Booking reference copied to clipboard."
            );

        } catch {

            status.textContent =
                "Unable to copy. Please select the reference manually.";

            status.style.color =
                "var(--error)";

        }

        $("copy-reference").focus();

    }


    /* 19. GENERATE TEXT ITINERARY
       ============================================== */

    function buildItineraryText() {

        const booking = state.booking;

        const pricing = booking.finalPricing;

        const lines = [];

        const separator =
            "==================================================";

        const divider =
            "--------------------------------------------------";

        lines.push(

            separator,

            "VELORA AIRWAYS",

            "Every Journey, Elevated.",

            "BOOKING CONFIRMATION",

            separator,

            "",

            "ACADEMIC SIMULATION",

            "NOT VALID FOR TRAVEL",

            "",

            `Booking reference: ${booking.reference}`,

            "Booking status: Confirmed (simulation)",

            `Confirmed on: ${formatTimestamp(
                booking.confirmedAt,
                "Asia/Kuala_Lumpur"
            )}`,

            ""

        );


        /* PASSENGERS */

        lines.push(
            divider,
            "PASSENGER INFORMATION",
            divider
        );

        booking.passengers.forEach(
            (passenger, index) => {

                const ticket =
                    booking.tickets.find(
                        item =>
                            item.passengerId ===
                            passenger.id
                    );

                lines.push(

                    "",

                    `Passenger ${index + 1}`,

                    `Name: ${passengerName(passenger)}`,

                    `Passenger type: ${
                        readableText(
                            passenger.type || "adult"
                        )
                    }`,

                    `Nationality: ${
                        countryName(
                            passenger.nationality
                        )
                    }`,

                    `Demo ticket number: ${
                        ticket?.ticketNumber ||
                        "Not available"
                    }`

                );

            }
        );


        /* FLIGHT ITINERARY */

        function appendJourney(
            selection,
            direction
        ) {

            if (!selection) return;

            const itinerary =
                selection.itinerary;

            const fare =
                itinerary.fares[selection.package];

            lines.push(

                "",

                divider,

                direction.toUpperCase(),

                divider,

                "",

                `${itinerary.originCity} (${itinerary.origin}) to ${itinerary.destinationCity} (${itinerary.destination})`,

                `Cabin: ${fare.cabinName}`,

                `Fare package: ${fare.packageName}`,

                `Journey duration: ${
                    duration(itinerary.durationMinutes)
                }`,

                `Checked baggage: ${
                    fare.checkedBaggageKg
                } kg per passenger`,

                `Cabin baggage: ${
                    fare.cabinBaggageKg
                } kg per passenger`

            );

            itinerary.segments.forEach(
                (segment, index) => {

                    lines.push(

                        "",

                        `Flight ${index + 1}: ${
                            segment.flightNumber
                        }`,

                        `Aircraft: ${segment.aircraftName}`,

                        `Departure: ${
                            segment.departureTime
                        }, ${
                            formatDate(
                                segment.departureDate
                            )
                        }`,

                        `From: ${
                            segment.originAirport
                        } (${segment.origin})`,

                        `Arrival: ${
                            segment.arrivalTime
                        }, ${
                            formatDate(
                                segment.arrivalDate
                            )
                        }`,

                        `To: ${
                            segment.destinationAirport
                        } (${segment.destination})`,

                        `Flight duration: ${
                            duration(
                                segment.durationMinutes
                            )
                        }`

                    );

                    const connection =
                        itinerary.connections?.[index];

                    if (connection) {

                        lines.push(

                            "",

                            `Connection: ${
                                connection.city
                            } (${connection.airport})`,

                            `Layover: ${
                                duration(
                                    connection.durationMinutes
                                )
                            }`

                        );

                    }

                }
            );

        }

        appendJourney(
            booking.outbound,
            "Outbound flight"
        );

        appendJourney(
            booking.inbound,
            "Return flight"
        );

        lines.push(

            "",

            "All flight times are local."

        );


        /* SEAT ASSIGNMENTS */

        lines.push(

            "",

            divider,

            "SEAT ASSIGNMENTS",

            divider

        );

        booking.seatAssignments.forEach(
            item => {

                lines.push(

                    "",

                    `${item.passengerName}`,

                    `${item.flightNumber} - ${item.route}`,

                    `Seat: ${item.seatNumber || "Not assigned"}`,

                    `Seat fee: ${fee(item.price || 0)}`

                );

            }
        );


        /* ADDITIONAL SERVICES */

        lines.push(

            "",

            divider,

            "ADDITIONAL SERVICES",

            divider

        );

        if (
            !booking.additionalServicesSummary.length
        ) {

            lines.push(

                "",

                "No optional services selected."

            );

        } else {

            booking.additionalServicesSummary.forEach(
                item => {

                    lines.push(

                        "",

                        item.name,

                        `Passenger: ${item.passengerName}`,

                        `Flight: ${item.flightNumber} - ${item.route}`,

                        `Price: ${fee(item.price || 0)}`

                    );

                }
            );

        }


        /* PAYMENT INFORMATION */

        lines.push(

            "",

            divider,

            "PAYMENT SUMMARY",

            divider,

            "",

            `Flight fares: ${money(pricing.baseFare)}`,

            `Seat selection: ${money(pricing.seatFees)}`,

            `Extra baggage: ${money(pricing.baggageFees)}`,

            `Meal preferences: ${money(pricing.mealFees)}`,

            `In-flight Wi-Fi: ${money(pricing.wifiFees)}`,

            "Taxes and fees: Included",

            "",

            `SIMULATED TOTAL: ${money(pricing.total)}`,

            "ACTUAL AMOUNT CHARGED: MYR 0.00",

            "",

            "Payment method: Academic simulation",

            "No actual payment has been collected."

        );


        /* IMPORTANT INFORMATION */

        lines.push(

            "",

            separator,

            "IMPORTANT INFORMATION",

            separator,

            "",

            "Velora Airways is a fictional airline.",

            "This document is an academic demonstration.",

            "It does not represent a real flight reservation.",

            "It is not valid for travel, airport check-in,",

            "security clearance or boarding.",

            "",

            "Demonstration bookings are stored locally",

            "in the browser where they were created.",

            "",

            "No confirmation email or SMS has been sent.",

            "",

            "Thank you for exploring Velora Airways.",

            "Every Journey, Elevated.",

            "",

            separator

        );

        return lines.join("\r\n");

    }


    /* 20. DOWNLOAD ITINERARY
       ============================================== */

    function downloadItinerary() {

        try {

            const content =
                buildItineraryText();

            const blob = new Blob(

                ["\uFEFF", content],

                {
                    type: "text/plain;charset=utf-8"
                }

            );

            const url =
                URL.createObjectURL(blob);

            const link =
                document.createElement("a");

            link.href = url;

            link.download =
                `Velora-Airways-${state.booking.reference}-Itinerary.txt`;

            document.body.appendChild(link);

            link.click();

            link.remove();

            window.setTimeout(
                () => URL.revokeObjectURL(url),
                1000
            );

            announce(
                "Itinerary download requested."
            );

        } catch (error) {

            console.error(error);

            announce(
                "Unable to download your itinerary."
            );

            window.alert(
                "Unable to download your itinerary. Please use the Print Confirmation option instead."
            );

        }

    }


    /* 21. PRINT CONFIRMATION
       ============================================== */

    function printConfirmation() {

        if (!state.booking) return;

        window.print();

    }


    /* 22. BIND PAGE EVENTS
       ============================================== */

    function bindEvents() {

        $("copy-reference").addEventListener(

            "click",

            copyReference

        );

        $("print-confirmation").addEventListener(

            "click",

            printConfirmation

        );

        $("download-itinerary").addEventListener(

            "click",

            downloadItinerary

        );

        window.addEventListener(

            "focus",

            renderCheckInInformation

        );

    }


    /* 23. RENDER CONFIRMATION PAGE
       ============================================== */

    function renderConfirmation() {

        renderHero();

        renderFlights();

        renderPassengers();

        renderSeats();

        renderExtras();

        renderContact();

        renderOverview();

        renderPayment();

        renderCheckInInformation();

        renderActionLinks();

    }


    /* 24. INITIALISE PAGE
       ============================================== */

    async function initialisePage() {

        if (!engine) {

            throw new Error(
                "The Velora Airways flight engine could not be loaded."
            );

        }

        state.reference =
            getBookingReference();

        state.booking =
            retrieveBooking(state.reference);

        validateBooking(state.booking);

        await engine.initialise();

        renderConfirmation();

        bindEvents();

        $("confirmation-loading").hidden = true;

        $("confirmation-error").hidden = true;

        $("confirmation-interface").hidden = false;

        announce(
            "Your demonstration booking confirmation is ready."
        );

    }


    /* 25. START APPLICATION
       ============================================== */

    try {

        await initialisePage();

    } catch (error) {

        showError(error);

    }

});


/* ==================================================
   END OF BOOKING CONFIRMATION JAVASCRIPT
   ================================================== */
