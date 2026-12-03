
/* =========================================================
   VELORA AIRWAYS
   ABOUT US PAGE CONTROLLER
   ========================================================= */

(function () {

    "use strict";


    /* =====================================================
       01. CONFIGURATION
       ===================================================== */

    const CONFIG = Object.freeze({

        airportsURL: "data/airports.json",

        aircraftURL: "data/aircraft.json",

        hubCode: "KUL",

        establishedYear: 2010,

        regions: [
            "Domestic",
            "Southeast Asia",
            "East Asia",
            "South Asia",
            "Middle East",
            "Oceania",
            "Europe"
        ]

    });


    /* =====================================================
       02. APPLICATION STATE
       ===================================================== */

    const state = {

        airports: [],

        aircraft: [],

        statistics: null,

        initialised: false,

        dataLoaded: false

    };


    /* =====================================================
       03. GENERAL UTILITIES
       ===================================================== */

    function formatNumber(value) {

        return new Intl.NumberFormat("en-MY").format(value);

    }


    function normaliseText(value) {

        return String(value || "")
            .trim()
            .toLowerCase();

    }


    function setText(element, value) {

        if (!element) {
            return;
        }

        element.textContent = String(value);

    }


    async function fetchJSON(url) {

        const response = await fetch(url, {

            cache: "no-cache"

        });

        if (!response.ok) {

            throw new Error(
                "Unable to load " + url +
                " (HTTP " + response.status + ")"
            );

        }

        return response.json();

    }


    /* =====================================================
       04. DATABASE VALIDATION
       ===================================================== */

    function validateAirports(data) {

        if (!Array.isArray(data) || data.length === 0) {

            throw new Error("Invalid airport database.");

        }

        const codes = new Set();

        data.forEach(function (airport) {

            if (
                !airport ||
                typeof airport.code !== "string" ||
                !/^[A-Z]{3}$/.test(airport.code) ||
                typeof airport.region !== "string"
            ) {

                throw new Error(
                    "Invalid airport record."
                );

            }

            if (codes.has(airport.code)) {

                throw new Error(
                    "Duplicate airport code: " +
                    airport.code
                );

            }

            codes.add(airport.code);

        });

        if (!codes.has(CONFIG.hubCode)) {

            throw new Error(
                "Primary hub is missing from airport data."
            );

        }

        return data;

    }


    function validateAircraft(data) {

        if (!Array.isArray(data) || data.length === 0) {

            throw new Error("Invalid aircraft database.");

        }

        const ids = new Set();

        data.forEach(function (aircraft) {

            if (
                !aircraft ||
                typeof aircraft.id !== "string" ||
                !Number.isSafeInteger(aircraft.fleetCount) ||
                aircraft.fleetCount < 0
            ) {

                throw new Error(
                    "Invalid aircraft record."
                );

            }

            if (ids.has(aircraft.id)) {

                throw new Error(
                    "Duplicate aircraft ID: " +
                    aircraft.id
                );

            }

            ids.add(aircraft.id);

        });

        return data;

    }


    /* =====================================================
       05. LOAD CORPORATE DATABASES
       ===================================================== */

    async function loadDatabases() {

        const results = await Promise.all([

            fetchJSON(CONFIG.airportsURL),

            fetchJSON(CONFIG.aircraftURL)

        ]);

        state.airports = validateAirports(results[0]);

        state.aircraft = validateAircraft(results[1]);

        state.dataLoaded = true;

    }


    /* =====================================================
       06. CALCULATE FLEET STATISTICS
       ===================================================== */

    function calculateFleetCount() {

        return state.aircraft.reduce(

            function (total, aircraft) {

                return total + aircraft.fleetCount;

            },

            0

        );

    }


    function calculateAircraftTypeCount() {

        return state.aircraft.filter(

            function (aircraft) {

                return aircraft.fleetCount > 0;

            }

        ).length;

    }


    /* =====================================================
       07. CALCULATE NETWORK STATISTICS
       ===================================================== */

    function getDestinations() {

        return state.airports.filter(

            function (airport) {

                return airport.code !== CONFIG.hubCode;

            }

        );

    }


    function calculateRegionCounts(destinations) {

        const counts = {};

        CONFIG.regions.forEach(function (region) {

            counts[region] = 0;

        });

        destinations.forEach(function (airport) {

            const matchedRegion = CONFIG.regions.find(

                function (region) {

                    return normaliseText(region) ===
                        normaliseText(airport.region);

                }

            );

            if (!matchedRegion) {

                throw new Error(
                    "Unrecognised destination region: " +
                    airport.region
                );

            }

            counts[matchedRegion] += 1;

        });

        return counts;

    }


    /* =====================================================
       08. BUILD CORPORATE STATISTICS
       ===================================================== */

    function calculateStatistics() {

        const destinations = getDestinations();

        const regionCounts = calculateRegionCounts(
            destinations
        );

        const activeRegions = Object.values(
            regionCounts
        ).filter(function (count) {

            return count > 0;

        }).length;

        return {

            establishedYear: CONFIG.establishedYear,

            fleetCount: calculateFleetCount(),

            aircraftTypes: calculateAircraftTypeCount(),

            destinationCount: destinations.length,

            regionCount: activeRegions,

            regions: regionCounts,

            cabinClasses: 4,

            hub: CONFIG.hubCode,

            simulation: true

        };

    }


    /* =====================================================
       09. UPDATE AIRLINE STATISTICS
       ===================================================== */

    function renderAirlineStatistics(statistics) {

        const fleetCount = document.getElementById(
            "about-fleet-count"
        );

        const destinationCount = document.getElementById(
            "about-destination-count"
        );

        setText(

            fleetCount,

            formatNumber(statistics.fleetCount)

        );

        setText(

            destinationCount,

            formatNumber(statistics.destinationCount)

        );

    }


    /* =====================================================
       10. UPDATE REGIONAL STATISTICS
       ===================================================== */

    function renderRegionStatistics(statistics) {

        const elements = document.querySelectorAll(
            "[data-about-region]"
        );

        elements.forEach(function (element) {

            const region = element.dataset.aboutRegion;

            if (
                Object.prototype.hasOwnProperty.call(
                    statistics.regions,
                    region
                )
            ) {

                setText(

                    element,

                    formatNumber(
                        statistics.regions[region]
                    )

                );

            }

        });

    }


    /* =====================================================
       11. UPDATE NETWORK IMAGE CAPTION
       ===================================================== */

    function renderNetworkCaption(statistics) {

        const caption = document.querySelector(
            ".about-network-image-copy > strong"
        );

        if (!caption) {
            return;
        }

        const count = statistics.destinationCount;

        const label = count === 1
            ? " destination."
            : " destinations.";

        setText(

            caption,

            formatNumber(count) + label

        );

    }


    /* =====================================================
       12. RENDER ALL DYNAMIC CONTENT
       ===================================================== */

    function renderStatistics() {

        if (!state.statistics) {
            return;
        }

        renderAirlineStatistics(state.statistics);

        renderRegionStatistics(state.statistics);

        renderNetworkCaption(state.statistics);

    }


    /* =====================================================
       13. FAQ ACCORDION
       ===================================================== */

    function initialiseFAQ() {

        const faqContainer = document.getElementById(
            "about-faq"
        );

        if (!faqContainer) {
            return;
        }

        const items = Array.from(

            faqContainer.querySelectorAll("details")

        );

        items.forEach(function (item) {

            item.addEventListener(
                "toggle",
                function () {

                    if (!item.open) {
                        return;
                    }

                    items.forEach(function (otherItem) {

                        if (
                            otherItem !== item &&
                            otherItem.open
                        ) {

                            otherItem.open = false;

                        }

                    });

                }
            );

        });

    }


    /* =====================================================
       14. CORPORATE NAVIGATION
       ===================================================== */

    function initialiseCorporateNavigation() {

        const navigation = document.querySelector(
            ".corporate-navigation-inner"
        );

        if (!navigation) {
            return;
        }

        const activeLink = navigation.querySelector(
            '[aria-current="page"]'
        );

        if (!activeLink) {
            return;
        }

        function positionActiveLink() {

            const navigationRect =
                navigation.getBoundingClientRect();

            const activeRect =
                activeLink.getBoundingClientRect();

            const offset =

                navigation.scrollLeft +

                activeRect.left -

                navigationRect.left -

                (navigation.clientWidth -
                    activeRect.width) / 2;

            navigation.scrollLeft = Math.max(
                0,
                offset
            );

        }

        positionActiveLink();

        window.addEventListener(

            "resize",

            positionActiveLink,

            { passive: true }

        );

    }


    /* =====================================================
       15. IMAGE FALLBACK HANDLING
       ===================================================== */

    function initialiseImageFallbacks() {

        const images = document.querySelectorAll(

            "main .corporate-hero-image, " +

            "main .about-introduction-visual > img, " +

            "main .about-network-visual > img, " +

            "main .about-people-image > img, " +

            "main .about-commitment-card > img"

        );

        images.forEach(function (image) {

            function handleImageError() {

                if (image.dataset.fallbackApplied === "true") {
                    return;
                }

                image.dataset.fallbackApplied = "true";

                image.style.backgroundColor = "#F1F5FA";

                console.warn(

                    "[Velora About] Image unavailable:",

                    image.getAttribute("src")

                );

            }

            image.addEventListener(
                "error",
                handleImageError
            );

            if (
                image.complete &&
                image.naturalWidth === 0
            ) {

                handleImageError();

            }

        });

    }


    /* =====================================================
       16. DATABASE ERROR HANDLING
       ===================================================== */

    function handleDatabaseError(error) {

        state.dataLoaded = false;

        console.warn(

            "[Velora About] Dynamic statistics unavailable.",

            error

        );

        /*
         * The original HTML contains the approved
         * fictional airline statistics.
         *
         * If the JSON databases cannot be loaded,
         * those static values remain visible.
         */

        const note = document.querySelector(
            ".about-statistics-note"
        );

        if (note) {

            note.textContent =

                "Figures represent the planned fictional " +

                "Velora Airways operating model. " +

                "Live demonstration database figures " +

                "are currently unavailable.";

        }

    }


    /* =====================================================
       17. PUBLIC STATISTICS INTERFACE
       ===================================================== */

    function getStatistics() {

        if (!state.statistics) {
            return null;
        }

        return {

            ...state.statistics,

            regions: {

                ...state.statistics.regions

            }

        };

    }


    window.VeloraAbout = Object.freeze({

        getStatistics: getStatistics,

        isDataLoaded: function () {

            return state.dataLoaded;

        }

    });


    /* =====================================================
       18. PAGE INITIALISATION
       ===================================================== */

    async function initialise() {

        if (state.initialised) {
            return;
        }

        if (
            document.body.dataset.corporate !== "about"
        ) {

            return;

        }

        state.initialised = true;

        initialiseFAQ();

        initialiseCorporateNavigation();

        initialiseImageFallbacks();

        try {

            await loadDatabases();

            state.statistics = calculateStatistics();

            renderStatistics();

            document.dispatchEvent(

                new CustomEvent(
                    "velora:about-ready",
                    {

                        detail: getStatistics()

                    }
                )

            );

            console.info(

                "[Velora About] Corporate statistics loaded.",

                getStatistics()

            );

        } catch (error) {

            handleDatabaseError(error);

        }

    }


    /* =====================================================
       19. START APPLICATION
       ===================================================== */

    if (document.readyState === "loading") {

        document.addEventListener(

            "DOMContentLoaded",

            initialise,

            { once: true }

        );

    } else {

        initialise();

    }

})();
