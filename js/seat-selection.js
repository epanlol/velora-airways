
/* ==================================================
   VELORA AIRWAYS
   Seat Selection & Additional Services Interface
   ================================================== */

document.addEventListener("DOMContentLoaded", async () => {

    "use strict";

    const engine = window.VeloraSeatEngine;

    const $ = id => document.getElementById(id);

    const state = {
        draft: null,
        passengers: [],
        segments: [],
        segmentId: null,
        passengerId: null,
        activePanel: "seats",
        pendingAction: null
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
        return $(id).content.firstElementChild.cloneNode(true);
    }

    function money(value) {
        return engine.formatMoney(value);
    }

    function fee(value) {
        return Number(value) === 0
            ? "Included"
            : money(value);
    }

    function formatDate(value) {

        if (!value) return "";

        const date = new Date(`${value}T12:00:00`);

        return new Intl.DateTimeFormat("en-MY", {
            weekday: "short",
            day: "numeric",
            month: "short",
            year: "numeric"
        }).format(date);

    }

    function currentSegment() {
        return engine.findSegment(
            state.draft,
            state.segmentId
        );
    }

    function currentPassenger() {
        return engine.findPassenger(
            state.draft,
            state.passengerId
        );
    }

    function currentSelection() {
        return engine.getSelection(
            state.draft,
            state.segmentId,
            state.passengerId
        );
    }

    function announce(message) {
        setText("seat-announcement", message);
    }


    /* 02. ERROR HANDLING
       ============================================== */

    function showFatalError(error) {

        $("seat-loading").hidden = true;
        $("seat-interface").hidden = true;
        $("seat-booking-bar").hidden = true;
        $("seat-error").hidden = false;

        setText(
            "seat-error-message",
            error.message || "An unexpected error occurred."
        );

        console.error(error);

    }

    function showError(error) {

        const element = $("seat-form-error");

        element.textContent =
            error.message || String(error);

        element.hidden = false;

        element.focus();

        console.error(error);

    }

    function clearError() {
        $("seat-form-error").hidden = true;
        setText("seat-form-error", "");
    }

    function perform(action) {

        clearError();

        try {
            action();
        } catch (error) {
            showError(error);
        }

    }


    /* 03. JOURNEY BANNER
       ============================================== */

    function renderJourney() {

        const search = state.draft.search;

        const outbound =
            state.draft.outbound.itinerary;

        const inbound =
            state.draft.inbound?.itinerary;

        const separator =
            search.tripType === "return" ? " ⇄ " : " → ";

        setText(
            "journey-title",
            outbound.originCity +
            separator +
            outbound.destinationCity
        );

        setText(
            "journey-dates",
            formatDate(outbound.departureDate) +
            (inbound
                ? " – " + formatDate(inbound.departureDate)
                : "")
        );

        setText(
            "journey-passengers",
            `${state.passengers.length} passenger${
                state.passengers.length === 1 ? "" : "s"
            }`
        );

        setText(
            "journey-cabin",
            engine.getCabinName(search.cabin)
        );

    }


    /* 04. FLIGHT SEGMENT SELECTORS
       ============================================== */

    function renderSegmentSelectors() {

        const completion =
            engine.getSeatCompletion(state.draft);

        ["seat-segment-list", "extras-segment-list"]
            .forEach(containerId => {

                const container = $(containerId);

                container.replaceChildren();

                state.segments.forEach(segment => {

                    const button = template(
                        "seat-segment-template"
                    );

                    const active =
                        segment.id === state.segmentId;

                    const progress =
                        completion.bySegment[segment.id];

                    button.classList.toggle(
                        "is-active",
                        active
                    );

                    button.classList.toggle(
                        "is-complete",
                        progress.complete
                    );

                    button.setAttribute(
                        "aria-pressed",
                        String(active)
                    );

                    button.dataset.segmentId = segment.id;

                    field(
                        button,
                        "direction",
                        `${segment.directionLabel} · Flight ${
                            segment.segmentNumber
                        } of ${segment.segmentCount}`
                    );

                    field(button, "origin", segment.origin);

                    field(
                        button,
                        "destination",
                        segment.destination
                    );

                    field(
                        button,
                        "flight-number",
                        `${segment.flightNumber} · ${
                            segment.departureTime
                        }`
                    );

                    field(
                        button,
                        "date",
                        formatDate(segment.departureDate)
                    );

                    field(
                        button,
                        "aircraft",
                        segment.aircraftName
                    );

                    if (containerId === "seat-segment-list") {

                        field(
                            button,
                            "status",
                            progress.complete
                                ? "All seats assigned"
                                : `${progress.assigned} / ${
                                    progress.total
                                } seats assigned`
                        );

                    } else {

                        const count = engine
                            .getExtrasSummary(state.draft)
                            .filter(item =>
                                item.segmentId === segment.id
                            ).length;

                        field(
                            button,
                            "status",
                            count
                                ? `${count} service selections`
                                : "No optional services"
                        );

                    }

                    button.addEventListener("click", () => {

                        perform(() => {

                            state.segmentId = segment.id;

                            renderAll();

                            $(containerId)
                                .querySelector(
                                    ".seat-segment-button.is-active"
                                )?.focus();

                        });

                    });

                    container.appendChild(button);

                });

            });

    }


    /* 05. PASSENGER SELECTORS
       ============================================== */

    function renderPassengerSelectors() {

        ["seat-passenger-list", "extras-passenger-list"]
            .forEach(containerId => {

                const container = $(containerId);

                container.replaceChildren();

                state.passengers.forEach(passenger => {

                    const button = template(
                        "seat-passenger-template"
                    );

                    const active =
                        passenger.id === state.passengerId;

                    const selection = engine.getSelection(
                        state.draft,
                        state.segmentId,
                        passenger.id
                    );

                    button.classList.toggle(
                        "is-active",
                        active
                    );

                    button.setAttribute(
                        "aria-pressed",
                        String(active)
                    );

                    button.dataset.passengerId = passenger.id;

                    field(button, "name", passenger.name);

                    field(
                        button,
                        "description",
                        passenger.description
                    );

                    if (containerId === "seat-passenger-list") {

                        field(
                            button,
                            "assignment",
                            selection.seat
                                ? selection.seat.number
                                : "Not assigned"
                        );

                        button.classList.toggle(
                            "is-assigned",
                            Boolean(selection.seat)
                        );

                    } else {

                        const count = [
                            selection.extraBaggageKg > 0,
                            selection.meal !== "standard",
                            selection.wifi !== "none"
                        ].filter(Boolean).length;

                        field(
                            button,
                            "assignment",
                            count
                                ? `${count} selected`
                                : "No extras"
                        );

                    }

                    button.addEventListener("click", () => {

                        perform(() => {

                            state.passengerId = passenger.id;

                            renderAll();

                            $(containerId)
                                .querySelector(
                                    ".seat-passenger-button.is-active"
                                )?.focus();

                        });

                    });

                    container.appendChild(button);

                });

            });

    }


    /* 06. AIRCRAFT INFORMATION
       ============================================== */

    function renderAircraft(map) {

        const segment = map.segment;

        setText(
            "seat-map-title",
            `Choose your seat · ${segment.flightNumber}`
        );

        setText(
            "seat-map-subtitle",
            `${segment.originCity} to ${
                segment.destinationCity
            } · ${formatDate(segment.departureDate)}`
        );

        setText(
            "seat-aircraft-name",
            segment.aircraftName
        );

        setText(
            "seat-aircraft-cabin",
            `${segment.cabinName} · ${
                map.totalSeats
            } seats in this cabin`
        );

        const image = $("seat-aircraft-image");

        const source = engine.getAircraftImage(
            segment.aircraftId
        );

        if (source) {

            image.src = source;

            image.alt =
                `Illustrative ${segment.aircraftName} aircraft`;

            image.hidden = false;

        } else {

            image.hidden = true;

        }

        setText(
            "seat-fare-name",
            `${segment.cabinName} ${segment.packageName}`
        );

        setText(
            "seat-fare-description",
            engine.getFareDescription(segment)
        );

        setText(
            "standard-seat-price",
            fee(map.prices.standard)
        );

        setText(
            "preferred-seat-price",
            fee(map.prices.preferred)
        );

        setText(
            "seat-cabin-label",
            segment.cabinName
        );

    }


    /* 07. SEAT GROUPS AND AISLES
       ============================================== */

    function createAisle() {

        const aisle = document.createElement("span");

        aisle.className = "seat-aisle aircraft-seat-aisle";

        aisle.setAttribute("aria-hidden", "true");

        return aisle;

    }

    function createSeatGroup() {

        const group = document.createElement("div");

        group.className = "seat-group aircraft-seat-group";

        return group;

    }

    function createColumn(letter) {

        const column = document.createElement("span");

        column.className =
            "seat-column-label aircraft-column-label";

        column.textContent = letter;

        return column;

    }

    function renderColumnLabels(layout) {

        const container = $("seat-column-labels");

        container.replaceChildren();

        const start = document.createElement("span");

        start.className = "aircraft-row-number";

        container.appendChild(start);

        const groups = document.createElement("div");

        groups.className = "aircraft-row-seats";

        layout.seatGroups.forEach((letters, index) => {

            if (index > 0) {
                groups.appendChild(createAisle());
            }

            const group = createSeatGroup();

            letters.forEach(letter => {
                group.appendChild(createColumn(letter));
            });

            groups.appendChild(group);

        });

        container.appendChild(groups);

        const end = document.createElement("span");

        end.className = "aircraft-row-number";

        container.appendChild(end);

    }


    /* 08. INDIVIDUAL SEAT BUTTONS
       ============================================== */

    function createSeatButton(seat) {

        if (!seat) {

            const placeholder =
                document.createElement("span");

            placeholder.className =
                "aircraft-seat-placeholder seat-placeholder";

            placeholder.setAttribute(
                "aria-hidden",
                "true"
            );

            return placeholder;

        }

        const button = template(
            "aircraft-seat-template"
        );

        button.classList.add(`is-${seat.state}`);

        button.dataset.seatNumber = seat.number;

        button.disabled = seat.disabled;

        button.setAttribute(
            "aria-pressed",
            String(seat.state === "selected")
        );

        field(button, "seat-number", seat.number);

        let description = [
            `Seat ${seat.number}`,
            seat.position,
            seat.preferred ? "Preferred seat" : "Standard seat"
        ];

        if (seat.state === "occupied") {

            description.push("Unavailable");

        } else if (seat.state === "assigned") {

            description.push(
                `Assigned to ${seat.assignedPassenger}`
            );

        } else if (seat.state === "selected") {

            description.push(
                "Selected",
                fee(currentSelection().seat.price)
            );

        } else {

            description.push(fee(seat.price));

        }

        button.title = description.join(" · ");

        button.setAttribute(
            "aria-label",
            description.join(", ")
        );

        button.addEventListener("click", () => {

            perform(() => {

                engine.selectSeat(
                    state.draft,
                    state.segmentId,
                    state.passengerId,
                    seat.number
                );

                saveAndRender();

                announce(
                    `Seat ${seat.number} selected for ${
                        currentPassenger().name
                    }.`
                );

                $("seat-map-rows")
                    .querySelector(
                        `[data-seat-number="${seat.number}"]`
                    )?.focus({ preventScroll: true });

            });

        });

        return button;

    }


    /* 09. INTERACTIVE SEAT MAP
       ============================================== */

    function renderSeatMap() {

        const map = engine.getSeatMap(
            state.draft,
            state.segmentId,
            state.passengerId
        );

        renderAircraft(map);

        const aircraftMap = $("aircraft-seat-map");

        aircraftMap.dataset.cabin = map.segment.cabin;

        aircraftMap.dataset.aircraft =
            map.segment.aircraftId;

        aircraftMap.style.setProperty(
            "--seat-columns",
            map.layout.allLetters.length
        );

        renderColumnLabels(map.layout);

        const container = $("seat-map-rows");

        container.replaceChildren();

        const fragment = document.createDocumentFragment();

        map.rows.forEach(row => {

            const element = template(
                "aircraft-row-template"
            );

            field(
                element,
                "row-number",
                row.number
            );

            field(
                element,
                "row-number-end",
                row.number
            );

            const seats = element.querySelector(
                '[data-field="seats"]'
            );

            row.groups.forEach((items, index) => {

                if (index > 0) {
                    seats.appendChild(createAisle());
                }

                const group = createSeatGroup();

                items.forEach(seat => {

                    group.appendChild(
                        createSeatButton(seat)
                    );

                });

                seats.appendChild(group);

            });

            fragment.appendChild(element);

        });

        container.appendChild(fragment);

    }


    /* 10. SELECTED SEAT INFORMATION
       ============================================== */

    function renderSelectedSeat() {

        const passenger = currentPassenger();

        const selection = currentSelection();

        const seat = selection.seat;

        setText(
            "selected-passenger-name",
            passenger.name
        );

        setText(
            "selected-seat-number",
            seat?.number || "—"
        );

        setText(
            "selected-seat-price",
            money(seat?.price || 0)
        );

        if (seat) {

            setText(
                "selected-seat-description",
                [
                    seat.position,
                    seat.preferred
                        ? "Preferred seat"
                        : "Standard seat",
                    seat.assignmentType === "automatic"
                        ? "Automatically assigned"
                        : "Manually selected"
                ].join(" · ")
            );

        } else {

            setText(
                "selected-seat-description",
                "No seat selected"
            );

        }

        $("remove-seat").disabled = !seat;

        $("auto-assign-seat").disabled =
            Boolean(seat);

        $("auto-assign-all").disabled =
            engine.getSeatCompletion(
                state.draft
            ).complete;

    }


    /* 11. EXTRA BAGGAGE OPTIONS
       ============================================== */

    function renderBaggage() {

        const segment = currentSegment();

        const selection = currentSelection();

        const included = engine.getIncludedBaggage(
            segment
        );

        const options = engine.getBaggageOptions(
            segment
        );

        setText(
            "included-baggage",
            `${included.checkedKg} kg checked baggage · ${
                included.cabinKg
            } kg cabin baggage`
        );

        const container = $("baggage-options");

        container.replaceChildren();

        options.forEach(option => {

            const element = template(
                "baggage-option-template"
            );

            const input = element.querySelector("input");

            input.value = option.kg;

            input.checked =
                Number(selection.extraBaggageKg) === option.kg;

            element.classList.toggle(
                "is-selected",
                input.checked
            );

            field(element, "label", option.label);

            field(
                element,
                "description",
                option.description
            );

            field(
                element,
                "price",
                option.price === 0
                    ? "No additional fee"
                    : money(option.price)
            );

            input.addEventListener("change", () => {

                if (!input.checked) return;

                perform(() => {

                    engine.setExtraBaggage(
                        state.draft,
                        state.segmentId,
                        state.passengerId,
                        option.kg
                    );

                    saveAndRender();

                    $("baggage-options")
                        .querySelector(
                            `input[value="${option.kg}"]`
                        )?.focus({ preventScroll: true });

                });

            });

            container.appendChild(element);

        });

        const selected = options.find(option =>
            option.kg === Number(selection.extraBaggageKg)
        );

        setText(
            "total-baggage",
            `${selected.totalKg} kg`
        );

        setText(
            "baggage-price",
            money(selected.price)
        );

    }


    /* 12. MEAL PREFERENCES
       ============================================== */

    function renderMeals() {

        const selection = currentSelection();

        const options = engine.getMealOptions();

        const select = $("meal-preference");

        select.replaceChildren();

        options.forEach(meal => {

            const option =
                document.createElement("option");

            option.value = meal.id;

            option.textContent = meal.name;

            select.appendChild(option);

        });

        select.value = selection.meal;

        const meal = options.find(
            item => item.id === selection.meal
        );

        setText(
            "meal-description",
            meal?.description || ""
        );

        setText(
            "meal-price",
            money(meal?.price || 0)
        );

    }


    /* 13. WI-FI PACKAGES
       ============================================== */

    function renderWifi() {

        const selection = currentSelection();

        const options = engine.getWifiOptions();

        const container = $("wifi-options");

        container.replaceChildren();

        options.forEach(option => {

            const element = template(
                "wifi-option-template"
            );

            const input = element.querySelector("input");

            input.value = option.id;

            input.checked =
                selection.wifi === option.id;

            element.classList.toggle(
                "is-selected",
                input.checked
            );

            field(element, "name", option.name);

            field(
                element,
                "description",
                option.description
            );

            field(
                element,
                "price",
                option.price === 0
                    ? "Free"
                    : money(option.price)
            );

            input.addEventListener("change", () => {

                if (!input.checked) return;

                perform(() => {

                    engine.setWifiPackage(
                        state.draft,
                        state.segmentId,
                        state.passengerId,
                        option.id
                    );

                    saveAndRender();

                    $("wifi-options")
                        .querySelector(
                            `input[value="${option.id}"]`
                        )?.focus({ preventScroll: true });

                });

            });

            container.appendChild(element);

        });

        const selected = options.find(
            option => option.id === selection.wifi
        );

        setText(
            "wifi-price",
            money(selected?.price || 0)
        );

    }


    /* 14. SIDEBAR FLIGHT SUMMARY
       ============================================== */

    function renderSidebarFlight(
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
            "seat-sidebar-flight-template"
        );

        field(element, "direction", direction);

        field(element, "origin", itinerary.origin);

        field(
            element,
            "destination",
            itinerary.destination
        );

        field(
            element,
            "date",
            formatDate(itinerary.departureDate)
        );

        field(
            element,
            "cabin-fare",
            `${fare.cabinName} · ${fare.packageName}`
        );

        field(
            element,
            "flight-numbers",
            itinerary.segments
                .map(segment => segment.flightNumber)
                .join(" · ")
        );

        container.appendChild(element);

    }

    function renderSidebarJourney() {

        renderSidebarFlight(
            "sidebar-outbound",
            state.draft.outbound,
            "Outbound flight"
        );

        renderSidebarFlight(
            "sidebar-inbound",
            state.draft.inbound,
            "Return flight"
        );

        setText(
            "sidebar-passenger-count",
            `${state.passengers.length} passenger${
                state.passengers.length === 1 ? "" : "s"
            } · ${state.segments.length} flight segment${
                state.segments.length === 1 ? "" : "s"
            }`
        );

    }


    /* 15. SEAT ASSIGNMENT SUMMARY
       ============================================== */

    function renderSeatSummary() {

        const completion =
            engine.getSeatCompletion(state.draft);

        setText(
            "seat-completion-count",
            `${completion.assigned} / ${completion.total}`
        );

        const progress = $("seat-completion-progress");

        progress.max = completion.total || 1;

        progress.value = completion.assigned;

        progress.textContent =
            `${completion.percentage}%`;

        setText(
            "seats-tab-status",
            completion.complete
                ? "Complete"
                : `${completion.assigned}/${completion.total}`
        );

        const container = $("seat-assignment-summary");

        container.replaceChildren();

        const summary = engine.getSeatAssignmentSummary(
            state.draft
        );

        summary.forEach(item => {

            const element = template(
                "seat-assignment-template"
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
                "seat",
                item.seatNumber || "Not assigned"
            );

            field(
                element,
                "price",
                !item.seatNumber
                    ? "Pending"
                    : item.assignmentType === "automatic"
                        ? "Automatic · Free"
                        : fee(item.price)
            );

            element.classList.toggle(
                "is-assigned",
                Boolean(item.seatNumber)
            );

            container.appendChild(element);

        });

    }


    /* 16. ADDITIONAL SERVICES SUMMARY
       ============================================== */

    function renderExtrasSummary() {

        const container = $("extras-selection-summary");

        container.replaceChildren();

        const summary = engine.getExtrasSummary(
            state.draft
        );

        if (!summary.length) {

            const message = document.createElement("p");

            message.textContent =
                "No additional services selected.";

            container.appendChild(message);

            return;

        }

        summary.forEach(item => {

            const element = template(
                "extras-summary-template"
            );

            field(element, "service", item.name);

            field(
                element,
                "details",
                `${item.passengerName} · ${
                    item.flightNumber
                } · ${item.route}`
            );

            field(
                element,
                "price",
                fee(item.price)
            );

            container.appendChild(element);

        });

    }


    /* 17. PRICE BREAKDOWN
       ============================================== */

    function renderPricing() {

        const pricing = engine.calculateBookingTotal(
            state.draft
        );

        setText(
            "base-flight-total",
            money(pricing.baseFare)
        );

        setText(
            "seat-fees-total",
            money(pricing.seatFees)
        );

        setText(
            "baggage-fees-total",
            money(pricing.baggageFees)
        );

        setText(
            "meal-fees-total",
            money(pricing.mealFees)
        );

        setText(
            "wifi-fees-total",
            money(pricing.wifiFees)
        );

        setText(
            "final-booking-total",
            money(pricing.total)
        );

        setText(
            "sticky-booking-total",
            money(pricing.total)
        );

    }


    /* 18. STICKY BOOKING BAR
       ============================================== */

    function renderBookingBar() {

        const completion = engine.getSeatCompletion(
            state.draft
        );

        if (state.activePanel === "seats") {

            setText(
                "seat-booking-status",
                completion.complete
                    ? "Seat selection complete"
                    : "Personalise your journey"
            );

            setText(
                "seat-booking-description",
                `${completion.assigned} of ${
                    completion.total
                } seats assigned`
            );

            setText(
                "continue-booking-label",
                "Continue to extras"
            );

        } else {

            setText(
                "seat-booking-status",
                "Additional travel services"
            );

            setText(
                "seat-booking-description",
                completion.complete
                    ? "Your booking is ready for review"
                    : "Remaining seats can be assigned automatically"
            );

            setText(
                "continue-booking-label",
                "Review booking"
            );

        }

    }


    /* 19. RENDER COMPLETE INTERFACE
       ============================================== */

    function renderAll() {

        renderSegmentSelectors();

        renderPassengerSelectors();

        renderSeatMap();

        renderSelectedSeat();

        renderBaggage();

        renderMeals();

        renderWifi();

        renderSeatSummary();

        renderExtrasSummary();

        renderPricing();

        renderBookingBar();

    }

    function saveAndRender() {

        engine.saveProgress(state.draft);

        renderAll();

    }


    /* 20. SECTION TAB NAVIGATION
       ============================================== */

    function switchPanel(panel, scroll = true) {

        state.activePanel = panel;

        const seatsActive = panel === "seats";

        $("seats-panel").hidden = !seatsActive;

        $("extras-panel").hidden = seatsActive;

        $("seats-tab").classList.toggle(
            "is-active",
            seatsActive
        );

        $("extras-tab").classList.toggle(
            "is-active",
            !seatsActive
        );

        $("seats-tab").setAttribute(
            "aria-selected",
            String(seatsActive)
        );

        $("extras-tab").setAttribute(
            "aria-selected",
            String(!seatsActive)
        );

        $("seats-tab").tabIndex =
            seatsActive ? 0 : -1;

        $("extras-tab").tabIndex =
            seatsActive ? -1 : 0;

        renderBookingBar();

        if (scroll) {

            const activeTab = seatsActive
                ? $("seats-tab")
                : $("extras-tab");

            activeTab.focus({
                preventScroll: true
            });

            const tabs = document.querySelector(
                ".seat-section-tabs"
            );

            const header = $("site-header");

            const offset =
                (header?.getBoundingClientRect().height || 0)
                + 24;

            const top =
                tabs.getBoundingClientRect().top +
                window.scrollY -
                offset;

            const reducedMotion = window.matchMedia(
                "(prefers-reduced-motion: reduce)"
            ).matches;

            window.scrollTo({
                top: Math.max(0, top),
                behavior: reducedMotion
                    ? "auto"
                    : "smooth"
            });

        }

    }


    /* 21. AUTOMATIC ASSIGNMENT DIALOG
       ============================================== */

    function requestAutomaticAssignment(action) {

        const completion = engine.getSeatCompletion(
            state.draft
        );

        if (completion.complete) {

            action();

            return;

        }

        state.pendingAction = action;

        setText(
            "auto-assignment-message",
            `${completion.remaining} remaining seat${
                completion.remaining === 1 ? "" : "s"
            } will be assigned automatically at no additional charge.`
        );

        const dialog = $("auto-assignment-dialog");

        if (typeof dialog.showModal === "function") {

            dialog.showModal();

        } else {

            if (window.confirm(
                $("auto-assignment-message").textContent
            )) {

                confirmAutomaticAssignment();

            } else {

                state.pendingAction = null;

            }

        }

    }

    function confirmAutomaticAssignment() {

        const action = state.pendingAction;

        state.pendingAction = null;

        const dialog = $("auto-assignment-dialog");

        if (dialog.open) {
            dialog.close();
        }

        if (!action) return;

        perform(() => {

            const assigned = engine.autoAssignAll(
                state.draft
            );

            saveAndRender();

            announce(
                `${assigned.length} remaining seats assigned automatically.`
            );

            action();

        });

    }


    /* 22. CONTINUE TO ADDITIONAL SERVICES
       ============================================== */

    function continueToExtras() {

        perform(() => {

            requestAutomaticAssignment(() => {

                switchPanel("extras");

            });

        });

    }


    /* 23. COMPLETE BOOKING SELECTIONS
       ============================================== */

    function finishSelections() {

        engine.completeSelections(state.draft);

        window.location.href =
            "booking-summary.html";

    }

    function reviewBooking() {

        perform(() => {

            requestAutomaticAssignment(
                finishSelections
            );

        });

    }


    /* 24. SEAT ACTION EVENTS
       ============================================== */

    function bindSeatEvents() {

        $("remove-seat").addEventListener(
            "click",
            () => {

                perform(() => {

                    engine.removeSeat(
                        state.draft,
                        state.segmentId,
                        state.passengerId
                    );

                    saveAndRender();

                    announce("Seat selection removed.");

                });

            }
        );

        $("auto-assign-seat").addEventListener(
            "click",
            () => {

                perform(() => {

                    const seat = engine.autoAssignSeat(
                        state.draft,
                        state.segmentId,
                        state.passengerId
                    );

                    saveAndRender();

                    announce(
                        `Seat ${seat.number} automatically assigned.`
                    );

                });

            }
        );

        $("auto-assign-all").addEventListener(
            "click",
            () => {

                perform(() => {

                    requestAutomaticAssignment(
                        () => {}
                    );

                });

            }
        );

        $("continue-to-extras").addEventListener(
            "click",
            continueToExtras
        );

    }


    /* 25. ADDITIONAL SERVICE EVENTS
       ============================================== */

    function bindExtrasEvents() {

        $("meal-preference").addEventListener(
            "change",
            event => {

                perform(() => {

                    engine.setMealPreference(
                        state.draft,
                        state.segmentId,
                        state.passengerId,
                        event.target.value
                    );

                    saveAndRender();

                });

            }
        );

        $("reset-passenger-extras").addEventListener(
            "click",
            () => {

                perform(() => {

                    engine.resetExtras(
                        state.draft,
                        state.segmentId,
                        state.passengerId
                    );

                    saveAndRender();

                    announce(
                        "Additional services reset for the selected passenger and flight."
                    );

                });

            }
        );

        $("back-to-seats").addEventListener(
            "click",
            () => switchPanel("seats")
        );

        $("review-extras").addEventListener(
            "click",
            reviewBooking
        );

    }


    /* 26. TAB AND KEYBOARD EVENTS
       ============================================== */

    function bindTabEvents() {

        $("seats-tab").addEventListener(
            "click",
            () => switchPanel("seats", false)
        );

        $("extras-tab").addEventListener(
            "click",
            () => switchPanel("extras", false)
        );

        const tabs = [
            $("seats-tab"),
            $("extras-tab")
        ];

        tabs.forEach((tab, index) => {

            tab.addEventListener("keydown", event => {

                let target = null;

                switch (event.key) {

                    case "ArrowLeft":
                    case "ArrowRight":

                        target = index === 0 ? 1 : 0;

                        break;

                    case "Home":

                        target = 0;

                        break;

                    case "End":

                        target = 1;

                        break;

                    default:

                        return;

                }

                event.preventDefault();

                switchPanel(
                    target === 0 ? "seats" : "extras",
                    false
                );

                tabs[target].focus();

            });

        });

    }


    /* 27. DIALOG EVENTS
       ============================================== */

    function bindDialogEvents() {

        const dialog = $("auto-assignment-dialog");

        $("cancel-auto-assignment").addEventListener(
            "click",
            () => {

                state.pendingAction = null;

                dialog.close();

            }
        );

        $("confirm-auto-assignment").addEventListener(
            "click",
            confirmAutomaticAssignment
        );

        dialog.addEventListener("cancel", () => {

            state.pendingAction = null;

        });

        dialog.addEventListener("close", () => {

            state.pendingAction = null;

        });

    }


    /* 28. BOOKING NAVIGATION EVENTS
       ============================================== */

    function bindNavigationEvents() {

        $("continue-booking").addEventListener(
            "click",
            () => {

                if (state.activePanel === "seats") {

                    continueToExtras();

                } else {

                    reviewBooking();

                }

            }
        );

        $("skip-to-review").addEventListener(
            "click",
            reviewBooking
        );

    }


    /* 29. INITIALISE PAGE
       ============================================== */

    async function initialisePage() {

        if (!engine) {

            throw new Error(
                "The seat selection engine could not be loaded."
            );

        }

        const booking = await engine.prepareBooking();

        state.draft = booking.draft;

        state.passengers = booking.passengers;

        state.segments = booking.segments;

        if (
            !state.passengers.length ||
            !state.segments.length
        ) {

            throw new Error(
                "Your booking does not contain valid passengers or flights."
            );

        }

        state.segmentId = state.segments[0].id;

        state.passengerId = state.passengers[0].id;

        renderJourney();

        renderSidebarJourney();

        bindSeatEvents();

        bindExtrasEvents();

        bindTabEvents();

        bindDialogEvents();

        bindNavigationEvents();

        renderAll();

        switchPanel("seats", false);

        $("seat-loading").hidden = true;

        $("seat-error").hidden = true;

        $("seat-interface").hidden = false;

        $("seat-booking-bar").hidden = false;

    }


    /* 30. START APPLICATION
       ============================================== */

    try {

        await initialisePage();

    } catch (error) {

        showFatalError(error);

    }

});


/* ==================================================
   END OF SEAT SELECTION JAVASCRIPT
   ================================================== */
