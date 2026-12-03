
/* =========================================================
   VELORA AIRWAYS
   CORPORATE HISTORY PAGE CONTROLLER
   ========================================================= */

(function () {

    "use strict";


    /* =====================================================
       01. CONFIGURATION
       ===================================================== */

    const CONFIG = Object.freeze({

        defaultFilter: "all",

        defaultSort: "oldest",

        validFilters: [
            "all",
            "foundation",
            "expansion",
            "transformation"
        ],

        validSorts: [
            "oldest",
            "newest"
        ],

        eraNames: {
            foundation: "Foundation",
            expansion: "Expansion",
            transformation: "Transformation"
        }

    });


    /* =====================================================
       02. APPLICATION STATE
       ===================================================== */

    const state = {

        filter: CONFIG.defaultFilter,

        sort: CONFIG.defaultSort,

        selectedYear: null,

        milestones: [],

        initialised: false

    };


    /* =====================================================
       03. DOM REFERENCES
       ===================================================== */

    const elements = {};


    function cacheElements() {

        elements.timeline = document.getElementById(
            "history-timeline"
        );

        elements.timelineSection = document.getElementById(
            "our-timeline"
        );

        elements.resultCount = document.getElementById(
            "history-result-count"
        );

        elements.sort = document.getElementById(
            "history-sort"
        );

        elements.empty = document.getElementById(
            "history-empty"
        );

        elements.reset = document.getElementById(
            "history-reset"
        );

        elements.ending = document.querySelector(
            ".history-timeline-ending"
        );

        elements.filters = Array.from(

            document.querySelectorAll(
                "[data-history-filter]"
            )

        );

        elements.yearLinks = Array.from(

            document.querySelectorAll(
                "[data-history-year]"
            )

        );

        elements.eraButtons = Array.from(

            document.querySelectorAll(
                "[data-history-open-era]"
            )

        );

        elements.faq = document.getElementById(
            "history-faq"
        );

    }


    /* =====================================================
       04. GENERAL UTILITIES
       ===================================================== */

    function prefersReducedMotion() {

        return window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

    }


    function scrollToElement(element) {

        if (!element) {
            return;
        }

        element.scrollIntoView({

            behavior: prefersReducedMotion()
                ? "instant"
                : "smooth",

            block: "start"

        });

    }


    function isValidFilter(filter) {

        return CONFIG.validFilters.includes(filter);

    }


    function isValidSort(sort) {

        return CONFIG.validSorts.includes(sort);

    }


    function findMilestone(year) {

        return state.milestones.find(

            function (milestone) {

                return milestone.year === Number(year);

            }

        ) || null;

    }


    /* =====================================================
       05. READ HISTORICAL MILESTONES
       ===================================================== */

    function readMilestones() {

        if (!elements.timeline) {
            return [];
        }

        return Array.from(

            elements.timeline.querySelectorAll(
                ".history-milestone"
            )

        ).map(function (element) {

            return {

                year: Number(element.dataset.year),

                era: element.dataset.era,

                element: element,

                title: element.querySelector("h3")
                    ?.textContent.trim() || "",

                details: element.querySelector(
                    ".history-milestone-details"
                )

            };

        }).filter(function (milestone) {

            return (

                Number.isInteger(milestone.year) &&

                CONFIG.validFilters.includes(
                    milestone.era
                ) &&

                milestone.era !== "all"

            );

        });

    }


    /* =====================================================
       06. URL STATE
       ===================================================== */

    function readURLState() {

        const params = new URLSearchParams(
            window.location.search
        );

        const requestedFilter = params.get("era");

        const requestedSort = params.get("sort");

        if (isValidFilter(requestedFilter)) {

            state.filter = requestedFilter;

        }

        if (isValidSort(requestedSort)) {

            state.sort = requestedSort;

        }

        const hashMatch = window.location.hash.match(
            /^#milestone-(\d{4})$/
        );

        if (hashMatch) {

            const milestone = findMilestone(
                hashMatch[1]
            );

            if (milestone) {

                state.selectedYear = milestone.year;

                if (
                    state.filter !== "all" &&
                    state.filter !== milestone.era
                ) {

                    state.filter = "all";

                }

            }

        }

    }


    function updateURLState() {

        const url = new URL(window.location.href);

        if (state.filter === CONFIG.defaultFilter) {

            url.searchParams.delete("era");

        } else {

            url.searchParams.set(
                "era",
                state.filter
            );

        }

        if (state.sort === CONFIG.defaultSort) {

            url.searchParams.delete("sort");

        } else {

            url.searchParams.set(
                "sort",
                state.sort
            );

        }

        if (state.selectedYear !== null) {

            url.hash = "milestone-" +
                state.selectedYear;

        } else if (
            /^#milestone-\d{4}$/.test(url.hash)
        ) {

            url.hash = "";

        }

        window.history.replaceState(

            window.history.state,

            "",

            url.toString()

        );

    }


    /* =====================================================
       07. FILTER MILESTONES
       ===================================================== */

    function getVisibleMilestones() {

        return state.milestones.filter(

            function (milestone) {

                return (

                    state.filter === "all" ||

                    milestone.era === state.filter

                );

            }

        );

    }


    function applyMilestoneFilter() {

        state.milestones.forEach(function (milestone) {

            const visible =

                state.filter === "all" ||

                milestone.era === state.filter;

            milestone.element.hidden = !visible;

            if (!visible && milestone.details) {

                milestone.details.open = false;

            }

        });

    }


    function setFilter(filter, updateURL = true) {

        if (!isValidFilter(filter)) {
            return;
        }

        state.filter = filter;

        const selectedMilestone = findMilestone(
            state.selectedYear
        );

        if (
            selectedMilestone &&
            filter !== "all" &&
            selectedMilestone.era !== filter
        ) {

            state.selectedYear = null;

        }

        renderTimeline();

        if (updateURL) {

            updateURLState();

        }

    }


    /* =====================================================
       08. CHRONOLOGICAL SORTING
       ===================================================== */

    function sortMilestones() {

        const sorted = state.milestones.slice();

        sorted.sort(function (first, second) {

            if (state.sort === "newest") {

                return second.year - first.year;

            }

            return first.year - second.year;

        });

        const fragment = document.createDocumentFragment();

        sorted.forEach(function (milestone) {

            fragment.appendChild(
                milestone.element
            );

        });

        elements.timeline.appendChild(fragment);

    }


    function setSort(sort) {

        if (!isValidSort(sort)) {
            return;
        }

        state.sort = sort;

        renderTimeline();

        updateURLState();

    }


    /* =====================================================
       09. UPDATE FILTER BUTTONS
       ===================================================== */

    function renderFilterButtons() {

        elements.filters.forEach(function (button) {

            const active =

                button.dataset.historyFilter ===
                state.filter;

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
       10. UPDATE YEAR NAVIGATION
       ===================================================== */

    function renderYearNavigation() {

        elements.yearLinks.forEach(function (link) {

            const year = Number(
                link.dataset.historyYear
            );

            const milestone = findMilestone(year);

            if (!milestone) {
                return;
            }

            const filtered =

                state.filter !== "all" &&

                milestone.era !== state.filter;

            const active =

                state.selectedYear === year;

            link.classList.toggle(
                "is-filtered",
                filtered
            );

            link.classList.toggle(
                "is-active",
                active
            );

            if (active) {

                link.setAttribute(
                    "aria-current",
                    "location"
                );

            } else {

                link.removeAttribute(
                    "aria-current"
                );

            }

            if (filtered) {

                link.title =
                    "Show all milestones and jump to " +
                    year;

            } else {

                link.title =
                    "Jump to the " +
                    year +
                    " milestone";

            }

        });

    }


    /* =====================================================
       11. MILESTONE HIGHLIGHTING
       ===================================================== */

    function renderMilestoneHighlight() {

        state.milestones.forEach(function (milestone) {

            milestone.element.classList.toggle(

                "is-highlighted",

                milestone.year === state.selectedYear

            );

        });

    }


    function jumpToYear(year, moveFocus = true) {

        const milestone = findMilestone(year);

        if (!milestone) {
            return;
        }

        if (
            state.filter !== "all" &&
            state.filter !== milestone.era
        ) {

            state.filter = "all";

        }

        state.selectedYear = milestone.year;

        renderTimeline();

        updateURLState();

        if (moveFocus) {

            milestone.element.setAttribute(
                "tabindex",
                "-1"
            );

            milestone.element.focus({

                preventScroll: true

            });

        }

        scrollToElement(milestone.element);

    }


    /* =====================================================
       12. UPDATE RESULTS COUNT
       ===================================================== */

    function renderResultsCount() {

        const visible = getVisibleMilestones();

        const count = visible.length;

        const total = state.milestones.length;

        if (!elements.resultCount) {
            return;
        }

        if (state.filter === "all") {

            elements.resultCount.textContent =

                "Showing all " +
                total +
                " milestones";

            return;

        }

        const eraName = CONFIG.eraNames[
            state.filter
        ];

        elements.resultCount.textContent =

            "Showing " +

            count +

            " of " +

            total +

            " milestones — " +

            eraName +

            " Era";

    }


    /* =====================================================
       13. EMPTY STATE
       ===================================================== */

    function renderEmptyState() {

        const hasResults =

            getVisibleMilestones().length > 0;

        if (elements.empty) {

            elements.empty.hidden = hasResults;

        }

        if (elements.ending) {

            elements.ending.hidden = !hasResults;

        }

        if (elements.timeline) {

            elements.timeline.hidden = !hasResults;

        }

    }


    /* =====================================================
       14. RENDER TIMELINE
       ===================================================== */

    function renderTimeline() {

        sortMilestones();

        applyMilestoneFilter();

        renderFilterButtons();

        renderYearNavigation();

        renderMilestoneHighlight();

        renderResultsCount();

        renderEmptyState();

        if (elements.sort) {

            elements.sort.value = state.sort;

        }

    }


    /* =====================================================
       15. RESET TIMELINE
       ===================================================== */

    function resetTimeline() {

        state.filter = CONFIG.defaultFilter;

        state.sort = CONFIG.defaultSort;

        state.selectedYear = null;

        state.milestones.forEach(function (milestone) {

            if (milestone.details) {

                milestone.details.open = false;

            }

        });

        renderTimeline();

        updateURLState();

    }


    /* =====================================================
       16. EXPANDABLE MILESTONE DETAILS
       ===================================================== */

    function initialiseMilestoneDetails() {

        state.milestones.forEach(function (milestone) {

            const details = milestone.details;

            if (!details) {
                return;
            }

            const summary = details.querySelector(
                "summary"
            );

            if (!summary) {
                return;
            }

            const textNode = Array.from(

                summary.childNodes

            ).find(function (node) {

                return (

                    node.nodeType === Node.TEXT_NODE &&

                    node.textContent.trim().length > 0

                );

            });

            function updateSummary() {

                const label = details.open

                    ? "Show less"

                    : "Discover more";

                if (textNode) {

                    textNode.textContent =
                        label + " ";

                }

            }

            details.addEventListener(

                "toggle",

                updateSummary

            );

            updateSummary();

        });

    }


    /* =====================================================
       17. HISTORICAL ERA CARDS
       ===================================================== */

    function initialiseEraCards() {

        elements.eraButtons.forEach(function (button) {

            button.addEventListener(

                "click",

                function () {

                    const era =
                        button.dataset.historyOpenEra;

                    if (!isValidFilter(era)) {
                        return;
                    }

                    state.selectedYear = null;

                    setFilter(era, false);

                    const url = new URL(
                        window.location.href
                    );

                    url.hash = "our-timeline";

                    window.history.replaceState(

                        window.history.state,

                        "",

                        url.toString()

                    );

                    updateURLState();

                    const activeFilter =
                        elements.filters.find(

                            function (filterButton) {

                                return (

                                    filterButton.dataset
                                        .historyFilter === era

                                );

                            }

                        );

                    if (activeFilter) {

                        activeFilter.focus({

                            preventScroll: true

                        });

                    }

                    scrollToElement(
                        elements.timelineSection
                    );

                }

            );

        });

    }


    /* =====================================================
       18. FAQ ACCORDION
       ===================================================== */

    function initialiseFAQ() {

        if (!elements.faq) {
            return;
        }

        const items = Array.from(

            elements.faq.querySelectorAll(
                "details"
            )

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
       19. CORPORATE NAVIGATION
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

                (
                    navigation.clientWidth -
                    activeRect.width
                ) / 2;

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
       20. IMAGE ERROR HANDLING
       ===================================================== */

    function initialiseImageFallbacks() {

        const images = document.querySelectorAll(

            "main .corporate-hero-image, " +

            "main .corporate-feature-image img, " +

            "main .history-milestone-image img, " +

            "main .corporate-card-image img"

        );

        images.forEach(function (image) {

            function handleError() {

                if (
                    image.dataset.fallbackApplied ===
                    "true"
                ) {

                    return;

                }

                image.dataset.fallbackApplied = "true";

                if (
                    image.classList.contains(
                        "corporate-hero-image"
                    )
                ) {

                    image.style.visibility = "hidden";

                } else {

                    image.style.backgroundColor =
                        "#F1F5FA";

                }

                console.warn(

                    "[Velora History] Image unavailable:",

                    image.getAttribute("src")

                );

            }

            image.addEventListener(
                "error",
                handleError
            );

            if (
                image.complete &&
                image.naturalWidth === 0
            ) {

                handleError();

            }

        });

    }


    /* =====================================================
       21. PRINT SUPPORT
       ===================================================== */

    let printSnapshot = null;


    function preparePrint() {

        if (printSnapshot) {
            return;
        }

        printSnapshot = {

            order: Array.from(
                elements.timeline.children
            ),

            timelineHidden: elements.timeline.hidden,

            milestones: state.milestones.map(

                function (milestone) {

                    return {

                        milestone: milestone,

                        hidden: milestone.element.hidden,

                        open: milestone.details
                            ? milestone.details.open
                            : false

                    };

                }

            )

        };

        const chronological = state.milestones
            .slice()
            .sort(function (first, second) {

                return first.year - second.year;

            });

        elements.timeline.hidden = false;

        chronological.forEach(function (milestone) {

            milestone.element.hidden = false;

            elements.timeline.appendChild(
                milestone.element
            );

            if (milestone.details) {

                milestone.details.open = true;

            }

        });

    }


    function restoreAfterPrint() {

        if (!printSnapshot) {
            return;
        }

        printSnapshot.order.forEach(function (element) {

            elements.timeline.appendChild(element);

        });

        printSnapshot.milestones.forEach(

            function (record) {

                record.milestone.element.hidden =
                    record.hidden;

                if (record.milestone.details) {

                    record.milestone.details.open =
                        record.open;

                }

            }

        );

        elements.timeline.hidden =
            printSnapshot.timelineHidden;

        printSnapshot = null;

    }


    /* =====================================================
       22. BROWSER NAVIGATION
       ===================================================== */

    function restoreNavigationState() {

        state.filter = CONFIG.defaultFilter;

        state.sort = CONFIG.defaultSort;

        state.selectedYear = null;

        readURLState();

        renderTimeline();

        if (state.selectedYear !== null) {

            const milestone = findMilestone(
                state.selectedYear
            );

            if (milestone) {

                scrollToElement(
                    milestone.element
                );

            }

        }

    }


    /* =====================================================
       23. EVENT LISTENERS
       ===================================================== */

    function bindEvents() {

        elements.filters.forEach(function (button) {

            button.addEventListener(

                "click",

                function () {

                    setFilter(
                        button.dataset.historyFilter
                    );

                }

            );

        });


        if (elements.sort) {

            elements.sort.addEventListener(

                "change",

                function () {

                    setSort(elements.sort.value);

                }

            );

        }


        elements.yearLinks.forEach(function (link) {

            link.addEventListener(

                "click",

                function (event) {

                    if (
                        event.ctrlKey ||
                        event.metaKey ||
                        event.shiftKey ||
                        event.altKey
                    ) {

                        return;

                    }

                    event.preventDefault();

                    jumpToYear(
                        link.dataset.historyYear
                    );

                }

            );

        });


        if (elements.reset) {

            elements.reset.addEventListener(

                "click",

                function () {

                    resetTimeline();

                    const allFilter =
                        elements.filters.find(

                            function (button) {

                                return (

                                    button.dataset
                                        .historyFilter === "all"

                                );

                            }

                        );

                    if (allFilter) {

                        allFilter.focus({

                            preventScroll: true

                        });

                    }

                    scrollToElement(
                        elements.timelineSection
                    );

                }

            );

        }


        window.addEventListener(

            "popstate",

            restoreNavigationState

        );


        window.addEventListener(

            "hashchange",

            restoreNavigationState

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
       24. PUBLIC HISTORY INTERFACE
       ===================================================== */

    function getMilestones() {

        return state.milestones.map(

            function (milestone) {

                return {

                    year: milestone.year,

                    era: milestone.era,

                    title: milestone.title,

                    simulation: true

                };

            }

        ).sort(function (first, second) {

            return first.year - second.year;

        });

    }


    function getCurrentState() {

        return {

            filter: state.filter,

            sort: state.sort,

            selectedYear: state.selectedYear,

            totalMilestones: state.milestones.length,

            visibleMilestones:
                getVisibleMilestones().length,

            simulation: true

        };

    }


    window.VeloraHistory = Object.freeze({

        getMilestones: getMilestones,

        getCurrentState: getCurrentState,

        filterByEra: function (era) {

            if (state.initialised) {

                setFilter(era);

            }

        },

        jumpToYear: function (year) {

            if (state.initialised) {

                jumpToYear(year);

            }

        },

        reset: function () {

            if (state.initialised) {

                resetTimeline();

            }

        }

    });


    /* =====================================================
       25. PAGE INITIALISATION
       ===================================================== */

    function initialise() {

        if (state.initialised) {
            return;
        }

        if (
            document.body.dataset.corporate !== "history"
        ) {

            return;

        }

        cacheElements();

        if (!elements.timeline) {

            console.warn(
                "[Velora History] Timeline not found."
            );

            return;

        }

        state.milestones = readMilestones();

        if (state.milestones.length === 0) {

            console.warn(
                "[Velora History] No valid milestones found."
            );

            return;

        }

        state.initialised = true;

        readURLState();

        bindEvents();

        initialiseMilestoneDetails();

        initialiseEraCards();

        initialiseFAQ();

        initialiseCorporateNavigation();

        initialiseImageFallbacks();

        renderTimeline();

        if (state.selectedYear !== null) {

            const milestone = findMilestone(
                state.selectedYear
            );

            if (milestone) {

                requestAnimationFrame(function () {

                    scrollToElement(
                        milestone.element
                    );

                });

            }

        }

        document.dispatchEvent(

            new CustomEvent(

                "velora:history-ready",

                {

                    detail: getCurrentState()

                }

            )

        );

        console.info(

            "[Velora History] Timeline initialised.",

            getCurrentState()

        );

    }


    /* =====================================================
       26. START APPLICATION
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
