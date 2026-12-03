
/* ==================================================
   VELORA AIRWAYS
   Interactive Route Network
   ================================================== */

document.addEventListener("DOMContentLoaded", () => {

    "use strict";


    /* 01. CONFIGURATION
       ============================================== */

    const CONFIG = {

        hub: "KUL",

        mapWidth: 1200,
        mapHeight: 600,

        minZoom: 1,
        maxZoom: 12,
        zoomStep: 1.5,

        pageSize: 10,

        svgNS: "http://www.w3.org/2000/svg",

        airportsURL: "data/airports.json",
        flightsURL: "data/flights.json",
        faresURL: "data/fares.json",
        aircraftURL: "data/aircraft.json"

    };


    const REGIONS = [

        {
            id: "Domestic",
            name: "Malaysia",
            description:
                "Discover the diversity of Malaysia, from vibrant cities to tropical islands and the natural wonders of Borneo."
        },

        {
            id: "Southeast Asia",
            name: "Southeast Asia",
            description:
                "Explore neighbouring countries, rich cultural traditions, lively cities and spectacular island escapes."
        },

        {
            id: "East Asia",
            name: "East Asia",
            description:
                "Experience extraordinary metropolitan destinations, historic landmarks and distinctive cultural experiences."
        },

        {
            id: "South Asia",
            name: "South Asia",
            description:
                "Discover remarkable heritage, colourful traditions, bustling cities and beautiful Indian Ocean destinations."
        },

        {
            id: "Middle East",
            name: "Middle East",
            description:
                "Journey to destinations where ancient traditions meet modern architecture and international commerce."
        },

        {
            id: "Oceania",
            name: "Oceania",
            description:
                "Explore spectacular coastlines, dynamic cities and unforgettable natural landscapes across Australia and New Zealand."
        },

        {
            id: "Europe",
            name: "Europe",
            description:
                "Discover iconic landmarks, world-renowned museums, historic streets and exceptional cultural experiences."
        }

    ];


    const DESTINATION_IMAGES = {

        NRT: "tokyo.webp",
        LHR: "london.webp",
        DXB: "dubai.webp",
        SYD: "sydney.webp",
        ICN: "seoul.webp",
        SIN: "singapore.webp"

    };


    /* 02. APPLICATION STATE
       ============================================== */

    const state = {

        airports: [],
        flights: [],
        aircraft: [],
        fares: {},

        hub: null,
        routes: [],

        region: "all",
        selectedCode: "KUL",

        showRoutes: true,
        showLabels: true,

        zoom: 1,
        translateX: 0,
        translateY: 0,

        directorySearch: "",
        directoryRegion: "all",
        directorySort: "region",
        visibleRows: CONFIG.pageSize,

        markers: new Map(),
        routeElements: new Map(),
        labels: new Map(),

        dragging: false,
        dragMoved: false,
        pointerId: null,
        dragStart: null,

        ready: false

    };


    /* 03. DOM UTILITIES
       ============================================== */

    const $ = id => document.getElementById(id);


    function setText(id, value) {

        const element = $(id);

        if (element) {

            element.textContent = value ?? "";

        }

    }


    function setField(root, field, value) {

        const element = root.querySelector(
            `[data-field="${field}"]`
        );

        if (element) {

            element.textContent = value ?? "";

        }

    }


    function getField(root, field) {

        return root.querySelector(
            `[data-field="${field}"]`
        );

    }


    function cloneTemplate(id) {

        return $(id)
            .content
            .firstElementChild
            .cloneNode(true);

    }


    function createSVG(tag, attributes = {}) {

        const element = document.createElementNS(
            CONFIG.svgNS,
            tag
        );

        Object.entries(attributes).forEach(
            ([name, value]) => {

                element.setAttribute(name, value);

            }
        );

        return element;

    }


    function regionName(id) {

        return REGIONS.find(
            region => region.id === id
        )?.name || id;

    }


    function formatNumber(value) {

        return new Intl.NumberFormat(
            "en-MY"
        ).format(value);

    }


    function formatMoney(value, includeCurrency = true) {

        if (!Number.isFinite(value)) {

            return "—";

        }

        const formatted = new Intl.NumberFormat(
            "en-MY",
            {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            }
        ).format(value);

        return includeCurrency
            ? `MYR ${formatted}`
            : formatted;

    }


    function formatDuration(minutes) {

        if (!Number.isFinite(minutes) || minutes <= 0) {

            return "—";

        }

        const total = Math.round(minutes);

        const hours = Math.floor(total / 60);

        const remaining = total % 60;

        return [

            hours ? `${hours}h` : "",

            remaining ? `${remaining}m` : ""

        ].filter(Boolean).join(" ");

    }


    function formatDurationRange(route) {

        if (route.minDuration === route.maxDuration) {

            return formatDuration(route.minDuration);

        }

        return (

            `${formatDuration(route.minDuration)} – ` +

            `${formatDuration(route.maxDuration)}`

        );

    }


    function destinationURL(code) {

        return `destination.html?code=${encodeURIComponent(code)}`;

    }


    function bookingURL(code) {

        const params = new URLSearchParams({

            origin: CONFIG.hub,

            destination: code,

            trip: "return",

            cabin: "economy",

            passengers: "1"

        });

        return `book.html?${params.toString()}`;

    }


    function scrollToMap() {

        const reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

        $("interactive-network").scrollIntoView({

            behavior: reducedMotion ? "instant" : "smooth",

            block: "start"

        });

    }


    /* 04. DATABASE LOADING
       ============================================== */

    async function fetchJSON(url) {

        const response = await fetch(url);

        if (!response.ok) {

            throw new Error(`Unable to load ${url}`);

        }

        return response.json();

    }


    async function loadDatabases() {

        const [

            airports,
            flights,
            fares,
            aircraft

        ] = await Promise.all([

            fetchJSON(CONFIG.airportsURL),

            fetchJSON(CONFIG.flightsURL),

            fetchJSON(CONFIG.faresURL),

            fetchJSON(CONFIG.aircraftURL)

        ]);


        if (

            !Array.isArray(airports) ||

            !Array.isArray(flights) ||

            !Array.isArray(aircraft) ||

            !fares?.routeFares

        ) {

            throw new Error(
                "Invalid route network database."
            );

        }


        state.airports = airports;

        state.flights = flights;

        state.fares = fares;

        state.aircraft = aircraft;


        state.hub = airports.find(
            airport => airport.code === CONFIG.hub
        );


        if (!state.hub) {

            throw new Error(
                "The primary hub could not be found."
            );

        }

    }


    /* 05. ROUTE DATA PROCESSING
       ============================================== */

    function getWeeklyFrequency(flights) {

        return flights.reduce((total, flight) => {

            const days = Array.isArray(
                flight.operatingDays
            )

                ? flight.operatingDays

                : [];


            const validDays = days

                .map(Number)

                .filter(day =>

                    Number.isInteger(day) &&

                    day >= 1 && day <= 7

                );


            return total + new Set(validDays).size;

        }, 0);

    }


    function getAircraftNames(flights) {

        const ids = [

            ...new Set(
                flights.map(flight => flight.aircraftId)
            )

        ].filter(Boolean);


        return ids.map(id => {

            return state.aircraft.find(
                aircraft => aircraft.id === id
            )?.name || id;

        });

    }


    function buildRoutes() {

        state.routes = state.airports

            .filter(airport =>

                airport.code !== CONFIG.hub

            )

            .map(airport => {

                const flights = state.flights.filter(
                    flight =>

                        flight.origin === CONFIG.hub &&

                        flight.destination === airport.code
                );


                const durations = flights

                    .map(flight => Number(
                        flight.durationMinutes
                    ))

                    .filter(value =>

                        Number.isFinite(value) && value > 0

                    );


                const distances = flights

                    .map(flight => Number(
                        flight.distanceKm
                    ))

                    .filter(value =>

                        Number.isFinite(value) && value > 0

                    );


                const rawFare =
                    state.fares.routeFares[airport.code];


                const fare = rawFare == null

                    ? NaN

                    : Number(rawFare);


                return {

                    airport,

                    code: airport.code,

                    city: airport.city,

                    country: airport.country,

                    region: airport.region,

                    flights,

                    frequency: getWeeklyFrequency(flights),

                    minDuration: durations.length

                        ? Math.min(...durations)

                        : NaN,

                    maxDuration: durations.length

                        ? Math.max(...durations)

                        : NaN,

                    distance: distances.length

                        ? distances[0]

                        : NaN,

                    aircraftNames: getAircraftNames(flights),

                    fare

                };

            })

            .filter(route => route.flights.length > 0);


        if (!state.routes.length) {

            throw new Error(
                "No scheduled routes were found."
            );

        }

    }


    function getRoute(code) {

        return state.routes.find(
            route => route.code === code
        );

    }


    /* 06. NETWORK STATISTICS
       ============================================== */

    function renderStatistics() {

        const totalFrequency = state.routes.reduce(

            (total, route) => total + route.frequency,

            0

        );


        const totalAircraft = state.aircraft.reduce(

            (total, aircraft) =>

                total + (Number(aircraft.fleetCount) || 0),

            0

        );


        const totalRegions = new Set(

            state.routes.map(route => route.region)

        ).size;


        setText(

            "network-total-destinations",

            state.routes.length

        );


        setText(

            "network-total-regions",

            totalRegions

        );


        setText(

            "network-weekly-departures",

            formatNumber(totalFrequency)

        );


        setText(

            "network-total-aircraft",

            formatNumber(totalAircraft)

        );


        setText(

            "network-hub-destinations",

            state.routes.length

        );

    }


    /* 07. GEOGRAPHIC PROJECTION
       ============================================== */

    function project(longitude, latitude) {

        return {

            x: (Number(longitude) + 180)

                / 360 * CONFIG.mapWidth,

            y: (90 - Number(latitude))

                / 180 * CONFIG.mapHeight

        };

    }


    function airportPosition(airport) {

        return project(

            airport.longitude,

            airport.latitude

        );

    }


    /* 08. FLIGHT ROUTE PATHS
       ============================================== */

    function createRoutePath(route) {

        const start = airportPosition(state.hub);

        const end = airportPosition(route.airport);


        const distance = Math.hypot(

            end.x - start.x,

            end.y - start.y

        );


        const curvature = Math.min(

            110,

            Math.max(8, distance * 0.23)

        );


        const controlX = (start.x + end.x) / 2;

        const controlY = (start.y + end.y) / 2

            - curvature;


        const path = createSVG("path", {

            d: [

                `M ${start.x} ${start.y}`,

                `Q ${controlX} ${controlY}`,

                `${end.x} ${end.y}`

            ].join(" "),

            class: "network-route",

            "data-code": route.code

        });


        state.routeElements.set(route.code, path);

        return path;

    }


    /* 09. AIRPORT MARKERS
       ============================================== */

    function createMarker(airport) {

        const position = airportPosition(airport);

        const isHub = airport.code === CONFIG.hub;


        const marker = createSVG("g", {

            class: isHub

                ? "network-marker is-hub"

                : "network-marker",

            transform:

                `translate(${position.x} ${position.y})`,

            tabindex: "0",

            role: "button",

            "aria-label":

                `${airport.city}, ${airport.code}`,

            "aria-pressed": "false",

            "data-code": airport.code

        });


        const title = createSVG("title");

        title.textContent =

            `${airport.city} (${airport.code})`;


        const hit = createSVG("circle", {

            class: "network-marker-hit",

            r: isHub ? 16 : 12

        });


        const halo = createSVG("circle", {

            class: "network-marker-halo",

            r: isHub ? 12 : 9

        });


        const dot = createSVG("circle", {

            class: "network-marker-dot",

            r: isHub ? 6.5 : 4.2

        });


        marker.append(title, hit, halo, dot);


        marker.addEventListener("click", event => {

            event.stopPropagation();

            if (!state.dragMoved) {

                selectAirport(airport.code);

            }

        });


        marker.addEventListener("keydown", event => {

            if (

                event.key === "Enter" ||

                event.key === " "

            ) {

                event.preventDefault();

                selectAirport(airport.code);

            }

        });


        state.markers.set(airport.code, marker);

        return marker;

    }


    /* 10. AIRPORT LABELS
       ============================================== */

    function createLabel(airport) {

        const position = airportPosition(airport);

        const isHub = airport.code === CONFIG.hub;


        const label = createSVG("text", {

            x: position.x + 8,

            y: position.y - 8,

            class: isHub

                ? "network-map-label is-hub"

                : "network-map-label",

            "data-code": airport.code

        });


        label.textContent = airport.code;


        state.labels.set(airport.code, label);

        return label;

    }


    /* 11. BUILD INTERACTIVE MAP
       ============================================== */

    function buildMap() {

        const routeLayer = $("network-route-layer");

        const markerLayer = $("network-marker-layer");

        const labelLayer = $("network-label-layer");


        routeLayer.replaceChildren();

        markerLayer.replaceChildren();

        labelLayer.replaceChildren();


        state.markers.clear();

        state.routeElements.clear();

        state.labels.clear();


        state.routes.forEach(route => {

            routeLayer.appendChild(

                createRoutePath(route)

            );


            markerLayer.appendChild(

                createMarker(route.airport)

            );


            labelLayer.appendChild(

                createLabel(route.airport)

            );

        });


        markerLayer.appendChild(

            createMarker(state.hub)

        );


        labelLayer.appendChild(

            createLabel(state.hub)

        );


        updateMapVisibility();

        applyMapTransform();

    }


    /* 12. MAP VISIBILITY AND FILTERS
       ============================================== */

    function getVisibleRoutes() {

        if (state.region === "all") {

            return state.routes;

        }

        return state.routes.filter(

            route => route.region === state.region

        );

    }


    function updateMapVisibility() {

        const visibleRoutes = getVisibleRoutes();


        const visibleCodes = new Set(

            visibleRoutes.map(route => route.code)

        );


        state.routes.forEach(route => {

            const visible = visibleCodes.has(route.code);


            const marker = state.markers.get(route.code);

            const label = state.labels.get(route.code);

            const path = state.routeElements.get(route.code);


            [marker, label, path].forEach(element => {

                if (element) {

                    element.classList.toggle(

                        "is-hidden",

                        !visible

                    );

                }

            });


            if (marker) {

                marker.setAttribute(

                    "tabindex",

                    visible ? "0" : "-1"

                );

            }

        });


        $("network-route-layer").classList.toggle(

            "is-hidden",

            !state.showRoutes

        );


        $("network-label-layer").classList.toggle(

            "is-hidden",

            !state.showLabels

        );


        setText(

            "network-map-count",

            state.region === "all"

                ? `Showing all ${visibleRoutes.length} destinations`

                : `Showing ${visibleRoutes.length} destinations in ${regionName(state.region)}`

        );


        updateSelectedStyles();

        updateLabelVisibility();

    }


    function setRegion(region, focusMap = true) {

        if (

            region !== "all" &&

            !REGIONS.some(item => item.id === region)

        ) {

            return;

        }


        state.region = region;


        document.querySelectorAll(

            "#network-region-filters [data-region]"

        ).forEach(button => {

            const active =

                button.dataset.region === region;


            button.classList.toggle("is-active", active);


            button.setAttribute(

                "aria-pressed",

                String(active)

            );

        });


        const selectedRoute = getRoute(

            state.selectedCode

        );


        if (

            selectedRoute &&

            region !== "all" &&

            selectedRoute.region !== region

        ) {

            selectAirport(CONFIG.hub);

        }


        updateMapVisibility();


        if (focusMap) {

            if (region === "all") {

                resetMap();

            } else {

                fitRegion(region);

            }

        }

    }


    /* 13. AIRPORT SELECTION STYLES
       ============================================== */

    function updateSelectedStyles() {

        const hasSelectedDestination =

            state.selectedCode !== CONFIG.hub;


        state.markers.forEach((marker, code) => {

            const selected = code === state.selectedCode;


            marker.classList.toggle(

                "is-selected",

                selected

            );


            marker.classList.toggle(

                "is-muted",

                hasSelectedDestination &&

                !selected &&

                code !== CONFIG.hub

            );


            marker.setAttribute(

                "aria-pressed",

                String(selected)

            );

        });


        state.routeElements.forEach((path, code) => {

            const selected = code === state.selectedCode;


            path.classList.toggle(

                "is-selected",

                selected

            );


            path.classList.toggle(

                "is-muted",

                hasSelectedDestination && !selected

            );


            if (selected) {

                $("network-route-layer").appendChild(path);

            }

        });


        state.labels.forEach((label, code) => {

            label.classList.toggle(

                "is-selected",

                code === state.selectedCode

            );


            label.classList.toggle(

                "is-muted",

                hasSelectedDestination &&

                code !== state.selectedCode &&

                code !== CONFIG.hub

            );

        });

    }


    /* 14. LABEL CLUTTER MANAGEMENT
       ============================================== */

    function updateLabelVisibility() {

        const visibleCodes = new Set(

            getVisibleRoutes().map(route => route.code)

        );


        const occupied = [];


        const priorityCodes = [

            CONFIG.hub,

            state.selectedCode,

            ...visibleCodes

        ];


        const uniqueCodes = [...new Set(priorityCodes)];


        state.labels.forEach(label => {

            label.style.visibility = "hidden";

        });


        uniqueCodes.forEach(code => {

            if (

                code !== CONFIG.hub &&

                !visibleCodes.has(code)

            ) {

                return;

            }


            const label = state.labels.get(code);

            if (!label) return;


            const x = Number(label.getAttribute("x"));

            const y = Number(label.getAttribute("y"));


            const screenX = x * state.zoom;

            const screenY = y * state.zoom;


            const important =

                code === CONFIG.hub ||

                code === state.selectedCode;


            const overlaps = occupied.some(point =>

                Math.abs(point.x - screenX) < 38 &&

                Math.abs(point.y - screenY) < 18

            );


            if (!overlaps || important) {

                label.style.visibility = "visible";


                occupied.push({

                    x: screenX,

                    y: screenY

                });

            }

        });

    }


    /* 15. DESTINATION INFORMATION PANEL
       ============================================== */

    function renderHubPanel() {

        $("network-hub-panel").hidden = false;

        $("network-selected-panel").hidden = true;

    }


    function renderDestinationPanel(route) {

        $("network-hub-panel").hidden = true;

        $("network-selected-panel").hidden = false;


        setText(

            "network-selected-region",

            regionName(route.region)

        );


        setText("network-selected-code", route.code);

        setText("network-selected-city", route.city);

        setText("network-selected-country", route.country);

        setText(

            "network-selected-airport",

            route.airport.name

        );


        setText(

            "network-selected-route-code",

            route.code

        );


        setText(

            "network-selected-duration",

            formatDurationRange(route)

        );


        setText(

            "network-selected-frequency",

            formatNumber(route.frequency)

        );


        setText(

            "network-selected-distance",

            Number.isFinite(route.distance)

                ? `${formatNumber(route.distance)} km`

                : "—"

        );


        setText(

            "network-selected-aircraft",

            route.aircraftNames.join(" · ") || "—"

        );


        setText(

            "network-selected-price",

            formatMoney(route.fare)

        );


        $("network-selected-book").href =

            bookingURL(route.code);


        $("network-selected-explore").href =

            destinationURL(route.code);


        renderDestinationImage(route);

    }


    function renderDestinationImage(route) {

        const image = $("network-selected-image");

        const plane = $("network-selected-plane");


        image.onload = null;

        image.onerror = null;

        image.hidden = true;

        plane.hidden = false;

        image.removeAttribute("src");


        const filename = DESTINATION_IMAGES[route.code];


        if (!filename) {

            return;

        }


        const requestedCode = route.code;


        image.onload = () => {

            if (state.selectedCode === requestedCode) {

                image.hidden = false;

                plane.hidden = true;

            }

        };


        image.onerror = () => {

            image.hidden = true;

            plane.hidden = false;

        };


        image.alt = `Scenic view of ${route.city}`;


        image.src =

            `assets/images/destinations/${filename}`;

    }


    /* 16. SELECT AIRPORT
       ============================================== */

    function selectAirport(code) {

        if (code === CONFIG.hub) {

            state.selectedCode = CONFIG.hub;

            renderHubPanel();

        } else {

            const route = getRoute(code);

            if (!route) return;


            state.selectedCode = code;

            renderDestinationPanel(route);

        }


        updateSelectedStyles();

        updateLabelVisibility();

    }


    /* 17. MAP TRANSFORMATION
       ============================================== */

    function clamp(value, min, max) {

        return Math.min(max, Math.max(min, value));

    }


    function constrainTranslation() {

        const minX =

            CONFIG.mapWidth * (1 - state.zoom);


        const minY =

            CONFIG.mapHeight * (1 - state.zoom);


        state.translateX = clamp(

            state.translateX,

            minX,

            0

        );


        state.translateY = clamp(

            state.translateY,

            minY,

            0

        );

    }


    function applyMapTransform() {

        constrainTranslation();


        $("network-map-transform").setAttribute(

            "transform",

            `translate(${state.translateX} ${state.translateY}) scale(${state.zoom})`

        );


        state.markers.forEach(marker => {

            const isHub = marker.classList.contains(

                "is-hub"

            );


            marker.querySelector(

                ".network-marker-dot"

            ).setAttribute(

                "r",

                (isHub ? 6.5 : 4.2) / state.zoom

            );


            marker.querySelector(

                ".network-marker-halo"

            ).setAttribute(

                "r",

                (isHub ? 12 : 9) / state.zoom

            );


            marker.querySelector(

                ".network-marker-hit"

            ).setAttribute(

                "r",

                (isHub ? 16 : 12) / state.zoom

            );

        });


        state.labels.forEach((label, code) => {

            const airport = state.airports.find(

                item => item.code === code

            );


            if (!airport) return;


            const position = airportPosition(airport);


            label.setAttribute(

                "x",

                position.x + 8 / state.zoom

            );


            label.setAttribute(

                "y",

                position.y - 8 / state.zoom

            );


            label.style.fontSize =

                `${(code === CONFIG.hub ? 14 : 11) / state.zoom}px`;


            label.style.strokeWidth =

                `${3 / state.zoom}px`;

        });


        setText(

            "network-zoom-level",

            `${Math.round(state.zoom * 100)}%`

        );


        $("network-zoom-in").disabled =

            state.zoom >= CONFIG.maxZoom - 0.001;


        $("network-zoom-out").disabled =

            state.zoom <= CONFIG.minZoom + 0.001;


        updateLabelVisibility();

    }


    /* 18. ZOOM CONTROLS
       ============================================== */

    function zoomAt(

        requestedZoom,

        centreX = CONFIG.mapWidth / 2,

        centreY = CONFIG.mapHeight / 2

    ) {

        const newZoom = clamp(

            requestedZoom,

            CONFIG.minZoom,

            CONFIG.maxZoom

        );


        const ratio = newZoom / state.zoom;


        state.translateX = centreX -

            (centreX - state.translateX) * ratio;


        state.translateY = centreY -

            (centreY - state.translateY) * ratio;


        state.zoom = newZoom;


        applyMapTransform();

    }


    function resetMap() {

        state.zoom = 1;

        state.translateX = 0;

        state.translateY = 0;

        applyMapTransform();

    }


    function centreMap(x, y, zoom) {

        state.zoom = clamp(

            zoom,

            CONFIG.minZoom,

            CONFIG.maxZoom

        );


        state.translateX =

            CONFIG.mapWidth / 2 - x * state.zoom;


        state.translateY =

            CONFIG.mapHeight / 2 - y * state.zoom;


        applyMapTransform();

    }


    /* 19. AUTOMATIC REGIONAL ZOOM
       ============================================== */

    function fitRegion(region) {

        const airports = state.routes

            .filter(route => route.region === region)

            .map(route => route.airport);


        if (!airports.length) {

            resetMap();

            return;

        }


        const positions = airports.map(

            airportPosition

        );


        const minX = Math.min(

            ...positions.map(point => point.x)

        );


        const maxX = Math.max(

            ...positions.map(point => point.x)

        );


        const minY = Math.min(

            ...positions.map(point => point.y)

        );


        const maxY = Math.max(

            ...positions.map(point => point.y)

        );


        const width = Math.max(maxX - minX, 25);

        const height = Math.max(maxY - minY, 25);


        const zoom = Math.min(

            CONFIG.mapWidth / (width * 1.8),

            CONFIG.mapHeight / (height * 1.8),

            8

        );


        centreMap(

            (minX + maxX) / 2,

            (minY + maxY) / 2,

            zoom

        );

    }


    function focusAirport(code) {

        const airport = state.airports.find(

            item => item.code === code

        );


        if (!airport) return;


        if (

            code !== CONFIG.hub &&

            state.region !== "all" &&

            airport.region !== state.region

        ) {

            setRegion("all", false);

        }


        const position = airportPosition(airport);


        selectAirport(code);


        centreMap(

            position.x,

            position.y,

            Math.max(state.zoom, 5)

        );


        scrollToMap();


        const marker = state.markers.get(code);


        if (marker) {

            marker.focus({ preventScroll: true });

        }

    }


    /* 20. POINTER COORDINATE CONVERSION
       ============================================== */

    function getSVGPoint(event) {

        const svg = $("network-map");

        const point = svg.createSVGPoint();


        point.x = event.clientX;

        point.y = event.clientY;


        const matrix = svg.getScreenCTM();


        return matrix

            ? point.matrixTransform(matrix.inverse())

            : point;

    }


    /* 21. MAP DRAGGING
       ============================================== */

    function initialiseMapDragging() {

        const svg = $("network-map");


        svg.addEventListener("pointerdown", event => {

            if (!state.ready) return;


            if (

                event.pointerType === "mouse" &&

                event.button !== 0

            ) {

                return;

            }


            state.dragMoved = false;


            if (event.target.closest(".network-marker")) {

                return;

            }


            if (state.zoom <= 1) return;


            state.dragging = true;

            state.pointerId = event.pointerId;


            const point = getSVGPoint(event);


            state.dragStart = {

                x: point.x,

                y: point.y,

                translateX: state.translateX,

                translateY: state.translateY

            };


            svg.setPointerCapture(event.pointerId);

            svg.classList.add("is-dragging");

        });


        svg.addEventListener("pointermove", event => {

            if (

                !state.dragging ||

                event.pointerId !== state.pointerId

            ) {

                return;

            }


            const point = getSVGPoint(event);


            const deltaX = point.x - state.dragStart.x;

            const deltaY = point.y - state.dragStart.y;


            if (Math.hypot(deltaX, deltaY) > 3) {

                state.dragMoved = true;

            }


            state.translateX =

                state.dragStart.translateX + deltaX;


            state.translateY =

                state.dragStart.translateY + deltaY;


            applyMapTransform();

        });


        function endDrag(event) {

            if (event.pointerId !== state.pointerId) {

                return;

            }


            state.dragging = false;

            state.pointerId = null;

            state.dragStart = null;


            svg.classList.remove("is-dragging");


            if (svg.hasPointerCapture(event.pointerId)) {

                svg.releasePointerCapture(event.pointerId);

            }

        }


        svg.addEventListener("pointerup", endDrag);

        svg.addEventListener("pointercancel", endDrag);

        svg.addEventListener("lostpointercapture", endDrag);


        svg.addEventListener("wheel", event => {

            if (!state.ready || !event.ctrlKey) return;


            event.preventDefault();


            const point = getSVGPoint(event);


            const factor = event.deltaY < 0

                ? 1.2

                : 1 / 1.2;


            zoomAt(

                state.zoom * factor,

                point.x,

                point.y

            );

        }, { passive: false });

    }


    /* 22. REGIONAL NETWORK CARDS
       ============================================== */

    function renderRegionCards() {

        const container = $("network-region-grid");

        const fragment = document.createDocumentFragment();


        REGIONS.forEach((region, index) => {

            const routes = state.routes.filter(

                route => route.region === region.id

            );


            const frequency = routes.reduce(

                (total, route) => total + route.frequency,

                0

            );


            const card = cloneTemplate(

                "network-region-template"

            );


            setField(

                card,

                "region-number",

                String(index + 1).padStart(2, "0")

            );


            setField(card, "region", region.name);

            setField(card, "description", region.description);

            setField(card, "destinations", routes.length);

            setField(

                card,

                "frequency",

                formatNumber(frequency)

            );


            setField(

                card,

                "cities",

                routes.map(route => route.city).join(" · ")

            );


            const button = getField(card, "map-button");


            button.setAttribute(

                "aria-label",

                `Explore ${region.name} on the route map`

            );


            button.addEventListener("click", () => {

                setRegion(region.id);

                scrollToMap();

            });


            fragment.appendChild(card);

        });


        container.replaceChildren(fragment);

    }


    /* 23. DIRECTORY SEARCH AND FILTERING
       ============================================== */

    function getDirectoryRoutes() {

        const search = state.directorySearch

            .trim()

            .toLowerCase();


        let routes = state.routes.filter(route => {

            const regionMatches =

                state.directoryRegion === "all" ||

                route.region === state.directoryRegion;


            const searchableText = [

                route.code,

                route.city,

                route.country,

                route.airport.name,

                route.region,

                regionName(route.region)

            ].join(" ").toLowerCase();


            return regionMatches &&

                searchableText.includes(search);

        });


        const regionOrder = REGIONS.map(

            region => region.id

        );


        const sortNumber = value =>

            Number.isFinite(value) ? value : Infinity;


        routes.sort((a, b) => {

            switch (state.directorySort) {

                case "city":

                    return a.city.localeCompare(b.city);


                case "duration":

                    return sortNumber(a.minDuration) -

                        sortNumber(b.minDuration);


                case "frequency":

                    return b.frequency - a.frequency;


                case "price":

                    return sortNumber(a.fare) -

                        sortNumber(b.fare);


                default:

                    return (

                        regionOrder.indexOf(a.region) -

                        regionOrder.indexOf(b.region)

                    ) || a.city.localeCompare(b.city);

            }

        });


        return routes;

    }


    /* 24. DIRECTORY TABLE ROWS
       ============================================== */

    function createDirectoryRow(route) {

        const row = cloneTemplate(

            "network-route-row-template"

        );


        setField(row, "code", route.code);

        setField(row, "city", route.city);

        setField(row, "country", route.country);


        setField(

            row,

            "region",

            regionName(route.region)

        );


        setField(

            row,

            "duration",

            formatDurationRange(route)

        );


        setField(

            row,

            "frequency",

            formatNumber(route.frequency)

        );


        setField(

            row,

            "price",

            formatMoney(route.fare, false)

        );


        const mapButton = getField(row, "map-button");

        const exploreLink = getField(row, "explore-link");


        mapButton.setAttribute(

            "aria-label",

            `Show ${route.city} on the route map`

        );


        mapButton.addEventListener("click", () => {

            focusAirport(route.code);

        });


        exploreLink.href = destinationURL(route.code);


        exploreLink.setAttribute(

            "aria-label",

            `Explore ${route.city}`

        );


        return row;

    }


    /* 25. RENDER ROUTE DIRECTORY
       ============================================== */

    function renderDirectory() {

        const routes = getDirectoryRoutes();


        const visible = routes.slice(

            0,

            state.visibleRows

        );


        const fragment = document.createDocumentFragment();


        visible.forEach(route => {

            fragment.appendChild(

                createDirectoryRow(route)

            );

        });


        $("network-route-table-body")

            .replaceChildren(fragment);


        const hasResults = routes.length > 0;


        $("network-table-wrapper").hidden = !hasResults;

        $("network-directory-empty").hidden = hasResults;


        $("network-directory-load-more").hidden =

            visible.length >= routes.length;


        $("network-directory-reset").hidden =

            !state.directorySearch &&

            state.directoryRegion === "all" &&

            state.directorySort === "region";


        setText(

            "network-directory-count",

            hasResults

                ? `Showing ${visible.length} of ${routes.length} routes`

                : "No matching routes"

        );

    }


    function resetDirectory() {

        state.directorySearch = "";

        state.directoryRegion = "all";

        state.directorySort = "region";

        state.visibleRows = CONFIG.pageSize;


        $("network-search").value = "";

        $("network-directory-filter").value = "all";

        $("network-directory-sort").value = "region";


        renderDirectory();

    }


    /* 26. MAP EVENT LISTENERS
       ============================================== */

    function initialiseMapControls() {

        document.querySelectorAll(

            "#network-region-filters [data-region]"

        ).forEach(button => {

            button.addEventListener("click", () => {

                if (!state.ready) return;

                setRegion(button.dataset.region);

            });

        });


        $("network-zoom-in").addEventListener(

            "click",

            () => {

                if (!state.ready) return;

                zoomAt(state.zoom * CONFIG.zoomStep);

            }

        );


        $("network-zoom-out").addEventListener(

            "click",

            () => {

                if (!state.ready) return;

                zoomAt(state.zoom / CONFIG.zoomStep);

            }

        );


        $("network-reset-map").addEventListener(

            "click",

            resetMap

        );


        $("network-toggle-routes").addEventListener(

            "click",

            () => {

                state.showRoutes = !state.showRoutes;


                $("network-toggle-routes").setAttribute(

                    "aria-pressed",

                    String(state.showRoutes)

                );


                updateMapVisibility();

            }

        );


        $("network-toggle-labels").addEventListener(

            "click",

            () => {

                state.showLabels = !state.showLabels;


                $("network-toggle-labels").setAttribute(

                    "aria-pressed",

                    String(state.showLabels)

                );


                updateMapVisibility();

            }

        );


        $("network-clear-selection").addEventListener(

            "click",

            () => {

                setRegion("all");

                selectAirport(CONFIG.hub);

            }

        );


        initialiseMapDragging();

    }


    /* 27. DIRECTORY EVENT LISTENERS
       ============================================== */

    function initialiseDirectoryControls() {

        $("network-search").addEventListener(

            "input",

            event => {

                if (!state.ready) return;


                state.directorySearch = event.target.value;

                state.visibleRows = CONFIG.pageSize;


                renderDirectory();

            }

        );


        $("network-directory-filter").addEventListener(

            "change",

            event => {

                if (!state.ready) return;


                state.directoryRegion = event.target.value;

                state.visibleRows = CONFIG.pageSize;


                renderDirectory();

            }

        );


        $("network-directory-sort").addEventListener(

            "change",

            event => {

                if (!state.ready) return;


                state.directorySort = event.target.value;

                state.visibleRows = CONFIG.pageSize;


                renderDirectory();

            }

        );


        $("network-directory-load-more").addEventListener(

            "click",

            () => {

                state.visibleRows += CONFIG.pageSize;

                renderDirectory();

            }

        );


        $("network-directory-reset").addEventListener(

            "click",

            resetDirectory

        );


        $("network-empty-reset").addEventListener(

            "click",

            resetDirectory

        );

    }


    /* 28. URL PARAMETERS
       ============================================== */

    function applyURLParameters() {

        const params = new URLSearchParams(

            window.location.search

        );


        const region = params.get("region");

        const code = String(

            params.get("code") || ""

        ).toUpperCase();


        if (

            region &&

            REGIONS.some(item => item.id === region)

        ) {

            setRegion(region);

        }


        const route = getRoute(code);


        if (route) {

            setRegion(route.region);

            selectAirport(route.code);


            const position = airportPosition(route.airport);


            centreMap(

                position.x,

                position.y,

                Math.max(state.zoom, 5)

            );

        }

    }


    /* 29. PAGE STATES
       ============================================== */

    function showLoading() {

        state.ready = false;


        $("network-loading").hidden = false;

        $("network-error").hidden = true;

        $("network-map-interface").hidden = true;

        $("network-table-wrapper").hidden = true;

        $("network-directory-empty").hidden = true;

        $("network-directory-load-more").hidden = true;


        setText(

            "network-directory-count",

            "Loading routes..."

        );

    }


    function showInterface() {

        state.ready = true;


        $("network-loading").hidden = true;

        $("network-error").hidden = true;

        $("network-map-interface").hidden = false;

    }


    function showError(error) {

        state.ready = false;


        $("network-loading").hidden = true;

        $("network-map-interface").hidden = true;

        $("network-error").hidden = false;

        $("network-table-wrapper").hidden = true;

        $("network-directory-load-more").hidden = true;


        setText(

            "network-error-message",

            "The route network could not be loaded. Please try again."

        );


        setText(

            "network-directory-count",

            "Route directory unavailable"

        );


        const message = document.createElement("p");

        message.className = "text-muted";

        message.textContent =

            "Regional network information is temporarily unavailable.";


        $("network-region-grid").replaceChildren(message);


        console.error(

            "Velora route network:",

            error

        );

    }


    /* 30. INITIALISE ROUTE NETWORK
       ============================================== */

    async function initialiseNetwork() {

        showLoading();


        try {

            await loadDatabases();

            buildRoutes();


            state.region = "all";

            state.selectedCode = CONFIG.hub;

            state.showRoutes = true;

            state.showLabels = true;

            state.zoom = 1;

            state.translateX = 0;

            state.translateY = 0;


            $("network-toggle-routes").setAttribute(

                "aria-pressed",

                "true"

            );


            $("network-toggle-labels").setAttribute(

                "aria-pressed",

                "true"

            );


            renderStatistics();

            buildMap();

            renderHubPanel();

            renderRegionCards();

            resetDirectory();

            setRegion("all", false);

            showInterface();

            applyURLParameters();


        } catch (error) {

            showError(error);

        }

    }


    /* 31. START APPLICATION
       ============================================== */

    initialiseMapControls();

    initialiseDirectoryControls();


    $("network-retry").addEventListener(

        "click",

        initialiseNetwork

    );


    initialiseNetwork();

});
