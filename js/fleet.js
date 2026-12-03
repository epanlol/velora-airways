
/* =========================================================
   VELORA AIRWAYS
   OUR FLEET CONTROLLER
   ========================================================= */

(function () {

    "use strict";


    /* =====================================================
       01. CONFIGURATION
       ===================================================== */

    const AIRCRAFT_URL = "data/aircraft.json";

    const AIRPORTS_URL = "data/airports.json";

    const IMAGE_DIRECTORY = "assets/images/aircraft/";

    const CABIN_ORDER = [
        "economy",
        "premium-economy",
        "business",
        "first"
    ];

    const CABIN_NAMES = {
        economy: "Economy",
        "premium-economy": "Premium Economy",
        business: "Business",
        first: "First Class"
    };

    const AIRCRAFT_ORDER = [
        "a350-1000",
        "b787-9",
        "a330-900neo",
        "b777-300er",
        "a321neo",
        "b737-max8"
    ];

    const AIRCRAFT_INFORMATION = {

        "b737-max8": {

            manufacturer: "Boeing",

            category: "narrow-body",

            description:
                "A modern narrow-body aircraft connecting Malaysia and regional destinations with thoughtful comfort and efficient operations.",

            image: "b737-max8.webp"

        },

        "a321neo": {

            manufacturer: "Airbus",

            category: "narrow-body",

            description:
                "A versatile narrow-body aircraft designed for domestic and regional journeys, offering Economy and Business Class experiences.",

            image: "a321neo.webp"

        },

        "a330-900neo": {

            manufacturer: "Airbus",

            category: "wide-body",

            description:
                "A contemporary wide-body aircraft combining long-haul capability with three distinct cabin experiences.",

            image: "a330-900neo.webp"

        },

        "b787-9": {

            manufacturer: "Boeing",

            category: "wide-body",

            description:
                "The Dreamliner connects distant destinations through modern aircraft technology and a thoughtfully configured three-class cabin.",

            image: "b787-9.webp"

        },

        "b777-300er": {

            manufacturer: "Boeing",

            category: "wide-body",

            description:
                "A spacious long-haul aircraft supporting major international routes with Economy, Premium Economy and Business Class.",

            image: "b777-300er.webp"

        },

        "a350-1000": {

            manufacturer: "Airbus",

            category: "wide-body",

            flagship: true,

            description:
                "Our flagship aircraft brings together long-haul capability and the complete Velora Airways four-class experience, including exclusive First Class.",

            image: "a350-1000.webp"

        }

    };


    /* =====================================================
       02. APPLICATION STATE
       ===================================================== */

    const state = {

        aircraft: [],

        airports: [],

        ready: false,

        loading: false,

        search: "",

        manufacturer: "all",

        category: "all",

        sort: "recommended"

    };


    /* =====================================================
       03. DOM UTILITIES
       ===================================================== */

    function $(id) {

        return document.getElementById(id);

    }

    function setText(id, value) {

        const element = $(id);

        if (element) {

            element.textContent = value;

        }

    }

    function setHidden(id, hidden) {

        const element = $(id);

        if (element) {

            element.hidden = hidden;

        }

    }

    function getField(container, name) {

        return container.querySelector(

            '[data-field="' + name + '"]'

        );

    }

    function setField(container, name, value) {

        const element = getField(container, name);

        if (element) {

            element.textContent = value;

        }

    }

    function formatNumber(value) {

        return new Intl.NumberFormat("en-MY").format(value);

    }

    function formatPercentage(value) {

        return new Intl.NumberFormat("en-MY", {

            maximumFractionDigits: 1

        }).format(value) + "%";

    }

    function getPercentage(value, total) {

        return total > 0

            ? value / total * 100

            : 0;

    }

    function normaliseText(value) {

        return String(value || "")

            .toLowerCase()

            .trim()

            .replace(/[^a-z0-9]+/g, "");

    }

    function scrollToDirectory() {

        const section = $("fleet-directory");

        if (!section) {

            return;

        }

        const reducedMotion = window.matchMedia(

            "(prefers-reduced-motion: reduce)"

        ).matches;

        section.scrollIntoView({

            behavior: reducedMotion ? "auto" : "smooth",

            block: "start"

        });

    }


    /* =====================================================
       04. DATABASE UTILITIES
       ===================================================== */

    async function fetchJSON(url) {

        const response = await fetch(url);

        if (!response.ok) {

            throw new Error(

                "Unable to load " + url

            );

        }

        return response.json();

    }

    function getCabinId(value) {

        const id = normaliseText(value);

        const aliases = {

            economy: "economy",

            economyclass: "economy",

            premiumeconomy: "premium-economy",

            premiumeconomyclass: "premium-economy",

            business: "business",

            businessclass: "business",

            first: "first",

            firstclass: "first"

        };

        return aliases[id] || null;

    }

    function getCabinSeatCount(cabin) {

        if (typeof cabin === "number") {

            return cabin;

        }

        if (!cabin || typeof cabin !== "object") {

            return 0;

        }

        const count = Number(

            cabin.seats ??

            cabin.seatCount ??

            cabin.totalSeats ??

            cabin.capacity ??

            0

        );

        return Number.isInteger(count) && count >= 0

            ? count

            : 0;

    }

    function normaliseCabins(cabins) {

        const result = {};

        CABIN_ORDER.forEach(function (id) {

            result[id] = 0;

        });

        if (Array.isArray(cabins)) {

            cabins.forEach(function (cabin) {

                if (!cabin || typeof cabin !== "object") {

                    return;

                }

                const id = getCabinId(

                    cabin.id ??

                    cabin.cabinId ??

                    cabin.name ??

                    cabin.class

                );

                if (id) {

                    result[id] = getCabinSeatCount(cabin);

                }

            });

        } else if (cabins && typeof cabins === "object") {

            Object.entries(cabins).forEach(

                function ([key, cabin]) {

                    const id = getCabinId(key);

                    if (id) {

                        result[id] = getCabinSeatCount(cabin);

                    }

                }

            );

        }

        return result;

    }


    /* =====================================================
       05. NORMALISE AIRCRAFT DATABASE
       ===================================================== */

    function normaliseAircraft(database) {

        const records = Array.isArray(database)

            ? database

            : database.aircraft;

        if (!Array.isArray(records) || !records.length) {

            throw new Error("Invalid aircraft database.");

        }

        const usedIds = new Set();

        return records.map(function (record) {

            const id = String(record.id || "")

                .trim()

                .toLowerCase();

            if (!id || usedIds.has(id)) {

                throw new Error(

                    "Missing or duplicate aircraft ID."

                );

            }

            usedIds.add(id);

            const information = AIRCRAFT_INFORMATION[id] || {};

            const name = String(

                record.name || id

            );

            const fleetCount = Number(

                record.fleetCount ??

                record.quantity ??

                0

            );

            const cabins = normaliseCabins(record.cabins);

            const cabinSeatTotal = Object.values(cabins)

                .reduce(function (total, count) {

                    return total + count;

                }, 0);

            const totalSeats = Number(

                record.totalSeats ??

                record.seatCount ??

                cabinSeatTotal

            );

            if (

                !Number.isInteger(fleetCount) ||

                fleetCount <= 0 ||

                !Number.isInteger(totalSeats) ||

                totalSeats <= 0

            ) {

                throw new Error(

                    "Invalid aircraft capacity: " + id

                );

            }

            if (cabinSeatTotal !== totalSeats) {

                throw new Error(

                    "Cabin capacity does not match total seats: " +

                    id

                );

            }

            const availableCabins = CABIN_ORDER.filter(

                function (cabinId) {

                    return cabins[cabinId] > 0;

                }

            );

            const manufacturer = information.manufacturer ||

                record.manufacturer ||

                (name.toLowerCase().includes("airbus")

                    ? "Airbus"

                    : name.toLowerCase().includes("boeing")

                        ? "Boeing"

                        : "Other");

            const category = information.category ||

                record.category ||

                "other";

            return {

                id: id,

                name: name,

                manufacturer: manufacturer,

                category: category,

                flagship: Boolean(

                    information.flagship || record.flagship

                ),

                description: information.description ||

                    record.description ||

                    "Discover this aircraft in the Velora Airways fleet.",

                image: information.image || null,

                fleetCount: fleetCount,

                totalSeats: totalSeats,

                cabins: cabins,

                availableCabins: availableCabins,

                cabinCount: availableCabins.length

            };

        });

    }


    /* =====================================================
       06. LOADING AND ERROR STATES
       ===================================================== */

    function setControlsDisabled(disabled) {

        const controls = document.querySelectorAll(

            ".fleet-filter-panel input, " +

            ".fleet-filter-panel select, " +

            ".fleet-filter-panel button, " +

            "[data-fleet-category-link]"

        );

        controls.forEach(function (control) {

            control.disabled = disabled;

        });

    }

    function setLoading(loading) {

        setHidden("fleet-loading", !loading);

        setHidden("fleet-composition-loading", !loading);

        setHidden("fleet-comparison-loading", !loading);

    }

    function setErrors(visible) {

        setHidden("fleet-error", !visible);

        setHidden("fleet-composition-error", !visible);

        setHidden("fleet-comparison-error", !visible);

    }

    function setInterfaces(visible) {

        setHidden("fleet-interface", !visible);

        setHidden("fleet-composition", !visible);

        setHidden("fleet-comparison-wrapper", !visible);

    }


    /* =====================================================
       07. LOAD FLEET DATABASE
       ===================================================== */

    async function loadFleet() {

        if (state.loading) {

            return;

        }

        state.loading = true;

        state.ready = false;

        setControlsDisabled(true);

        setLoading(true);

        setErrors(false);

        setInterfaces(false);

        try {

            const aircraftDatabase = await fetchJSON(

                AIRCRAFT_URL

            );

            state.aircraft = normaliseAircraft(

                aircraftDatabase

            );


            /* Airport statistics are independently loaded */

            try {

                const airportDatabase = await fetchJSON(

                    AIRPORTS_URL

                );

                state.airports = Array.isArray(airportDatabase)

                    ? airportDatabase

                    : airportDatabase.airports || [];

            } catch (airportError) {

                state.airports = [];

                console.warn(

                    "Unable to update destination statistics:",

                    airportError

                );

            }

            state.ready = true;

            renderFleetStatistics();

            renderFlagship();

            renderAircraftDirectory();

            renderFleetComposition();

            renderComparisonTable();

            setInterfaces(true);

            setControlsDisabled(false);

        } catch (error) {

            state.ready = false;

            state.aircraft = [];

            console.error(

                "Velora fleet database error:",

                error

            );

            setErrors(true);

            setInterfaces(false);

            setControlsDisabled(true);

        } finally {

            state.loading = false;

            setLoading(false);

        }

    }


    /* =====================================================
       08. FLEET STATISTICS
       ===================================================== */

    function getTotalAircraft() {

        return state.aircraft.reduce(

            function (total, aircraft) {

                return total + aircraft.fleetCount;

            },

            0

        );

    }

    function getTotalSeats() {

        return state.aircraft.reduce(

            function (total, aircraft) {

                return total +

                    aircraft.totalSeats * aircraft.fleetCount;

            },

            0

        );

    }

    function renderFleetStatistics() {

        setText(

            "fleet-total-aircraft",

            formatNumber(getTotalAircraft())

        );

        setText(

            "fleet-total-types",

            formatNumber(state.aircraft.length)

        );

        setText(

            "fleet-total-seats",

            formatNumber(getTotalSeats())

        );

        if (state.airports.length) {

            const destinations = new Set(

                state.airports.filter(function (airport) {

                    return airport.code &&

                        airport.code !== "KUL";

                }).map(function (airport) {

                    return airport.code;

                })

            );

            setText(

                "fleet-total-destinations",

                formatNumber(destinations.size)

            );

        }

    }


    /* =====================================================
       09. FLAGSHIP AIRCRAFT
       ===================================================== */

    function renderFlagship() {

        const flagship = state.aircraft.find(

            function (aircraft) {

                return aircraft.id === "a350-1000";

            }

        );

        if (!flagship) {

            return;

        }

        setText(

            "flagship-fleet-count",

            formatNumber(flagship.fleetCount)

        );

        setText(

            "flagship-seat-count",

            formatNumber(flagship.totalSeats)

        );

        setText(

            "flagship-cabin-count",

            formatNumber(flagship.cabinCount)

        );

    }


    /* =====================================================
       10. AIRCRAFT FILTERING
       ===================================================== */

    function getCategoryName(aircraft) {

        if (aircraft.category === "narrow-body") {

            return "Narrow-body";

        }

        if (aircraft.category === "wide-body") {

            return "Wide-body";

        }

        return "Aircraft";

    }

    function matchesCategory(aircraft) {

        if (state.category === "all") {

            return true;

        }

        if (state.category === "flagship") {

            return aircraft.flagship;

        }

        return aircraft.category === state.category;

    }

    function matchesManufacturer(aircraft) {

        if (state.manufacturer === "all") {

            return true;

        }

        return aircraft.manufacturer.toLowerCase() ===

            state.manufacturer;

    }

    function matchesSearch(aircraft) {

        const search = normaliseText(state.search);

        if (!search) {

            return true;

        }

        const searchable = normaliseText([

            aircraft.id,

            aircraft.name,

            aircraft.manufacturer,

            aircraft.category,

            aircraft.description,

            aircraft.flagship ? "flagship" : "",

            aircraft.availableCabins.map(

                function (id) {

                    return CABIN_NAMES[id];

                }

            ).join(" ")

        ].join(" "));

        return searchable.includes(search);

    }

    function getRecommendedPosition(aircraft) {

        const position = AIRCRAFT_ORDER.indexOf(

            aircraft.id

        );

        return position === -1

            ? AIRCRAFT_ORDER.length

            : position;

    }

    function sortAircraft(aircraft, sort) {

        const results = [...aircraft];

        results.sort(function (a, b) {

            let difference = 0;

            switch (sort) {

                case "name-asc":

                    difference = a.name.localeCompare(b.name);

                    break;

                case "fleet-desc":

                    difference = b.fleetCount - a.fleetCount;

                    break;

                case "seats-desc":

                    difference = b.totalSeats - a.totalSeats;

                    break;

                case "seats-asc":

                    difference = a.totalSeats - b.totalSeats;

                    break;

                default:

                    difference =

                        getRecommendedPosition(a) -

                        getRecommendedPosition(b);

            }

            return difference ||

                a.name.localeCompare(b.name);

        });

        return results;

    }

    function getFilteredAircraft() {

        const filtered = state.aircraft.filter(

            function (aircraft) {

                return matchesCategory(aircraft) &&

                    matchesManufacturer(aircraft) &&

                    matchesSearch(aircraft);

            }

        );

        return sortAircraft(filtered, state.sort);

    }


    /* =====================================================
       11. AIRCRAFT IMAGE RENDERING
       ===================================================== */

    function renderAircraftImage(card, aircraft) {

        const image = getField(card, "image");

        const placeholder = getField(card, "placeholder");

        if (!image || !placeholder || !aircraft.image) {

            return;

        }

        image.addEventListener(

            "load",

            function () {

                image.hidden = false;

                placeholder.hidden = true;

            },

            { once: true }

        );

        image.addEventListener(

            "error",

            function () {

                image.hidden = true;

                placeholder.hidden = false;

            },

            { once: true }

        );

        image.alt =

            "Illustrative " + aircraft.name + " aircraft";

        image.hidden = false;

        placeholder.hidden = true;

        image.src = IMAGE_DIRECTORY + aircraft.image;

    }


    /* =====================================================
       12. AIRCRAFT CARD GENERATION
       ===================================================== */

    function createAircraftCard(aircraft) {

        const template = $("fleet-aircraft-template");

        const fragment = template.content.cloneNode(true);

        const card = fragment.querySelector(

            ".fleet-aircraft-card"

        );

        card.dataset.aircraftId = aircraft.id;

        card.classList.toggle(

            "is-flagship",

            aircraft.flagship

        );

        setField(

            card,

            "manufacturer",

            aircraft.manufacturer

        );

        setField(

            card,

            "category",

            getCategoryName(aircraft)

        );

        setField(card, "name", aircraft.name);

        setField(

            card,

            "description",

            aircraft.description

        );

        setField(

            card,

            "fleet-count",

            formatNumber(aircraft.fleetCount)

        );

        setField(

            card,

            "seat-count",

            formatNumber(aircraft.totalSeats)

        );

        setField(

            card,

            "cabin-count",

            formatNumber(aircraft.cabinCount)

        );

        const flagship = getField(card, "flagship");

        if (flagship) {

            flagship.hidden = !aircraft.flagship;

        }

        const cabins = getField(card, "cabins");

        if (cabins) {

            aircraft.availableCabins.forEach(

                function (cabinId) {

                    const tag = document.createElement("span");

                    tag.className = "fleet-cabin-tag";

                    tag.dataset.cabin = cabinId;

                    tag.textContent = CABIN_NAMES[cabinId];

                    if (cabinId === "first") {

                        tag.classList.add("is-first");

                    }

                    cabins.appendChild(tag);

                }

            );

        }

        const link = getField(card, "link");

        if (link) {

            link.href = "aircraft.html?id=" +

                encodeURIComponent(aircraft.id);

            link.setAttribute(

                "aria-label",

                "Explore " + aircraft.name

            );

        }

        renderAircraftImage(card, aircraft);

        return fragment;

    }


    /* =====================================================
       13. RENDER AIRCRAFT DIRECTORY
       ===================================================== */

    function renderAircraftDirectory() {

        if (!state.ready) {

            return;

        }

        const grid = $("fleet-grid");

        if (!grid) {

            return;

        }

        const results = getFilteredAircraft();

        const fragment = document.createDocumentFragment();

        results.forEach(function (aircraft) {

            fragment.appendChild(

                createAircraftCard(aircraft)

            );

        });

        grid.replaceChildren(fragment);

        const count = results.length;

        const total = state.aircraft.length;

        const label = count === 1

            ? "aircraft type"

            : "aircraft types";

        setText(

            "fleet-results-count",

            "Showing " + count + " of " + total + " " + label

        );

        setHidden("fleet-grid", count === 0);

        setHidden("fleet-empty", count !== 0);

        const hasFilters = Boolean(

            state.search.trim() ||

            state.category !== "all" ||

            state.manufacturer !== "all" ||

            state.sort !== "recommended"

        );

        setHidden("fleet-reset", !hasFilters);

        updateCategoryButtons();

    }


    /* =====================================================
       14. MANUFACTURER DISTRIBUTION
       ===================================================== */

    function getManufacturerCount(manufacturer) {

        return state.aircraft.filter(

            function (aircraft) {

                return aircraft.manufacturer.toLowerCase() ===

                    manufacturer.toLowerCase();

            }

        ).reduce(function (total, aircraft) {

            return total + aircraft.fleetCount;

        }, 0);

    }

    function setBarWidth(id, percentage) {

        const bar = $(id);

        if (bar) {

            bar.style.width = percentage + "%";

        }

    }

    function renderManufacturerDistribution() {

        const total = getTotalAircraft();

        const airbus = getManufacturerCount("Airbus");

        const boeing = getManufacturerCount("Boeing");

        const airbusPercentage = getPercentage(

            airbus,

            total

        );

        const boeingPercentage = getPercentage(

            boeing,

            total

        );

        setText(

            "fleet-airbus-count",

            formatNumber(airbus)

        );

        setText(

            "fleet-boeing-count",

            formatNumber(boeing)

        );

        setText(

            "fleet-airbus-percentage",

            formatPercentage(airbusPercentage)

        );

        setText(

            "fleet-boeing-percentage",

            formatPercentage(boeingPercentage)

        );

        setBarWidth(

            "fleet-airbus-bar",

            airbusPercentage

        );

        setBarWidth(

            "fleet-boeing-bar",

            boeingPercentage

        );

        const chart = $("fleet-manufacturer-chart");

        if (chart) {

            chart.setAttribute(

                "aria-label",

                "Airbus: " + airbus + " aircraft, " +

                formatPercentage(airbusPercentage) +

                ". Boeing: " + boeing + " aircraft, " +

                formatPercentage(boeingPercentage) + "."

            );

        }

    }


    /* =====================================================
       15. DISTRIBUTION BAR GENERATION
       ===================================================== */

    function createDistributionBar(

        name,

        value,

        total,

        colourClass,

        unit

    ) {

        const template = $("fleet-distribution-template");

        const fragment = template.content.cloneNode(true);

        const item = fragment.querySelector(

            ".fleet-distribution-item"

        );

        const percentage = getPercentage(value, total);

        setField(item, "name", name);

        setField(

            item,

            "value",

            formatNumber(value) + " " + unit

        );

        setField(

            item,

            "percentage",

            formatPercentage(percentage)

        );

        const bar = getField(item, "bar");

        if (bar) {

            bar.style.width = percentage + "%";

            if (colourClass) {

                bar.classList.add(colourClass);

            }

        }

        const track = item.querySelector(

            ".fleet-distribution-track"

        );

        if (track) {

            track.setAttribute("aria-hidden", "true");

        }

        return fragment;

    }


    /* =====================================================
       16. AIRCRAFT TYPE DISTRIBUTION
       ===================================================== */

    function renderAircraftDistribution() {

        const container = $("fleet-distribution");

        if (!container) {

            return;

        }

        const total = getTotalAircraft();

        const sorted = sortAircraft(

            state.aircraft,

            "fleet-desc"

        );

        const fragment = document.createDocumentFragment();

        sorted.forEach(function (aircraft) {

            const colourClass =

                aircraft.manufacturer.toLowerCase() === "airbus"

                    ? "is-airbus"

                    : "is-boeing";

            fragment.appendChild(

                createDistributionBar(

                    aircraft.name,

                    aircraft.fleetCount,

                    total,

                    colourClass,

                    "aircraft"

                )

            );

        });

        container.replaceChildren(fragment);

    }


    /* =====================================================
       17. OPERATIONAL DISTRIBUTION
       ===================================================== */

    function renderOperationalDistribution() {

        let narrowBody = 0;

        let wideBody = 0;

        state.aircraft.forEach(function (aircraft) {

            if (aircraft.category === "narrow-body") {

                narrowBody += aircraft.fleetCount;

            } else if (aircraft.category === "wide-body") {

                wideBody += aircraft.fleetCount;

            }

        });

        setText(

            "fleet-narrow-body-count",

            formatNumber(narrowBody)

        );

        setText(

            "fleet-wide-body-count",

            formatNumber(wideBody)

        );

    }


    /* =====================================================
       18. CABIN SEAT DISTRIBUTION
       ===================================================== */

    function getCabinFleetSeats(cabinId) {

        return state.aircraft.reduce(

            function (total, aircraft) {

                return total +

                    aircraft.cabins[cabinId] *

                    aircraft.fleetCount;

            },

            0

        );

    }

    function renderCabinDistribution() {

        const container = $("fleet-cabin-distribution");

        if (!container) {

            return;

        }

        const total = getTotalSeats();

        const fragment = document.createDocumentFragment();

        CABIN_ORDER.forEach(function (cabinId) {

            fragment.appendChild(

                createDistributionBar(

                    CABIN_NAMES[cabinId],

                    getCabinFleetSeats(cabinId),

                    total,

                    "is-" + cabinId,

                    "seats"

                )

            );

        });

        container.replaceChildren(fragment);

    }

    function renderFleetComposition() {

        renderManufacturerDistribution();

        renderAircraftDistribution();

        renderOperationalDistribution();

        renderCabinDistribution();

    }


    /* =====================================================
       19. AIRCRAFT COMPARISON TABLE
       ===================================================== */

    function createComparisonRow(aircraft) {

        const template = $("fleet-comparison-template");

        const fragment = template.content.cloneNode(true);

        const row = fragment.querySelector("tr");

        row.classList.toggle(

            "is-flagship",

            aircraft.flagship

        );

        setField(row, "name", aircraft.name);

        setField(

            row,

            "category",

            getCategoryName(aircraft)

        );

        setField(

            row,

            "fleet-count",

            formatNumber(aircraft.fleetCount)

        );

        setField(

            row,

            "seat-count",

            formatNumber(aircraft.totalSeats)

        );

        CABIN_ORDER.forEach(function (cabinId) {

            const cell = getField(row, cabinId);

            if (!cell) {

                return;

            }

            const count = aircraft.cabins[cabinId];

            cell.textContent = count > 0

                ? formatNumber(count)

                : "—";

            cell.classList.toggle(

                "is-available",

                count > 0

            );

            cell.classList.toggle(

                "is-unavailable",

                count === 0

            );

            if (count === 0) {

                cell.setAttribute(

                    "aria-label",

                    "Not available"

                );

            }

        });

        const link = getField(row, "link");

        if (link) {

            link.href = "aircraft.html?id=" +

                encodeURIComponent(aircraft.id);

            link.setAttribute(

                "aria-label",

                "View " + aircraft.name + " details"

            );

        }

        return fragment;

    }

    function renderComparisonTable() {

        const body = $("fleet-comparison-body");

        if (!body) {

            return;

        }

        const fragment = document.createDocumentFragment();

        const sorted = sortAircraft(

            state.aircraft,

            "recommended"

        );

        sorted.forEach(function (aircraft) {

            fragment.appendChild(

                createComparisonRow(aircraft)

            );

        });

        body.replaceChildren(fragment);

    }


    /* =====================================================
       20. URL FILTER PARAMETERS
       ===================================================== */

    function readURLParameters() {

        const params = new URLSearchParams(

            window.location.search

        );

        const categories = [

            "all",

            "narrow-body",

            "wide-body",

            "flagship"

        ];

        const manufacturers = [

            "all",

            "airbus",

            "boeing"

        ];

        const sorts = [

            "recommended",

            "name-asc",

            "fleet-desc",

            "seats-desc",

            "seats-asc"

        ];

        const category = params.get("category");

        const manufacturer = params.get("manufacturer");

        const sort = params.get("sort");

        state.search = (

            params.get("search") || ""

        ).slice(0, 150);

        if (categories.includes(category)) {

            state.category = category;

        }

        if (manufacturers.includes(manufacturer)) {

            state.manufacturer = manufacturer;

        }

        if (sorts.includes(sort)) {

            state.sort = sort;

        }

    }

    function updateURLParameters() {

        const url = new URL(window.location.href);

        const filters = {

            search: state.search.trim(),

            category: state.category === "all"

                ? ""

                : state.category,

            manufacturer: state.manufacturer === "all"

                ? ""

                : state.manufacturer,

            sort: state.sort === "recommended"

                ? ""

                : state.sort

        };

        Object.entries(filters).forEach(

            function ([key, value]) {

                if (value) {

                    url.searchParams.set(key, value);

                } else {

                    url.searchParams.delete(key);

                }

            }

        );

        window.history.replaceState(

            null,

            "",

            url.pathname + url.search + url.hash

        );

    }


    /* =====================================================
       21. FILTER CONTROL SYNCHRONISATION
       ===================================================== */

    function updateCategoryButtons() {

        const group = $("fleet-category-filters");

        if (!group) {

            return;

        }

        group.querySelectorAll("[data-category]")

            .forEach(function (button) {

                const active =

                    button.dataset.category === state.category;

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

    function synchroniseControls() {

        const search = $("fleet-search");

        const manufacturer = $("fleet-manufacturer");

        const sort = $("fleet-sort");

        if (search) {

            search.value = state.search;

        }

        if (manufacturer) {

            manufacturer.value = state.manufacturer;

        }

        if (sort) {

            sort.value = state.sort;

        }

        updateCategoryButtons();

    }

    function applyFilters() {

        updateURLParameters();

        renderAircraftDirectory();

    }

    function resetFilters() {

        state.search = "";

        state.manufacturer = "all";

        state.category = "all";

        state.sort = "recommended";

        synchroniseControls();

        applyFilters();

    }


    /* =====================================================
       22. SEARCH, FILTER AND SORT EVENTS
       ===================================================== */

    function initialiseFilters() {

        const search = $("fleet-search");

        const manufacturer = $("fleet-manufacturer");

        const sort = $("fleet-sort");

        const categories = $("fleet-category-filters");

        if (search) {

            search.maxLength = 150;

            search.addEventListener(

                "input",

                function () {

                    state.search = search.value;

                    applyFilters();

                }

            );

        }

        if (manufacturer) {

            manufacturer.addEventListener(

                "change",

                function () {

                    state.manufacturer = manufacturer.value;

                    applyFilters();

                }

            );

        }

        if (sort) {

            sort.addEventListener(

                "change",

                function () {

                    state.sort = sort.value;

                    applyFilters();

                }

            );

        }

        if (categories) {

            categories.querySelectorAll("[data-category]")

                .forEach(function (button) {

                    button.addEventListener(

                        "click",

                        function () {

                            state.category =

                                button.dataset.category;

                            applyFilters();

                        }

                    );

                });

        }

        [

            $("fleet-reset"),

            $("fleet-empty-reset")

        ].forEach(function (button) {

            if (button) {

                button.addEventListener(

                    "click",

                    function () {

                        resetFilters();

                        if (search) {

                            search.focus({

                                preventScroll: true

                            });

                        }

                    }

                );

            }

        });

    }


    /* =====================================================
       23. AIRCRAFT CATEGORY SHORTCUTS
       ===================================================== */

    function initialiseCategoryLinks() {

        document.querySelectorAll(

            "[data-fleet-category-link]"

        ).forEach(function (button) {

            button.addEventListener(

                "click",

                function () {

                    if (!state.ready) {

                        return;

                    }

                    state.search = "";

                    state.manufacturer = "all";

                    state.sort = "recommended";

                    state.category =

                        button.dataset.fleetCategoryLink;

                    synchroniseControls();

                    applyFilters();

                    scrollToDirectory();

                    const group = $("fleet-category-filters");

                    if (group) {

                        const active = group.querySelector(

                            ".is-active"

                        );

                        if (active) {

                            active.focus({

                                preventScroll: true

                            });

                        }

                    }

                }

            );

        });

    }


    /* =====================================================
       24. FAQ ACCORDION
       ===================================================== */

    function initialiseFAQ() {

        document.querySelectorAll(

            ".experience-faq-list"

        ).forEach(function (group) {

            const items = group.querySelectorAll(

                ".experience-faq"

            );

            items.forEach(function (item) {

                item.addEventListener(

                    "toggle",

                    function () {

                        if (!item.open) {

                            return;

                        }

                        items.forEach(function (other) {

                            if (

                                other !== item &&

                                other.open

                            ) {

                                other.open = false;

                            }

                        });

                    }

                );

            });

        });

    }


    /* =====================================================
       25. RETRY CONTROL
       ===================================================== */

    function initialiseRetry() {

        const retry = $("fleet-retry");

        if (retry) {

            retry.addEventListener(

                "click",

                loadFleet

            );

        }

    }


    /* =====================================================
       26. APPLICATION INITIALISATION
       ===================================================== */

    function initialise() {

        if (document.body.dataset.experience !== "fleet") {

            return;

        }

        readURLParameters();

        synchroniseControls();

        initialiseFilters();

        initialiseCategoryLinks();

        initialiseFAQ();

        initialiseRetry();

        loadFleet();

    }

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


/* =========================================================
   END OF OUR FLEET CONTROLLER
   ========================================================= */
