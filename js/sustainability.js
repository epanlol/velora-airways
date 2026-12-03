
/* =========================================================
   VELORA AIRWAYS
   SUSTAINABILITY PAGE CONTROLLER
   ========================================================= */

(function () {

    "use strict";

    /* =====================================================
       01. CONFIGURATION
       ===================================================== */

    const CONFIG = {

        hub: "KUL",

        storageKey: "veloraSustainabilityChecklist",

        modernAircraft: [

            "b737-max8",
            "a321neo",
            "a330-900neo",
            "b787-9",
            "a350-1000"

        ],

        cabinMultipliers: {

            "economy": 1,
            "premium-economy": 1.5,
            "business": 2.5,
            "first": 4

        },

        cabinNames: {

            "economy": "Economy",
            "premium-economy": "Premium Economy",
            "business": "Business",
            "first": "First Class"

        },

        emissionsFactors: {

            shortHaul: 0.15,
            mediumHaul: 0.11,
            longHaul: 0.09

        },

        maximumPassengers: 9

    };


    /* =====================================================
       02. APPLICATION STATE
       ===================================================== */

    const state = {

        airports: [],
        flights: [],
        aircraft: [],

        airportMap: new Map(),
        routeMap: new Map(),

        fleetStatistics: null,
        lastEstimate: null,

        loaded: false,
        loading: false,
        initialised: false

    };

    const elements = {};

    const numberFormatter = new Intl.NumberFormat(
        "en-MY",
        {
            maximumFractionDigits: 0
        }
    );

    const decimalFormatter = new Intl.NumberFormat(
        "en-MY",
        {
            minimumFractionDigits: 1,
            maximumFractionDigits: 1
        }
    );


    /* =====================================================
       03. DOM ELEMENTS
       ===================================================== */

    function cacheElements() {

        const ids = {

            fleetTotal: "sustainability-fleet-total",
            modernFleet: "sustainability-modern-fleet",
            modernPercentage: "sustainability-modern-percentage",
            aircraftTypes: "sustainability-aircraft-types",
            fleetShareLabel: "sustainability-fleet-share-label",
            compositionTrack: "sustainability-composition-track",
            modernBar: "sustainability-modern-bar",
            otherBar: "sustainability-other-bar",
            fleetNote: "sustainability-fleet-note",

            loading: "emissions-loading",
            dataError: "emissions-data-error",
            retry: "emissions-retry",

            form: "emissions-form",
            origin: "emissions-origin",
            destination: "emissions-destination",
            cabin: "emissions-cabin",
            passengers: "emissions-passengers",
            formError: "emissions-form-error",

            placeholder: "emissions-placeholder",
            results: "emissions-results",

            resultOrigin: "emissions-result-origin",
            resultDestination: "emissions-result-destination",
            resultRouteDescription: "emissions-result-route-description",
            resultTotal: "emissions-result-total",
            resultDistance: "emissions-result-distance",
            resultTrip: "emissions-result-trip",
            resultCabin: "emissions-result-cabin",
            resultPassengers: "emissions-result-passengers",
            resultPerPerson: "emissions-result-per-person",
            resultRouting: "emissions-result-routing",

            bookLink: "emissions-book-link",

            checklistCount: "sustainability-checklist-count",
            checklistPercentage: "sustainability-checklist-percentage",
            checklistProgress: "sustainability-checklist-progress",
            checklistMessage: "sustainability-checklist-message",
            checklistReset: "sustainability-checklist-reset",

            faq: "sustainability-faq"

        };

        Object.entries(ids).forEach(function (entry) {

            elements[entry[0]] =
                document.getElementById(entry[1]);

        });

        elements.checkboxes = Array.from(

            document.querySelectorAll(
                "[data-sustainability-check]"
            )

        );

        elements.navigation = document.querySelector(
            ".corporate-navigation-inner"
        );

        elements.activeNavigation = document.querySelector(
            ".corporate-navigation-link.is-active"
        );

    }


    /* =====================================================
       04. GENERAL UTILITIES
       ===================================================== */

    function setText(element, value) {

        if (element) {

            element.textContent = String(value);

        }

    }


    function setHidden(element, hidden) {

        if (element) {

            element.hidden = Boolean(hidden);

        }

    }


    function normaliseCode(value) {

        return String(value || "")
            .trim()
            .toUpperCase();

    }


    function formatNumber(value) {

        return numberFormatter.format(value);

    }


    function formatDecimal(value) {

        return decimalFormatter.format(value);

    }


    async function fetchJSON(path) {

        const response = await fetch(path);

        if (!response.ok) {

            throw new Error(
                "Unable to load " + path
            );

        }

        return response.json();

    }


    function extractArray(data, key) {

        if (Array.isArray(data)) {

            return data;

        }

        if (data && Array.isArray(data[key])) {

            return data[key];

        }

        throw new Error(
            "Invalid " + key + " database."
        );

    }


    /* =====================================================
       05. FLEET STATISTICS
       ===================================================== */

    function calculateFleetStatistics(aircraft) {

        let total = 0;
        let modern = 0;

        const types = new Set();

        aircraft.forEach(function (item) {

            const count = Number(item.fleetCount);

            const id = String(item.id || "")
                .trim()
                .toLowerCase();

            if (

                !id ||
                !Number.isInteger(count) ||
                count < 0

            ) {

                return;

            }

            total += count;

            if (count > 0) {

                types.add(id);

            }

            if (CONFIG.modernAircraft.includes(id)) {

                modern += count;

            }

        });

        if (total <= 0) {

            throw new Error(
                "No valid fleet information."
            );

        }

        return {

            total: total,

            modern: modern,

            other: total - modern,

            aircraftTypes: types.size,

            modernPercentage: modern / total * 100,

            otherPercentage:
                (total - modern) / total * 100,

            simulation: true

        };

    }


    function renderFleetStatistics(statistics) {

        setText(
            elements.fleetTotal,
            formatNumber(statistics.total)
        );

        setText(
            elements.modernFleet,
            formatNumber(statistics.modern)
        );

        setText(
            elements.modernPercentage,
            formatDecimal(
                statistics.modernPercentage
            ) + "%"
        );

        setText(
            elements.aircraftTypes,
            statistics.aircraftTypes
        );

        setText(

            elements.fleetShareLabel,

            statistics.modern +
            " of " +
            statistics.total +
            " aircraft"

        );

        if (elements.modernBar) {

            elements.modernBar.style.width =
                statistics.modernPercentage + "%";

        }

        if (elements.otherBar) {

            elements.otherBar.style.width =
                statistics.otherPercentage + "%";

        }

        if (elements.compositionTrack) {

            elements.compositionTrack.setAttribute(

                "aria-label",

                statistics.modern +
                " of " +
                statistics.total +
                " aircraft are classified as " +
                "newer-generation aircraft."

            );

        }

    }


    async function loadFleetStatistics() {

        try {

            const data = await fetchJSON(
                "data/aircraft.json"
            );

            state.aircraft = extractArray(
                data,
                "aircraft"
            );

            state.fleetStatistics =
                calculateFleetStatistics(
                    state.aircraft
                );

            renderFleetStatistics(
                state.fleetStatistics
            );

        } catch (error) {

            console.warn(

                "Velora Airways: fleet statistics " +
                "could not be refreshed.",

                error

            );

            if (elements.fleetNote) {

                elements.fleetNote.textContent +=

                    " The displayed figures are the " +
                    "original project reference values.";

            }

        }

    }


    /* =====================================================
       06. AIRPORT DATABASE
       ===================================================== */

    function buildAirportMap(airports) {

        const map = new Map();

        airports.forEach(function (airport) {

            const code = normaliseCode(
                airport.code
            );

            if (

                !/^[A-Z]{3}$/.test(code) ||
                !airport.city

            ) {

                return;

            }

            map.set(code, {

                ...airport,

                code: code

            });

        });

        return map;

    }


    function getAirport(code) {

        return state.airportMap.get(
            normaliseCode(code)
        ) || null;

    }


    function getAirportLabel(airport) {

        return airport.city +
            " (" + airport.code + ")";

    }


    function getSortedAirports() {

        return Array.from(
            state.airportMap.values()
        ).sort(function (a, b) {

            if (a.code === CONFIG.hub) {

                return -1;

            }

            if (b.code === CONFIG.hub) {

                return 1;

            }

            return a.city.localeCompare(
                b.city
            );

        });

    }


    /* =====================================================
       07. ROUTE DATABASE
       ===================================================== */

    function getRouteKey(origin, destination) {

        return normaliseCode(origin) +
            "-" +
            normaliseCode(destination);

    }


    function buildRouteMap(flights) {

        const map = new Map();

        flights.forEach(function (flight) {

            const origin = normaliseCode(
                flight.origin
            );

            const destination = normaliseCode(
                flight.destination
            );

            const distance = Number(
                flight.distanceKm
            );

            if (

                !state.airportMap.has(origin) ||
                !state.airportMap.has(destination) ||
                origin === destination ||
                !Number.isFinite(distance) ||
                distance <= 0

            ) {

                return;

            }

            const cabins = Array.isArray(
                flight.availableCabins
            )

                ? flight.availableCabins.filter(
                    function (cabin) {

                        return Object.prototype
                            .hasOwnProperty.call(

                                CONFIG.cabinMultipliers,

                                cabin

                            );

                    }
                )

                : [];

            if (cabins.length === 0) {

                return;

            }

            const key = getRouteKey(
                origin,
                destination
            );

            if (!map.has(key)) {

                map.set(key, {

                    origin: origin,

                    destination: destination,

                    distanceKm: distance,

                    cabins: new Set(),

                    aircraft: new Set()

                });

            }

            const route = map.get(key);

            cabins.forEach(function (cabin) {

                route.cabins.add(cabin);

            });

            if (flight.aircraftId) {

                route.aircraft.add(
                    flight.aircraftId
                );

            }

        });

        return map;

    }


    function getDirectRoute(origin, destination) {

        return state.routeMap.get(

            getRouteKey(
                origin,
                destination
            )

        ) || null;

    }


    /* =====================================================
       08. JOURNEY ROUTING

       Supports direct routes and one-stop journeys
       through Kuala Lumpur.
       ===================================================== */

    function findJourney(origin, destination, cabin) {

        origin = normaliseCode(origin);
        destination = normaliseCode(destination);

        if (

            !origin ||
            !destination ||
            origin === destination ||
            !getAirport(origin) ||
            !getAirport(destination)

        ) {

            return null;

        }

        const direct = getDirectRoute(
            origin,
            destination
        );

        if (

            direct &&

            (!cabin || direct.cabins.has(cabin))

        ) {

            return {

                origin: origin,

                destination: destination,

                stops: 0,

                segments: [direct],

                routing: origin + " → " + destination

            };

        }

        if (

            origin === CONFIG.hub ||
            destination === CONFIG.hub

        ) {

            return null;

        }

        const firstSegment = getDirectRoute(
            origin,
            CONFIG.hub
        );

        const secondSegment = getDirectRoute(
            CONFIG.hub,
            destination
        );

        if (!firstSegment || !secondSegment) {

            return null;

        }

        if (

            cabin &&

            (

                !firstSegment.cabins.has(cabin) ||

                !secondSegment.cabins.has(cabin)

            )

        ) {

            return null;

        }

        return {

            origin: origin,

            destination: destination,

            stops: 1,

            segments: [

                firstSegment,
                secondSegment

            ],

            routing:

                origin +
                " → " +
                CONFIG.hub +
                " → " +
                destination

        };

    }


    function getAvailableCabins(
        origin,
        destination,
        tripType
    ) {

        return Object.keys(
            CONFIG.cabinMultipliers
        ).filter(function (cabin) {

            const outbound = findJourney(
                origin,
                destination,
                cabin
            );

            if (!outbound) {

                return false;

            }

            if (tripType === "return") {

                return Boolean(

                    findJourney(
                        destination,
                        origin,
                        cabin
                    )

                );

            }

            return true;

        });

    }


    /* =====================================================
       09. CALCULATOR FORM OPTIONS
       ===================================================== */

    function getTripType() {

        const selected = document.querySelector(

            'input[name="emissions-trip"]:checked'

        );

        return selected &&
            selected.value === "return"

            ? "return"

            : "one-way";

    }


    function addAirportOption(select, airport) {

        const option = document.createElement(
            "option"
        );

        option.value = airport.code;

        option.textContent = getAirportLabel(
            airport
        );

        select.appendChild(option);

    }


    function populateOrigins() {

        if (!elements.origin) {

            return;

        }

        elements.origin.replaceChildren();

        getSortedAirports().forEach(
            function (airport) {

                const hasRoutes = Array.from(

                    state.routeMap.values()

                ).some(function (route) {

                    return route.origin ===
                        airport.code;

                });

                if (hasRoutes) {

                    addAirportOption(
                        elements.origin,
                        airport
                    );

                }

            }
        );

        if (getAirport(CONFIG.hub)) {

            elements.origin.value = CONFIG.hub;

        }

    }


    function populateDestinations(preferred) {

        if (

            !elements.origin ||
            !elements.destination

        ) {

            return;

        }

        const origin = elements.origin.value;

        const previous = preferred ||
            elements.destination.value;

        const tripType = getTripType();

        elements.destination.replaceChildren();

        const placeholder =
            document.createElement("option");

        placeholder.value = "";

        placeholder.textContent =
            "Select destination";

        elements.destination.appendChild(
            placeholder
        );

        getSortedAirports().forEach(
            function (airport) {

                if (airport.code === origin) {

                    return;

                }

                const availableCabins =
                    getAvailableCabins(

                        origin,

                        airport.code,

                        tripType

                    );

                if (availableCabins.length > 0) {

                    addAirportOption(
                        elements.destination,
                        airport
                    );

                }

            }
        );

        const available = Array.from(

            elements.destination.options

        ).some(function (option) {

            return option.value === previous;

        });

        elements.destination.value =
            available ? previous : "";

        updateCabinOptions();

    }


    function updateCabinOptions() {

        if (

            !elements.origin ||
            !elements.destination ||
            !elements.cabin

        ) {

            return;

        }

        const origin = elements.origin.value;

        const destination =
            elements.destination.value;

        const availableCabins = destination

            ? getAvailableCabins(

                origin,
                destination,
                getTripType()

            )

            : [];

        Array.from(
            elements.cabin.options
        ).forEach(function (option) {

            option.disabled =
                !availableCabins.includes(
                    option.value
                );

        });

        elements.cabin.disabled =
            availableCabins.length === 0;

        if (

            availableCabins.length > 0 &&

            !availableCabins.includes(
                elements.cabin.value
            )

        ) {

            elements.cabin.value =
                availableCabins[0];

        }

    }


    /* =====================================================
       10. EMISSIONS CALCULATION
       ===================================================== */

    function getEmissionsFactor(distance) {

        if (distance < 1500) {

            return CONFIG.emissionsFactors.shortHaul;

        }

        if (distance < 4000) {

            return CONFIG.emissionsFactors.mediumHaul;

        }

        return CONFIG.emissionsFactors.longHaul;

    }


    function calculateSegmentEmissions(
        distance,
        cabin
    ) {

        const factor = getEmissionsFactor(
            distance
        );

        const multiplier =
            CONFIG.cabinMultipliers[cabin];

        return distance * factor * multiplier;

    }


    function calculateEmissions(options) {

        if (!state.loaded) {

            throw new Error(
                "Route information is not ready."
            );

        }

        const origin = normaliseCode(
            options.origin
        );

        const destination = normaliseCode(
            options.destination
        );

        const cabin = String(
            options.cabin || ""
        );

        const passengers = Number(
            options.passengers
        );

        const tripType = String(
            options.tripType || "one-way"
        );

        if (

            !getAirport(origin) ||
            !getAirport(destination)

        ) {

            throw new Error(
                "Please select valid airports."
            );

        }

        if (origin === destination) {

            throw new Error(

                "Your origin and destination " +
                "must be different."

            );

        }

        if (

            !Object.prototype.hasOwnProperty.call(

                CONFIG.cabinMultipliers,

                cabin

            )

        ) {

            throw new Error(
                "Please select a valid cabin class."
            );

        }

        if (

            !Number.isInteger(passengers) ||
            passengers < 1 ||
            passengers > CONFIG.maximumPassengers

        ) {

            throw new Error(

                "Please select between 1 and 9 " +
                "passengers."

            );

        }

        if (

            tripType !== "one-way" &&
            tripType !== "return"

        ) {

            throw new Error(
                "Please select a valid trip type."
            );

        }

        const journey = findJourney(

            origin,

            destination,

            cabin

        );

        if (!journey) {

            throw new Error(

                "The selected cabin is not " +
                "available along this route."

            );

        }

        if (

            tripType === "return" &&

            !findJourney(
                destination,
                origin,
                cabin
            )

        ) {

            throw new Error(

                "The selected cabin is not " +
                "available for the return journey."

            );

        }

        const tripMultiplier =

            tripType === "return" ? 2 : 1;

        let oneWayDistance = 0;

        let oneWayEmissions = 0;

        const segmentDetails =
            journey.segments.map(
                function (segment) {

                    const distance =
                        segment.distanceKm;

                    const factor =
                        getEmissionsFactor(
                            distance
                        );

                    const emissions =
                        calculateSegmentEmissions(

                            distance,

                            cabin

                        );

                    oneWayDistance += distance;

                    oneWayEmissions += emissions;

                    return {

                        origin: segment.origin,

                        destination:
                            segment.destination,

                        distanceKm: distance,

                        emissionsFactor: factor,

                        cabinMultiplier:
                            CONFIG.cabinMultipliers[cabin],

                        emissionsPerPassenger:
                            emissions

                    };

                }
            );

        const distance =
            oneWayDistance * tripMultiplier;

        const emissionsPerPassenger =
            oneWayEmissions * tripMultiplier;

        const totalEmissions =
            emissionsPerPassenger * passengers;

        return {

            origin: origin,

            destination: destination,

            originCity: getAirport(origin).city,

            destinationCity:
                getAirport(destination).city,

            tripType: tripType,

            cabin: cabin,

            cabinName: CONFIG.cabinNames[cabin],

            passengers: passengers,

            stops: journey.stops,

            routing: journey.routing,

            distanceKm: distance,

            oneWayDistanceKm: oneWayDistance,

            emissionsPerPassenger:
                emissionsPerPassenger,

            totalEmissions: totalEmissions,

            segments: segmentDetails,

            unit: "kg CO2",

            methodology: "illustrative-distance-based",

            simulation: true,

            verified: false

        };

    }


    /* =====================================================
       11. CALCULATOR ERROR HANDLING
       ===================================================== */

    function showFormError(message) {

        setText(
            elements.formError,
            message
        );

        setHidden(
            elements.formError,
            false
        );

    }


    function clearFormError() {

        setText(
            elements.formError,
            ""
        );

        setHidden(
            elements.formError,
            true
        );

    }


    function clearEstimate() {

        state.lastEstimate = null;

        setHidden(
            elements.results,
            true
        );

        setHidden(
            elements.placeholder,
            false
        );

        if (elements.bookLink) {

            elements.bookLink.href = "book.html";

        }

    }


    /* =====================================================
       12. BOOKING INTEGRATION
       ===================================================== */

    function createBookingURL(estimate) {

        const parameters = new URLSearchParams({

            origin: estimate.origin,

            destination: estimate.destination,

            trip: estimate.tripType,

            cabin: estimate.cabin,

            passengers: String(
                estimate.passengers
            )

        });

        return "book.html?" +
            parameters.toString();

    }


    /* =====================================================
       13. RENDER CALCULATION RESULTS
       ===================================================== */

    function renderEstimate(estimate) {

        setText(

            elements.resultOrigin,

            estimate.origin

        );

        setText(

            elements.resultDestination,

            estimate.destination

        );

        setText(

            elements.resultRouteDescription,

            estimate.originCity +
            " to " +
            estimate.destinationCity

        );

        setText(

            elements.resultTotal,

            formatDecimal(
                estimate.totalEmissions
            )

        );

        setText(

            elements.resultDistance,

            formatNumber(
                estimate.distanceKm
            ) + " km"

        );

        setText(

            elements.resultTrip,

            estimate.tripType === "return"

                ? "Return"

                : "One way"

        );

        setText(

            elements.resultCabin,

            estimate.cabinName

        );

        setText(

            elements.resultPassengers,

            estimate.passengers +

            (

                estimate.passengers === 1

                    ? " passenger"

                    : " passengers"

            )

        );

        setText(

            elements.resultPerPerson,

            formatDecimal(
                estimate.emissionsPerPassenger
            ) + " kg CO2"

        );

        let routing = estimate.stops === 0

            ? "Direct"

            : "Via Kuala Lumpur";

        if (estimate.tripType === "return") {

            routing += " (each way)";

        }

        setText(
            elements.resultRouting,
            routing
        );

        if (elements.bookLink) {

            elements.bookLink.href =
                createBookingURL(estimate);

        }

        setHidden(
            elements.placeholder,
            true
        );

        setHidden(
            elements.results,
            false
        );

        state.lastEstimate = estimate;

        document.dispatchEvent(

            new CustomEvent(

                "velora:emissions-calculated",

                {

                    detail: {

                        ...estimate

                    }

                }

            )

        );

    }


    /* =====================================================
       14. FORM SUBMISSION
       ===================================================== */

    function handleCalculatorSubmit(event) {

        event.preventDefault();

        clearFormError();

        try {

            const estimate = calculateEmissions({

                origin: elements.origin.value,

                destination:
                    elements.destination.value,

                cabin: elements.cabin.value,

                passengers:
                    elements.passengers.value,

                tripType: getTripType()

            });

            renderEstimate(estimate);

        } catch (error) {

            clearEstimate();

            showFormError(
                error.message
            );

        }

    }


    /* =====================================================
       15. RESET CALCULATOR
       ===================================================== */

    function resetCalculator() {

        if (!state.loaded) {

            return;

        }

        const oneWayRadio =
            document.querySelector(

                'input[name="emissions-trip"]' +
                '[value="one-way"]'

            );

        if (oneWayRadio) {

            oneWayRadio.checked = true;

        }

        elements.origin.value = CONFIG.hub;

        elements.passengers.value = "1";

        populateDestinations("KCH");

        elements.cabin.value = "economy";

        updateCabinOptions();

        clearFormError();

        clearEstimate();

    }


    /* =====================================================
       16. URL PREFERENCE SUPPORT

       Example:

       sustainability.html?origin=KUL&destination=KCH
       &cabin=economy&trip=return&passengers=2
       ===================================================== */

    function applyURLPreferences() {

        const parameters = new URLSearchParams(
            window.location.search
        );

        const origin = normaliseCode(
            parameters.get("origin")
        );

        const destination = normaliseCode(
            parameters.get("destination")
        );

        const cabin = parameters.get(
            "cabin"
        );

        const trip = parameters.get(
            "trip"
        );

        const passengers = Number(
            parameters.get("passengers")
        );

        if (

            trip === "return" ||
            trip === "one-way"

        ) {

            const radio = document.querySelector(

                'input[name="emissions-trip"]' +
                '[value="' + trip + '"]'

            );

            if (radio) {

                radio.checked = true;

            }

        }

        if (getAirport(origin)) {

            const exists = Array.from(

                elements.origin.options

            ).some(function (option) {

                return option.value === origin;

            });

            if (exists) {

                elements.origin.value = origin;

            }

        }

        populateDestinations(
            destination || "KCH"
        );

        if (

            cabin &&

            getAvailableCabins(

                elements.origin.value,

                elements.destination.value,

                getTripType()

            ).includes(cabin)

        ) {

            elements.cabin.value = cabin;

        }

        if (

            Number.isInteger(passengers) &&
            passengers >= 1 &&
            passengers <= CONFIG.maximumPassengers

        ) {

            elements.passengers.value =
                String(passengers);

        }

        updateCabinOptions();

    }


    /* =====================================================
       17. LOAD ROUTE DATABASES
       ===================================================== */

    async function loadRouteData() {

        if (state.loading) {

            return;

        }

        state.loading = true;

        state.loaded = false;

        setHidden(
            elements.loading,
            false
        );

        setHidden(
            elements.dataError,
            true
        );

        setHidden(
            elements.form,
            true
        );

        clearEstimate();

        try {

            const results = await Promise.all([

                fetchJSON(
                    "data/airports.json"
                ),

                fetchJSON(
                    "data/flights.json"
                )

            ]);

            state.airports = extractArray(

                results[0],

                "airports"

            );

            state.flights = extractArray(

                results[1],

                "flights"

            );

            state.airportMap = buildAirportMap(
                state.airports
            );

            state.routeMap = buildRouteMap(
                state.flights
            );

            if (

                !state.airportMap.has(CONFIG.hub) ||

                state.routeMap.size === 0

            ) {

                throw new Error(
                    "Invalid route information."
                );

            }

            state.loaded = true;

            populateOrigins();

            populateDestinations("KCH");

            applyURLPreferences();

            setHidden(
                elements.form,
                false
            );

            console.info(

                "Velora Airways: emissions " +
                "estimator ready.",

                {

                    airports:
                        state.airportMap.size,

                    routes:
                        state.routeMap.size,

                    simulation: true

                }

            );

        } catch (error) {

            state.loaded = false;

            setHidden(
                elements.dataError,
                false
            );

            console.error(

                "Velora Airways: emissions " +
                "database loading failed.",

                error

            );

        } finally {

            state.loading = false;

            setHidden(
                elements.loading,
                true
            );

        }

    }


    /* =====================================================
       18. CHECKLIST STORAGE
       ===================================================== */

    function getChecklistState() {

        const checklist = {};

        elements.checkboxes.forEach(
            function (checkbox) {

                checklist[
                    checkbox.dataset.sustainabilityCheck
                ] = checkbox.checked;

            }
        );

        return checklist;

    }


    function saveChecklist() {

        try {

            localStorage.setItem(

                CONFIG.storageKey,

                JSON.stringify({

                    version: 1,

                    items: getChecklistState(),

                    updatedAt:
                        new Date().toISOString()

                })

            );

        } catch (error) {

            console.warn(

                "Velora Airways: checklist " +
                "storage is unavailable.",

                error

            );

        }

    }


    function restoreChecklist() {

        try {

            const saved = localStorage.getItem(
                CONFIG.storageKey
            );

            if (!saved) {

                return;

            }

            const data = JSON.parse(saved);

            if (

                !data ||
                data.version !== 1 ||
                !data.items ||
                typeof data.items !== "object"

            ) {

                return;

            }

            elements.checkboxes.forEach(
                function (checkbox) {

                    const key =
                        checkbox.dataset
                            .sustainabilityCheck;

                    checkbox.checked =
                        data.items[key] === true;

                }
            );

        } catch (error) {

            console.warn(

                "Velora Airways: checklist " +
                "could not be restored.",

                error

            );

        }

    }


    /* =====================================================
       19. CHECKLIST PROGRESS
       ===================================================== */

    function updateChecklist(save) {

        const total =
            elements.checkboxes.length;

        const completed =
            elements.checkboxes.filter(
                function (checkbox) {

                    return checkbox.checked;

                }
            ).length;

        const percentage = total > 0

            ? Math.round(
                completed / total * 100
            )

            : 0;

        setText(

            elements.checklistCount,

            completed +
            " of " +
            total +
            " considerations completed"

        );

        setText(

            elements.checklistPercentage,

            percentage + "%"

        );

        if (elements.checklistProgress) {

            elements.checklistProgress.max =
                total || 1;

            elements.checklistProgress.value =
                completed;

            elements.checklistProgress.textContent =

                completed + " of " + total;

        }

        elements.checkboxes.forEach(
            function (checkbox) {

                const item = checkbox.closest(
                    ".sustainability-checklist-item"
                );

                if (item) {

                    item.classList.toggle(

                        "is-completed",

                        checkbox.checked

                    );

                }

            }
        );

        let message =

            "Select each consideration as you " +
            "prepare for your journey.";

        if (completed === total && total > 0) {

            message =

                "Checklist complete. Thank you " +
                "for considering more thoughtful " +
                "travel choices.";

        } else if (percentage >= 50) {

            message =

                "You're making progress. Review " +
                "the remaining considerations.";

        } else if (completed > 0) {

            message =

                "A good start towards a more " +
                "thoughtfully planned journey.";

        }

        setText(
            elements.checklistMessage,
            message
        );

        if (elements.checklistReset) {

            elements.checklistReset.disabled =
                completed === 0;

        }

        if (save) {

            saveChecklist();

        }

        return {

            total: total,

            completed: completed,

            percentage: percentage

        };

    }


    function resetChecklist() {

        elements.checkboxes.forEach(
            function (checkbox) {

                checkbox.checked = false;

            }
        );

        try {

            localStorage.removeItem(
                CONFIG.storageKey
            );

        } catch (error) {

            console.warn(

                "Velora Airways: checklist " +
                "storage could not be cleared.",

                error

            );

        }

        updateChecklist(false);

        if (elements.checkboxes[0]) {

            elements.checkboxes[0].focus({

                preventScroll: true

            });

        }

    }


    /* =====================================================
       20. FAQ ACCORDION
       ===================================================== */

    function initialiseFAQ() {

        if (!elements.faq) {

            return;

        }

        const questions = Array.from(

            elements.faq.querySelectorAll(
                "details"
            )

        );

        questions.forEach(function (question) {

            question.addEventListener(

                "toggle",

                function () {

                    if (!question.open) {

                        return;

                    }

                    questions.forEach(
                        function (other) {

                            if (

                                other !== question &&
                                other.open

                            ) {

                                other.open = false;

                            }

                        }
                    );

                }

            );

        });

    }


    /* =====================================================
       21. CORPORATE NAVIGATION
       ===================================================== */

    function centreActiveNavigation() {

        const navigation =
            elements.navigation;

        const active =
            elements.activeNavigation;

        if (!navigation || !active) {

            return;

        }

        if (

            navigation.scrollWidth <=
            navigation.clientWidth

        ) {

            return;

        }

        const navigationRect =
            navigation.getBoundingClientRect();

        const activeRect =
            active.getBoundingClientRect();

        const target =

            navigation.scrollLeft +

            activeRect.left -

            navigationRect.left -

            (

                navigation.clientWidth -
                activeRect.width

            ) / 2;

        navigation.scrollLeft =
            Math.max(0, target);

    }


    /* =====================================================
       22. IMAGE FALLBACK
       ===================================================== */

    function initialiseImageFallbacks() {

        const images = document.querySelectorAll(

            'body[data-corporate="sustainability"] main img'

        );

        images.forEach(function (image) {

            function handleError() {

                if (image.parentElement) {

                    image.parentElement.style
                        .backgroundColor = "#102D65";

                }

                image.hidden = true;

            }

            image.addEventListener(
                "error",
                handleError
            );

            if (

                image.complete &&
                image.naturalWidth === 0

            ) {

                handleError();

            }

        });

    }


    /* =====================================================
       23. EVENT LISTENERS
       ===================================================== */

    function bindEvents() {

        if (elements.form) {

            elements.form.addEventListener(

                "submit",

                handleCalculatorSubmit

            );

            elements.form.addEventListener(

                "reset",

                function (event) {

                    event.preventDefault();

                    resetCalculator();

                }

            );

        }

        if (elements.origin) {

            elements.origin.addEventListener(

                "change",

                function () {

                    populateDestinations();

                    clearFormError();

                    clearEstimate();

                }

            );

        }

        if (elements.destination) {

            elements.destination.addEventListener(

                "change",

                function () {

                    updateCabinOptions();

                    clearFormError();

                    clearEstimate();

                }

            );

        }

        document.querySelectorAll(

            'input[name="emissions-trip"]'

        ).forEach(function (radio) {

            radio.addEventListener(

                "change",

                function () {

                    populateDestinations();

                    clearFormError();

                    clearEstimate();

                }

            );

        });

        [

            elements.cabin,

            elements.passengers

        ].forEach(function (element) {

            if (element) {

                element.addEventListener(

                    "change",

                    function () {

                        clearFormError();

                        clearEstimate();

                    }

                );

            }

        });

        if (elements.retry) {

            elements.retry.addEventListener(

                "click",

                loadRouteData

            );

        }

        elements.checkboxes.forEach(
            function (checkbox) {

                checkbox.addEventListener(

                    "change",

                    function () {

                        updateChecklist(true);

                    }

                );

            }
        );

        if (elements.checklistReset) {

            elements.checklistReset.addEventListener(

                "click",

                resetChecklist

            );

        }

        window.addEventListener(

            "resize",

            centreActiveNavigation

        );

        window.addEventListener(

            "storage",

            function (event) {

                if (

                    event.key === CONFIG.storageKey ||

                    event.key === null

                ) {

                    elements.checkboxes.forEach(
                        function (checkbox) {

                            checkbox.checked = false;

                        }
                    );

                    restoreChecklist();

                    updateChecklist(false);

                }

            }

        );

    }


    /* =====================================================
       24. APPLICATION INITIALISATION
       ===================================================== */

    async function initialise() {

        if (state.initialised) {

            return;

        }

        if (

            document.body.dataset.corporate !==
            "sustainability"

        ) {

            return;

        }

        state.initialised = true;

        cacheElements();

        bindEvents();

        restoreChecklist();

        updateChecklist(false);

        initialiseFAQ();

        initialiseImageFallbacks();

        centreActiveNavigation();

        await Promise.all([

            loadFleetStatistics(),

            loadRouteData()

        ]);

        document.dispatchEvent(

            new CustomEvent(

                "velora:sustainability-ready",

                {

                    detail: {

                        routeDataLoaded:
                            state.loaded,

                        fleetDataLoaded:
                            Boolean(
                                state.fleetStatistics
                            ),

                        simulation: true

                    }

                }

            )

        );

        console.info(

            "Velora Airways: Sustainability " +
            "page initialised."

        );

    }


    /* =====================================================
       25. PUBLIC APPLICATION INTERFACE
       ===================================================== */

    window.VeloraSustainability = Object.freeze({

        calculateEmissions: calculateEmissions,

        getAvailableCabins: getAvailableCabins,

        getFleetStatistics: function () {

            return state.fleetStatistics

                ? {

                    ...state.fleetStatistics

                }

                : null;

        },

        getLastEstimate: function () {

            if (!state.lastEstimate) {

                return null;

            }

            return {

                ...state.lastEstimate,

                segments:
                    state.lastEstimate.segments.map(
                        function (segment) {

                            return {

                                ...segment

                            };

                        }
                    )

            };

        },

        getChecklistProgress: function () {

            if (!state.initialised) {

                return null;

            }

            return updateChecklist(false);

        },

        resetCalculator: resetCalculator,

        resetChecklist: resetChecklist,

        getMethodology: function () {

            return {

                emissionsFactors: {

                    ...CONFIG.emissionsFactors

                },

                cabinMultipliers: {

                    ...CONFIG.cabinMultipliers

                },

                distanceThresholds: {

                    shortHaulBelowKm: 1500,

                    mediumHaulBelowKm: 4000

                },

                unit: "kg CO2",

                returnJourneyMultiplier: 2,

                simulation: true,

                verified: false

            };

        },

        isDataLoaded: function () {

            return state.loaded;

        },

        isInitialised: function () {

            return state.initialised;

        }

    });


    /* =====================================================
       26. START APPLICATION
       ===================================================== */

    if (document.readyState === "loading") {

        document.addEventListener(

            "DOMContentLoaded",

            initialise

        );

    } else {

        initialise();

    }

})();
