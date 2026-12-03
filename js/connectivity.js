
/* =========================================================
   VELORA AIRWAYS
   INFLIGHT CONNECTIVITY CONTROLLER
   ========================================================= */

(function () {

    "use strict";


    /* =====================================================
       01. CONFIGURATION
       ===================================================== */

    const DATA_URL = "data/fares.json";

    const PACKAGE_IDS = [
        "messaging",
        "standard",
        "premium"
    ];

    const PACKAGES = {

        messaging: {

            name: "Messaging",

            icon: "message-circle",

            description:
                "Stay in touch with friends, family and colleagues through supported text-based messaging applications.",

            reasons: [
                "Suitable for essential text communication.",
                "Our lowest-priced connectivity package.",
                "Ideal when general browsing is unnecessary."
            ]

        },

        standard: {

            name: "Standard",

            icon: "globe",

            description:
                "Enjoy a balanced connection for everyday web browsing, emails, messaging and light social media usage.",

            reasons: [
                "Supports everyday browsing and communication.",
                "Balances connectivity features and cost.",
                "Suitable for light online activities."
            ]

        },

        premium: {

            name: "Premium",

            icon: "wifi",

            description:
                "Discover enhanced connectivity for extended browsing, more extensive email usage and supported cloud-based tasks.",

            reasons: [
                "Designed for more demanding online activities.",
                "Includes all Standard package capabilities.",
                "Suitable for extended connectivity needs."
            ]

        }

    };


    /* =====================================================
       02. APPLICATION STATE
       ===================================================== */

    const state = {

        prices: {},

        ready: false,

        loading: false,

        recommendation: null,

        selectedPackage: null,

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

    function validPackage(id) {

        return PACKAGE_IDS.includes(id);

    }

    function formatPrice(value, decimals = 2) {

        return new Intl.NumberFormat("en-MY", {

            minimumFractionDigits: decimals,

            maximumFractionDigits: decimals

        }).format(value);

    }

    function formatMoney(value) {

        return "MYR " + formatPrice(value);

    }

    function formatPackagePrice(value) {

        return formatPrice(

            value,

            Number.isInteger(value) ? 0 : 2

        );

    }

    function setIcon(id, icon) {

        const element = $(id);

        if (element) {

            element.setAttribute(

                "href",

                "assets/icons/icons.svg#" + icon

            );

        }

    }

    function scrollToSection(id) {

        const section = $(id);

        if (!section) {

            return;

        }

        const reducedMotion = window.matchMedia(

            "(prefers-reduced-motion: reduce)"

        ).matches;

        section.scrollIntoView({

            behavior: reducedMotion ? "auto" : "smooth",

            block: "start"

        });

    }


    /* =====================================================
       04. DATABASE PRICE EXTRACTION
       ===================================================== */

    function extractPrice(entry) {

        if (typeof entry === "number") {

            return entry;

        }

        if (
            typeof entry === "string" &&
            entry.trim() !== ""
        ) {

            return Number(entry);

        }

        if (entry && typeof entry === "object") {

            const value =

                entry.price ??
                entry.priceMYR ??
                entry.priceMyr ??
                entry.pricePerSegment ??
                entry.pricePerPassenger ??
                entry.amount ??
                entry.fee ??
                entry.cost;

            if (
                value !== undefined &&
                value !== null
            ) {

                return extractPrice(value);

            }

        }

        return NaN;

    }

    function findPackageEntry(collection, packageId) {

        if (!collection) {

            return null;

        }

        if (Array.isArray(collection)) {

            return collection.find(function (item) {

                if (!item || typeof item !== "object") {

                    return false;

                }

                const id = String(

                    item.id ??
                    item.code ??
                    item.package ??
                    item.name ??
                    ""

                ).trim().toLowerCase();

                return id === packageId;

            });

        }

        if (typeof collection === "object") {

            return collection[packageId];

        }

        return null;

    }

    function extractWifiPrices(database) {

        if (!database || typeof database !== "object") {

            throw new Error("Invalid fare database.");

        }

        const services = database.additionalServices || {};

        const wifi =

            services.wifi ??
            services.wiFi ??
            services.wifiPackages ??
            database.wifi ??
            database.wifiPackages;

        if (!wifi) {

            throw new Error(

                "Wi-Fi configuration is missing."

            );

        }

        const collections = [

            wifi.packages,

            wifi.options,

            wifi.plans,

            wifi.prices,

            wifi

        ];

        const prices = {};

        PACKAGE_IDS.forEach(function (packageId) {

            let price = NaN;

            for (const collection of collections) {

                const entry = findPackageEntry(

                    collection,

                    packageId

                );

                const candidate = extractPrice(entry);

                if (

                    Number.isFinite(candidate) &&

                    candidate >= 0

                ) {

                    price = candidate;

                    break;

                }

            }

            if (!Number.isFinite(price)) {

                throw new Error(

                    "Missing Wi-Fi price: " + packageId

                );

            }

            prices[packageId] = price;

        });

        return prices;

    }


    /* =====================================================
       05. INTERACTIVE CONTROL STATES
       ===================================================== */

    function setControlsDisabled(disabled) {

        const controls = document.querySelectorAll(

            "[data-wifi-select], " +

            "#wifi-recommendation-form button, " +

            "#wifi-recommendation-form input, " +

            "#wifi-estimator-form select, " +

            "#wifi-result-select"

        );

        controls.forEach(function (control) {

            control.disabled = disabled;

        });

    }

    function clearDisplayedPrices() {

        document.querySelectorAll(

            "[data-wifi-price]"

        ).forEach(function (element) {

            element.textContent = "—";

        });

        document.querySelectorAll(

            "[data-wifi-total]"

        ).forEach(function (element) {

            element.textContent = "Unavailable";

        });

        setText("wifi-estimator-total", "—");

        setText("wifi-estimator-unit", "Unavailable");

    }


    /* =====================================================
       06. LOAD FARE DATABASE
       ===================================================== */

    async function loadWifiPackages() {

        if (state.loading) {

            return;

        }

        state.loading = true;

        state.ready = false;

        state.prices = {};

        setControlsDisabled(true);

        clearDisplayedPrices();

        resetRecommendation();

        setHidden("wifi-loading", false);

        setHidden("wifi-error", true);

        setHidden("wifi-package-grid", true);

        try {

            const response = await fetch(DATA_URL);

            if (!response.ok) {

                throw new Error(

                    "Unable to retrieve fare database."

                );

            }

            const database = await response.json();

            state.prices = extractWifiPrices(database);

            state.ready = true;

            renderPackagePrices();

            updateEstimator();

            setHidden("wifi-package-grid", false);

            setControlsDisabled(false);

        } catch (error) {

            console.error(

                "Velora connectivity database error:",

                error

            );

            state.ready = false;

            state.prices = {};

            clearDisplayedPrices();

            setHidden("wifi-error", false);

            setHidden("wifi-package-grid", true);

            setControlsDisabled(true);

        } finally {

            state.loading = false;

            setHidden("wifi-loading", true);

        }

    }


    /* =====================================================
       07. RENDER PACKAGE PRICES
       ===================================================== */

    function renderPackagePrices() {

        if (!state.ready) {

            return;

        }

        document.querySelectorAll(

            "[data-wifi-price]"

        ).forEach(function (element) {

            const packageId = element.dataset.wifiPrice;

            if (validPackage(packageId)) {

                element.textContent = formatPackagePrice(

                    state.prices[packageId]

                );

            }

        });

        document.querySelectorAll(

            "[data-wifi-total]"

        ).forEach(function (element) {

            const packageId = element.dataset.wifiTotal;

            if (validPackage(packageId)) {

                element.textContent = formatMoney(

                    state.prices[packageId]

                );

            }

        });

        updateEstimatorOptions();

    }

    function updateEstimatorOptions() {

        const select = $("wifi-estimator-package");

        if (!select || !state.ready) {

            return;

        }

        Array.from(select.options).forEach(

            function (option) {

                const id = option.value;

                if (validPackage(id)) {

                    option.textContent =

                        PACKAGES[id].name +

                        " — " +

                        formatMoney(state.prices[id]);

                }

            }

        );

    }


    /* =====================================================
       08. RECOMMENDATION ALGORITHM
       ===================================================== */

    function recommendPackage(usage, duration, priority) {

        let packageId = "standard";

        const reasons = [];


        /* Messaging requirements */

        if (usage === "messaging") {

            packageId = "messaging";

            reasons.push(

                "Your main requirement is text-based messaging."

            );

            reasons.push(

                "A higher-priced browsing package is unnecessary for your stated usage."

            );

        }


        /* Everyday browsing requirements */

        else if (usage === "browsing") {

            packageId = "standard";

            reasons.push(

                "You require browsing, email and everyday online communication."

            );

            if (

                priority === "enhanced" &&

                duration === "long"

            ) {

                packageId = "premium";

                reasons.push(

                    "Your long-haul journey and preference for enhanced connectivity favour Premium."

                );

            } else if (priority === "budget") {

                reasons.push(

                    "Standard provides your required features without the higher Premium price."

                );

            } else {

                reasons.push(

                    "Standard offers a suitable balance of functionality and cost."

                );

            }

        }


        /* Productivity requirements */

        else if (usage === "productivity") {

            packageId = "premium";

            reasons.push(

                "Your intended online activities require more extensive connectivity."

            );

            reasons.push(

                "Premium is designed for supported cloud-based tasks and extended usage."

            );

            if (priority === "budget") {

                reasons.push(

                    "Although Premium costs more, Standard may not meet all your stated productivity needs."

                );

            }

        }


        /* Flight duration considerations */

        if (duration === "short") {

            reasons.push(

                "Your flight is less than three hours."

            );

        } else if (duration === "medium") {

            reasons.push(

                "Your flight is between three and six hours."

            );

        } else if (duration === "long") {

            reasons.push(

                "Your flight exceeds six hours, making connectivity planning more useful."

            );

        }

        return {

            packageId: packageId,

            reasons: reasons

        };

    }


    /* =====================================================
       09. RENDER RECOMMENDATION
       ===================================================== */

    function renderRecommendation(result) {

        if (

            !state.ready ||

            !result ||

            !validPackage(result.packageId)

        ) {

            return;

        }

        const packageId = result.packageId;

        const selected = PACKAGES[packageId];

        state.recommendation = packageId;

        setText(

            "wifi-result-name",

            selected.name

        );

        setText(

            "wifi-result-price",

            formatPackagePrice(state.prices[packageId])

        );

        setText(

            "wifi-result-description",

            selected.description

        );

        setIcon(

            "wifi-result-icon",

            selected.icon

        );

        const list = $("wifi-result-reasons");

        if (list) {

            const fragment =

                document.createDocumentFragment();

            result.reasons.forEach(function (reason) {

                const item = document.createElement("li");

                item.textContent = reason;

                fragment.appendChild(item);

            });

            list.replaceChildren(fragment);

        }

        setHidden(

            "wifi-recommendation-placeholder",

            true

        );

        setHidden(

            "wifi-recommendation-content",

            false

        );

        const estimator = $("wifi-estimator-package");

        if (estimator) {

            estimator.value = packageId;

            updateEstimator();

        }

    }

    function resetRecommendation() {

        state.recommendation = null;

        setHidden(

            "wifi-recommendation-placeholder",

            false

        );

        setHidden(

            "wifi-recommendation-content",

            true

        );

        const reasons = $("wifi-result-reasons");

        if (reasons) {

            reasons.replaceChildren();

        }

    }


    /* =====================================================
       10. RECOMMENDATION FORM
       ===================================================== */

    function initialiseRecommendation() {

        const form = $("wifi-recommendation-form");

        const selectButton = $("wifi-result-select");

        if (form) {

            form.addEventListener(

                "submit",

                function (event) {

                    event.preventDefault();

                    if (!state.ready) {

                        return;

                    }

                    const data = new FormData(form);

                    const usage = data.get("usage");

                    const duration = data.get("duration");

                    const priority = data.get("priority");

                    const validUsages = [

                        "messaging",

                        "browsing",

                        "productivity"

                    ];

                    const validDurations = [

                        "short",

                        "medium",

                        "long"

                    ];

                    const validPriorities = [

                        "budget",

                        "balanced",

                        "enhanced"

                    ];

                    if (

                        !validUsages.includes(usage) ||

                        !validDurations.includes(duration) ||

                        !validPriorities.includes(priority)

                    ) {

                        return;

                    }

                    const result = recommendPackage(

                        usage,

                        duration,

                        priority

                    );

                    renderRecommendation(result);

                    if (

                        window.matchMedia(

                            "(max-width: 900px)"

                        ).matches

                    ) {

                        scrollToSection(

                            "wifi-recommendation-result"

                        );

                    }

                }

            );

            form.addEventListener(

                "reset",

                resetRecommendation

            );

            form.addEventListener(

                "change",

                function () {

                    if (state.recommendation) {

                        resetRecommendation();

                    }

                }

            );

        }

        if (selectButton) {

            selectButton.addEventListener(

                "click",

                function () {

                    if (

                        state.ready &&

                        state.recommendation

                    ) {

                        openPackageDialog(

                            state.recommendation

                        );

                    }

                }

            );

        }

    }


    /* =====================================================
       11. COST ESTIMATOR
       ===================================================== */

    function getValidInteger(value, minimum, maximum) {

        const number = Number(value);

        if (!Number.isInteger(number)) {

            return minimum;

        }

        return Math.min(

            maximum,

            Math.max(minimum, number)

        );

    }

    function updateEstimator() {

        if (!state.ready) {

            return;

        }

        const packageSelect = $("wifi-estimator-package");

        const passengerSelect = $("wifi-estimator-passengers");

        const segmentSelect = $("wifi-estimator-segments");

        if (

            !packageSelect ||

            !passengerSelect ||

            !segmentSelect

        ) {

            return;

        }

        const packageId = validPackage(packageSelect.value)

            ? packageSelect.value

            : "standard";

        const passengers = getValidInteger(

            passengerSelect.value,

            1,

            9

        );

        const segments = getValidInteger(

            segmentSelect.value,

            1,

            4

        );

        const unitPrice = state.prices[packageId];

        const total = unitPrice * passengers * segments;

        setText(

            "wifi-estimator-total",

            formatPrice(total)

        );

        setText(

            "wifi-estimator-name",

            PACKAGES[packageId].name

        );

        setText(

            "wifi-estimator-unit",

            formatMoney(unitPrice)

        );

        setText(

            "wifi-estimator-passenger-count",

            String(passengers)

        );

        setText(

            "wifi-estimator-segment-count",

            String(segments)

        );

    }

    function initialiseEstimator() {

        const form = $("wifi-estimator-form");

        if (!form) {

            return;

        }

        form.addEventListener(

            "change",

            updateEstimator

        );

        form.addEventListener(

            "submit",

            function (event) {

                event.preventDefault();

                updateEstimator();

            }

        );

    }


    /* =====================================================
       12. PACKAGE SELECTION DIALOG
       ===================================================== */

    function openPackageDialog(packageId) {

        if (

            !state.ready ||

            !validPackage(packageId)

        ) {

            return;

        }

        const dialog = $("wifi-package-dialog");

        if (!dialog) {

            return;

        }

        const selected = PACKAGES[packageId];

        state.selectedPackage = packageId;

        state.previousFocus = document.activeElement;

        setText(

            "wifi-dialog-title",

            selected.name + " Wi-Fi"

        );

        setText(

            "wifi-dialog-price",

            formatPackagePrice(state.prices[packageId])

        );

        setText(

            "wifi-dialog-description",

            selected.description

        );

        setIcon(

            "wifi-dialog-icon",

            selected.icon

        );

        if (!dialog.open) {

            dialog.showModal();

        }

        dialog.scrollTop = 0;

        const closeButton = $("wifi-dialog-close");

        if (closeButton) {

            closeButton.focus();

        }

    }

    function closePackageDialog() {

        const dialog = $("wifi-package-dialog");

        if (dialog && dialog.open) {

            dialog.close();

        }

    }

    function estimateSelectedPackage() {

        if (!validPackage(state.selectedPackage)) {

            return;

        }

        const select = $("wifi-estimator-package");

        if (!select) {

            return;

        }

        select.value = state.selectedPackage;

        updateEstimator();

        closePackageDialog();

        requestAnimationFrame(function () {

            select.focus({

                preventScroll: true

            });

            scrollToSection("wifi-estimator");

        });

    }

    function initialisePackageDialog() {

        const dialog = $("wifi-package-dialog");

        const closeButton = $("wifi-dialog-close");

        const cancelButton = $("wifi-dialog-cancel");

        const estimateButton = $("wifi-dialog-estimate");

        if (!dialog) {

            return;

        }

        document.querySelectorAll(

            "[data-wifi-select]"

        ).forEach(function (button) {

            button.addEventListener(

                "click",

                function () {

                    openPackageDialog(

                        button.dataset.wifiSelect

                    );

                }

            );

        });

        [closeButton, cancelButton].forEach(

            function (button) {

                if (button) {

                    button.addEventListener(

                        "click",

                        closePackageDialog

                    );

                }

            }

        );

        if (estimateButton) {

            estimateButton.addEventListener(

                "click",

                estimateSelectedPackage

            );

        }


        /* Close when clicking outside the dialog */

        dialog.addEventListener(

            "click",

            function (event) {

                if (event.target !== dialog) {

                    return;

                }

                const rect = dialog.getBoundingClientRect();

                const outside =

                    event.clientX < rect.left ||

                    event.clientX > rect.right ||

                    event.clientY < rect.top ||

                    event.clientY > rect.bottom;

                if (outside) {

                    closePackageDialog();

                }

            }

        );


        /* Restore keyboard focus */

        dialog.addEventListener(

            "close",

            function () {

                if (

                    state.previousFocus &&

                    state.previousFocus.isConnected &&

                    typeof state.previousFocus.focus ===

                        "function"

                ) {

                    state.previousFocus.focus({

                        preventScroll: true

                    });

                }

                state.previousFocus = null;

            }

        );

    }


    /* =====================================================
       13. FAQ ACCORDION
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

                        items.forEach(function (other) {

                            if (

                                other !== item &&

                                other.open

                            ) {

                                other.open = false;

                            }

                        });

                    }

                );

            });

        });

    }


    /* =====================================================
       14. EXPERIENCE NAVIGATION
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
       15. RETRY CONTROL
       ===================================================== */

    function initialiseRetry() {

        const button = $("wifi-retry");

        if (button) {

            button.addEventListener(

                "click",

                loadWifiPackages

            );

        }

    }


    /* =====================================================
       16. APPLICATION INITIALISATION
       ===================================================== */

    function initialise() {

        if (

            document.body.dataset.experience !==

            "connectivity"

        ) {

            return;

        }

        initialiseRecommendation();

        initialiseEstimator();

        initialisePackageDialog();

        initialiseFAQ();

        initialiseExperienceNavigation();

        initialiseRetry();

        loadWifiPackages();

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
   END OF INFLIGHT CONNECTIVITY CONTROLLER
   ========================================================= */
