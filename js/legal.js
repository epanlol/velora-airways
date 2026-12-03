
/* =========================================================
   VELORA AIRWAYS
   SHARED LEGAL & POLICIES CONTROLLER
   ========================================================= */

(function () {

    "use strict";


    /* =====================================================
       01. PAGE CONFIGURATION
       ===================================================== */

    const body = document.body;

    if (!body || !body.hasAttribute("data-legal")) {
        return;
    }

    const currentPage = body.dataset.legal;

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    const state = {
        activeSection: null,
        scrollScheduled: false,
        storageAvailable: false,
        sitemapCategory: "all",
        sitemapSearch: "",
        printSnapshot: null
    };


    /* =====================================================
       02. RECOGNISED STORAGE KEYS
       ===================================================== */

    const STORAGE_KEYS = Object.freeze({

        local: Object.freeze([
            "veloraBookings",
            "veloraHorizonMembers",
            "veloraHorizonRememberedMember",
            "veloraFamilyChecklist"
        ]),

        session: Object.freeze([
            "veloraBookingDraft",
            "veloraFlightSearch",
            "veloraConfirmedBooking",
            "veloraManageRequest",
            "veloraCheckinRequest",
            "veloraHorizonSession"
        ])

    });


    /* =====================================================
       03. GENERAL UTILITIES
       ===================================================== */

    function getElement(id) {
        return document.getElementById(id);
    }


    function getScrollBehaviour() {

        return reducedMotion.matches
            ? "instant"
            : "smooth";

    }


    function normaliseText(value) {

        return String(value || "")
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase()
            .trim();

    }


    function formatNumber(value) {

        return new Intl.NumberFormat("en-MY")
            .format(value);

    }


    function getHeaderOffset() {

        const header = getElement("site-header");

        if (!header) {
            return 100;
        }

        const position = window.getComputedStyle(header).position;

        if (
            position === "sticky" ||
            position === "fixed"
        ) {
            return header.getBoundingClientRect().height + 24;
        }

        const stickyChild = Array.from(
            header.querySelectorAll("*")
        ).find(function (element) {

            const style = window.getComputedStyle(element);

            return (
                style.position === "sticky" ||
                style.position === "fixed"
            );

        });

        if (stickyChild) {
            return stickyChild.getBoundingClientRect().height + 24;
        }

        return window.innerWidth > 1024 ? 155 : 100;

    }


    /* =====================================================
       04. LEGAL NAVIGATION
       ===================================================== */

    function initialiseNavigation() {

        const navigation = document.querySelector(
            ".legal-navigation-inner"
        );

        if (!navigation) {
            return;
        }

        const links = navigation.querySelectorAll(
            ".legal-navigation-link"
        );

        const pageFilename = currentPage + ".html";

        let activeLink = null;

        links.forEach(function (link) {

            const href = link.getAttribute("href");

            const isActive = href === pageFilename;

            link.classList.toggle("is-active", isActive);

            if (isActive) {

                link.setAttribute("aria-current", "page");

                activeLink = link;

            } else {

                link.removeAttribute("aria-current");

            }

        });

        if (activeLink) {

            const targetPosition =
                activeLink.offsetLeft -
                navigation.offsetLeft -
                (navigation.clientWidth / 2) +
                (activeLink.offsetWidth / 2);

            navigation.scrollLeft = Math.max(
                0,
                targetPosition
            );

        }

    }


    /* =====================================================
       05. TABLE OF CONTENTS
       ===================================================== */

    function getTableOfContents() {

        return document.querySelector(".legal-toc");

    }


    function getDocumentSections() {

        const toc = getTableOfContents();

        if (!toc) {
            return [];
        }

        return Array.from(
            toc.querySelectorAll('a[href^="#"]')
        ).map(function (link) {

            const id = link.getAttribute("href").slice(1);

            return {
                id: id,
                link: link,
                section: getElement(id)
            };

        }).filter(function (item) {

            return Boolean(item.section);

        });

    }


    function setActiveSection(id) {

        const sections = getDocumentSections();

        if (!sections.some(function (item) {
            return item.id === id;
        })) {
            return;
        }

        state.activeSection = id;

        sections.forEach(function (item) {

            const isActive = item.id === id;

            item.link.classList.toggle(
                "is-active",
                isActive
            );

            if (isActive) {

                item.link.setAttribute(
                    "aria-current",
                    "location"
                );

            } else {

                item.link.removeAttribute(
                    "aria-current"
                );

            }

        });

    }


    function updateActiveSection() {

        const sections = getDocumentSections();

        if (!sections.length) {
            return;
        }

        const offset = getHeaderOffset() + 20;

        let active = sections[0];

        sections.forEach(function (item) {

            if (
                item.section.getBoundingClientRect().top
                <= offset
            ) {
                active = item;
            }

        });

        if (state.activeSection !== active.id) {

            setActiveSection(active.id);

        }

    }


    function scheduleScrollUpdate() {

        if (state.scrollScheduled) {
            return;
        }

        state.scrollScheduled = true;

        window.requestAnimationFrame(function () {

            updateActiveSection();

            state.scrollScheduled = false;

        });

    }


    function updateSectionHash(id) {

        try {

            const url = new URL(window.location.href);

            url.hash = id;

            window.history.replaceState(
                null,
                "",
                url.toString()
            );

        } catch (error) {

            console.warn(
                "Velora Legal: Unable to update section URL.",
                error
            );

        }

    }


    function scrollToSection(id, updateHash) {

        const section = getElement(id);

        if (!section) {
            return false;
        }

        const top =
            window.scrollY +
            section.getBoundingClientRect().top -
            getHeaderOffset();

        window.scrollTo({
            top: Math.max(0, top),
            behavior: getScrollBehaviour()
        });

        setActiveSection(id);

        if (updateHash !== false) {
            updateSectionHash(id);
        }

        return true;

    }


    function initialiseTableOfContents() {

        const sections = getDocumentSections();

        if (!sections.length) {
            return;
        }

        sections.forEach(function (item) {

            item.link.addEventListener(
                "click",
                function (event) {

                    event.preventDefault();

                    scrollToSection(item.id, true);

                    if (!item.section.hasAttribute("tabindex")) {

                        item.section.setAttribute(
                            "tabindex",
                            "-1"
                        );

                    }

                    item.section.focus({
                        preventScroll: true
                    });

                }
            );

        });

        window.addEventListener(
            "scroll",
            scheduleScrollUpdate,
            { passive: true }
        );

        window.addEventListener(
            "resize",
            scheduleScrollUpdate
        );

        window.addEventListener(
            "hashchange",
            function () {

                const id = window.location.hash.slice(1);

                if (id) {
                    scrollToSection(id, false);
                }

            }
        );

        const initialHash = window.location.hash.slice(1);

        if (
            initialHash &&
            sections.some(function (item) {
                return item.id === initialHash;
            })
        ) {

            window.requestAnimationFrame(function () {

                scrollToSection(initialHash, false);

            });

        } else {

            updateActiveSection();

        }

    }


    /* =====================================================
       06. BACK TO TOP
       ===================================================== */

    function initialiseBackToTop() {

        document.querySelectorAll(
            "[data-legal-top]"
        ).forEach(function (button) {

            button.addEventListener(
                "click",
                function () {

                    window.scrollTo({
                        top: 0,
                        behavior: getScrollBehaviour()
                    });

                    try {

                        const url = new URL(
                            window.location.href
                        );

                        url.hash = "";

                        window.history.replaceState(
                            null,
                            "",
                            url.toString()
                        );

                    } catch (error) {

                        console.warn(
                            "Velora Legal: Unable to remove URL fragment.",
                            error
                        );

                    }

                }
            );

        });

    }


    /* =====================================================
       07. PRINT FUNCTIONALITY
       ===================================================== */

    function initialisePrint() {

        document.querySelectorAll(
            "[data-legal-print]"
        ).forEach(function (button) {

            button.addEventListener(
                "click",
                function () {

                    window.print();

                }
            );

        });

        window.addEventListener(
            "beforeprint",
            preparePrint
        );

        window.addEventListener(
            "afterprint",
            restoreAfterPrint
        );

    }


    function preparePrint() {

        if (state.printSnapshot) {
            return;
        }

        const details = Array.from(
            document.querySelectorAll(".legal-faq")
        );

        const directoryElements = Array.from(
            document.querySelectorAll(
                ".legal-directory-card, " +
                ".legal-directory-links li"
            )
        );

        const emptyState = getElement("sitemap-empty");

        state.printSnapshot = {

            details: details.map(function (element) {

                return {
                    element: element,
                    open: element.open
                };

            }),

            directory: directoryElements.map(function (element) {

                return {
                    element: element,
                    hidden: element.hidden
                };

            }),

            emptyState: emptyState
                ? {
                    element: emptyState,
                    hidden: emptyState.hidden
                }
                : null

        };

        details.forEach(function (element) {

            element.open = true;

        });

        directoryElements.forEach(function (element) {

            element.hidden = false;

        });

        if (emptyState) {
            emptyState.hidden = true;
        }

    }


    function restoreAfterPrint() {

        if (!state.printSnapshot) {
            return;
        }

        state.printSnapshot.details.forEach(
            function (item) {

                item.element.open = item.open;

            }
        );

        state.printSnapshot.directory.forEach(
            function (item) {

                item.element.hidden = item.hidden;

            }
        );

        if (state.printSnapshot.emptyState) {

            const item = state.printSnapshot.emptyState;

            item.element.hidden = item.hidden;

        }

        state.printSnapshot = null;

    }


    /* =====================================================
       08. PRIVACY STORAGE INSPECTION
       ===================================================== */

    function inspectStorage(type) {

        const keys = STORAGE_KEYS[type];

        if (!keys) {

            return {
                available: false,
                count: 0,
                keys: []
            };

        }

        try {

            const storage = type === "local"
                ? window.localStorage
                : window.sessionStorage;

            const existingKeys = keys.filter(
                function (key) {

                    return storage.getItem(key) !== null;

                }
            );

            return {
                available: true,
                count: existingKeys.length,
                keys: existingKeys
            };

        } catch (error) {

            return {
                available: false,
                count: 0,
                keys: []
            };

        }

    }


    function getStorageSummary() {

        const local = inspectStorage("local");

        const session = inspectStorage("session");

        return {
            local: local,
            session: session,
            total: local.count + session.count,
            available: local.available && session.available
        };

    }


    function setStorageStatus(message, type) {

        const status = getElement(
            "privacy-storage-status"
        );

        if (!status) {
            return;
        }

        status.textContent = message || "";

        status.classList.remove(
            "is-success",
            "is-error"
        );

        if (type === "success") {

            status.classList.add("is-success");

        } else if (type === "error") {

            status.classList.add("is-error");

        }

    }


    function refreshStorageInformation(showMessage) {

        const localCount = getElement(
            "privacy-local-count"
        );

        const sessionCount = getElement(
            "privacy-session-count"
        );

        const refreshButton = getElement(
            "privacy-refresh-storage"
        );

        const clearButton = getElement(
            "privacy-clear-storage"
        );

        const summary = getStorageSummary();

        state.storageAvailable = summary.available;

        if (localCount) {

            localCount.textContent =
                summary.local.available
                    ? formatNumber(summary.local.count)
                    : "Unavailable";

        }

        if (sessionCount) {

            sessionCount.textContent =
                summary.session.available
                    ? formatNumber(summary.session.count)
                    : "Unavailable";

        }

        if (refreshButton) {

            refreshButton.disabled = false;

        }

        if (clearButton) {

            clearButton.disabled =
                !summary.available ||
                summary.total === 0;

        }

        if (!summary.available) {

            setStorageStatus(
                "Browser storage is unavailable or restricted. " +
                "Please review your browser's site data settings.",
                "error"
            );

        } else if (showMessage) {

            if (summary.total === 0) {

                setStorageStatus(
                    "No recognised Velora Airways demonstration " +
                    "storage records were found.",
                    "success"
                );

            } else {

                setStorageStatus(
                    "Storage information updated. " +
                    formatNumber(summary.total) +
                    " recognised storage key(s) found.",
                    "success"
                );

            }

        }

        return summary;

    }


    /* =====================================================
       09. STORAGE CONFIRMATION DIALOG
       ===================================================== */

    function resetClearConfirmation() {

        const checkbox = getElement(
            "privacy-clear-confirmation"
        );

        const confirmButton = getElement(
            "privacy-confirm-clear"
        );

        if (checkbox) {
            checkbox.checked = false;
        }

        if (confirmButton) {
            confirmButton.disabled = true;
        }

    }


    function openClearDialog() {

        const summary = refreshStorageInformation(false);

        if (
            !summary.available ||
            summary.total === 0
        ) {
            return;
        }

        const dialog = getElement(
            "privacy-clear-dialog"
        );

        if (!dialog) {
            return;
        }

        resetClearConfirmation();

        if (typeof dialog.showModal === "function") {

            if (!dialog.open) {
                dialog.showModal();
            }

        } else {

            setStorageStatus(
                "This browser does not support the confirmation " +
                "dialog. Please use your browser's site data settings.",
                "error"
            );

        }

    }


    function closeClearDialog() {

        const dialog = getElement(
            "privacy-clear-dialog"
        );

        if (
            dialog &&
            dialog.open &&
            typeof dialog.close === "function"
        ) {

            dialog.close();

        }

        resetClearConfirmation();

    }


    /* =====================================================
       10. TARGETED STORAGE REMOVAL
       ===================================================== */

    function removeRecognisedStorage(type) {

        const keys = STORAGE_KEYS[type];

        const result = {
            removed: 0,
            failed: 0
        };

        if (!keys) {
            return result;
        }

        let storage;

        try {

            storage = type === "local"
                ? window.localStorage
                : window.sessionStorage;

        } catch (error) {

            result.failed = keys.length;

            return result;

        }

        keys.forEach(function (key) {

            try {

                if (storage.getItem(key) !== null) {

                    storage.removeItem(key);

                    if (storage.getItem(key) === null) {

                        result.removed += 1;

                    } else {

                        result.failed += 1;

                    }

                }

            } catch (error) {

                result.failed += 1;

            }

        });

        return result;

    }


    function confirmStorageRemoval() {

        const checkbox = getElement(
            "privacy-clear-confirmation"
        );

        const dialog = getElement(
            "privacy-clear-dialog"
        );

        if (
            !checkbox ||
            !checkbox.checked ||
            !dialog ||
            !dialog.open
        ) {
            return;
        }

        const summary = getStorageSummary();

        if (!summary.available) {

            closeClearDialog();

            refreshStorageInformation(false);

            return;

        }

        const localResult = removeRecognisedStorage("local");

        const sessionResult = removeRecognisedStorage("session");

        const removed =
            localResult.removed +
            sessionResult.removed;

        const failed =
            localResult.failed +
            sessionResult.failed;

        closeClearDialog();

        const remaining = refreshStorageInformation(false);

        if (
            failed > 0 ||
            !remaining.available ||
            remaining.total > 0
        ) {

            setStorageStatus(
                formatNumber(removed) +
                " storage key(s) removed. Some records could " +
                "not be cleared. Please review your browser settings.",
                "error"
            );

        } else {

            setStorageStatus(
                "Demonstration data cleared successfully. " +
                formatNumber(removed) +
                " recognised storage key(s) removed from this " +
                "browser's local storage and current tab session.",
                "success"
            );

        }

        window.dispatchEvent(
            new CustomEvent(
                "velora:demonstration-data-cleared",
                {
                    detail: {
                        removed: removed,
                        failed: failed,
                        simulation: true
                    }
                }
            )
        );

        window.dispatchEvent(
            new CustomEvent(
                "velora:horizon-session-changed"
            )
        );

    }


    /* =====================================================
       11. PRIVACY PAGE INITIALISATION
       ===================================================== */

    function initialisePrivacy() {

        if (currentPage !== "privacy") {
            return;
        }

        const panel = getElement(
            "privacy-storage-panel"
        );

        if (!panel) {
            return;
        }

        const refreshButton = getElement(
            "privacy-refresh-storage"
        );

        const clearButton = getElement(
            "privacy-clear-storage"
        );

        const closeButton = getElement(
            "privacy-close-dialog"
        );

        const cancelButton = getElement(
            "privacy-cancel-clear"
        );

        const confirmButton = getElement(
            "privacy-confirm-clear"
        );

        const checkbox = getElement(
            "privacy-clear-confirmation"
        );

        const dialog = getElement(
            "privacy-clear-dialog"
        );

        if (refreshButton) {

            refreshButton.addEventListener(
                "click",
                function () {

                    refreshStorageInformation(true);

                }
            );

        }

        if (clearButton) {

            clearButton.addEventListener(
                "click",
                openClearDialog
            );

        }

        if (closeButton) {

            closeButton.addEventListener(
                "click",
                closeClearDialog
            );

        }

        if (cancelButton) {

            cancelButton.addEventListener(
                "click",
                closeClearDialog
            );

        }

        if (confirmButton) {

            confirmButton.addEventListener(
                "click",
                confirmStorageRemoval
            );

        }

        if (checkbox && confirmButton) {

            checkbox.addEventListener(
                "change",
                function () {

                    confirmButton.disabled =
                        !checkbox.checked;

                }
            );

        }

        if (dialog) {

            dialog.addEventListener(
                "close",
                function () {

                    resetClearConfirmation();

                    if (
                        clearButton &&
                        !clearButton.disabled
                    ) {
                        clearButton.focus();
                    }

                }
            );

            dialog.addEventListener(
                "cancel",
                resetClearConfirmation
            );

        }

        window.addEventListener(
            "storage",
            function (event) {

                if (
                    event.key === null ||
                    STORAGE_KEYS.local.includes(event.key) ||
                    STORAGE_KEYS.session.includes(event.key)
                ) {

                    refreshStorageInformation(false);

                }

            }
        );

        window.addEventListener(
            "focus",
            function () {

                refreshStorageInformation(false);

            }
        );

        refreshStorageInformation(false);

    }


    /* =====================================================
       12. SITEMAP DIRECTORY UTILITIES
       ===================================================== */

    function getSitemapCards() {

        return Array.from(
            document.querySelectorAll(
                ".legal-directory-card[data-sitemap-category]"
            )
        );

    }


    function getSitemapFilters() {

        return Array.from(
            document.querySelectorAll(
                "[data-sitemap-filter]"
            )
        );

    }


    function getSitemapStatistics() {

        const cards = getSitemapCards();

        let totalPages = 0;
        let visiblePages = 0;
        let visibleCategories = 0;

        cards.forEach(function (card) {

            const items = Array.from(
                card.querySelectorAll(
                    ".legal-directory-links li"
                )
            );

            totalPages += items.length;

            if (!card.hidden) {

                visibleCategories += 1;

                visiblePages += items.filter(
                    function (item) {

                        return !item.hidden;

                    }
                ).length;

            }

        });

        return {
            totalPages: totalPages,
            visiblePages: visiblePages,
            totalCategories: cards.length,
            visibleCategories: visibleCategories
        };

    }


    /* =====================================================
       13. SITEMAP SEARCH MATCHING
       ===================================================== */

    function matchesSitemapSearch(item, card, query) {

        if (!query) {
            return true;
        }

        const link = item.querySelector("a");

        const header = card.querySelector(
            ".legal-directory-header"
        );

        const searchableText = normaliseText([

            item.textContent,

            item.dataset.keywords || "",

            link
                ? link.getAttribute("href")
                : "",

            header
                ? header.textContent
                : "",

            card.dataset.sitemapCategory || ""

        ].join(" "));

        const tokens = normaliseText(query)
            .split(/\s+/)
            .filter(Boolean);

        return tokens.every(function (token) {

            return searchableText.includes(token);

        });

    }


    /* =====================================================
       14. SITEMAP FILTER INTERFACE
       ===================================================== */

    function updateSitemapFilterButtons() {

        getSitemapFilters().forEach(
            function (button) {

                const isActive =
                    button.dataset.sitemapFilter ===
                    state.sitemapCategory;

                button.classList.toggle(
                    "is-active",
                    isActive
                );

                button.setAttribute(
                    "aria-pressed",
                    String(isActive)
                );

            }
        );

    }


    function updateSitemapURL() {

        try {

            const url = new URL(window.location.href);

            if (state.sitemapSearch) {

                url.searchParams.set(
                    "search",
                    state.sitemapSearch
                );

            } else {

                url.searchParams.delete("search");

            }

            if (state.sitemapCategory !== "all") {

                url.searchParams.set(
                    "category",
                    state.sitemapCategory
                );

            } else {

                url.searchParams.delete("category");

            }

            window.history.replaceState(
                null,
                "",
                url.toString()
            );

        } catch (error) {

            console.warn(
                "Velora Legal: Unable to update sitemap URL.",
                error
            );

        }

    }


    function updateSitemapResults(updateURL) {

        if (currentPage !== "sitemap") {
            return null;
        }

        const cards = getSitemapCards();

        cards.forEach(function (card) {

            const categoryMatches =
                state.sitemapCategory === "all" ||
                card.dataset.sitemapCategory ===
                    state.sitemapCategory;

            const items = card.querySelectorAll(
                ".legal-directory-links li"
            );

            let visibleItems = 0;

            items.forEach(function (item) {

                const searchMatches = matchesSitemapSearch(
                    item,
                    card,
                    state.sitemapSearch
                );

                const visible =
                    categoryMatches &&
                    searchMatches;

                item.hidden = !visible;

                if (visible) {
                    visibleItems += 1;
                }

            });

            card.hidden = visibleItems === 0;

            const count = card.querySelector(
                "[data-sitemap-category-count]"
            );

            if (count) {

                count.textContent =
                    formatNumber(visibleItems) +
                    " page" +
                    (visibleItems === 1 ? "" : "s");

            }

        });

        const statistics = getSitemapStatistics();

        const count = getElement(
            "sitemap-result-count"
        );

        const empty = getElement(
            "sitemap-empty"
        );

        const directory = getElement(
            "sitemap-directory"
        );

        const clearButton = getElement(
            "sitemap-search-clear"
        );

        if (count) {

            count.textContent =
                "Showing " +
                formatNumber(statistics.visiblePages) +
                " of " +
                formatNumber(statistics.totalPages) +
                " pages";

        }

        if (empty) {

            empty.hidden =
                statistics.visiblePages !== 0;

        }

        if (directory) {

            directory.hidden =
                statistics.visiblePages === 0;

        }

        if (clearButton) {

            clearButton.hidden =
                !state.sitemapSearch;

        }

        document.querySelectorAll(
            "[data-sitemap-total-pages]"
        ).forEach(function (element) {

            element.textContent = formatNumber(
                statistics.totalPages
            );

        });

        document.querySelectorAll(
            "[data-sitemap-total-categories]"
        ).forEach(function (element) {

            element.textContent = formatNumber(
                statistics.totalCategories
            );

        });

        updateSitemapFilterButtons();

        if (updateURL !== false) {

            updateSitemapURL();

        }

        return statistics;

    }


    /* =====================================================
       15. SITEMAP SEARCH AND RESET
       ===================================================== */

    function searchSitemap(query) {

        if (currentPage !== "sitemap") {
            return null;
        }

        state.sitemapSearch = String(query || "")
            .trim()
            .slice(0, 150);

        const input = getElement(
            "sitemap-search"
        );

        if (
            input &&
            input.value.trim() !== state.sitemapSearch
        ) {

            input.value = state.sitemapSearch;

        }

        return updateSitemapResults(true);

    }


    function filterSitemap(category) {

        if (currentPage !== "sitemap") {
            return null;
        }

        const validCategories = [
            "all",
            ...getSitemapCards().map(function (card) {

                return card.dataset.sitemapCategory;

            })
        ];

        if (!validCategories.includes(category)) {
            return null;
        }

        state.sitemapCategory = category;

        return updateSitemapResults(true);

    }


    function resetSitemap() {

        if (currentPage !== "sitemap") {
            return null;
        }

        state.sitemapSearch = "";

        state.sitemapCategory = "all";

        const input = getElement(
            "sitemap-search"
        );

        if (input) {

            input.value = "";

        }

        return updateSitemapResults(true);

    }


    /* =====================================================
       16. SITEMAP URL RESTORATION
       ===================================================== */

    function restoreSitemapFilters() {

        const parameters = new URLSearchParams(
            window.location.search
        );

        const search =
            parameters.get("search") ||
            parameters.get("q") ||
            "";

        const category =
            parameters.get("category") ||
            "all";

        const validCategories = [
            "all",
            ...getSitemapCards().map(function (card) {

                return card.dataset.sitemapCategory;

            })
        ];

        state.sitemapSearch = search
            .trim()
            .slice(0, 150);

        state.sitemapCategory =
            validCategories.includes(category)
                ? category
                : "all";

        const input = getElement(
            "sitemap-search"
        );

        if (input) {

            input.value = state.sitemapSearch;

        }

    }


    /* =====================================================
       17. SITEMAP INITIALISATION
       ===================================================== */

    function initialiseSitemap() {

        if (currentPage !== "sitemap") {
            return;
        }

        const input = getElement(
            "sitemap-search"
        );

        const form = getElement(
            "sitemap-search-form"
        );

        const clearButton = getElement(
            "sitemap-search-clear"
        );

        const resetButton = getElement(
            "sitemap-reset"
        );

        restoreSitemapFilters();

        if (input) {

            input.addEventListener(
                "input",
                function () {

                    searchSitemap(input.value);

                }
            );

            input.addEventListener(
                "keydown",
                function (event) {

                    if (event.key === "Escape") {

                        searchSitemap("");

                    }

                }
            );

        }

        if (form) {

            form.addEventListener(
                "submit",
                function (event) {

                    event.preventDefault();

                    searchSitemap(
                        input ? input.value : ""
                    );

                }
            );

        }

        if (clearButton) {

            clearButton.addEventListener(
                "click",
                function () {

                    searchSitemap("");

                    if (input) {
                        input.focus();
                    }

                }
            );

        }

        if (resetButton) {

            resetButton.addEventListener(
                "click",
                function () {

                    resetSitemap();

                    if (input) {
                        input.focus();
                    }

                }
            );

        }

        getSitemapFilters().forEach(
            function (button) {

                button.addEventListener(
                    "click",
                    function () {

                        filterSitemap(
                            button.dataset.sitemapFilter
                        );

                    }
                );

            }
        );

        window.addEventListener(
            "popstate",
            function () {

                restoreSitemapFilters();

                updateSitemapResults(false);

            }
        );

        updateSitemapResults(false);

    }


    /* =====================================================
       18. LEGAL FAQ ACCORDIONS
       ===================================================== */

    function initialiseFAQ() {

        const groups = document.querySelectorAll(
            ".legal-faq-list"
        );

        groups.forEach(function (group) {

            const questions = Array.from(
                group.querySelectorAll(".legal-faq")
            );

            questions.forEach(function (question) {

                question.addEventListener(
                    "toggle",
                    function () {

                        if (
                            !question.open ||
                            state.printSnapshot
                        ) {
                            return;
                        }

                        questions.forEach(
                            function (otherQuestion) {

                                if (
                                    otherQuestion !== question &&
                                    otherQuestion.open
                                ) {

                                    otherQuestion.open = false;

                                }

                            }
                        );

                    }
                );

            });

        });

    }


    /* =====================================================
       19. PUBLIC LEGAL API
       ===================================================== */

    window.VeloraLegal = Object.freeze({

        getCurrentPage: function () {

            return currentPage;

        },

        getActiveSection: function () {

            return state.activeSection;

        },

        getStorageSummary: getStorageSummary,

        getRecognisedStorageKeys: function () {

            return {
                local: [...STORAGE_KEYS.local],
                session: [...STORAGE_KEYS.session]
            };

        },

        refreshStorageInformation: function () {

            return refreshStorageInformation(true);

        },

        scrollToSection: function (id) {

            return scrollToSection(id, true);

        },

        getSitemapStatistics: getSitemapStatistics,

        getSitemapFilters: function () {

            return {
                category: state.sitemapCategory,
                search: state.sitemapSearch
            };

        },

        searchSitemap: searchSitemap,

        filterSitemap: filterSitemap,

        resetSitemap: resetSitemap

    });


    /* =====================================================
       20. MAIN INITIALISATION
       ===================================================== */

    function initialise() {

        initialiseNavigation();

        initialiseTableOfContents();

        initialiseBackToTop();

        initialisePrint();

        initialisePrivacy();

        initialiseSitemap();

        initialiseFAQ();

        document.addEventListener(
            "velora:components-ready",
            scheduleScrollUpdate
        );

        window.addEventListener(
            "load",
            scheduleScrollUpdate,
            { once: true }
        );

        document.dispatchEvent(
            new CustomEvent(
                "velora:legal-ready",
                {
                    detail: {
                        page: currentPage,
                        simulation: true
                    }
                }
            )
        );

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
   END OF SHARED LEGAL & POLICIES CONTROLLER
   ========================================================= */
