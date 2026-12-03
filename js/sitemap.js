
/* =========================================================
   VELORA AIRWAYS
   INTERACTIVE SITEMAP
   ========================================================= */

(function () {

    "use strict";


    /* =====================================================
       01. CONFIGURATION
       ===================================================== */

    const CONFIG = Object.freeze({

        maximumSearchLength: 150,

        defaultCategory: "all",

        categories: [

            "booking",
            "explore",
            "experience",
            "travel",
            "horizon",
            "corporate",
            "support",
            "legal"

        ]

    });


    /* =====================================================
       02. APPLICATION STATE
       ===================================================== */

    const state = {

        initialised: false,

        query: "",

        category: CONFIG.defaultCategory,

        categories: [],

        pages: [],

        filteredPages: [],

        printSnapshot: null

    };


    const elements = {};


    /* =====================================================
       03. SEARCH SYNONYMS
       ===================================================== */

    const SEARCH_SYNONYMS = [

        ["baggage", "luggage", "suitcase", "bags"],

        ["booking", "reservation", "reservations", "bookings"],

        ["checkin", "check-in", "check in"],

        ["wifi", "wi-fi", "internet", "connectivity"],

        ["aircraft", "airplane", "airplanes", "aeroplane"],

        ["food", "meal", "meals", "dining", "menu"],

        ["membership", "loyalty", "frequent flyer"],

        ["login", "log in", "signin", "sign in", "sign-in"],

        ["register", "signup", "sign up", "join"],

        ["jobs", "careers", "employment", "vacancies"],

        ["faq", "questions", "answers"],

        ["children", "child", "kids", "family"],

        ["pets", "animals", "dogs", "cats"],

        ["refund", "refunds", "cancellation", "cancel"],

        ["offers", "deals", "promotions", "discounts"],

        ["wheelchair", "accessibility", "mobility"],

        ["privacy", "data protection", "personal information"],

        ["help", "support", "assistance"]

    ];


    /* =====================================================
       04. UTILITY FUNCTIONS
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


    function cleanQuery(value) {

        return String(value || "")

            .slice(0, CONFIG.maximumSearchLength)

            .replace(/\s+/g, " ")

            .trim();

    }


    function isValidCategory(category) {

        return category === "all" ||

            CONFIG.categories.includes(category);

    }


    function getSearchTokens(query) {

        const normalised = normaliseText(query);

        if (!normalised) {

            return [];

        }

        return [...new Set(normalised.split(" "))];

    }


    function escapeRegExp(value) {

        return String(value).replace(

            /[.*+?^${}()|[\]\\]/g,

            "\\$&"

        );

    }


    function getPageCountLabel(count) {

        return count === 1

            ? "1 page"

            : `${count} pages`;

    }


    /* =====================================================
       05. CACHE DOM ELEMENTS
       ===================================================== */

    function cacheElements() {

        elements.searchForm =

            document.getElementById("sitemap-search-form");

        elements.searchInput =

            document.getElementById("sitemap-search");

        elements.searchClear =

            document.getElementById("sitemap-search-clear");

        elements.directory =

            document.getElementById("sitemap-directory");

        elements.resultCount =

            document.getElementById("sitemap-result-count");

        elements.totalPages =

            document.getElementById("sitemap-total-pages");

        elements.totalCategories =

            document.getElementById("sitemap-total-categories");

        elements.expandAll =

            document.getElementById("sitemap-expand-all");

        elements.collapseAll =

            document.getElementById("sitemap-collapse-all");

        elements.reset =

            document.getElementById("sitemap-reset");

        elements.empty =

            document.getElementById("sitemap-empty");

        elements.emptyReset =

            document.getElementById("sitemap-empty-reset");

        elements.filterButtons = Array.from(

            document.querySelectorAll("[data-sitemap-filter]")

        );

        elements.countElements = Array.from(

            document.querySelectorAll("[data-sitemap-count]")

        );

        return Boolean(

            elements.searchForm &&

            elements.searchInput &&

            elements.directory &&

            elements.resultCount &&

            elements.empty

        );

    }


    /* =====================================================
       06. BUILD WEBSITE DIRECTORY
       ===================================================== */

    function buildDirectory() {

        state.categories = [];

        state.pages = [];


        const categoryElements =

            elements.directory.querySelectorAll(

                "[data-sitemap-category]"

            );


        categoryElements.forEach(function (categoryElement) {

            const categoryId =

                categoryElement.dataset.sitemapCategory;

            const heading = categoryElement.querySelector(

                ".sitemap-category-heading > strong"

            );

            const description = categoryElement.querySelector(

                ".sitemap-category-heading > span"

            );

            const countElement = categoryElement.querySelector(

                "[data-category-total]"

            );


            const category = {

                id: categoryId,

                name: heading

                    ? heading.textContent.trim()

                    : categoryId,

                description: description

                    ? description.textContent.trim()

                    : "",

                element: categoryElement,

                countElement: countElement,

                pages: []

            };


            const pageElements =

                categoryElement.querySelectorAll(".sitemap-page");


            pageElements.forEach(function (pageElement) {

                const link = pageElement.querySelector("a");

                if (!link) {

                    return;

                }


                const titleElement = link.querySelector("strong");

                const descriptionElement = link.querySelector("span");

                const tagElement = link.querySelector(

                    ".sitemap-page-tag"

                );


                const title = titleElement

                    ? titleElement.textContent.trim()

                    : link.textContent.trim();


                const pageDescription = descriptionElement

                    ? descriptionElement.textContent.trim()

                    : "";


                const tag = tagElement

                    ? tagElement.textContent.trim()

                    : "";


                const keywords =

                    pageElement.dataset.keywords || "";


                const url = link.getAttribute("href") || "";


                const page = {

                    title: title,

                    description: pageDescription,

                    category: categoryId,

                    categoryName: category.name,

                    keywords: keywords,

                    tag: tag,

                    url: url,

                    element: pageElement,

                    link: link,

                    titleElement: titleElement,

                    descriptionElement: descriptionElement,

                    searchText: normaliseText([

                        title,

                        pageDescription,

                        category.name,

                        category.description,

                        keywords,

                        tag,

                        url

                    ].join(" "))

                };


                category.pages.push(page);

                state.pages.push(page);

            });


            state.categories.push(category);

        });

    }


    /* =====================================================
       07. DIRECTORY STATISTICS
       ===================================================== */

    function updateStatistics() {

        if (elements.totalPages) {

            elements.totalPages.textContent =

                state.pages.length;

        }

        if (elements.totalCategories) {

            elements.totalCategories.textContent =

                state.categories.length;

        }

    }


    /* =====================================================
       08. SEARCH MATCHING
       ===================================================== */

    function getTokenAlternatives(token) {

        const alternatives = new Set([token]);


        SEARCH_SYNONYMS.forEach(function (group) {

            const normalisedGroup = group.map(normaliseText);


            if (normalisedGroup.includes(token)) {

                normalisedGroup.forEach(function (word) {

                    alternatives.add(word);

                });

            }

        });


        return Array.from(alternatives);

    }


    function matchesSearch(page, query) {

        const tokens = getSearchTokens(query);

        if (tokens.length === 0) {

            return true;

        }


        const compactQuery = normaliseText(query)

            .replace(/\s/g, "");


        const compactSearchText = page.searchText

            .replace(/\s/g, "");


        if (compactSearchText.includes(compactQuery)) {

            return true;

        }


        return tokens.every(function (token) {

            const alternatives = getTokenAlternatives(token);


            return alternatives.some(function (alternative) {

                return page.searchText.includes(alternative);

            });

        });

    }


    function matchesCategory(page, category) {

        return category === "all" ||

            page.category === category;

    }


    /* =====================================================
       09. SAFE SEARCH HIGHLIGHTING
       ===================================================== */

    function highlightText(element, originalText, query) {

        if (!element) {

            return;

        }


        element.textContent = originalText;


        const tokens = [...new Set(

            cleanQuery(query)

                .split(/\s+/)

                .filter(function (token) {

                    return token.length >= 2;

                })

        )];


        if (tokens.length === 0) {

            return;

        }


        tokens.sort(function (a, b) {

            return b.length - a.length;

        });


        const expression = new RegExp(

            tokens.map(escapeRegExp).join("|"),

            "gi"

        );


        const fragment = document.createDocumentFragment();

        let lastIndex = 0;

        let match;


        while ((match = expression.exec(originalText)) !== null) {

            if (match.index > lastIndex) {

                fragment.appendChild(

                    document.createTextNode(

                        originalText.slice(lastIndex, match.index)

                    )

                );

            }


            const mark = document.createElement("mark");

            mark.className = "sitemap-highlight";

            mark.textContent = match[0];

            fragment.appendChild(mark);


            lastIndex = expression.lastIndex;

        }


        if (lastIndex < originalText.length) {

            fragment.appendChild(

                document.createTextNode(

                    originalText.slice(lastIndex)

                )

            );

        }


        element.replaceChildren(fragment);

    }


    function updatePageHighlight(page, query) {

        highlightText(

            page.titleElement,

            page.title,

            query

        );


        highlightText(

            page.descriptionElement,

            page.description,

            query

        );

    }


    /* =====================================================
       10. CATEGORY FILTER COUNTS
       ===================================================== */

    function updateFilterCounts(searchMatches) {

        const counts = {

            all: searchMatches.length

        };


        state.categories.forEach(function (category) {

            counts[category.id] = 0;

        });


        searchMatches.forEach(function (page) {

            counts[page.category] =

                (counts[page.category] || 0) + 1;

        });


        elements.countElements.forEach(function (element) {

            const category = element.dataset.sitemapCount;

            element.textContent = counts[category] || 0;

        });

    }


    /* =====================================================
       11. ACTIVE FILTER STATE
       ===================================================== */

    function updateFilterButtons() {

        elements.filterButtons.forEach(function (button) {

            const isActive =

                button.dataset.sitemapFilter === state.category;


            button.classList.toggle("is-active", isActive);

            button.setAttribute(

                "aria-pressed",

                String(isActive)

            );

        });

    }


    /* =====================================================
       12. RESULTS TOOLBAR
       ===================================================== */

    function updateResultsToolbar() {

        const count = state.filteredPages.length;

        const total = state.pages.length;


        let message = `Showing ${count} of ${total} pages`;


        if (state.query) {

            message += ` for "${state.query}"`;

        }


        if (state.category !== "all") {

            const category = state.categories.find(

                function (item) {

                    return item.id === state.category;

                }

            );


            if (category) {

                message += ` in ${category.name}`;

            }

        }


        elements.resultCount.textContent = message;


        if (elements.searchClear) {

            elements.searchClear.hidden =

                elements.searchInput.value.length === 0;

        }


        if (elements.reset) {

            elements.reset.hidden =

                !state.query && state.category === "all";

        }


        updateExpansionControls();

    }


    /* =====================================================
       13. EXPAND AND COLLAPSE CONTROLS
       ===================================================== */

    function getVisibleCategories() {

        return state.categories.filter(function (category) {

            return !category.element.hidden;

        });

    }


    function updateExpansionControls() {

        const visibleCategories = getVisibleCategories();


        const hasClosedCategory = visibleCategories.some(

            function (category) {

                return !category.element.open;

            }

        );


        const hasOpenCategory = visibleCategories.some(

            function (category) {

                return category.element.open;

            }

        );


        if (elements.expandAll) {

            elements.expandAll.disabled = !hasClosedCategory;

        }


        if (elements.collapseAll) {

            elements.collapseAll.disabled = !hasOpenCategory;

        }

    }


    function expandAllCategories() {

        getVisibleCategories().forEach(function (category) {

            category.element.open = true;

        });


        updateExpansionControls();

    }


    function collapseAllCategories() {

        getVisibleCategories().forEach(function (category) {

            category.element.open = false;

        });


        updateExpansionControls();

    }


    /* =====================================================
       14. URL STATE MANAGEMENT
       ===================================================== */

    function readURLState() {

        const parameters = new URLSearchParams(

            window.location.search

        );


        const query = parameters.get("search") ||

            parameters.get("q") ||

            "";


        const category =

            parameters.get("category") || "all";


        state.query = cleanQuery(query);


        state.category = isValidCategory(category)

            ? category

            : "all";


        elements.searchInput.value = state.query;

    }


    function updateURLState() {

        try {

            const url = new URL(window.location.href);


            url.searchParams.delete("q");


            if (state.query) {

                url.searchParams.set("search", state.query);

            } else {

                url.searchParams.delete("search");

            }


            if (state.category !== "all") {

                url.searchParams.set(

                    "category",

                    state.category

                );

            } else {

                url.searchParams.delete("category");

            }


            window.history.replaceState(

                window.history.state,

                "",

                url.href

            );

        } catch (error) {

            console.warn(

                "Velora Sitemap: Unable to update URL.",

                error

            );

        }

    }


    /* =====================================================
       15. APPLY SEARCH AND FILTERS
       ===================================================== */

    function applyFilters(options = {}) {

        const expandResults =

            options.expandResults !== false;


        const updateURL =

            options.updateURL !== false;


        const searchMatches = state.pages.filter(

            function (page) {

                return matchesSearch(page, state.query);

            }

        );


        state.filteredPages = searchMatches.filter(

            function (page) {

                return matchesCategory(

                    page,

                    state.category

                );

            }

        );


        const visiblePages = new Set(state.filteredPages);


        state.categories.forEach(function (category) {

            let visibleCount = 0;


            category.pages.forEach(function (page) {

                const isVisible = visiblePages.has(page);


                page.element.hidden = !isVisible;


                if (isVisible) {

                    visibleCount++;

                }


                updatePageHighlight(

                    page,

                    isVisible ? state.query : ""

                );

            });


            category.element.hidden = visibleCount === 0;


            if (category.countElement) {

                category.countElement.textContent =

                    getPageCountLabel(visibleCount);

            }


            if (visibleCount > 0 && expandResults) {

                category.element.open = true;

            }

        });


        const hasResults = state.filteredPages.length > 0;


        elements.directory.hidden = !hasResults;

        elements.empty.hidden = hasResults;


        updateFilterCounts(searchMatches);

        updateFilterButtons();

        updateResultsToolbar();


        if (updateURL) {

            updateURLState();

        }

    }


    /* =====================================================
       16. PUBLIC SEARCH FUNCTIONS
       ===================================================== */

    function searchPages(query) {

        state.query = cleanQuery(query);

        elements.searchInput.value = state.query;


        applyFilters();


        return getFilteredPages();

    }


    function filterByCategory(category) {

        if (!isValidCategory(category)) {

            return false;

        }


        state.category = category;


        applyFilters();


        return true;

    }


    function resetFilters(shouldFocus = false) {

        state.query = "";

        state.category = "all";


        elements.searchInput.value = "";


        applyFilters();


        if (shouldFocus) {

            elements.searchInput.focus();

        }

    }


    function clearSearch() {

        state.query = "";

        elements.searchInput.value = "";


        applyFilters();


        elements.searchInput.focus();

    }


    /* =====================================================
       17. PRINT PREPARATION
       ===================================================== */

    function preparePrint() {

        if (state.printSnapshot) {

            return;

        }


        state.printSnapshot = {

            query: state.query,

            category: state.category,

            inputValue: elements.searchInput.value,

            openCategories: state.categories.map(

                function (category) {

                    return {

                        id: category.id,

                        open: category.element.open

                    };

                }

            )

        };


        state.query = "";

        state.category = "all";


        applyFilters({

            expandResults: true,

            updateURL: false

        });


        expandAllCategories();

    }


    function restoreAfterPrint() {

        if (!state.printSnapshot) {

            return;

        }


        const snapshot = state.printSnapshot;

        state.printSnapshot = null;


        state.query = snapshot.query;

        state.category = snapshot.category;

        elements.searchInput.value = snapshot.inputValue;


        applyFilters({

            expandResults: false,

            updateURL: false

        });


        snapshot.openCategories.forEach(function (item) {

            const category = state.categories.find(

                function (entry) {

                    return entry.id === item.id;

                }

            );


            if (category) {

                category.element.open = item.open;

            }

        });


        updateExpansionControls();

    }


    /* =====================================================
       18. EVENT LISTENERS
       ===================================================== */

    function bindEvents() {

        elements.searchForm.addEventListener(

            "submit",

            function (event) {

                event.preventDefault();


                state.query = cleanQuery(

                    elements.searchInput.value

                );


                applyFilters();

            }

        );


        elements.searchInput.addEventListener(

            "input",

            function () {

                state.query = cleanQuery(

                    elements.searchInput.value

                );


                applyFilters();

            }

        );


        elements.searchInput.addEventListener(

            "keydown",

            function (event) {

                if (

                    event.key === "Escape" &&

                    elements.searchInput.value

                ) {

                    event.preventDefault();

                    clearSearch();

                }

            }

        );


        if (elements.searchClear) {

            elements.searchClear.addEventListener(

                "click",

                clearSearch

            );

        }


        elements.filterButtons.forEach(function (button) {

            button.addEventListener("click", function () {

                filterByCategory(

                    button.dataset.sitemapFilter

                );

            });

        });


        if (elements.expandAll) {

            elements.expandAll.addEventListener(

                "click",

                expandAllCategories

            );

        }


        if (elements.collapseAll) {

            elements.collapseAll.addEventListener(

                "click",

                collapseAllCategories

            );

        }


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


        state.categories.forEach(function (category) {

            category.element.addEventListener(

                "toggle",

                updateExpansionControls

            );

        });


        window.addEventListener(

            "popstate",

            function () {

                readURLState();


                applyFilters({

                    updateURL: false

                });

            }

        );


        window.addEventListener(

            "beforeprint",

            preparePrint

        );


        window.addEventListener(

            "afterprint",

            restoreAfterPrint

        );

    }


    /* =====================================================
       19. PUBLIC DATA HELPERS
       ===================================================== */

    function serialisePage(page) {

        return {

            title: page.title,

            description: page.description,

            category: page.category,

            categoryName: page.categoryName,

            url: page.url,

            tag: page.tag,

            keywords: page.keywords

        };

    }


    function getPages() {

        return state.pages.map(serialisePage);

    }


    function getFilteredPages() {

        return state.filteredPages.map(serialisePage);

    }


    function getCategories() {

        return state.categories.map(function (category) {

            return {

                id: category.id,

                name: category.name,

                description: category.description,

                pageCount: category.pages.length

            };

        });

    }


    function getStatistics() {

        return {

            totalPages: state.pages.length,

            totalCategories: state.categories.length,

            visiblePages: state.filteredPages.length,

            visibleCategories: getVisibleCategories().length,

            categories: getCategories()

        };

    }


    function getFilters() {

        return {

            query: state.query,

            category: state.category

        };

    }


    function getPageByURL(url) {

        const requestedURL = String(url || "").trim();


        const page = state.pages.find(function (item) {

            return item.url === requestedURL ||

                item.url.split("?")[0] ===

                requestedURL.split("?")[0];

        });


        return page ? serialisePage(page) : null;

    }


    /* =====================================================
       20. INITIALISATION
       ===================================================== */

    function initialise() {

        if (state.initialised) {

            return;

        }


        if (

            !document.body ||

            document.body.dataset.legal !== "sitemap"

        ) {

            return;

        }


        if (!cacheElements()) {

            console.warn(

                "Velora Sitemap: Required elements are missing."

            );

            return;

        }


        buildDirectory();

        updateStatistics();

        readURLState();

        bindEvents();


        applyFilters({

            expandResults: true,

            updateURL: false

        });


        state.initialised = true;


        console.info(

            `Velora Sitemap: ${state.pages.length} pages ` +

            `across ${state.categories.length} categories loaded.`

        );


        document.dispatchEvent(

            new CustomEvent("velora:sitemap-ready", {

                detail: getStatistics()

            })

        );

    }


    /* =====================================================
       21. PUBLIC APPLICATION INTERFACE
       ===================================================== */

    window.VeloraSitemap = Object.freeze({

        isInitialised: function () {

            return state.initialised;

        },

        getPages: getPages,

        getFilteredPages: getFilteredPages,

        getCategories: getCategories,

        getStatistics: getStatistics,

        getFilters: getFilters,

        getPageByURL: getPageByURL,

        search: function (query) {

            return state.initialised

                ? searchPages(query)

                : [];

        },

        filterByCategory: function (category) {

            return state.initialised

                ? filterByCategory(category)

                : false;

        },

        resetFilters: function () {

            if (state.initialised) {

                resetFilters();

            }

        },

        expandAll: function () {

            if (state.initialised) {

                expandAllCategories();

            }

        },

        collapseAll: function () {

            if (state.initialised) {

                collapseAllCategories();

            }

        }

    });


    /* =====================================================
       22. START APPLICATION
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
   END OF SITEMAP JAVASCRIPT
   ========================================================= */
