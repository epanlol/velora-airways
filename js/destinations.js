
/* ==================================================
   VELORA AIRWAYS
   Destinations Directory
   ================================================== */

document.addEventListener("DOMContentLoaded", () => {

    "use strict";


    /* 01. CONFIGURATION
       ============================================== */

    const CONFIG = Object.freeze({

        airportsURL: "data/airports.json",

        faresURL: "data/fares.json",

        imageDirectory: "assets/images/destinations/",

        hub: "KUL",

        pageSize: 12,

        currency: "MYR"

    });


    const FEATURED_DESTINATIONS = [

        "NRT",
        "LHR",
        "DXB",
        "SYD",
        "ICN",
        "SIN"

    ];


    const DESTINATION_IMAGES = {

        NRT: "tokyo.webp",

        LHR: "london.webp",

        DXB: "dubai.webp",

        SYD: "sydney.webp",

        ICN: "seoul.webp",

        SIN: "singapore.webp"

    };


    const FEATURED_DESCRIPTIONS = {

        NRT: "Discover a captivating blend of timeless traditions, modern innovation and unforgettable Japanese hospitality.",

        LHR: "Explore iconic landmarks, historic streets, world-class museums and the vibrant energy of Britain's capital.",

        DXB: "Experience extraordinary architecture, golden deserts, luxury shopping and remarkable Arabian hospitality.",

        SYD: "Discover spectacular harbour views, beautiful beaches and Australia's relaxed coastal lifestyle.",

        ICN: "Immerse yourself in Korean culture, historic palaces, exciting cuisine and contemporary city life.",

        SIN: "Explore futuristic gardens, diverse neighbourhoods and exceptional culinary experiences in the Lion City."

    };


    const REGION_ORDER = [

        "Domestic",

        "Southeast Asia",

        "East Asia",

        "South Asia",

        "Middle East",

        "Oceania",

        "Europe"

    ];


    const REGION_LABELS = {

        "Domestic": "Malaysia",

        "Southeast Asia": "Southeast Asia",

        "East Asia": "East Asia",

        "South Asia": "South Asia",

        "Middle East": "Middle East",

        "Oceania": "Oceania",

        "Europe": "Europe"

    };


    const state = {

        destinations: [],

        filteredDestinations: [],

        region: "all",

        search: "",

        sort: "recommended",

        visibleCount: CONFIG.pageSize,

        loading: false

    };


    /* 02. DOM REFERENCES
       ============================================== */

    const $ = id => document.getElementById(id);


    const elements = {

        featured: $("featured-destinations"),

        networkCount: $("network-destination-count"),

        search: $("destination-search-input"),

        sort: $("destination-sort"),

        filters: $("destination-region-filters"),

        resultsCount: $("destination-results-count"),

        reset: $("destination-reset"),

        loading: $("destination-loading"),

        error: $("destination-error"),

        errorMessage: $("destination-error-message"),

        retry: $("destination-retry"),

        grid: $("destination-grid"),

        empty: $("destination-empty"),

        emptyReset: $("destination-empty-reset"),

        loadMore: $("destination-load-more")

    };


    /* 03. GENERAL UTILITIES
       ============================================== */

    function setField(root, name, value) {

        const element = root.querySelector(

            `[data-field="${name}"]`

        );

        if (element) {

            element.textContent = value ?? "";

        }

    }


    function getField(root, name) {

        return root.querySelector(

            `[data-field="${name}"]`

        );

    }


    function cloneTemplate(id) {

        const template = $(id);

        if (!template) {

            throw new Error(

                `Missing destination template: ${id}`

            );

        }

        return template.content

            .firstElementChild

            .cloneNode(true);

    }


    function normaliseText(value) {

        return String(value ?? "")

            .normalize("NFD")

            .replace(/[\u0300-\u036f]/g, "")

            .trim()

            .toLowerCase();

    }


    function formatMoney(amount) {

        if (

            amount === null ||

            amount === undefined ||

            !Number.isFinite(Number(amount))

        ) {

            return "View fares";

        }

        return new Intl.NumberFormat("en-MY", {

            style: "currency",

            currency: CONFIG.currency,

            currencyDisplay: "code",

            minimumFractionDigits: 2,

            maximumFractionDigits: 2

        }).format(Number(amount));

    }


    function getRegionLabel(region) {

        return REGION_LABELS[region] || region;

    }


    function getImage(code) {

        const filename = DESTINATION_IMAGES[code];

        return filename

            ? CONFIG.imageDirectory + filename

            : null;

    }


    function getDestinationURL(code) {

        const params = new URLSearchParams({

            code: code

        });

        return `destination.html?${params.toString()}`;

    }


    function getBookingURL(code) {

        const params = new URLSearchParams({

            origin: CONFIG.hub,

            destination: code,

            trip: "return",

            cabin: "economy",

            passengers: "1"

        });

        return `book.html?${params.toString()}`;

    }


    /* 04. DATABASE LOADING
       ============================================== */

    async function fetchJSON(url) {

        const response = await fetch(url);

        if (!response.ok) {

            throw new Error(

                `Unable to load ${url}.`

            );

        }

        return response.json();

    }


    function getRouteFare(fares, code) {

        const routeFare = fares.routeFares?.[code];

        if (routeFare === undefined || routeFare === null) {

            return null;

        }

        const amount = Number(routeFare);

        return Number.isFinite(amount) && amount >= 0

            ? amount

            : null;

    }


    async function loadDestinationData() {

        const [airports, fares] = await Promise.all([

            fetchJSON(CONFIG.airportsURL),

            fetchJSON(CONFIG.faresURL)

        ]);


        if (!Array.isArray(airports)) {

            throw new Error(

                "The airport database has an invalid format."

            );

        }


        if (!fares || !fares.routeFares) {

            throw new Error(

                "The fare database has an invalid format."

            );

        }


        state.destinations = airports

            .filter(airport =>

                airport.code !== CONFIG.hub &&

                airport.code &&

                airport.city

            )

            .map((airport, index) => ({

                ...airport,

                code: String(airport.code).toUpperCase(),

                price: getRouteFare(

                    fares,

                    airport.code

                ),

                image: getImage(airport.code),

                description:

                    FEATURED_DESCRIPTIONS[airport.code] || "",

                featured:

                    FEATURED_DESTINATIONS.includes(

                        airport.code

                    ),

                originalIndex: index

            }));


        if (state.destinations.length === 0) {

            throw new Error(

                "No destinations were found in the database."

            );

        }


        elements.networkCount.textContent =

            state.destinations.length;

    }


    /* 05. FEATURED DESTINATION CARDS
       ============================================== */

    function createFeaturedCard(destination) {

        const card = cloneTemplate(

            "featured-destination-template"

        );


        const image = getField(card, "image");

        const exploreLink = getField(

            card,

            "explore-link"

        );


        if (destination.image) {

            image.src = destination.image;

            image.alt = destination.city;


            image.addEventListener("error", () => {

                image.hidden = true;

            }, { once: true });

        } else {

            image.hidden = true;

        }


        setField(

            card,

            "region",

            getRegionLabel(destination.region)

        );


        setField(card, "code", destination.code);

        setField(card, "country", destination.country);

        setField(card, "city", destination.city);


        setField(

            card,

            "description",

            destination.description

        );


        setField(

            card,

            "price",

            formatMoney(destination.price)

        );


        exploreLink.href = getDestinationURL(

            destination.code

        );


        exploreLink.setAttribute(

            "aria-label",

            `Explore ${destination.city}`

        );


        return card;

    }


    function renderFeaturedDestinations() {

        const fragment = document.createDocumentFragment();


        FEATURED_DESTINATIONS.forEach(code => {

            const destination = state.destinations.find(

                item => item.code === code

            );


            if (destination) {

                fragment.appendChild(

                    createFeaturedCard(destination)

                );

            }

        });


        elements.featured.replaceChildren(fragment);

    }


    /* 06. DIRECTORY DESTINATION CARDS
       ============================================== */

    function createDestinationCard(destination) {

        const card = cloneTemplate(

            "destination-card-template"

        );


        const image = getField(card, "image");

        const placeholder = getField(

            card,

            "placeholder"

        );


        setField(

            card,

            "placeholder-code",

            destination.code

        );


        if (destination.image) {

            image.src = destination.image;

            image.alt = destination.city;

            image.hidden = false;

            placeholder.hidden = true;


            image.addEventListener("error", () => {

                image.hidden = true;

                placeholder.hidden = false;

            }, { once: true });

        } else {

            image.hidden = true;

            placeholder.hidden = false;

        }


        setField(

            card,

            "region",

            getRegionLabel(destination.region)

        );


        setField(card, "code", destination.code);

        setField(card, "country", destination.country);

        setField(card, "city", destination.city);

        setField(card, "airport", destination.name);


        setField(

            card,

            "price",

            formatMoney(destination.price)

        );


        const exploreLink = getField(

            card,

            "explore-link"

        );


        exploreLink.href = getDestinationURL(

            destination.code

        );


        exploreLink.setAttribute(

            "aria-label",

            `Explore ${destination.city}`

        );


        const bookingLink = getField(

            card,

            "booking-link"

        );


        bookingLink.href = getBookingURL(

            destination.code

        );


        bookingLink.setAttribute(

            "aria-label",

            `Book a flight to ${destination.city}`

        );


        return card;

    }


    /* 07. DESTINATION SEARCH
       ============================================== */

    function matchesSearch(destination, query) {

        if (!query) return true;


        const searchableText = normaliseText([

            destination.city,

            destination.country,

            destination.code,

            destination.name,

            destination.region,

            getRegionLabel(destination.region)

        ].join(" "));


        const words = normaliseText(query)

            .split(/\s+/)

            .filter(Boolean);


        return words.every(word =>

            searchableText.includes(word)

        );

    }


    /* 08. DESTINATION SORTING
       ============================================== */

    function sortDestinations(destinations) {

        const results = [...destinations];


        switch (state.sort) {

            case "name-asc":

                results.sort((a, b) =>

                    a.city.localeCompare(b.city)

                );

                break;


            case "name-desc":

                results.sort((a, b) =>

                    b.city.localeCompare(a.city)

                );

                break;


            case "price-asc":

                results.sort((a, b) => {

                    if (a.price === null) {

                        return b.price === null ? 0 : 1;

                    }

                    if (b.price === null) return -1;

                    return a.price - b.price;

                });

                break;


            case "price-desc":

                results.sort((a, b) => {

                    if (a.price === null) {

                        return b.price === null ? 0 : 1;

                    }

                    if (b.price === null) return -1;

                    return b.price - a.price;

                });

                break;


            default:

                results.sort((a, b) => {

                    const featuredDifference =

                        Number(b.featured) -

                        Number(a.featured);


                    if (featuredDifference !== 0) {

                        return featuredDifference;

                    }


                    if (a.featured && b.featured) {

                        return FEATURED_DESTINATIONS.indexOf(a.code) -

                            FEATURED_DESTINATIONS.indexOf(b.code);

                    }


                    const regionDifference =

                        REGION_ORDER.indexOf(a.region) -

                        REGION_ORDER.indexOf(b.region);


                    if (regionDifference !== 0) {

                        return regionDifference;

                    }


                    return a.originalIndex -

                        b.originalIndex;

                });

        }


        return results;

    }


    /* 09. APPLY FILTERS
       ============================================== */

    function applyFilters(resetPagination = true) {

        if (resetPagination) {

            state.visibleCount = CONFIG.pageSize;

        }


        const filtered = state.destinations.filter(

            destination => {

                const matchesRegion =

                    state.region === "all" ||

                    destination.region === state.region;


                return matchesRegion && matchesSearch(

                    destination,

                    state.search

                );

            }

        );


        state.filteredDestinations =

            sortDestinations(filtered);


        renderDestinationGrid();

        updateFilterButtons();

        updateResultsCount();

        updateResetButton();

    }


    /* 10. RENDER DESTINATION DIRECTORY
       ============================================== */

    function renderDestinationGrid() {

        const visibleDestinations =

            state.filteredDestinations.slice(

                0,

                state.visibleCount

            );


        const fragment = document.createDocumentFragment();


        visibleDestinations.forEach(destination => {

            fragment.appendChild(

                createDestinationCard(destination)

            );

        });


        elements.grid.replaceChildren(fragment);


        const hasResults =

            state.filteredDestinations.length > 0;


        elements.empty.hidden = hasResults;

        elements.grid.hidden = !hasResults;


        elements.loadMore.hidden =

            !hasResults ||

            state.visibleCount >=

                state.filteredDestinations.length;

    }


    function updateResultsCount() {

        const total = state.filteredDestinations.length;


        const visible = Math.min(

            state.visibleCount,

            total

        );


        if (total === 0) {

            elements.resultsCount.textContent =

                "No matching destinations";

            return;

        }


        const label = total === 1

            ? "destination"

            : "destinations";


        elements.resultsCount.textContent =

            `Showing ${visible} of ${total} ${label}`;

    }


    function updateFilterButtons() {

        elements.filters

            .querySelectorAll("[data-region]")

            .forEach(button => {

                const active =

                    button.dataset.region === state.region;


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


    function updateResetButton() {

        const hasFilters =

            state.region !== "all" ||

            state.search !== "" ||

            state.sort !== "recommended";


        elements.reset.hidden = !hasFilters;

    }


    /* 11. RESET AND PAGINATION
       ============================================== */

    function resetFilters() {

        state.region = "all";

        state.search = "";

        state.sort = "recommended";

        state.visibleCount = CONFIG.pageSize;


        elements.search.value = "";

        elements.sort.value = "recommended";


        applyFilters();

        updateURL();

    }


    function loadMoreDestinations() {

        const previousCount = state.visibleCount;


        state.visibleCount += CONFIG.pageSize;


        applyFilters(false);


        const firstNewCard =

            elements.grid.children[previousCount];


        if (firstNewCard) {

            const firstLink =

                firstNewCard.querySelector("a");


            if (firstLink) {

                firstLink.focus({

                    preventScroll: true

                });

            }


            const reducedMotion = window.matchMedia(

                "(prefers-reduced-motion: reduce)"

            ).matches;


            firstNewCard.scrollIntoView({

                behavior: reducedMotion ? "auto" : "smooth",

                block: "nearest"

            });

        }

    }


    /* 12. URL FILTER PARAMETERS
       ============================================== */

    function restoreURLFilters() {

        const params = new URLSearchParams(

            window.location.search

        );


        const region = params.get("region");


        if (

            region === "all" ||

            REGION_ORDER.includes(region)

        ) {

            state.region = region;

        }


        state.search = params.get("search") || "";


        const sort = params.get("sort");


        const validSorts = [

            "recommended",

            "name-asc",

            "name-desc",

            "price-asc",

            "price-desc"

        ];


        if (validSorts.includes(sort)) {

            state.sort = sort;

        }


        elements.search.value = state.search;

        elements.sort.value = state.sort;

    }


    function updateURL() {

        const url = new URL(window.location.href);


        if (state.region !== "all") {

            url.searchParams.set(

                "region",

                state.region

            );

        } else {

            url.searchParams.delete("region");

        }


        if (state.search) {

            url.searchParams.set(

                "search",

                state.search

            );

        } else {

            url.searchParams.delete("search");

        }


        if (state.sort !== "recommended") {

            url.searchParams.set(

                "sort",

                state.sort

            );

        } else {

            url.searchParams.delete("sort");

        }


        window.history.replaceState(

            null,

            "",

            url

        );

    }


    /* 13. LOADING AND ERROR STATES
       ============================================== */

    function setLoading(loading) {

        state.loading = loading;

        elements.loading.hidden = !loading;


        elements.search.disabled = loading;

        elements.sort.disabled = loading;

        elements.retry.disabled = loading;


        elements.filters

            .querySelectorAll("button")

            .forEach(button => {

                button.disabled = loading;

            });


        elements.grid.setAttribute(

            "aria-busy",

            String(loading)

        );


        if (loading) {

            elements.error.hidden = true;

            elements.empty.hidden = true;

            elements.grid.hidden = true;

            elements.loadMore.hidden = true;

            elements.reset.hidden = true;


            elements.resultsCount.textContent =

                "Loading destinations...";

        }

    }


    function showError(error) {

        elements.error.hidden = false;

        elements.grid.hidden = true;

        elements.empty.hidden = true;

        elements.loadMore.hidden = true;

        elements.reset.hidden = true;


        elements.errorMessage.textContent =

            "The destination directory could not be loaded. " +

            "Please check your connection and try again.";


        elements.resultsCount.textContent =

            "Destinations unavailable";


        const message = document.createElement("p");

        message.className = "text-muted";

        message.textContent =

            "Featured destinations are temporarily unavailable.";


        elements.featured.replaceChildren(message);


        console.error(

            "Velora destination directory:",

            error

        );

    }


    /* 14. EVENT LISTENERS
       ============================================== */

    function initialiseEvents() {

        elements.search.addEventListener(

            "input",

            event => {

                state.search = event.target.value.trim();

                applyFilters();

                updateURL();

            }

        );


        elements.sort.addEventListener(

            "change",

            event => {

                state.sort = event.target.value;

                applyFilters();

                updateURL();

            }

        );


        elements.filters.addEventListener(

            "click",

            event => {

                const button = event.target.closest(

                    "[data-region]"

                );


                if (!button || state.loading) return;


                state.region = button.dataset.region;


                applyFilters();

                updateURL();

            }

        );


        elements.reset.addEventListener(

            "click",

            resetFilters

        );


        elements.emptyReset.addEventListener(

            "click",

            () => {

                resetFilters();

                elements.search.focus();

            }

        );


        elements.loadMore.addEventListener(

            "click",

            loadMoreDestinations

        );


        elements.retry.addEventListener(

            "click",

            initialiseDirectory

        );

    }


    /* 15. INITIALISE DESTINATION DIRECTORY
       ============================================== */

    async function initialiseDirectory() {

        if (state.loading) return;


        setLoading(true);


        try {

            await loadDestinationData();


            renderFeaturedDestinations();


            setLoading(false);


            elements.error.hidden = true;


            applyFilters();


        } catch (error) {

            setLoading(false);

            showError(error);

        }

    }


    /* 16. START PAGE
       ============================================== */

    restoreURLFilters();

    initialiseEvents();

    initialiseDirectory();

});
