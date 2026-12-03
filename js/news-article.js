
/* =========================================================
   VELORA AIRWAYS
   INDIVIDUAL NEWS ARTICLE CONTROLLER
   ========================================================= */

(function () {

    "use strict";


    /* =====================================================
       01. CONFIGURATION
       ===================================================== */

    const CONFIG = Object.freeze({

        dataUrl: "data/news.json",

        newsroomPage: "newsroom.html",

        articlePage: "news-article.html",

        locale: "en-GB",

        relatedArticleLimit: 3,

        backToTopThreshold: 700,

        defaultAuthor: "Velora Airways Corporate Communications",

        defaultLocation: "Kuala Lumpur, Malaysia"

    });


    /* =====================================================
       02. APPLICATION STATE
       ===================================================== */

    const state = {

        articles: [],

        categories: {},

        currentArticle: null,

        relatedArticles: [],

        loading: false,

        loaded: false,

        error: null

    };

    const elements = {};

    let statusTimer = null;

    let sectionObserver = null;

    let scrollScheduled = false;


    /* =====================================================
       03. APPROVED INTERNAL LINKS
       ===================================================== */

    const approvedPages = new Set([

        "index.html",

        "about.html",

        "history.html",

        "leadership.html",

        "sustainability.html",

        "newsroom.html",

        "careers.html",

        "fleet.html",

        "aircraft.html",

        "destinations.html",

        "destination.html",

        "route-network.html",

        "offers.html",

        "travel-inspiration.html",

        "book.html",

        "manage-booking.html",

        "check-in.html",

        "flight-status.html",

        "fare-types.html",

        "economy.html",

        "premium-economy.html",

        "business.html",

        "first-class.html",

        "dining.html",

        "entertainment.html",

        "connectivity.html",

        "lounge.html",

        "baggage.html",

        "travel-requirements.html",

        "check-in-info.html",

        "accessibility.html",

        "children.html",

        "medical.html",

        "pets.html",

        "horizon.html",

        "membership-tiers.html",

        "rewards.html",

        "points-calculator.html",

        "register.html",

        "login.html",

        "dashboard.html",

        "help.html",

        "faq.html",

        "contact.html",

        "feedback.html",

        "privacy.html",

        "terms.html",

        "conditions.html",

        "sitemap.html",

        "disclaimer.html"

    ]);


    /* =====================================================
       04. CATEGORY RESOURCE LINKS
       ===================================================== */

    const categoryResources = {

        corporate: [

            {
                label: "About Velora Airways",
                url: "about.html"
            },

            {
                label: "Our history",
                url: "history.html"
            },

            {
                label: "Corporate leadership",
                url: "leadership.html"
            }

        ],

        network: [

            {
                label: "Explore our destinations",
                url: "destinations.html"
            },

            {
                label: "Route network",
                url: "route-network.html"
            },

            {
                label: "Search flights",
                url: "book.html"
            }

        ],

        fleet: [

            {
                label: "Discover our fleet",
                url: "fleet.html"
            },

            {
                label: "Business Class",
                url: "business.html"
            },

            {
                label: "First Class",
                url: "first-class.html"
            }

        ],

        experience: [

            {
                label: "Inflight dining",
                url: "dining.html"
            },

            {
                label: "Inflight entertainment",
                url: "entertainment.html"
            },

            {
                label: "Velora Lounge",
                url: "lounge.html"
            }

        ],

        sustainability: [

            {
                label: "Our sustainability commitments",
                url: "sustainability.html"
            },

            {
                label: "Our fleet",
                url: "fleet.html"
            },

            {
                label: "About Velora Airways",
                url: "about.html"
            }

        ],

        horizon: [

            {
                label: "Discover Velora Horizon",
                url: "horizon.html"
            },

            {
                label: "Membership tiers",
                url: "membership-tiers.html"
            },

            {
                label: "Membership rewards",
                url: "rewards.html"
            }

        ]

    };


    /* =====================================================
       05. DOM UTILITIES
       ===================================================== */

    function byId(id) {

        return document.getElementById(id);

    }


    function setText(element, value) {

        if (element) {

            element.textContent = String(value ?? "");

        }

    }


    function setHidden(element, hidden) {

        if (element) {

            element.hidden = Boolean(hidden);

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


    function cleanText(value, fallback = "") {

        return typeof value === "string" && value.trim()

            ? value.trim()

            : fallback;

    }


    function formatDate(date) {

        const parsed = new Date(`${date}T12:00:00Z`);

        if (Number.isNaN(parsed.getTime())) {

            return date;

        }

        return new Intl.DateTimeFormat(CONFIG.locale, {

            day: "numeric",

            month: "long",

            year: "numeric",

            timeZone: "UTC"

        }).format(parsed);

    }


    function getArticleUrl(article) {

        return `${CONFIG.articlePage}?id=${
            encodeURIComponent(article.id)
        }`;

    }


    function getCategoryName(category) {

        const value = state.categories[category];

        if (typeof value === "string") {

            return value;

        }

        if (value && typeof value === "object") {

            return value.name || value.label || category;

        }

        return String(category || "Corporate")
            .replace(/-/g, " ")
            .replace(/\b\w/g, character => character.toUpperCase());

    }


    function clone(value) {

        return JSON.parse(JSON.stringify(value));

    }


    /* =====================================================
       06. CACHE PAGE ELEMENTS
       ===================================================== */

    function cacheElements() {

        const ids = [

            "article-loading",

            "article-error",

            "article-error-title",

            "article-error-message",

            "article-retry",

            "article-interface",

            "article-category",

            "article-date",

            "article-reading-time",

            "article-title",

            "article-description",

            "article-author",

            "article-location",

            "article-cover",

            "article-image",

            "article-image-caption",

            "article-body",

            "article-tags-section",

            "article-tags",

            "article-contents-card",

            "article-contents",

            "article-links-card",

            "article-related-links",

            "article-copy-link",

            "article-native-share",

            "article-email-share",

            "article-print",

            "article-action-status",

            "article-navigation-section",

            "article-previous",

            "article-previous-title",

            "article-previous-date",

            "article-next",

            "article-next-title",

            "article-next-date",

            "article-related-section",

            "article-related-grid",

            "article-back-top"

        ];

        ids.forEach(id => {

            elements[id] = byId(id);

        });

    }


    /* =====================================================
       07. VALIDATE NEWS DATABASE
       ===================================================== */

    function isValidDate(value) {

        if (

            typeof value !== "string" ||

            !/^\d{4}-\d{2}-\d{2}$/.test(value)

        ) {

            return false;

        }

        const date = new Date(`${value}T12:00:00Z`);

        return !Number.isNaN(date.getTime()) &&

            date.toISOString().slice(0, 10) === value;

    }


    function isValidImagePath(value) {

        return typeof value === "string" &&

            /^assets\/images\/[a-z0-9/_-]+\.webp$/i.test(value);

    }


    function validateDatabase(database) {

        if (

            !database ||

            database.simulation !== true ||

            !Array.isArray(database.articles) ||

            !database.categories ||

            typeof database.categories !== "object"

        ) {

            throw new Error("Invalid news database.");

        }

        const usedIds = new Set();

        const articles = database.articles.filter(article => {

            if (!article || typeof article !== "object") {

                return false;

            }

            const valid =

                typeof article.id === "string" &&

                /^[a-z0-9-]+$/.test(article.id) &&

                !usedIds.has(article.id) &&

                cleanText(article.title) !== "" &&

                cleanText(article.description) !== "" &&

                Object.prototype.hasOwnProperty.call(

                    database.categories,

                    article.category

                ) &&

                isValidDate(article.date) &&

                isValidImagePath(article.image) &&

                cleanText(article.imageAlt) !== "" &&

                Array.isArray(article.content);

            if (valid) {

                usedIds.add(article.id);

            }

            return valid;

        });

        if (!articles.length) {

            throw new Error("No valid articles were found.");

        }

        return {

            articles,

            categories: database.categories

        };

    }


    /* =====================================================
       08. LOADING AND ERROR STATES
       ===================================================== */

    function showLoading() {

        state.loading = true;

        state.loaded = false;

        state.error = null;

        setHidden(elements["article-loading"], false);

        setHidden(elements["article-error"], true);

        setHidden(elements["article-interface"], true);

        elements["article-loading"]?.setAttribute(

            "aria-busy",

            "true"

        );

    }


    function showError(title, message, retryAllowed = true) {

        state.loading = false;

        state.loaded = false;

        state.error = message;

        state.currentArticle = null;

        setHidden(elements["article-loading"], true);

        setHidden(elements["article-interface"], true);

        setHidden(elements["article-error"], false);

        setHidden(elements["article-retry"], !retryAllowed);

        elements["article-loading"]?.setAttribute(

            "aria-busy",

            "false"

        );

        setText(elements["article-error-title"], title);

        setText(elements["article-error-message"], message);

        document.title = "Announcement Unavailable | Velora Airways";

    }


    function showArticle() {

        state.loading = false;

        state.loaded = true;

        state.error = null;

        setHidden(elements["article-loading"], true);

        setHidden(elements["article-error"], true);

        setHidden(elements["article-interface"], false);

        elements["article-loading"]?.setAttribute(

            "aria-busy",

            "false"

        );

    }


    /* =====================================================
       09. ARTICLE ID AND DATA LOADING
       ===================================================== */

    function getRequestedArticleId() {

        const params = new URLSearchParams(

            window.location.search

        );

        return (params.get("id") || "").trim();

    }


    async function loadArticle() {

        if (state.loading) {

            return;

        }

        const requestedId = getRequestedArticleId();

        if (

            !requestedId ||

            !/^[a-z0-9-]+$/.test(requestedId)

        ) {

            showError(

                "Announcement not found",

                "Please select an announcement from the Velora Airways Newsroom.",

                false

            );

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

            const article = state.articles.find(item => {

                return item.id === requestedId;

            });

            if (!article) {

                showError(

                    "Announcement not found",

                    "The requested announcement could not be found. Please return to the Newsroom to explore available articles.",

                    false

                );

                return;

            }

            state.currentArticle = article;

            renderArticle(article);

            showArticle();

            initialiseSectionObserver();

            restoreArticleAnchor();

            document.dispatchEvent(

                new CustomEvent("velora:news-article-ready", {

                    detail: {

                        articleId: article.id,

                        category: article.category,

                        simulation: true

                    }

                })

            );

        } catch (error) {

            console.error("[Velora News Article]", error);

            showError(

                "Announcement unavailable",

                "We could not retrieve this announcement. Please try again or return to the Newsroom."

            );

        }

    }


    /* =====================================================
       10. PAGE METADATA
       ===================================================== */

    function updatePageMetadata(article) {

        document.title = `${article.title} | Velora Airways`;

        const description = document.querySelector(

            'meta[name="description"]'

        );

        if (description) {

            description.setAttribute(

                "content",

                article.description

            );

        }

    }


    /* =====================================================
       11. READING TIME
       ===================================================== */

    function getReadingTime(article) {

        const configured = Number(article.readingTime);

        if (Number.isFinite(configured) && configured > 0) {

            return Math.ceil(configured);

        }

        const text = [

            article.title,

            article.description,

            ...article.content.map(section => {

                if (typeof section === "string") {

                    return section;

                }

                if (!section || typeof section !== "object") {

                    return "";

                }

                return [

                    section.heading || "",

                    ...(Array.isArray(section.paragraphs)

                        ? section.paragraphs

                        : []),

                    ...(Array.isArray(section.bullets)

                        ? section.bullets

                        : [])

                ].join(" ");

            })

        ].join(" ");

        const words = text.trim().split(/\s+/).length;

        return Math.max(1, Math.ceil(words / 200));

    }


    /* =====================================================
       12. ARTICLE HEADER
       ===================================================== */

    function renderArticleHeader(article) {

        const category = elements["article-category"];

        if (category) {

            category.textContent = getCategoryName(

                article.category

            );

            category.dataset.category = article.category;

            category.href = `${CONFIG.newsroomPage}?category=${
                encodeURIComponent(article.category)
            }`;

        }

        const date = elements["article-date"];

        if (date) {

            date.dateTime = article.date;

            date.textContent = formatDate(article.date);

        }

        setText(

            elements["article-reading-time"],

            `${getReadingTime(article)} min read`

        );

        setText(

            elements["article-title"],

            article.title

        );

        setText(

            elements["article-description"],

            article.description

        );

        setText(

            elements["article-author"],

            cleanText(article.author, CONFIG.defaultAuthor)

        );

        setText(

            elements["article-location"],

            cleanText(article.location, CONFIG.defaultLocation)

        );

    }


    /* =====================================================
       13. ARTICLE COVER IMAGE
       ===================================================== */

    function renderCoverImage(article) {

        const image = elements["article-image"];

        const cover = elements["article-cover"];

        if (!image || !cover) {

            return;

        }

        cover.classList.remove("is-unavailable");

        image.hidden = false;

        image.alt = article.imageAlt;

        image.onerror = function () {

            cover.classList.add("is-unavailable");

        };

        image.onload = function () {

            cover.classList.remove("is-unavailable");

        };

        image.src = article.image;

        setText(

            elements["article-image-caption"],

            cleanText(

                article.imageCaption || article.caption,

                "Illustrative imagery used for the Velora Airways academic project."

            )

        );

    }


    /* =====================================================
       14. ARTICLE SECTION IDENTIFIERS
       ===================================================== */

    function createSectionId(heading, index) {

        const slug = String(heading || "")

            .toLowerCase()

            .normalize("NFD")

            .replace(/[\u0300-\u036f]/g, "")

            .replace(/[^a-z0-9]+/g, "-")

            .replace(/^-+|-+$/g, "")

            .slice(0, 70);

        return `article-section-${index + 1}-${slug || "content"}`;

    }


    /* =====================================================
       15. ARTICLE CONTENT RENDERING
       ===================================================== */

    function appendParagraphs(container, paragraphs) {

        const values = Array.isArray(paragraphs)

            ? paragraphs

            : typeof paragraphs === "string"

                ? [paragraphs]

                : [];

        values.forEach(value => {

            if (typeof value === "string" && value.trim()) {

                container.appendChild(

                    createElement("p", "", value.trim())

                );

            }

        });

    }


    function appendList(container, values, ordered = false) {

        if (!Array.isArray(values)) {

            return;

        }

        const items = values.filter(value => {

            return typeof value === "string" && value.trim();

        });

        if (!items.length) {

            return;

        }

        const list = createElement(ordered ? "ol" : "ul");

        items.forEach(value => {

            list.appendChild(

                createElement("li", "", value.trim())

            );

        });

        container.appendChild(list);

    }


    function appendQuote(container, quote) {

        const text = typeof quote === "string"

            ? quote

            : quote?.text;

        if (!cleanText(text)) {

            return;

        }

        const blockquote = createElement("blockquote");

        blockquote.appendChild(

            createElement("p", "", text)

        );

        if (

            quote &&

            typeof quote === "object" &&

            cleanText(quote.attribution)

        ) {

            blockquote.appendChild(

                createElement(

                    "cite",

                    "",

                    quote.attribution

                )

            );

        }

        container.appendChild(blockquote);

    }


    function renderArticleBody(article) {

        const body = elements["article-body"];

        const contents = elements["article-contents"];

        if (!body) {

            return;

        }

        body.replaceChildren();

        contents?.replaceChildren();

        const fragment = document.createDocumentFragment();

        const contentsFragment = document.createDocumentFragment();

        let headingCount = 0;

        article.content.forEach((section, index) => {

            if (typeof section === "string") {

                appendParagraphs(fragment, section);

                return;

            }

            if (!section || typeof section !== "object") {

                return;

            }

            const sectionElement = createElement(

                "section",

                "news-article-body-section"

            );

            const heading = cleanText(section.heading);

            if (heading) {

                const sectionId = createSectionId(

                    heading,

                    index

                );

                const headingElement = createElement(

                    "h3",

                    "",

                    heading

                );

                headingElement.id = sectionId;

                headingElement.tabIndex = -1;

                sectionElement.setAttribute(

                    "aria-labelledby",

                    sectionId

                );

                sectionElement.appendChild(headingElement);

                const listItem = createElement("li");

                const link = createElement("a", "", heading);

                link.href = `#${sectionId}`;

                link.dataset.sectionTarget = sectionId;

                listItem.appendChild(link);

                contentsFragment.appendChild(listItem);

                headingCount++;

            }

            appendParagraphs(

                sectionElement,

                section.paragraphs ?? section.text

            );

            appendList(

                sectionElement,

                section.bullets ?? section.list ?? section.items,

                section.ordered === true

            );

            appendQuote(

                sectionElement,

                section.quote

            );

            if (sectionElement.children.length) {

                fragment.appendChild(sectionElement);

            }

        });

        if (!fragment.childNodes.length) {

            fragment.appendChild(

                createElement(

                    "p",

                    "",

                    article.description

                )

            );

        }

        body.appendChild(fragment);

        contents?.appendChild(contentsFragment);

        setHidden(

            elements["article-contents-card"],

            headingCount === 0

        );

    }


    /* =====================================================
       16. ARTICLE TOPICS
       ===================================================== */

    function renderArticleTags(article) {

        const container = elements["article-tags"];

        if (!container) {

            return;

        }

        container.replaceChildren();

        const tags = Array.isArray(article.tags)

            ? [...new Set(

                article.tags

                    .filter(tag => typeof tag === "string")

                    .map(tag => tag.trim())

                    .filter(Boolean)

            )]

            : [];

        tags.forEach(tag => {

            const link = createElement(

                "a",

                "news-article-tag",

                tag

            );

            link.href = `${CONFIG.newsroomPage}?q=${
                encodeURIComponent(tag)
            }`;

            container.appendChild(link);

        });

        setHidden(

            elements["article-tags-section"],

            tags.length === 0

        );

    }


    /* =====================================================
       17. SAFE INTERNAL LINK VALIDATION
       ===================================================== */

    function validateInternalLink(value) {

        if (typeof value !== "string") {

            return null;

        }

        const link = value.trim();

        if (

            !link ||

            link.startsWith("/") ||

            link.includes("\\") ||

            /^[a-z][a-z0-9+.-]*:/i.test(link)

        ) {

            return null;

        }

        const page = link.split(/[?#]/)[0];

        if (!approvedPages.has(page)) {

            return null;

        }

        return link;

    }


    /* =====================================================
       18. USEFUL ARTICLE LINKS
       ===================================================== */

    function getUsefulLinks(article) {

        const configuredLinks =

            article.relatedLinks ??

            article.usefulLinks ??

            article.links;

        const links = [];

        if (Array.isArray(configuredLinks)) {

            configuredLinks.forEach(item => {

                if (!item || typeof item !== "object") {

                    return;

                }

                const label = cleanText(

                    item.label || item.title || item.text || item.name

                );

                const url = validateInternalLink(

                    item.url || item.href || item.page

                );

                if (label && url) {

                    links.push({ label, url });

                }

            });

        }

        if (!links.length) {

            const defaults =

                categoryResources[article.category] ||

                categoryResources.corporate;

            links.push(...defaults);

        }

        const usedUrls = new Set();

        return links.filter(link => {

            if (usedUrls.has(link.url)) {

                return false;

            }

            usedUrls.add(link.url);

            return true;

        }).slice(0, 6);

    }


    function renderUsefulLinks(article) {

        const container = elements["article-related-links"];

        if (!container) {

            return;

        }

        container.replaceChildren();

        const links = getUsefulLinks(article);

        links.forEach(item => {

            const listItem = createElement("li");

            const link = createElement("a", "", item.label);

            link.href = item.url;

            link.appendChild(createIcon("arrow-right"));

            listItem.appendChild(link);

            container.appendChild(listItem);

        });

        setHidden(

            elements["article-links-card"],

            links.length === 0

        );

    }


    /* =====================================================
       19. CHRONOLOGICAL ARTICLE NAVIGATION
       ===================================================== */

    function getSortedArticles() {

        return [...state.articles].sort((a, b) => {

            return b.date.localeCompare(a.date) ||

                a.title.localeCompare(b.title);

        });

    }


    function renderNavigationCard(direction, article) {

        const card = elements[`article-${direction}`];

        if (!card) {

            return;

        }

        if (!article) {

            setHidden(card, true);

            return;

        }

        card.href = getArticleUrl(article);

        setText(

            elements[`article-${direction}-title`],

            article.title

        );

        const date = elements[`article-${direction}-date`];

        if (date) {

            date.dateTime = article.date;

            date.textContent = formatDate(article.date);

        }

        setHidden(card, false);

    }


    function renderArticleNavigation(article) {

        const sorted = getSortedArticles();

        const index = sorted.findIndex(item => {

            return item.id === article.id;

        });

        if (index === -1) {

            setHidden(

                elements["article-navigation-section"],

                true

            );

            return;

        }

        const previous = sorted[index - 1] || null;

        const next = sorted[index + 1] || null;

        renderNavigationCard("previous", previous);

        renderNavigationCard("next", next);

        setHidden(

            elements["article-navigation-section"],

            !previous && !next

        );

    }


    /* =====================================================
       20. RELATED ARTICLE SELECTION
       ===================================================== */

    function getRelatedArticles(article) {

        const candidates = getSortedArticles().filter(item => {

            return item.id !== article.id;

        });

        const tags = new Set(

            Array.isArray(article.tags)

                ? article.tags.map(tag => String(tag).toLowerCase())

                : []

        );

        const configuredIds = Array.isArray(article.relatedArticles)

            ? article.relatedArticles.map(item => {

                return typeof item === "string"

                    ? item

                    : item?.id;

            })

            : [];

        const scored = candidates.map(item => {

            let score = 0;

            if (item.category === article.category) {

                score += 10;

            }

            if (configuredIds.includes(item.id)) {

                score += 30;

            }

            if (Array.isArray(item.tags)) {

                item.tags.forEach(tag => {

                    if (tags.has(String(tag).toLowerCase())) {

                        score += 2;

                    }

                });

            }

            return {

                article: item,

                score

            };

        });

        scored.sort((a, b) => {

            return b.score - a.score ||

                b.article.date.localeCompare(a.article.date) ||

                a.article.title.localeCompare(b.article.title);

        });

        return scored

            .slice(0, CONFIG.relatedArticleLimit)

            .map(item => item.article);

    }


    /* =====================================================
       21. RELATED ARTICLE CARDS
       ===================================================== */

    function createRelatedArticleCard(article) {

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

        const image = document.createElement("img");

        image.alt = article.imageAlt;

        image.loading = "lazy";

        image.decoding = "async";

        image.addEventListener("error", function () {

            image.hidden = true;

        }, { once: true });

        image.src = article.image;

        imageContainer.appendChild(image);

        imageLink.appendChild(imageContainer);

        const content = createElement(

            "div",

            "newsroom-article-content"

        );

        const metadata = createElement(

            "div",

            "newsroom-article-meta"

        );

        const category = createElement(

            "span",

            "newsroom-category",

            getCategoryName(article.category)

        );

        category.dataset.category = article.category;

        const date = createElement(

            "time",

            "",

            formatDate(article.date)

        );

        date.dateTime = article.date;

        metadata.append(category, date);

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

        readLink.appendChild(createIcon("arrow-right"));

        const readingTime = createElement(

            "span",

            "newsroom-reading-time"

        );

        readingTime.append(

            createIcon("clock"),

            document.createTextNode(

                `${getReadingTime(article)} min read`

            )

        );

        footer.append(readLink, readingTime);

        content.append(

            metadata,

            heading,

            description,

            footer

        );

        card.append(imageLink, content);

        return card;

    }


    function renderRelatedArticles(article) {

        const grid = elements["article-related-grid"];

        if (!grid) {

            return;

        }

        state.relatedArticles = getRelatedArticles(article);

        const fragment = document.createDocumentFragment();

        state.relatedArticles.forEach(item => {

            fragment.appendChild(

                createRelatedArticleCard(item)

            );

        });

        grid.replaceChildren(fragment);

        setHidden(

            elements["article-related-section"],

            state.relatedArticles.length === 0

        );

    }


    /* =====================================================
       22. ARTICLE SHARE URL
       ===================================================== */

    function getShareUrl() {

        if (!state.currentArticle) {

            return window.location.href;

        }

        const url = new URL(window.location.href);

        url.search = "";

        url.hash = "";

        url.searchParams.set(

            "id",

            state.currentArticle.id

        );

        return url.toString();

    }


    /* =====================================================
       23. SHARE ACTION STATUS
       ===================================================== */

    function showActionStatus(message, isError = false) {

        window.clearTimeout(statusTimer);

        const status = elements["article-action-status"];

        if (!status) {

            return;

        }

        status.classList.toggle("is-error", isError);

        status.textContent = message;

        statusTimer = window.setTimeout(() => {

            status.textContent = "";

            status.classList.remove("is-error");

            elements["article-copy-link"]?.classList.remove(

                "is-copied"

            );

        }, 4500);

    }


    /* =====================================================
       24. CLIPBOARD UTILITIES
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
       25. COPY ARTICLE LINK
       ===================================================== */

    async function copyArticleLink() {

        if (!state.currentArticle) {

            return false;

        }

        try {

            await copyText(getShareUrl());

            elements["article-copy-link"]?.classList.add(

                "is-copied"

            );

            showActionStatus(

                "Article link copied to your clipboard."

            );

            return true;

        } catch (error) {

            showActionStatus(

                `Unable to copy automatically. Article link: ${getShareUrl()}`,

                true

            );

            return false;

        }

    }


    /* =====================================================
       26. NATIVE ARTICLE SHARING
       ===================================================== */

    async function shareArticle() {

        if (!state.currentArticle) {

            return;

        }

        if (typeof navigator.share !== "function") {

            await copyArticleLink();

            return;

        }

        const article = state.currentArticle;

        try {

            await navigator.share({

                title: article.title,

                text: article.description,

                url: getShareUrl()

            });

            showActionStatus("Article shared.");

        } catch (error) {

            if (error.name === "AbortError") {

                return;

            }

            await copyArticleLink();

        }

    }


    /* =====================================================
       27. EMAIL SHARING
       ===================================================== */

    function configureEmailSharing(article) {

        const link = elements["article-email-share"];

        if (!link) {

            return;

        }

        const subject = article.title;

        const body = [

            article.title,

            "",

            article.description,

            "",

            "Read the full announcement:",

            getShareUrl(),

            "",

            "This announcement is part of the fictional Velora Airways academic website project."

        ].join("\n");

        link.href = `mailto:?subject=${
            encodeURIComponent(subject)
        }&body=${
            encodeURIComponent(body)
        }`;

    }


    /* =====================================================
       28. CONFIGURE SHARING CONTROLS
       ===================================================== */

    function configureSharing(article) {

        const shareButton = elements["article-native-share"];

        setHidden(

            shareButton,

            typeof navigator.share !== "function"

        );

        configureEmailSharing(article);

    }


    /* =====================================================
       29. TABLE OF CONTENTS NAVIGATION
       ===================================================== */

    function setActiveSection(id) {

        const links = elements["article-contents"]

            ?.querySelectorAll("a[data-section-target]");

        if (!links) {

            return;

        }

        links.forEach(link => {

            const active = link.dataset.sectionTarget === id;

            link.classList.toggle("is-active", active);

            if (active) {

                link.setAttribute(

                    "aria-current",

                    "location"

                );

            } else {

                link.removeAttribute("aria-current");

            }

        });

    }


    function prefersReducedMotion() {

        return window.matchMedia(

            "(prefers-reduced-motion: reduce)"

        ).matches;

    }


    function scrollToSection(id, updateHash = true) {

        const target = document.getElementById(id);

        if (

            !target ||

            !elements["article-body"]?.contains(target)

        ) {

            return false;

        }

        target.focus({

            preventScroll: true

        });

        target.scrollIntoView({

            behavior: prefersReducedMotion()

                ? "instant"

                : "smooth",

            block: "start"

        });

        setActiveSection(id);

        if (updateHash) {

            const url = new URL(window.location.href);

            url.hash = id;

            try {

                window.history.replaceState(

                    window.history.state,

                    "",

                    url.toString()

                );

            } catch (error) {

                // The section remains accessible without URL updates.

            }

        }

        return true;

    }


    function restoreArticleAnchor() {

        if (!window.location.hash) {

            return;

        }

        let id;

        try {

            id = decodeURIComponent(

                window.location.hash.slice(1)

            );

        } catch (error) {

            return;

        }

        if (!id.startsWith("article-section-")) {

            return;

        }

        window.requestAnimationFrame(() => {

            scrollToSection(id, false);

        });

    }


    /* =====================================================
       30. ACTIVE ARTICLE SECTION TRACKING
       ===================================================== */

    function initialiseSectionObserver() {

        if (sectionObserver) {

            sectionObserver.disconnect();

        }

        const headings = Array.from(

            elements["article-body"]

                ?.querySelectorAll("h3[id]") || []

        );

        if (!headings.length) {

            return;

        }

        setActiveSection(headings[0].id);

        if (!("IntersectionObserver" in window)) {

            return;

        }

        sectionObserver = new IntersectionObserver(

            entries => {

                const visible = entries

                    .filter(entry => entry.isIntersecting)

                    .sort((a, b) => {

                        return a.boundingClientRect.top -

                            b.boundingClientRect.top;

                    });

                if (visible.length) {

                    setActiveSection(visible[0].target.id);

                }

            },

            {

                root: null,

                rootMargin: "-160px 0px -45% 0px",

                threshold: 0

            }

        );

        headings.forEach(heading => {

            sectionObserver.observe(heading);

        });

    }


    /* =====================================================
       31. BACK TO TOP BUTTON
       ===================================================== */

    function updateBackToTop() {

        setHidden(

            elements["article-back-top"],

            window.scrollY < CONFIG.backToTopThreshold

        );

        scrollScheduled = false;

    }


    function handleScroll() {

        if (scrollScheduled) {

            return;

        }

        scrollScheduled = true;

        window.requestAnimationFrame(updateBackToTop);

    }


    function scrollToTop() {

        window.scrollTo({

            top: 0,

            behavior: prefersReducedMotion()

                ? "instant"

                : "smooth"

        });

    }


    /* =====================================================
       32. DYNAMIC CORPORATE FACTS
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

            const fleet = aircraft.reduce((total, item) => {

                return total + (Number(item.fleetCount) || 0);

            }, 0);

            const destinations = airports.filter(airport => {

                return airport.code !== "KUL" && !airport.hub;

            }).length;

            if (fleet > 0) {

                document.querySelectorAll(

                    '[data-article-fact="fleet"]'

                ).forEach(element => {

                    setText(element, `${fleet} aircraft`);

                });

            }

            if (destinations > 0) {

                document.querySelectorAll(

                    '[data-article-fact="destinations"]'

                ).forEach(element => {

                    setText(

                        element,

                        `${destinations} destinations`

                    );

                });

            }

        } catch (error) {

            console.warn(

                "[Velora News Article] Using static corporate facts.",

                error

            );

        }

    }


    /* =====================================================
       33. CORPORATE NAVIGATION
       ===================================================== */

    function initialiseCorporateNavigation() {

        const navigation = document.querySelector(

            ".corporate-navigation-inner"

        );

        const activeLink = navigation?.querySelector(

            ".corporate-navigation-link.is-active"

        );

        if (!navigation || !activeLink) {

            return;

        }

        const navigationRect = navigation.getBoundingClientRect();

        const linkRect = activeLink.getBoundingClientRect();

        const target =

            navigation.scrollLeft +

            linkRect.left -

            navigationRect.left -

            (navigation.clientWidth - activeLink.offsetWidth) / 2;

        navigation.scrollLeft = Math.max(0, target);

    }


    /* =====================================================
       34. COMPLETE ARTICLE RENDERING
       ===================================================== */

    function renderArticle(article) {

        updatePageMetadata(article);

        renderArticleHeader(article);

        renderCoverImage(article);

        renderArticleBody(article);

        renderArticleTags(article);

        renderUsefulLinks(article);

        renderArticleNavigation(article);

        renderRelatedArticles(article);

        configureSharing(article);

    }


    /* =====================================================
       35. EVENT LISTENERS
       ===================================================== */

    function bindEvents() {

        elements["article-retry"]?.addEventListener(

            "click",

            loadArticle

        );

        elements["article-copy-link"]?.addEventListener(

            "click",

            copyArticleLink

        );

        elements["article-native-share"]?.addEventListener(

            "click",

            shareArticle

        );

        elements["article-print"]?.addEventListener(

            "click",

            function () {

                if (state.loaded && state.currentArticle) {

                    window.print();

                }

            }

        );

        elements["article-back-top"]?.addEventListener(

            "click",

            scrollToTop

        );

        elements["article-contents"]?.addEventListener(

            "click",

            function (event) {

                const link = event.target.closest(

                    "a[data-section-target]"

                );

                if (!link) {

                    return;

                }

                event.preventDefault();

                scrollToSection(

                    link.dataset.sectionTarget

                );

            }

        );

        window.addEventListener(

            "scroll",

            handleScroll,

            { passive: true }

        );

        window.addEventListener(

            "hashchange",

            restoreArticleAnchor

        );

        window.addEventListener(

            "popstate",

            function () {

                const requestedId = getRequestedArticleId();

                if (requestedId !== state.currentArticle?.id) {

                    loadArticle();

                } else {

                    restoreArticleAnchor();

                }

            }

        );

    }


    /* =====================================================
       36. PUBLIC ARTICLE API
       ===================================================== */

    window.VeloraNewsArticle = Object.freeze({

        getCurrentArticle() {

            return state.currentArticle

                ? clone(state.currentArticle)

                : null;

        },

        getRelatedArticles() {

            return clone(state.relatedArticles);

        },

        getArticle(id) {

            const article = state.articles.find(item => {

                return item.id === id;

            });

            return article ? clone(article) : null;

        },

        getCurrentState() {

            return {

                loaded: state.loaded,

                loading: state.loading,

                error: state.error,

                articleId: state.currentArticle?.id || null,

                category: state.currentArticle?.category || null,

                totalArticles: state.articles.length,

                relatedArticles: state.relatedArticles.length,

                simulation: true

            };

        },

        getShareUrl,

        copyLink: copyArticleLink,

        reload: loadArticle

    });


    /* =====================================================
       37. PAGE INITIALISATION
       ===================================================== */

    function initialise() {

        if (document.body.dataset.corporate !== "news-article") {

            return;

        }

        cacheElements();

        bindEvents();

        initialiseCorporateNavigation();

        updateBackToTop();

        loadArticle();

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
   END OF INDIVIDUAL NEWS ARTICLE CONTROLLER
   ========================================================= */
