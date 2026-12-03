
/* ==================================================
   VELORA AIRWAYS
   Travel Inspiration
   ================================================== */

document.addEventListener("DOMContentLoaded", () => {

    "use strict";


    /* 01. CONFIGURATION
       ============================================== */

    const CONFIG = {

        hub: "KUL",

        currency: "MYR",

        defaultCategory: "city",

        airportsURL: "data/airports.json",

        destinationsURL: "data/destinations.json",

        faresURL: "data/fares.json"

    };


    const DESTINATION_IMAGES = {

        NRT: "tokyo.webp",

        LHR: "london.webp",

        DXB: "dubai.webp",

        SYD: "sydney.webp",

        ICN: "seoul.webp",

        SIN: "singapore.webp"

    };


    /* 02. TRAVEL CATEGORIES
       ============================================== */

    const CATEGORIES = {

        city: {

            label: "City Breaks",

            title: "Discover extraordinary cities",

            description:
                "Explore iconic skylines, vibrant neighbourhoods and unforgettable urban experiences.",

            destinations: [

                "SIN",
                "NRT",
                "DXB",
                "LHR",
                "ICN",
                "HKG"

            ]

        },


        culture: {

            label: "Culture & Heritage",

            title: "Discover stories that span centuries",

            description:
                "Immerse yourself in remarkable traditions, historic landmarks and the cultural heritage that makes every destination unique.",

            destinations: [

                "NRT",
                "KIX",
                "PEK",
                "IST",
                "KCH",
                "DEL"

            ]

        },


        beach: {

            label: "Beach Escapes",

            title: "Find your own piece of paradise",

            description:
                "Escape to beautiful coastlines, tropical islands and peaceful surroundings where every moment feels extraordinary.",

            destinations: [

                "DPS",
                "HKT",
                "LGK",
                "MLE",
                "SYD",
                "BKI"

            ]

        },


        nature: {

            label: "Nature & Wildlife",

            title: "Reconnect with the natural world",

            description:
                "Discover remarkable wildlife, lush rainforests, spectacular landscapes and the extraordinary beauty of nature.",

            destinations: [

                "KCH",
                "SDK",
                "BKI",
                "AKL",
                "MYY",
                "PER"

            ]

        },


        adventure: {

            label: "Adventure",

            title: "Go beyond the ordinary",

            description:
                "Discover exciting outdoor experiences, unforgettable landscapes and new perspectives on the world around you.",

            destinations: [

                "AKL",
                "BKI",
                "SYD",
                "DPS",
                "MYY",
                "HKT"

            ]

        },


        shopping: {

            label: "Shopping & Dining",

            title: "Discover remarkable flavours and finds",

            description:
                "Explore vibrant markets, world-class shopping districts, authentic local cuisine and unforgettable culinary experiences.",

            destinations: [

                "ICN",
                "SIN",
                "BKK",
                "NRT",
                "HKG",
                "PEN"

            ]

        }

    };


    /* 03. APPLICATION STATE
       ============================================== */

    const state = {

        airports: [],

        airportMap: new Map(),

        destinations: {},

        fares: {},

        category: CONFIG.defaultCategory,

        ready: false,

        loading: false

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


    function getCategoryButtons() {

        return document.querySelectorAll(

            "#inspiration-category-grid [data-category]"

        );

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

            destinations,

            fares

        ] = await Promise.all([

            fetchJSON(CONFIG.airportsURL),

            fetchJSON(CONFIG.destinationsURL),

            fetchJSON(CONFIG.faresURL)

        ]);


        if (

            !Array.isArray(airports) ||

            !destinations ||

            typeof destinations !== "object" ||

            Array.isArray(destinations) ||

            !fares?.routeFares ||

            !fares?.cabinClasses ||

            !fares?.farePackages

        ) {

            throw new Error(

                "Invalid travel inspiration database."

            );

        }


        state.airports = airports;

        state.destinations = destinations;

        state.fares = fares;


        state.airportMap = new Map(

            airports.map(airport => [

                airport.code,

                airport

            ])

        );

    }


    /* 06. DESTINATION UTILITIES
       ============================================== */

    function getAirport(code) {

        return state.airportMap.get(code);

    }


    function getDestination(code) {

        return state.destinations[code] || null;

    }


    function getCategory(category) {

        if (

            Object.prototype.hasOwnProperty.call(

                CATEGORIES,

                category

            )

        ) {

            return CATEGORIES[category];

        }


        return CATEGORIES[CONFIG.defaultCategory];

    }


    function isValidCategory(category) {

        return Object.prototype.hasOwnProperty.call(

            CATEGORIES,

            category

        );

    }


    /* 07. FARE CALCULATIONS
       ============================================== */

    function getStartingFare(code) {

        const rawFare = state.fares.routeFares?.[code];


        if (rawFare == null) {

            return null;

        }


        const baseFare = Number(rawFare);


        const cabinMultiplier = Number(

            state.fares.cabinClasses?.economy?.multiplier

        );


        const packageMultiplier = Number(

            state.fares.farePackages?.essential?.multiplier

        );


        if (

            !Number.isFinite(baseFare) ||

            !Number.isFinite(cabinMultiplier) ||

            !Number.isFinite(packageMultiplier) ||

            baseFare <= 0 ||

            cabinMultiplier <= 0 ||

            packageMultiplier <= 0

        ) {

            return null;

        }


        const total =

            baseFare *

            cabinMultiplier *

            packageMultiplier;


        return Math.round(

            (total + Number.EPSILON) * 100

        ) / 100;

    }


    function formatMoney(amount) {

        if (

            amount === null ||

            !Number.isFinite(amount)

        ) {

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


    /* 08. CATEGORY-SPECIFIC DESCRIPTIONS
       ============================================== */

    const CATEGORY_DESCRIPTIONS = {

        city: {

            SIN:
                "Discover a remarkable city where futuristic architecture, spectacular gardens and diverse cultures come together.",

            NRT:
                "Explore Tokyo's vibrant neighbourhoods, contemporary architecture and extraordinary urban atmosphere.",

            DXB:
                "Experience dramatic skylines, remarkable architecture and world-class entertainment in Dubai.",

            LHR:
                "Discover iconic landmarks, historic streets, celebrated museums and the energy of Britain's capital.",

            ICN:
                "Experience the dynamic combination of modern innovation, vibrant neighbourhoods and traditional Korean culture.",

            HKG:
                "Explore spectacular harbour views, bustling streets and one of Asia's most distinctive urban landscapes."

        },


        culture: {

            NRT:
                "Discover historic temples, traditional neighbourhoods and the remarkable heritage behind modern Tokyo.",

            KIX:
                "Experience Osaka's historic landmarks, distinctive traditions and celebrated culinary heritage.",

            PEK:
                "Explore remarkable imperial architecture, historic landmarks and centuries of Chinese cultural heritage.",

            IST:
                "Discover a remarkable meeting point of cultures, historic architecture and extraordinary traditions.",

            KCH:
                "Experience Sarawak's diverse cultural heritage, traditional communities and historic riverside surroundings.",

            DEL:
                "Explore extraordinary monuments, historic neighbourhoods and the rich cultural traditions of India's capital."

        },


        beach: {

            DPS:
                "Escape to Bali's tropical coastlines, peaceful beaches and beautiful island surroundings.",

            HKT:
                "Discover turquoise waters, scenic beaches and the relaxed atmosphere of Thailand's island paradise.",

            LGK:
                "Enjoy tropical beaches, beautiful island scenery and peaceful surroundings in Langkawi.",

            MLE:
                "Discover crystal-clear waters, white sandy beaches and spectacular Indian Ocean landscapes.",

            SYD:
                "Experience beautiful beaches, scenic coastal walks and Australia's distinctive outdoor lifestyle.",

            BKI:
                "Discover tropical islands, beautiful coastal scenery and spectacular sunsets in Sabah."

        },


        nature: {

            KCH:
                "Explore Sarawak's tropical rainforests, remarkable wildlife and extraordinary natural landscapes.",

            SDK:
                "Discover Sabah's remarkable biodiversity, rainforest ecosystems and wildlife conservation experiences.",

            BKI:
                "Experience dramatic mountain landscapes, tropical islands and the natural beauty of northern Borneo.",

            AKL:
                "Discover volcanic landscapes, scenic harbours and the extraordinary natural beauty of New Zealand.",

            MYY:
                "Explore Sarawak's remarkable cave systems, tropical forests and protected natural landscapes.",

            PER:
                "Discover beautiful parklands, remarkable coastal scenery and the natural wonders of Western Australia."

        },


        adventure: {

            AKL:
                "Discover scenic outdoor experiences, volcanic landscapes and exciting adventures across New Zealand.",

            BKI:
                "Explore mountain trails, tropical islands and unforgettable outdoor experiences in Sabah.",

            SYD:
                "Experience scenic coastal walks, outdoor activities and spectacular harbour adventures.",

            DPS:
                "Discover volcanic landscapes, scenic rice terraces and exciting outdoor experiences across Bali.",

            MYY:
                "Explore extraordinary cave systems, rainforest trails and the natural wonders of northern Sarawak.",

            HKT:
                "Discover island adventures, marine experiences and spectacular tropical landscapes."

        },


        shopping: {

            ICN:
                "Explore Seoul's vibrant shopping districts, contemporary fashion and distinctive Korean cuisine.",

            SIN:
                "Discover exceptional shopping, celebrated hawker food and diverse international dining experiences.",

            BKK:
                "Explore lively markets, remarkable shopping centres and the extraordinary flavours of Thai cuisine.",

            NRT:
                "Discover distinctive shopping neighbourhoods, contemporary fashion and unforgettable Japanese dining.",

            HKG:
                "Experience vibrant markets, international shopping and the city's celebrated culinary traditions.",

            PEN:
                "Discover George Town's remarkable street food, traditional markets and diverse culinary heritage."

        }

    };


    /* 09. CATEGORY-SPECIFIC HIGHLIGHTS
       ============================================== */

    const CATEGORY_HIGHLIGHTS = {

        city: {

            SIN: [

                "Marina Bay skyline",

                "Gardens by the Bay",

                "Vibrant city neighbourhoods"

            ],

            NRT: [

                "Shibuya Crossing",

                "Tokyo Skytree",

                "Shinjuku city experiences"

            ],

            DXB: [

                "Burj Khalifa",

                "Dubai Marina",

                "Downtown Dubai"

            ],

            LHR: [

                "Westminster landmarks",

                "Covent Garden",

                "South Bank experiences"

            ],

            ICN: [

                "N Seoul Tower",

                "Gangnam neighbourhoods",

                "Han River city views"

            ],

            HKG: [

                "Victoria Harbour",

                "Victoria Peak",

                "Central Hong Kong"

            ]

        },


        culture: {

            NRT: [

                "Senso-ji Temple",

                "Meiji Shrine",

                "Traditional Japanese neighbourhoods"

            ],

            KIX: [

                "Osaka Castle",

                "Sumiyoshi Taisha",

                "Traditional Osaka cuisine"

            ],

            PEK: [

                "Forbidden City",

                "Temple of Heaven",

                "Great Wall excursions"

            ],

            IST: [

                "Hagia Sophia",

                "Topkapi Palace",

                "Historic Sultanahmet"

            ],

            KCH: [

                "Sarawak Cultural Village",

                "Borneo Cultures Museum",

                "Historic Kuching Waterfront"

            ],

            DEL: [

                "Humayun's Tomb",

                "Qutub Minar",

                "Old Delhi heritage"

            ]

        },


        beach: {

            DPS: [

                "Sanur Beach",

                "Nusa Dua",

                "Jimbaran coastline"

            ],

            HKT: [

                "Kata Beach",

                "Karon Beach",

                "Island excursions"

            ],

            LGK: [

                "Pantai Cenang",

                "Tanjung Rhu",

                "Island-hopping experiences"

            ],

            MLE: [

                "Indian Ocean island escapes",

                "Coral reef experiences",

                "Tropical beach relaxation"

            ],

            SYD: [

                "Bondi Beach",

                "Manly Beach",

                "Scenic coastal walks"

            ],

            BKI: [

                "Tunku Abdul Rahman Marine Park",

                "Tanjung Aru Beach",

                "Island-hopping experiences"

            ]

        },


        nature: {

            KCH: [

                "Bako National Park",

                "Semenggoh Wildlife Centre",

                "Kubah National Park"

            ],

            SDK: [

                "Sepilok Orangutan Rehabilitation Centre",

                "Rainforest Discovery Centre",

                "Kinabatangan River excursions"

            ],

            BKI: [

                "Kinabalu Park excursions",

                "Tropical island landscapes",

                "Sabah's natural biodiversity"

            ],

            AKL: [

                "Rangitoto Island",

                "Waitakere Ranges",

                "Scenic harbour landscapes"

            ],

            MYY: [

                "Niah National Park",

                "Lambir Hills National Park",

                "Northern Sarawak rainforests"

            ],

            PER: [

                "Kings Park",

                "Rottnest Island excursions",

                "Swan River landscapes"

            ]

        },


        adventure: {

            AKL: [

                "Volcanic island walks",

                "Harbour activities",

                "Outdoor adventure excursions"

            ],

            BKI: [

                "Mountain trekking excursions",

                "Island exploration",

                "Outdoor nature experiences"

            ],

            SYD: [

                "Bondi to Coogee coastal walk",

                "Harbour activities",

                "Blue Mountains excursions"

            ],

            DPS: [

                "Mount Batur excursions",

                "Rice terrace walks",

                "Outdoor island experiences"

            ],

            MYY: [

                "Niah cave exploration",

                "Rainforest hiking",

                "National park excursions"

            ],

            HKT: [

                "Island-hopping excursions",

                "Marine activities",

                "Scenic outdoor exploration"

            ]

        },


        shopping: {

            ICN: [

                "Myeongdong shopping",

                "Gwangjang Market",

                "Korean dining experiences"

            ],

            SIN: [

                "Orchard Road",

                "Hawker centre cuisine",

                "Marina Bay shopping"

            ],

            BKK: [

                "Chatuchak Weekend Market",

                "Siam shopping district",

                "Authentic Thai street food"

            ],

            NRT: [

                "Ginza shopping",

                "Harajuku fashion",

                "Japanese culinary experiences"

            ],

            HKG: [

                "Causeway Bay shopping",

                "Traditional street markets",

                "Cantonese dining"

            ],

            PEN: [

                "George Town street food",

                "Traditional local markets",

                "Penang culinary heritage"

            ]

        }

    };


    /* 10. BUILD DESTINATION RECOMMENDATIONS
       ============================================== */

    function buildRecommendations(categoryId) {

        const category = getCategory(categoryId);


        return category.destinations

            .map(code => {

                const airport = getAirport(code);

                const destination = getDestination(code);


                if (

                    !airport ||

                    airport.code === CONFIG.hub

                ) {

                    return null;

                }


                const categoryDescription =

                    CATEGORY_DESCRIPTIONS[categoryId]?.[code];


                const categoryHighlights =

                    CATEGORY_HIGHLIGHTS[categoryId]?.[code];


                const databaseHighlights =

                    Array.isArray(destination?.highlights)

                        ? destination.highlights

                            .map(highlight => highlight.title)

                            .filter(Boolean)

                        : [];


                return {

                    code: airport.code,

                    city: airport.city,

                    country: airport.country,

                    region: airport.region,

                    category: category.label,

                    description:

                        categoryDescription ||

                        destination?.introduction ||

                        destination?.tagline ||

                        `Discover ${airport.city} with Velora Airways.`,

                    highlights:

                        categoryHighlights ||

                        databaseHighlights,

                    price: getStartingFare(code),

                    image:

                        DESTINATION_IMAGES[code] ||

                        null

                };

            })

            .filter(Boolean);

    }


    /* 11. BOOKING AND DESTINATION LINKS
       ============================================== */

    function bookingURL(code) {

        const params = new URLSearchParams({

            origin: CONFIG.hub,

            destination: code,

            trip: "one-way",

            cabin: "economy",

            passengers: "1",

            fare: "essential"

        });


        return `book.html?${params.toString()}`;

    }


    function destinationURL(code) {

        return (

            "destination.html?code=" +

            encodeURIComponent(code)

        );

    }


    /* 12. CATEGORY BUTTON STATES
       ============================================== */

    function updateCategoryButtons() {

        getCategoryButtons().forEach(button => {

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


    function setCategoryButtonsDisabled(disabled) {

        getCategoryButtons().forEach(button => {

            button.disabled = disabled;

        });

    }


    /* 13. CATEGORY HEADING
       ============================================== */

    function renderCategoryHeading() {

        const category = getCategory(

            state.category

        );


        setText(

            "inspiration-selected-label",

            category.label.toUpperCase()

        );


        setText(

            "inspiration-selected-title",

            category.title

        );


        setText(

            "inspiration-selected-description",

            category.description

        );

    }


    /* 14. DESTINATION IMAGE HANDLING
       ============================================== */

    function renderDestinationImage(card, destination) {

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

            destination.code

        );


        if (!destination.image) {

            return;

        }


        image.alt =

            `Scenic view of ${destination.city}`;


        image.style.opacity = "0";


        image.addEventListener(

            "load",

            () => {

                image.hidden = false;

                image.style.opacity = "1";

                placeholder.hidden = true;

            },

            { once: true }

        );


        image.addEventListener(

            "error",

            () => {

                image.hidden = true;

                placeholder.hidden = false;

            },

            { once: true }

        );


        image.hidden = false;


        image.src =

            `assets/images/destinations/${destination.image}`;

    }


    /* 15. DESTINATION HIGHLIGHTS
       ============================================== */

    function renderHighlights(card, highlights) {

        const list = getField(

            card,

            "highlights"

        );


        const fragment =

            document.createDocumentFragment();


        const items = Array.isArray(highlights)

            ? highlights.slice(0, 3)

            : [];


        if (!items.length) {

            items.push(

                "Local attractions and experiences"

            );

        }


        items.forEach(highlight => {

            const item = document.createElement("li");

            item.textContent = highlight;

            fragment.appendChild(item);

        });


        list.replaceChildren(fragment);

    }


    /* 16. CREATE DESTINATION CARD
       ============================================== */

    function createDestinationCard(destination) {

        const card = cloneTemplate(

            "inspiration-destination-template"

        );


        card.dataset.destinationCode =

            destination.code;


        setField(

            card,

            "category",

            destination.category

        );


        setField(

            card,

            "code",

            destination.code

        );


        setField(

            card,

            "country",

            destination.country

        );


        setField(

            card,

            "city",

            destination.city

        );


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


        renderHighlights(

            card,

            destination.highlights

        );


        renderDestinationImage(

            card,

            destination

        );


        const destinationLink = getField(

            card,

            "destination-link"

        );


        destinationLink.href = destinationURL(

            destination.code

        );


        destinationLink.setAttribute(

            "aria-label",

            `Explore ${destination.city}`

        );


        const bookLink = getField(

            card,

            "book-link"

        );


        bookLink.href = bookingURL(

            destination.code

        );


        bookLink.setAttribute(

            "aria-label",

            `Search flights from Kuala Lumpur to ${destination.city}`

        );


        return card;

    }


    /* 17. RENDER RECOMMENDATIONS
       ============================================== */

    function renderRecommendations() {

        if (!state.ready) {

            return;

        }


        renderCategoryHeading();


        const recommendations = buildRecommendations(

            state.category

        );


        const grid = $("inspiration-destination-grid");


        const fragment =

            document.createDocumentFragment();


        recommendations.forEach(destination => {

            fragment.appendChild(

                createDestinationCard(destination)

            );

        });


        grid.replaceChildren(fragment);


        const hasResults =

            recommendations.length > 0;


        grid.hidden = !hasResults;


        $("inspiration-empty").hidden = hasResults;


        const count = recommendations.length;


        setText(

            "inspiration-result-count",

            `${count} recommended ${count === 1 ? "destination" : "destinations"}`

        );


        updateCategoryButtons();


        updateURLParameters();

    }


    /* 18. CATEGORY SELECTION
       ============================================== */

    function selectCategory(category) {

        if (

            !state.ready ||

            !isValidCategory(category)

        ) {

            return;

        }


        if (state.category === category) {

            return;

        }


        state.category = category;


        renderRecommendations();

    }


    /* 19. URL PARAMETER MANAGEMENT
       ============================================== */

    function readURLParameters() {

        const params = new URLSearchParams(

            window.location.search

        );


        const category = params.get("category");


        state.category = isValidCategory(category)

            ? category

            : CONFIG.defaultCategory;

    }


    function updateURLParameters() {

        const url = new URL(

            window.location.href

        );


        if (

            state.category === CONFIG.defaultCategory

        ) {

            url.searchParams.delete("category");

        } else {

            url.searchParams.set(

                "category",

                state.category

            );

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

                    "Unable to update inspiration category URL.",

                    error

                );

            }

        }

    }


    /* 20. LOADING STATE
       ============================================== */

    function showLoading() {

        state.ready = false;

        state.loading = true;


        $("inspiration-loading").hidden = false;

        $("inspiration-error").hidden = true;

        $("inspiration-destination-grid").hidden = true;

        $("inspiration-empty").hidden = true;


        setText(

            "inspiration-result-count",

            ""

        );


        $("inspiration-recommendations").setAttribute(

            "aria-busy",

            "true"

        );


        setCategoryButtonsDisabled(true);

    }


    /* 21. SUCCESS STATE
       ============================================== */

    function showInterface() {

        state.ready = true;

        state.loading = false;


        $("inspiration-loading").hidden = true;

        $("inspiration-error").hidden = true;


        $("inspiration-recommendations").setAttribute(

            "aria-busy",

            "false"

        );


        setCategoryButtonsDisabled(false);

    }


    /* 22. ERROR STATE
       ============================================== */

    function showError(error) {

        state.ready = false;

        state.loading = false;


        $("inspiration-loading").hidden = true;

        $("inspiration-destination-grid").hidden = true;

        $("inspiration-empty").hidden = true;

        $("inspiration-error").hidden = false;


        setText(

            "inspiration-error-message",

            "Destination recommendations are temporarily unavailable. Please try again."

        );


        setText(

            "inspiration-result-count",

            ""

        );


        $("inspiration-recommendations").setAttribute(

            "aria-busy",

            "false"

        );


        setCategoryButtonsDisabled(true);


        console.error(

            "Velora Airways travel inspiration:",

            error

        );

    }


    /* 23. CATEGORY KEYBOARD NAVIGATION
       ============================================== */

    function initialiseKeyboardNavigation() {

        const buttons = Array.from(

            getCategoryButtons()

        );


        buttons.forEach((button, index) => {

            button.addEventListener(

                "keydown",

                event => {

                    if (!state.ready) {

                        return;

                    }


                    let nextIndex = index;


                    switch (event.key) {

                        case "ArrowRight":

                        case "ArrowDown":

                            nextIndex =

                                (index + 1) %

                                buttons.length;

                            break;


                        case "ArrowLeft":

                        case "ArrowUp":

                            nextIndex =

                                (

                                    index - 1 +

                                    buttons.length

                                ) %

                                buttons.length;

                            break;


                        case "Home":

                            nextIndex = 0;

                            break;


                        case "End":

                            nextIndex =

                                buttons.length - 1;

                            break;


                        default:

                            return;

                    }


                    event.preventDefault();


                    buttons[nextIndex].focus();

                }

            );

        });

    }


    /* 24. EVENT LISTENERS
       ============================================== */

    function initialiseControls() {

        getCategoryButtons().forEach(button => {

            button.addEventListener(

                "click",

                () => {

                    selectCategory(

                        button.dataset.category

                    );

                }

            );

        });


        $("inspiration-retry").addEventListener(

            "click",

            initialiseInspiration

        );


        window.addEventListener(

            "popstate",

            () => {

                if (!state.ready) {

                    return;

                }


                readURLParameters();


                renderRecommendations();

            }

        );


        initialiseKeyboardNavigation();

    }


    /* 25. APPLICATION INITIALISATION
       ============================================== */

    async function initialiseInspiration() {

        if (state.loading) {

            return;

        }


        showLoading();


        try {

            readURLParameters();


            updateCategoryButtons();


            renderCategoryHeading();


            await loadDatabases();


            showInterface();


            renderRecommendations();


        } catch (error) {

            showError(error);

        }

    }


    /* 26. START APPLICATION
       ============================================== */

    initialiseControls();

    initialiseInspiration();

});
