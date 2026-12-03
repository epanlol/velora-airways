
/* =========================================================
   VELORA AIRWAYS
   INDIVIDUAL AIRCRAFT DETAILS CONTROLLER
   ========================================================= */

(function () {

    "use strict";


    /* =====================================================
       01. CONFIGURATION
       ===================================================== */

    const DATABASES = {
        aircraft: "data/aircraft.json",
        airports: "data/airports.json",
        flights: "data/flights.json"
    };

    const AIRCRAFT_ORDER = [
        "b737-max8",
        "a321neo",
        "a330-900neo",
        "b787-9",
        "b777-300er",
        "a350-1000"
    ];

    const CABIN_ORDER = [
        "first",
        "business",
        "premium-economy",
        "economy"
    ];

    const DESTINATIONS_PER_PAGE = 6;

    const DESTINATION_IMAGES = {
        DXB: "dubai.webp",
        LHR: "london.webp",
        ICN: "seoul.webp",
        SIN: "singapore.webp",
        SYD: "sydney.webp",
        NRT: "tokyo.webp"
    };


    /* =====================================================
       02. AIRCRAFT CONTENT
       ===================================================== */

    const AIRCRAFT_CONTENT = {

        "b737-max8": {

            manufacturer: "Boeing",
            category: "Narrow-body aircraft",
            label: "EFFICIENCY MEETS COMFORT",

            tagline:
                "Discover comfortable and efficient travel across our domestic and regional network.",

            heading:
                "Designed for everyday journeys.",

            description:
                "The Boeing 737 MAX 8 connects passengers across Malaysia and selected regional destinations, combining modern aircraft technology with thoughtful onboard comfort.",

            secondary:
                "Its compact single-aisle configuration makes it an important part of our short-haul network, connecting communities and bringing destinations closer together.",

            features: [
                "Single-aisle cabin configuration",
                "Economy and Business Class",
                "Domestic and regional operations",
                "Modern-generation aircraft technology"
            ],

            specifications: {
                "Manufacturer": "Boeing",
                "Aircraft family": "737 MAX",
                "Aircraft type": "Narrow-body",
                "Engine type": "CFM LEAP-1B",
                "Number of engines": "2",
                "Aircraft length": "39.5 m",
                "Wingspan": "35.9 m",
                "Indicative range": "6,480 km",
                "Cruising speed": "Mach 0.79"
            }

        },

        "a321neo": {

            manufacturer: "Airbus",
            category: "Narrow-body aircraft",
            label: "A NEW GENERATION OF REGIONAL TRAVEL",

            tagline:
                "Experience modern regional travel aboard our versatile Airbus A321neo.",

            heading:
                "More possibilities, closer connections.",

            description:
                "The Airbus A321neo brings flexibility and modern passenger comfort to our domestic and international regional services.",

            secondary:
                "With its extended single-aisle design, the aircraft supports a spacious cabin experience and connects our Kuala Lumpur hub with destinations across Asia.",

            features: [
                "Extended single-aisle configuration",
                "Economy and Business Class",
                "Flexible regional operations",
                "New-generation engine technology"
            ],

            specifications: {
                "Manufacturer": "Airbus",
                "Aircraft family": "A320neo",
                "Aircraft type": "Narrow-body",
                "Engine options": "LEAP-1A / PW1100G-JM",
                "Number of engines": "2",
                "Aircraft length": "44.5 m",
                "Wingspan": "35.8 m",
                "Indicative range": "Up to 7,400 km",
                "Cruising speed": "Mach 0.78"
            }

        },

        "a330-900neo": {

            manufacturer: "Airbus",
            category: "Wide-body aircraft",
            label: "COMFORT ACROSS CONTINENTS",

            tagline:
                "Discover a refined wide-body experience designed for longer journeys.",

            heading:
                "A more comfortable way to go further.",

            description:
                "The Airbus A330-900neo combines modern wide-body aircraft design with a comfortable passenger experience across our international network.",

            secondary:
                "Featuring three cabin classes, the aircraft offers passengers greater choice when travelling between Asia and destinations beyond the region.",

            features: [
                "Twin-aisle wide-body configuration",
                "Three distinct cabin classes",
                "International medium and long-haul services",
                "Rolls-Royce Trent 7000 engines"
            ],

            specifications: {
                "Manufacturer": "Airbus",
                "Aircraft family": "A330neo",
                "Aircraft type": "Wide-body",
                "Engine type": "Rolls-Royce Trent 7000",
                "Number of engines": "2",
                "Aircraft length": "63.7 m",
                "Wingspan": "64.0 m",
                "Indicative range": "13,300 km",
                "Cruising speed": "Mach 0.82"
            }

        },

        "b787-9": {

            manufacturer: "Boeing",
            category: "Wide-body aircraft",
            label: "THE DREAMLINER EXPERIENCE",

            tagline:
                "Experience modern long-haul travel aboard the Boeing 787-9 Dreamliner.",

            heading:
                "A new perspective on long-haul travel.",

            description:
                "The Boeing 787-9 Dreamliner brings advanced aircraft design and distinctive cabin features to our international services.",

            secondary:
                "Its composite-intensive construction, electronically dimmable windows and modern cabin environment contribute to a thoughtfully designed long-distance travel experience.",

            features: [
                "Twin-aisle wide-body configuration",
                "Three distinct cabin classes",
                "Electronically dimmable windows",
                "Composite-intensive aircraft construction"
            ],

            specifications: {
                "Manufacturer": "Boeing",
                "Aircraft family": "787 Dreamliner",
                "Aircraft type": "Wide-body",
                "Engine options": "GEnx-1B / Trent 1000",
                "Number of engines": "2",
                "Aircraft length": "62.8 m",
                "Wingspan": "60.1 m",
                "Indicative range": "14,010 km",
                "Cruising speed": "Mach 0.85"
            }

        },

        "b777-300er": {

            manufacturer: "Boeing",
            category: "Wide-body aircraft",
            label: "BUILT FOR GLOBAL CONNECTIONS",

            tagline:
                "Travel across continents aboard one of the most recognisable long-haul aircraft families.",

            heading:
                "Connecting more of the world.",

            description:
                "The Boeing 777-300ER provides substantial passenger capacity and long-range capability across our international network.",

            secondary:
                "Its spacious twin-aisle design supports three cabin classes, bringing passengers a choice of travel experiences on selected long-haul services.",

            features: [
                "High-capacity wide-body configuration",
                "Three distinct cabin classes",
                "Long-haul international operations",
                "General Electric GE90 engines"
            ],

            specifications: {
                "Manufacturer": "Boeing",
                "Aircraft family": "777",
                "Aircraft type": "Wide-body",
                "Engine type": "GE90-115B",
                "Number of engines": "2",
                "Aircraft length": "73.9 m",
                "Wingspan": "64.8 m",
                "Indicative range": "13,650 km",
                "Cruising speed": "Mach 0.84"
            }

        },

        "a350-1000": {

            manufacturer: "Airbus",
            category: "Flagship aircraft",
            label: "THE VELORA AIRWAYS FLAGSHIP",

            tagline:
                "Discover our most distinguished aircraft, where innovation meets exceptional hospitality.",

            heading:
                "The pinnacle of the Velora experience.",

            description:
                "The Airbus A350-1000 represents the flagship of the Velora Airways fleet, bringing advanced wide-body aircraft design to our premium international services.",

            secondary:
                "As the only aircraft in our fleet featuring all four cabin classes, including our exclusive First Class, the A350-1000 embodies our commitment to elevating every journey.",

            features: [
                "Exclusive Velora Airways First Class",
                "Four distinct cabin classes",
                "Advanced composite aircraft construction",
                "Premium long-haul international services"
            ],

            specifications: {
                "Manufacturer": "Airbus",
                "Aircraft family": "A350",
                "Aircraft type": "Wide-body",
                "Engine type": "Rolls-Royce Trent XWB-97",
                "Number of engines": "2",
                "Aircraft length": "73.8 m",
                "Wingspan": "64.8 m",
                "Indicative range": "16,100 km",
                "Cruising speed": "Mach 0.85"
            }

        }

    };


    /* =====================================================
       03. CABIN CONTENT
       ===================================================== */

    const CABIN_CONTENT = {

        economy: {

            name: "Economy Class",
            label: "COMFORT IN EVERY JOURNEY",
            image: "economy.webp",
            link: "economy.html",

            description:
                "Enjoy thoughtful comfort, complimentary meals and entertainment throughout your journey."

        },

        "premium-economy": {

            name: "Premium Economy",
            label: "A LITTLE MORE EXTRAORDINARY",
            image: "premium-economy.webp",
            link: "premium-economy.html",

            description:
                "Discover an elevated travel experience with enhanced seating comfort and additional privileges."

        },

        business: {

            name: "Business Class",
            label: "ELEVATE THE WAY YOU TRAVEL",
            image: "business.webp",
            link: "business.html",

            description:
                "Experience premium hospitality, refined dining and greater comfort throughout your journey."

        },

        first: {

            name: "First Class",
            label: "BEYOND EXCEPTIONAL",
            image: "first-class.webp",
            link: "first-class.html",

            description:
                "Discover our most exclusive cabin experience, available aboard the flagship Airbus A350-1000."

        }

    };


    /* =====================================================
       04. APPLICATION STATE
       ===================================================== */

    const state = {

        aircraftDatabase: [],
        airports: [],
        flights: [],

        aircraft: null,
        aircraftId: "",
        cabins: [],

        activeCabin: null,
        selectedSeat: null,

        routes: [],
        routeSearch: "",
        routeRegion: "all",
        visibleRoutes: DESTINATIONS_PER_PAGE,

        loading: false,
        routesLoading: false,
        observer: null

    };


    /* =====================================================
       05. DOM UTILITIES
       ===================================================== */

    function $(id) {
        return document.getElementById(id);
    }

    function setText(id, value) {

        const element = $(id);

        if (element) {

            element.textContent =
                value === null || value === undefined
                    ? "—"
                    : String(value);

        }

    }

    function setField(root, field, value) {

        const element = root.querySelector(
            '[data-field="' + field + '"]'
        );

        if (element) {

            element.textContent =
                value === null || value === undefined
                    ? "—"
                    : String(value);

        }

        return element;

    }

    function getField(root, field) {

        return root.querySelector(
            '[data-field="' + field + '"]'
        );

    }

    function show(id, visible = true) {

        const element = $(id);

        if (element) {
            element.hidden = !visible;
        }

    }

    function createIcon(name, size = "") {

        const namespace =
            "http://www.w3.org/2000/svg";

        const svg = document.createElementNS(
            namespace,
            "svg"
        );

        const use = document.createElementNS(
            namespace,
            "use"
        );

        svg.setAttribute(
            "class",
            "icon" + (size ? " " + size : "")
        );

        svg.setAttribute("aria-hidden", "true");

        use.setAttribute(
            "href",
            "assets/icons/icons.svg#" + name
        );

        svg.appendChild(use);

        return svg;

    }

    function cloneTemplate(id) {

        return $(id).content.cloneNode(true);

    }

    function formatNumber(value) {

        const number = Number(value);

        return Number.isFinite(number)
            ? number.toLocaleString("en-MY")
            : "—";

    }

    function formatDuration(minutes) {

        const total = Number(minutes);

        if (!Number.isFinite(total) || total <= 0) {
            return "—";
        }

        const hours = Math.floor(total / 60);
        const remaining = total % 60;

        return hours + "h" +
            (remaining ? " " + remaining + "m" : "");

    }

    function capitalise(value) {

        const text = String(value || "");

        return text.charAt(0).toUpperCase() +
            text.slice(1);

    }

    function scrollToSection(id) {

        const element = $(id);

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


    /* =====================================================
       06. DATABASE UTILITIES
       ===================================================== */

    async function fetchJSON(url) {

        const response = await fetch(url);

        if (!response.ok) {

            throw new Error(
                "Unable to retrieve " + url
            );

        }

        return response.json();

    }

    function normaliseDatabase(data, property) {

        if (Array.isArray(data)) {
            return data;
        }

        if (
            data &&
            Array.isArray(data[property])
        ) {
            return data[property];
        }

        throw new Error(
            "Invalid " + property + " database."
        );

    }

    function normaliseCabinId(value) {

        const id = String(value || "")
            .trim()
            .toLowerCase()
            .replace(/[\s_]+/g, "-");

        const aliases = {
            "economy-class": "economy",
            "premium-economy-class": "premium-economy",
            "business-class": "business",
            "first-class": "first"
        };

        return aliases[id] || id;

    }

    function getAircraftCabins(aircraft) {

        if (!aircraft || !aircraft.cabins) {
            return [];
        }

        let cabins;

        if (Array.isArray(aircraft.cabins)) {

            cabins = aircraft.cabins;

        } else {

            cabins = Object.entries(
                aircraft.cabins
            ).map(function ([id, cabin]) {

                return {
                    ...cabin,
                    id: cabin.id || id
                };

            });

        }

        return cabins.map(function (cabin) {

            const id = normaliseCabinId(
                cabin.id ||
                cabin.class ||
                cabin.name
            );

            return {
                ...cabin,
                id: id,
                seats: Number(
                    cabin.seats ??
                    cabin.seatCount ??
                    cabin.capacity ??
                    0
                )
            };

        }).filter(function (cabin) {

            return CABIN_CONTENT[cabin.id] &&
                cabin.seats > 0;

        }).sort(function (a, b) {

            return CABIN_ORDER.indexOf(a.id) -
                CABIN_ORDER.indexOf(b.id);

        });

    }

    function getAircraftContent(id) {

        return AIRCRAFT_CONTENT[id] || {

            manufacturer: "Aircraft manufacturer",
            category: "Aircraft",
            label: "THE VELORA AIRWAYS FLEET",

            tagline:
                "Discover your next journey with Velora Airways.",

            heading:
                "Discover our aircraft.",

            description:
                "Explore the aircraft configuration and available cabin experiences.",

            secondary:
                "Aircraft assignments follow our demonstration flight schedules.",

            features: [],
            specifications: {}

        };

    }

    function getAircraftName(aircraft) {

        return aircraft.name ||
            aircraft.model ||
            aircraft.id;

    }

    function getTotalSeats(aircraft) {

        const configuredTotal = Number(
            aircraft.totalSeats
        );

        if (
            Number.isFinite(configuredTotal) &&
            configuredTotal > 0
        ) {
            return configuredTotal;
        }

        return getAircraftCabins(aircraft)
            .reduce(function (total, cabin) {

                return total + cabin.seats;

            }, 0);

    }


    /* =====================================================
       07. IMAGE UTILITIES
       ===================================================== */

    function configureImage(
        image,
        source,
        alternative,
        placeholder = null
    ) {

        if (!image) {
            return;
        }

        image.hidden = true;

        if (placeholder) {
            placeholder.hidden = false;
        }

        image.alt = alternative || "";

        image.onload = function () {

            image.hidden = false;

            if (placeholder) {
                placeholder.hidden = true;
            }

        };

        image.onerror = function () {

            image.hidden = true;

            if (placeholder) {
                placeholder.hidden = false;
            }

        };

        image.src = source;

        if (
            image.complete &&
            image.naturalWidth > 0
        ) {
            image.onload();
        }

    }

    function getAircraftImage(id) {

        return "assets/images/aircraft/" +
            id + ".webp";

    }


    /* =====================================================
       08. PAGE STATES
       ===================================================== */

    function displayLoading() {

        show("aircraft-loading");
        show("aircraft-error", false);
        show("aircraft-interface", false);

    }

    function displayError(
        title,
        message,
        retry = true
    ) {

        setText("aircraft-error-title", title);
        setText("aircraft-error-message", message);

        show("aircraft-loading", false);
        show("aircraft-interface", false);
        show("aircraft-error");
        show("aircraft-retry", retry);

    }

    function displayInterface() {

        show("aircraft-loading", false);
        show("aircraft-error", false);
        show("aircraft-interface");

    }


    /* =====================================================
       09. AIRCRAFT HERO
       ===================================================== */

    function renderHero() {

        const aircraft = state.aircraft;

        const content = getAircraftContent(
            aircraft.id
        );

        const name = getAircraftName(aircraft);

        document.body.dataset.aircraft =
            aircraft.id;

        document.title =
            name + " | Our Fleet | Velora Airways";

        const description = document.querySelector(
            'meta[name="description"]'
        );

        if (description) {

            description.content =
                "Explore the " + name +
                ", its cabin configurations, seating layouts " +
                "and scheduled destinations with Velora Airways.";

        }

        setText("aircraft-name", name);

        setText(
            "aircraft-breadcrumb-name",
            name
        );

        setText(
            "aircraft-hero-label",
            content.label
        );

        setText(
            "aircraft-tagline",
            content.tagline
        );

        configureImage(
            $("aircraft-hero-image"),
            getAircraftImage(aircraft.id),
            "Illustrative photograph of the " + name
        );

    }


    /* =====================================================
       10. AIRCRAFT SWITCHER
       ===================================================== */

    function renderAircraftSwitcher() {

        const selector = $("aircraft-selector");

        selector.replaceChildren();

        const sorted = [
            ...state.aircraftDatabase
        ].sort(function (a, b) {

            return AIRCRAFT_ORDER.indexOf(a.id) -
                AIRCRAFT_ORDER.indexOf(b.id);

        });

        sorted.forEach(function (aircraft) {

            const option =
                document.createElement("option");

            option.value = aircraft.id;

            option.textContent =
                getAircraftName(aircraft);

            option.selected =
                aircraft.id === state.aircraftId;

            selector.appendChild(option);

        });

        $("aircraft-switch-button").disabled = true;

    }

    function switchAircraft() {

        const id = $("aircraft-selector").value;

        if (
            !id ||
            id === state.aircraftId
        ) {
            return;
        }

        window.location.href =
            "aircraft.html?id=" +
            encodeURIComponent(id);

    }


    /* =====================================================
       11. AIRCRAFT STATISTICS
       ===================================================== */

    function renderStatistics() {

        setText(
            "aircraft-fleet-count",
            formatNumber(state.aircraft.fleetCount)
        );

        setText(
            "aircraft-total-seats",
            formatNumber(
                getTotalSeats(state.aircraft)
            )
        );

        setText(
            "aircraft-cabin-count",
            state.cabins.length
        );

        setText(
            "aircraft-destination-count",
            "—"
        );

    }


    /* =====================================================
       12. AIRCRAFT OVERVIEW
       ===================================================== */

    function renderOverview() {

        const aircraft = state.aircraft;

        const content = getAircraftContent(
            aircraft.id
        );

        configureImage(
            $("aircraft-overview-image"),
            getAircraftImage(aircraft.id),
            getAircraftName(aircraft)
        );

        setText(
            "aircraft-overview-label",
            content.category.toUpperCase()
        );

        setText(
            "aircraft-overview-title",
            content.heading
        );

        setText(
            "aircraft-overview-description",
            content.description
        );

        setText(
            "aircraft-overview-secondary",
            content.secondary
        );

        const list = $("aircraft-overview-features");

        list.replaceChildren();

        content.features.forEach(function (feature) {

            const item =
                document.createElement("li");

            item.appendChild(
                createIcon("check-circle", "icon-sm")
            );

            const text =
                document.createElement("span");

            text.textContent = feature;

            item.appendChild(text);
            list.appendChild(item);

        });

        show(
            "aircraft-flagship-section",
            aircraft.id === "a350-1000"
        );

    }


    /* =====================================================
       13. AIRCRAFT SPECIFICATIONS
       ===================================================== */

    function appendSpecification(
        container,
        label,
        value
    ) {

        const fragment = cloneTemplate(
            "aircraft-specification-template"
        );

        setField(fragment, "label", label);
        setField(fragment, "value", value);

        container.appendChild(fragment);

    }

    function renderSpecifications() {

        const aircraft = state.aircraft;

        const content = getAircraftContent(
            aircraft.id
        );

        const technical = $(
            "aircraft-technical-specifications"
        );

        const operational = $(
            "aircraft-operational-specifications"
        );

        technical.replaceChildren();
        operational.replaceChildren();

        Object.entries(
            content.specifications
        ).forEach(function ([label, value]) {

            appendSpecification(
                technical,
                label,
                value
            );

        });

        const fleetCount =
            Number(aircraft.fleetCount) || 0;

        const seats = getTotalSeats(aircraft);

        const operationalValues = {

            "Aircraft model":
                getAircraftName(aircraft),

            "Fleet quantity":
                formatNumber(fleetCount),

            "Seats per aircraft":
                formatNumber(seats),

            "Combined fleet capacity":
                formatNumber(fleetCount * seats),

            "Available cabin classes":
                state.cabins.length,

            "Primary operating hub":
                "Kuala Lumpur (KUL)",

            "Aircraft category":
                content.category,

            "Scheduled destinations":
                "Loading..."

        };

        Object.entries(
            operationalValues
        ).forEach(function ([label, value]) {

            appendSpecification(
                operational,
                label,
                value
            );

        });

    }

    function updateOperationalRouteCount(value) {

        const rows = $(
            "aircraft-operational-specifications"
        ).querySelectorAll(
            ".aircraft-specification-row"
        );

        rows.forEach(function (row) {

            const label = row.querySelector("dt");

            if (
                label &&
                label.textContent ===
                    "Scheduled destinations"
            ) {

                row.querySelector("dd").textContent =
                    String(value);

            }

        });

    }


    /* =====================================================
       14. SEAT GROUP NORMALISATION
       ===================================================== */

    function normaliseSeatGroups(cabin) {

        let groups =
            cabin.seatGroups ||
            cabin.layout?.seatGroups ||
            cabin.layout?.groups ||
            [];

        if (typeof groups === "string") {

            groups = groups.split(
                /[\s|/,-]+/
            ).filter(Boolean);

        }

        if (!Array.isArray(groups)) {
            return [];
        }

        return groups.map(function (group) {

            let letters = group;

            if (
                group &&
                typeof group === "object" &&
                !Array.isArray(group)
            ) {

                letters =
                    group.letters ||
                    group.seats ||
                    group.columns ||
                    [];

            }

            if (typeof letters === "string") {

                letters = letters
                    .toUpperCase()
                    .match(/[A-Z]/g) || [];

            }

            if (!Array.isArray(letters)) {
                return [];
            }

            return letters.map(function (letter) {

                if (
                    letter &&
                    typeof letter === "object"
                ) {

                    letter =
                        letter.letter ||
                        letter.column ||
                        "";

                }

                return String(letter)
                    .trim()
                    .toUpperCase();

            }).filter(function (letter) {

                return /^[A-Z]$/.test(letter);

            });

        }).filter(function (group) {

            return group.length > 0;

        });

    }

    function getCabinRows(cabin) {

        const start = Number(
            cabin.startRow ??
            cabin.rowStart ??
            cabin.layout?.startRow
        );

        const end = Number(
            cabin.endRow ??
            cabin.rowEnd ??
            cabin.layout?.endRow
        );

        if (
            !Number.isInteger(start) ||
            !Number.isInteger(end) ||
            start < 1 ||
            end < start ||
            end > 150
        ) {
            return null;
        }

        return {
            start: start,
            end: end
        };

    }

    function getExcludedSeats(cabin) {

        const excluded =
            cabin.excludedSeats ||
            cabin.layout?.excludedSeats ||
            [];

        const result = new Set();

        if (!Array.isArray(excluded)) {
            return result;
        }

        excluded.forEach(function (seat) {

            if (typeof seat === "string") {

                result.add(
                    seat.trim().toUpperCase()
                );

            } else if (
                seat &&
                typeof seat === "object"
            ) {

                const number =
                    seat.number ||
                    seat.seatNumber ||
                    (
                        seat.row !== undefined &&
                        seat.letter
                            ? seat.row + seat.letter
                            : ""
                    );

                if (number) {

                    result.add(
                        String(number).toUpperCase()
                    );

                }

            }

        });

        return result;

    }

    function getCabinArrangement(cabin) {

        const groups = normaliseSeatGroups(cabin);

        if (!groups.length) {
            return "—";
        }

        return groups.map(function (group) {

            return group.length;

        }).join("–");

    }

    function getCabinRowLabel(cabin) {

        const rows = getCabinRows(cabin);

        return rows
            ? rows.start + "–" + rows.end
            : "—";

    }


    /* =====================================================
       15. CABIN CAPACITY DISTRIBUTION
       ===================================================== */

    function renderCabinDistribution() {

        const bar = $(
            "aircraft-cabin-distribution-bar"
        );

        const legend = $(
            "aircraft-cabin-distribution-legend"
        );

        bar.replaceChildren();
        legend.replaceChildren();

        const total = state.cabins.reduce(
            function (sum, cabin) {

                return sum + cabin.seats;

            },
            0
        );

        setText(
            "aircraft-cabin-total",
            formatNumber(total)
        );

        const accessibleLabels = [];

        state.cabins.forEach(function (cabin) {

            const content =
                CABIN_CONTENT[cabin.id];

            const percentage =
                total > 0
                    ? cabin.seats / total * 100
                    : 0;

            const segment =
                document.createElement("div");

            segment.className =
                "aircraft-cabin-distribution-segment";

            segment.dataset.cabin = cabin.id;

            segment.style.width =
                percentage + "%";

            segment.title =
                content.name + ": " +
                cabin.seats + " seats";

            segment.setAttribute(
                "aria-hidden",
                "true"
            );

            bar.appendChild(segment);

            const fragment = cloneTemplate(
                "aircraft-cabin-legend-template"
            );

            getField(
                fragment,
                "colour"
            ).dataset.cabin = cabin.id;

            setField(
                fragment,
                "name",
                content.name
            );

            setField(
                fragment,
                "capacity",
                formatNumber(cabin.seats) + " seats"
            );

            setField(
                fragment,
                "percentage",
                percentage.toFixed(1) + "%"
            );

            legend.appendChild(fragment);

            accessibleLabels.push(
                content.name + ": " +
                cabin.seats + " seats, " +
                percentage.toFixed(1) + " percent"
            );

        });

        bar.setAttribute(
            "aria-label",
            accessibleLabels.join("; ")
        );

        setText(
            "aircraft-cabin-introduction",
            "Explore the " +
            state.cabins.length +
            " cabin classes available aboard the " +
            getAircraftName(state.aircraft) + "."
        );

    }


    /* =====================================================
       16. CABIN CONFIGURATION CARDS
       ===================================================== */

    function renderCabinCards() {

        const grid = $("aircraft-cabin-grid");

        grid.replaceChildren();

        state.cabins.forEach(function (cabin) {

            const content =
                CABIN_CONTENT[cabin.id];

            const fragment = cloneTemplate(
                "aircraft-cabin-template"
            );

            const card = fragment.querySelector(
                ".aircraft-cabin-card"
            );

            card.dataset.cabin = cabin.id;

            configureImage(
                getField(fragment, "image"),
                "assets/images/cabins/" +
                    content.image,
                "Illustrative " + content.name + " cabin"
            );

            setField(
                fragment,
                "capacity-label",
                cabin.seats + " seats"
            );

            setField(
                fragment,
                "label",
                content.label
            );

            setField(
                fragment,
                "name",
                content.name
            );

            setField(
                fragment,
                "description",
                content.description
            );

            setField(
                fragment,
                "seats",
                formatNumber(cabin.seats)
            );

            setField(
                fragment,
                "layout",
                getCabinArrangement(cabin)
            );

            setField(
                fragment,
                "rows",
                getCabinRowLabel(cabin)
            );

            getField(
                fragment,
                "link"
            ).href = content.link;

            const seatMapButton = getField(
                fragment,
                "seat-map"
            );

            seatMapButton.addEventListener(
                "click",
                function () {

                    selectCabin(cabin.id);

                    scrollToSection(
                        "aircraft-seat-map"
                    );

                }
            );

            grid.appendChild(fragment);

        });

    }


    /* =====================================================
       17. SEAT MAP CABIN TABS
       ===================================================== */

    function renderSeatCabinTabs() {

        const tabs = $(
            "aircraft-seat-cabin-tabs"
        );

        tabs.replaceChildren();

        state.cabins.forEach(function (cabin) {

            const button =
                document.createElement("button");

            button.type = "button";

            button.dataset.cabin = cabin.id;

            button.textContent =
                CABIN_CONTENT[cabin.id].name;

            button.setAttribute(
                "aria-pressed",
                "false"
            );

            button.addEventListener(
                "click",
                function () {

                    selectCabin(cabin.id);

                }
            );

            tabs.appendChild(button);

        });

        setText(
            "seat-map-aircraft-name",
            getAircraftName(state.aircraft)
        );

    }

    function updateSeatCabinTabs() {

        const buttons = $(
            "aircraft-seat-cabin-tabs"
        ).querySelectorAll("button");

        buttons.forEach(function (button) {

            const active =
                button.dataset.cabin ===
                state.activeCabin?.id;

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


    /* =====================================================
       18. SEAT POSITION CLASSIFICATION
       ===================================================== */

    function getSeatPosition(
        groupIndex,
        seatIndex,
        groups
    ) {

        const group = groups[groupIndex];

        const firstGroup =
            groupIndex === 0;

        const lastGroup =
            groupIndex === groups.length - 1;

        const firstSeat =
            seatIndex === 0;

        const lastSeat =
            seatIndex === group.length - 1;

        if (
            (firstGroup && firstSeat) ||
            (lastGroup && lastSeat)
        ) {
            return "window";
        }

        if (
            (!firstGroup && firstSeat) ||
            (!lastGroup && lastSeat)
        ) {
            return "aisle";
        }

        return "middle";

    }


    /* =====================================================
       19. SEAT MAP ELEMENTS
       ===================================================== */

    function createRowLabel(value) {

        const label =
            document.createElement("span");

        label.className =
            "aircraft-seat-row-label";

        label.textContent = value;

        label.setAttribute(
            "aria-hidden",
            "true"
        );

        return label;

    }

    function createAisle() {

        const aisle =
            document.createElement("span");

        aisle.className =
            "aircraft-seat-aisle";

        aisle.setAttribute(
            "aria-hidden",
            "true"
        );

        return aisle;

    }

    function createSeatPlaceholder() {

        const placeholder =
            document.createElement("span");

        placeholder.className =
            "aircraft-seat-placeholder";

        placeholder.setAttribute(
            "aria-hidden",
            "true"
        );

        return placeholder;

    }

    function createSeatButton(seat) {

        const button =
            document.createElement("button");

        button.type = "button";

        button.className =
            "aircraft-seat-button is-" +
            seat.position;

        button.dataset.seat = seat.number;

        button.dataset.position =
            seat.position;

        button.textContent = seat.letter;

        button.title =
            seat.number + " — " +
            capitalise(seat.position);

        button.setAttribute(
            "aria-label",
            "Seat " + seat.number +
            ", " + seat.position +
            " seat, " +
            CABIN_CONTENT[seat.cabin].name
        );

        button.setAttribute(
            "aria-pressed",
            "false"
        );

        button.addEventListener(
            "click",
            function () {

                selectSeat(seat);

            }
        );

        return button;

    }


    /* =====================================================
       20. SEAT MAP COLUMN HEADINGS
       ===================================================== */

    function renderSeatColumns(groups) {

        const container = $(
            "aircraft-seat-columns"
        );

        container.replaceChildren();

        container.appendChild(
            createRowLabel("")
        );

        groups.forEach(function (
            group,
            groupIndex
        ) {

            if (groupIndex > 0) {

                container.appendChild(
                    createAisle()
                );

            }

            group.forEach(function (letter) {

                const column =
                    document.createElement("span");

                column.className =
                    "aircraft-seat-column";

                column.textContent = letter;

                container.appendChild(column);

            });

        });

        container.appendChild(
            createRowLabel("")
        );

    }


    /* =====================================================
       21. GENERATE SEAT MAP
       ===================================================== */

    function renderSeatMap(cabin) {

        const groups = normaliseSeatGroups(cabin);

        const rows = getCabinRows(cabin);

        const excluded = getExcludedSeats(cabin);

        const container = $(
            "aircraft-seat-rows"
        );

        container.replaceChildren();

        $("aircraft-seat-columns")
            .replaceChildren();

        if (!groups.length || !rows) {

            show("aircraft-seat-map-scroll", false);

            show(
                "aircraft-seat-map-unavailable"
            );

            return;

        }

        const seatLetters = groups.flat();

        if (
            new Set(seatLetters).size !==
            seatLetters.length
        ) {

            show("aircraft-seat-map-scroll", false);

            show(
                "aircraft-seat-map-unavailable"
            );

            console.warn(
                "Duplicate seat letters:",
                state.aircraftId,
                cabin.id
            );

            return;

        }

        const generatedSeats = [];

        for (
            let row = rows.start;
            row <= rows.end;
            row++
        ) {

            groups.forEach(function (
                group,
                groupIndex
            ) {

                group.forEach(function (
                    letter,
                    seatIndex
                ) {

                    const number =
                        row + letter;

                    if (!excluded.has(number)) {

                        generatedSeats.push({

                            number: number,
                            row: row,
                            letter: letter,

                            position: getSeatPosition(
                                groupIndex,
                                seatIndex,
                                groups
                            ),

                            cabin: cabin.id

                        });

                    }

                });

            });

        }

        /*
           Do not invent missing seat exclusions or
           display a layout inconsistent with the
           configured cabin capacity.
        */

        if (
            generatedSeats.length !== cabin.seats
        ) {

            console.warn(
                "Cabin capacity mismatch:",
                state.aircraftId,
                cabin.id,
                "Expected:",
                cabin.seats,
                "Generated:",
                generatedSeats.length
            );

            show("aircraft-seat-map-scroll", false);

            show(
                "aircraft-seat-map-unavailable"
            );

            return;

        }

        const seatMap = new Map(
            generatedSeats.map(function (seat) {

                return [seat.number, seat];

            })
        );

        const fuselage = container.closest(
            ".aircraft-fuselage"
        );

        if (fuselage) {
            fuselage.dataset.cabin = cabin.id;
        }

        renderSeatColumns(groups);

        const fragment =
            document.createDocumentFragment();

        for (
            let row = rows.start;
            row <= rows.end;
            row++
        ) {

            const rowElement =
                document.createElement("div");

            rowElement.className =
                "aircraft-seat-row";

            rowElement.appendChild(
                createRowLabel(row)
            );

            groups.forEach(function (
                group,
                groupIndex
            ) {

                if (groupIndex > 0) {

                    rowElement.appendChild(
                        createAisle()
                    );

                }

                group.forEach(function (letter) {

                    const seat = seatMap.get(
                        row + letter
                    );

                    rowElement.appendChild(
                        seat
                            ? createSeatButton(seat)
                            : createSeatPlaceholder()
                    );

                });

            });

            rowElement.appendChild(
                createRowLabel(row)
            );

            fragment.appendChild(rowElement);

        }

        container.appendChild(fragment);

        show(
            "aircraft-seat-map-unavailable",
            false
        );

        show("aircraft-seat-map-scroll");

        $("aircraft-seat-map-scroll").scrollTop = 0;

        $("aircraft-seat-map-scroll").scrollLeft = 0;

    }


    /* =====================================================
       22. CABIN SELECTION
       ===================================================== */

    function selectCabin(cabinId) {

        const cabin = state.cabins.find(
            function (item) {

                return item.id === cabinId;

            }
        );

        if (!cabin) {
            return;
        }

        state.activeCabin = cabin;

        clearSeatSelection();

        updateSeatCabinTabs();

        const content =
            CABIN_CONTENT[cabin.id];

        setText(
            "seat-map-cabin-name",
            content.name
        );

        setText(
            "seat-map-cabin-description",
            cabin.seats +
            " configured seats. Select a seat " +
            "to explore its position."
        );

        setText(
            "seat-information-cabin",
            content.name
        );

        setText(
            "seat-information-capacity",
            cabin.seats + " seats"
        );

        setText(
            "seat-information-arrangement",
            getCabinArrangement(cabin)
        );

        setText(
            "seat-information-rows",
            getCabinRowLabel(cabin)
        );

        $("aircraft-seat-book-link").href =
            "book.html?cabin=" +
            encodeURIComponent(cabin.id);

        renderSeatMap(cabin);

    }


    /* =====================================================
       23. INDIVIDUAL SEAT SELECTION
       ===================================================== */

    function selectSeat(seat) {

        if (
            !state.activeCabin ||
            seat.cabin !== state.activeCabin.id
        ) {
            return;
        }

        if (
            state.selectedSeat?.number ===
            seat.number
        ) {

            clearSeatSelection();
            return;

        }

        state.selectedSeat = seat;

        const buttons = $(
            "aircraft-seat-rows"
        ).querySelectorAll(
            ".aircraft-seat-button"
        );

        buttons.forEach(function (button) {

            const selected =
                button.dataset.seat === seat.number;

            button.classList.toggle(
                "is-selected",
                selected
            );

            button.setAttribute(
                "aria-pressed",
                String(selected)
            );

        });

        setText(
            "selected-aircraft-seat",
            seat.number
        );

        setText(
            "selected-seat-cabin",
            CABIN_CONTENT[seat.cabin].name
        );

        setText(
            "selected-seat-row",
            seat.row
        );

        setText(
            "selected-seat-position",
            capitalise(seat.position)
        );

        show(
            "aircraft-seat-selection-empty",
            false
        );

        show(
            "aircraft-seat-selection-details"
        );

    }

    function clearSeatSelection() {

        state.selectedSeat = null;

        const buttons = $(
            "aircraft-seat-rows"
        ).querySelectorAll(
            ".aircraft-seat-button"
        );

        buttons.forEach(function (button) {

            button.classList.remove(
                "is-selected"
            );

            button.setAttribute(
                "aria-pressed",
                "false"
            );

        });

        show(
            "aircraft-seat-selection-details",
            false
        );

        show(
            "aircraft-seat-selection-empty"
        );

    }


    /* =====================================================
       24. BUILD SCHEDULED DESTINATIONS
       ===================================================== */

    function buildAircraftRoutes() {

        const airportMap = new Map(
            state.airports.map(function (airport) {

                return [airport.code, airport];

            })
        );

        const routeMap = new Map();

        const outboundFlights =
            state.flights.filter(function (flight) {

                return flight.origin === "KUL" &&
                    flight.destination !== "KUL" &&
                    flight.aircraftId ===
                        state.aircraftId;

            });

        outboundFlights.forEach(function (flight) {

            const airport = airportMap.get(
                flight.destination
            );

            if (!airport) {
                return;
            }

            if (!routeMap.has(airport.code)) {

                routeMap.set(airport.code, {

                    code: airport.code,
                    city: airport.city,
                    country: airport.country,
                    region: airport.region,

                    durations: [],
                    frequency: 0,
                    flightNumbers: new Set()

                });

            }

            const route = routeMap.get(
                airport.code
            );

            if (
                route.flightNumbers.has(
                    flight.flightNumber
                )
            ) {
                return;
            }

            route.flightNumbers.add(
                flight.flightNumber
            );

            const duration = Number(
                flight.durationMinutes
            );

            if (
                Number.isFinite(duration) &&
                duration > 0
            ) {

                route.durations.push(duration);

            }

            if (
                Array.isArray(flight.operatingDays)
            ) {

                const days = new Set(
                    flight.operatingDays
                );

                route.frequency += days.size;

            }

        });

        return Array.from(
            routeMap.values()
        ).sort(function (a, b) {

            return a.city.localeCompare(b.city);

        });

    }


    /* =====================================================
       25. ROUTE DURATION LABEL
       ===================================================== */

    function getRouteDuration(route) {

        if (!route.durations.length) {
            return "—";
        }

        const minimum = Math.min(
            ...route.durations
        );

        const maximum = Math.max(
            ...route.durations
        );

        if (minimum === maximum) {

            return formatDuration(minimum);

        }

        return formatDuration(minimum) +
            " – " +
            formatDuration(maximum);

    }


    /* =====================================================
       26. ROUTE FILTER OPTIONS
       ===================================================== */

    function renderRouteRegions() {

        const selector = $(
            "aircraft-route-region"
        );

        selector.replaceChildren();

        const all = document.createElement(
            "option"
        );

        all.value = "all";
        all.textContent = "All regions";

        selector.appendChild(all);

        const regions = Array.from(
            new Set(
                state.routes.map(function (route) {

                    return route.region;

                }).filter(Boolean)
            )
        ).sort();

        regions.forEach(function (region) {

            const option =
                document.createElement("option");

            option.value = region;
            option.textContent = region;

            selector.appendChild(option);

        });

        selector.value = "all";

    }

    function getFilteredRoutes() {

        const search = state.routeSearch
            .trim()
            .toLowerCase();

        const words = search.split(
            /\s+/
        ).filter(Boolean);

        return state.routes.filter(
            function (route) {

                const regionMatches =
                    state.routeRegion === "all" ||
                    route.region === state.routeRegion;

                const searchable = [

                    route.code,
                    route.city,
                    route.country,
                    route.region

                ].join(" ").toLowerCase();

                const searchMatches =
                    words.every(function (word) {

                        return searchable.includes(word);

                    });

                return regionMatches &&
                    searchMatches;

            }
        );

    }


    /* =====================================================
       27. ROUTE BOOKING URL
       ===================================================== */

    function getRouteBookingURL(code) {

        const cabin = state.cabins.some(
            function (item) {

                return item.id === "economy";

            }
        )
            ? "economy"
            : state.cabins[0]?.id || "economy";

        const params = new URLSearchParams({

            origin: "KUL",
            destination: code,
            trip: "return",
            cabin: cabin,
            passengers: "1"

        });

        return "book.html?" + params.toString();

    }


    /* =====================================================
       28. ROUTE CARD GENERATION
       ===================================================== */

    function createRouteCard(route) {

        const fragment = cloneTemplate(
            "aircraft-route-template"
        );

        const image = getField(
            fragment,
            "image"
        );

        const placeholder = getField(
            fragment,
            "placeholder"
        );

        const imageFile =
            DESTINATION_IMAGES[route.code];

        if (imageFile) {

            configureImage(
                image,
                "assets/images/destinations/" +
                    imageFile,
                route.city,
                placeholder
            );

        } else {

            image.hidden = true;
            placeholder.hidden = false;

        }

        setField(
            fragment,
            "region",
            route.region
        );

        setField(
            fragment,
            "country",
            route.country
        );

        setField(
            fragment,
            "city",
            route.city
        );

        setField(
            fragment,
            "code",
            route.code
        );

        setField(
            fragment,
            "duration",
            getRouteDuration(route)
        );

        setField(
            fragment,
            "frequency",
            route.frequency > 0
                ? route.frequency + " flights"
                : "—"
        );

        getField(
            fragment,
            "book-link"
        ).href = getRouteBookingURL(
            route.code
        );

        getField(
            fragment,
            "destination-link"
        ).href =
            "destination.html?code=" +
            encodeURIComponent(route.code);

        return fragment;

    }


    /* =====================================================
       29. RENDER ROUTE DIRECTORY
       ===================================================== */

    function renderRoutes() {

        const routes = getFilteredRoutes();

        const grid = $("aircraft-route-grid");

        grid.replaceChildren();

        const visible = routes.slice(
            0,
            state.visibleRoutes
        );

        visible.forEach(function (route) {

            grid.appendChild(
                createRouteCard(route)
            );

        });

        const count = routes.length;

        setText(
            "aircraft-route-results-count",
            "Showing " +
            visible.length +
            " of " +
            count +
            (count === 1
                ? " destination"
                : " destinations")
        );

        const hasFilters =
            state.routeSearch.trim() !== "" ||
            state.routeRegion !== "all";

        show(
            "aircraft-route-reset",
            hasFilters
        );

        show(
            "aircraft-route-empty",
            count === 0
        );

        show(
            "aircraft-route-load-more",
            visible.length < count
        );

    }

    function resetRouteFilters() {

        state.routeSearch = "";
        state.routeRegion = "all";

        state.visibleRoutes =
            DESTINATIONS_PER_PAGE;

        $("aircraft-route-search").value = "";

        $("aircraft-route-region").value = "all";

        renderRoutes();

    }


    /* =====================================================
       30. LOAD ROUTE DATABASES
       ===================================================== */

    async function loadRoutes() {

        if (state.routesLoading) {
            return;
        }

        state.routesLoading = true;

        show("aircraft-routes-loading");
        show("aircraft-routes-error", false);
        show("aircraft-routes-interface", false);

        try {

            const [airportData, flightData] =
                await Promise.all([

                    fetchJSON(DATABASES.airports),
                    fetchJSON(DATABASES.flights)

                ]);

            state.airports = normaliseDatabase(
                airportData,
                "airports"
            );

            state.flights = normaliseDatabase(
                flightData,
                "flights"
            );

            state.routes = buildAircraftRoutes();

            const count = state.routes.length;

            setText(
                "aircraft-destination-count",
                count
            );

            updateOperationalRouteCount(count);

            setText(
                "aircraft-route-introduction",
                "Explore " +
                count +
                (count === 1
                    ? " destination"
                    : " destinations") +
                " served by the " +
                getAircraftName(state.aircraft) +
                " from Kuala Lumpur."
            );

            renderRouteRegions();

            resetRouteFilters();

            show("aircraft-routes-loading", false);

            show("aircraft-routes-interface");

        } catch (error) {

            console.error(
                "Velora aircraft route error:",
                error
            );

            setText(
                "aircraft-destination-count",
                "—"
            );

            updateOperationalRouteCount(
                "Unavailable"
            );

            show("aircraft-routes-loading", false);

            show("aircraft-routes-error");

        } finally {

            state.routesLoading = false;

        }

    }


    /* =====================================================
       31. RELATED AIRCRAFT
       ===================================================== */

    function getRelatedAircraft() {

        const currentCategory =
            getAircraftContent(
                state.aircraftId
            ).category;

        return state.aircraftDatabase
            .filter(function (aircraft) {

                return aircraft.id !==
                    state.aircraftId;

            })
            .sort(function (a, b) {

                const categoryA =
                    getAircraftContent(a.id)
                        .category;

                const categoryB =
                    getAircraftContent(b.id)
                        .category;

                const matchA =
                    categoryA === currentCategory
                        ? 1 : 0;

                const matchB =
                    categoryB === currentCategory
                        ? 1 : 0;

                if (matchA !== matchB) {

                    return matchB - matchA;

                }

                const differenceA = Math.abs(
                    getTotalSeats(a) -
                    getTotalSeats(state.aircraft)
                );

                const differenceB = Math.abs(
                    getTotalSeats(b) -
                    getTotalSeats(state.aircraft)
                );

                return differenceA - differenceB;

            })
            .slice(0, 3);

    }

    function renderRelatedAircraft() {

        const grid = $("related-aircraft-grid");

        grid.replaceChildren();

        getRelatedAircraft().forEach(
            function (aircraft) {

                const content =
                    getAircraftContent(aircraft.id);

                const fragment = cloneTemplate(
                    "related-aircraft-template"
                );

                configureImage(

                    getField(fragment, "image"),

                    getAircraftImage(aircraft.id),

                    getAircraftName(aircraft),

                    getField(fragment, "placeholder")

                );

                setField(
                    fragment,
                    "category",
                    content.category
                );

                setField(
                    fragment,
                    "manufacturer",
                    content.manufacturer.toUpperCase()
                );

                setField(
                    fragment,
                    "name",
                    getAircraftName(aircraft)
                );

                setField(
                    fragment,
                    "description",
                    content.tagline
                );

                setField(
                    fragment,
                    "fleet-count",
                    formatNumber(aircraft.fleetCount)
                );

                setField(
                    fragment,
                    "seat-count",
                    formatNumber(
                        getTotalSeats(aircraft)
                    )
                );

                getField(
                    fragment,
                    "link"
                ).href =
                    "aircraft.html?id=" +
                    encodeURIComponent(aircraft.id);

                grid.appendChild(fragment);

            }
        );

    }


    /* =====================================================
       32. DYNAMIC FAQ CONTENT
       ===================================================== */

    function renderFAQ() {

        const name = getAircraftName(
            state.aircraft
        );

        const total = getTotalSeats(
            state.aircraft
        );

        const cabinNames = state.cabins.map(
            function (cabin) {

                return CABIN_CONTENT[cabin.id].name;

            }
        );

        let cabinList;

        if (typeof Intl.ListFormat === "function") {

            cabinList = new Intl.ListFormat(
                "en",
                {
                    style: "long",
                    type: "conjunction"
                }
            ).format(cabinNames);

        } else {

            cabinList = cabinNames.join(", ");

        }

        setText(
            "aircraft-faq-capacity",
            "The " + name +
            " accommodates " +
            formatNumber(total) +
            " passengers in the fictional " +
            "Velora Airways seating configuration."
        );

        setText(
            "aircraft-faq-cabins",
            "The " + name +
            " features " +
            cabinList +
            " in our demonstration fleet."
        );

    }


    /* =====================================================
       33. QUICK NAVIGATION
       ===================================================== */

    function initialiseSectionNavigation() {

        const links = Array.from(
            document.querySelectorAll(
                ".aircraft-navigation a"
            )
        );

        function activateLink(id) {

            links.forEach(function (link) {

                const active =
                    link.getAttribute("href") ===
                    "#" + id;

                link.classList.toggle(
                    "is-active",
                    active
                );

                if (active) {

                    link.setAttribute(
                        "aria-current",
                        "location"
                    );

                } else {

                    link.removeAttribute(
                        "aria-current"
                    );

                }

            });

        }

        links.forEach(function (link) {

            link.addEventListener(
                "click",
                function () {

                    activateLink(
                        link.hash.substring(1)
                    );

                }
            );

        });

        activateLink("aircraft-overview");

        if (
            !("IntersectionObserver" in window)
        ) {
            return;
        }

        if (state.observer) {

            state.observer.disconnect();

        }

        state.observer =
            new IntersectionObserver(

                function (entries) {

                    entries.forEach(function (entry) {

                        if (entry.isIntersecting) {

                            activateLink(
                                entry.target.id
                            );

                        }

                    });

                },

                {
                    rootMargin: "-20% 0px -55% 0px",
                    threshold: 0
                }

            );

        links.forEach(function (link) {

            const section = $(
                link.hash.substring(1)
            );

            if (section) {

                state.observer.observe(section);

            }

        });

    }


    /* =====================================================
       34. FAQ ACCORDION
       ===================================================== */

    function initialiseFAQ() {

        const questions =
            document.querySelectorAll(
                ".experience-faq"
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
       35. RENDER AIRCRAFT PROFILE
       ===================================================== */

    function renderAircraftProfile() {

        renderHero();

        renderAircraftSwitcher();

        renderStatistics();

        renderOverview();

        renderSpecifications();

        renderCabinDistribution();

        renderCabinCards();

        renderSeatCabinTabs();

        const defaultCabin =
            state.cabins.find(function (cabin) {

                return cabin.id === "economy";

            }) || state.cabins[0];

        if (defaultCabin) {

            selectCabin(defaultCabin.id);

        }

        renderRelatedAircraft();

        renderFAQ();

        displayInterface();

        initialiseSectionNavigation();

    }


    /* =====================================================
       36. INITIALISE AIRCRAFT PAGE
       ===================================================== */

    async function initialiseAircraft() {

        if (state.loading) {
            return;
        }

        state.loading = true;

        displayLoading();

        try {

            const params = new URLSearchParams(
                window.location.search
            );

            const requestedId = (
                params.get("id") || ""
            ).trim().toLowerCase();

            const data = await fetchJSON(
                DATABASES.aircraft
            );

            state.aircraftDatabase =
                normaliseDatabase(
                    data,
                    "aircraft"
                );

            if (!requestedId) {

                displayError(

                    "Choose an aircraft",

                    "Please select an aircraft from " +
                    "the Velora Airways fleet to " +
                    "explore its individual profile.",

                    false

                );

                return;

            }

            const aircraft =
                state.aircraftDatabase.find(
                    function (item) {

                        return item.id === requestedId;

                    }
                );

            if (!aircraft) {

                displayError(

                    "Aircraft not found",

                    "The requested aircraft could not " +
                    "be found in our fleet database. " +
                    "Please return to our fleet page " +
                    "and select an available aircraft.",

                    false

                );

                return;

            }

            state.aircraft = aircraft;

            state.aircraftId = aircraft.id;

            state.cabins = getAircraftCabins(
                aircraft
            );

            if (!state.cabins.length) {

                throw new Error(
                    "Aircraft cabin data is unavailable."
                );

            }

            renderAircraftProfile();

            await loadRoutes();

        } catch (error) {

            console.error(
                "Velora aircraft page error:",
                error
            );

            displayError(

                "Unable to load aircraft",

                "We could not retrieve the aircraft " +
                "information. Please check your " +
                "connection and try again.",

                true

            );

        } finally {

            state.loading = false;

        }

    }


    /* =====================================================
       37. EVENT LISTENERS
       ===================================================== */

    function initialiseEvents() {

        $("aircraft-retry").addEventListener(
            "click",
            initialiseAircraft
        );

        $("aircraft-selector").addEventListener(
            "change",
            function () {

                $("aircraft-switch-button").disabled =
                    this.value === state.aircraftId;

            }
        );

        $("aircraft-switch-button").addEventListener(
            "click",
            switchAircraft
        );

        $("aircraft-clear-seat").addEventListener(
            "click",
            function () {

                const previous =
                    state.selectedSeat?.number;

                clearSeatSelection();

                if (previous) {

                    const button = Array.from(
                        $("aircraft-seat-rows")
                            .querySelectorAll("button")
                    ).find(function (item) {

                        return item.dataset.seat ===
                            previous;

                    });

                    if (button) {
                        button.focus();
                    }

                }

            }
        );

        $("aircraft-routes-retry").addEventListener(
            "click",
            loadRoutes
        );

        $("aircraft-route-search").addEventListener(
            "input",
            function () {

                state.routeSearch = this.value;

                state.visibleRoutes =
                    DESTINATIONS_PER_PAGE;

                renderRoutes();

            }
        );

        $("aircraft-route-region").addEventListener(
            "change",
            function () {

                state.routeRegion = this.value;

                state.visibleRoutes =
                    DESTINATIONS_PER_PAGE;

                renderRoutes();

            }
        );

        $("aircraft-route-reset").addEventListener(
            "click",
            resetRouteFilters
        );

        $("aircraft-route-empty-reset")
            .addEventListener(
                "click",
                resetRouteFilters
            );

        $("aircraft-route-load-more")
            .addEventListener(
                "click",
                function () {

                    const previous =
                        state.visibleRoutes;

                    state.visibleRoutes +=
                        DESTINATIONS_PER_PAGE;

                    renderRoutes();

                    const cards = $(
                        "aircraft-route-grid"
                    ).querySelectorAll(
                        ".aircraft-route-card"
                    );

                    const nextCard = cards[previous];

                    if (nextCard) {

                        const link =
                            nextCard.querySelector("a");

                        if (link) {
                            link.focus();
                        }

                    }

                }
            );

        initialiseFAQ();

    }


    /* =====================================================
       38. APPLICATION STARTUP
       ===================================================== */

    document.addEventListener(
        "DOMContentLoaded",
        function () {

            if (!$("aircraft-interface")) {
                return;
            }

            initialiseEvents();

            initialiseAircraft();

        }
    );

})();


/* =========================================================
   END OF INDIVIDUAL AIRCRAFT DETAILS CONTROLLER
   ========================================================= */
