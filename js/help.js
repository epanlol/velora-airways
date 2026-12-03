
/* =========================================================
   VELORA AIRWAYS
   HELP CENTRE CONTROLLER
   ========================================================= */

(function () {

    "use strict";


    /* =====================================================
       01. PAGE STATE
       ===================================================== */

    const state = {
        activeCategory: "all",
        searchQuery: "",
        searchResults: [],
        activeSuggestion: -1,
        initialised: false
    };

    const elements = {};


    /* =====================================================
       02. SEARCH TOPIC DATABASE
       ===================================================== */

    const searchTopics = [

        {
            title: "Book a flight",
            description: "Search for flights and create a demonstration reservation.",
            keywords: "book booking reservation ticket flight purchase price",
            url: "book.html",
            icon: "ticket"
        },

        {
            title: "Manage your booking",
            description: "Retrieve your booking and review your travel arrangements.",
            keywords: "manage booking reference surname reservation retrieve pnr change",
            url: "manage-booking.html",
            icon: "ticket"
        },

        {
            title: "Cancel a booking",
            description: "Review cancellation eligibility and simulated refunds.",
            keywords: "cancel cancellation refund money reimbursement booking",
            url: "manage-booking.html",
            icon: "wallet"
        },

        {
            title: "Fare types and refund conditions",
            description: "Compare Essential, Comfort and Flex fare packages.",
            keywords: "fare refund cancellation change flexibility essential comfort flex",
            url: "fare-types.html",
            icon: "wallet"
        },

        {
            title: "Online check-in",
            description: "Check in for eligible flights and access your boarding pass.",
            keywords: "check in check-in checkin boarding pass departure online",
            url: "check-in.html",
            icon: "qr-code"
        },

        {
            title: "Check-in opening times",
            description: "Learn when online and airport check-in are available.",
            keywords: "check-in checkin check in airport time opening closing hours boarding",
            url: "check-in-info.html",
            icon: "clock"
        },

        {
            title: "Flight status",
            description: "View simulated departure and arrival information.",
            keywords: "flight status delay departure arrival schedule tracking flight number",
            url: "flight-status.html",
            icon: "plane-takeoff"
        },

        {
            title: "Cabin baggage allowance",
            description: "Explore cabin baggage weight and size limits.",
            keywords: "baggage luggage cabin carry on carry-on hand bag weight size",
            url: "baggage.html",
            icon: "luggage"
        },

        {
            title: "Checked baggage allowance",
            description: "Calculate baggage entitlement for your cabin and fare.",
            keywords: "baggage luggage checked suitcase allowance kilogram kg weight",
            url: "baggage.html",
            icon: "luggage"
        },

        {
            title: "Additional baggage",
            description: "Learn about additional baggage options and charges.",
            keywords: "baggage luggage extra additional overweight excess fee",
            url: "baggage.html",
            icon: "luggage"
        },

        {
            title: "Travel requirements",
            description: "Explore passport, visa and destination information.",
            keywords: "passport visa entry immigration travel requirements documents",
            url: "travel-requirements.html",
            icon: "globe"
        },

        {
            title: "Accessibility and mobility assistance",
            description: "Explore wheelchair and passenger assistance options.",
            keywords: "accessibility disability disabled wheelchair mobility assistance special",
            url: "accessibility.html",
            icon: "accessibility"
        },

        {
            title: "Travelling with children",
            description: "Find information for families and young passengers.",
            keywords: "child children infant baby family minor unaccompanied",
            url: "children.html",
            icon: "baby"
        },

        {
            title: "Medical assistance",
            description: "Review general medical travel information.",
            keywords: "medical health medication oxygen pregnancy assistance illness",
            url: "medical.html",
            icon: "heart-pulse"
        },

        {
            title: "Travelling with pets",
            description: "Explore demonstration pet travel requirements.",
            keywords: "pet pets dog cat animal carrier transport",
            url: "pets.html",
            icon: "paw-print"
        },

        {
            title: "Dining and special meals",
            description: "Discover inflight dining and dietary options.",
            keywords: "food dining meal meals halal vegetarian vegan allergy special",
            url: "dining.html",
            icon: "utensils"
        },

        {
            title: "Inflight entertainment",
            description: "Explore our demonstration entertainment catalogue.",
            keywords: "entertainment movie movies music television games screen",
            url: "entertainment.html",
            icon: "monitor-play"
        },

        {
            title: "Onboard Wi-Fi",
            description: "Compare inflight connectivity packages.",
            keywords: "wifi wi-fi internet connectivity wireless online",
            url: "connectivity.html",
            icon: "wifi"
        },

        {
            title: "Velora Lounge",
            description: "Explore lounge facilities and access eligibility.",
            keywords: "lounge airport premium business first gold platinum access",
            url: "lounge.html",
            icon: "armchair"
        },

        {
            title: "Velora Horizon membership",
            description: "Discover our demonstration frequent flyer programme.",
            keywords: "horizon membership loyalty frequent flyer member join",
            url: "horizon.html",
            icon: "award"
        },

        {
            title: "Horizon points calculator",
            description: "Estimate the points earned from an eligible fare.",
            keywords: "horizon points miles earn calculator loyalty calculate",
            url: "points-calculator.html",
            icon: "award"
        },

        {
            title: "Membership tiers",
            description: "Compare Blue, Silver, Gold and Platinum benefits.",
            keywords: "horizon membership tier status blue silver gold platinum upgrade",
            url: "membership-tiers.html",
            icon: "star"
        },

        {
            title: "Membership rewards",
            description: "Explore available demonstration reward vouchers.",
            keywords: "horizon points rewards redeem redemption voucher gift",
            url: "rewards.html",
            icon: "gift"
        },

        {
            title: "Sign in to Velora Horizon",
            description: "Access your locally stored membership account.",
            keywords: "horizon login log in sign in account password membership",
            url: "login.html",
            icon: "user"
        },

        {
            title: "Contact customer support",
            description: "Explore our demonstration customer enquiry form.",
            keywords: "contact support help customer service email enquiry complaint",
            url: "contact.html",
            icon: "headphones"
        },

        {
            title: "Share your feedback",
            description: "Provide feedback about your demonstration experience.",
            keywords: "feedback complaint compliment suggestion review experience",
            url: "feedback.html",
            icon: "message-circle"
        },

        {
            title: "Privacy and browser data",
            description: "Understand how demonstration records are stored.",
            keywords: "privacy data storage browser device security information missing booking",
            url: "privacy.html",
            icon: "shield-check"
        },

        {
            title: "Frequently asked questions",
            description: "Browse answers to common customer questions.",
            keywords: "faq question questions answer answers help information",
            url: "faq.html",
            icon: "circle-help"
        },

        {
            title: "Website disclaimer",
            description: "Understand the academic and fictional nature of Velora Airways.",
            keywords: "disclaimer fictional fake real academic simulation demonstration",
            url: "disclaimer.html",
            icon: "info"
        },

        {
            title: "Explore destinations",
            description: "Discover destinations across our simulated route network.",
            keywords: "destination destinations city country route network travel holiday",
            url: "destinations.html",
            icon: "map-pin"
        }

    ];


    /* =====================================================
       03. GUIDED ASSISTANCE DATABASE
       ===================================================== */

    const assistanceTopics = {

        planning: [

            {
                id: "find-flight",
                label: "Find and book a flight",
                title: "Start planning your journey",
                description: "Search our simulated flight schedules, compare available fares and create a demonstration booking.",
                url: "book.html",
                action: "Search flights"
            },

            {
                id: "compare-fares",
                label: "Compare fare packages",
                title: "Find the right fare for you",
                description: "Compare Essential, Comfort and Flex packages, including baggage allowances, seating and refund conditions.",
                url: "fare-types.html",
                action: "Compare fares"
            },

            {
                id: "destinations",
                label: "Explore available destinations",
                title: "Discover your next destination",
                description: "Explore our network of 40 destinations across seven geographical regions.",
                url: "destinations.html",
                action: "Explore destinations"
            },

            {
                id: "requirements",
                label: "Check travel requirements",
                title: "Prepare your travel documents",
                description: "Review general destination and documentation information. Always consult official government sources for actual travel requirements.",
                url: "travel-requirements.html",
                action: "View travel requirements"
            },

            {
                id: "special-assistance",
                label: "Plan special assistance",
                title: "Plan an accessible journey",
                description: "Explore mobility assistance options and use our demonstration assistance planner.",
                url: "accessibility.html",
                action: "Explore accessibility"
            }

        ],

        booked: [

            {
                id: "retrieve-booking",
                label: "Retrieve my booking",
                title: "Access your reservation",
                description: "Enter your six-character booking reference and passenger surname using the same browser where your demonstration booking was created.",
                url: "manage-booking.html",
                action: "Manage booking"
            },

            {
                id: "update-contact",
                label: "Update booking contact details",
                title: "Manage your contact information",
                description: "Retrieve your booking to review and update its demonstration contact details.",
                url: "manage-booking.html",
                action: "Update booking"
            },

            {
                id: "cancel-booking",
                label: "Cancel my booking",
                title: "Review your cancellation options",
                description: "Access Manage Booking to check cancellation eligibility and review any applicable simulated refund.",
                url: "manage-booking.html",
                action: "Review cancellation"
            },

            {
                id: "change-booking",
                label: "Change my travel dates or flights",
                title: "Review fare change conditions",
                description: "Compare the change conditions associated with your fare package. Direct flight and date changes are not supported by the current demonstration booking system.",
                url: "fare-types.html",
                action: "View fare conditions"
            },

            {
                id: "booking-seats",
                label: "View my seat assignments",
                title: "Review your selected seats",
                description: "Retrieve your reservation to view passenger details and existing seat assignments.",
                url: "manage-booking.html",
                action: "View booking"
            },

            {
                id: "missing-booking",
                label: "I cannot find my booking",
                title: "Check your booking information",
                description: "Confirm that your reference and surname are correct. Demonstration reservations are stored locally and cannot be retrieved from another browser or device.",
                url: "faq.html?search=booking",
                action: "View booking FAQs"
            }

        ],

        departure: [

            {
                id: "online-checkin",
                label: "Check in for my flight",
                title: "Complete online check-in",
                description: "Eligible passengers can check in from 48 hours until 60 minutes before scheduled departure.",
                url: "check-in.html",
                action: "Check in online"
            },

            {
                id: "flight-status",
                label: "Check my flight status",
                title: "Review your flight schedule",
                description: "Search by flight number or route to view simulated departure and arrival information.",
                url: "flight-status.html",
                action: "Check flight status"
            },

            {
                id: "baggage",
                label: "Check my baggage allowance",
                title: "Prepare your baggage",
                description: "Use our baggage calculator to review the allowance associated with your cabin class and fare package.",
                url: "baggage.html",
                action: "Calculate baggage"
            },

            {
                id: "airport",
                label: "Find airport and check-in information",
                title: "Prepare for departure",
                description: "Explore recommended airport arrival times, check-in deadlines and boarding information.",
                url: "check-in-info.html",
                action: "View airport information"
            },

            {
                id: "lounge",
                label: "Check lounge eligibility",
                title: "Discover Velora Lounge",
                description: "Use our demonstration eligibility checker to review lounge access based on your journey, cabin and membership tier.",
                url: "lounge.html",
                action: "Check lounge eligibility"
            },

            {
                id: "boarding-pass",
                label: "Access my boarding pass",
                title: "Retrieve your boarding pass",
                description: "Return to Online Check-in to access boarding passes generated for eligible checked-in passengers.",
                url: "check-in.html",
                action: "View boarding pass"
            }

        ],

        completed: [

            {
                id: "claim-points",
                label: "Claim Horizon points",
                title: "Claim eligible journey points",
                description: "Sign in to your Horizon account and access the journeys section to claim points for eligible completed demonstration flights.",
                url: "dashboard.html",
                action: "Open Horizon dashboard"
            },

            {
                id: "journey-feedback",
                label: "Share feedback about my journey",
                title: "Tell us about your experience",
                description: "Use our demonstration feedback form to share your experience and suggest improvements.",
                url: "feedback.html",
                action: "Share feedback"
            },

            {
                id: "baggage-issue",
                label: "Report a baggage-related issue",
                title: "Explore baggage assistance",
                description: "Review our baggage information or use the demonstration enquiry form. This website cannot process actual lost or damaged baggage claims.",
                url: "contact.html",
                action: "Open enquiry form"
            },

            {
                id: "past-booking",
                label: "Review a previous booking",
                title: "Access your booking records",
                description: "Retrieve your locally stored demonstration reservation to review its itinerary and passenger information.",
                url: "manage-booking.html",
                action: "Retrieve booking"
            }

        ],

        membership: [

            {
                id: "join-horizon",
                label: "Become a Horizon member",
                title: "Join Velora Horizon",
                description: "Create a free demonstration membership using fictional personal information.",
                url: "register.html",
                action: "Join Horizon"
            },

            {
                id: "sign-in",
                label: "Sign in to my account",
                title: "Access your Horizon account",
                description: "Sign in using your demonstration membership number or email address and password.",
                url: "login.html",
                action: "Sign in"
            },

            {
                id: "membership-tiers",
                label: "Understand membership tiers",
                title: "Explore your membership benefits",
                description: "Compare Blue, Silver, Gold and Platinum membership tiers and their qualifying thresholds.",
                url: "membership-tiers.html",
                action: "Compare membership tiers"
            },

            {
                id: "calculate-points",
                label: "Calculate Horizon points",
                title: "Estimate your Horizon points",
                description: "Calculate potential points using your eligible fare, cabin class, fare package and membership tier.",
                url: "points-calculator.html",
                action: "Calculate points"
            },

            {
                id: "redeem-points",
                label: "Redeem my points",
                title: "Discover Horizon rewards",
                description: "Explore demonstration reward vouchers and available redemption options.",
                url: "rewards.html",
                action: "Explore rewards"
            },

            {
                id: "account-help",
                label: "I need help with my account",
                title: "Find membership assistance",
                description: "Browse membership-related questions. Remember that demonstration accounts are stored locally and cannot be recovered by a real customer service team.",
                url: "faq.html?category=membership",
                action: "View membership FAQs"
            }

        ],

        general: [

            {
                id: "contact",
                label: "Submit a general enquiry",
                title: "Contact our demonstration support centre",
                description: "Use the online enquiry form to explore the customer support submission process.",
                url: "contact.html",
                action: "Contact us"
            },

            {
                id: "feedback",
                label: "Provide feedback or suggestions",
                title: "Help improve the experience",
                description: "Share your feedback about the website, simulated services or overall user experience.",
                url: "feedback.html",
                action: "Give feedback"
            },

            {
                id: "privacy",
                label: "Understand privacy and data storage",
                title: "Review your information privacy",
                description: "Learn how this academic website uses local browser storage and demonstration information.",
                url: "privacy.html",
                action: "Read privacy policy"
            },

            {
                id: "about",
                label: "Learn about Velora Airways",
                title: "Discover Velora Airways",
                description: "Explore our fictional airline profile, history, leadership and corporate commitments.",
                url: "about.html",
                action: "About Velora Airways"
            },

            {
                id: "faq",
                label: "Browse frequently asked questions",
                title: "Find answers to your questions",
                description: "Search our frequently asked questions covering bookings, travel, membership and general support.",
                url: "faq.html",
                action: "Browse FAQs"
            }

        ]

    };


    /* =====================================================
       04. GENERAL UTILITIES
       ===================================================== */

    function normaliseText(value) {

        return String(value || "")
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/[^a-z0-9\s]/g, " ")
            .replace(/\s+/g, " ")
            .trim();

    }


    function createIcon(name, small = false) {

        const namespace = "http://www.w3.org/2000/svg";

        const svg = document.createElementNS(namespace, "svg");

        svg.setAttribute(
            "class",
            small ? "icon icon-sm" : "icon"
        );

        svg.setAttribute("aria-hidden", "true");

        const use = document.createElementNS(namespace, "use");

        use.setAttribute(
            "href",
            "assets/icons/icons.svg#" + name
        );

        svg.appendChild(use);

        return svg;

    }


    function prefersReducedMotion() {

        return window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

    }


    /* =====================================================
       05. CACHE PAGE ELEMENTS
       ===================================================== */

    function cacheElements() {

        elements.searchForm =
            document.getElementById("help-search-form");

        elements.searchInput =
            document.getElementById("help-search");

        elements.searchClear =
            document.getElementById("help-search-clear");

        elements.searchResults =
            document.getElementById("help-search-results");

        elements.searchSuggestions =
            document.getElementById("help-search-suggestions");

        elements.searchEmpty =
            document.getElementById("help-search-empty");

        elements.searchStatus =
            document.getElementById("help-search-status");

        elements.popularSearches =
            Array.from(
                document.querySelectorAll("[data-help-search]")
            );

        elements.topicFilters =
            Array.from(
                document.querySelectorAll("[data-help-filter]")
            );

        elements.topicCards =
            Array.from(
                document.querySelectorAll("[data-help-category]")
            );

        elements.topicCount =
            document.getElementById("help-topic-count");

        elements.topicEmpty =
            document.getElementById("help-topic-empty");

        elements.topicReset =
            document.getElementById("help-topic-reset");

        elements.finderForm =
            document.getElementById("help-finder-form");

        elements.finderStage =
            document.getElementById("help-finder-stage");

        elements.finderTopic =
            document.getElementById("help-finder-topic");

        elements.finderSubmit =
            document.getElementById("help-finder-submit");

        elements.finderResult =
            document.getElementById("help-finder-result");

        elements.finderResultTitle =
            document.getElementById("help-finder-result-title");

        elements.finderResultDescription =
            document.getElementById(
                "help-finder-result-description"
            );

        elements.finderResultLink =
            document.getElementById("help-finder-result-link");

        elements.finderResultLabel =
            document.getElementById("help-finder-result-label");

        elements.faqItems =
            Array.from(
                document.querySelectorAll("#help-faq details")
            );

    }


    /* =====================================================
       06. SEARCH SCORING
       ===================================================== */

    function calculateSearchScore(topic, query) {

        const title = normaliseText(topic.title);

        const description =
            normaliseText(topic.description);

        const keywords =
            normaliseText(topic.keywords);

        const terms = query.split(" ").filter(Boolean);

        let score = 0;

        if (title === query) {

            score += 100;

        }

        if (title.includes(query)) {

            score += 45;

        }

        if (keywords.includes(query)) {

            score += 25;

        }

        if (description.includes(query)) {

            score += 15;

        }

        const searchableText = [
            title,
            description,
            keywords
        ].join(" ");

        const matchedTerms = terms.filter(function (term) {

            return searchableText.includes(term);

        });

        if (matchedTerms.length !== terms.length) {

            return 0;

        }

        terms.forEach(function (term) {

            if (title.includes(term)) {

                score += 12;

            }

            if (keywords.includes(term)) {

                score += 7;

            }

            if (description.includes(term)) {

                score += 3;

            }

        });

        return score;

    }


    function searchHelpTopics(query, limit = 6) {

        const normalisedQuery = normaliseText(query);

        if (normalisedQuery.length < 2) {

            return [];

        }

        return searchTopics

            .map(function (topic) {

                return {
                    topic: topic,
                    score: calculateSearchScore(
                        topic,
                        normalisedQuery
                    )
                };

            })

            .filter(function (result) {

                return result.score > 0;

            })

            .sort(function (first, second) {

                return second.score - first.score;

            })

            .slice(0, limit)

            .map(function (result) {

                return result.topic;

            });

    }


    /* =====================================================
       07. SEARCH SUGGESTION CREATION
       ===================================================== */

    function createSuggestion(topic, index) {

        const link = document.createElement("a");

        link.className = "help-search-suggestion";

        link.href = topic.url;

        link.id = "help-suggestion-" + index;

        link.dataset.suggestionIndex = String(index);

        link.appendChild(createIcon(topic.icon));

        const content = document.createElement("span");

        content.className =
            "help-search-suggestion-content";

        const title = document.createElement("span");

        title.className =
            "help-search-suggestion-title";

        title.textContent = topic.title;

        const description = document.createElement("span");

        description.className =
            "help-search-suggestion-description";

        description.textContent = topic.description;

        content.appendChild(title);

        content.appendChild(description);

        link.appendChild(content);

        link.appendChild(createIcon("arrow-right", true));

        return link;

    }


    /* =====================================================
       08. RENDER SEARCH SUGGESTIONS
       ===================================================== */

    function renderSearchSuggestions() {

        elements.searchSuggestions.replaceChildren();

        state.activeSuggestion = -1;

        if (!state.searchResults.length) {

            elements.searchEmpty.hidden = false;

            elements.searchStatus.textContent =
                "No matching help suggestions.";

            return;

        }

        elements.searchEmpty.hidden = true;

        const fragment = document.createDocumentFragment();

        state.searchResults.forEach(function (topic, index) {

            fragment.appendChild(
                createSuggestion(topic, index)
            );

        });

        elements.searchSuggestions.appendChild(fragment);

        elements.searchStatus.textContent =
            state.searchResults.length +
            " suggested help topics available.";

    }


    /* =====================================================
       09. SEARCH DROPDOWN VISIBILITY
       ===================================================== */

    function openSearchResults() {

        elements.searchResults.hidden = false;

    }


    function closeSearchResults() {

        elements.searchResults.hidden = true;

        state.activeSuggestion = -1;

        elements.searchSuggestions

            .querySelectorAll(".is-active")

            .forEach(function (item) {

                item.classList.remove("is-active");

            });

    }


    function updateSearch() {

        const query = elements.searchInput.value.trim();

        state.searchQuery = query;

        elements.searchClear.hidden =
            elements.searchInput.value.length === 0;

        if (normaliseText(query).length < 2) {

            state.searchResults = [];

            elements.searchSuggestions.replaceChildren();

            elements.searchStatus.textContent = "";

            closeSearchResults();

            return;

        }

        state.searchResults = searchHelpTopics(query);

        renderSearchSuggestions();

        openSearchResults();

    }


    function clearSearch() {

        elements.searchInput.value = "";

        state.searchQuery = "";

        state.searchResults = [];

        state.activeSuggestion = -1;

        elements.searchSuggestions.replaceChildren();

        elements.searchClear.hidden = true;

        elements.searchEmpty.hidden = true;

        elements.searchStatus.textContent = "";

        closeSearchResults();

        elements.searchInput.focus();

    }


    /* =====================================================
       10. KEYBOARD SEARCH NAVIGATION
       ===================================================== */

    function focusSuggestion(index) {

        const suggestions = Array.from(
            elements.searchSuggestions.querySelectorAll(
                ".help-search-suggestion"
            )
        );

        if (!suggestions.length) {

            return;

        }

        if (index < 0) {

            state.activeSuggestion = -1;

            suggestions.forEach(function (suggestion) {

                suggestion.classList.remove("is-active");

            });

            elements.searchInput.focus();

            return;

        }

        if (index >= suggestions.length) {

            index = 0;

        }

        state.activeSuggestion = index;

        suggestions.forEach(function (suggestion, position) {

            suggestion.classList.toggle(
                "is-active",
                position === index
            );

        });

        suggestions[index].focus({
            preventScroll: true
        });

        suggestions[index].scrollIntoView({
            block: "nearest",
            behavior: "auto"
        });

    }


    function handleSearchKeyboard(event) {

        const suggestions = Array.from(
            elements.searchSuggestions.querySelectorAll(
                ".help-search-suggestion"
            )
        );

        const focusedSuggestion =
            event.target.closest(".help-search-suggestion");

        const currentIndex = focusedSuggestion
            ? suggestions.indexOf(focusedSuggestion)
            : -1;

        if (event.key === "Escape") {

            event.preventDefault();

            closeSearchResults();

            elements.searchInput.focus();

            return;

        }

        if (event.key === "ArrowDown") {

            if (elements.searchResults.hidden) {

                updateSearch();

            }

            if (state.searchResults.length) {

                event.preventDefault();

                focusSuggestion(currentIndex + 1);

            }

        }

        if (event.key === "ArrowUp") {

            if (!elements.searchResults.hidden &&
                suggestions.length) {

                event.preventDefault();

                focusSuggestion(
                    currentIndex === -1
                        ? suggestions.length - 1
                        : currentIndex - 1
                );

            }

        }

    }


    /* =====================================================
       11. SEARCH FORM SUBMISSION
       ===================================================== */

    function handleSearchSubmit(event) {

        event.preventDefault();

        const query = elements.searchInput.value.trim();

        if (!query) {

            elements.searchInput.focus();

            return;

        }

        const parameters = new URLSearchParams();

        parameters.set("search", query);

        window.location.href =
            "faq.html?" + parameters.toString();

    }


    /* =====================================================
       12. POPULAR SEARCH BUTTONS
       ===================================================== */

    function initialisePopularSearches() {

        elements.popularSearches.forEach(function (button) {

            button.addEventListener("click", function () {

                const query = button.dataset.helpSearch || "";

                elements.searchInput.value = query;

                elements.searchInput.focus();

                updateSearch();

            });

        });

    }


    /* =====================================================
       13. SEARCH EVENT LISTENERS
       ===================================================== */

    function initialiseSearch() {

        if (!elements.searchForm ||
            !elements.searchInput ||
            !elements.searchClear ||
            !elements.searchResults ||
            !elements.searchSuggestions ||
            !elements.searchEmpty ||
            !elements.searchStatus) {

            return;

        }

        elements.searchInput.addEventListener(
            "input",
            updateSearch
        );

        elements.searchInput.addEventListener(
            "focus",
            function () {

                if (elements.searchInput.value.trim().length >= 2) {

                    updateSearch();

                }

            }
        );

        elements.searchClear.addEventListener(
            "click",
            clearSearch
        );

        elements.searchForm.addEventListener(
            "submit",
            handleSearchSubmit
        );

        elements.searchForm.addEventListener(
            "keydown",
            handleSearchKeyboard
        );

        elements.searchForm.addEventListener(
            "focusout",
            function (event) {

                if (event.relatedTarget &&
                    !elements.searchForm.contains(
                        event.relatedTarget
                    )) {

                    closeSearchResults();

                }

            }
        );

        document.addEventListener(
            "pointerdown",
            function (event) {

                if (!elements.searchForm.contains(event.target)) {

                    closeSearchResults();

                }

            }
        );

        initialisePopularSearches();

        updateSearch();

    }


    /* =====================================================
       14. HELP TOPIC FILTERING
       ===================================================== */

    function filterHelpTopics(category) {

        const validCategories = [
            "all",
            "booking",
            "travel",
            "membership",
            "support"
        ];

        if (!validCategories.includes(category)) {

            category = "all";

        }

        state.activeCategory = category;

        let visibleCount = 0;

        elements.topicCards.forEach(function (card) {

            const matches =
                category === "all" ||
                card.dataset.helpCategory === category;

            card.hidden = !matches;

            if (matches) {

                visibleCount++;

            }

        });

        elements.topicFilters.forEach(function (button) {

            const active =
                button.dataset.helpFilter === category;

            button.classList.toggle("is-active", active);

            button.setAttribute(
                "aria-pressed",
                String(active)
            );

        });

        if (elements.topicCount) {

            elements.topicCount.textContent =
                visibleCount +
                (visibleCount === 1
                    ? " help topic"
                    : " help topics");

        }

        if (elements.topicEmpty) {

            elements.topicEmpty.hidden = visibleCount !== 0;

        }

        return visibleCount;

    }


    function initialiseTopicFilters() {

        elements.topicFilters.forEach(function (button) {

            button.addEventListener("click", function () {

                filterHelpTopics(
                    button.dataset.helpFilter
                );

            });

        });

        if (elements.topicReset) {

            elements.topicReset.addEventListener(
                "click",
                function () {

                    filterHelpTopics("all");

                    const allButton =
                        elements.topicFilters.find(
                            function (button) {

                                return button.dataset.helpFilter
                                    === "all";

                            }
                        );

                    if (allButton) {

                        allButton.focus();

                    }

                }
            );

        }

        filterHelpTopics("all");

    }


    /* =====================================================
       15. GUIDED ASSISTANCE UTILITIES
       ===================================================== */

    function createSelectOption(value, label) {

        const option = document.createElement("option");

        option.value = value;

        option.textContent = label;

        return option;

    }


    function getAssistanceTopics(stage) {

        if (!Object.prototype.hasOwnProperty.call(
            assistanceTopics,
            stage
        )) {

            return [];

        }

        return assistanceTopics[stage];

    }


    function getAssistanceRecommendation(stage, topicId) {

        const topics = getAssistanceTopics(stage);

        return topics.find(function (topic) {

            return topic.id === topicId;

        }) || null;

    }


    /* =====================================================
       16. UPDATE ASSISTANCE TOPIC OPTIONS
       ===================================================== */

    function updateFinderTopics() {

        const stage = elements.finderStage.value;

        const topics = getAssistanceTopics(stage);

        elements.finderTopic.replaceChildren();

        elements.finderResult.hidden = true;

        elements.finderSubmit.disabled = true;

        if (!topics.length) {

            elements.finderTopic.appendChild(
                createSelectOption(
                    "",
                    "Select a journey stage first"
                )
            );

            elements.finderTopic.disabled = true;

            return;

        }

        elements.finderTopic.appendChild(
            createSelectOption(
                "",
                "Select an assistance topic"
            )
        );

        topics.forEach(function (topic) {

            elements.finderTopic.appendChild(
                createSelectOption(
                    topic.id,
                    topic.label
                )
            );

        });

        elements.finderTopic.disabled = false;

        elements.finderTopic.value = "";

    }


    function updateFinderAvailability() {

        const recommendation =
            getAssistanceRecommendation(
                elements.finderStage.value,
                elements.finderTopic.value
            );

        elements.finderSubmit.disabled =
            !recommendation;

        elements.finderResult.hidden = true;

    }


    /* =====================================================
       17. DISPLAY ASSISTANCE RECOMMENDATION
       ===================================================== */

    function displayAssistanceRecommendation(
        recommendation
    ) {

        if (!recommendation) {

            return;

        }

        elements.finderResultTitle.textContent =
            recommendation.title;

        elements.finderResultDescription.textContent =
            recommendation.description;

        elements.finderResultLink.href =
            recommendation.url;

        elements.finderResultLabel.textContent =
            recommendation.action;

        elements.finderResult.hidden = false;

        elements.finderResult.setAttribute(
            "tabindex",
            "-1"
        );

        elements.finderResult.focus({
            preventScroll: true
        });

        elements.finderResult.scrollIntoView({

            behavior: prefersReducedMotion()
                ? "auto"
                : "smooth",

            block: "nearest"

        });

    }


    /* =====================================================
       18. ASSISTANCE FINDER SUBMISSION
       ===================================================== */

    function handleFinderSubmit(event) {

        event.preventDefault();

        if (!elements.finderForm.checkValidity()) {

            elements.finderForm.reportValidity();

            return;

        }

        const stage = elements.finderStage.value;

        const topic = elements.finderTopic.value;

        const recommendation =
            getAssistanceRecommendation(stage, topic);

        if (!recommendation) {

            elements.finderResult.hidden = true;

            return;

        }

        displayAssistanceRecommendation(recommendation);

    }


    /* =====================================================
       19. RESET ASSISTANCE FINDER
       ===================================================== */

    function resetFinder() {

        elements.finderStage.value = "";

        elements.finderTopic.replaceChildren();

        elements.finderTopic.appendChild(
            createSelectOption(
                "",
                "Select a journey stage first"
            )
        );

        elements.finderTopic.disabled = true;

        elements.finderSubmit.disabled = true;

        elements.finderResult.hidden = true;

        elements.finderResultTitle.textContent = "";

        elements.finderResultDescription.textContent = "";

        elements.finderResultLink.href = "help.html";

        elements.finderResultLabel.textContent = "Continue";

    }


    /* =====================================================
       20. ASSISTANCE FINDER INITIALISATION
       ===================================================== */

    function initialiseAssistanceFinder() {

        const requiredElements = [

            elements.finderForm,

            elements.finderStage,

            elements.finderTopic,

            elements.finderSubmit,

            elements.finderResult,

            elements.finderResultTitle,

            elements.finderResultDescription,

            elements.finderResultLink,

            elements.finderResultLabel

        ];

        if (requiredElements.some(function (element) {

            return !element;

        })) {

            return;

        }

        elements.finderStage.addEventListener(
            "change",
            updateFinderTopics
        );

        elements.finderTopic.addEventListener(
            "change",
            updateFinderAvailability
        );

        elements.finderForm.addEventListener(
            "submit",
            handleFinderSubmit
        );

        elements.finderForm.addEventListener(
            "reset",
            function (event) {

                event.preventDefault();

                resetFinder();

                elements.finderStage.focus();

            }
        );

        resetFinder();

    }


    /* =====================================================
       21. FAQ ACCORDION
       ===================================================== */

    function initialiseFAQs() {

        elements.faqItems.forEach(function (item) {

            item.addEventListener("toggle", function () {

                if (!item.open) {

                    return;

                }

                elements.faqItems.forEach(
                    function (otherItem) {

                        if (otherItem !== item &&
                            otherItem.open) {

                            otherItem.open = false;

                        }

                    }
                );

            });

        });

    }


    /* =====================================================
       22. SUPPORT NAVIGATION POSITION
       ===================================================== */

    function centreActiveNavigation() {

        const navigation = document.querySelector(
            ".support-navigation-inner"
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

        if (navigation.scrollWidth <=
            navigation.clientWidth) {

            return;

        }

        const navigationRect =
            navigation.getBoundingClientRect();

        const linkRect =
            activeLink.getBoundingClientRect();

        const targetPosition =
            navigation.scrollLeft +
            linkRect.left -
            navigationRect.left -
            navigation.clientWidth / 2 +
            linkRect.width / 2;

        navigation.scrollTo({

            left: Math.max(0, targetPosition),

            behavior: "auto"

        });

    }


    /* =====================================================
       23. IMAGE ERROR HANDLING
       ===================================================== */

    function initialiseImageFallback() {

        const images = document.querySelectorAll(
            ".help-assistance-image img"
        );

        images.forEach(function (image) {

            function showFallback() {

                image.hidden = true;

                const parent = image.parentElement;

                if (!parent) {

                    return;

                }

                parent.style.background =
                    "linear-gradient(135deg, #102D65, #2459A6)";

                const caption = parent.querySelector(
                    ".help-image-caption"
                );

                if (caption) {

                    caption.textContent =
                        "Illustrative image unavailable";

                }

            }

            image.addEventListener(
                "error",
                showFallback
            );

            if (image.complete &&
                image.naturalWidth === 0) {

                showFallback();

            }

        });

    }


    /* =====================================================
       24. URL PARAMETERS
       ===================================================== */

    function restoreURLParameters() {

        const parameters = new URLSearchParams(
            window.location.search
        );

        const category = parameters.get("category");

        const search = parameters.get("search");

        if (category) {

            filterHelpTopics(category);

        }

        if (search && elements.searchInput) {

            elements.searchInput.value =
                search.slice(0, 150);

            updateSearch();

            closeSearchResults();

        }

    }


    /* =====================================================
       25. PRINT SUPPORT
       ===================================================== */

    let printState = null;

    let printing = false;


    function initialisePrintSupport() {

        window.addEventListener("beforeprint", function () {

            if (printing) {

                return;

            }

            printing = true;

            printState = {

                category: state.activeCategory,

                faqStates: elements.faqItems.map(
                    function (item) {

                        return item.open;

                    }
                )

            };

            filterHelpTopics("all");

            closeSearchResults();

        });


        window.addEventListener("afterprint", function () {

            if (!printState) {

                printing = false;

                return;

            }

            filterHelpTopics(printState.category);

            elements.faqItems.forEach(
                function (item, index) {

                    item.open =
                        printState.faqStates[index];

                }
            );

            printState = null;

            printing = false;

        });

    }


    /* =====================================================
       26. PUBLIC HELP CENTRE API
       ===================================================== */

    window.VeloraHelp = Object.freeze({

        searchTopics: function (query) {

            return searchHelpTopics(query, 30).map(
                function (topic) {

                    return { ...topic };

                }
            );

        },

        getSearchTopicCount: function () {

            return searchTopics.length;

        },

        getAssistanceStages: function () {

            return Object.keys(assistanceTopics);

        },

        getAssistanceTopics: function (stage) {

            return getAssistanceTopics(stage).map(
                function (topic) {

                    return { ...topic };

                }
            );

        },

        getRecommendation: function (stage, topicId) {

            const recommendation =
                getAssistanceRecommendation(
                    stage,
                    topicId
                );

            return recommendation
                ? { ...recommendation }
                : null;

        },

        filterTopics: function (category) {

            if (!state.initialised) {

                return 0;

            }

            return filterHelpTopics(category);

        },

        getCurrentState: function () {

            return {

                initialised: state.initialised,

                activeCategory: state.activeCategory,

                searchQuery: state.searchQuery,

                suggestionCount:
                    state.searchResults.length,

                simulation: true

            };

        }

    });


    /* =====================================================
       27. PAGE INITIALISATION
       ===================================================== */

    function initialise() {

        if (state.initialised) {

            return;

        }

        if (document.body.dataset.support !== "help") {

            return;

        }

        cacheElements();

        initialiseSearch();

        initialiseTopicFilters();

        initialiseAssistanceFinder();

        initialiseFAQs();

        initialiseImageFallback();

        initialisePrintSupport();

        restoreURLParameters();

        centreActiveNavigation();

        state.initialised = true;

        document.dispatchEvent(
            new CustomEvent("velora:help-ready", {

                detail: {

                    searchTopics: searchTopics.length,

                    helpCategories:
                        elements.topicCards.length,

                    assistanceStages:
                        Object.keys(assistanceTopics).length,

                    simulation: true

                }

            })
        );

    }


    /* =====================================================
       28. START CONTROLLER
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


/* =========================================================
   END OF HELP CENTRE CONTROLLER
   ========================================================= */
