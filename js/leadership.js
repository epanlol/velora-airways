
/* =========================================================
   VELORA AIRWAYS
   LEADERSHIP PAGE CONTROLLER
   ========================================================= */

(function () {

    "use strict";


    /* =====================================================
       01. EXECUTIVE PROFILE DATABASE
       ===================================================== */

    const executives = [

        {
            id: "ceo",

            initials: "EA",

            name: "Eirfan Bin Abdullah Zanal",

            position: "Chief Executive Officer",

            abbreviation: "CEO",

            department: "Executive Strategy",

            category: "strategy",

            biography:
                "Eirfan Bin Abdullah Zanal represents the Chief Executive Officer of Velora Airways. Within the airline's fictional corporate structure, he provides overall executive direction and guides the development of its strategic vision, organisational culture and long-term ambitions. His role brings together the different executive departments to support a unified approach to airline management.",

            responsibilities: [

                "Establishing the airline's corporate vision and strategic direction.",

                "Overseeing executive management and organisational performance.",

                "Coordinating strategic decisions across all corporate departments.",

                "Supporting corporate governance and executive accountability.",

                "Representing the airline's corporate identity and long-term ambitions."

            ],

            priorities: [

                "Developing Velora Airways as a competitive full-service airline concept.",

                "Strengthening organisational collaboration and service excellence.",

                "Supporting responsible network development and digital innovation."

            ]

        },


        {
            id: "coo",

            initials: "FA",

            name: "Firhan Adib Bin Mohamad",

            position: "Chief Operating Officer",

            abbreviation: "COO",

            department: "Airline Operations",

            category: "operations",

            biography:
                "Firhan Adib Bin Mohamad represents the Chief Operating Officer of Velora Airways. His fictional executive role focuses on coordinating the operational departments responsible for flight services, fleet management, engineering, ground operations and cabin services. He supports the development of an efficient and passenger-focused operational model.",

            responsibilities: [

                "Overseeing the conceptual flight operations framework.",

                "Coordinating fleet planning and aircraft deployment.",

                "Supporting engineering and maintenance planning.",

                "Managing the organisational structure of ground and airport services.",

                "Promoting operational efficiency and safety awareness."

            ],

            priorities: [

                "Developing reliable and coordinated airline operations.",

                "Supporting efficient utilisation of the airline's aircraft fleet.",

                "Enhancing consistency throughout the passenger journey."

            ]

        },


        {
            id: "cfo",

            initials: "AN",

            name: "Adam Najmi Bin Mohamad Ali",

            position: "Chief Financial Officer",

            abbreviation: "CFO",

            department: "Finance and Resources",

            category: "finance",

            biography:
                "Adam Najmi Bin Mohamad Ali represents the Chief Financial Officer of Velora Airways. His fictional corporate responsibilities focus on financial planning, budgeting, procurement and resource management. The role supports the airline's conceptual business model through responsible financial decision-making and effective allocation of organisational resources.",

            responsibilities: [

                "Overseeing corporate financial planning and budgeting.",

                "Supporting financial accountability and internal controls.",

                "Coordinating procurement and resource allocation.",

                "Evaluating conceptual financial performance and expenditure.",

                "Supporting strategic investment and development planning."

            ],

            priorities: [

                "Promoting responsible financial management.",

                "Supporting sustainable allocation of corporate resources.",

                "Maintaining a balanced approach to growth and operational expenditure."

            ]

        },


        {
            id: "cco",

            initials: "NN",

            name: "Norton Nickos Nereus",

            position: "Chief Commercial Officer",

            abbreviation: "CCO",

            department: "Commercial Development",

            category: "commercial",

            biography:
                "Norton Nickos Nereus represents the Chief Commercial Officer of Velora Airways. His fictional executive role focuses on the airline's commercial development, route network, marketing strategy, passenger experience and Velora Horizon loyalty programme. He supports the development of a customer-focused commercial identity across domestic and international markets.",

            responsibilities: [

                "Overseeing commercial strategy and network development.",

                "Coordinating marketing and brand development initiatives.",

                "Supporting fare products and revenue planning.",

                "Guiding the development of Velora Horizon membership services.",

                "Promoting consistent passenger experiences across the airline."

            ],

            priorities: [

                "Strengthening the airline's conceptual market presence.",

                "Developing attractive travel products and passenger services.",

                "Supporting customer engagement and long-term loyalty."

            ]

        },


        {
            id: "cto",

            initials: "BN",

            name: "Bryn Nicky Donny",

            position: "Chief Technology Officer",

            abbreviation: "CTO",

            department: "Technology and Innovation",

            category: "technology",

            biography:
                "Bryn Nicky Donny represents the Chief Technology Officer of Velora Airways. His fictional executive responsibilities focus on information technology, digital transformation, information systems and data governance. The role supports the development of accessible digital services and innovative technology concepts throughout the airline's passenger and corporate operations.",

            responsibilities: [

                "Overseeing the airline's conceptual information technology strategy.",

                "Supporting digital booking and passenger service platforms.",

                "Coordinating information systems and technology development.",

                "Promoting responsible information management and data governance.",

                "Supporting digital accessibility and technological innovation."

            ],

            priorities: [

                "Developing convenient and accessible digital passenger services.",

                "Supporting integration between conceptual airline information systems.",

                "Encouraging continuous technological improvement and innovation."

            ]

        }

    ];


    /* =====================================================
       02. APPLICATION STATE
       ===================================================== */

    const state = {

        category: "all",

        search: "",

        currentProfileIndex: 0,

        previousFocus: null,

        printing: false,

        initialised: false

    };


    const elements = {};


    /* =====================================================
       03. CACHE DOM ELEMENTS
       ===================================================== */

    function cacheElements() {

        elements.search = document.getElementById(
            "leadership-search"
        );

        elements.filters = Array.from(
            document.querySelectorAll(
                "[data-leadership-filter]"
            )
        );

        elements.cards = Array.from(
            document.querySelectorAll(
                ".leadership-card[data-leader]"
            )
        );

        elements.resultCount = document.getElementById(
            "leadership-result-count"
        );

        elements.reset = document.getElementById(
            "leadership-reset"
        );

        elements.empty = document.getElementById(
            "leadership-empty"
        );

        elements.emptyReset = document.getElementById(
            "leadership-empty-reset"
        );

        elements.dialog = document.getElementById(
            "leadership-profile-dialog"
        );

        elements.dialogClose = document.getElementById(
            "leadership-dialog-close"
        );

        elements.dialogAvatar = document.getElementById(
            "leadership-dialog-avatar"
        );

        elements.dialogDepartment = document.getElementById(
            "leadership-dialog-department"
        );

        elements.dialogName = document.getElementById(
            "leadership-dialog-name"
        );

        elements.dialogPosition = document.getElementById(
            "leadership-dialog-position"
        );

        elements.dialogBiography = document.getElementById(
            "leadership-dialog-biography"
        );

        elements.dialogResponsibilities = document.getElementById(
            "leadership-dialog-responsibilities"
        );

        elements.dialogPriorities = document.getElementById(
            "leadership-dialog-priorities"
        );

        elements.previousProfile = document.getElementById(
            "leadership-previous-profile"
        );

        elements.nextProfile = document.getElementById(
            "leadership-next-profile"
        );

        elements.profilePosition = document.getElementById(
            "leadership-profile-position"
        );

        elements.printChart = document.getElementById(
            "leadership-print-chart"
        );

        elements.faq = document.getElementById(
            "leadership-faq"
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

    function normaliseText(value) {

        return String(value || "")

            .normalize("NFKD")

            .replace(/[\u0300-\u036f]/g, "")

            .toLowerCase()

            .trim()

            .replace(/\s+/g, " ");

    }


    function getExecutive(id) {

        return executives.find(function (executive) {

            return executive.id === id;

        }) || null;

    }


    function getExecutiveIndex(id) {

        return executives.findIndex(function (executive) {

            return executive.id === id;

        });

    }


    function setText(element, value) {

        if (element) {

            element.textContent = value;

        }

    }


    function renderList(element, items) {

        if (!element) {

            return;

        }

        element.replaceChildren();

        items.forEach(function (item) {

            const listItem = document.createElement("li");

            listItem.textContent = item;

            element.appendChild(listItem);

        });

    }


    /* =====================================================
       05. EXECUTIVE SEARCH
       ===================================================== */

    function matchesSearch(executive) {

        if (!state.search) {

            return true;

        }

        const searchableText = normaliseText([

            executive.name,

            executive.initials,

            executive.position,

            executive.abbreviation,

            executive.department,

            executive.category,

            executive.biography,

            ...executive.responsibilities,

            ...executive.priorities

        ].join(" "));


        const searchTerms = normaliseText(
            state.search
        ).split(" ");


        return searchTerms.every(function (term) {

            return searchableText.includes(term);

        });

    }


    function matchesCategory(executive) {

        return (

            state.category === "all" ||

            executive.category === state.category

        );

    }


    function getFilteredExecutives() {

        return executives.filter(function (executive) {

            return (

                matchesCategory(executive) &&

                matchesSearch(executive)

            );

        });

    }


    /* =====================================================
       06. FILTER BUTTON STATES
       ===================================================== */

    function updateFilterButtons() {

        elements.filters.forEach(function (button) {

            const active =

                button.dataset.leadershipFilter ===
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


    /* =====================================================
       07. RENDER EXECUTIVE RESULTS
       ===================================================== */

    function renderExecutives() {

        const filtered = getFilteredExecutives();

        const visibleIds = new Set(

            filtered.map(function (executive) {

                return executive.id;

            })

        );


        elements.cards.forEach(function (card) {

            card.hidden = !visibleIds.has(
                card.dataset.leader
            );

        });


        const total = executives.length;

        const visible = filtered.length;


        if (visible === 0) {

            setText(
                elements.resultCount,
                "No executives found"
            );

        } else if (visible === total) {

            setText(
                elements.resultCount,
                "Showing all " + total + " executives"
            );

        } else {

            setText(

                elements.resultCount,

                "Showing " + visible + " of " +
                total + " executives"

            );

        }


        if (elements.empty) {

            elements.empty.hidden = visible !== 0;

        }


        updateFilterButtons();

    }


    /* =====================================================
       08. SEARCH AND FILTER ACTIONS
       ===================================================== */

    function setCategory(category) {

        const allowedCategories = [

            "all",

            "strategy",

            "operations",

            "finance",

            "commercial",

            "technology"

        ];


        if (!allowedCategories.includes(category)) {

            category = "all";

        }


        state.category = category;

        renderExecutives();

    }


    function resetFilters(focusSearch) {

        state.category = "all";

        state.search = "";


        if (elements.search) {

            elements.search.value = "";

        }


        renderExecutives();


        if (focusSearch && elements.search) {

            elements.search.focus();

        }

    }


    /* =====================================================
       09. EXECUTIVE PROFILE CONTENT
       ===================================================== */

    function renderProfile(index) {

        if (

            !Number.isInteger(index) ||

            index < 0 ||

            index >= executives.length

        ) {

            return false;

        }


        const executive = executives[index];

        state.currentProfileIndex = index;


        setText(

            elements.dialogAvatar,

            executive.initials

        );


        setText(

            elements.dialogDepartment,

            executive.department

        );


        setText(

            elements.dialogName,

            executive.name

        );


        setText(

            elements.dialogPosition,

            executive.position

        );


        setText(

            elements.dialogBiography,

            executive.biography

        );


        renderList(

            elements.dialogResponsibilities,

            executive.responsibilities

        );


        renderList(

            elements.dialogPriorities,

            executive.priorities

        );


        setText(

            elements.profilePosition,

            (index + 1) + " of " + executives.length

        );


        if (elements.previousProfile) {

            elements.previousProfile.disabled = index === 0;

        }


        if (elements.nextProfile) {

            elements.nextProfile.disabled =

                index === executives.length - 1;

        }


        return true;

    }


    /* =====================================================
       10. OPEN EXECUTIVE PROFILE
       ===================================================== */

    function openProfile(id, trigger) {

        const index = getExecutiveIndex(id);


        if (index === -1 || !elements.dialog) {

            return false;

        }


        if (

            typeof elements.dialog.showModal !== "function"

        ) {

            console.warn(

                "Velora Airways: this browser does not " +

                "support native profile dialogs."

            );

            return false;

        }


        if (!renderProfile(index)) {

            return false;

        }


        if (!elements.dialog.open) {

            state.previousFocus =

                trigger || document.activeElement;


            elements.dialog.showModal();


            document.body.classList.add(

                "leadership-dialog-open"

            );

        }


        elements.dialog.scrollTop = 0;


        if (elements.dialogClose) {

            elements.dialogClose.focus({

                preventScroll: true

            });

        }


        return true;

    }


    /* =====================================================
       11. CLOSE EXECUTIVE PROFILE
       ===================================================== */

    function closeProfile() {

        if (

            elements.dialog &&

            elements.dialog.open

        ) {

            elements.dialog.close();

        }

    }


    function handleDialogClosed() {

        document.body.classList.remove(

            "leadership-dialog-open"

        );


        if (

            state.previousFocus &&

            state.previousFocus.isConnected &&

            typeof state.previousFocus.focus === "function"

        ) {

            state.previousFocus.focus({

                preventScroll: true

            });

        }


        state.previousFocus = null;

    }


    /* =====================================================
       12. PROFILE NAVIGATION
       ===================================================== */

    function navigateProfile(direction) {

        const nextIndex =

            state.currentProfileIndex + direction;


        if (!renderProfile(nextIndex)) {

            return;

        }


        if (elements.dialog) {

            elements.dialog.scrollTop = 0;

        }


        if (

            document.activeElement === elements.previousProfile &&

            elements.previousProfile.disabled

        ) {

            if (elements.nextProfile) {

                elements.nextProfile.focus({

                    preventScroll: true

                });

            }

        } else if (

            document.activeElement === elements.nextProfile &&

            elements.nextProfile.disabled

        ) {

            if (elements.previousProfile) {

                elements.previousProfile.focus({

                    preventScroll: true

                });

            }

        }

    }


    /* =====================================================
       13. PROFILE KEYBOARD CONTROLS
       ===================================================== */

    function handleDialogKeyboard(event) {

        if (

            !elements.dialog ||

            !elements.dialog.open ||

            event.altKey ||

            event.ctrlKey ||

            event.metaKey ||

            event.shiftKey

        ) {

            return;

        }


        const target = event.target;


        if (

            target instanceof HTMLElement &&

            (

                target.matches("input, textarea, select") ||

                target.isContentEditable

            )

        ) {

            return;

        }


        if (event.key === "ArrowLeft") {

            event.preventDefault();

            navigateProfile(-1);

        }


        if (event.key === "ArrowRight") {

            event.preventDefault();

            navigateProfile(1);

        }

    }


    /* =====================================================
       14. ORGANISATION CHART PRINTING
       ===================================================== */

    function clearPrintMode() {

        state.printing = false;


        document.body.classList.remove(

            "leadership-print-chart"

        );

    }


    function printOrganisationChart() {

        if (state.printing) {

            return;

        }


        if (typeof window.print !== "function") {

            return;

        }


        state.printing = true;


        document.body.classList.add(

            "leadership-print-chart"

        );


        try {

            window.print();

        } finally {

            clearPrintMode();

        }

    }


    /* =====================================================
       15. FAQ ACCORDION
       ===================================================== */

    function initialiseFAQ() {

        if (!elements.faq) {

            return;

        }


        const questions = Array.from(

            elements.faq.querySelectorAll("details")

        );


        questions.forEach(function (question) {

            question.addEventListener(

                "toggle",

                function () {

                    if (!question.open) {

                        return;

                    }


                    questions.forEach(function (other) {

                        if (other !== question && other.open) {

                            other.open = false;

                        }

                    });

                }

            );

        });

    }


    /* =====================================================
       16. CORPORATE NAVIGATION
       ===================================================== */

    function centreActiveNavigation() {

        if (

            !elements.navigation ||

            !elements.activeNavigation

        ) {

            return;

        }


        const navigation = elements.navigation;

        const active = elements.activeNavigation;


        if (

            navigation.scrollWidth <= navigation.clientWidth

        ) {

            return;

        }


        const navigationRect =

            navigation.getBoundingClientRect();


        const activeRect =

            active.getBoundingClientRect();


        const targetScroll =

            navigation.scrollLeft +

            activeRect.left -

            navigationRect.left -

            (

                navigation.clientWidth -

                activeRect.width

            ) / 2;


        navigation.scrollLeft = Math.max(

            0,

            targetScroll

        );

    }


    /* =====================================================
       17. IMAGE FALLBACK
       ===================================================== */

    function initialiseImageFallbacks() {

        const images = document.querySelectorAll(

            'body[data-corporate="leadership"] main img'

        );


        images.forEach(function (image) {

            function handleImageError() {

                if (

                    image.classList.contains(

                        "leadership-ceo-logo"

                    )

                ) {

                    image.hidden = true;

                    return;

                }


                const parent = image.parentElement;


                if (parent) {

                    parent.style.backgroundColor = "#102D65";

                }


                image.hidden = true;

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
       18. URL PROFILE SUPPORT

       Examples:

       leadership.html?profile=ceo
       leadership.html?profile=coo
       leadership.html?profile=cfo
       leadership.html?profile=cco
       leadership.html?profile=cto
       ===================================================== */

    function initialiseURLProfile() {

        const parameters = new URLSearchParams(

            window.location.search

        );


        const requestedProfile = normaliseText(

            parameters.get("profile")

        );


        if (!requestedProfile) {

            return;

        }


        const executive = getExecutive(requestedProfile);


        if (!executive) {

            return;

        }


        const trigger = document.querySelector(

            '.leadership-card[data-leader="' +

            executive.id +

            '"] [data-leader-profile]'

        );


        openProfile(

            executive.id,

            trigger

        );

    }


    /* =====================================================
       19. EVENT LISTENERS
       ===================================================== */

    function bindEvents() {


        /* Executive search */

        if (elements.search) {

            elements.search.addEventListener(

                "input",

                function () {

                    state.search = elements.search.value;

                    renderExecutives();

                }

            );

        }


        /* Department filters */

        elements.filters.forEach(function (button) {

            button.addEventListener(

                "click",

                function () {

                    setCategory(

                        button.dataset.leadershipFilter

                    );

                }

            );

        });


        /* Clear filters */

        if (elements.reset) {

            elements.reset.addEventListener(

                "click",

                function () {

                    resetFilters(true);

                }

            );

        }


        if (elements.emptyReset) {

            elements.emptyReset.addEventListener(

                "click",

                function () {

                    resetFilters(true);

                }

            );

        }


        /* Executive profile buttons */

        document.querySelectorAll(

            "[data-leader-profile]"

        ).forEach(function (button) {

            button.addEventListener(

                "click",

                function () {

                    openProfile(

                        button.dataset.leaderProfile,

                        button

                    );

                }

            );

        });


        /* Close profile */

        if (elements.dialogClose) {

            elements.dialogClose.addEventListener(

                "click",

                closeProfile

            );

        }


        /* Dialog events */

        if (elements.dialog) {

            elements.dialog.addEventListener(

                "close",

                handleDialogClosed

            );


            elements.dialog.addEventListener(

                "keydown",

                handleDialogKeyboard

            );


            /* Close when clicking outside the dialog */

            elements.dialog.addEventListener(

                "click",

                function (event) {

                    if (event.target !== elements.dialog) {

                        return;

                    }


                    const bounds =

                        elements.dialog.getBoundingClientRect();


                    const outside =

                        event.clientX < bounds.left ||

                        event.clientX > bounds.right ||

                        event.clientY < bounds.top ||

                        event.clientY > bounds.bottom;


                    if (outside) {

                        closeProfile();

                    }

                }

            );

        }


        /* Previous executive */

        if (elements.previousProfile) {

            elements.previousProfile.addEventListener(

                "click",

                function () {

                    navigateProfile(-1);

                }

            );

        }


        /* Next executive */

        if (elements.nextProfile) {

            elements.nextProfile.addEventListener(

                "click",

                function () {

                    navigateProfile(1);

                }

            );

        }


        /* Print organisation chart */

        if (elements.printChart) {

            elements.printChart.addEventListener(

                "click",

                printOrganisationChart

            );

        }


        window.addEventListener(

            "afterprint",

            clearPrintMode

        );


        /* Responsive navigation */

        window.addEventListener(

            "resize",

            centreActiveNavigation

        );

    }


    /* =====================================================
       20. APPLICATION INITIALISATION
       ===================================================== */

    function initialise() {

        if (state.initialised) {

            return;

        }


        if (

            document.body.dataset.corporate !== "leadership"

        ) {

            return;

        }


        state.initialised = true;


        cacheElements();

        bindEvents();

        renderExecutives();

        initialiseFAQ();

        initialiseImageFallbacks();

        centreActiveNavigation();

        initialiseURLProfile();


        document.dispatchEvent(

            new CustomEvent(

                "velora:leadership-ready",

                {

                    detail: {

                        executiveCount: executives.length,

                        simulation: true

                    }

                }

            )

        );


        console.info(

            "Velora Airways: Leadership page initialised.",

            {

                executives: executives.length,

                simulation: true

            }

        );

    }


    /* =====================================================
       21. PUBLIC APPLICATION INTERFACE
       ===================================================== */

    window.VeloraLeadership = Object.freeze({

        getExecutives: function () {

            return executives.map(function (executive) {

                return {

                    ...executive,

                    responsibilities: [

                        ...executive.responsibilities

                    ],

                    priorities: [

                        ...executive.priorities

                    ],

                    simulation: true

                };

            });

        },


        getExecutive: function (id) {

            const executive = getExecutive(

                normaliseText(id)

            );


            if (!executive) {

                return null;

            }


            return {

                ...executive,

                responsibilities: [

                    ...executive.responsibilities

                ],

                priorities: [

                    ...executive.priorities

                ],

                simulation: true

            };

        },


        getExecutiveCount: function () {

            return executives.length;

        },


        openProfile: function (id) {

            if (!state.initialised) {

                return false;

            }


            return openProfile(

                normaliseText(id),

                document.activeElement

            );

        },


        closeProfile: closeProfile,


        resetFilters: function () {

            if (state.initialised) {

                resetFilters(false);

            }

        },


        isInitialised: function () {

            return state.initialised;

        }

    });


    /* =====================================================
       22. START APPLICATION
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
