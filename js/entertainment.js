
/* =========================================================
   VELORA AIRWAYS
   INFLIGHT ENTERTAINMENT CONTROLLER
   ========================================================= */

(function () {

    "use strict";


    /* =====================================================
       01. CONFIGURATION
       ===================================================== */

    const DATA_URL = "data/entertainment.json";

    const PAGE_SIZE = 12;

    const CATEGORY_NAMES = {
        movies: "Movie",
        television: "Television",
        music: "Music and audio",
        children: "Children"
    };

    const VALID_SORTS = [
        "featured",
        "title-asc",
        "title-desc",
        "duration-asc",
        "duration-desc"
    ];

    const VALID_THEMES = [
        "ocean",
        "forest",
        "sunset",
        "midnight",
        "gold",
        "rose",
        "slate",
        "teal"
    ];

    const VALID_ICONS = [
        "monitor-play",
        "headphones",
        "globe",
        "plane",
        "mail",
        "search",
        "star",
        "map-pin",
        "utensils"
    ];


    /* =====================================================
       02. APPLICATION STATE
       ===================================================== */

    const state = {

        titles: [],

        featured: [],

        featuredIndex: 0,

        category: "all",

        genre: "all",

        search: "",

        sort: "featured",

        visibleCount: PAGE_SIZE,

        loading: false,

        ready: false,

        previousFocus: null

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

    function validCategory(category) {

        return (
            category === "all" ||
            Object.prototype.hasOwnProperty.call(
                CATEGORY_NAMES,
                category
            )
        );

    }

    function formatDuration(minutes) {

        return Number(minutes) + " min";

    }

    function setIcon(element, icon) {

        if (!element) {
            return;
        }

        const safeIcon = VALID_ICONS.includes(icon)
            ? icon
            : "monitor-play";

        element.setAttribute(
            "href",
            "assets/icons/icons.svg#" + safeIcon
        );

    }

    function setTheme(element, theme) {

        if (!element) {
            return;
        }

        element.dataset.theme =
            VALID_THEMES.includes(theme)
                ? theme
                : "ocean";

    }

    function renderMeta(container, values) {

        if (!container) {
            return;
        }

        const fragment =
            document.createDocumentFragment();

        values.forEach(function (value) {

            const span =
                document.createElement("span");

            span.textContent = value;

            fragment.appendChild(span);

        });

        container.replaceChildren(fragment);

    }


    /* =====================================================
       04. URL PREFERENCES
       ===================================================== */

    function readURLPreferences() {

        const params = new URLSearchParams(
            window.location.search
        );

        const category = params.get("category");

        const genre = params.get("genre");

        const search = params.get("search");

        const sort = params.get("sort");

        if (validCategory(category)) {

            state.category = category;

        }

        if (genre) {

            state.genre = genre.slice(0, 80);

        }

        if (search) {

            state.search = search.slice(0, 150);

        }

        if (VALID_SORTS.includes(sort)) {

            state.sort = sort;

        }

    }

    function updateURLPreferences() {

        const url = new URL(window.location.href);

        const preferences = {

            category: state.category === "all"
                ? ""
                : state.category,

            genre: state.genre === "all"
                ? ""
                : state.genre,

            search: state.search.trim(),

            sort: state.sort === "featured"
                ? ""
                : state.sort

        };

        Object.keys(preferences).forEach(
            function (key) {

                if (preferences[key]) {

                    url.searchParams.set(
                        key,
                        preferences[key]
                    );

                } else {

                    url.searchParams.delete(key);

                }

            }
        );

        try {

            window.history.replaceState(
                null,
                "",
                url.href
            );

        } catch (error) {

            console.warn(
                "Unable to update entertainment URL.",
                error
            );

        }

    }


    /* =====================================================
       05. DATABASE VALIDATION
       ===================================================== */

    function validateDatabase(data) {

        if (!Array.isArray(data)) {

            throw new Error(
                "Invalid entertainment database."
            );

        }

        const seenIds = new Set();

        const titles = data.filter(function (item) {

            if (
                !item ||
                typeof item.id !== "string" ||
                !item.id.trim() ||
                typeof item.title !== "string" ||
                !item.title.trim() ||
                !Object.prototype.hasOwnProperty.call(
                    CATEGORY_NAMES,
                    item.category
                ) ||
                typeof item.genre !== "string" ||
                !item.genre.trim() ||
                typeof item.description !== "string" ||
                typeof item.language !== "string" ||
                typeof item.audience !== "string" ||
                !Number.isFinite(item.duration) ||
                item.duration <= 0 ||
                seenIds.has(item.id)
            ) {

                return false;

            }

            seenIds.add(item.id);

            return true;

        });

        if (titles.length === 0) {

            throw new Error(
                "No valid entertainment titles found."
            );

        }

        if (titles.length !== data.length) {

            console.warn(
                "Some invalid entertainment entries were skipped."
            );

        }

        return titles;

    }


    /* =====================================================
       06. LOAD ENTERTAINMENT DATABASE
       ===================================================== */

    async function loadEntertainment() {

        if (state.loading) {
            return;
        }

        state.loading = true;

        state.ready = false;

        setHidden("entertainment-loading", false);

        setHidden("entertainment-error", true);

        setHidden("entertainment-interface", true);

        setFeaturedControlsDisabled(true);

        try {

            const response = await fetch(DATA_URL);

            if (!response.ok) {

                throw new Error(
                    "Unable to retrieve entertainment database."
                );

            }

            const data = await response.json();

            state.titles = validateDatabase(data);

            state.featured = state.titles.filter(
                function (item) {

                    return item.featured === true;

                }
            );

            if (state.featured.length === 0) {

                state.featured =
                    state.titles.slice(0, 4);

            }

            state.featuredIndex = 0;

            state.visibleCount = PAGE_SIZE;

            state.ready = true;

            populateGenreOptions();

            updateFilterControls();

            renderFeatured();

            renderCatalogue();

            setHidden(
                "entertainment-interface",
                false
            );

            updateURLPreferences();

        } catch (error) {

            console.error(
                "Velora entertainment database error:",
                error
            );

            state.titles = [];

            state.featured = [];

            state.ready = false;

            setHidden(
                "entertainment-error",
                false
            );

            setHidden(
                "entertainment-interface",
                true
            );

            setFeaturedControlsDisabled(true);

        } finally {

            state.loading = false;

            setHidden(
                "entertainment-loading",
                true
            );

        }

    }


    /* =====================================================
       07. FEATURED ENTERTAINMENT CONTROLS
       ===================================================== */

    function setFeaturedControlsDisabled(disabled) {

        [
            "featured-previous",
            "featured-next",
            "featured-details"
        ].forEach(function (id) {

            const button = $(id);

            if (button) {

                button.disabled = disabled;

            }

        });

    }

    function renderFeatured() {

        if (
            !state.ready ||
            state.featured.length === 0
        ) {

            return;

        }

        const item =
            state.featured[state.featuredIndex];

        const visual = document.querySelector(
            ".entertainment-featured-visual"
        );

        setTheme(visual, item.theme);

        setIcon(
            $("featured-icon"),
            item.icon
        );

        setText(
            "featured-title",
            item.title
        );

        setText(
            "featured-description",
            item.description
        );

        renderMeta(
            $("featured-meta"),
            [
                CATEGORY_NAMES[item.category],
                item.genre,
                formatDuration(item.duration)
            ]
        );

        setText(
            "featured-position",
            (state.featuredIndex + 1) +
            " / " +
            state.featured.length
        );

        setFeaturedControlsDisabled(false);

        const previous = $("featured-previous");

        const next = $("featured-next");

        if (previous) {

            previous.disabled =
                state.featured.length < 2;

        }

        if (next) {

            next.disabled =
                state.featured.length < 2;

        }

    }

    function changeFeatured(direction) {

        if (
            !state.ready ||
            state.featured.length < 2
        ) {

            return;

        }

        const total = state.featured.length;

        state.featuredIndex =

            (
                state.featuredIndex +
                direction +
                total
            ) % total;

        renderFeatured();

    }

    function initialiseFeaturedControls() {

        const previous = $("featured-previous");

        const next = $("featured-next");

        const details = $("featured-details");

        if (previous) {

            previous.addEventListener(
                "click",
                function () {

                    changeFeatured(-1);

                }
            );

        }

        if (next) {

            next.addEventListener(
                "click",
                function () {

                    changeFeatured(1);

                }
            );

        }

        if (details) {

            details.addEventListener(
                "click",
                function () {

                    if (!state.ready) {
                        return;
                    }

                    const item =
                        state.featured[
                            state.featuredIndex
                        ];

                    if (item) {

                        openDetails(item);

                    }

                }
            );

        }

    }


    /* =====================================================
       08. GENRE FILTER OPTIONS
       ===================================================== */

    function populateGenreOptions() {

        const select = $("entertainment-genre");

        if (!select) {
            return;
        }

        const categoryTitles = state.titles.filter(
            function (item) {

                return (
                    state.category === "all" ||
                    item.category === state.category
                );

            }
        );

        const genres = Array.from(

            new Set(

                categoryTitles.map(function (item) {

                    return item.genre;

                })

            )

        ).sort(function (a, b) {

            return a.localeCompare(b, "en");

        });

        if (
            state.genre !== "all" &&
            !genres.includes(state.genre)
        ) {

            state.genre = "all";

        }

        const fragment =
            document.createDocumentFragment();

        const allOption =
            document.createElement("option");

        allOption.value = "all";

        allOption.textContent = "All genres";

        fragment.appendChild(allOption);

        genres.forEach(function (genre) {

            const option =
                document.createElement("option");

            option.value = genre;

            option.textContent = genre;

            fragment.appendChild(option);

        });

        select.replaceChildren(fragment);

        select.value = state.genre;

    }


    /* =====================================================
       09. SEARCH AND FILTER LOGIC
       ===================================================== */

    function getFilteredTitles() {

        const searchTerms = normalise(state.search)

            .split(/\s+/)

            .filter(Boolean);

        const results = state.titles.filter(
            function (item) {

                const matchesCategory =

                    state.category === "all" ||
                    item.category === state.category;

                const matchesGenre =

                    state.genre === "all" ||
                    item.genre === state.genre;

                if (
                    !matchesCategory ||
                    !matchesGenre
                ) {

                    return false;

                }

                const searchableText = normalise(

                    [

                        item.id,

                        item.title,

                        item.category,

                        CATEGORY_NAMES[item.category],

                        item.genre,

                        item.language,

                        item.audience,

                        item.description

                    ].join(" ")

                );

                return searchTerms.every(
                    function (term) {

                        return searchableText.includes(
                            term
                        );

                    }
                );

            }
        );

        switch (state.sort) {

            case "title-asc":

                results.sort(function (a, b) {

                    return a.title.localeCompare(
                        b.title,
                        "en"
                    );

                });

                break;

            case "title-desc":

                results.sort(function (a, b) {

                    return b.title.localeCompare(
                        a.title,
                        "en"
                    );

                });

                break;

            case "duration-asc":

                results.sort(function (a, b) {

                    return (
                        a.duration - b.duration ||
                        a.title.localeCompare(b.title)
                    );

                });

                break;

            case "duration-desc":

                results.sort(function (a, b) {

                    return (
                        b.duration - a.duration ||
                        a.title.localeCompare(b.title)
                    );

                });

                break;

            default:

                results.sort(function (a, b) {

                    return (
                        Number(b.featured === true) -
                        Number(a.featured === true)
                    );

                });

                break;

        }

        return results;

    }


    /* =====================================================
       10. CREATE ENTERTAINMENT CARD
       ===================================================== */

    function createEntertainmentCard(item) {

        const template =
            $("entertainment-card-template");

        if (!template) {
            return null;
        }

        const card =
            template.content.cloneNode(true);

        const poster = card.querySelector(
            '[data-field="poster"]'
        );

        const icon = card.querySelector(
            '[data-field="icon"]'
        );

        const detailsButton = card.querySelector(
            '[data-field="details"]'
        );

        setTheme(
            poster,
            item.theme
        );

        setIcon(
            icon,
            item.icon
        );

        setField(
            card,
            "category",
            CATEGORY_NAMES[item.category]
        );

        setField(
            card,
            "poster-title",
            item.title
        );

        setField(
            card,
            "genre",
            item.genre
        );

        setField(
            card,
            "duration",
            formatDuration(item.duration)
        );

        setField(
            card,
            "title",
            item.title
        );

        setField(
            card,
            "description",
            item.description
        );

        setField(
            card,
            "language",
            item.language
        );

        if (detailsButton) {

            detailsButton.setAttribute(
                "aria-label",
                "View details for " + item.title
            );

            detailsButton.addEventListener(
                "click",
                function () {

                    openDetails(item);

                }
            );

        }

        return card;

    }


    /* =====================================================
       11. RENDER ENTERTAINMENT CATALOGUE
       ===================================================== */

    function renderCatalogue() {

        if (!state.ready) {
            return;
        }

        const grid = $("entertainment-grid");

        if (!grid) {
            return;
        }

        const filteredTitles =
            getFilteredTitles();

        const visibleTitles =
            filteredTitles.slice(
                0,
                state.visibleCount
            );

        const fragment =
            document.createDocumentFragment();

        visibleTitles.forEach(function (item) {

            const card =
                createEntertainmentCard(item);

            if (card) {

                fragment.appendChild(card);

            }

        });

        grid.replaceChildren(fragment);

        const hasResults =
            filteredTitles.length > 0;

        const hasFilters =

            state.category !== "all" ||
            state.genre !== "all" ||
            state.search.trim() !== "" ||
            state.sort !== "featured";

        setHidden(
            "entertainment-grid",
            !hasResults
        );

        setHidden(
            "entertainment-empty",
            hasResults
        );

        setHidden(
            "entertainment-reset",
            !hasFilters
        );

        setHidden(

            "entertainment-load-more-wrapper",

            visibleTitles.length >=
                filteredTitles.length

        );

        let resultText;

        if (!hasResults) {

            resultText = "No entertainment titles found";

        } else {

            resultText =

                "Showing " +

                visibleTitles.length +

                " of " +

                filteredTitles.length +

                (
                    filteredTitles.length === 1
                        ? " title"
                        : " titles"
                );

            if (
                filteredTitles.length !==
                state.titles.length
            ) {

                resultText +=

                    " (" +

                    state.titles.length +

                    " in the full collection)";

            }

        }

        setText(
            "entertainment-count",
            resultText
        );

        const loadMoreButton =
            $("entertainment-load-more");

        if (loadMoreButton) {

            const remaining =

                filteredTitles.length -
                visibleTitles.length;

            loadMoreButton.textContent =

                "Load more entertainment" +

                (
                    remaining > 0
                        ? " (" + remaining + " remaining)"
                        : ""
                );

        }

        updateFilterControls();

    }


    /* =====================================================
       12. UPDATE FILTER CONTROLS
       ===================================================== */

    function updateFilterControls() {

        const filterGroup =
            $("entertainment-filters");

        if (filterGroup) {

            const buttons =
                filterGroup.querySelectorAll(
                    "[data-category]"
                );

            buttons.forEach(function (button) {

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

        const searchInput =
            $("entertainment-search");

        const genreSelect =
            $("entertainment-genre");

        const sortSelect =
            $("entertainment-sort");

        if (
            searchInput &&
            searchInput.value !== state.search
        ) {

            searchInput.value = state.search;

        }

        if (genreSelect) {

            genreSelect.value = state.genre;

        }

        if (sortSelect) {

            sortSelect.value = state.sort;

        }

    }

    function applyFilters() {

        state.visibleCount = PAGE_SIZE;

        renderCatalogue();

        updateURLPreferences();

    }

    function selectCategory(category) {

        if (!validCategory(category)) {
            return;
        }

        state.category = category;

        populateGenreOptions();

        updateFilterControls();

        applyFilters();

    }

    function resetFilters() {

        state.category = "all";

        state.genre = "all";

        state.search = "";

        state.sort = "featured";

        state.visibleCount = PAGE_SIZE;

        populateGenreOptions();

        updateFilterControls();

        renderCatalogue();

        updateURLPreferences();

    }


    /* =====================================================
       13. CATALOGUE EVENT LISTENERS
       ===================================================== */

    function initialiseCatalogueControls() {

        const searchInput =
            $("entertainment-search");

        const genreSelect =
            $("entertainment-genre");

        const sortSelect =
            $("entertainment-sort");

        const filterGroup =
            $("entertainment-filters");

        const resetButton =
            $("entertainment-reset");

        const emptyResetButton =
            $("entertainment-empty-reset");

        const loadMoreButton =
            $("entertainment-load-more");

        const retryButton =
            $("entertainment-retry");


        /* Live search */

        if (searchInput) {

            searchInput.value = state.search;

            searchInput.addEventListener(
                "input",
                function () {

                    state.search =
                        searchInput.value.slice(0, 150);

                    applyFilters();

                }
            );

        }


        /* Genre selection */

        if (genreSelect) {

            genreSelect.addEventListener(
                "change",
                function () {

                    state.genre = genreSelect.value;

                    applyFilters();

                }
            );

        }


        /* Sorting */

        if (sortSelect) {

            sortSelect.value = state.sort;

            sortSelect.addEventListener(
                "change",
                function () {

                    if (
                        !VALID_SORTS.includes(
                            sortSelect.value
                        )
                    ) {

                        return;

                    }

                    state.sort = sortSelect.value;

                    applyFilters();

                }
            );

        }


        /* Category buttons */

        if (filterGroup) {

            filterGroup.addEventListener(
                "click",
                function (event) {

                    const button =
                        event.target.closest(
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


        /* Reset buttons */

        [
            resetButton,
            emptyResetButton
        ].forEach(function (button) {

            if (!button) {
                return;
            }

            button.addEventListener(
                "click",
                function () {

                    resetFilters();

                    if (searchInput) {

                        searchInput.focus();

                    }

                }
            );

        });


        /* Load more titles */

        if (loadMoreButton) {

            loadMoreButton.addEventListener(
                "click",
                function () {

                    if (!state.ready) {
                        return;
                    }

                    const previousCount =
                        state.visibleCount;

                    state.visibleCount += PAGE_SIZE;

                    renderCatalogue();

                    const grid =
                        $("entertainment-grid");

                    if (grid) {

                        const cards =
                            grid.querySelectorAll(
                                ".entertainment-card"
                            );

                        const firstNewCard =
                            cards[previousCount];

                        if (firstNewCard) {

                            const button =
                                firstNewCard.querySelector(
                                    '[data-field="details"]'
                                );

                            if (button) {

                                button.focus({
                                    preventScroll: true
                                });

                                firstNewCard.scrollIntoView({
                                    block: "nearest"
                                });

                            }

                        }

                    }

                }
            );

        }


        /* Retry database loading */

        if (retryButton) {

            retryButton.addEventListener(
                "click",
                loadEntertainment
            );

        }

    }


    /* =====================================================
       14. ENTERTAINMENT DETAILS DIALOG
       ===================================================== */

    function openDetails(item) {

        const dialog =
            $("entertainment-dialog");

        if (!dialog || !item) {
            return;
        }

        state.previousFocus =
            document.activeElement;

        setTheme(
            $("entertainment-dialog-poster"),
            item.theme
        );

        setIcon(
            $("entertainment-dialog-icon"),
            item.icon
        );

        setText(
            "entertainment-dialog-category",
            CATEGORY_NAMES[item.category]
        );

        setText(
            "entertainment-dialog-title",
            item.title
        );

        setText(
            "entertainment-dialog-description",
            item.description
        );

        setText(
            "entertainment-dialog-genre",
            item.genre
        );

        setText(
            "entertainment-dialog-duration",
            formatDuration(item.duration)
        );

        setText(
            "entertainment-dialog-language",
            item.language
        );

        setText(
            "entertainment-dialog-audience",
            item.audience
        );

        renderMeta(
            $("entertainment-dialog-meta"),
            [
                item.genre,
                formatDuration(item.duration),
                item.language
            ]
        );

        if (!dialog.open) {

            dialog.showModal();

        }

        dialog.scrollTop = 0;

        const closeButton =
            $("entertainment-dialog-close");

        if (closeButton) {

            closeButton.focus();

        }

    }

    function closeDetails() {

        const dialog =
            $("entertainment-dialog");

        if (dialog && dialog.open) {

            dialog.close();

        }

    }

    function initialiseDialog() {

        const dialog =
            $("entertainment-dialog");

        const closeButton =
            $("entertainment-dialog-close");

        const doneButton =
            $("entertainment-dialog-done");

        if (!dialog) {
            return;
        }

        if (closeButton) {

            closeButton.addEventListener(
                "click",
                closeDetails
            );

        }

        if (doneButton) {

            doneButton.addEventListener(
                "click",
                closeDetails
            );

        }


        /* Close when clicking outside the dialog */

        dialog.addEventListener(
            "click",
            function (event) {

                if (event.target !== dialog) {
                    return;
                }

                const rect =
                    dialog.getBoundingClientRect();

                const outside =

                    event.clientX < rect.left ||

                    event.clientX > rect.right ||

                    event.clientY < rect.top ||

                    event.clientY > rect.bottom;

                if (outside) {

                    closeDetails();

                }

            }
        );


        /* Restore focus after closing */

        dialog.addEventListener(
            "close",
            function () {

                if (
                    state.previousFocus &&
                    state.previousFocus.isConnected &&
                    typeof state.previousFocus.focus ===
                        "function"
                ) {

                    state.previousFocus.focus();

                }

                state.previousFocus = null;

            }
        );

    }


    /* =====================================================
       15. QUICK CATALOGUE LINKS
       ===================================================== */

    function initialiseQuickLinks() {

        const searchLinks =
            document.querySelectorAll(
                "[data-entertainment-search]"
            );

        const categoryLinks =
            document.querySelectorAll(
                "[data-entertainment-category]"
            );


        /* Malaysian-inspired entertainment */

        searchLinks.forEach(function (link) {

            link.addEventListener(
                "click",
                function () {

                    state.category = "all";

                    state.genre = "all";

                    state.sort = "featured";

                    state.search =

                        String(
                            link.dataset.entertainmentSearch ||
                            ""
                        ).slice(0, 150);

                    populateGenreOptions();

                    updateFilterControls();

                    applyFilters();

                }
            );

        });


        /* Children's entertainment */

        categoryLinks.forEach(function (link) {

            link.addEventListener(
                "click",
                function () {

                    const category =
                        link.dataset.entertainmentCategory;

                    if (!validCategory(category)) {
                        return;
                    }

                    state.search = "";

                    state.genre = "all";

                    state.sort = "featured";

                    selectCategory(category);

                }
            );

        });

    }


    /* =====================================================
       16. FAQ ACCORDION
       ===================================================== */

    function initialiseFAQ() {

        const groups =
            document.querySelectorAll(
                ".experience-faq-list"
            );

        groups.forEach(function (group) {

            const items =
                group.querySelectorAll(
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

        const navigation =
            document.querySelector(
                ".experience-navigation-inner"
            );

        if (!navigation) {
            return;
        }

        const activeLink =
            navigation.querySelector(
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
            document.body.dataset.experience !==
            "entertainment"
        ) {

            return;

        }

        readURLPreferences();

        initialiseFeaturedControls();

        initialiseCatalogueControls();

        initialiseDialog();

        initialiseQuickLinks();

        initialiseFAQ();

        initialiseExperienceNavigation();

        updateFilterControls();

        loadEntertainment();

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
   END OF INFLIGHT ENTERTAINMENT CONTROLLER
   ========================================================= */
