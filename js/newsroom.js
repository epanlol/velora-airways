
/* =========================================================
   VELORA AIRWAYS
   NEWSROOM PAGE CONTROLLER
   ========================================================= */

(function () {

    "use strict";


    /* =====================================================
       01. CONFIGURATION
       ===================================================== */

    const CONFIG = Object.freeze({

        dataUrl: "data/news.json",

        articlesPerPage: 6,

        articlePage: "news-article.html",

        locale: "en-GB",

        defaultCategory: "all",

        defaultYear: "all",

        defaultSort: "newest"

    });


    /* =====================================================
       02. APPLICATION STATE
       ===================================================== */

    const state = {

        articles: [],

        categories: {},

        featuredArticle: null,

        filteredArticles: [],

        category: CONFIG.defaultCategory,

        year: CONFIG.defaultYear,

        sort: CONFIG.defaultSort,

        search: "",

        visibleCount: CONFIG.articlesPerPage,

        loading: false,

        loaded: false,

        error: null

    };

    const elements = {};

    let searchTimer = null;

    let copyTimer = null;


    /* =====================================================
       03. DOM UTILITIES
       ===================================================== */

    function findElement(...selectors) {

        for (const selector of selectors) {

            const element = document.querySelector(selector);

            if (element) {

                return element;

            }

        }

        return null;

    }


    function setHidden(element, hidden) {

        if (element) {

            element.hidden = Boolean(hidden);

        }

    }


    function setText(element, value) {

        if (element) {

            element.textContent = String(value);

        }

    }


    function createElement(tag, className, text) {

        const element = document.createElement(tag);

        if (className) {

            element.className = className;

        }

        if (text !== undefined) {

            element.textContent = String(text);

        }

        return element;

    }


    function createIcon(name, size = "sm") {

        const namespace = "http://www.w3.org/2000/svg";

        const svg = document.createElementNS(namespace, "svg");

        const use = document.createElementNS(namespace, "use");

        svg.setAttribute(
            "class",
            size ? `icon icon-${size}` : "icon"
        );

        svg.setAttribute("aria-hidden", "true");

        svg.setAttribute("focusable", "false");

        use.setAttribute(
            "href",
            `assets/icons/icons.svg#${name}`
        );

        svg.appendChild(use);

        return svg;

    }


    function normalise(value) {

        return String(value || "")
            .trim()
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "");

    }


    function getArticleUrl(article) {

        return `${CONFIG.articlePage}?id=${
            encodeURIComponent(article.id)
        }`;

    }


    function formatDate(date) {

        const parsedDate = new Date(`${date}T12:00:00Z`);

        if (Number.isNaN(parsedDate.getTime())) {

            return date;

        }

        return new Intl.DateTimeFormat(CONFIG.locale, {

            day: "numeric",

            month: "long",

            year: "numeric",

            timeZone: "UTC"

        }).format(parsedDate);

    }


    /* =====================================================
       04. CACHE PAGE ELEMENTS
       ===================================================== */

    function cacheElements() {

        elements.featured = findElement(

            "#news-featured-card",

            "#news-featured",

            ".newsroom-featured-card"

        );

        elements.featuredLoading = findElement(

            "#news-featured-loading"

        );

        elements.featuredUnavailable = findElement(

            "#news-featured-unavailable"

        );

        elements.grid = findElement(

            "#news-article-grid",

            "#news-grid",

            "#newsroom-article-grid",

            ".newsroom-article-grid"

        );

        elements.search = findElement(

            "#news-search",

            "#newsroom-search",

            ".newsroom-search-group input",

            ".newsroom-filter-panel input[type='search']"

        );

        elements.year = findElement(

            "#news-year",

            "#news-year-filter",

            "#newsroom-year",

            ".newsroom-filter-panel select[name='year']",

            ".newsroom-filter-panel select[id*='year']"

        );

        elements.sort = findElement(

            "#news-sort",

            "#news-sort-order",

            "#newsroom-sort",

            ".newsroom-filter-panel select[name='sort']",

            ".newsroom-filter-panel select[id*='sort']"

        );

        elements.filters = Array.from(

            document.querySelectorAll(

                ".newsroom-category-filters button, " +

                "[data-news-filter], " +

                "[data-news-category], " +

                "[data-newsroom-filter]"

            )

        );

        elements.resultCount = findElement(

            "#news-result-count",

            "#news-results-count",

            "#newsroom-result-count",

            ".newsroom-results-toolbar p"

        );

        elements.reset = findElement(

            "#news-reset",

            "#news-reset-filters",

            "#newsroom-reset",

            ".newsroom-reset-button"

        );

        elements.emptyReset = findElement(

            "#news-empty-reset",

            "#news-empty button"

        );

        elements.loading = findElement(

            "#news-loading"

        );

        elements.empty = findElement(

            "#news-empty"

        );

        elements.error = findElement(

            "#news-error"

        );

        elements.retry = findElement(

            "#news-retry",

            "#news-retry-button",

            "#news-error button"

        );

        elements.loadMore = findElement(

            "#news-load-more",

            "#news-load-more-container",

            ".newsroom-load-more"

        );

        elements.loadMoreButton = findElement(

            "#news-load-more-button",

            "#news-load-more-btn",

            ".newsroom-load-more button",

            "button#news-load-more"

        );

        elements.progress = findElement(

            "#news-progress",

            "#news-results-progress",

            ".newsroom-results-progress"

        );

        elements.progressText = findElement(

            "#news-progress-text",

            "#news-visible-count",

            ".newsroom-load-more p"

        );

        elements.colourButtons = Array.from(

            document.querySelectorAll(

                ".newsroom-colour-card"

            )

        );

        elements.copyStatus = findElement(

            "#news-copy-status",

            "#newsroom-copy-status",

            ".newsroom-copy-status"

        );

        elements.faq = findElement(

            "#newsroom-faq"

        );

    }


    /* =====================================================
       05. VALIDATE NEWS DATABASE
       ===================================================== */

    function validateDatabase(database) {

        if (!database || typeof database !== "object") {

            throw new Error("Invalid news database.");

        }

        if (database.simulation !== true) {

            throw new Error("Invalid simulation configuration.");

        }

        if (!Array.isArray(database.articles)) {

            throw new Error("The news database contains no article list.");

        }

        if (!database.categories) {

            throw new Error("Article categories are unavailable.");

        }

        const usedIds = new Set();

        const validArticles = database.articles.filter(article => {

            if (!article || typeof article !== "object") {

                return false;

            }

            const requiredFields = [

                "id",

                "title",

                "category",

                "date",

                "description",

                "image",

                "imageAlt"

            ];

            const hasRequiredFields = requiredFields.every(field => {

                return typeof article[field] === "string" &&

                    article[field].trim().length > 0;

            });

            if (!hasRequiredFields) {

                return false;

            }

            if (usedIds.has(article.id)) {

                return false;

            }

            if (!/^[a-z0-9-]+$/.test(article.id)) {

                return false;

            }

            if (!Object.prototype.hasOwnProperty.call(

                database.categories,

                article.category

            )) {

                return false;

            }

            if (!/^\d{4}-\d{2}-\d{2}$/.test(article.date)) {

                return false;

            }

            const date = new Date(`${article.date}T12:00:00Z`);

            if (Number.isNaN(date.getTime())) {

                return false;

            }

            if (date.toISOString().slice(0, 10) !== article.date) {

                return false;

            }

            if (!/^assets\/images\/[a-z0-9/_-]+\.webp$/i.test(

                article.image

            )) {

                return false;

            }

            if (!Array.isArray(article.content)) {

                return false;

            }

            usedIds.add(article.id);

            return true;

        });

        if (validArticles.length === 0) {

            throw new Error("No valid news articles were found.");

        }

        return {

            categories: database.categories,

            articles: validArticles

        };

    }


    /* =====================================================
       06. LOADING AND ERROR STATES
       ===================================================== */

    function showLoading() {

        state.loading = true;

        state.error = null;

        setHidden(elements.loading, false);

        setHidden(elements.featuredLoading, false);

        setHidden(elements.featured, true);

        setHidden(elements.featuredUnavailable, true);

        setHidden(elements.grid, true);

        setHidden(elements.empty, true);

        setHidden(elements.error, true);

        setHidden(elements.loadMore, true);

        setText(

            elements.resultCount,

            "Loading announcements..."

        );

        if (elements.grid) {

            elements.grid.setAttribute("aria-busy", "true");

        }

    }


    function showError(error) {

        state.loading = false;

        state.loaded = false;

        state.error = error.message;

        setHidden(elements.loading, true);

        setHidden(elements.featuredLoading, true);

        setHidden(elements.featured, true);

        setHidden(elements.featuredUnavailable, false);

        setHidden(elements.grid, true);

        setHidden(elements.empty, true);

        setHidden(elements.error, false);

        setHidden(elements.loadMore, true);

        setText(

            elements.resultCount,

            "Announcements are currently unavailable."

        );

        if (elements.grid) {

            elements.grid.setAttribute("aria-busy", "false");

        }

        console.error(

            "[Velora Newsroom]",

            error

        );

    }


    /* =====================================================
       07. LOAD NEWS ARTICLES
       ===================================================== */

    async function loadNews() {

        if (state.loading) {

            return;

        }

        showLoading();

        try {

            const response = await fetch(CONFIG.dataUrl);

            if (!response.ok) {

                throw new Error(

                    `Unable to load news database (${response.status}).`

                );

            }

            const database = await response.json();

            const validated = validateDatabase(database);

            state.articles = validated.articles;

            state.categories = validated.categories;

            state.featuredArticle = selectFeaturedArticle();

            state.loaded = true;

            state.loading = false;

            state.error = null;

            populateYears();

            restoreUrlState();

            updateControls();

            renderFeaturedArticle();

            applyFilters();

            setHidden(elements.loading, true);

            setHidden(elements.error, true);

            if (elements.grid) {

                elements.grid.setAttribute("aria-busy", "false");

            }

            document.dispatchEvent(

                new CustomEvent("velora:newsroom-ready", {

                    detail: {

                        articleCount: state.articles.length,

                        featuredArticle: state.featuredArticle?.id || null,

                        simulation: true

                    }

                })

            );

        } catch (error) {

            showError(error);

        }

    }


    /* =====================================================
       08. FEATURED ARTICLE
       ===================================================== */

    function selectFeaturedArticle() {

        const featured = state.articles

            .filter(article => article.featured === true)

            .sort((a, b) => b.date.localeCompare(a.date));

        if (featured.length > 0) {

            return featured[0];

        }

        return [...state.articles]

            .sort((a, b) => b.date.localeCompare(a.date))[0] || null;

    }


    function createArticleImage(article, eager = false) {

        const image = document.createElement("img");

        image.src = article.image;

        image.alt = article.imageAlt;

        image.loading = eager ? "eager" : "lazy";

        image.decoding = "async";

        image.addEventListener("error", function () {

            image.hidden = true;

        }, { once: true });

        return image;

    }


    function createCategoryBadge(article) {

        const badge = createElement(

            "span",

            "newsroom-category",

            state.categories[article.category] || article.category

        );

        badge.dataset.category = article.category;

        return badge;

    }


    function createArticleMetadata(article) {

        const metadata = createElement(

            "div",

            "newsroom-article-meta"

        );

        const category = createCategoryBadge(article);

        const date = createElement(

            "time",

            "",

            formatDate(article.date)

        );

        date.dateTime = article.date;

        metadata.append(category, date);

        return metadata;

    }


    function createReadingTime(article) {

        const readingTime = createElement(

            "span",

            "newsroom-reading-time"

        );

        const minutes = Math.max(

            1,

            Number(article.readingTime) || 2

        );

        readingTime.append(

            createIcon("clock"),

            document.createTextNode(`${minutes} min read`)

        );

        return readingTime;

    }


    function renderFeaturedArticle() {

        setHidden(elements.featuredLoading, true);

        const article = state.featuredArticle;

        if (!article || !elements.featured) {

            setHidden(elements.featuredUnavailable, true);

            return;

        }

        const imageContainer = createElement(

            "div",

            "newsroom-featured-image"

        );

        const featuredLabel = createElement(

            "span",

            "newsroom-featured-label",

            "Featured announcement"

        );

        imageContainer.append(

            createArticleImage(article, true),

            featuredLabel

        );

        const content = createElement(

            "div",

            "newsroom-featured-content"

        );

        const title = createElement(

            "h3",

            "",

            article.title

        );

        const description = createElement(

            "p",

            "",

            article.description

        );

        const footer = createElement(

            "div",

            "newsroom-featured-footer"

        );

        const link = createElement(

            "a",

            "btn btn-primary",

            "Read full announcement"

        );

        link.href = getArticleUrl(article);

        link.appendChild(createIcon("arrow-right"));

        footer.append(

            link,

            createReadingTime(article)

        );

        content.append(

            createArticleMetadata(article),

            title,

            description,

            footer

        );

        elements.featured.classList.add(

            "newsroom-featured-card"

        );

        elements.featured.replaceChildren(

            imageContainer,

            content

        );

        setHidden(elements.featured, false);

        setHidden(elements.featuredUnavailable, true);

    }


    /* =====================================================
       09. PUBLICATION YEAR FILTER
       ===================================================== */

    function populateYears() {

        if (!elements.year) {

            return;

        }

        const years = Array.from(

            new Set(

                state.articles.map(article => article.date.slice(0, 4))

            )

        ).sort((a, b) => Number(b) - Number(a));

        elements.year.replaceChildren();

        const allOption = createElement(

            "option",

            "",

            "All years"

        );

        allOption.value = "all";

        elements.year.appendChild(allOption);

        years.forEach(year => {

            const option = createElement(

                "option",

                "",

                year

            );

            option.value = year;

            elements.year.appendChild(option);

        });

    }


    /* =====================================================
       10. CATEGORY FILTER UTILITIES
       ===================================================== */

    function getButtonCategory(button) {

        let value =

            button.dataset.newsFilter ||

            button.dataset.newsCategory ||

            button.dataset.newsroomFilter ||

            button.dataset.category ||

            button.dataset.filter ||

            button.value ||

            button.textContent;

        value = normalise(value);

        if (

            value === "all articles" ||

            value === "all announcements" ||

            value === "all categories"

        ) {

            return "all";

        }

        if (value === "velora horizon") {

            return "horizon";

        }

        if (value === "route network") {

            return "network";

        }

        return value;

    }


    function isValidCategory(category) {

        return category === "all" ||

            Object.prototype.hasOwnProperty.call(

                state.categories,

                category

            );

    }


    function isValidYear(year) {

        return year === "all" ||

            state.articles.some(article => {

                return article.date.startsWith(`${year}-`);

            });

    }


    /* =====================================================
       11. URL STATE MANAGEMENT
       ===================================================== */

    function restoreUrlState() {

        const params = new URLSearchParams(

            window.location.search

        );

        const category = normalise(

            params.get("category") || "all"

        );

        const year = params.get("year") || "all";

        const sort = params.get("sort") || "newest";

        const search = params.get("q") ||

            params.get("search") || "";

        state.category = isValidCategory(category)

            ? category

            : "all";

        state.year = isValidYear(year)

            ? year

            : "all";

        state.sort = sort === "oldest"

            ? "oldest"

            : "newest";

        state.search = search.trim().slice(0, 150);

        state.visibleCount = CONFIG.articlesPerPage;

    }


    function updateUrlState() {

        const url = new URL(window.location.href);

        const params = url.searchParams;

        params.delete("search");

        if (state.category !== "all") {

            params.set("category", state.category);

        } else {

            params.delete("category");

        }

        if (state.year !== "all") {

            params.set("year", state.year);

        } else {

            params.delete("year");

        }

        if (state.sort !== "newest") {

            params.set("sort", state.sort);

        } else {

            params.delete("sort");

        }

        if (state.search) {

            params.set("q", state.search);

        } else {

            params.delete("q");

        }

        try {

            window.history.replaceState(

                window.history.state,

                "",

                url.toString()

            );

        } catch (error) {

            console.warn(

                "[Velora Newsroom] Unable to update URL.",

                error

            );

        }

    }


    /* =====================================================
       12. SYNCHRONISE FILTER CONTROLS
       ===================================================== */

    function updateControls() {

        if (elements.search) {

            elements.search.value = state.search;

        }

        if (elements.year) {

            elements.year.value = state.year;

        }

        if (elements.sort) {

            const matchingOption = Array.from(

                elements.sort.options

            ).find(option => {

                const value = normalise(

                    `${option.value} ${option.textContent}`

                );

                return state.sort === "oldest"

                    ? /oldest|ascending|asc\b/.test(value)

                    : /newest|latest|descending|desc\b/.test(value);

            });

            if (matchingOption) {

                elements.sort.value = matchingOption.value;

            }

        }

        elements.filters.forEach(button => {

            const active =

                getButtonCategory(button) === state.category;

            button.classList.toggle(

                "is-active",

                active

            );

            button.setAttribute(

                "aria-pressed",

                String(active)

            );

        });

        if (elements.reset) {

            elements.reset.disabled =

                state.category === "all" &&

                state.year === "all" &&

                state.sort === "newest" &&

                state.search === "";

        }

    }


    /* =====================================================
       13. SEARCH AND FILTER ARTICLES
       ===================================================== */

    function matchesSearch(article, search) {

        if (!search) {

            return true;

        }

        const tags = Array.isArray(article.tags)

            ? article.tags.join(" ")

            : "";

        const content = Array.isArray(article.content)

            ? article.content.map(section => {

                return [

                    section.heading || "",

                    Array.isArray(section.paragraphs)

                        ? section.paragraphs.join(" ")

                        : ""

                ].join(" ");

            }).join(" ")

            : "";

        const searchableText = normalise([

            article.title,

            article.description,

            article.category,

            state.categories[article.category],

            article.date,

            article.location,

            tags,

            content

        ].join(" "));

        const terms = normalise(search)

            .split(/\s+/)

            .filter(Boolean);

        return terms.every(term => {

            return searchableText.includes(term);

        });

    }


    function applyFilters() {

        if (!state.loaded) {

            return;

        }

        let articles = [...state.articles];

        if (state.category !== "all") {

            articles = articles.filter(article => {

                return article.category === state.category;

            });

        }

        if (state.year !== "all") {

            articles = articles.filter(article => {

                return article.date.startsWith(`${state.year}-`);

            });

        }

        if (state.search) {

            articles = articles.filter(article => {

                return matchesSearch(article, state.search);

            });

        }

        articles.sort((a, b) => {

            const comparison = state.sort === "oldest"

                ? a.date.localeCompare(b.date)

                : b.date.localeCompare(a.date);

            return comparison || a.title.localeCompare(b.title);

        });

        state.filteredArticles = articles;

        renderArticles();

        updateControls();

        updateUrlState();

    }


    /* =====================================================
       14. CREATE ARTICLE CARDS
       ===================================================== */

    function createArticleCard(article) {

        const card = createElement(

            "article",

            "newsroom-article-card"

        );

        card.dataset.articleId = article.id;

        card.dataset.category = article.category;

        const url = getArticleUrl(article);

        const imageLink = createElement(

            "a",

            "newsroom-article-image-link"

        );

        imageLink.href = url;

        imageLink.setAttribute(

            "aria-label",

            `Read: ${article.title}`

        );

        const imageContainer = createElement(

            "div",

            "newsroom-article-image"

        );

        imageContainer.appendChild(

            createArticleImage(article)

        );

        imageLink.appendChild(imageContainer);

        const content = createElement(

            "div",

            "newsroom-article-content"

        );

        const heading = createElement("h3");

        const titleLink = createElement(

            "a",

            "",

            article.title

        );

        titleLink.href = url;

        heading.appendChild(titleLink);

        const description = createElement(

            "p",

            "",

            article.description

        );

        const footer = createElement(

            "div",

            "newsroom-article-footer"

        );

        const readLink = createElement(

            "a",

            "newsroom-read-link",

            "Read announcement"

        );

        readLink.href = url;

        readLink.setAttribute(

            "aria-label",

            `Read announcement: ${article.title}`

        );

        readLink.appendChild(

            createIcon("arrow-right")

        );

        footer.append(

            readLink,

            createReadingTime(article)

        );

        content.append(

            createArticleMetadata(article),

            heading,

            description,

            footer

        );

        card.append(

            imageLink,

            content

        );

        return card;

    }


    /* =====================================================
       15. RENDER ARTICLE RESULTS
       ===================================================== */

    function renderArticles() {

        if (!elements.grid) {

            return;

        }

        const total = state.filteredArticles.length;

        const visible = Math.min(

            state.visibleCount,

            total

        );

        const articles = state.filteredArticles.slice(

            0,

            visible

        );

        const fragment = document.createDocumentFragment();

        articles.forEach(article => {

            fragment.appendChild(

                createArticleCard(article)

            );

        });

        elements.grid.replaceChildren(fragment);

        setHidden(elements.loading, true);

        setHidden(elements.error, true);

        setHidden(elements.grid, total === 0);

        setHidden(elements.empty, total !== 0);

        if (total === 0) {

            setText(

                elements.resultCount,

                "No announcements match your filters."

            );

        } else {

            const noun = total === 1

                ? "announcement"

                : "announcements";

            setText(

                elements.resultCount,

                `${total} ${noun} found`

            );

        }

        updatePagination();

    }


    /* =====================================================
       16. LOAD MORE PAGINATION
       ===================================================== */

    function updatePagination() {

        const total = state.filteredArticles.length;

        const visible = Math.min(

            state.visibleCount,

            total

        );

        setHidden(

            elements.loadMore,

            total === 0

        );

        setText(

            elements.progressText,

            `Showing ${visible} of ${total} announcements`

        );

        if (elements.progress) {

            elements.progress.max = Math.max(total, 1);

            elements.progress.value = visible;

            elements.progress.setAttribute(

                "aria-label",

                `Showing ${visible} of ${total} announcements`

            );

        }

        if (elements.loadMoreButton) {

            const complete = visible >= total;

            elements.loadMoreButton.disabled = complete;

            setHidden(

                elements.loadMoreButton,

                complete

            );

        }

    }


    function loadMoreArticles() {

        if (

            !state.loaded ||

            state.visibleCount >= state.filteredArticles.length

        ) {

            return;

        }

        const previousCount = Math.min(

            state.visibleCount,

            state.filteredArticles.length

        );

        state.visibleCount += CONFIG.articlesPerPage;

        const newArticles = state.filteredArticles.slice(

            previousCount,

            state.visibleCount

        );

        if (elements.grid) {

            const fragment = document.createDocumentFragment();

            newArticles.forEach(article => {

                fragment.appendChild(

                    createArticleCard(article)

                );

            });

            elements.grid.appendChild(fragment);

        }

        updatePagination();

        if (elements.grid) {

            const firstNewCard =

                elements.grid.children[previousCount];

            const firstLink = firstNewCard?.querySelector("a");

            if (firstLink) {

                firstLink.focus({

                    preventScroll: true

                });

            }

        }

    }


    /* =====================================================
       17. RESET FILTERS
       ===================================================== */

    function resetFilters() {

        window.clearTimeout(searchTimer);

        state.category = "all";

        state.year = "all";

        state.sort = "newest";

        state.search = "";

        state.visibleCount = CONFIG.articlesPerPage;

        updateControls();

        applyFilters();

    }


    /* =====================================================
       18. FILTER EVENT LISTENERS
       ===================================================== */

    function bindFilterEvents() {

        if (elements.search) {

            elements.search.addEventListener(

                "input",

                function () {

                    window.clearTimeout(searchTimer);

                    searchTimer = window.setTimeout(() => {

                        state.search = elements.search.value

                            .trim()

                            .slice(0, 150);

                        state.visibleCount = CONFIG.articlesPerPage;

                        applyFilters();

                    }, 180);

                }

            );

            const form = elements.search.closest("form");

            if (form) {

                form.addEventListener("submit", function (event) {

                    event.preventDefault();

                    window.clearTimeout(searchTimer);

                    state.search = elements.search.value

                        .trim()

                        .slice(0, 150);

                    state.visibleCount = CONFIG.articlesPerPage;

                    applyFilters();

                });

            }

        }

        if (elements.year) {

            elements.year.addEventListener(

                "change",

                function () {

                    state.year = isValidYear(elements.year.value)

                        ? elements.year.value

                        : "all";

                    state.visibleCount = CONFIG.articlesPerPage;

                    applyFilters();

                }

            );

        }

        if (elements.sort) {

            elements.sort.addEventListener(

                "change",

                function () {

                    const selectedOption =

                        elements.sort.selectedOptions[0];

                    const value = normalise(

                        `${elements.sort.value} ${
                            selectedOption?.textContent || ""
                        }`

                    );

                    state.sort = /oldest|ascending|asc\b/.test(value)

                        ? "oldest"

                        : "newest";

                    state.visibleCount = CONFIG.articlesPerPage;

                    applyFilters();

                }

            );

        }

        elements.filters.forEach(button => {

            button.addEventListener("click", function (event) {

                event.preventDefault();

                const category = getButtonCategory(button);

                if (!isValidCategory(category)) {

                    return;

                }

                state.category = category;

                state.visibleCount = CONFIG.articlesPerPage;

                applyFilters();

            });

        });

        if (elements.reset) {

            elements.reset.addEventListener(

                "click",

                function (event) {

                    event.preventDefault();

                    resetFilters();

                }

            );

        }

        if (elements.emptyReset) {

            elements.emptyReset.addEventListener(

                "click",

                function (event) {

                    event.preventDefault();

                    resetFilters();

                    elements.search?.focus();

                }

            );

        }

        if (elements.loadMoreButton) {

            elements.loadMoreButton.addEventListener(

                "click",

                function (event) {

                    event.preventDefault();

                    loadMoreArticles();

                }

            );

        }

        if (elements.retry) {

            elements.retry.addEventListener(

                "click",

                function (event) {

                    event.preventDefault();

                    loadNews();

                }

            );

        }

        window.addEventListener("popstate", function () {

            if (!state.loaded) {

                return;

            }

            restoreUrlState();

            updateControls();

            applyFilters();

        });

    }


    /* =====================================================
       19. CLIPBOARD UTILITIES
       ===================================================== */

    function fallbackCopy(text) {

        const textarea = document.createElement("textarea");

        const previousFocus = document.activeElement;

        textarea.value = text;

        textarea.setAttribute("readonly", "");

        textarea.style.position = "fixed";

        textarea.style.left = "-9999px";

        textarea.style.top = "0";

        document.body.appendChild(textarea);

        textarea.select();

        textarea.setSelectionRange(

            0,

            textarea.value.length

        );

        let copied = false;

        try {

            copied = document.execCommand("copy");

        } catch (error) {

            copied = false;

        } finally {

            textarea.remove();

            previousFocus?.focus();

        }

        if (!copied) {

            throw new Error("Clipboard access unavailable.");

        }

    }


    async function copyText(text) {

        if (

            navigator.clipboard &&

            typeof navigator.clipboard.writeText === "function"

        ) {

            try {

                await navigator.clipboard.writeText(text);

                return;

            } catch (error) {

                // Use the compatibility fallback.

            }

        }

        fallbackCopy(text);

    }


    /* =====================================================
       20. BRAND COLOUR PALETTE
       ===================================================== */

    function getColourCode(button) {

        const value =

            button.dataset.colour ||

            button.dataset.color ||

            button.dataset.hex ||

            button.dataset.copyColour ||

            button.dataset.copyColor ||

            button.dataset.copy ||

            button.textContent;

        const match = String(value).match(

            /#[0-9a-f]{6}\b/i

        );

        return match ? match[0].toUpperCase() : null;

    }


    function resetColourButtons() {

        elements.colourButtons.forEach(button => {

            button.classList.remove("is-copied");

            const action = button.querySelector(

                ".newsroom-colour-action"

            );

            if (action) {

                action.textContent =

                    action.dataset.originalText || "Click to copy";

            }

        });

    }


    function bindColourPalette() {

        elements.colourButtons.forEach(button => {

            const action = button.querySelector(

                ".newsroom-colour-action"

            );

            if (action) {

                action.dataset.originalText = action.textContent;

            }

            button.addEventListener("click", async function () {

                const code = getColourCode(button);

                if (!code) {

                    return;

                }

                window.clearTimeout(copyTimer);

                resetColourButtons();

                try {

                    await copyText(code);

                    button.classList.add("is-copied");

                    if (action) {

                        action.textContent = "Copied!";

                    }

                    if (elements.copyStatus) {

                        elements.copyStatus.classList.remove(

                            "is-error"

                        );

                    }

                    setText(

                        elements.copyStatus,

                        `${code} copied to your clipboard.`

                    );

                } catch (error) {

                    if (elements.copyStatus) {

                        elements.copyStatus.classList.add(

                            "is-error"

                        );

                    }

                    setText(

                        elements.copyStatus,

                        `Unable to copy automatically. Colour code: ${code}`

                    );

                }

                copyTimer = window.setTimeout(() => {

                    resetColourButtons();

                    setText(elements.copyStatus, "");

                }, 3000);

            });

        });

        if (elements.copyStatus) {

            elements.copyStatus.setAttribute(

                "aria-live",

                "polite"

            );

        }

    }


    /* =====================================================
       21. CORPORATE FACTS
       ===================================================== */

    async function loadCorporateFacts() {

        try {

            const responses = await Promise.all([

                fetch("data/airports.json"),

                fetch("data/aircraft.json")

            ]);

            if (responses.some(response => !response.ok)) {

                throw new Error("Corporate data unavailable.");

            }

            const [airports, aircraft] = await Promise.all(

                responses.map(response => response.json())

            );

            if (

                !Array.isArray(airports) ||

                !Array.isArray(aircraft)

            ) {

                return;

            }

            const destinations = airports.filter(airport => {

                return airport.code !== "KUL" && !airport.hub;

            });

            const fleetCount = aircraft.reduce((total, item) => {

                return total + (Number(item.fleetCount) || 0);

            }, 0);

            const regionCount = new Set(

                destinations.map(airport => airport.region)

            ).size;

            const facts = {

                fleet: fleetCount,

                aircraft: fleetCount,

                destinations: destinations.length,

                regions: regionCount,

                "aircraft-types": aircraft.length,

                cabins: 4,

                founded: 2010,

                established: 2010,

                hub: "Kuala Lumpur (KUL)"

            };

            document.querySelectorAll(

                "[data-news-fact], " +

                "[data-newsroom-fact], " +

                ".newsroom-fact [data-fact]"

            ).forEach(element => {

                const key =

                    element.dataset.newsFact ||

                    element.dataset.newsroomFact ||

                    element.dataset.fact;

                if (

                    Object.prototype.hasOwnProperty.call(facts, key)

                ) {

                    setText(element, facts[key]);

                }

            });

            setText(

                findElement(

                    "#news-fleet-count",

                    "#newsroom-fleet-count"

                ),

                fleetCount

            );

            setText(

                findElement(

                    "#news-destination-count",

                    "#newsroom-destination-count"

                ),

                destinations.length

            );

        } catch (error) {

            // Keep the original corporate facts in the HTML.

            console.warn(

                "[Velora Newsroom] Using static corporate facts.",

                error

            );

        }

    }


    /* =====================================================
       22. FAQ ACCORDION
       ===================================================== */

    function initialiseFaq() {

        if (!elements.faq) {

            return;

        }

        const questions = Array.from(

            elements.faq.querySelectorAll("details")

        );

        questions.forEach(question => {

            question.addEventListener("toggle", function () {

                if (!question.open) {

                    return;

                }

                questions.forEach(other => {

                    if (other !== question && other.open) {

                        other.open = false;

                    }

                });

            });

        });

    }


    /* =====================================================
       23. CORPORATE NAVIGATION
       ===================================================== */

    function initialiseCorporateNavigation() {

        const navigation = document.querySelector(

            ".corporate-navigation-inner"

        );

        const activeLink = navigation?.querySelector(

            ".corporate-navigation-link.is-active, " +

            "[aria-current='page']"

        );

        if (!navigation || !activeLink) {

            return;

        }

        const navigationRect =

            navigation.getBoundingClientRect();

        const linkRect =

            activeLink.getBoundingClientRect();

        const target =

            navigation.scrollLeft +

            linkRect.left -

            navigationRect.left -

            (navigation.clientWidth - activeLink.offsetWidth) / 2;

        navigation.scrollLeft = Math.max(0, target);

    }


    /* =====================================================
       24. IMAGE ERROR HANDLING
       ===================================================== */

    function initialiseStaticImages() {

        document.querySelectorAll(

            "main img"

        ).forEach(image => {

            image.addEventListener("error", function () {

                image.hidden = true;

            }, { once: true });

            if (

                image.complete &&

                image.naturalWidth === 0 &&

                image.getAttribute("src")

            ) {

                image.hidden = true;

            }

        });

    }


    /* =====================================================
       25. PUBLIC NEWSROOM API
       ===================================================== */

    window.VeloraNewsroom = Object.freeze({

        getArticles() {

            return JSON.parse(

                JSON.stringify(state.articles)

            );

        },

        getArticle(id) {

            const article = state.articles.find(item => {

                return item.id === id;

            });

            return article

                ? JSON.parse(JSON.stringify(article))

                : null;

        },

        getFeaturedArticle() {

            return state.featuredArticle

                ? JSON.parse(

                    JSON.stringify(state.featuredArticle)

                )

                : null;

        },

        getCategories() {

            return { ...state.categories };

        },

        getCurrentState() {

            return {

                loaded: state.loaded,

                loading: state.loading,

                error: state.error,

                category: state.category,

                year: state.year,

                sort: state.sort,

                search: state.search,

                totalArticles: state.articles.length,

                matchingArticles: state.filteredArticles.length,

                visibleArticles: Math.min(

                    state.visibleCount,

                    state.filteredArticles.length

                ),

                simulation: true

            };

        },

        searchArticles(query) {

            if (!state.loaded) {

                return [];

            }

            return JSON.parse(

                JSON.stringify(

                    state.articles.filter(article => {

                        return matchesSearch(article, query);

                    })

                )

            );

        },

        filterByCategory(category) {

            if (!state.loaded || !isValidCategory(category)) {

                return false;

            }

            state.category = category;

            state.visibleCount = CONFIG.articlesPerPage;

            applyFilters();

            return true;

        },

        reset: resetFilters,

        reload: loadNews

    });


    /* =====================================================
       26. PAGE INITIALISATION
       ===================================================== */

    function initialise() {

        if (document.body.dataset.corporate !== "newsroom") {

            return;

        }

        cacheElements();

        bindFilterEvents();

        bindColourPalette();

        initialiseFaq();

        initialiseCorporateNavigation();

        initialiseStaticImages();

        loadNews();

        loadCorporateFacts();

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
   END OF NEWSROOM CONTROLLER
   ========================================================= */
