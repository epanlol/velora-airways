
/* =========================================================
   VELORA AIRWAYS
   ONBOARD DINING CONTROLLER
   ========================================================= */

(function () {

    "use strict";


    /* =====================================================
       01. CONFIGURATION
       ===================================================== */

    const FARES_URL = "data/fares.json";

    const CABIN_NAMES = {
        economy: "Economy Class",
        "premium-economy": "Premium Economy",
        business: "Business Class",
        first: "First Class"
    };

    const SERVICE_NAMES = {
        breakfast: "Breakfast",
        lunch: "Lunch",
        dinner: "Dinner"
    };

    const CABIN_DESCRIPTIONS = {
        economy:
            "Enjoy comforting favourites inspired by Malaysian and international cuisine.",

        "premium-economy":
            "Discover thoughtfully selected dishes with enhanced presentation and comforting flavours.",

        business:
            "Savour a refined dining experience inspired by Malaysian hospitality and international culinary traditions.",

        first:
            "Discover signature culinary inspirations, refined presentation and exceptional hospitality."
    };

    const BEVERAGES = {
        economy:
            "Drinking water, fruit juice, tea, coffee and selected soft drinks.",

        "premium-economy":
            "Drinking water, selected fruit juices, soft drinks, tea and freshly prepared coffee.",

        business:
            "Selected fruit juices, premium refreshments, speciality teas and coffee.",

        first:
            "Signature non-alcoholic refreshments, selected fruit juices, premium teas and speciality coffee."
    };


    /* =====================================================
       02. SAMPLE MENU DATABASE
       ===================================================== */

    const MENUS = {

        /* ECONOMY CLASS */

        economy: {

            breakfast: [

                {
                    category: "Malaysian selection",
                    name: "Traditional Nasi Lemak",
                    description:
                        "Fragrant coconut rice served with sambal, boiled egg, cucumber and traditional accompaniments."
                },

                {
                    category: "International selection",
                    name: "Scrambled Eggs with Toast",
                    description:
                        "Soft scrambled eggs accompanied by roasted potatoes and toasted bread."
                },

                {
                    category: "Accompaniment",
                    name: "Seasonal Fruit",
                    description:
                        "A refreshing selection of seasonal fruit."
                },

                {
                    category: "Bakery",
                    name: "Breakfast Roll",
                    description:
                        "A soft breakfast roll served with butter and fruit preserve."
                }

            ],

            lunch: [

                {
                    category: "Malaysian selection",
                    name: "Malaysian Chicken Rice",
                    description:
                        "Tender chicken served with fragrant rice, vegetables and a savoury sauce."
                },

                {
                    category: "International selection",
                    name: "Pasta with Tomato Sauce",
                    description:
                        "Pasta served with a comforting tomato and herb sauce."
                },

                {
                    category: "Accompaniment",
                    name: "Fresh Garden Salad",
                    description:
                        "A light selection of vegetables with a refreshing dressing."
                },

                {
                    category: "Dessert",
                    name: "Seasonal Fruit",
                    description:
                        "A refreshing fruit selection to complete your meal."
                }

            ],

            dinner: [

                {
                    category: "Malaysian selection",
                    name: "Chicken Rendang with Rice",
                    description:
                        "Chicken slow-cooked with coconut milk and aromatic spices, served with steamed rice."
                },

                {
                    category: "International selection",
                    name: "Vegetable Noodles",
                    description:
                        "Noodles tossed with mixed vegetables and a savoury Asian-inspired sauce."
                },

                {
                    category: "Accompaniment",
                    name: "Mixed Vegetables",
                    description:
                        "A colourful selection of lightly cooked vegetables."
                },

                {
                    category: "Dessert",
                    name: "Chocolate Cake",
                    description:
                        "A comforting slice of chocolate cake."
                }

            ]

        },


        /* PREMIUM ECONOMY */

        "premium-economy": {

            breakfast: [

                {
                    category: "Malaysian selection",
                    name: "Nasi Lemak with Chicken",
                    description:
                        "Coconut rice accompanied by aromatic chicken, sambal, egg and traditional side dishes."
                },

                {
                    category: "International selection",
                    name: "Herb Omelette",
                    description:
                        "A fluffy herb omelette served with roasted potatoes and grilled tomato."
                },

                {
                    category: "Accompaniment",
                    name: "Fresh Fruit and Yoghurt",
                    description:
                        "Seasonal fruit served alongside creamy yoghurt."
                },

                {
                    category: "Bakery",
                    name: "Butter Croissant",
                    description:
                        "A flaky croissant accompanied by butter and fruit preserve."
                }

            ],

            lunch: [

                {
                    category: "Malaysian selection",
                    name: "Chicken Satay with Rice",
                    description:
                        "Malaysian-inspired chicken satay served with fragrant rice, cucumber and peanut sauce."
                },

                {
                    category: "International selection",
                    name: "Grilled Fish with Vegetables",
                    description:
                        "Grilled fish accompanied by seasonal vegetables and herb-infused potatoes."
                },

                {
                    category: "Starter",
                    name: "Garden Vegetable Salad",
                    description:
                        "Fresh vegetables served with a light citrus dressing."
                },

                {
                    category: "Dessert",
                    name: "Pandan Cake",
                    description:
                        "A delicate pandan-flavoured cake inspired by Southeast Asian desserts."
                }

            ],

            dinner: [

                {
                    category: "Malaysian selection",
                    name: "Beef Rendang with Rice",
                    description:
                        "Slow-cooked beef with aromatic spices and coconut milk, accompanied by fragrant rice."
                },

                {
                    category: "International selection",
                    name: "Herb-Roasted Chicken",
                    description:
                        "Roasted chicken served with creamy mashed potatoes and seasonal vegetables."
                },

                {
                    category: "Starter",
                    name: "Roasted Vegetable Salad",
                    description:
                        "A selection of roasted vegetables with a light herb dressing."
                },

                {
                    category: "Dessert",
                    name: "Chocolate Mousse",
                    description:
                        "A smooth chocolate mousse with a delicate dessert garnish."
                }

            ]

        },


        /* BUSINESS CLASS */

        business: {

            breakfast: [

                {
                    category: "Starter",
                    name: "Fresh Seasonal Fruit",
                    description:
                        "A thoughtfully arranged selection of fresh seasonal fruit."
                },

                {
                    category: "Malaysian main course",
                    name: "Malaysian Breakfast Platter",
                    description:
                        "Traditional coconut rice accompanied by spiced chicken, sambal and carefully prepared side dishes."
                },

                {
                    category: "International main course",
                    name: "Smoked Salmon Omelette",
                    description:
                        "A delicate omelette with smoked salmon, herbs and roasted breakfast potatoes."
                },

                {
                    category: "Bakery selection",
                    name: "Assorted Breakfast Pastries",
                    description:
                        "A selection of pastries served with butter and fruit preserves."
                }

            ],

            lunch: [

                {
                    category: "Starter",
                    name: "Malaysian Chicken Satay",
                    description:
                        "Grilled marinated chicken skewers served with cucumber and traditional peanut sauce."
                },

                {
                    category: "Malaysian main course",
                    name: "Braised Beef Rendang",
                    description:
                        "Tender beef braised in coconut milk and aromatic spices, served with fragrant rice and vegetables."
                },

                {
                    category: "International main course",
                    name: "Pan-Seared Salmon",
                    description:
                        "Salmon accompanied by herb potatoes, seasonal vegetables and a delicate lemon sauce."
                },

                {
                    category: "Dessert",
                    name: "Mango Cheesecake",
                    description:
                        "A creamy cheesecake complemented by tropical mango flavours."
                }

            ],

            dinner: [

                {
                    category: "Starter",
                    name: "Garden Salad with Citrus Dressing",
                    description:
                        "Fresh greens and seasonal vegetables accompanied by a refreshing citrus dressing."
                },

                {
                    category: "Malaysian main course",
                    name: "Sarawak Laksa",
                    description:
                        "A Sarawak-inspired noodle dish featuring aromatic broth, chicken, prawns and traditional garnishes."
                },

                {
                    category: "International main course",
                    name: "Grilled Salmon with Vegetables",
                    description:
                        "Grilled salmon served with seasonal vegetables, creamy potatoes and herb sauce."
                },

                {
                    category: "Dessert",
                    name: "Dark Chocolate Dessert",
                    description:
                        "A refined dark chocolate dessert with a delicate fruit accompaniment."
                }

            ]

        },


        /* FIRST CLASS */

        first: {

            breakfast: [

                {
                    category: "First course",
                    name: "Signature Seasonal Fruit Platter",
                    description:
                        "A refined presentation of selected seasonal and tropical fruit."
                },

                {
                    category: "Malaysian main course",
                    name: "Signature Nasi Lemak",
                    description:
                        "Fragrant coconut rice with aromatic rendang, traditional sambal and carefully presented accompaniments."
                },

                {
                    category: "International main course",
                    name: "Signature Eggs Benedict",
                    description:
                        "Poached eggs served on toasted bread with smoked salmon and a delicate hollandaise sauce."
                },

                {
                    category: "Bakery selection",
                    name: "Artisan Breakfast Pastries",
                    description:
                        "A selection of fine pastries accompanied by butter and selected fruit preserves."
                }

            ],

            lunch: [

                {
                    category: "First course",
                    name: "Signature Malaysian Satay",
                    description:
                        "Delicately marinated chicken skewers presented with traditional accompaniments and peanut sauce."
                },

                {
                    category: "Malaysian main course",
                    name: "Signature Beef Rendang",
                    description:
                        "Slow-braised beef prepared with aromatic Malaysian spices, coconut milk and fragrant rice."
                },

                {
                    category: "International main course",
                    name: "Grilled Beef Tenderloin",
                    description:
                        "Tender beef served with seasonal vegetables, potato purée and a refined savoury sauce."
                },

                {
                    category: "Dessert",
                    name: "Pandan Coconut Dessert",
                    description:
                        "An elegant dessert inspired by the familiar flavours of pandan and coconut."
                }

            ],

            dinner: [

                {
                    category: "First course",
                    name: "Refined Seafood Starter",
                    description:
                        "A carefully presented seafood selection complemented by a light citrus dressing."
                },

                {
                    category: "Malaysian main course",
                    name: "Signature Sarawak Laksa",
                    description:
                        "A refined interpretation of Sarawak laksa with aromatic broth, selected seafood and traditional garnishes."
                },

                {
                    category: "International main course",
                    name: "Herb-Crusted Salmon",
                    description:
                        "Salmon served with delicate vegetables, creamy potato purée and a fragrant herb sauce."
                },

                {
                    category: "Dessert",
                    name: "Chocolate Fondant",
                    description:
                        "A rich chocolate dessert accompanied by a delicate fruit garnish."
                }

            ]

        }

    };


    /* =====================================================
       03. SPECIAL MEAL INFORMATION
       ===================================================== */

    const MEAL_DETAILS = {

        vegetarian: {
            name: "Vegetarian Meal",
            code: "VLML",
            category: "dietary",
            icon: "utensils",
            description:
                "A vegetarian meal prepared without meat or fish. The illustrative selection may include dairy products or eggs.",
            keywords:
                "vegetarian vegetables meat free lacto ovo"
        },

        vegan: {
            name: "Vegan Meal",
            code: "VGML",
            category: "dietary",
            icon: "utensils",
            description:
                "A plant-based meal designed without meat, fish, dairy products, eggs or other animal-derived ingredients.",
            keywords:
                "vegan plant based dairy free egg free vegetables"
        },

        halal: {
            name: "Halal Meal",
            code: "MOML",
            category: "religious",
            icon: "utensils",
            description:
                "An illustrative meal option intended to accommodate halal dietary requirements. No actual catering or certification is represented.",
            keywords:
                "halal muslim religious islamic"
        },

        child: {
            name: "Child Meal",
            code: "CHML",
            category: "children",
            icon: "baby",
            description:
                "A child-friendly meal featuring familiar flavours and thoughtfully selected dishes for younger travellers.",
            keywords:
                "child children kids family young passenger"
        },

        diabetic: {
            name: "Diabetic Meal",
            code: "DBML",
            category: "medical",
            icon: "heart-pulse",
            description:
                "An illustrative meal intended to accommodate diabetes-related dietary preferences. Individual nutritional requirements may vary.",
            keywords:
                "diabetic diabetes medical sugar carbohydrate"
        },

        "gluten-free": {
            name: "Gluten-Free Meal",
            code: "GFML",
            category: "medical",
            icon: "heart-pulse",
            description:
                "A meal option intended to avoid gluten-containing ingredients. An allergen-free environment cannot be guaranteed.",
            keywords:
                "gluten free gluten-free wheat coeliac celiac medical"
        }

    };

    const CATEGORY_NAMES = {
        dietary: "Dietary",
        religious: "Religious",
        medical: "Medical",
        children: "Children",
        other: "Other"
    };


    /* =====================================================
       04. APPLICATION STATE
       ===================================================== */

    const state = {

        cabin: "economy",

        service: "breakfast",

        specialMeals: [],

        category: "all",

        search: "",

        loading: false,

        ready: false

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
            element.textContent = value;
        }

    }

    function setHidden(id, hidden) {

        const element = $(id);

        if (element) {
            element.hidden = hidden;
        }

    }

    function setField(root, field, value) {

        const element = root.querySelector(
            '[data-field="' + field + '"]'
        );

        if (element) {
            element.textContent = value;
        }

    }

    function normalise(value) {

        return String(value || "")
            .trim()
            .toLowerCase();

    }

    function formatMoney(amount) {

        return new Intl.NumberFormat("en-MY", {
            style: "currency",
            currency: "MYR",
            currencyDisplay: "code",
            minimumFractionDigits: 2
        }).format(amount);

    }


    /* =====================================================
       06. URL PREFERENCES
       ===================================================== */

    function readURLPreferences() {

        const params = new URLSearchParams(
            window.location.search
        );

        const cabin = params.get("cabin");

        const service = params.get("service");

        const category = params.get("category");

        const search = params.get("search");

        if (
            cabin &&
            Object.prototype.hasOwnProperty.call(
                CABIN_NAMES,
                cabin
            )
        ) {
            state.cabin = cabin;
        }

        if (
            service &&
            Object.prototype.hasOwnProperty.call(
                SERVICE_NAMES,
                service
            )
        ) {
            state.service = service;
        }

        if (
            category === "all" ||
            Object.prototype.hasOwnProperty.call(
                CATEGORY_NAMES,
                category
            )
        ) {
            state.category = category;
        }

        if (search) {
            state.search = search.slice(0, 150);
        }

    }

    function updateURLPreferences() {

        const url = new URL(window.location.href);

        if (state.cabin !== "economy") {

            url.searchParams.set(
                "cabin",
                state.cabin
            );

        } else {

            url.searchParams.delete("cabin");

        }

        if (state.service !== "breakfast") {

            url.searchParams.set(
                "service",
                state.service
            );

        } else {

            url.searchParams.delete("service");

        }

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

        try {

            window.history.replaceState(
                null,
                "",
                url.href
            );

        } catch (error) {

            console.warn(
                "Unable to update dining URL preferences.",
                error
            );

        }

    }


    /* =====================================================
       07. SAMPLE MENU RENDERING
       ===================================================== */

    function renderSampleMenu() {

        const container = $("menu-courses");

        const template = $("menu-course-template");

        if (!container || !template) {
            return;
        }

        const cabinMenu = MENUS[state.cabin];

        const courses = cabinMenu[state.service];

        setText(
            "menu-cabin-label",
            CABIN_NAMES[state.cabin]
        );

        setText(
            "menu-service-title",
            SERVICE_NAMES[state.service] + " selection"
        );

        setText(
            "menu-description",
            CABIN_DESCRIPTIONS[state.cabin]
        );

        setText(
            "menu-beverages",
            BEVERAGES[state.cabin]
        );

        const fragment =
            document.createDocumentFragment();

        courses.forEach(function (course) {

            const card = template.content.cloneNode(true);

            setField(
                card,
                "category",
                course.category
            );

            setField(
                card,
                "name",
                course.name
            );

            setField(
                card,
                "description",
                course.description
            );

            fragment.appendChild(card);

        });

        container.replaceChildren(fragment);

        setHidden("dining-menu-loading", true);

        setHidden("dining-menu-content", false);

    }


    /* =====================================================
       08. SAMPLE MENU CONTROLS
       ===================================================== */

    function initialiseMenuControls() {

        const cabinSelect = $("menu-cabin");

        const serviceSelect = $("menu-service");

        if (cabinSelect) {

            cabinSelect.value = state.cabin;

            cabinSelect.addEventListener(
                "change",
                function () {

                    if (
                        !Object.prototype.hasOwnProperty.call(
                            CABIN_NAMES,
                            cabinSelect.value
                        )
                    ) {
                        return;
                    }

                    state.cabin = cabinSelect.value;

                    renderSampleMenu();

                    updateURLPreferences();

                }
            );

        }

        if (serviceSelect) {

            serviceSelect.value = state.service;

            serviceSelect.addEventListener(
                "change",
                function () {

                    if (
                        !Object.prototype.hasOwnProperty.call(
                            SERVICE_NAMES,
                            serviceSelect.value
                        )
                    ) {
                        return;
                    }

                    state.service = serviceSelect.value;

                    renderSampleMenu();

                    updateURLPreferences();

                }
            );

        }

    }


    /* =====================================================
       09. LOAD SPECIAL MEALS FROM FARES DATABASE
       ===================================================== */

    async function loadSpecialMeals() {

        if (state.loading) {
            return;
        }

        state.loading = true;

        state.ready = false;

        setHidden("special-meal-loading", false);

        setHidden("special-meal-error", true);

        setHidden("special-meal-interface", true);

        try {

            const response = await fetch(FARES_URL);

            if (!response.ok) {

                throw new Error(
                    "Unable to retrieve fares database."
                );

            }

            const fares = await response.json();

            const mealData =
                fares.additionalServices &&
                fares.additionalServices.specialMeals;

            if (!Array.isArray(mealData)) {

                throw new Error(
                    "Invalid special meal database."
                );

            }

            state.specialMeals = mealData

                .filter(function (meal) {

                    return (
                        meal &&
                        meal.id &&
                        normalise(meal.id) !== "standard"
                    );

                })

                .map(function (meal) {

                    const id = normalise(meal.id);

                    const details =
                        Object.prototype.hasOwnProperty.call(
                            MEAL_DETAILS,
                            id
                        )
                        ? MEAL_DETAILS[id]
                        : null;

                    const rawPrice = meal.price;

                    const price =
                        rawPrice !== null &&
                        rawPrice !== undefined &&
                        rawPrice !== "" &&
                        Number.isFinite(Number(rawPrice)) &&
                        Number(rawPrice) >= 0
                        ? Number(rawPrice)
                        : null;

                    return {

                        id: id,

                        name: details
                            ? details.name
                            : meal.name || id,

                        code: details
                            ? details.code
                            : "",

                        category: details
                            ? details.category
                            : "other",

                        icon: details
                            ? details.icon
                            : "utensils",

                        description: details
                            ? details.description
                            : meal.description ||
                              "An additional meal preference available within our demonstration booking system.",

                        keywords: details
                            ? details.keywords
                            : "",

                        price: price

                    };

                });

            state.ready = true;

            setHidden("special-meal-interface", false);

            renderSpecialMeals();

        } catch (error) {

            console.error(
                "Velora dining database error:",
                error
            );

            state.specialMeals = [];

            setHidden("special-meal-error", false);

        } finally {

            state.loading = false;

            setHidden("special-meal-loading", true);

        }

    }


    /* =====================================================
       10. FILTER SPECIAL MEALS
       ===================================================== */

    function getFilteredMeals() {

        const searchTerms = normalise(state.search)

            .split(/\s+/)

            .filter(Boolean);

        return state.specialMeals.filter(
            function (meal) {

                const matchesCategory =
                    state.category === "all" ||
                    meal.category === state.category;

                if (!matchesCategory) {
                    return false;
                }

                const searchableText = normalise(

                    [

                        meal.id,

                        meal.name,

                        meal.code,

                        meal.category,

                        CATEGORY_NAMES[meal.category],

                        meal.description,

                        meal.keywords

                    ].join(" ")

                );

                return searchTerms.every(
                    function (term) {

                        return searchableText.includes(term);

                    }
                );

            }
        );

    }


    /* =====================================================
       11. CREATE SPECIAL MEAL CARD
       ===================================================== */

    function createSpecialMealCard(meal) {

        const template = $("special-meal-template");

        if (!template) {
            return null;
        }

        const card = template.content.cloneNode(true);

        setField(
            card,
            "name",
            meal.name
        );

        setField(
            card,
            "code",
            meal.code
                ? "MEAL CODE: " + meal.code
                : "SPECIAL MEAL"
        );

        setField(
            card,
            "category",
            CATEGORY_NAMES[meal.category] || "Other"
        );

        setField(
            card,
            "description",
            meal.description
        );

        let priceLabel = "Price unavailable";

        if (meal.price === 0) {

            priceLabel = "Complimentary";

        } else if (meal.price !== null) {

            priceLabel = formatMoney(meal.price);

        }

        setField(
            card,
            "price",
            priceLabel
        );

        const icon = card.querySelector(
            '[data-field="icon"]'
        );

        if (icon) {

            icon.setAttribute(
                "href",
                "assets/icons/icons.svg#" + meal.icon
            );

        }

        return card;

    }


    /* =====================================================
       12. RENDER SPECIAL MEAL DIRECTORY
       ===================================================== */

    function renderSpecialMeals() {

        if (!state.ready) {
            return;
        }

        const grid = $("special-meal-grid");

        if (!grid) {
            return;
        }

        const filteredMeals = getFilteredMeals();

        const fragment =
            document.createDocumentFragment();

        filteredMeals.forEach(function (meal) {

            const card = createSpecialMealCard(meal);

            if (card) {
                fragment.appendChild(card);
            }

        });

        grid.replaceChildren(fragment);

        const hasResults = filteredMeals.length > 0;

        const hasFilters =
            state.category !== "all" ||
            state.search.trim() !== "";

        setHidden(
            "special-meal-grid",
            !hasResults
        );

        setHidden(
            "special-meal-empty",
            hasResults
        );

        setHidden(
            "special-meal-reset",
            !hasFilters
        );

        let resultText;

        if (hasFilters) {

            resultText =
                "Showing " +
                filteredMeals.length +
                " of " +
                state.specialMeals.length +
                " special meal options";

        } else {

            resultText =
                state.specialMeals.length +
                (
                    state.specialMeals.length === 1
                    ? " special meal option"
                    : " special meal options"
                ) +
                " available";

        }

        setText(
            "special-meal-count",
            resultText
        );

        updateCategoryButtons();

    }


    /* =====================================================
       13. CATEGORY FILTER BUTTONS
       ===================================================== */

    function updateCategoryButtons() {

        const filterGroup = $("special-meal-filters");

        if (!filterGroup) {
            return;
        }

        const buttons = filterGroup.querySelectorAll(
            "[data-category]"
        );

        buttons.forEach(function (button) {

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

    function selectCategory(category) {

        if (
            category !== "all" &&
            !Object.prototype.hasOwnProperty.call(
                CATEGORY_NAMES,
                category
            )
        ) {
            return;
        }

        state.category = category;

        updateCategoryButtons();

        renderSpecialMeals();

        updateURLPreferences();

    }


    /* =====================================================
       14. RESET SPECIAL MEAL FILTERS
       ===================================================== */

    function resetSpecialMealFilters() {

        state.category = "all";

        state.search = "";

        const searchInput = $("special-meal-search");

        if (searchInput) {
            searchInput.value = "";
        }

        updateCategoryButtons();

        renderSpecialMeals();

        updateURLPreferences();

    }


    /* =====================================================
       15. SPECIAL MEAL EVENT LISTENERS
       ===================================================== */

    function initialiseSpecialMealControls() {

        const searchInput = $("special-meal-search");

        const filterGroup = $("special-meal-filters");

        const resetButton = $("special-meal-reset");

        const emptyResetButton =
            $("special-meal-empty-reset");

        const retryButton = $("special-meal-retry");

        if (searchInput) {

            searchInput.value = state.search;

            searchInput.maxLength = 150;

            searchInput.addEventListener(
                "input",
                function () {

                    state.search = searchInput.value;

                    renderSpecialMeals();

                    updateURLPreferences();

                }
            );

        }

        if (filterGroup) {

            filterGroup.addEventListener(
                "click",
                function (event) {

                    const button = event.target.closest(
                        "button[data-category]"
                    );

                    if (
                        !button ||
                        !filterGroup.contains(button)
                    ) {
                        return;
                    }

                    selectCategory(
                        button.dataset.category
                    );

                }
            );

        }

        if (resetButton) {

            resetButton.addEventListener(
                "click",
                function () {

                    resetSpecialMealFilters();

                    if (searchInput) {
                        searchInput.focus();
                    }

                }
            );

        }

        if (emptyResetButton) {

            emptyResetButton.addEventListener(
                "click",
                function () {

                    resetSpecialMealFilters();

                    if (searchInput) {
                        searchInput.focus();
                    }

                }
            );

        }

        if (retryButton) {

            retryButton.addEventListener(
                "click",
                loadSpecialMeals
            );

        }

        updateCategoryButtons();

    }


    /* =====================================================
       16. FAQ ACCORDION
       ===================================================== */

    function initialiseFAQ() {

        const groups = document.querySelectorAll(
            ".experience-faq-list"
        );

        groups.forEach(function (group) {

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

                        items.forEach(
                            function (otherItem) {

                                if (
                                    otherItem !== item &&
                                    otherItem.open
                                ) {

                                    otherItem.open = false;

                                }

                            }
                        );

                    }
                );

            });

        });

    }


    /* =====================================================
       17. EXPERIENCE NAVIGATION
       ===================================================== */

    function initialiseExperienceNavigation() {

        const navigation = document.querySelector(
            ".experience-navigation-inner"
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

        if (
            navigation.scrollWidth >
            navigation.clientWidth
        ) {

            const navigationRect =
                navigation.getBoundingClientRect();

            const activeRect =
                activeLink.getBoundingClientRect();

            navigation.scrollLeft +=
                activeRect.left -
                navigationRect.left -
                (
                    navigation.clientWidth -
                    activeLink.offsetWidth
                ) / 2;

        }

    }


    /* =====================================================
       18. APPLICATION INITIALISATION
       ===================================================== */

    function initialise() {

        if (
            document.body.dataset.experience !== "dining"
        ) {
            return;
        }

        readURLPreferences();

        initialiseMenuControls();

        initialiseSpecialMealControls();

        initialiseFAQ();

        initialiseExperienceNavigation();

        renderSampleMenu();

        loadSpecialMeals();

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
   END OF ONBOARD DINING CONTROLLER
   ========================================================= */
