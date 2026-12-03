
/* =========================================================
   VELORA AIRWAYS
   FREQUENTLY ASKED QUESTIONS CONTROLLER
   ========================================================= */

(function () {

    "use strict";


    /* =====================================================
       01. PAGE CONFIGURATION
       ===================================================== */

    const CONFIG = Object.freeze({

        database: "data/faq.json",

        maximumSearchLength: 150,

        defaultCategory: "all",

        searchDelay: 150,

        categories: [
            "booking",
            "fares",
            "baggage",
            "check-in",
            "travel",
            "experience",
            "membership",
            "general"
        ],

        icons: [
            "ticket",
            "wallet",
            "luggage",
            "qr-code",
            "globe",
            "armchair",
            "award",
            "info",
            "circle-help",
            "chevron-down",
            "arrow-right"
        ]

    });


    /* =====================================================
       02. APPLICATION STATE
       ===================================================== */

    const state = {

        categories: [],

        questions: [],

        filteredQuestions: [],

        category: CONFIG.defaultCategory,

        search: "",

        loading: false,

        loaded: false,

        searchTimer: null,

        printState: null

    };

    const elements = {};


    /* =====================================================
       03. DOM ELEMENTS
       ===================================================== */

    function cacheElements() {

        elements.searchForm =
            document.getElementById("faq-search-form");

        elements.searchInput =
            document.getElementById("faq-search");

        elements.searchClear =
            document.getElementById("faq-search-clear");

        elements.categoryList =
            document.getElementById("faq-category-list");

        elements.categoryButtons =
            Array.from(
                document.querySelectorAll("[data-faq-category]")
            );

        elements.categoryCounts =
            Array.from(
                document.querySelectorAll("[data-faq-count]")
            );

        elements.popularSearches =
            Array.from(
                document.querySelectorAll("[data-faq-search]")
            );

        elements.activeCategory =
            document.getElementById("faq-active-category");

        elements.categoryDescription =
            document.getElementById("faq-category-description");

        elements.activeSearch =
            document.getElementById("faq-active-search");

        elements.activeQuery =
            document.getElementById("faq-active-query");

        elements.removeSearch =
            document.getElementById("faq-remove-search");

        elements.resultCount =
            document.getElementById("faq-result-count");

        elements.expandAll =
            document.getElementById("faq-expand-all");

        elements.collapseAll =
            document.getElementById("faq-collapse-all");

        elements.loading =
            document.getElementById("faq-loading");

        elements.error =
            document.getElementById("faq-error");

        elements.retry =
            document.getElementById("faq-retry");

        elements.empty =
            document.getElementById("faq-empty");

        elements.reset =
            document.getElementById("faq-reset");

        elements.questionList =
            document.getElementById("faq-question-list");

        elements.directoryFooter =
            document.getElementById("faq-directory-footer");

        elements.resultsArea =
            document.getElementById("faq-results-area");

        elements.directory =
            document.getElementById("faq-directory");

    }


    /* =====================================================
       04. GENERAL UTILITIES
       ===================================================== */

    function normaliseText(value) {

        return String(value || "")
            .normalize("NFKD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, " ")
            .replace(/\s+/g, " ")
            .trim();

    }


    function cleanSearch(value) {

        return String(value || "")
            .slice(0, CONFIG.maximumSearchLength)
            .trim();

    }


    function escapeRegExp(value) {

        return String(value)
            .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    }


    function createElement(tag, className, text) {

        const element = document.createElement(tag);

        if (className) {

            element.className = className;

        }

        if (text !== undefined) {

            element.textContent = text;

        }

        return element;

    }


    function createIcon(name, className = "icon") {

        const safeName = CONFIG.icons.includes(name)
            ? name
            : "circle-help";

        const namespace = "http://www.w3.org/2000/svg";

        const svg = document.createElementNS(
            namespace,
            "svg"
        );

        const use = document.createElementNS(
            namespace,
            "use"
        );

        svg.setAttribute("class", className);

        svg.setAttribute("aria-hidden", "true");

        svg.setAttribute("focusable", "false");

        use.setAttribute(
            "href",
            "assets/icons/icons.svg#" + safeName
        );

        svg.appendChild(use);

        return svg;

    }


    function setHidden(element, hidden) {

        if (element) {

            element.hidden = Boolean(hidden);

        }

    }


    function isValidCategory(category) {

        return category === "all" ||
            CONFIG.categories.includes(category);

    }


    function isSafeInternalLink(url) {

        if (typeof url !== "string") {

            return false;

        }

        return /^[a-z0-9-]+\.html(?:#[a-z0-9-]+)?$/i
            .test(url);

    }


    function scrollToResults() {

        if (!elements.resultsArea) {

            return;

        }

        const reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

        elements.resultsArea.scrollIntoView({

            behavior: reducedMotion ? "auto" : "smooth",

            block: "start"

        });

    }


    /* =====================================================
       05. URL PARAMETERS
       ===================================================== */

    function readURLState() {

        const parameters = new URLSearchParams(
            window.location.search
        );

        const requestedCategory =
            parameters.get("category") || "all";

        state.category = isValidCategory(requestedCategory)
            ? requestedCategory
            : "all";

        state.search = cleanSearch(

            parameters.get("search") ||
            parameters.get("q") ||
            ""

        );

        if (elements.searchInput) {

            elements.searchInput.value = state.search;

        }

    }


    function updateURL() {

        try {

            const url = new URL(window.location.href);

            if (state.category === "all") {

                url.searchParams.delete("category");

            } else {

                url.searchParams.set(
                    "category",
                    state.category
                );

            }

            if (state.search) {

                url.searchParams.set(
                    "search",
                    state.search
                );

            } else {

                url.searchParams.delete("search");

            }

            url.searchParams.delete("q");

            url.hash = "";

            window.history.replaceState(

                window.history.state,

                "",

                url.toString()

            );

        } catch (error) {

            console.warn(
                "Unable to update FAQ URL.",
                error
            );

        }

    }


    /* =====================================================
       06. DATABASE VALIDATION
       ===================================================== */

    function validateDatabase(database) {

        if (

            !database ||

            database.simulation !== true ||

            !Array.isArray(database.categories) ||

            database.categories.length === 0

        ) {

            throw new Error("Invalid FAQ database.");

        }

        const categoryIds = new Set();

        const questionIds = new Set();

        const categories = [];

        database.categories.forEach(function (category) {

            if (

                !category ||

                !CONFIG.categories.includes(category.id) ||

                categoryIds.has(category.id) ||

                typeof category.name !== "string" ||

                !Array.isArray(category.questions)

            ) {

                throw new Error(
                    "Invalid FAQ category."
                );

            }

            categoryIds.add(category.id);

            const validQuestions = [];

            category.questions.forEach(function (question) {

                if (

                    !question ||

                    typeof question.id !== "string" ||

                    !/^[a-z0-9-]+$/.test(question.id) ||

                    questionIds.has(question.id) ||

                    typeof question.question !== "string" ||

                    !question.question.trim() ||

                    !Array.isArray(question.answer) ||

                    question.answer.length === 0 ||

                    !question.answer.every(function (paragraph) {

                        return typeof paragraph === "string" &&
                            paragraph.trim().length > 0;

                    })

                ) {

                    throw new Error(
                        "Invalid FAQ question."
                    );

                }

                questionIds.add(question.id);

                const keywords = Array.isArray(question.keywords)

                    ? question.keywords.filter(function (keyword) {

                        return typeof keyword === "string";

                    })

                    : [];

                const links = Array.isArray(question.links)

                    ? question.links.filter(function (link) {

                        return link &&

                            typeof link.label === "string" &&

                            isSafeInternalLink(link.url);

                    })

                    : [];

                validQuestions.push({

                    id: question.id,

                    category: category.id,

                    question: question.question,

                    answer: question.answer.slice(),

                    keywords: keywords,

                    links: links,

                    searchText: normaliseText(

                        [

                            question.question,

                            category.name,

                            ...question.answer,

                            ...keywords,

                            ...links.map(function (link) {

                                return link.label;

                            })

                        ].join(" ")

                    )

                });

            });

            categories.push({

                id: category.id,

                name: category.name,

                icon: CONFIG.icons.includes(category.icon)

                    ? category.icon

                    : "circle-help",

                description:

                    typeof category.description === "string"

                        ? category.description

                        : "",

                questions: validQuestions

            });

        });

        if (

            !CONFIG.categories.every(function (id) {

                return categoryIds.has(id);

            })

        ) {

            throw new Error(
                "One or more FAQ categories are missing."
            );

        }

        if (questionIds.size === 0) {

            throw new Error(
                "The FAQ database contains no questions."
            );

        }

        return categories;

    }


    /* =====================================================
       07. DATABASE LOADING
       ===================================================== */

    async function loadDatabase() {

        if (state.loading) {

            return;

        }

        state.loading = true;

        state.loaded = false;

        setHidden(elements.loading, false);

        setHidden(elements.error, true);

        setHidden(elements.empty, true);

        setHidden(elements.directoryFooter, true);

        elements.questionList.replaceChildren();

        elements.questionList.setAttribute(
            "aria-busy",
            "true"
        );

        elements.resultCount.textContent =
            "Loading questions...";

        elements.expandAll.disabled = true;

        elements.collapseAll.disabled = true;

        try {

            const response = await fetch(CONFIG.database);

            if (!response.ok) {

                throw new Error(

                    "Unable to load FAQ database: " +

                    response.status

                );

            }

            const database = await response.json();

            state.categories = validateDatabase(database);

            state.questions = state.categories.flatMap(

                function (category) {

                    return category.questions;

                }

            );

            state.loaded = true;

            state.loading = false;

            setHidden(elements.loading, true);

            elements.questionList.setAttribute(
                "aria-busy",
                "false"
            );

            applyFilters(false);

            openQuestionFromHash();

            document.dispatchEvent(

                new CustomEvent("velora:faq-ready", {

                    detail: {

                        categories: state.categories.length,

                        questions: state.questions.length

                    }

                })

            );

        } catch (error) {

            console.error(
                "Velora FAQ database error:",
                error
            );

            state.loading = false;

            state.loaded = false;

            state.categories = [];

            state.questions = [];

            state.filteredQuestions = [];

            setHidden(elements.loading, true);

            setHidden(elements.error, false);

            elements.questionList.setAttribute(
                "aria-busy",
                "false"
            );

            elements.resultCount.textContent =
                "Questions are currently unavailable.";

            updateCategoryCounts();

        }

    }


    /* =====================================================
       08. SEARCH TOKEN PROCESSING
       ===================================================== */

    function getSearchTokens(query) {

        const normalised = normaliseText(query);

        if (!normalised) {

            return [];

        }

        const stopWords = new Set([

            "a",
            "an",
            "the",
            "is",
            "are",
            "can",
            "i",
            "my",
            "me",
            "do",
            "does",
            "how",
            "what",
            "where",
            "when",
            "to",
            "for",
            "of",
            "on",
            "in",
            "with",
            "and"

        ]);

        const words = normalised.split(" ");

        const meaningfulWords = words.filter(

            function (word) {

                return word && !stopWords.has(word);

            }

        );

        return Array.from(

            new Set(

                meaningfulWords.length > 0

                    ? meaningfulWords

                    : words

            )

        );

    }


    /* =====================================================
       09. SEARCH MATCHING
       ===================================================== */

    function matchesToken(searchText, token) {

        if (searchText.includes(token)) {

            return true;

        }

        const alternatives = {

            "refunds": ["refund"],

            "bookings": ["booking", "reservation"],

            "reservations": ["reservation", "booking"],

            "luggage": ["baggage"],

            "bags": ["bag", "baggage"],

            "checkin": ["check in"],

            "wifi": ["wi fi", "connectivity"],

            "tickets": ["ticket"],

            "flights": ["flight"],

            "children": ["child", "minor"],

            "infants": ["infant", "baby"],

            "cancelled": ["cancel", "cancellation"],

            "canceled": ["cancel", "cancellation"],

            "cancellation": ["cancel"],

            "passwords": ["password"],

            "miles": ["points"],

            "fees": ["fee", "charge"],

            "payments": ["payment"]

        };

        if (alternatives[token]) {

            return alternatives[token].some(

                function (alternative) {

                    return searchText.includes(alternative);

                }

            );

        }

        if (token.length > 3 && token.endsWith("s")) {

            return searchText.includes(

                token.slice(0, -1)

            );

        }

        return false;

    }


    function matchesSearch(question, query) {

        const tokens = getSearchTokens(query);

        if (tokens.length === 0) {

            return true;

        }

        return tokens.every(function (token) {

            return matchesToken(
                question.searchText,
                token
            );

        });

    }


    /* =====================================================
       10. SEARCH HIGHLIGHTING
       ===================================================== */

    function appendHighlightedText(parent, text) {

        const tokens = getSearchTokens(state.search)

            .filter(function (token) {

                return token.length >= 2;

            })

            .sort(function (first, second) {

                return second.length - first.length;

            });

        if (tokens.length === 0) {

            parent.appendChild(

                document.createTextNode(text)

            );

            return;

        }

        const expression = new RegExp(

            "(" +

            tokens.map(escapeRegExp).join("|") +

            ")",

            "gi"

        );

        let lastIndex = 0;

        let match;

        while ((match = expression.exec(text)) !== null) {

            if (match.index > lastIndex) {

                parent.appendChild(

                    document.createTextNode(

                        text.slice(lastIndex, match.index)

                    )

                );

            }

            const highlight = createElement(

                "mark",

                "",

                match[0]

            );

            parent.appendChild(highlight);

            lastIndex = expression.lastIndex;

        }

        if (lastIndex < text.length) {

            parent.appendChild(

                document.createTextNode(

                    text.slice(lastIndex)

                )

            );

        }

    }


    /* =====================================================
       11. CATEGORY COUNTS
       ===================================================== */

    function updateCategoryCounts() {

        const matchingQuestions = state.questions.filter(

            function (question) {

                return matchesSearch(
                    question,
                    state.search
                );

            }

        );

        const counts = {

            all: matchingQuestions.length

        };

        CONFIG.categories.forEach(function (category) {

            counts[category] = 0;

        });

        matchingQuestions.forEach(function (question) {

            counts[question.category] += 1;

        });

        elements.categoryCounts.forEach(function (element) {

            const category = element.dataset.faqCount;

            element.textContent = String(

                counts[category] || 0

            );

        });

    }


    /* =====================================================
       12. ACTIVE CATEGORY INTERFACE
       ===================================================== */

    function updateCategoryInterface() {

        elements.categoryButtons.forEach(function (button) {

            const active =

                button.dataset.faqCategory === state.category;

            button.classList.toggle(

                "is-active",

                active

            );

            button.setAttribute(

                "aria-pressed",

                String(active)

            );

        });

        if (state.category === "all") {

            elements.activeCategory.textContent =
                "All questions";

            elements.categoryDescription.textContent =
                "Explore frequently asked questions across all support categories.";

            return;

        }

        const category = state.categories.find(

            function (item) {

                return item.id === state.category;

            }

        );

        if (category) {

            elements.activeCategory.textContent =
                category.name;

            elements.categoryDescription.textContent =
                category.description;

        }

    }


    /* =====================================================
       13. ACTIVE SEARCH INTERFACE
       ===================================================== */

    function updateSearchInterface() {

        const hasSearch = state.search.length > 0;

        setHidden(

            elements.searchClear,

            elements.searchInput.value.length === 0

        );

        setHidden(

            elements.activeSearch,

            !hasSearch

        );

        elements.activeQuery.textContent = state.search;

    }


    /* =====================================================
       14. CREATE INDIVIDUAL QUESTION
       ===================================================== */

    function createQuestion(question, open = false) {

        const details = createElement(

            "details",

            "faq-question"

        );

        details.id = question.id;

        details.dataset.questionId = question.id;

        details.open = open;


        /* Question heading */

        const summary = createElement("summary");

        const title = createElement(

            "span",

            "faq-question-title"

        );

        appendHighlightedText(

            title,

            question.question

        );

        summary.appendChild(title);

        summary.appendChild(

            createIcon(

                "chevron-down",

                "icon faq-question-chevron"

            )

        );

        details.appendChild(summary);


        /* Question answer */

        const answer = createElement(

            "div",

            "faq-question-answer"

        );

        question.answer.forEach(function (paragraph) {

            const text = createElement("p");

            appendHighlightedText(

                text,

                paragraph

            );

            answer.appendChild(text);

        });


        /* Related information links */

        if (question.links.length > 0) {

            const links = createElement(

                "div",

                "faq-answer-links"

            );

            question.links.forEach(function (link) {

                const anchor = createElement(

                    "a",

                    "faq-answer-link",

                    link.label

                );

                anchor.href = link.url;

                anchor.appendChild(

                    createIcon(

                        "arrow-right",

                        "icon icon-sm"

                    )

                );

                links.appendChild(anchor);

            });

            answer.appendChild(links);

        }

        details.appendChild(answer);

        details.addEventListener(

            "toggle",

            updateAccordionControls

        );

        return details;

    }


    /* =====================================================
       15. CREATE QUESTION GROUP
       ===================================================== */

    function createQuestionGroup(

        category,

        questions,

        openQuestions

    ) {

        const group = createElement(

            "section",

            "faq-question-group"

        );

        group.setAttribute(

            "aria-labelledby",

            "faq-group-" + category.id

        );


        /* Category heading */

        const heading = createElement(

            "div",

            "faq-group-heading"

        );

        heading.appendChild(

            createIcon(category.icon)

        );

        const title = createElement(

            "h3",

            "",

            category.name

        );

        title.id = "faq-group-" + category.id;

        heading.appendChild(title);

        const count = createElement(

            "span",

            "faq-group-count",

            questions.length +

                (questions.length === 1

                    ? " question"

                    : " questions")

        );

        heading.appendChild(count);

        group.appendChild(heading);


        /* Category questions */

        const questionContainer = createElement(

            "div",

            "faq-group-questions"

        );

        questions.forEach(function (question) {

            questionContainer.appendChild(

                createQuestion(

                    question,

                    openQuestions.has(question.id)

                )

            );

        });

        group.appendChild(questionContainer);

        return group;

    }


    /* =====================================================
       16. RENDER QUESTION DIRECTORY
       ===================================================== */

    function renderQuestions() {

        const openQuestions = new Set(

            Array.from(

                elements.questionList.querySelectorAll(

                    ".faq-question[open]"

                )

            ).map(function (question) {

                return question.dataset.questionId;

            })

        );

        const fragment = document.createDocumentFragment();

        state.categories.forEach(function (category) {

            const questions = state.filteredQuestions.filter(

                function (question) {

                    return question.category === category.id;

                }

            );

            if (questions.length === 0) {

                return;

            }

            fragment.appendChild(

                createQuestionGroup(

                    category,

                    questions,

                    openQuestions

                )

            );

        });

        elements.questionList.replaceChildren(fragment);

        const hasResults =

            state.filteredQuestions.length > 0;

        setHidden(

            elements.questionList,

            !hasResults

        );

        setHidden(

            elements.empty,

            hasResults

        );

        setHidden(

            elements.directoryFooter,

            !hasResults

        );

        updateAccordionControls();

    }


    /* =====================================================
       17. RESULT COUNTER
       ===================================================== */

    function updateResultCount() {

        const count = state.filteredQuestions.length;

        const total = state.questions.length;

        if (count === 0) {

            elements.resultCount.textContent =
                "No matching questions found.";

            return;

        }

        if (state.category === "all" && !state.search) {

            elements.resultCount.textContent =

                "Showing all " + total + " questions";

            return;

        }

        elements.resultCount.textContent =

            "Showing " +

            count +

            (count === 1 ? " question" : " questions") +

            " of " +

            total;

    }


    /* =====================================================
       18. APPLY FILTERS
       ===================================================== */

    function applyFilters(shouldUpdateURL = true) {

        updateSearchInterface();

        if (!state.loaded) {

            if (shouldUpdateURL) {

                updateURL();

            }

            return;

        }

        state.filteredQuestions = state.questions.filter(

            function (question) {

                const matchesCategory =

                    state.category === "all" ||

                    question.category === state.category;

                return matchesCategory &&

                    matchesSearch(

                        question,

                        state.search

                    );

            }

        );

        updateCategoryCounts();

        updateCategoryInterface();

        updateResultCount();

        renderQuestions();

        if (shouldUpdateURL) {

            updateURL();

        }

    }


    /* =====================================================
       19. SEARCH CONTROLS
       ===================================================== */

    function cancelSearchTimer() {

        if (state.searchTimer !== null) {

            window.clearTimeout(state.searchTimer);

            state.searchTimer = null;

        }

    }


    function setSearch(query, options = {}) {

        cancelSearchTimer();

        state.search = cleanSearch(query);

        elements.searchInput.value = state.search;

        if (options.resetCategory) {

            state.category = "all";

        }

        applyFilters(

            options.updateURL !== false

        );

        if (options.scroll) {

            scrollToResults();

        }

    }


    function clearSearch(restoreFocus = false) {

        setSearch("");

        if (restoreFocus) {

            elements.searchInput.focus();

        }

    }


    function handleSearchInput() {

        cancelSearchTimer();

        setHidden(

            elements.searchClear,

            elements.searchInput.value.length === 0

        );

        state.searchTimer = window.setTimeout(

            function () {

                state.searchTimer = null;

                state.search = cleanSearch(

                    elements.searchInput.value

                );

                applyFilters();

            },

            CONFIG.searchDelay

        );

    }


    function handleSearchSubmit(event) {

        event.preventDefault();

        setSearch(

            elements.searchInput.value,

            {

                resetCategory: true,

                scroll: true

            }

        );

    }


    /* =====================================================
       20. CATEGORY FILTERING
       ===================================================== */

    function setCategory(category, scroll = false) {

        if (!isValidCategory(category)) {

            return false;

        }

        cancelSearchTimer();

        state.search = cleanSearch(

            elements.searchInput.value

        );

        state.category = category;

        applyFilters();

        if (scroll) {

            scrollToResults();

        }

        return true;

    }


    /* =====================================================
       21. RESET FILTERS
       ===================================================== */

    function resetFilters(scroll = false) {

        cancelSearchTimer();

        state.category = "all";

        state.search = "";

        elements.searchInput.value = "";

        applyFilters();

        if (scroll) {

            scrollToResults();

        }

    }


    /* =====================================================
       22. ACCORDION CONTROLS
       ===================================================== */

    function getVisibleQuestions() {

        return Array.from(

            elements.questionList.querySelectorAll(

                ".faq-question"

            )

        );

    }


    function updateAccordionControls() {

        const questions = getVisibleQuestions();

        elements.expandAll.disabled =

            questions.length === 0 ||

            questions.every(function (question) {

                return question.open;

            });

        elements.collapseAll.disabled =

            questions.length === 0 ||

            questions.every(function (question) {

                return !question.open;

            });

    }


    function expandAllQuestions() {

        getVisibleQuestions().forEach(function (question) {

            question.open = true;

        });

        updateAccordionControls();

    }


    function collapseAllQuestions() {

        getVisibleQuestions().forEach(function (question) {

            question.open = false;

        });

        updateAccordionControls();

    }


    /* =====================================================
       23. DIRECT QUESTION LINKS
       ===================================================== */

    function openQuestion(questionId, scroll = true) {

        if (!state.loaded) {

            return false;

        }

        const question = state.questions.find(

            function (item) {

                return item.id === questionId;

            }

        );

        if (!question) {

            return false;

        }

        let target = document.getElementById(questionId);

        if (!target) {

            cancelSearchTimer();

            state.category = question.category;

            state.search = "";

            elements.searchInput.value = "";

            applyFilters(false);

            target = document.getElementById(questionId);

        }

        if (!target) {

            return false;

        }

        target.open = true;

        updateAccordionControls();

        if (scroll) {

            const reducedMotion = window.matchMedia(

                "(prefers-reduced-motion: reduce)"

            ).matches;

            target.scrollIntoView({

                behavior: reducedMotion ? "auto" : "smooth",

                block: "start"

            });

        }

        return true;

    }


    function openQuestionFromHash() {

        if (!window.location.hash) {

            return;

        }

        try {

            const questionId = decodeURIComponent(

                window.location.hash.slice(1)

            );

            if (!/^[a-z0-9-]+$/.test(questionId)) {

                return;

            }

            openQuestion(questionId);

        } catch (error) {

            console.warn(

                "Invalid FAQ question link.",

                error

            );

        }

    }


    /* =====================================================
       24. PRINT SUPPORT
       ===================================================== */

    function preparePrint() {

        if (state.printState !== null) {

            return;

        }

        state.printState = getVisibleQuestions().map(

            function (question) {

                return {

                    id: question.dataset.questionId,

                    open: question.open

                };

            }

        );

        expandAllQuestions();

    }


    function restoreAfterPrint() {

        if (state.printState === null) {

            return;

        }

        const previousState = new Map(

            state.printState.map(function (question) {

                return [

                    question.id,

                    question.open

                ];

            })

        );

        getVisibleQuestions().forEach(function (question) {

            question.open =

                previousState.get(

                    question.dataset.questionId

                ) === true;

        });

        state.printState = null;

        updateAccordionControls();

    }


    /* =====================================================
       25. MOBILE NAVIGATION
       ===================================================== */

    function centreActiveNavigation() {

        const navigation = document.querySelector(

            ".support-navigation-inner"

        );

        const active = document.querySelector(

            ".support-navigation-link.is-active"

        );

        if (!navigation || !active) {

            return;

        }

        if (

            navigation.scrollWidth <= navigation.clientWidth

        ) {

            return;

        }

        const navigationRect =

            navigation.getBoundingClientRect();

        const activeRect =

            active.getBoundingClientRect();

        navigation.scrollLeft +=

            activeRect.left -

            navigationRect.left -

            (

                navigation.clientWidth -

                activeRect.width

            ) / 2;

    }


    /* =====================================================
       26. EVENT LISTENERS
       ===================================================== */

    function bindEvents() {

        elements.searchForm.addEventListener(

            "submit",

            handleSearchSubmit

        );

        elements.searchInput.addEventListener(

            "input",

            handleSearchInput

        );

        elements.searchInput.addEventListener(

            "keydown",

            function (event) {

                if (

                    event.key === "Escape" &&

                    elements.searchInput.value

                ) {

                    event.preventDefault();

                    clearSearch(true);

                }

            }

        );

        elements.searchClear.addEventListener(

            "click",

            function () {

                clearSearch(true);

            }

        );

        elements.removeSearch.addEventListener(

            "click",

            function () {

                clearSearch(true);

            }

        );

        elements.categoryButtons.forEach(function (button) {

            button.addEventListener(

                "click",

                function () {

                    setCategory(

                        button.dataset.faqCategory,

                        window.innerWidth <= 767

                    );

                }

            );

        });

        elements.popularSearches.forEach(function (button) {

            button.addEventListener(

                "click",

                function () {

                    setSearch(

                        button.dataset.faqSearch,

                        {

                            resetCategory: true,

                            scroll: true

                        }

                    );

                }

            );

        });

        elements.expandAll.addEventListener(

            "click",

            expandAllQuestions

        );

        elements.collapseAll.addEventListener(

            "click",

            collapseAllQuestions

        );

        elements.reset.addEventListener(

            "click",

            function () {

                resetFilters(true);

            }

        );

        elements.retry.addEventListener(

            "click",

            loadDatabase

        );

        window.addEventListener(

            "popstate",

            function () {

                cancelSearchTimer();

                readURLState();

                applyFilters(false);

                openQuestionFromHash();

            }

        );

        window.addEventListener(

            "hashchange",

            openQuestionFromHash

        );

        window.addEventListener(

            "beforeprint",

            preparePrint

        );

        window.addEventListener(

            "afterprint",

            restoreAfterPrint

        );

        window.addEventListener(

            "pageshow",

            function (event) {

                if (event.persisted) {

                    readURLState();

                    applyFilters(false);

                }

            }

        );

    }


    /* =====================================================
       27. PUBLIC FAQ API
       ===================================================== */

    function cloneData(data) {

        return JSON.parse(

            JSON.stringify(data)

        );

    }


    window.VeloraFAQ = Object.freeze({

        isDataLoaded: function () {

            return state.loaded;

        },

        getCategories: function () {

            return cloneData(state.categories);

        },

        getQuestions: function () {

            return cloneData(state.questions);

        },

        getFilteredQuestions: function () {

            return cloneData(state.filteredQuestions);

        },

        getQuestion: function (id) {

            const question = state.questions.find(

                function (item) {

                    return item.id === id;

                }

            );

            return question

                ? cloneData(question)

                : null;

        },

        getStatistics: function () {

            return {

                categories: state.categories.length,

                totalQuestions: state.questions.length,

                filteredQuestions:

                    state.filteredQuestions.length,

                simulation: true

            };

        },

        getFilters: function () {

            return {

                category: state.category,

                search: state.search

            };

        },

        search: function (query) {

            if (!state.loaded) {

                return [];

            }

            setSearch(query, {

                resetCategory: true

            });

            return cloneData(

                state.filteredQuestions

            );

        },

        filterByCategory: function (category) {

            if (!state.loaded) {

                return false;

            }

            return setCategory(category);

        },

        resetFilters: function () {

            if (state.loaded) {

                resetFilters();

            }

        },

        openQuestion: openQuestion,

        expandAll: function () {

            if (state.loaded) {

                expandAllQuestions();

            }

        },

        collapseAll: function () {

            if (state.loaded) {

                collapseAllQuestions();

            }

        }

    });


    /* =====================================================
       28. INITIALISATION
       ===================================================== */

    function initialise() {

        if (

            !document.body ||

            document.body.dataset.support !== "faq"

        ) {

            return;

        }

        cacheElements();

        const requiredElements = [

            "searchForm",

            "searchInput",

            "searchClear",

            "activeCategory",

            "categoryDescription",

            "activeSearch",

            "activeQuery",

            "removeSearch",

            "resultCount",

            "expandAll",

            "collapseAll",

            "loading",

            "error",

            "retry",

            "empty",

            "reset",

            "questionList",

            "directoryFooter",

            "resultsArea"

        ];

        const missingElements = requiredElements.filter(

            function (name) {

                return !elements[name];

            }

        );

        if (missingElements.length > 0) {

            console.error(

                "Velora FAQ: required elements are missing.",

                missingElements

            );

            return;

        }

        readURLState();

        bindEvents();

        updateSearchInterface();

        centreActiveNavigation();

        loadDatabase();

    }


    /* =====================================================
       29. START APPLICATION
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


/* =========================================================
   END OF FAQ CONTROLLER
   ========================================================= */
