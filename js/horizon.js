
/* =========================================================
   VELORA AIRWAYS
   VELORA HORIZON — OVERVIEW CONTROLLER
   ========================================================= */

(function () {

    "use strict";


    /* =====================================================
       01. CONFIGURATION
       ===================================================== */

    const CONFIG = Object.freeze({

        faresPath: "data/fares.json",

        storage: Object.freeze({
            members: "veloraHorizonMembers",
            session: "veloraHorizonSession"
        }),

        minimumFare: 1,

        maximumFare: 100000,

        cabins: Object.freeze({
            economy: "Economy",
            "premium-economy": "Premium Economy",
            business: "Business",
            first: "First Class"
        }),

        packages: Object.freeze({
            essential: "Essential",
            comfort: "Comfort",
            flex: "Flex"
        }),

        tiers: Object.freeze({
            blue: "Blue",
            silver: "Silver",
            gold: "Gold",
            platinum: "Platinum"
        })

    });


    /* =====================================================
       02. APPLICATION STATE
       ===================================================== */

    const state = {

        configuration: null,

        configurationPromise: null,

        member: null,

        loading: false,

        initialised: false

    };


    /* =====================================================
       03. GENERAL UTILITIES
       ===================================================== */

    function getElement(id) {

        return document.getElementById(id);

    }


    function setText(id, value) {

        const element = getElement(id);

        if (element) {

            element.textContent = String(value);

        }

    }


    function setHidden(id, hidden) {

        const element = getElement(id);

        if (element) {

            element.hidden = Boolean(hidden);

        }

    }


    function normalise(value) {

        return String(value ?? "")
            .trim()
            .toLowerCase();

    }


    function hasKey(object, key) {

        return Object.prototype.hasOwnProperty.call(
            object,
            key
        );

    }


    function formatNumber(value) {

        return new Intl.NumberFormat("en-MY", {
            maximumFractionDigits: 0
        }).format(value);

    }


    function formatMoney(value) {

        return new Intl.NumberFormat("en-MY", {

            style: "currency",

            currency: "MYR",

            currencyDisplay: "code",

            minimumFractionDigits: 2,

            maximumFractionDigits: 2

        }).format(value);

    }


    function formatMultiplier(value) {

        return new Intl.NumberFormat("en-MY", {

            minimumFractionDigits: 0,

            maximumFractionDigits: 4

        }).format(value) + "\u00D7";

    }


    function positiveNumber(value, label) {

        if (
            typeof value !== "number" ||
            !Number.isFinite(value) ||
            value <= 0
        ) {

            throw new Error(
                "Invalid earning rate: " + label
            );

        }

        return value;

    }


    function readStorage(storageName, key) {

        try {

            const storage = window[storageName];

            const value = storage.getItem(key);

            if (!value) {

                return null;

            }

            return JSON.parse(value);

        } catch (error) {

            return null;

        }

    }


    /* =====================================================
       04. VALIDATE FARE DATABASE
       ===================================================== */

    function buildConfiguration(database) {

        if (
            !database ||
            typeof database !== "object"
        ) {

            throw new Error(
                "The fare database is invalid."
            );

        }

        if (database.currency !== "MYR") {

            throw new Error(
                "Unsupported fare currency."
            );

        }

        const loyalty = database.loyalty;

        const farePackages = database.farePackages;

        if (!loyalty || !farePackages) {

            throw new Error(
                "Horizon earning information is missing."
            );

        }

        const baseRate = positiveNumber(

            loyalty.pointsPerMYR,

            "Base points per MYR"

        );

        const cabinMultipliers = {};

        const packageMultipliers = {};

        const tierMultipliers = {};


        Object.keys(CONFIG.cabins).forEach(function (id) {

            cabinMultipliers[id] = positiveNumber(

                loyalty.cabinBonus?.[id],

                CONFIG.cabins[id]

            );

        });


        Object.keys(CONFIG.packages).forEach(function (id) {

            packageMultipliers[id] = positiveNumber(

                farePackages[id]?.pointsMultiplier,

                CONFIG.packages[id]

            );

        });


        Object.keys(CONFIG.tiers).forEach(function (id) {

            tierMultipliers[id] = positiveNumber(

                loyalty.tierBonus?.[id],

                CONFIG.tiers[id]

            );

        });


        return Object.freeze({

            currency: "MYR",

            baseRate: baseRate,

            cabinMultipliers:
                Object.freeze(cabinMultipliers),

            packageMultipliers:
                Object.freeze(packageMultipliers),

            tierMultipliers:
                Object.freeze(tierMultipliers),

            rounding: "floor",

            simulation: true

        });

    }


    /* =====================================================
       05. LOAD HORIZON EARNING CONFIGURATION
       ===================================================== */

    async function loadConfiguration() {

        if (state.configuration) {

            return state.configuration;

        }

        if (state.configurationPromise) {

            return state.configurationPromise;

        }

        state.configurationPromise = (async function () {

            const response = await fetch(

                CONFIG.faresPath,

                {
                    cache: "no-cache"
                }

            );

            if (!response.ok) {

                throw new Error(
                    "Unable to load fare information."
                );

            }

            const database = await response.json();

            state.configuration =
                buildConfiguration(database);

            return state.configuration;

        })();

        try {

            return await state.configurationPromise;

        } finally {

            state.configurationPromise = null;

        }

    }


    /* =====================================================
       06. HORIZON POINTS CALCULATION ENGINE
       ===================================================== */

    function calculatePoints(details, configuration) {

        const rates =
            configuration || state.configuration;

        if (!rates) {

            throw new Error(
                "Horizon earning rates are unavailable."
            );

        }

        if (!details || typeof details !== "object") {

            throw new Error(
                "Please provide valid journey information."
            );

        }

        const fare = Number(details.fare);

        const cabin = normalise(details.cabin);

        const farePackage = normalise(details.package);

        const tier = normalise(details.tier);


        /* Validate eligible fare amount */

        if (
            !Number.isFinite(fare) ||
            fare < CONFIG.minimumFare ||
            fare > CONFIG.maximumFare
        ) {

            throw new Error(

                "Enter an eligible fare between MYR 1 " +
                "and MYR 100,000."

            );

        }


        /* Validate selected cabin */

        if (!hasKey(CONFIG.cabins, cabin)) {

            throw new Error(
                "Please select a valid cabin class."
            );

        }


        /* Validate selected fare package */

        if (!hasKey(CONFIG.packages, farePackage)) {

            throw new Error(
                "Please select a valid fare package."
            );

        }


        /* Validate selected membership tier */

        if (!hasKey(CONFIG.tiers, tier)) {

            throw new Error(
                "Please select a valid membership tier."
            );

        }


        /* Retrieve earning multipliers */

        const baseRate = rates.baseRate;

        const cabinMultiplier =
            rates.cabinMultipliers[cabin];

        const packageMultiplier =
            rates.packageMultipliers[farePackage];

        const tierMultiplier =
            rates.tierMultipliers[tier];


        /* Calculate estimated points */

        const eligibleFare =
            Math.round(fare * 100) / 100;

        const basePoints =
            eligibleFare * baseRate;

        const cabinAdjustedPoints =
            basePoints * cabinMultiplier;

        const packageAdjustedPoints =
            cabinAdjustedPoints * packageMultiplier;

        const rawPoints =
            packageAdjustedPoints * tierMultiplier;

        if (!Number.isFinite(rawPoints)) {

            throw new Error(
                "The points calculation could not be completed."
            );

        }

        const estimatedPoints = Math.floor(rawPoints);


        return {

            currency: "MYR",

            eligibleFare: eligibleFare,

            cabin: cabin,

            cabinName: CONFIG.cabins[cabin],

            package: farePackage,

            packageName: CONFIG.packages[farePackage],

            tier: tier,

            tierName: CONFIG.tiers[tier],

            baseRate: baseRate,

            cabinMultiplier: cabinMultiplier,

            packageMultiplier: packageMultiplier,

            tierMultiplier: tierMultiplier,

            basePoints: basePoints,

            cabinAdjustedPoints: cabinAdjustedPoints,

            packageAdjustedPoints: packageAdjustedPoints,

            rawPoints: rawPoints,

            estimatedPoints: estimatedPoints,

            rounding: "floor",

            simulation: true,

            pointsCredited: false

        };

    }


    /* =====================================================
       07. UPDATE MEMBERSHIP MULTIPLIERS
       ===================================================== */

    function updateTierMultipliers() {

        if (!state.configuration) {

            return;

        }

        const elements = document.querySelectorAll(

            "[data-horizon-multiplier]"

        );

        elements.forEach(function (element) {

            const tier = normalise(

                element.dataset.horizonMultiplier

            );

            if (
                hasKey(
                    state.configuration.tierMultipliers,
                    tier
                )
            ) {

                element.textContent = formatMultiplier(

                    state.configuration.tierMultipliers[tier]

                );

            }

        });

    }


    /* =====================================================
       08. ESTIMATOR VALIDATION MESSAGES
       ===================================================== */

    function showEstimatorValidation(message) {

        setText(

            "horizon-estimator-validation",

            message

        );

        setHidden(

            "horizon-estimator-validation",

            false

        );

    }


    function clearEstimatorValidation() {

        setText(

            "horizon-estimator-validation",

            ""

        );

        setHidden(

            "horizon-estimator-validation",

            true

        );

    }


    function clearEstimatorResult() {

        setHidden(

            "horizon-estimator-result",

            true

        );

        setText(

            "horizon-estimated-points",

            "0"

        );

        setText(

            "horizon-estimator-breakdown",

            ""

        );

    }


    /* =====================================================
       09. DISPLAY ESTIMATED POINTS
       ===================================================== */

    function renderEstimatorResult(result) {

        setText(

            "horizon-estimated-points",

            formatNumber(result.estimatedPoints)

        );

        const breakdown = [

            formatMoney(result.eligibleFare),

            formatMultiplier(result.baseRate),

            formatMultiplier(result.cabinMultiplier),

            formatMultiplier(result.packageMultiplier),

            formatMultiplier(result.tierMultiplier)

        ].join(" \u00D7 ".replace(/\u00D7/g, "·"));

        setText(

            "horizon-estimator-breakdown",

            breakdown +
            " = " +
            formatNumber(result.estimatedPoints) +
            " points (rounded down)"

        );

        setHidden(

            "horizon-estimator-result",

            false

        );

    }


    /* =====================================================
       10. HANDLE ESTIMATOR SUBMISSION
       ===================================================== */

    function handleEstimatorSubmit(event) {

        event.preventDefault();

        clearEstimatorValidation();

        clearEstimatorResult();

        const form = event.currentTarget;

        if (!form.checkValidity()) {

            form.reportValidity();

            return;

        }

        try {

            const formData = new FormData(form);

            const result = calculatePoints({

                fare: formData.get("fare"),

                cabin: formData.get("cabin"),

                package: formData.get("package"),

                tier: formData.get("tier")

            });

            renderEstimatorResult(result);

        } catch (error) {

            showEstimatorValidation(

                error.message ||
                "Unable to calculate Horizon Points."

            );

        }

    }


    /* =====================================================
       11. INITIALISE POINTS ESTIMATOR
       ===================================================== */

    async function initialiseEstimator() {

        const form = getElement(

            "horizon-estimator-form"

        );

        if (!form || state.loading) {

            return;

        }

        state.loading = true;

        setHidden("horizon-estimator-loading", false);

        setHidden("horizon-estimator-error", true);

        setHidden("horizon-estimator-form", true);

        clearEstimatorValidation();

        clearEstimatorResult();

        try {

            await loadConfiguration();

            updateTierMultipliers();

            const tierSelect = getElement(

                "horizon-tier"

            );

            if (state.member && tierSelect) {

                tierSelect.value = state.member.tier;

            }

            setHidden(

                "horizon-estimator-form",

                false

            );

        } catch (error) {

            console.warn(

                "Velora Horizon:",

                error.message

            );

            setHidden(

                "horizon-estimator-error",

                false

            );

        } finally {

            state.loading = false;

            setHidden(

                "horizon-estimator-loading",

                true

            );

        }

    }


    function bindEstimatorEvents() {

        const form = getElement(

            "horizon-estimator-form"

        );

        const retryButton = getElement(

            "horizon-estimator-retry"

        );

        if (form) {

            form.addEventListener(

                "submit",

                handleEstimatorSubmit

            );

            form.addEventListener(

                "input",

                function () {

                    clearEstimatorValidation();

                    clearEstimatorResult();

                }

            );

            form.addEventListener(

                "change",

                function () {

                    clearEstimatorValidation();

                    clearEstimatorResult();

                }

            );

        }

        if (retryButton) {

            retryButton.addEventListener(

                "click",

                initialiseEstimator

            );

        }

    }


    /* =====================================================
       12. READ DEMONSTRATION MEMBERSHIP SESSION
       ===================================================== */

    function readMembershipSession() {

        const session = readStorage(

            "sessionStorage",

            CONFIG.storage.session

        );

        if (
            !session ||
            typeof session !== "object" ||
            Array.isArray(session)
        ) {

            return null;

        }

        if (
            session.version !== 1 ||
            session.simulation !== true
        ) {

            return null;

        }

        const membershipNumber = String(

            session.membershipNumber ?? ""

        ).trim().toUpperCase();

        if (!/^VH[0-9]{8}$/.test(membershipNumber)) {

            return null;

        }

        return {

            membershipNumber: membershipNumber

        };

    }


    /* =====================================================
       13. RETRIEVE DEMONSTRATION MEMBER
       ===================================================== */

    function getCurrentMember() {

        const session = readMembershipSession();

        if (!session) {

            return null;

        }

        const members = readStorage(

            "localStorage",

            CONFIG.storage.members

        );

        if (!Array.isArray(members)) {

            return null;

        }

        const member = members.find(function (item) {

            return (

                item &&

                item.version === 1 &&

                item.simulation === true &&

                item.status === "active" &&

                String(
                    item.membershipNumber ?? ""
                ).trim().toUpperCase() ===

                session.membershipNumber

            );

        });

        if (!member) {

            return null;

        }

        const tier = normalise(member.tier);

        if (!hasKey(CONFIG.tiers, tier)) {

            return null;

        }

        const availablePoints = Number(

            member.availablePoints

        );

        if (
            !Number.isSafeInteger(availablePoints) ||
            availablePoints < 0
        ) {

            return null;

        }

        return {

            membershipNumber:
                session.membershipNumber,

            givenName: String(

                member.givenName ?? ""

            ).trim().slice(0, 80),

            tier: tier,

            tierName: CONFIG.tiers[tier],

            availablePoints: availablePoints,

            simulation: true

        };

    }


    /* =====================================================
       14. EXISTING MEMBER RECOGNITION PANEL
       ===================================================== */

    function renderMemberPanel() {

        state.member = getCurrentMember();

        if (!state.member) {

            setHidden(

                "horizon-member-section",

                true

            );

            return;

        }

        const member = state.member;

        const greeting = member.givenName

            ? "Welcome back, " + member.givenName

            : "Welcome back";

        setText(

            "horizon-member-greeting",

            greeting

        );

        setText(

            "horizon-member-tier",

            member.tierName

        );

        setText(

            "horizon-member-points",

            formatNumber(member.availablePoints)

        );

        setHidden(

            "horizon-member-section",

            false

        );

    }


    /* =====================================================
       15. PERSONALISE MEMBERSHIP LINKS
       ===================================================== */

    function updateMembershipLinks() {

        const joinLinks = document.querySelectorAll(

            "[data-horizon-join], " +
            ".horizon-hero-actions a[href='register.html']"

        );

        joinLinks.forEach(function (link) {

            if (!link.dataset.originalText) {

                link.dataset.originalText =
                    link.textContent.trim();

            }

            const label = state.member

                ? "Access My Horizon"

                : link.dataset.originalText;

            link.href = state.member

                ? "dashboard.html"

                : "register.html";

            const textNode = Array.from(

                link.childNodes

            ).find(function (node) {

                return (

                    node.nodeType === Node.TEXT_NODE &&

                    node.textContent.trim().length > 0

                );

            });

            if (textNode) {

                textNode.textContent = label + " ";

            } else {

                link.prepend(

                    document.createTextNode(label + " ")

                );

            }

        });

    }


    /* =====================================================
       16. REFRESH MEMBER INFORMATION
       ===================================================== */

    function refreshMemberInformation() {

        const previousTier = state.member?.tier;

        renderMemberPanel();

        updateMembershipLinks();

        const tierSelect = getElement(

            "horizon-tier"

        );

        if (
            tierSelect &&
            state.member &&
            previousTier !== state.member.tier
        ) {

            tierSelect.value = state.member.tier;

            clearEstimatorResult();

        }

        if (
            tierSelect &&
            previousTier &&
            !state.member
        ) {

            tierSelect.value = "blue";

            clearEstimatorResult();

        }

    }


    /* =====================================================
       17. FAQ ACCORDION
       ===================================================== */

    function initialiseFAQ() {

        const faqItems = Array.from(

            document.querySelectorAll(

                "#horizon-faq .experience-faq"

            )

        );

        faqItems.forEach(function (item) {

            item.addEventListener(

                "toggle",

                function () {

                    if (!item.open) {

                        return;

                    }

                    faqItems.forEach(function (other) {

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

    }


    /* =====================================================
       18. HORIZON NAVIGATION
       ===================================================== */

    function initialiseNavigation() {

        const navigation = document.querySelector(

            ".horizon-navigation-inner"

        );

        const activeLink = document.querySelector(

            ".horizon-navigation-link.is-active"

        );

        if (!navigation || !activeLink) {

            return;

        }

        if (

            navigation.scrollWidth <=
            navigation.clientWidth

        ) {

            return;

        }

        const navigationRect =

            navigation.getBoundingClientRect();

        const activeRect =

            activeLink.getBoundingClientRect();

        const target =

            navigation.scrollLeft +

            activeRect.left -

            navigationRect.left -

            (navigation.clientWidth / 2) +

            (activeRect.width / 2);

        navigation.scrollLeft = Math.max(0, target);

    }


    /* =====================================================
       19. BROWSER STORAGE EVENTS
       ===================================================== */

    function initialiseStorageEvents() {

        window.addEventListener(

            "storage",

            function (event) {

                if (

                    event.key === CONFIG.storage.members ||

                    event.key === CONFIG.storage.session ||

                    event.key === null

                ) {

                    refreshMemberInformation();

                }

            }

        );

        window.addEventListener(

            "pageshow",

            function () {

                refreshMemberInformation();

            }

        );

    }


    /* =====================================================
       20. PUBLIC HORIZON API
       ===================================================== */

    window.VeloraHorizon = Object.freeze({

        initialise: loadConfiguration,

        calculatePoints: calculatePoints,

        getConfiguration: function () {

            return state.configuration;

        },

        getCurrentMember: getCurrentMember,

        formatPoints: formatNumber,

        formatMoney: formatMoney,

        formatMultiplier: formatMultiplier

    });


    /* =====================================================
       21. APPLICATION INITIALISATION
       ===================================================== */

    function initialise() {

        if (state.initialised) {

            return;

        }

        state.initialised = true;

        renderMemberPanel();

        updateMembershipLinks();

        bindEstimatorEvents();

        initialiseFAQ();

        initialiseNavigation();

        initialiseStorageEvents();

        initialiseEstimator();

    }


    /* =====================================================
       22. DOCUMENT READY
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
   END OF VELORA HORIZON OVERVIEW CONTROLLER
   ========================================================= */
