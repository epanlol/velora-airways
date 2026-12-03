
"use strict";

/* ==================================================
   VELORA AIRWAYS
   Flight Results Controller
   ================================================== */

document.addEventListener("DOMContentLoaded", async () => {

    const engine = window.VeloraFlightEngine;

    const $ = id => document.getElementById(id);

    const params = new URLSearchParams(window.location.search);

    const requestedFare = params.get("fare");

    const preferredFare = [
        "essential",
        "comfort",
        "flex"
    ].includes(requestedFare)
        ? requestedFare
        : null;

    const state = {

        search: {
            origin: (params.get("origin") || "").toUpperCase(),
            destination: (params.get("destination") || "").toUpperCase(),
            departureDate: params.get("departure") || "",
            returnDate: params.get("return") || "",
            tripType: params.get("trip") || "return",
            cabin: params.get("cabin") || "economy",
            passengers: Number(params.get("passengers") || 1)
        },

        direction: "outbound",

        results: [],

        outbound: null,
        inbound: null,

        expandedFares: new Set(),
        expandedDetails: new Set(),

        requestId: 0,
        loading: false

    };


    /* 01. GENERAL UTILITIES
       ================================================== */

    function setText(id, value) {

        const element = $(id);

        if (element) {
            element.textContent = value;
        }

    }

    function setField(element, name, value) {

        const field = element.querySelector(
            `[data-field="${name}"]`
        );

        if (field) {
            field.textContent = value;
        }

    }

    function getField(element, name) {

        return element.querySelector(
            `[data-field="${name}"]`
        );

    }

    function formatDate(date, short = false) {

        if (!date) return "";

        return new Intl.DateTimeFormat("en-GB", {
            weekday: short ? "short" : "long",
            day: "numeric",
            month: short ? "short" : "long",
            ...(short ? {} : { year: "numeric" }),
            timeZone: "UTC"
        }).format(new Date(`${date}T00:00:00Z`));

    }

    function passengerLabel() {

        const count = state.search.passengers;

        return `${count} passenger${count === 1 ? "" : "s"}`;

    }

    function cabinName() {

        return engine.getFareConfiguration()
            .cabinClasses[state.search.cabin].name;

    }

    function isReturnTrip() {

        return state.search.tripType === "return";

    }

    function flightNumbers(itinerary) {

        return itinerary.segments.map(
            segment => segment.flightNumber
        ).join(" / ");

    }

    function currentDate() {

        return state.direction === "outbound"
            ? state.search.departureDate
            : state.search.returnDate;

    }

    function currentOrigin() {

        return state.direction === "outbound"
            ? state.search.origin
            : state.search.destination;

    }

    function currentDestination() {

        return state.direction === "outbound"
            ? state.search.destination
            : state.search.origin;

    }

    function currentSelection() {

        return state.direction === "outbound"
            ? state.outbound
            : state.inbound;

    }

    function createElement(tag, className, text) {

        const element = document.createElement(tag);

        if (className) {
            element.className = className;
        }

        if (text !== undefined) {
            element.textContent = text;
        }

        return element;

    }

    function validDate(date) {

        if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
            return false;
        }

        const timestamp = Date.parse(`${date}T00:00:00Z`);

        return Number.isFinite(timestamp) &&
            new Date(timestamp).toISOString().slice(0, 10) === date;

    }


    /* 02. VALIDATE SEARCH PARAMETERS
       ================================================== */

    function validateSearch() {

        const search = state.search;

        if (
            !engine.getAirport(search.origin) ||
            !engine.getAirport(search.destination)
        ) {
            throw new Error(
                "Please select valid departure and destination airports."
            );
        }

        if (search.origin === search.destination) {

            throw new Error(
                "Departure and destination airports must be different."
            );

        }

        if (!["return", "one-way"].includes(search.tripType)) {

            throw new Error("Invalid journey type.");

        }

        if (!validDate(search.departureDate)) {

            throw new Error(
                "Please select a valid departure date."
            );

        }

        if (isReturnTrip()) {

            if (!validDate(search.returnDate)) {

                throw new Error(
                    "Please select a valid return date."
                );

            }

            if (search.returnDate < search.departureDate) {

                throw new Error(
                    "The return date cannot be before the departure date."
                );

            }

        }

        const fares = engine.getFareConfiguration();

        if (!fares.cabinClasses[search.cabin]) {

            throw new Error("Invalid cabin class.");

        }

        if (
            !Number.isInteger(search.passengers) ||
            search.passengers < 1 ||
            search.passengers > fares.pricing.maximumPassengers
        ) {

            throw new Error("Invalid passenger count.");

        }

    }


    /* 03. PAGE STATES
       ================================================== */

    function showError(message) {

        $("results-loading").hidden = true;
        $("results-interface").hidden = true;
        $("booking-selection-bar").hidden = true;
        $("results-error").hidden = false;

        setText("results-error-message", message);

    }

    function showInterface() {

        $("results-loading").hidden = true;
        $("results-error").hidden = true;
        $("results-interface").hidden = false;
        $("booking-selection-bar").hidden = false;

    }


    /* 04. UPDATE SEARCH URL
       ================================================== */

    function getSearchParameters() {

        const search = state.search;

        const query = new URLSearchParams({

            origin: search.origin,
            destination: search.destination,
            departure: search.departureDate,
            trip: search.tripType,
            cabin: search.cabin,
            passengers: String(search.passengers)

        });

                if (isReturnTrip()) {

            query.set("return", search.returnDate);

        }

        if (preferredFare) {

            query.set("fare", preferredFare);

        }

        return query;

    }

    function updateURL() {

        const query = getSearchParameters();

        window.history.replaceState(
            null,
            "",
            `flight-results.html?${query.toString()}`
        );

        $("modify-search").href =
            `book.html?${query.toString()}`;

    }


    /* 05. JOURNEY SUMMARY
       ================================================== */

    function updateJourneySummary() {

        const search = state.search;

        const origin = engine.getAirport(search.origin);
        const destination = engine.getAirport(search.destination);

        setText(
            "journey-title",
            `${origin.city} to ${destination.city}`
        );

        const dates = isReturnTrip()
            ? `${formatDate(search.departureDate, true)} – ${formatDate(search.returnDate, true)} ${search.returnDate.slice(0, 4)}`
            : formatDate(search.departureDate);

        setText("journey-dates", dates);
        setText("journey-passengers", passengerLabel());
        setText("journey-cabin", cabinName());

        setText(
            "outbound-tab-date",
            formatDate(search.departureDate, true)
        );

        setText(
            "inbound-tab-date",
            formatDate(search.returnDate, true)
        );

        $("inbound-tab").hidden = !isReturnTrip();

        $("inbound-tab").disabled =
            !state.outbound || state.loading;

        $("outbound-selected-indicator").hidden =
            !state.outbound;

        $("inbound-selected-indicator").hidden =
            !state.inbound;

        const outboundActive =
            state.direction === "outbound";

        $("outbound-tab").classList.toggle(
            "is-active",
            outboundActive
        );

        $("inbound-tab").classList.toggle(
            "is-active",
            !outboundActive
        );

        $("outbound-tab").setAttribute(
            "aria-pressed",
            String(outboundActive)
        );

        $("inbound-tab").setAttribute(
            "aria-pressed",
            String(!outboundActive)
        );

        setText(
            "results-direction-label",
            outboundActive
                ? "OUTBOUND JOURNEY"
                : "RETURN JOURNEY"
        );

        const routeOrigin =
            engine.getAirport(currentOrigin());

        const routeDestination =
            engine.getAirport(currentDestination());

        setText(
            "results-route-title",
            `${routeOrigin.city} to ${routeDestination.city}`
        );

        setText(
            "results-travel-date",
            formatDate(currentDate())
        );

        $("selected-outbound-summary").hidden =
            outboundActive || !state.outbound;

        if (state.outbound) {

            const flight = state.outbound.itinerary;
            const fare = flight.fares[state.outbound.package];

            setText(
                "selected-outbound-description",
                `${flightNumbers(flight)} · ` +
                `${flight.departureTime} ${flight.origin} – ` +
                `${flight.arrivalTime} ${flight.destination} · ` +
                `${fare.packageName}`
            );

        }

    }


    /* 06. DATE NAVIGATION
       ================================================== */

    function dateLimits() {

        const airport = engine.getAirport(currentOrigin());

        const today = engine.localDate(
            Date.now(),
            airport.timezone
        );

        let minimum = today;

        if (
            state.direction === "inbound" &&
            state.search.departureDate > minimum
        ) {

            minimum = state.search.departureDate;

        }

        if (
            state.direction === "inbound" &&
            state.outbound
        ) {

            const arrivalDate =
                state.outbound.itinerary.arrivalDate;

            if (arrivalDate > minimum) {
                minimum = arrivalDate;
            }

        }

        return {
            minimum,
            maximum: engine.addDays(today, 365)
        };

    }

    function renderDateStrip() {

        const strip = $("results-date-strip");

        strip.replaceChildren();

        const selectedDate = currentDate();

        const limits = dateLimits();

        for (let offset = -2; offset <= 2; offset++) {

            const date = engine.addDays(
                selectedDate,
                offset
            );

            const button = createElement(
                "button",
                "results-date-option"
            );

            button.type = "button";

            const active = date === selectedDate;

            button.classList.toggle("is-active", active);

            button.setAttribute(
                "aria-pressed",
                String(active)
            );

            button.setAttribute(
                "aria-label",
                formatDate(date)
            );

            const dateObject = new Date(
                `${date}T00:00:00Z`
            );

            const weekday = new Intl.DateTimeFormat(
                "en-GB",
                {
                    weekday: "short",
                    timeZone: "UTC"
                }
            ).format(dateObject);

            const dateLabel = new Intl.DateTimeFormat(
                "en-GB",
                {
                    day: "numeric",
                    month: "short",
                    timeZone: "UTC"
                }
            ).format(dateObject);

            button.append(
                createElement("span", "", weekday),
                createElement("strong", "", dateLabel)
            );

            button.disabled =
                state.loading ||
                date < limits.minimum ||
                date > limits.maximum;

            button.addEventListener("click", () => {

                changeDate(date);

            });

            strip.appendChild(button);

        }

        $("previous-date").disabled =
            state.loading ||
            selectedDate <= limits.minimum;

        $("next-date").disabled =
            state.loading ||
            selectedDate >= limits.maximum;

    }

    async function changeDate(date) {

        if (state.loading || date === currentDate()) {
            return;
        }

        const limits = dateLimits();

        if (date < limits.minimum || date > limits.maximum) {
            return;
        }

        if (state.direction === "outbound") {

            state.search.departureDate = date;

            state.outbound = null;
            state.inbound = null;

            if (
                isReturnTrip() &&
                state.search.returnDate < date
            ) {

                state.search.returnDate = date;

            }

        } else {

            state.search.returnDate = date;
            state.inbound = null;

        }

        updateURL();

        await loadFlights();

    }


    /* 07. AIRCRAFT FILTER
       ================================================== */

    function populateAircraftFilter(aircraft) {

        const select = $("filter-aircraft");

        select.replaceChildren(
            new Option("All aircraft", "")
        );

        aircraft.forEach(item => {

            select.appendChild(
                new Option(item.name, item.id)
            );

        });

    }


    /* 08. FILTERING AND SORTING
       ================================================== */

    function getFilters() {

        const priceValue = $("filter-price").value.trim();

        const maximumPrice = priceValue === ""
            ? undefined
            : Number(priceValue);

        return {

            nonstopOnly: $("filter-nonstop").checked,

            departurePeriod: $("filter-departure").value,

            aircraftId: $("filter-aircraft").value,

            maximumPrice

        };

    }

    function resetFilters(render = true) {

        $("filter-nonstop").checked = false;
        $("filter-departure").value = "";
        $("filter-aircraft").value = "";
        $("filter-price").value = "";

        if (render && !state.loading) {
            renderFlights();
        }

    }

    function filteredResults() {

        const filters = getFilters();

        const filtered = engine.filterFlights(
            state.results,
            filters
        );

        return engine.sortFlights(
            filtered,
            $("sort-flights").value
        );

    }


    /* 09. FLIGHT SEGMENT DETAILS
       ================================================== */

    function createAirportDetails(segment, arrival) {

        const element = createElement(
            "div",
            "flight-segment-airport"
        );

        const time = arrival
            ? segment.arrivalTime
            : segment.departureTime;

        const date = arrival
            ? segment.arrivalDate
            : segment.departureDate;

        const code = arrival
            ? segment.destination
            : segment.origin;

        const airport = arrival
            ? segment.destinationAirport
            : segment.originAirport;

        element.append(

            createElement(
                "strong",
                "",
                `${time} · ${code}`
            ),

            createElement(
                "span",
                "",
                airport
            ),

            createElement(
                "small",
                "",
                formatDate(date)
            )

        );

        return element;

    }

    function renderSegmentDetails(container, itinerary) {

        container.replaceChildren();

        itinerary.segments.forEach((segment, index) => {

            const card = createElement(
                "div",
                "flight-segment"
            );

            const header = createElement(
                "div",
                "flight-segment-header"
            );

            header.append(

                createElement(
                    "strong",
                    "",
                    `Velora Airways · ${segment.flightNumber}`
                ),

                createElement(
                    "span",
                    "",
                    segment.aircraftName
                )

            );

            const route = createElement(
                "div",
                "flight-segment-route"
            );

            route.append(

                createAirportDetails(segment, false),
                createAirportDetails(segment, true)

            );

            const information = createElement(
                "div",
                "flight-segment-information"
            );

            information.append(

                createElement(
                    "span",
                    "",
                    `Flight duration: ${engine.formatDuration(segment.durationMinutes)}`
                ),

                createElement(
                    "span",
                    "",
                    `Cabin: ${cabinName()}`
                ),

                createElement(
                    "span",
                    "",
                    segment.mealIncluded
                        ? "Meal included"
                        : "See onboard services"
                )

            );

            if (segment.terminal) {

                information.appendChild(

                    createElement(
                        "span",
                        "",
                        `Terminal: ${segment.terminal}`
                    )

                );

            }

            card.append(header, route, information);

            container.appendChild(card);

            const connection = itinerary.connections[index];

            if (connection) {

                const connectionBox = createElement(
                    "div",
                    "flight-connection"
                );

                connectionBox.appendChild(

                    createElement(
                        "span",
                        "",
                        `Connection in ${connection.city} ` +
                        `(${connection.airport}) · ` +
                        engine.formatDuration(
                            connection.durationMinutes
                        )
                    )

                );

                container.appendChild(connectionBox);

            }

        });

    }


    /* 10. FARE PACKAGE BENEFITS
       ================================================== */

    const farePresentation = {

        essential: {
            label: "THE ESSENTIALS",
            description:
                "Everything you need for a comfortable journey."
        },

        comfort: {
            label: "EXTRA COMFORT",
            description:
                "Enjoy additional benefits and greater flexibility."
        },

        flex: {
            label: "MAXIMUM FLEXIBILITY",
            description:
                "Travel with more freedom when your plans change."
        }

    };

    function fareBenefits(fare) {

        const benefits = [

            `${fare.checkedBaggageKg} kg checked baggage`,

            `${fare.cabinBaggageKg} kg cabin baggage`

        ];

        if (fare.preferredSeatIncluded) {

            benefits.push("Preferred seat selection included");

        } else if (fare.standardSeatIncluded) {

            benefits.push("Standard seat selection included");

        } else {

            benefits.push("Paid seat selection");

        }

        if (fare.changeFeeMultiplier === 0) {

            benefits.push("No change fee");

        } else if (fare.changeFeeMultiplier < 1) {

            benefits.push("Reduced change fee");

        } else {

            benefits.push("Standard change fee");

        }

        if (fare.package === "comfort" && fare.refundable) {

            benefits.push("Refundable with applicable fee");

        } else {

            benefits.push(
                fare.refundable
                    ? "Refundable fare"
                    : "Non-refundable fare"
            );

        }

        benefits.push(
            `${Math.round(fare.pointsMultiplier * 100)}% Horizon points`
        );

        if (fare.loungeAccess) {
            benefits.push("Airport lounge access");
        }

        if (fare.priorityBoarding) {
            benefits.push("Priority boarding");
        }

        return benefits;

    }


    /* 11. GENERATE FARE OPTION CARDS
       ================================================== */

    function renderFareOptions(container, itinerary) {

        container.replaceChildren();

        const template = $("fare-option-template");

        const selection = currentSelection();

        ["essential", "comfort", "flex"].forEach(packageId => {

            const fare = itinerary.fares[packageId];

            if (!fare) return;

            const fragment = template.content.cloneNode(true);

            const card = fragment.querySelector(
                ".flight-fare-option"
            );

            const presentation =
                farePresentation[packageId];

            setField(
                card,
                "fare-label",
                presentation.label
            );

            setField(
                card,
                "fare-name",
                fare.packageName
            );

            setField(
                card,
                "fare-description",
                presentation.description
            );

            setField(
                card,
                "fare-price",
                engine.formatMoney(fare.total)
            );

            setField(
                card,
                "fare-passengers",
                `${passengerLabel()} · One direction`
            );

            const benefitsList = getField(
                card,
                "fare-benefits"
            );

            fareBenefits(fare).forEach(benefit => {

                benefitsList.appendChild(
                    createElement("li", "", benefit)
                );

            });

                        /* Highlight the passenger's preferred fare */

            const isPreferred =
                packageId === preferredFare;

            card.classList.toggle(
                "is-featured",
                preferredFare
                    ? isPreferred
                    : packageId === "comfort"
            );

            if (isPreferred) {

                setField(
                    card,
                    "fare-label",
                    "YOUR PREFERRED FARE"
                );

            }

            const selected = Boolean(

                selection &&
                selection.itinerary.id === itinerary.id &&
                selection.package === packageId

            );

            card.classList.toggle("is-selected", selected);

            const button = card.querySelector(
                '[data-action="choose-fare"]'
            );

                        button.textContent = selected

                ? "Selected"

                : isPreferred

                    ? "Select preferred fare"

                    : "Select fare";

            button.setAttribute(
                "aria-pressed",
                String(selected)
            );

            button.setAttribute(
                "aria-label",
                `${selected ? "Selected" : "Select"} ` +
                `${fare.packageName} fare for ` +
                flightNumbers(itinerary)
            );

            button.addEventListener("click", () => {

                selectFare(itinerary, packageId);

            });

            container.appendChild(fragment);

        });

    }


    /* 12. GENERATE FLIGHT CARDS
       ================================================== */

    function createFlightCard(itinerary, cheapestFare) {

        const template = $("flight-card-template");

        const fragment = template.content.cloneNode(true);

        const card = fragment.querySelector(
            ".flight-result-card"
        );

        card.dataset.itineraryId = itinerary.id;

        const selection = currentSelection();

        const selected = Boolean(
            selection &&
            selection.itinerary.id === itinerary.id
        );

        card.classList.toggle("is-selected", selected);

        setField(
            card,
            "flight-numbers",
            flightNumbers(itinerary)
        );

        setField(
            card,
            "departure-time",
            itinerary.departureTime
        );

        setField(
            card,
            "arrival-time",
            itinerary.arrivalTime
        );

        setField(card, "origin-code", itinerary.origin);
        setField(card, "origin-city", itinerary.originCity);

        setField(
            card,
            "destination-code",
            itinerary.destination
        );

        setField(
            card,
            "destination-city",
            itinerary.destinationCity
        );

        setField(
            card,
            "duration",
            engine.formatDuration(itinerary.durationMinutes)
        );

        const stops = itinerary.stops === 0
            ? "Nonstop"
            : `${itinerary.stops} stop · ` +
                itinerary.connections.map(
                    connection => connection.airport
                ).join(", ");

        setField(card, "stops", stops);

        const dayOffset = Math.round(

            (
                Date.parse(`${itinerary.arrivalDate}T00:00:00Z`) -
                Date.parse(`${itinerary.departureDate}T00:00:00Z`)
            ) / 86400000

        );

        const offsetField = getField(
            card,
            "arrival-offset"
        );

        offsetField.textContent = dayOffset > 0
            ? `+${dayOffset}`
            : dayOffset < 0
                ? String(dayOffset)
                : "";

        if (dayOffset !== 0) {

            offsetField.title =
                `Arrival date: ${formatDate(itinerary.arrivalDate)}`;

        }

        setField(
            card,
            "starting-price",
            engine.formatMoney(itinerary.lowestFare)
        );

        setField(
            card,
            "price-description",
            passengerLabel()
        );

        const aircraft = [...new Set(

            itinerary.segments.map(
                segment => segment.aircraftName
            )

        )];

        setField(
            card,
            "aircraft-summary",
            aircraft.join(" / ")
        );

        const tag = getField(card, "flight-tag");

        if (selected) {

            tag.textContent = "Selected";
            tag.hidden = false;

        } else if (itinerary.lowestFare === cheapestFare) {

            tag.textContent = "Lowest fare";
            tag.hidden = false;

        }


        /* Expandable flight details */

        const detailsButton = card.querySelector(
            '[data-action="toggle-details"]'
        );

        const detailsPanel = card.querySelector(
            '[data-panel="details"]'
        );

        detailsPanel.id = `details-${itinerary.id}`;

        detailsButton.setAttribute(
            "aria-controls",
            detailsPanel.id
        );

        const detailsOpen =
            state.expandedDetails.has(itinerary.id);

        detailsPanel.hidden = !detailsOpen;

        detailsButton.setAttribute(
            "aria-expanded",
            String(detailsOpen)
        );

        renderSegmentDetails(

            getField(card, "segment-details"),

            itinerary

        );

        detailsButton.addEventListener("click", () => {

            const open = detailsPanel.hidden;

            detailsPanel.hidden = !open;

            detailsButton.setAttribute(
                "aria-expanded",
                String(open)
            );

            if (open) {

                state.expandedDetails.add(itinerary.id);

            } else {

                state.expandedDetails.delete(itinerary.id);

            }

        });


        /* Expandable fare options */

        const fareButton = card.querySelector(
            '[data-action="toggle-fares"]'
        );

        const farePanel = card.querySelector(
            '[data-panel="fares"]'
        );

        farePanel.id = `fares-${itinerary.id}`;

        fareButton.setAttribute(
            "aria-controls",
            farePanel.id
        );

        const faresOpen =
            state.expandedFares.has(itinerary.id);

        farePanel.hidden = !faresOpen;

        fareButton.setAttribute(
            "aria-expanded",
            String(faresOpen)
        );

        renderFareOptions(

            getField(card, "fare-options"),

            itinerary

        );

        fareButton.addEventListener("click", () => {

            const open = farePanel.hidden;

            farePanel.hidden = !open;

            fareButton.setAttribute(
                "aria-expanded",
                String(open)
            );

            if (open) {

                state.expandedFares.add(itinerary.id);

            } else {

                state.expandedFares.delete(itinerary.id);

            }

        });

        return fragment;

    }


    /* 13. RENDER FLIGHT RESULTS
       ================================================== */

    function renderFlights() {

        const list = $("flight-list");

        list.replaceChildren();

        const results = filteredResults();

        const count = results.length;

        setText(
            "results-count",
            `${count} flight${count === 1 ? "" : "s"} found`
        );

        $("no-flights").hidden = count > 0;

        if (count === 0) {

            setText(

                "no-flights-message",

                state.results.length > 0

                    ? "No flights match your selected filters. Try adjusting or clearing your filters."

                    : "No scheduled flights are available for this date and cabin class. Try another travel date or modify your search."

            );

            $("clear-empty-filters").hidden =
                state.results.length === 0;

            return;

        }

        const cheapestFare = Math.min(

            ...results.map(
                itinerary => itinerary.lowestFare
            )

        );

        const fragment = document.createDocumentFragment();

        results.forEach(itinerary => {

            fragment.appendChild(

                createFlightCard(itinerary, cheapestFare)

            );

        });

        list.appendChild(fragment);

    }


    /* 14. LOAD AVAILABLE FLIGHTS
       ================================================== */

    async function loadFlights() {

        const requestId = ++state.requestId;

        state.loading = true;

        state.results = [];

        state.expandedFares.clear();
        state.expandedDetails.clear();

        $("flight-list").replaceChildren();

        $("no-flights").hidden = true;

        $("flight-list").setAttribute("aria-busy", "true");

        setText("results-count", "Searching flights...");

        updateJourneySummary();
        renderDateStrip();
        updateSelectionSummary();

        try {

            let results;

            if (state.direction === "outbound") {

                results = await engine.searchFlights({

                    origin: state.search.origin,

                    destination: state.search.destination,

                    date: state.search.departureDate,

                    cabin: state.search.cabin,

                    passengers: state.search.passengers

                });

            } else {

                results = await engine.searchReturnFlights({

                    origin: state.search.origin,

                    destination: state.search.destination,

                    returnDate: state.search.returnDate,

                    cabin: state.search.cabin,

                    passengers: state.search.passengers

                }, state.outbound.itinerary);

            }

            if (requestId !== state.requestId) return;

            state.results = results;

            state.loading = false;

            $("flight-list").setAttribute(
                "aria-busy",
                "false"
            );

            showInterface();

            updateJourneySummary();
            renderDateStrip();
            renderFlights();
            updateSelectionSummary();

        } catch (error) {

            if (requestId !== state.requestId) return;

            state.loading = false;

            $("flight-list").setAttribute(
                "aria-busy",
                "false"
            );

            console.error(
                "Velora flight search error:",
                error
            );

            showError(error.message);

        }

    }


    /* 15. SELECT FLIGHT AND FARE
       ================================================== */

    function selectFare(itinerary, packageId) {

        if (state.loading) return;

        if (!itinerary.fares[packageId]) return;

        const selection = {

            itinerary,

            package: packageId

        };

        if (state.direction === "outbound") {

            const changed = !state.outbound ||

                state.outbound.itinerary.id !== itinerary.id ||

                state.outbound.package !== packageId;

            state.outbound = selection;

            if (changed) {
                state.inbound = null;
            }

            if (
                isReturnTrip() &&
                state.search.returnDate < itinerary.arrivalDate
            ) {

                state.search.returnDate =
                    itinerary.arrivalDate;

                updateURL();

            }

        } else {

            state.inbound = selection;

        }

        updateJourneySummary();
        updateSelectionSummary();
        renderFlights();

        const selectedCard = Array.from(

            $("flight-list").querySelectorAll(
                ".flight-result-card"
            )

        ).find(card =>

            card.dataset.itineraryId === itinerary.id

        );

        if (selectedCard) {

            const selectedButton = selectedCard.querySelector(
                '.flight-fare-option.is-selected button'
            );

            selectedButton?.focus({
                preventScroll: true
            });

        }

    }


    /* 16. SWITCH JOURNEY DIRECTION
       ================================================== */

    async function switchDirection(direction) {

        if (state.loading) return;

        if (direction === state.direction) return;

        if (
            direction === "inbound" &&
            (!isReturnTrip() || !state.outbound)
        ) {

            return;

        }

        state.direction = direction;

        resetFilters(false);

        await loadFlights();

        if (!$("results-interface").hidden) {

            const heading = $("results-route-title");

            heading.setAttribute("tabindex", "-1");

            heading.focus({
                preventScroll: true
            });

            heading.scrollIntoView({
                block: "center",
                behavior: "instant"
            });

        }

    }


    /* 17. RUNNING BOOKING TOTAL
       ================================================== */

    function selectionDescription(selection) {

        const itinerary = selection.itinerary;

        const fare = itinerary.fares[selection.package];

        return (

            `${flightNumbers(itinerary)} · ` +

            `${itinerary.origin}–${itinerary.destination} · ` +

            fare.packageName

        );

    }

    function updateSelectionSummary() {

        let total = 0;

        const descriptions = [];

        const button = $("continue-booking");

        if (state.outbound) {

            const pricing = engine.calculateJourneyFare(

                state.outbound.itinerary,

                state.outbound.package,

                state.inbound
                    ? state.inbound.itinerary
                    : null,

                state.inbound
                    ? state.inbound.package
                    : null

            );

            total = pricing.total;

            descriptions.push(

                selectionDescription(state.outbound)

            );

            if (state.inbound) {

                descriptions.push(

                    selectionDescription(state.inbound)

                );

            }

        }

        setText(
            "selection-total",
            engine.formatMoney(total)
        );

        setText(

            "selection-description",

            descriptions.length

                ? descriptions.join(" | ")

                : "No flights selected"

        );

        button.disabled = true;

        if (!state.outbound) {

            setText(
                "selection-status",
                "Select your preferred flight"
            );

            setText(
                "continue-booking-label",
                "Continue"
            );

        } else if (isReturnTrip() && !state.inbound) {

            if (state.direction === "outbound") {

                setText(
                    "selection-status",
                    "Outbound flight selected"
                );

                setText(
                    "continue-booking-label",
                    "Select return flight"
                );

                button.disabled = state.loading;

            } else {

                setText(
                    "selection-status",
                    "Select your return flight"
                );

                setText(
                    "continue-booking-label",
                    "Continue"
                );

            }

        } else {

            setText(
                "selection-status",
                "Your flights are selected"
            );

            setText(
                "continue-booking-label",
                "Continue"
            );

            button.disabled = state.loading;

        }

    }


    /* 18. CONTINUE TO PASSENGER DETAILS
       ================================================== */

    async function continueBooking() {

        if (state.loading || !state.outbound) return;

        if (isReturnTrip() && !state.inbound) {

            await switchDirection("inbound");

            return;

        }

        try {

            const pricing = engine.calculateJourneyFare(

                state.outbound.itinerary,

                state.outbound.package,

                state.inbound
                    ? state.inbound.itinerary
                    : null,

                state.inbound
                    ? state.inbound.package
                    : null

            );

            const booking = {

                version: 1,

                createdAt: new Date().toISOString(),

                search: { ...state.search },

                outbound: state.outbound,

                inbound: state.inbound,

                pricing,

                status: "flights-selected"

            };

                        /* Preserve existing booking progress */

            let bookingToSave = booking;

            try {

                const previousDraft = JSON.parse(
                    sessionStorage.getItem(
                        "veloraBookingDraft"
                    ) || "null"
                );

                if (
                    previousDraft &&
                    previousDraft.version === 1 &&
                    previousDraft.search &&
                    previousDraft.outbound
                ) {

                    const sameSearch = [
                        "origin",
                        "destination",
                        "departureDate",
                        "returnDate",
                        "tripType",
                        "cabin",
                        "passengers"
                    ].every(field =>

                        String(previousDraft.search[field]) ===
                        String(booking.search[field])

                    );

                    const sameOutbound =

                        previousDraft.outbound.itinerary.id ===
                        booking.outbound.itinerary.id &&

                        previousDraft.outbound.package ===
                        booking.outbound.package;

                    const sameInbound =

                        !previousDraft.inbound &&
                        !booking.inbound

                        ||

                        Boolean(

                            previousDraft.inbound &&
                            booking.inbound &&

                            previousDraft.inbound.itinerary.id ===
                            booking.inbound.itinerary.id &&

                            previousDraft.inbound.package ===
                            booking.inbound.package

                        );

                    const samePrice =

                        previousDraft.pricing?.total ===
                        booking.pricing.total;

                    if (
                        sameSearch &&
                        sameOutbound &&
                        sameInbound &&
                        samePrice
                    ) {

                        bookingToSave = {

                            ...previousDraft,

                            search: booking.search,

                            outbound: booking.outbound,

                            inbound: booking.inbound,

                            pricing: booking.pricing,

                            updatedAt: new Date().toISOString()

                        };

                    }

                }

            } catch (error) {

                console.warn(
                    "Previous booking could not be preserved:",
                    error
                );

            }

            sessionStorage.setItem(

                "veloraBookingDraft",

                JSON.stringify(bookingToSave)

            );

            window.location.href =
                "passenger-details.html";

        } catch (error) {

            console.error(
                "Unable to save booking:",
                error
            );

            window.alert(
                "Your flight selection could not be saved. " +
                "Please ensure browser storage is enabled."
            );

        }

    }


    /* 19. EVENT LISTENERS
       ================================================== */

    function initialiseEvents() {

        $("outbound-tab").addEventListener(
            "click",
            () => switchDirection("outbound")
        );

        $("inbound-tab").addEventListener(
            "click",
            () => switchDirection("inbound")
        );

        $("change-outbound").addEventListener(
            "click",
            () => switchDirection("outbound")
        );

        $("previous-date").addEventListener(
            "click",
            () => changeDate(
                engine.addDays(currentDate(), -1)
            )
        );

        $("next-date").addEventListener(
            "click",
            () => changeDate(
                engine.addDays(currentDate(), 1)
            )
        );

        [

            "filter-nonstop",
            "filter-departure",
            "filter-aircraft",
            "sort-flights"

        ].forEach(id => {

            $(id).addEventListener("change", () => {

                if (!state.loading) {
                    renderFlights();
                }

            });

        });

        $("filter-price").addEventListener("input", () => {

            if (!state.loading) {
                renderFlights();
            }

        });

        $("reset-filters").addEventListener(
            "click",
            () => resetFilters()
        );

        $("clear-empty-filters").addEventListener(
            "click",
            () => resetFilters()
        );

        $("continue-booking").addEventListener(
            "click",
            continueBooking
        );

    }

    /* RESTORE PREVIOUS BOOKING SELECTION */

    async function restoreBookingSelection() {

        try {

            const raw = sessionStorage.getItem(
                "veloraBookingDraft"
            );

            if (!raw) return;

            const draft = JSON.parse(raw);

            if (
                draft.version !== 1 ||
                !draft.search ||
                !draft.outbound
            ) {
                return;
            }

            const searchFields = [
                "origin",
                "destination",
                "departureDate",
                "tripType",
                "cabin",
                "passengers"
            ];

            if (isReturnTrip()) {
                searchFields.push("returnDate");
            }

            const matchingSearch = searchFields.every(
                field =>
                    String(draft.search[field]) ===
                    String(state.search[field])
            );

            if (!matchingSearch) return;

            /* Restore outbound flight */

            const outboundFlight = state.results.find(
                itinerary =>
                    itinerary.id ===
                    draft.outbound.itinerary.id
            );

            if (
                !outboundFlight ||
                !outboundFlight.fares[draft.outbound.package]
            ) {
                return;
            }

            state.outbound = {
                itinerary: outboundFlight,
                package: draft.outbound.package
            };

            state.expandedFares.add(
                outboundFlight.id
            );

            /* Restore return flight */

            if (isReturnTrip() && draft.inbound) {

                const returnFlights =
                    await engine.searchReturnFlights({

                        origin: state.search.origin,
                        destination: state.search.destination,
                        returnDate: state.search.returnDate,
                        cabin: state.search.cabin,
                        passengers: state.search.passengers

                    }, outboundFlight);

                const inboundFlight = returnFlights.find(
                    itinerary =>
                        itinerary.id ===
                        draft.inbound.itinerary.id
                );

                if (
                    inboundFlight &&
                    inboundFlight.fares[draft.inbound.package]
                ) {

                    state.inbound = {
                        itinerary: inboundFlight,
                        package: draft.inbound.package
                    };

                }

            }

        } catch (error) {

            console.warn(
                "Unable to restore previous booking:",
                error
            );

        } finally {

            updateJourneySummary();
            renderFlights();
            updateSelectionSummary();

        }

    }
    /* 20. INITIALISE RESULTS PAGE
       ================================================== */

    try {

        if (!engine) {

            throw new Error(
                "The flight search engine could not be loaded."
            );

        }

        const database = await engine.initialise();

        validateSearch();

        populateAircraftFilter(database.aircraft);

        initialiseEvents();

        updateURL();

               updateJourneySummary();

        await loadFlights();

        if (!$("results-interface").hidden) {

            await restoreBookingSelection();

        }

    } catch (error) {

        console.error(
            "Velora results initialisation error:",
            error
        );

        showError(error.message);

    }

});


/* ==================================================
   END OF FLIGHT RESULTS CONTROLLER
   ================================================== */
