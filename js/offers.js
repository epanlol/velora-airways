
/* ==================================================
   VELORA AIRWAYS
   Special Offers
   ================================================== */

document.addEventListener("DOMContentLoaded", () => {

    "use strict";


    /* 01. CONFIGURATION
       ============================================== */

    const CONFIG = {

        hub: "KUL",

        pageSize: 9,

        currency: "MYR",

        airportsURL: "data/airports.json",

        flightsURL: "data/flights.json",

        faresURL: "data/fares.json",

        destinationsURL: "data/destinations.json"

    };


    const DESTINATION_IMAGES = {

        NRT: "tokyo.webp",

        LHR: "london.webp",

        DXB: "dubai.webp",

        SYD: "sydney.webp",

        ICN: "seoul.webp",

        SIN: "singapore.webp"

    };


    const CABIN_NAMES = {

        economy: "Economy",

        "premium-economy": "Premium Economy",

        business: "Business Class",

        first: "First Class"

    };


    /* 02. PROMOTIONAL CAMPAIGNS
       ============================================== */

    const CAMPAIGNS = [

        {
            code: "NRT",
            cabin: "economy",
            badge: "Destination spotlight",
            description:
                "Discover a captivating blend of Japanese tradition, modern innovation and unforgettable culinary experiences."
        },

        {
            code: "DXB",
            cabin: "economy",
            badge: "City escape",
            description:
                "Experience extraordinary architecture, desert landscapes and world-class shopping in Dubai."
        },

        {
            code: "LHR",
            cabin: "economy",
            badge: "European adventure",
            description:
                "Explore historic landmarks, remarkable museums and the vibrant cultural atmosphere of London."
        },

        {
            code: "SYD",
            cabin: "economy",
            badge: "Discover Australia",
            description:
                "Discover iconic harbour views, beautiful beaches and the relaxed atmosphere of Australia's coastal metropolis."
        },

        {
            code: "ICN",
            cabin: "economy",
            badge: "Cultural discovery",
            description:
                "Experience historic palaces, contemporary culture, exciting shopping districts and authentic Korean cuisine."
        },

        {
            code: "SIN",
            cabin: "economy",
            badge: "Weekend escape",
            description:
                "Enjoy spectacular gardens, distinctive architecture and exceptional dining just a short flight away."
        },

        {
            code: "KCH",
            cabin: "economy",
            badge: "Discover Malaysia",
            description:
                "Explore Sarawak's rich heritage, scenic waterfront and extraordinary natural landscapes."
        },

        {
            code: "BKI",
            cabin: "economy",
            badge: "Nature escape",
            description:
                "Discover tropical islands, mountain landscapes and spectacular sunsets in Sabah."
        },

        {
            code: "PEN",
            cabin: "economy",
            badge: "Great value",
            description:
                "Experience George Town's historic streets, vibrant street art and celebrated Malaysian cuisine."
        },

        {
            code: "LGK",
            cabin: "economy",
            badge: "Island getaway",
            description:
                "Relax on beautiful beaches and explore the natural wonders of Malaysia's island paradise."
        },

        {
            code: "MYY",
            cabin: "economy",
            badge: "Explore Borneo",
            description:
                "Discover Sarawak's coastal charm, cultural heritage and remarkable natural attractions."
        },

        {
            code: "SBW",
            cabin: "economy",
            badge: "Discover Malaysia",
            description:
                "Experience riverside scenery, distinctive local cuisine and the cultural heritage of central Sarawak."
        },

        {
            code: "BKK",
            cabin: "economy",
            badge: "City adventure",
            description:
                "Explore magnificent temples, lively markets and the distinctive flavours of Thailand."
        },

        {
            code: "DPS",
            cabin: "economy",
            badge: "Tropical escape",
            description:
                "Discover peaceful rice terraces, beautiful coastlines and Bali's distinctive cultural traditions."
        },

        {
            code: "HKT",
            cabin: "economy",
            badge: "Beach getaway",
            description:
                "Escape to turquoise waters, tropical beaches and unforgettable island experiences."
        },

        {
            code: "MLE",
            cabin: "economy",
            badge: "Island paradise",
            description:
                "Discover spectacular Indian Ocean scenery, crystal-clear waters and peaceful island surroundings."
        },

        {
            code: "HKG",
            cabin: "economy",
            badge: "Urban discovery",
            description:
                "Explore dramatic skylines, vibrant neighbourhoods and a remarkable international dining scene."
        },

        {
            code: "AKL",
            cabin: "economy",
            badge: "Beyond the ordinary",
            description:
                "Experience beautiful harbours, volcanic landscapes and the natural beauty of New Zealand."
        },

        {
            code: "NRT",
            cabin: "premium-economy",
            badge: "Premium escape",
            description:
                "Discover Japan with enhanced seating comfort, generous baggage and priority boarding."
        },

        {
            code: "SYD",
            cabin: "premium-economy",
            badge: "Elevated comfort",
            description:
                "Enjoy additional comfort and thoughtful premium benefits on your journey to Australia."
        },

        {
            code: "LHR",
            cabin: "premium-economy",
            badge: "Long-haul comfort",
            description:
                "Make your European adventure even more memorable with our enhanced Premium Economy experience."
        },

        {
            code: "DXB",
            cabin: "business",
            badge: "Business experience",
            description:
                "Experience refined hospitality, premium dining and complimentary lounge access on your journey to Dubai."
        },

        {
            code: "ICN",
            cabin: "business",
            badge: "Elevated journey",
            description:
                "Discover South Korea with premium comfort, personalised service and exclusive travel benefits."
        },

        {
            code: "SIN",
            cabin: "business",
            badge: "Business escape",
            description:
                "Enjoy an elevated regional travel experience with Business Class comfort and premium privileges."
        },

        {
            code: "LHR",
            cabin: "business",
            badge: "Premium long-haul",
            description:
                "Experience exceptional long-haul hospitality, refined dining and premium comfort on your journey to London."
        },

        {
            code: "NRT",
            cabin: "first",
            badge: "Flagship experience",
            description:
                "Discover our most exclusive travel experience aboard selected flagship Airbus A350-1000 services to Tokyo."
        },

        {
            code: "LHR",
            cabin: "first",
            badge: "Beyond exceptional",
            description:
                "Experience the highest level of Velora Airways hospitality on eligible flagship services to London."
        },

        {
            code: "SYD",
            cabin: "first",
            badge: "Exclusive journey",
            description:
                "Elevate your Australian adventure with our most exclusive cabin experience on eligible flagship services."
        }

    ];


    /* 03. APPLICATION STATE
       ============================================== */

    const state = {

        airports: [],

        flights: [],

        fares: {},

        destinations: {},

        offers: [],

        category: "all",

        search: "",

        sort: "recommended",

        visibleCount: CONFIG.pageSize,

        ready: false

    };


    /* 04. DOM UTILITIES
       ============================================== */

    const $ = id => document.getElementById(id);


    function setText(id, value) {

        const element = $(id);

        if (element) {

            element.textContent = value ?? "";

        }

    }


    function getField(root, field) {

        return root.querySelector(
            `[data-field="${field}"]`
        );

    }


    function setField(root, field, value) {

        const element = getField(root, field);

        if (element) {

            element.textContent = value ?? "";

        }

    }


    function cloneTemplate(id) {

        return $(id)

            .content

            .firstElementChild

            .cloneNode(true);

    }


    function formatMoney(amount) {

        if (!Number.isFinite(amount)) {

            return "Fare unavailable";

        }

        return new Intl.NumberFormat(

            "en-MY",

            {

                style: "currency",

                currency: CONFIG.currency,

                currencyDisplay: "code",

                minimumFractionDigits: 2,

                maximumFractionDigits: 2

            }

        ).format(amount);

    }


    /* 05. DATABASE LOADING
       ============================================== */

    async function fetchJSON(url) {

        const response = await fetch(url);

        if (!response.ok) {

            throw new Error(
                `Unable to load ${url}`
            );

        }

        return response.json();

    }


    async function loadDatabases() {

        const [

            airports,

            flights,

            fares,

            destinations

        ] = await Promise.all([

            fetchJSON(CONFIG.airportsURL),

            fetchJSON(CONFIG.flightsURL),

            fetchJSON(CONFIG.faresURL),

            fetchJSON(CONFIG.destinationsURL)

        ]);


        if (

            !Array.isArray(airports) ||

            !Array.isArray(flights) ||

            !fares?.routeFares ||

            !fares?.cabinClasses ||

            !fares?.farePackages ||

            !destinations ||

            typeof destinations !== "object"

        ) {

            throw new Error(
                "Invalid offers database."
            );

        }


        state.airports = airports;

        state.flights = flights;

        state.fares = fares;

        state.destinations = destinations;

    }


    /* 06. AIRPORT AND CABIN UTILITIES
       ============================================== */

    function getAirport(code) {

        return state.airports.find(

            airport => airport.code === code

        );

    }


    function getCabinConfiguration(cabin) {

        return state.fares.cabinClasses?.[cabin];

    }


    function getCabinName(cabin) {

        return CABIN_NAMES[cabin] ||

            getCabinConfiguration(cabin)?.name ||

            cabin;

    }


    function getCabinAvailability(code, cabin) {

        return state.flights.some(flight => {

            return (

                flight.origin === CONFIG.hub &&

                flight.destination === code &&

                Array.isArray(flight.availableCabins) &&

                flight.availableCabins.includes(cabin) &&

                Array.isArray(flight.operatingDays) &&

                flight.operatingDays.length > 0

            );

        });

    }


    /* 07. FARE CALCULATIONS
       ============================================== */

    function roundMoney(amount) {

        return Math.round(

            (amount + Number.EPSILON) * 100

        ) / 100;

    }


    function calculateOfferFare(

        code,

        cabin = "economy",

        packageId = "essential"

    ) {

        const rawFare = state.fares.routeFares?.[code];

        const cabinConfig = getCabinConfiguration(cabin);

        const packageConfig =

            state.fares.farePackages?.[packageId];


        if (

            rawFare == null ||

            !cabinConfig ||

            !packageConfig

        ) {

            return NaN;

        }


        const baseFare = Number(rawFare);

        const cabinMultiplier = Number(

            cabinConfig.multiplier

        );

        const packageMultiplier = Number(

            packageConfig.multiplier

        );


        if (

            !Number.isFinite(baseFare) ||

            !Number.isFinite(cabinMultiplier) ||

            !Number.isFinite(packageMultiplier) ||

            baseFare <= 0 ||

            cabinMultiplier <= 0 ||

            packageMultiplier <= 0

        ) {

            return NaN;

        }


        return roundMoney(

            baseFare *

            cabinMultiplier *

            packageMultiplier

        );

    }


    function getCheckedBaggage(

        cabin,

        packageId = "essential"

    ) {

        const cabinConfig = getCabinConfiguration(cabin);

        const packageConfig =

            state.fares.farePackages?.[packageId];


        const base = Number(

            cabinConfig?.checkedBaggageKg

        );


        const additional = Number(

            packageConfig?.additionalBaggageKg ?? 0

        );


        if (

            !Number.isFinite(base) ||

            !Number.isFinite(additional)

        ) {

            return null;

        }


        return base + additional;

    }


    /* 08. BUILD PROMOTIONAL OFFERS
       ============================================== */

    function buildOffers() {

        state.offers = CAMPAIGNS

            .map((campaign, index) => {

                const airport = getAirport(

                    campaign.code

                );


                if (!airport) {

                    return null;

                }


                const available = getCabinAvailability(

                    campaign.code,

                    campaign.cabin

                );


                if (!available) {

                    return null;

                }


                const price = calculateOfferFare(

                    campaign.code,

                    campaign.cabin

                );


                if (!Number.isFinite(price)) {

                    return null;

                }


                const destination =

                    state.destinations[campaign.code];


                return {

                    id:

                        `${campaign.code}-${campaign.cabin}`,

                    code: campaign.code,

                    city: airport.city,

                    country: airport.country,

                    region: airport.region,

                    cabin: campaign.cabin,

                    cabinName: getCabinName(

                        campaign.cabin

                    ),

                    packageId: "essential",

                    badge: campaign.badge,

                    description:

                        campaign.description ||

                        destination?.tagline ||

                        `Discover ${airport.city} with Velora Airways.`,

                    price,

                    baggage: getCheckedBaggage(

                        campaign.cabin

                    ),

                    image:

                        DESTINATION_IMAGES[campaign.code] ||

                        null,

                    domestic:

                        airport.region === "Domestic",

                    premium:

                        campaign.cabin !== "economy",

                    order: index

                };

            })

            .filter(Boolean);


        if (!state.offers.length) {

            throw new Error(

                "No eligible promotional fares were found."

            );

        }

    }


    /* 09. BOOKING AND DESTINATION LINKS
       ============================================== */

    function bookingURL(

        code,

        cabin = "economy",

        packageId = "essential"

    ) {

        const params = new URLSearchParams({

            origin: CONFIG.hub,

            destination: code,

            trip: "one-way",

            cabin,

            passengers: "1",

            fare: packageId

        });


        return `book.html?${params.toString()}`;

    }


    function destinationURL(code) {

        return (

            "destination.html?code=" +

            encodeURIComponent(code)

        );

    }


    /* 10. FEATURED OFFER
       ============================================== */

    function renderFeaturedOffer() {

        const price = calculateOfferFare(

            "NRT",

            "economy",

            "essential"

        );


        const available = getCabinAvailability(

            "NRT",

            "economy"

        );


        const link = $("featured-offer-book");


        if (

            !Number.isFinite(price) ||

            !available

        ) {

            setText(

                "featured-offer-price",

                "Fare unavailable"

            );


            link.href = "book.html";


            link.setAttribute(

                "aria-label",

                "Search available flights"

            );


            return;

        }


        setText(

            "featured-offer-price",

            formatMoney(price)

        );


        link.href = bookingURL(

            "NRT",

            "economy",

            "essential"

        );


        link.removeAttribute("aria-label");

    }


    /* 11. CATEGORY FILTERING
       ============================================== */

    function matchesCategory(offer) {

        switch (state.category) {

            case "domestic":

                return offer.domestic &&

                    !offer.premium;


            case "international":

                return !offer.domestic &&

                    !offer.premium;


            case "premium":

                return offer.premium;


            default:

                return true;

        }

    }


    function setCategory(category) {

        const validCategories = [

            "all",

            "domestic",

            "international",

            "premium"

        ];


        if (!validCategories.includes(category)) {

            return;

        }


        state.category = category;

        state.visibleCount = CONFIG.pageSize;


        document.querySelectorAll(

            "#offers-category-filters [data-category]"

        ).forEach(button => {

            const active =

                button.dataset.category === category;


            button.classList.toggle(

                "is-active",

                active

            );


            button.setAttribute(

                "aria-pressed",

                String(active)

            );

        });


        renderOffers();

    }


    /* 12. SEARCH FILTERING
       ============================================== */

    function normaliseSearch(value) {

        return String(value || "")

            .normalize("NFD")

            .replace(/[\u0300-\u036f]/g, "")

            .trim()

            .toLowerCase();

    }


    function matchesSearch(offer) {

        const search = normaliseSearch(

            state.search

        );


        if (!search) {

            return true;

        }


        const searchableText = normaliseSearch([

            offer.code,

            offer.city,

            offer.country,

            offer.region,

            offer.cabinName,

            offer.badge,

            offer.description

        ].join(" "));


        const terms = search.split(/\s+/);


        return terms.every(

            term => searchableText.includes(term)

        );

    }


    /* 13. SORTING
       ============================================== */

    function getFilteredOffers() {

        const offers = state.offers.filter(

            offer =>

                matchesCategory(offer) &&

                matchesSearch(offer)

        );


        offers.sort((a, b) => {

            switch (state.sort) {

                case "price-asc":

                    return (

                        a.price - b.price ||

                        a.order - b.order

                    );


                case "price-desc":

                    return (

                        b.price - a.price ||

                        a.order - b.order

                    );


                case "name":

                    return (

                        a.city.localeCompare(b.city) ||

                        a.price - b.price

                    );


                default:

                    return a.order - b.order;

            }

        });


        return offers;

    }


    /* 14. OFFER CARD IMAGES
       ============================================== */

    function renderOfferImage(card, offer) {

        const image = getField(card, "image");

        const placeholder = getField(

            card,

            "placeholder"

        );


        image.hidden = true;

        placeholder.hidden = false;


        setField(

            card,

            "placeholder-code",

            offer.code

        );


        if (!offer.image) {

            return;

        }


        image.addEventListener("load", () => {

            image.hidden = false;

            placeholder.hidden = true;

        }, { once: true });


        image.addEventListener("error", () => {

            image.hidden = true;

            placeholder.hidden = false;

        }, { once: true });


        image.alt = `Scenic view of ${offer.city}`;


        /*
           Make the image eligible for lazy loading.
           The placeholder remains visible until loading
           has completed successfully.
        */

        image.hidden = false;

        image.style.opacity = "0";


        image.addEventListener("load", () => {

            image.style.opacity = "1";

        }, { once: true });


        image.src =

            `assets/images/destinations/${offer.image}`;

    }


    /* 15. CREATE OFFER CARD
       ============================================== */

    function createOfferCard(offer) {

        const card = cloneTemplate(

            "offer-card-template"

        );


        card.dataset.offerId = offer.id;

        card.dataset.cabin = offer.cabin;


        card.classList.toggle(

            "is-premium",

            offer.premium

        );


        card.classList.toggle(

            "is-first",

            offer.cabin === "first"

        );


        setField(card, "badge", offer.badge);

        setField(card, "code", offer.code);

        setField(card, "country", offer.country);

        setField(card, "city", offer.city);


        setField(

            card,

            "route",

            `Kuala Lumpur (KUL) to ${offer.city}`

        );


        setField(

            card,

            "description",

            offer.description

        );


        setField(

            card,

            "cabin",

            offer.cabinName

        );


        setField(

            card,

            "baggage",

            offer.baggage !== null

                ? `${offer.baggage} kg checked baggage`

                : "Baggage allowance varies"

        );


        setField(

            card,

            "price",

            formatMoney(offer.price)

        );


        const bookLink = getField(

            card,

            "book-link"

        );


        const destinationLink = getField(

            card,

            "destination-link"

        );


        bookLink.href = bookingURL(

            offer.code,

            offer.cabin,

            offer.packageId

        );


        bookLink.setAttribute(

            "aria-label",

            `Book ${offer.cabinName} to ${offer.city} from ${formatMoney(offer.price)}`

        );


        destinationLink.href = destinationURL(

            offer.code

        );


        destinationLink.setAttribute(

            "aria-label",

            `Explore ${offer.city}`

        );


        renderOfferImage(card, offer);


        return card;

    }


    /* 16. RESULTS SUMMARY
       ============================================== */

    function updateResultsSummary(

        visibleCount,

        totalCount

    ) {

        const noun = totalCount === 1

            ? "offer"

            : "offers";


        if (!totalCount) {

            setText(

                "offers-result-count",

                "No matching flight offers"

            );

        } else {

            setText(

                "offers-result-count",

                `Showing ${visibleCount} of ${totalCount} ${noun}`

            );

        }


        const hasFilters =

            state.category !== "all" ||

            state.search.trim() !== "" ||

            state.sort !== "recommended";


        $("offers-clear-filters").hidden =

            !hasFilters;

    }


    /* 17. RENDER OFFER RESULTS
       ============================================== */

    function renderOffers() {

        if (!state.ready) {

            return;

        }


        const filtered = getFilteredOffers();


        const visible = filtered.slice(

            0,

            state.visibleCount

        );


        const fragment =

            document.createDocumentFragment();


        visible.forEach(offer => {

            fragment.appendChild(

                createOfferCard(offer)

            );

        });


        $("offers-grid").replaceChildren(fragment);


        const hasResults = filtered.length > 0;


        $("offers-grid").hidden = !hasResults;

        $("offers-empty").hidden = hasResults;


        $("offers-load-more").hidden =

            visible.length >= filtered.length;


        updateResultsSummary(

            visible.length,

            filtered.length

        );


        updateURLParameters();

    }


    /* 18. RESET FILTERS
       ============================================== */

    function resetFilters() {

        state.category = "all";

        state.search = "";

        state.sort = "recommended";

        state.visibleCount = CONFIG.pageSize;


        $("offers-search-input").value = "";

        $("offers-sort-select").value = "recommended";


        setCategory("all");

    }


    /* 19. LOAD MORE OFFERS
       ============================================== */

    function loadMoreOffers() {

        const previousCount = state.visibleCount;


        state.visibleCount += CONFIG.pageSize;


        renderOffers();


        const cards = $("offers-grid")

            .querySelectorAll(".offer-card");


        const firstNewCard = cards[previousCount];


        if (firstNewCard) {

            const firstLink = firstNewCard.querySelector(

                "a[href]"

            );


            if (firstLink) {

                firstLink.focus({

                    preventScroll: true

                });

            }


            const reducedMotion = window.matchMedia(

                "(prefers-reduced-motion: reduce)"

            ).matches;


            firstNewCard.scrollIntoView({

                behavior: reducedMotion

                    ? "instant"

                    : "smooth",

                block: "nearest"

            });

        }

    }


    /* 20. URL PARAMETER MANAGEMENT
       ============================================== */

    function readURLParameters() {

        const params = new URLSearchParams(

            window.location.search

        );


        const category = params.get("category");

        const search = params.get("search");

        const sort = params.get("sort");


        const validCategories = [

            "all",

            "domestic",

            "international",

            "premium"

        ];


        const validSorts = [

            "recommended",

            "price-asc",

            "price-desc",

            "name"

        ];


        if (validCategories.includes(category)) {

            state.category = category;

        }


        if (search) {

            state.search = search.slice(0, 120);

        }


        if (validSorts.includes(sort)) {

            state.sort = sort;

        }


        $("offers-search-input").value = state.search;

        $("offers-sort-select").value = state.sort;


        document.querySelectorAll(

            "#offers-category-filters [data-category]"

        ).forEach(button => {

            const active =

                button.dataset.category ===

                state.category;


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


    function updateURLParameters() {

        const url = new URL(

            window.location.href

        );


        if (state.category !== "all") {

            url.searchParams.set(

                "category",

                state.category

            );

        } else {

            url.searchParams.delete("category");

        }


        if (state.search.trim()) {

            url.searchParams.set(

                "search",

                state.search.trim()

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


        if (url.href !== window.location.href) {

            try {

                window.history.replaceState(

                    null,

                    "",

                    url

                );

            } catch (error) {

                console.warn(

                    "Unable to update offer filters in URL.",

                    error

                );

            }

        }

    }


    /* 21. OFFER CONDITIONS
       ============================================== */

    function initialiseConditions() {

        const conditions = document.querySelectorAll(

            ".offers-condition"

        );


        conditions.forEach(condition => {

            condition.addEventListener("toggle", () => {

                if (!condition.open) {

                    return;

                }


                conditions.forEach(other => {

                    if (

                        other !== condition &&

                        other.open

                    ) {

                        other.open = false;

                    }

                });

            });

        });

    }


    /* 22. LOADING STATE
       ============================================== */

    function showLoading() {

        state.ready = false;


        $("offers-loading").hidden = false;

        $("offers-error").hidden = true;

        $("offers-interface").hidden = true;


        $("offers-search-input").disabled = true;

        $("offers-sort-select").disabled = true;


        document.querySelectorAll(

            "#offers-category-filters button"

        ).forEach(button => {

            button.disabled = true;

        });


        setText(

            "featured-offer-price",

            "Loading fare..."

        );

    }


    /* 23. SUCCESS STATE
       ============================================== */

    function showInterface() {

        state.ready = true;


        $("offers-loading").hidden = true;

        $("offers-error").hidden = true;

        $("offers-interface").hidden = false;


        $("offers-search-input").disabled = false;

        $("offers-sort-select").disabled = false;


        document.querySelectorAll(

            "#offers-category-filters button"

        ).forEach(button => {

            button.disabled = false;

        });

    }


    /* 24. ERROR STATE
       ============================================== */

    function showError(error) {

        state.ready = false;


        $("offers-loading").hidden = true;

        $("offers-interface").hidden = true;

        $("offers-error").hidden = false;


        setText(

            "offers-error-message",

            "Flight offers are temporarily unavailable. Please try again."

        );


        setText(

            "featured-offer-price",

            "Fare unavailable"

        );


        $("featured-offer-book").href =

            "book.html";


        console.error(

            "Velora Airways special offers:",

            error

        );

    }


    /* 25. EVENT LISTENERS
       ============================================== */

    function initialiseControls() {

        document.querySelectorAll(

            "#offers-category-filters [data-category]"

        ).forEach(button => {

            button.addEventListener("click", () => {

                if (!state.ready) {

                    return;

                }


                setCategory(

                    button.dataset.category

                );

            });

        });


        $("offers-search-input").addEventListener(

            "input",

            event => {

                if (!state.ready) {

                    return;

                }


                state.search =

                    event.target.value.slice(0, 120);


                state.visibleCount = CONFIG.pageSize;


                renderOffers();

            }

        );


        $("offers-sort-select").addEventListener(

            "change",

            event => {

                if (!state.ready) {

                    return;

                }


                state.sort = event.target.value;

                state.visibleCount = CONFIG.pageSize;


                renderOffers();

            }

        );


        $("offers-clear-filters").addEventListener(

            "click",

            resetFilters

        );


        $("offers-empty-reset").addEventListener(

            "click",

            resetFilters

        );


        $("offers-load-more").addEventListener(

            "click",

            loadMoreOffers

        );


        $("offers-retry").addEventListener(

            "click",

            initialiseOffers

        );

    }


    /* 26. APPLICATION INITIALISATION
       ============================================== */

    async function initialiseOffers() {

        showLoading();


        try {

            await loadDatabases();


            buildOffers();


            state.category = "all";

            state.search = "";

            state.sort = "recommended";

            state.visibleCount = CONFIG.pageSize;


            readURLParameters();


            renderFeaturedOffer();


            showInterface();


            renderOffers();


        } catch (error) {

            showError(error);

        }

    }


    /* 27. START APPLICATION
       ============================================== */

    initialiseControls();

    initialiseConditions();

    initialiseOffers();

});
