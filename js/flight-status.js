
/* ==================================================
   VELORA AIRWAYS
   Flight Status Controller
   ================================================== */

"use strict";

document.addEventListener("DOMContentLoaded", async function () {

    const engine = window.VeloraFlightEngine;

    const $ = (id) => document.getElementById(id);

    const HOUR = 60 * 60 * 1000;
    const MINUTE = 60 * 1000;

    const state = {

        airports: [],
        schedules: [],
        method: "number",
        search: null,
        results: [],
        busy: false,
        ready: false,
        expanded: new Set()

    };


    /* 01. DOM REFERENCES
       ============================================== */

    const elements = {

        numberTab: $("status-number-tab"),
        routeTab: $("status-route-tab"),

        numberPanel: $("status-number-panel"),
        routePanel: $("status-route-panel"),

        numberForm: $("status-number-form"),
        routeForm: $("status-route-form"),

        flightNumber: $("status-flight-number"),
        numberDate: $("status-number-date"),

        origin: $("status-origin"),
        destination: $("status-destination"),
        routeDate: $("status-route-date"),

        originSuggestions: $("status-origin-suggestions"),
        destinationSuggestions: $("status-destination-suggestions"),

        swap: $("status-swap-airports"),

        numberSubmit: $("status-number-submit"),
        routeSubmit: $("status-route-submit"),

        searchError: $("status-search-error"),
        searchErrorMessage: $("status-search-error-message"),

        loading: $("status-loading"),

        resultsSection: $("status-results-section"),
        resultsTitle: $("status-results-title"),
        resultsDescription: $("status-results-description"),

        lastUpdated: $("status-last-updated"),
        refresh: $("status-refresh"),

        previousDate: $("status-previous-date"),
        nextDate: $("status-next-date"),
        resultsDate: $("status-results-date"),

        toolbar: $("status-results-toolbar"),
        resultCount: $("status-result-count"),

        filter: $("status-filter"),
        sort: $("status-sort"),

        flightList: $("status-flight-list"),

        noResults: $("status-no-results"),
        noResultsMessage: $("status-no-results-message"),

        filterEmpty: $("status-filter-empty"),
        clearFilter: $("status-clear-filter"),
        modifySearch: $("status-modify-search"),

        template: $("status-flight-template"),
        announcement: $("status-announcement")

    };


    /* 02. STATUS CONFIGURATION
       ============================================== */

    const statusConfiguration = {

        scheduled: {

            label: "Scheduled",

            progressLabel: "Awaiting departure",

            message:
                "This flight is scheduled to operate. Online check-in opens 48 hours before departure."

        },

        "check-in-open": {

            label: "Check-in open",

            progressLabel: "Awaiting departure",

            message:
                "The simulated online check-in window is open. Passengers with a demonstration booking may check in online."

        },

        "check-in-closed": {

            label: "Check-in closed",

            progressLabel: "Preparing for departure",

            message:
                "The online check-in window has closed. Scheduled boarding time is approaching."

        },

        boarding: {

            label: "Boarding",

            progressLabel: "Scheduled boarding",

            message:
                "The flight is within its simulated boarding window. This does not represent an actual airport boarding announcement."

        },

        "in-flight": {

            label: "In flight",

            progressLabel: "Simulated flight progress",

            message:
                "The flight is within its scheduled journey duration. Progress is calculated from elapsed time, not live aircraft tracking."

        },

        arrived: {

            label: "Arrived",

            progressLabel: "Scheduled journey completed",

            message:
                "The scheduled arrival time has passed. The simulated flight journey is complete."

        }

    };


    /* 03. AIRCRAFT CONFIGURATION
       ============================================== */

    const aircraftImages = {

        "b737-max8":
            "assets/images/aircraft/b737-max8.webp",

        "a321neo":
            "assets/images/aircraft/a321neo.webp",

        "a330-900neo":
            "assets/images/aircraft/a330-900neo.webp",

        "b787-9":
            "assets/images/aircraft/b787-9.webp",

        "b777-300er":
            "assets/images/aircraft/b777-300er.webp",

        "a350-1000":
            "assets/images/aircraft/a350-1000.webp"

    };


    const cabinNames = {

        economy: "Economy",

        "premium-economy": "Premium Economy",

        business: "Business",

        first: "First Class"

    };


    /* 04. GENERAL UTILITIES
       ============================================== */

    function announce(message) {

        elements.announcement.textContent = message;

    }


    function normalise(value) {

        return String(value || "")
            .trim()
            .toLowerCase();

    }


    function normaliseFlightNumber(value) {

        let flight = String(value || "")
            .trim()
            .toUpperCase()
            .replace(/\s+/g, "");

        if (/^\d{1,4}$/.test(flight)) {

            flight = "VL" + flight;

        }

        return flight;

    }


    function timestamp(value) {

        if (typeof value === "number") {

            return value;

        }

        return Date.parse(value);

    }


    function setField(card, field, value) {

        const target = card.querySelector(
            `[data-field="${field}"]`
        );

        if (target) {

            target.textContent =
                value === undefined ||
                value === null ||
                value === ""
                    ? "—"
                    : String(value);

        }

    }


    function formatDate(date) {

        if (!date) {

            return "—";

        }

        const value = new Date(
            date + "T12:00:00Z"
        );

        if (Number.isNaN(value.getTime())) {

            return "—";

        }

        return new Intl.DateTimeFormat("en-MY", {

            weekday: "short",
            day: "numeric",
            month: "short",
            year: "numeric",
            timeZone: "UTC"

        }).format(value);

    }


    function formatTimestamp(value, timezone) {

        const date = new Date(timestamp(value));

        if (Number.isNaN(date.getTime())) {

            return "—";

        }

        return new Intl.DateTimeFormat("en-MY", {

            day: "numeric",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            hourCycle: "h23",
            timeZone: timezone || "Asia/Kuala_Lumpur",
            timeZoneName: "short"

        }).format(date);

    }


    function formatTime(value, timezone) {

        const date = new Date(timestamp(value));

        if (Number.isNaN(date.getTime())) {

            return "—";

        }

        return new Intl.DateTimeFormat("en-GB", {

            hour: "2-digit",
            minute: "2-digit",
            hourCycle: "h23",
            timeZone: timezone || "Asia/Kuala_Lumpur"

        }).format(date);

    }


    function today(timezone = "Asia/Kuala_Lumpur") {

        return engine.localDate(
            Date.now(),
            timezone
        );

    }


    function addDays(date, amount) {

        return engine.addDays(date, amount);

    }


    function isValidDate(value) {

        if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {

            return false;

        }

        const parsed = new Date(
            value + "T00:00:00Z"
        );

        return !Number.isNaN(parsed.getTime()) &&
            parsed.toISOString().slice(0, 10) === value;

    }


    function getAirport(code) {

        return state.airports.find(
            airport => airport.code === code
        ) || null;

    }


    function airportLabel(airport) {

        return `${airport.city} (${airport.code})`;

    }


    function resolveAirport(value) {

        const query = normalise(value);

        if (!query) {

            return null;

        }

        return state.airports.find(airport =>

            normalise(airport.code) === query ||

            normalise(airport.city) === query ||

            normalise(airport.name) === query ||

            normalise(airportLabel(airport)) === query

        ) || null;

    }


    function getSearchTimezone(search) {

        if (!search) {

            return "Asia/Kuala_Lumpur";

        }

        if (search.method === "route") {

            return getAirport(search.origin)?.timezone ||
                "Asia/Kuala_Lumpur";

        }

        const schedule = state.schedules.find(

            item => item.flightNumber === search.flight

        );

        return getAirport(schedule?.origin)?.timezone ||
            "Asia/Kuala_Lumpur";

    }


    function getCurrentInputTimezone() {

        if (state.method === "route") {

            const airport = resolveAirport(
                elements.origin.value
            );

            return airport?.timezone ||
                "Asia/Kuala_Lumpur";

        }

        return getSearchTimezone({

            method: "number",

            flight: normaliseFlightNumber(
                elements.flightNumber.value
            )

        });

    }


    function getDateLimits(timezone) {

        const current = today(timezone);

        return {

            min: addDays(current, -7),

            max: addDays(current, 365)

        };

    }


    /* 05. ERROR HANDLING
       ============================================== */

    function showSearchError(message) {

        elements.searchErrorMessage.textContent =
            message;

        elements.searchError.hidden = false;

        announce(message);

    }


    function clearSearchError() {

        elements.searchError.hidden = true;

        elements.searchErrorMessage.textContent = "";

    }


    function showFieldError(input, errorId, message) {

        const error = $(errorId);

        input.setAttribute("aria-invalid", "true");

        input.classList.add("is-invalid");

        if (error) {

            error.textContent = message;
            error.hidden = false;

        }

    }


    function clearFieldError(input, errorId) {

        const error = $(errorId);

        input.removeAttribute("aria-invalid");

        input.classList.remove("is-invalid");

        if (error) {

            error.textContent = "";
            error.hidden = true;

        }

    }


    function clearAllErrors() {

        clearSearchError();

        clearFieldError(
            elements.flightNumber,
            "status-flight-error"
        );

        clearFieldError(
            elements.numberDate,
            "status-number-date-error"
        );

        clearFieldError(
            elements.origin,
            "status-origin-error"
        );

        clearFieldError(
            elements.destination,
            "status-destination-error"
        );

        clearFieldError(
            elements.routeDate,
            "status-route-date-error"
        );

    }


    /* 06. SEARCH METHOD TABS
       ============================================== */

    function activateTab(method, focus = false) {

        state.method = method;

        const numberActive = method === "number";

        elements.numberTab.classList.toggle(
            "is-active",
            numberActive
        );

        elements.routeTab.classList.toggle(
            "is-active",
            !numberActive
        );

        elements.numberTab.setAttribute(
            "aria-selected",
            String(numberActive)
        );

        elements.routeTab.setAttribute(
            "aria-selected",
            String(!numberActive)
        );

        elements.numberTab.tabIndex =
            numberActive ? 0 : -1;

        elements.routeTab.tabIndex =
            numberActive ? -1 : 0;

        elements.numberPanel.hidden = !numberActive;

        elements.routePanel.hidden = numberActive;

        clearAllErrors();

        closeSuggestions();

        updateDateLimits();

        updateDateShortcuts();

        if (focus) {

            (
                numberActive
                    ? elements.numberTab
                    : elements.routeTab
            ).focus();

        }

    }


    elements.numberTab.addEventListener(
        "click",
        () => activateTab("number")
    );


    elements.routeTab.addEventListener(
        "click",
        () => activateTab("route")
    );


    [elements.numberTab, elements.routeTab].forEach(tab => {

        tab.addEventListener("keydown", event => {

            if (
                event.key === "ArrowLeft" ||
                event.key === "ArrowRight"
            ) {

                event.preventDefault();

                activateTab(

                    state.method === "number"
                        ? "route"
                        : "number",

                    true

                );

            }

            if (event.key === "Home") {

                event.preventDefault();

                activateTab("number", true);

            }

            if (event.key === "End") {

                event.preventDefault();

                activateTab("route", true);

            }

        });

    });


    /* 07. DATE CONTROLS
       ============================================== */

    function updateDateLimits() {

        if (!engine) {

            return;

        }

        const limits = getDateLimits(
            getCurrentInputTimezone()
        );

        [elements.numberDate, elements.routeDate]
            .forEach(input => {

                input.min = limits.min;
                input.max = limits.max;

            });

    }


    function updateDateShortcuts() {

        if (!engine) {

            return;

        }

        const activeDate =

            state.method === "number"
                ? elements.numberDate.value
                : elements.routeDate.value;

        const current = today(
            getCurrentInputTimezone()
        );

        document.querySelectorAll(
            ".status-date-button"
        ).forEach(button => {

            const offset = Number(
                button.dataset.dateOffset
            );

            const date = addDays(current, offset);

            const active = date === activeDate;

            button.classList.toggle(
                "is-active",
                active
            );

            button.setAttribute(
                "aria-pressed",
                String(active)
            );

        });

    }


    function initialiseDates() {

        const current = today();

        elements.numberDate.value = current;

        elements.routeDate.value = current;

        updateDateLimits();

        updateDateShortcuts();

    }


    document.querySelectorAll(
        ".status-date-button"
    ).forEach(button => {

        button.addEventListener("click", () => {

            if (!state.ready) {

                return;

            }

            const offset = Number(
                button.dataset.dateOffset
            );

            const date = addDays(

                today(getCurrentInputTimezone()),

                offset

            );

            if (state.method === "number") {

                elements.numberDate.value = date;

                clearFieldError(
                    elements.numberDate,
                    "status-number-date-error"
                );

            } else {

                elements.routeDate.value = date;

                clearFieldError(
                    elements.routeDate,
                    "status-route-date-error"
                );

            }

            updateDateShortcuts();

        });

    });


    elements.numberDate.addEventListener(
        "change",
        () => {

            clearFieldError(
                elements.numberDate,
                "status-number-date-error"
            );

            updateDateShortcuts();

        }
    );


    elements.routeDate.addEventListener(
        "change",
        () => {

            clearFieldError(
                elements.routeDate,
                "status-route-date-error"
            );

            updateDateShortcuts();

        }
    );


    /* 08. AIRPORT AUTOCOMPLETE
       ============================================== */

    const autocomplete = {

        origin: {

            input: elements.origin,

            list: elements.originSuggestions,

            matches: [],

            activeIndex: -1,

            errorId: "status-origin-error"

        },

        destination: {

            input: elements.destination,

            list: elements.destinationSuggestions,

            matches: [],

            activeIndex: -1,

            errorId: "status-destination-error"

        }

    };


    function closeSuggestion(field) {

        const control = autocomplete[field];

        control.list.hidden = true;

        control.activeIndex = -1;

        control.input.setAttribute(
            "aria-expanded",
            "false"
        );

        control.input.removeAttribute(
            "aria-activedescendant"
        );

    }


    function closeSuggestions() {

        closeSuggestion("origin");

        closeSuggestion("destination");

    }


    function searchAirports(query, field) {

        const term = normalise(query);

        const otherInput =

            field === "origin"
                ? elements.destination
                : elements.origin;

        const otherAirport = resolveAirport(
            otherInput.value
        );

        const available = state.airports.filter(

            airport =>
                airport.code !== otherAirport?.code

        );

        if (!term) {

            return available

                .slice()

                .sort((a, b) => {

                    if (a.hub !== b.hub) {

                        return a.hub ? -1 : 1;

                    }

                    if (a.featured !== b.featured) {

                        return a.featured ? -1 : 1;

                    }

                    return a.city.localeCompare(b.city);

                })

                .slice(0, 8);

        }

        return available

            .map(airport => {

                const code = normalise(airport.code);

                const city = normalise(airport.city);

                const name = normalise(airport.name);

                const country = normalise(
                    airport.country
                );

                let score = 0;

                if (code === term) {

                    score = 100;

                } else if (city === term) {

                    score = 95;

                } else if (code.startsWith(term)) {

                    score = 90;

                } else if (city.startsWith(term)) {

                    score = 80;

                } else if (city.includes(term)) {

                    score = 70;

                } else if (name.includes(term)) {

                    score = 60;

                } else if (country.includes(term)) {

                    score = 50;

                } else if (

                    normalise(
                        airportLabel(airport)
                    ).includes(term)

                ) {

                    score = 40;

                }

                return { airport, score };

            })

            .filter(item => item.score > 0)

            .sort((a, b) =>

                b.score - a.score ||

                a.airport.city.localeCompare(
                    b.airport.city
                )

            )

            .slice(0, 8)

            .map(item => item.airport);

    }


    function selectAirport(field, airport) {

        const control = autocomplete[field];

        control.input.value = airportLabel(airport);

        clearFieldError(
            control.input,
            control.errorId
        );

        closeSuggestion(field);

        updateDateLimits();

        updateDateShortcuts();

        announce(

            `${airport.city}, ${airport.code}, selected.`

        );

    }


    function updateActiveOption(field, index) {

        const control = autocomplete[field];

        const options = Array.from(

            control.list.querySelectorAll(
                '[role="option"]'
            )

        );

        if (!options.length) {

            return;

        }

        control.activeIndex =

            (index + options.length) % options.length;

        options.forEach((option, optionIndex) => {

            const active =

                optionIndex === control.activeIndex;

            option.classList.toggle(
                "is-active",
                active
            );

            option.setAttribute(
                "aria-selected",
                String(active)
            );

        });

        const activeOption = options[
            control.activeIndex
        ];

        control.input.setAttribute(

            "aria-activedescendant",

            activeOption.id

        );

        activeOption.scrollIntoView({

            block: "nearest"

        });

    }


    function renderSuggestions(field, showAll = false) {

        if (!state.ready) {

            return;

        }

        const control = autocomplete[field];

        const otherField =

            field === "origin"
                ? "destination"
                : "origin";

        closeSuggestion(otherField);

        control.matches = searchAirports(

            showAll ? "" : control.input.value,

            field

        );

        control.activeIndex = -1;

        control.input.removeAttribute(
            "aria-activedescendant"
        );

        control.list.replaceChildren();

        if (!control.matches.length) {

            const empty = document.createElement("li");

            empty.className = "status-airport-empty";

            empty.setAttribute("role", "presentation");

            empty.textContent =

                "No matching airports found.";

            control.list.appendChild(empty);

        } else {

            control.matches.forEach((airport, index) => {

                const option = document.createElement("li");

                option.id =

                    `status-${field}-option-${index}`;

                option.className = "status-airport-option";

                option.setAttribute("role", "option");

                option.setAttribute(
                    "aria-selected",
                    "false"
                );

                const code = document.createElement("span");

                code.className =

                    "status-airport-option-code";

                code.textContent = airport.code;

                const details =

                    document.createElement("span");

                details.className =

                    "status-airport-option-details";

                const city = document.createElement("strong");

                city.textContent =

                    `${airport.city}, ${airport.country}`;

                const name = document.createElement("small");

                name.textContent = airport.name;

                details.append(city, name);

                option.append(code, details);

                option.addEventListener(
                    "pointerdown",
                    event => event.preventDefault()
                );

                option.addEventListener("click", () => {

                    selectAirport(field, airport);

                    control.input.focus();

                });

                control.list.appendChild(option);

            });

        }

        control.list.hidden = false;

        control.input.setAttribute(
            "aria-expanded",
            "true"
        );

    }


    function bindAutocomplete(field) {

        const control = autocomplete[field];

        control.input.addEventListener("input", () => {

            clearFieldError(
                control.input,
                control.errorId
            );

            renderSuggestions(field);

            updateDateLimits();

            updateDateShortcuts();

        });


        control.input.addEventListener("focus", () => {

            renderSuggestions(

                field,

                Boolean(
                    resolveAirport(control.input.value)
                )

            );

        });


        control.input.addEventListener("keydown", event => {

            if (event.key === "ArrowDown") {

                event.preventDefault();

                if (control.list.hidden) {

                    renderSuggestions(field, true);

                }

                updateActiveOption(

                    field,

                    control.activeIndex + 1

                );

            } else if (event.key === "ArrowUp") {

                event.preventDefault();

                if (control.list.hidden) {

                    renderSuggestions(field, true);

                }

                updateActiveOption(

                    field,

                    control.activeIndex < 0

                        ? control.matches.length - 1

                        : control.activeIndex - 1

                );

            } else if (event.key === "Enter") {

                if (

                    !control.list.hidden &&

                    control.activeIndex >= 0

                ) {

                    event.preventDefault();

                    const airport = control.matches[
                        control.activeIndex
                    ];

                    if (airport) {

                        selectAirport(field, airport);

                    }

                }

            } else if (

                event.key === "Escape" ||

                event.key === "Tab"

            ) {

                closeSuggestion(field);

            }

        });


        control.input.addEventListener("blur", () => {

            window.setTimeout(() => {

                if (document.activeElement !== control.input) {

                    closeSuggestion(field);

                }

            }, 100);

        });

    }


    bindAutocomplete("origin");

    bindAutocomplete("destination");


    document.addEventListener("click", event => {

        if (!event.target.closest(".status-airport-field")) {

            closeSuggestions();

        }

    });


    /* 09. SWAP AIRPORTS
       ============================================== */

    elements.swap.addEventListener("click", () => {

        const originalOrigin = elements.origin.value;

        elements.origin.value =

            elements.destination.value;

        elements.destination.value = originalOrigin;

        closeSuggestions();

        clearFieldError(
            elements.origin,
            "status-origin-error"
        );

        clearFieldError(
            elements.destination,
            "status-destination-error"
        );

        updateDateLimits();

        updateDateShortcuts();

        announce("Departure and arrival airports swapped.");

    });


    /* 10. SEARCH VALIDATION
       ============================================== */

    function validateDate(input, errorId, timezone) {

        const value = input.value;

        if (!isValidDate(value)) {

            showFieldError(

                input,

                errorId,

                "Please select a valid departure date."

            );

            return false;

        }

        const limits = getDateLimits(timezone);

        if (value < limits.min || value > limits.max) {

            showFieldError(

                input,

                errorId,

                "Select a date between " +

                formatDate(limits.min) +

                " and " +

                formatDate(limits.max) +

                "."

            );

            return false;

        }

        return true;

    }


    function validateNumberSearch() {

        clearAllErrors();

        const flight = normaliseFlightNumber(
            elements.flightNumber.value
        );

        elements.flightNumber.value = flight;

        let valid = true;

        if (!/^VL\d{1,4}$/.test(flight)) {

            showFieldError(

                elements.flightNumber,

                "status-flight-error",

                "Enter a valid Velora Airways flight number, such as VL101."

            );

            valid = false;

        }

        const timezone = getSearchTimezone({

            method: "number",

            flight

        });

        if (!validateDate(

            elements.numberDate,

            "status-number-date-error",

            timezone

        )) {

            valid = false;

        }

        if (!valid) {

            elements.numberForm.querySelector(
                '[aria-invalid="true"]'
            )?.focus();

            return null;

        }

        return {

            method: "number",

            flight,

            date: elements.numberDate.value

        };

    }


    function validateRouteSearch() {

        clearAllErrors();

        const origin = resolveAirport(
            elements.origin.value
        );

        const destination = resolveAirport(
            elements.destination.value
        );

        let valid = true;

        if (!origin) {

            showFieldError(

                elements.origin,

                "status-origin-error",

                "Select a valid departure airport."

            );

            valid = false;

        }

        if (!destination) {

            showFieldError(

                elements.destination,

                "status-destination-error",

                "Select a valid arrival airport."

            );

            valid = false;

        }

        if (

            origin && destination &&

            origin.code === destination.code

        ) {

            showFieldError(

                elements.destination,

                "status-destination-error",

                "Departure and arrival airports must be different."

            );

            valid = false;

        }

        if (!validateDate(

            elements.routeDate,

            "status-route-date-error",

            origin?.timezone || "Asia/Kuala_Lumpur"

        )) {

            valid = false;

        }

        if (!valid) {

            elements.routeForm.querySelector(
                '[aria-invalid="true"]'
            )?.focus();

            return null;

        }

        elements.origin.value = airportLabel(origin);

        elements.destination.value = airportLabel(destination);

        return {

            method: "route",

            origin: origin.code,

            destination: destination.code,

            date: elements.routeDate.value

        };

    }


    elements.flightNumber.addEventListener("input", () => {

        clearFieldError(

            elements.flightNumber,

            "status-flight-error"

        );

        updateDateLimits();

        updateDateShortcuts();

    });


    /* 11. FLIGHT STATUS CALCULATION
       ============================================== */

    function calculateStatus(segment, now = Date.now()) {

        const departure = timestamp(
            segment.departureUTC
        );

        const arrival = timestamp(
            segment.arrivalUTC
        );

        if (

            !Number.isFinite(departure) ||

            !Number.isFinite(arrival) ||

            arrival <= departure

        ) {

            throw new Error(
                "Invalid scheduled flight timestamps."
            );

        }

        const checkInOpening = departure - 48 * HOUR;

        const checkInClosing = departure - HOUR;

        const boarding = departure - 40 * MINUTE;

        let status;

        if (now >= arrival) {

            status = "arrived";

        } else if (now >= departure) {

            status = "in-flight";

        } else if (now >= boarding) {

            status = "boarding";

        } else if (now >= checkInClosing) {

            status = "check-in-closed";

        } else if (now >= checkInOpening) {

            status = "check-in-open";

        } else {

            status = "scheduled";

        }

        const progress = Math.min(

            100,

            Math.max(

                0,

                Math.floor(

                    ((now - departure) /

                    (arrival - departure)) * 100

                )

            )

        );

        return {

            status,

            progress,

            departure,

            arrival,

            checkInOpening,

            checkInClosing,

            boarding,

            now,

            ...statusConfiguration[status]

        };

    }


    /* 12. FLIGHT SCHEDULE SEARCH
       ============================================== */

    async function searchByNumber(search) {

        const matchingSchedules = state.schedules.filter(

            schedule =>

                schedule.flightNumber === search.flight

        );

        if (!matchingSchedules.length) {

            return [];

        }

        const flights = await engine.findFlightByNumber(

            search.flight,

            search.date

        );

        if (!Array.isArray(flights)) {

            throw new Error(
                "The flight engine returned an invalid result."
            );

        }

        return flights.filter(segment =>

            segment.flightNumber === search.flight &&

            segment.departureDate === search.date

        );

    }


    async function searchByRoute(search) {

        const matchingSchedules = state.schedules.filter(

            schedule =>

                schedule.origin === search.origin &&

                schedule.destination === search.destination

        );

        const flightNumbers = [

            ...new Set(

                matchingSchedules.map(
                    schedule => schedule.flightNumber
                )

            )

        ];

        if (!flightNumbers.length) {

            return [];

        }

        const results = await Promise.all(

            flightNumbers.map(flightNumber =>

                engine.findFlightByNumber(

                    flightNumber,

                    search.date

                )

            )

        );

        return results.flat().filter(segment =>

            segment &&

            segment.origin === search.origin &&

            segment.destination === search.destination &&

            segment.departureDate === search.date

        );

    }


    function uniqueFlights(flights) {

        const map = new Map();

        flights.forEach(segment => {

            const key = [

                segment.flightNumber,

                segment.origin,

                segment.destination,

                segment.departureUTC

            ].join("-");

            map.set(key, segment);

        });

        return Array.from(map.values());

    }


    /* 13. LOADING STATE
       ============================================== */

    function setLoading(loading) {

        state.busy = loading;

        elements.loading.hidden = !loading;

        elements.numberSubmit.disabled =

            loading || !state.ready;

        elements.routeSubmit.disabled =

            loading || !state.ready;

        elements.refresh.disabled = loading;

        elements.previousDate.disabled = loading;

        elements.nextDate.disabled = loading;

        elements.resultsSection.setAttribute(

            "aria-busy",

            String(loading)

        );

        if (loading) {

            elements.resultsSection.hidden = true;

            announce("Retrieving flight information.");

        }

    }


    /* 14. SEARCH EXECUTION
       ============================================== */

    async function performSearch(

        search,

        options = {}

    ) {

        if (!state.ready || state.busy || !search) {

            return;

        }

        const {

            focusResults = true,

            resetFilter = true,

            preserveExpanded = false

        } = options;

        clearSearchError();

        closeSuggestions();

        if (!preserveExpanded) {

            state.expanded.clear();

        }

        if (resetFilter) {

            elements.filter.value = "all";

        }

        setLoading(true);

        try {

            const flights =

                search.method === "number"

                    ? await searchByNumber(search)

                    : await searchByRoute(search);

            state.search = { ...search };

            state.results = uniqueFlights(flights);

            updateSearchURL();

            renderResults();

            elements.resultsSection.hidden = false;

            if (focusResults) {

                elements.resultsTitle.focus({

                    preventScroll: true

                });

                elements.resultsSection.scrollIntoView({

                    behavior: window.matchMedia(

                        "(prefers-reduced-motion: reduce)"

                    ).matches

                        ? "instant"

                        : "smooth",

                    block: "start"

                });

            }

        } catch (error) {

            console.error(

                "Velora flight status search failed:",

                error

            );

            state.results = [];

            state.search = null;

            elements.resultsSection.hidden = true;

            showSearchError(

                "Flight information could not be retrieved. Please try again."

            );

        } finally {

            setLoading(false);

            updateNavigationButtons();

        }

    }


    elements.numberForm.addEventListener(

        "submit",

        event => {

            event.preventDefault();

            const search = validateNumberSearch();

            if (search) {

                performSearch(search);

            }

        }

    );


    elements.routeForm.addEventListener(

        "submit",

        event => {

            event.preventDefault();

            const search = validateRouteSearch();

            if (search) {

                performSearch(search);

            }

        }

    );


    /* 15. FLIGHT CARD IDENTIFICATION
       ============================================== */

    function getFlightKey(segment) {

        return [

            segment.flightNumber,

            segment.origin,

            segment.destination,

            segment.departureDate,

            segment.departureTime

        ].join("-");

    }


    function getAircraftImage(aircraftId) {

        const id = normalise(aircraftId);

        return aircraftImages[id] || null;

    }


    function getCabinNames(cabins) {

        if (!Array.isArray(cabins)) {

            return "Not specified";

        }

        return cabins.map(cabin =>

            cabinNames[cabin] || cabin

        ).join(", ");

    }


    /* 16. FLIGHT TIMELINE
       ============================================== */

    function renderTimeline(card, segment, status) {

        const departureTimezone =

            segment.departureTimezone ||

            getAirport(segment.origin)?.timezone ||

            "Asia/Kuala_Lumpur";

        const arrivalTimezone =

            segment.arrivalTimezone ||

            getAirport(segment.destination)?.timezone ||

            "Asia/Kuala_Lumpur";

        const stages = [

            {

                id: "check-in-open",

                field: "check-in-opening",

                time: status.checkInOpening,

                timezone: departureTimezone

            },

            {

                id: "check-in-closed",

                field: "check-in-closing",

                time: status.checkInClosing,

                timezone: departureTimezone

            },

            {

                id: "boarding",

                field: "timeline-boarding",

                time: status.boarding,

                timezone: departureTimezone

            },

            {

                id: "departure",

                field: "timeline-departure",

                time: status.departure,

                timezone: departureTimezone

            },

            {

                id: "arrival",

                field: "timeline-arrival",

                time: status.arrival,

                timezone: arrivalTimezone

            }

        ];

        let currentStage = -1;

        stages.forEach((stage, index) => {

            if (status.now >= stage.time) {

                currentStage = index;

            }

        });

        stages.forEach((stage, index) => {

            setField(

                card,

                stage.field,

                formatTimestamp(

                    stage.time,

                    stage.timezone

                )

            );

            const item = card.querySelector(

                `[data-stage="${stage.id}"]`

            );

            if (!item) {

                return;

            }

            item.classList.remove(

                "is-complete",

                "is-current"

            );

            item.removeAttribute("aria-current");

            if (

                index < currentStage ||

                status.status === "arrived"

            ) {

                item.classList.add("is-complete");

                item.dataset.state = "complete";

            } else if (index === currentStage) {

                item.classList.add("is-current");

                item.dataset.state = "current";

                item.setAttribute(

                    "aria-current",

                    "step"

                );

            } else {

                item.dataset.state = "upcoming";

            }

        });

    }


    /* 17. EXPANDABLE DETAILS
       ============================================== */

    function bindFlightDetails(card, segment) {

        const key = getFlightKey(segment);

        const button = card.querySelector(

            '[data-action="toggle-details"]'

        );

        const panel = card.querySelector(

            '[data-field="details-panel"]'

        );

        const label = card.querySelector(

            '[data-field="details-button-label"]'

        );

        if (!button || !panel) {

            return;

        }

        panel.id = `flight-details-${key}`

            .replace(/[^a-zA-Z0-9-]/g, "-");

        button.setAttribute(

            "aria-controls",

            panel.id

        );

        function updateExpanded(expanded) {

            panel.hidden = !expanded;

            button.setAttribute(

                "aria-expanded",

                String(expanded)

            );

            if (label) {

                label.textContent = expanded

                    ? "Hide flight details"

                    : "View flight details";

            }

            if (expanded) {

                state.expanded.add(key);

            } else {

                state.expanded.delete(key);

            }

        }

        updateExpanded(

            state.expanded.has(key)

        );

        button.addEventListener("click", () => {

            const expanded =

                button.getAttribute("aria-expanded") === "true";

            updateExpanded(!expanded);

        });

    }


    /* 18. RENDER INDIVIDUAL FLIGHT CARD
       ============================================== */

    function createFlightCard(segment, status) {

        const card = elements.template.content

            .firstElementChild

            .cloneNode(true);

        const aircraft = engine.getAircraft(

            segment.aircraftId

        );

        const aircraftName =

            segment.aircraftName ||

            aircraft?.name ||

            "Aircraft to be announced";

        const originAirport = getAirport(segment.origin);

        const destinationAirport = getAirport(

            segment.destination

        );

        const departureTimezone =

            segment.departureTimezone ||

            originAirport?.timezone ||

            "Asia/Kuala_Lumpur";

        const arrivalTimezone =

            segment.arrivalTimezone ||

            destinationAirport?.timezone ||

            "Asia/Kuala_Lumpur";


        /* FLIGHT IDENTITY */

        setField(

            card,

            "flight-number",

            segment.flightNumber

        );

        setField(

            card,

            "aircraft",

            aircraftName

        );

        const badge = card.querySelector(

            '[data-field="status"]'

        );

        badge.textContent = status.label;

        badge.dataset.status = status.status;


        /* DEPARTURE AND ARRIVAL */

        setField(

            card,

            "departure-time",

            segment.departureTime

        );

        setField(

            card,

            "origin",

            segment.origin

        );

        setField(

            card,

            "origin-city",

            segment.originCity || originAirport?.city

        );

        setField(

            card,

            "departure-date",

            formatDate(segment.departureDate)

        );

        setField(

            card,

            "origin-airport",

            segment.originAirport || originAirport?.name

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

            segment.destinationCity ||

            destinationAirport?.city

        );

        setField(

            card,

            "arrival-date",

            formatDate(segment.arrivalDate)

        );

        setField(

            card,

            "destination-airport",

            segment.destinationAirport ||

            destinationAirport?.name

        );

        setField(

            card,

            "duration",

            engine.formatDuration(

                segment.durationMinutes

            )

        );


        /* SIMULATED PROGRESS */

        setField(

            card,

            "progress-label",

            status.progressLabel

        );

        setField(

            card,

            "progress-percent",

            `${status.progress}%`

        );

        setField(

            card,

            "progress-origin",

            segment.origin

        );

        setField(

            card,

            "progress-destination",

            segment.destination

        );

        const progressFill = card.querySelector(

            '[data-field="progress-fill"]'

        );

        progressFill.style.width =

            `${status.progress}%`;

        const progressTrack = card.querySelector(

            '[role="progressbar"]'

        );

        progressTrack.setAttribute(

            "aria-valuenow",

            String(status.progress)

        );

        progressTrack.setAttribute(

            "aria-valuetext",

            `${status.progress}% of scheduled flight duration`

        );


        /* OPERATIONAL INFORMATION */

        setField(

            card,

            "terminal",

            segment.terminal || "TBA"

        );

        setField(

            card,

            "gate",

            "TBA"

        );

        setField(

            card,

            "boarding-time",

            formatTime(

                status.boarding,

                departureTimezone

            )

        );

        setField(

            card,

            "aircraft-short",

            aircraftName

        );

        setField(

            card,

            "status-message",

            status.message

        );


        /* CHECK-IN ACTION */

        const checkInLink = card.querySelector(

            '[data-action="check-in"]'

        );

        if (checkInLink) {

            checkInLink.hidden =

                status.status !== "check-in-open";

            checkInLink.href = "check-in.html";

        }


        /* AIRCRAFT DETAILS */

        const image = card.querySelector(

            '[data-field="aircraft-image"]'

        );

        const imagePath = getAircraftImage(

            segment.aircraftId

        );

        if (image && imagePath) {

            image.src = imagePath;

            image.alt =

                `Illustrative photograph of ${aircraftName}`;

            image.hidden = false;

            image.addEventListener("error", () => {

                image.hidden = true;

            });

        }

        setField(

            card,

            "aircraft-name",

            aircraftName

        );

        const aircraftLink = card.querySelector(

            '[data-action="aircraft-link"]'

        );

        if (aircraftLink && segment.aircraftId) {

            aircraftLink.href =

                "aircraft.html?id=" +

                encodeURIComponent(segment.aircraftId);

        }


        /* EXPANDED FLIGHT INFORMATION */

        setField(

            card,

            "detail-flight",

            segment.flightNumber

        );

        const distance = Number(segment.distanceKm);

        setField(

            card,

            "distance",

            Number.isFinite(distance) && distance > 0

                ? distance.toLocaleString("en-MY") + " km"

                : "Not specified"

        );

        setField(

            card,

            "detail-duration",

            engine.formatDuration(

                segment.durationMinutes

            )

        );

        setField(

            card,

            "cabins",

            getCabinNames(segment.availableCabins)

        );

        setField(

            card,

            "meal",

            segment.mealIncluded

                ? "Included"

                : "Not included"

        );

        setField(

            card,

            "departure-timezone",

            departureTimezone.replace(/_/g, " ")

        );

        setField(

            card,

            "arrival-timezone",

            arrivalTimezone.replace(/_/g, " ")

        );


        /* TIMELINE AND DETAILS */

        renderTimeline(

            card,

            segment,

            status

        );

        bindFlightDetails(

            card,

            segment

        );

        return card;

    }


    /* 19. FILTERING AND SORTING
       ============================================== */

    function getFilteredFlights(now = Date.now()) {

        const selectedStatus = elements.filter.value;

        const sortMethod = elements.sort.value;

        let flights = state.results.map(segment => ({

            segment,

            status: calculateStatus(segment, now)

        }));

        if (selectedStatus !== "all") {

            flights = flights.filter(item =>

                item.status.status === selectedStatus

            );

        }

        flights.sort((a, b) => {

            switch (sortMethod) {

                case "departure-desc":

                    return b.status.departure -

                        a.status.departure;

                case "arrival-asc":

                    return a.status.arrival -

                        b.status.arrival;

                case "flight-number":

                    return a.segment.flightNumber.localeCompare(

                        b.segment.flightNumber,

                        undefined,

                        { numeric: true }

                    );

                case "departure-asc":

                default:

                    return a.status.departure -

                        b.status.departure;

            }

        });

        return flights;

    }


    function renderFlightList(now = Date.now()) {

        const flights = getFilteredFlights(now);

        elements.flightList.replaceChildren();

        elements.filterEmpty.hidden = true;

        const fragment = document.createDocumentFragment();

        flights.forEach(item => {

            fragment.appendChild(

                createFlightCard(

                    item.segment,

                    item.status

                )

            );

        });

        elements.flightList.appendChild(fragment);

        if (

            state.results.length > 0 &&

            flights.length === 0

        ) {

            elements.filterEmpty.hidden = false;

        }

        const total = state.results.length;

        const visible = flights.length;

        const label = total === 1

            ? "flight"

            : "flights";

        if (visible === total) {

            elements.resultCount.textContent =

                `${total} ${label} found`;

        } else {

            elements.resultCount.textContent =

                `${visible} of ${total} ${label} shown`;

        }

        return visible;

    }


    elements.filter.addEventListener("change", () => {

        if (!state.search || state.busy) {

            return;

        }

        const visible = renderFlightList();

        announce(

            `${visible} matching flights displayed.`

        );

    });


    elements.sort.addEventListener("change", () => {

        if (!state.search || state.busy) {

            return;

        }

        renderFlightList();

        announce("Flight results sorted.");

    });


    elements.clearFilter.addEventListener("click", () => {

        elements.filter.value = "all";

        renderFlightList();

        elements.filter.focus();

        announce("Flight status filter cleared.");

    });


    /* 20. RESULTS HEADING
       ============================================== */

    function renderResultsHeading() {

        const search = state.search;

        if (!search) {

            return;

        }

        if (search.method === "number") {

            elements.resultsTitle.textContent =

                `Flight ${search.flight}`;

            elements.resultsDescription.textContent =

                "Scheduled flight information for " +

                formatDate(search.date) +

                ".";

        } else {

            const origin = getAirport(search.origin);

            const destination = getAirport(

                search.destination

            );

            elements.resultsTitle.textContent =

                `${origin?.city || search.origin} to ` +

                `${destination?.city || search.destination}`;

            elements.resultsDescription.textContent =

                "Scheduled non-stop flights for " +

                formatDate(search.date) +

                ".";

        }

        elements.resultsDate.textContent =

            formatDate(search.date);

    }


    /* 21. EMPTY SEARCH RESULTS
       ============================================== */

    function getNoResultsMessage() {

        const search = state.search;

        if (!search) {

            return "No matching flights found.";

        }

        if (search.method === "number") {

            const exists = state.schedules.some(

                schedule =>

                    schedule.flightNumber === search.flight

            );

            if (!exists) {

                return (

                    `Flight ${search.flight} is not listed ` +

                    "in the Velora Airways demonstration schedule. " +

                    "Please check your flight number."

                );

            }

            return (

                `Flight ${search.flight} does not have a ` +

                `scheduled departure on ${formatDate(search.date)}. ` +

                "Try the previous or next day."

            );

        }

        const routeExists = state.schedules.some(

            schedule =>

                schedule.origin === search.origin &&

                schedule.destination === search.destination

        );

        if (!routeExists) {

            return (

                "Velora Airways does not operate a scheduled " +

                "non-stop flight between these airports. " +

                "Connecting journeys must be checked using " +

                "each individual flight number."

            );

        }

        return (

            "No non-stop flights are scheduled on " +

            formatDate(search.date) +

            ". Try a different departure date."

        );

    }


    /* 22. RENDER SEARCH RESULTS
       ============================================== */

    function renderResults() {

        const now = Date.now();

        renderResultsHeading();

        elements.lastUpdated.textContent =

            formatTimestamp(

                now,

                "Asia/Kuala_Lumpur"

            );

        const hasResults = state.results.length > 0;

        elements.toolbar.hidden = !hasResults;

        elements.noResults.hidden = hasResults;

        elements.filterEmpty.hidden = true;

        elements.flightList.replaceChildren();

        if (hasResults) {

            const visible = renderFlightList(now);

            announce(

                `${visible} scheduled flight results displayed.`

            );

        } else {

            elements.noResultsMessage.textContent =

                getNoResultsMessage();

            announce("No scheduled flights found.");

        }

        updateNavigationButtons();

    }


    /* 23. DATE NAVIGATION
       ============================================== */

    function updateNavigationButtons() {

        if (!state.search) {

            elements.previousDate.disabled = true;

            elements.nextDate.disabled = true;

            return;

        }

        const limits = getDateLimits(

            getSearchTimezone(state.search)

        );

        elements.previousDate.disabled =

            state.busy ||

            state.search.date <= limits.min;

        elements.nextDate.disabled =

            state.busy ||

            state.search.date >= limits.max;

    }


    function navigateDate(offset) {

        if (!state.search || state.busy) {

            return;

        }

        const search = {

            ...state.search,

            date: addDays(state.search.date, offset)

        };

        const limits = getDateLimits(

            getSearchTimezone(search)

        );

        if (

            search.date < limits.min ||

            search.date > limits.max

        ) {

            return;

        }

        populateSearchInputs(search);

        performSearch(search, {

            focusResults: false,

            resetFilter: true

        });

    }


    elements.previousDate.addEventListener(

        "click",

        () => navigateDate(-1)

    );


    elements.nextDate.addEventListener(

        "click",

        () => navigateDate(1)

    );


    /* 24. REFRESH FLIGHT STATUS
       ============================================== */

    elements.refresh.addEventListener("click", () => {

        if (!state.search || state.busy) {

            return;

        }

        performSearch(

            { ...state.search },

            {

                focusResults: false,

                resetFilter: false,

                preserveExpanded: true

            }

        );

    });


    /* 25. MODIFY SEARCH
       ============================================== */

    elements.modifySearch.addEventListener("click", () => {

        if (state.search) {

            populateSearchInputs(state.search);

        }

        const searchCard = document.querySelector(

            ".status-search-card"

        );

        searchCard.scrollIntoView({

            behavior: window.matchMedia(

                "(prefers-reduced-motion: reduce)"

            ).matches

                ? "instant"

                : "smooth",

            block: "center"

        });

        if (state.method === "number") {

            elements.flightNumber.focus({

                preventScroll: true

            });

        } else {

            elements.origin.focus({

                preventScroll: true

            });

        }

    });


    /* 26. URL SEARCH PARAMETERS
       ============================================== */

    function updateSearchURL() {

        if (!state.search) {

            return;

        }

        const params = new URLSearchParams();

        const search = state.search;

        if (search.method === "number") {

            params.set("flight", search.flight);

        } else {

            params.set("origin", search.origin);

            params.set(

                "destination",

                search.destination

            );

        }

        params.set("date", search.date);

        const url = new URL(window.location.href);

        url.search = params.toString();

        try {

            window.history.replaceState(

                null,

                "",

                url

            );

        } catch (error) {

            console.warn(

                "Unable to update flight status URL:",

                error

            );

        }

    }


    function populateSearchInputs(search) {

        activateTab(search.method);

        if (search.method === "number") {

            elements.flightNumber.value = search.flight;

            elements.numberDate.value = search.date;

        } else {

            const origin = getAirport(search.origin);

            const destination = getAirport(

                search.destination

            );

            elements.origin.value = origin

                ? airportLabel(origin)

                : search.origin;

            elements.destination.value = destination

                ? airportLabel(destination)

                : search.destination;

            elements.routeDate.value = search.date;

        }

        updateDateLimits();

        updateDateShortcuts();

    }


    async function initialiseURLSearch() {

        const params = new URLSearchParams(

            window.location.search

        );

        const flight = params.get("flight") ||

            params.get("flightNumber");

        const origin = params.get("origin");

        const destination = params.get("destination");

        const requestedDate = params.get("date");

        if (flight) {

            const search = {

                method: "number",

                flight: normaliseFlightNumber(flight),

                date: requestedDate || ""

            };

            if (!search.date) {

                search.date = today(

                    getSearchTimezone(search)

                );

            }

            populateSearchInputs(search);

            const validated = validateNumberSearch();

            if (validated) {

                await performSearch(validated, {

                    focusResults: false

                });

            }

        } else if (origin && destination) {

            const search = {

                method: "route",

                origin: origin.trim().toUpperCase(),

                destination: destination.trim().toUpperCase(),

                date: requestedDate || ""

            };

            if (!search.date) {

                search.date = today(

                    getSearchTimezone(search)

                );

            }

            populateSearchInputs(search);

            const validated = validateRouteSearch();

            if (validated) {

                await performSearch(validated, {

                    focusResults: false

                });

            }

        } else if (requestedDate) {

            elements.numberDate.value = requestedDate;

            elements.routeDate.value = requestedDate;

            updateDateShortcuts();

        }

    }


    /* 27. BACKGROUND STATUS UPDATE
       ============================================== */

    function refreshDisplayedStatuses() {

        if (

            !state.ready ||

            state.busy ||

            !state.search ||

            elements.resultsSection.hidden ||

            document.hidden

        ) {

            return;

        }

        /*
           Avoid replacing interactive flight cards
           while the user is navigating them.
        */

        if (

            elements.flightList.contains(

                document.activeElement

            )

        ) {

            return;

        }

        const now = Date.now();

        if (state.results.length) {

            renderFlightList(now);

        }

        elements.lastUpdated.textContent =

            formatTimestamp(

                now,

                "Asia/Kuala_Lumpur"

            );

        updateNavigationButtons();

    }


    window.setInterval(

        refreshDisplayedStatuses,

        60000

    );


    window.addEventListener(

        "focus",

        refreshDisplayedStatuses

    );


    document.addEventListener(

        "visibilitychange",

        () => {

            if (!document.hidden) {

                refreshDisplayedStatuses();

            }

        }

    );


    /* 28. DATA INITIALISATION
       ============================================== */

    async function loadJSON(path) {

        const response = await fetch(path);

        if (!response.ok) {

            throw new Error(

                `Unable to load ${path}: ${response.status}`

            );

        }

        return response.json();

    }


    async function initialise() {

        elements.numberSubmit.disabled = true;

        elements.routeSubmit.disabled = true;

        try {

            if (!engine) {

                throw new Error(

                    "VeloraFlightEngine is unavailable."

                );

            }

            const [, airports, schedules] =

                await Promise.all([

                    engine.initialise(),

                    loadJSON("data/airports.json"),

                    loadJSON("data/flights.json")

                ]);

            if (

                !Array.isArray(airports) ||

                !Array.isArray(schedules)

            ) {

                throw new Error(

                    "Invalid airport or flight schedule database."

                );

            }

            state.airports = airports;

            state.schedules = schedules;

            initialiseDates();

            const hub = state.airports.find(

                airport => airport.hub === true

            ) || getAirport("KUL");

            if (hub) {

                elements.origin.value =

                    airportLabel(hub);

            }

            state.ready = true;

            elements.numberSubmit.disabled = false;

            elements.routeSubmit.disabled = false;

            updateDateLimits();

            updateDateShortcuts();

            await initialiseURLSearch();

        } catch (error) {

            console.error(

                "Velora Flight Status initialisation failed:",

                error

            );

            state.ready = false;

            elements.numberSubmit.disabled = true;

            elements.routeSubmit.disabled = true;

            showSearchError(

                "The flight status service is currently unavailable. " +

                "Please refresh the page and try again."

            );

        }

    }


    await initialise();

});


/* ==================================================
   END OF FLIGHT STATUS CONTROLLER
   ================================================== */
