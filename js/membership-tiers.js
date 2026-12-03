
/* =========================================================
   VELORA AIRWAYS
   MEMBERSHIP TIERS — PAGE CONTROLLER
   ========================================================= */

(function () {

    "use strict";


    /* =====================================================
       01. MEMBERSHIP CONFIGURATION
       ===================================================== */

    const TIER_ORDER = Object.freeze([
        "blue",
        "silver",
        "gold",
        "platinum"
    ]);

    const MAXIMUM_POINTS = 10000000;

    const TIERS = {

        blue: {

            name: "Blue",
            threshold: 0,
            multiplier: 1,
            logo: "logo-white.svg",

            title: "Your journey begins here.",

            description:
                "Begin earning Horizon Points and Tier Points " +
                "with complimentary Velora Horizon membership.",

            benefits: [
                "Complimentary membership",
                "Earn Horizon Points and Tier Points",
                "Personal Blue digital membership card",
                "Personal membership dashboard",
                "Access simulated travel rewards"
            ]

        },

        silver: {

            name: "Silver",
            threshold: 10000,
            multiplier: 1.25,
            logo: "logo-primary.svg",

            title: "Make every journey more rewarding.",

            description:
                "Enjoy enhanced earning opportunities and " +
                "recognition for your continued loyalty " +
                "with Horizon Silver membership.",

            benefits: [
                "All Blue membership features",
                "Enhanced Horizon Points earning",
                "Silver membership recognition",
                "Personal Silver digital membership card",
                "Access simulated travel rewards"
            ]

        },

        gold: {

            name: "Gold",
            threshold: 25000,
            multiplier: 1.5,
            logo: "logo-primary.svg",

            title: "Elevate your travel experience.",

            description:
                "Discover enhanced earning privileges and " +
                "eligible access to the fictional Velora Lounge " +
                "at Kuala Lumpur International Airport.",

            benefits: [
                "All Silver membership features",
                "Enhanced Horizon Points earning",
                "Eligible Velora Lounge access at KLIA Terminal 1",
                "Gold membership recognition",
                "Personal Gold digital membership card"
            ]

        },

        platinum: {

            name: "Platinum",
            threshold: 50000,
            multiplier: 2,
            logo: "logo-white.svg",

            title: "Beyond extraordinary.",

            description:
                "Experience the highest recognition of your " +
                "loyalty with our most rewarding membership " +
                "earning multiplier and eligible premium privileges.",

            benefits: [
                "All Gold membership features",
                "Highest Horizon Points earning multiplier",
                "Eligible Velora Lounge access at KLIA Terminal 1",
                "Highest membership recognition",
                "Personal Platinum digital membership card"
            ]

        }

    };


    /* =====================================================
       02. APPLICATION STATE
       ===================================================== */

    const state = {

        selectedTier: "blue",

        configuration: null,

        member: null,

        memberTierPoints: null,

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


    function formatNumber(value) {

        return new Intl.NumberFormat("en-MY", {

            maximumFractionDigits: 0

        }).format(value);

    }


    function formatMultiplier(value) {

        return new Intl.NumberFormat("en-MY", {

            maximumFractionDigits: 4

        }).format(value) + "\u00D7";

    }


    function formatPercentage(value) {

        return new Intl.NumberFormat("en-MY", {

            maximumFractionDigits: 2

        }).format(value) + "%";

    }


    function isValidTier(tier) {

        return TIER_ORDER.includes(tier);

    }


    function getTierMultiplier(tier) {

        if (!isValidTier(tier)) {

            return 1;

        }

        return (

            state.configuration?.tierMultipliers?.[tier] ??

            TIERS[tier].multiplier

        );

    }


    function getTierBonus(tier) {

        return Math.round(

            (getTierMultiplier(tier) - 1) * 10000

        ) / 100;

    }


    function readStorage(storageName, key) {

        try {

            const rawValue = window[storageName].getItem(key);

            return rawValue ? JSON.parse(rawValue) : null;

        } catch (error) {

            return null;

        }

    }


    function prefersReducedMotion() {

        return window.matchMedia(

            "(prefers-reduced-motion: reduce)"

        ).matches;

    }


    function scrollToSection(id) {

        const section = getElement(id);

        if (!section) {

            return;

        }

        section.scrollIntoView({

            behavior: prefersReducedMotion()
                ? "auto"
                : "smooth",

            block: "start"

        });

    }


    /* =====================================================
       04. MEMBERSHIP QUALIFICATION ENGINE
       ===================================================== */

    function validateTierPoints(value) {

        if (

            value === null ||

            value === undefined ||

            typeof value === "boolean" ||

            (

                typeof value === "string" &&

                value.trim() === ""

            )

        ) {

            throw new Error(
                "Please enter your current Tier Points."
            );

        }

        const points = Number(value);

        if (

            !Number.isSafeInteger(points) ||

            points < 0 ||

            points > MAXIMUM_POINTS

        ) {

            throw new Error(

                "Enter a whole number between 0 " +
                "and 10,000,000 Tier Points."

            );

        }

        return points;

    }


    function getQualifyingTier(value) {

        const points = validateTierPoints(value);

        let qualifyingTier = "blue";

        TIER_ORDER.forEach(function (tier) {

            if (points >= TIERS[tier].threshold) {

                qualifyingTier = tier;

            }

        });

        return qualifyingTier;

    }


    function calculateProgress(value) {

        const points = validateTierPoints(value);

        const currentTier = getQualifyingTier(points);

        const currentIndex = TIER_ORDER.indexOf(currentTier);

        const currentThreshold = TIERS[currentTier].threshold;

        const nextTier = TIER_ORDER[currentIndex + 1] || null;


        /* Highest membership tier */

        if (!nextTier) {

            return {

                points: points,

                currentTier: currentTier,

                currentTierName: TIERS[currentTier].name,

                currentThreshold: currentThreshold,

                nextTier: null,

                nextTierName: null,

                nextThreshold: currentThreshold,

                progressStart: 0,

                progressTarget: currentThreshold,

                remainingPoints: 0,

                progressPercentage: 100,

                complete: true,

                simulation: true

            };

        }


        /* Progress between current and next tier */

        const nextThreshold = TIERS[nextTier].threshold;

        const requiredInterval =

            nextThreshold - currentThreshold;

        const completedInterval =

            points - currentThreshold;

        const progressPercentage = Math.min(

            100,

            Math.max(

                0,

                (completedInterval / requiredInterval) * 100

            )

        );


        return {

            points: points,

            currentTier: currentTier,

            currentTierName: TIERS[currentTier].name,

            currentThreshold: currentThreshold,

            nextTier: nextTier,

            nextTierName: TIERS[nextTier].name,

            nextThreshold: nextThreshold,

            progressStart: currentThreshold,

            progressTarget: nextThreshold,

            remainingPoints: nextThreshold - points,

            progressPercentage: progressPercentage,

            complete: false,

            simulation: true

        };

    }


    /* =====================================================
       05. UPDATE STATIC MEMBERSHIP VALUES
       ===================================================== */

    function updateMembershipValues() {

        document.querySelectorAll(

            "[data-tier-threshold]"

        ).forEach(function (element) {

            const tier = element.dataset.tierThreshold;

            if (!isValidTier(tier)) {

                return;

            }

            element.textContent =

                formatNumber(TIERS[tier].threshold) +

                " Tier Points";

        });


        document.querySelectorAll(

            "[data-horizon-multiplier]"

        ).forEach(function (element) {

            const tier = element.dataset.horizonMultiplier;

            if (isValidTier(tier)) {

                element.textContent = formatMultiplier(

                    getTierMultiplier(tier)

                );

            }

        });


        document.querySelectorAll(

            "[data-tier-bonus]"

        ).forEach(function (element) {

            const tier = element.dataset.tierBonus;

            if (isValidTier(tier)) {

                element.textContent = formatPercentage(

                    getTierBonus(tier)

                );

            }

        });

    }


    /* =====================================================
       06. INTERACTIVE TIER EXPLORER
       ===================================================== */

    function renderTierExplorer(tier) {

        if (!isValidTier(tier)) {

            return;

        }

        state.selectedTier = tier;

        const details = TIERS[tier];

        const panel = getElement(

            "membership-explorer-panel"

        );

        const card = getElement(

            "membership-explorer-card"

        );

        const logo = getElement(

            "membership-explorer-logo"

        );

        const badge = getElement(

            "membership-explorer-badge"

        );

        const benefits = getElement(

            "membership-explorer-benefits"

        );


        if (panel) {

            panel.dataset.tier = tier;

        }


        if (card) {

            TIER_ORDER.forEach(function (id) {

                card.classList.remove("tier-" + id);

            });

            card.classList.add("tier-" + tier);

        }


        if (logo) {

            logo.src = "assets/logos/" + details.logo;

        }


        if (badge) {

            badge.dataset.tier = tier;

            badge.textContent =

                details.name + " membership";

        }


        setText(

            "membership-explorer-card-name",

            details.name.toUpperCase()

        );

        setText(

            "membership-explorer-title",

            details.title

        );

        setText(

            "membership-explorer-description",

            details.description

        );

        setText(

            "membership-explorer-threshold",

            formatNumber(details.threshold)

        );

        setText(

            "membership-explorer-multiplier",

            formatMultiplier(getTierMultiplier(tier))

        );

        setText(

            "membership-explorer-bonus",

            formatPercentage(getTierBonus(tier))

        );


        /* Populate tier benefits */

        if (benefits) {

            benefits.replaceChildren();

            details.benefits.forEach(function (benefit) {

                const item = document.createElement("li");

                item.textContent = benefit;

                benefits.appendChild(item);

            });

        }


        /* Update explorer tab states */

        document.querySelectorAll(

            "[data-explore-tier]"

        ).forEach(function (button) {

            const selected =

                button.dataset.exploreTier === tier;

            button.classList.toggle(

                "is-active",

                selected

            );

            button.setAttribute(

                "aria-pressed",

                String(selected)

            );

        });


        /* Update membership card selection */

        document.querySelectorAll(

            "[data-select-tier]"

        ).forEach(function (button) {

            const selected =

                button.dataset.selectTier === tier;

            button.setAttribute(

                "aria-pressed",

                String(selected)

            );

            const parentCard = button.closest(

                ".horizon-tier-card"

            );

            if (parentCard) {

                parentCard.classList.toggle(

                    "is-selected",

                    selected

                );

            }

        });


        updateExplorerAction();

    }


    /* =====================================================
       07. MEMBERSHIP EXPLORER ACTION
       ===================================================== */

    function updateExplorerAction() {

        const action = getElement(

            "membership-explorer-action"

        );

        if (!action) {

            return;

        }

        if (state.member) {

            action.href = "dashboard.html";

            action.textContent = "Access My Horizon";

        } else {

            action.href = "register.html";

            action.textContent = "Join Velora Horizon";

        }

    }


    /* =====================================================
       08. EXPLORER EVENT HANDLERS
       ===================================================== */

    function initialiseTierExplorer() {

        const tabs = Array.from(

            document.querySelectorAll(

                "[data-explore-tier]"

            )

        );


        tabs.forEach(function (button, index) {

            button.addEventListener(

                "click",

                function () {

                    renderTierExplorer(

                        button.dataset.exploreTier

                    );

                }

            );


            button.addEventListener(

                "keydown",

                function (event) {

                    let nextIndex = index;

                    switch (event.key) {

                        case "ArrowRight":

                            nextIndex =

                                (index + 1) % tabs.length;

                            break;

                        case "ArrowLeft":

                            nextIndex =

                                (index - 1 + tabs.length) %

                                tabs.length;

                            break;

                        case "Home":

                            nextIndex = 0;

                            break;

                        case "End":

                            nextIndex = tabs.length - 1;

                            break;

                        default:

                            return;

                    }

                    event.preventDefault();

                    tabs[nextIndex].focus();

                    renderTierExplorer(

                        tabs[nextIndex].dataset.exploreTier

                    );

                }

            );

        });


        document.querySelectorAll(

            "[data-select-tier]"

        ).forEach(function (button) {

            button.addEventListener(

                "click",

                function () {

                    const tier = button.dataset.selectTier;

                    renderTierExplorer(tier);

                    const activeTab = tabs.find(

                        function (tab) {

                            return tab.dataset.exploreTier === tier;

                        }

                    );

                    if (activeTab) {

                        activeTab.focus({

                            preventScroll: true

                        });

                    }

                    scrollToSection("membership-explorer");

                }

            );

        });


        /* Optional tier selection from URL */

        const parameters = new URLSearchParams(

            window.location.search

        );

        const requestedTier = String(

            parameters.get("tier") || ""

        ).toLowerCase();


        if (isValidTier(requestedTier)) {

            renderTierExplorer(requestedTier);

        } else if (

            state.member &&

            isValidTier(state.member.tier)

        ) {

            renderTierExplorer(state.member.tier);

        } else {

            renderTierExplorer("blue");

        }

    }


    /* =====================================================
       09. MEMBERSHIP COMPARISON FILTER
       ===================================================== */

    function updateComparison() {

        const toggle = getElement(

            "membership-differences-only"

        );

        if (!toggle) {

            return;

        }

        const differencesOnly = toggle.checked;

        const rows = Array.from(

            document.querySelectorAll(

                ".membership-comparison-table " +

                "tbody tr[data-comparison]"

            )

        );

        let visibleRows = 0;


        rows.forEach(function (row) {

            const shouldHide =

                differencesOnly &&

                row.dataset.comparison === "same";

            row.hidden = shouldHide;

            if (!shouldHide) {

                visibleRows++;

            }

        });


        if (differencesOnly) {

            setText(

                "membership-comparison-status",

                "Showing " + visibleRows +

                " of " + rows.length +

                " membership features that differ"

            );

        } else {

            setText(

                "membership-comparison-status",

                "Showing all " + rows.length +

                " membership features"

            );

        }

    }


    function initialiseComparison() {

        const toggle = getElement(

            "membership-differences-only"

        );

        if (toggle) {

            toggle.addEventListener(

                "change",

                updateComparison

            );

        }

        updateComparison();

    }


    /* =====================================================
       10. CALCULATOR ERROR HANDLING
       ===================================================== */

    function showProgressError(message) {

        setText(

            "membership-progress-error",

            message

        );

        setHidden(

            "membership-progress-error",

            false

        );

        setHidden(

            "membership-progress-result",

            true

        );

    }


    function clearProgressError() {

        setText(

            "membership-progress-error",

            ""

        );

        setHidden(

            "membership-progress-error",

            true

        );

    }


    function clearProgressResult() {

        setHidden(

            "membership-progress-result",

            true

        );

        const fill = getElement(

            "membership-progress-fill"

        );

        const track = getElement(

            "membership-progress-track"

        );

        if (fill) {

            fill.style.width = "0%";

        }

        if (track) {

            track.setAttribute(

                "aria-valuenow",

                "0"

            );

            track.removeAttribute(

                "aria-valuetext"

            );

        }


        document.querySelectorAll(

            ".membership-journey-stage"

        ).forEach(function (stage) {

            stage.classList.remove(

                "is-achieved",

                "is-current"

            );

            stage.removeAttribute("aria-current");

        });

    }


    /* =====================================================
       11. QUALIFICATION JOURNEY HIGHLIGHT
       ===================================================== */

    function updateJourneyStages(result) {

        const currentIndex = TIER_ORDER.indexOf(

            result.currentTier

        );

        document.querySelectorAll(

            ".membership-journey-stage"

        ).forEach(function (stage) {

            const stageIndex = TIER_ORDER.indexOf(

                stage.dataset.stage

            );

            if (stageIndex === -1) {

                return;

            }

            stage.classList.toggle(

                "is-achieved",

                stageIndex < currentIndex

            );

            stage.classList.toggle(

                "is-current",

                stageIndex === currentIndex

            );

            if (stageIndex === currentIndex) {

                stage.setAttribute(

                    "aria-current",

                    "step"

                );

            } else {

                stage.removeAttribute(

                    "aria-current"

                );

            }

        });

    }


    /* =====================================================
       12. DISPLAY MEMBERSHIP PROGRESS
       ===================================================== */

    function renderProgress(result) {

        const container = getElement(

            "membership-progress-result"

        );

        const badge = getElement(

            "membership-result-tier"

        );

        const track = getElement(

            "membership-progress-track"

        );

        const fill = getElement(

            "membership-progress-fill"

        );

        if (!container) {

            return;

        }


        container.dataset.nextTier =

            result.nextTier || "platinum";

        container.classList.toggle(

            "is-complete",

            result.complete

        );


        if (badge) {

            badge.dataset.tier = result.currentTier;

            badge.textContent =

                "Horizon " + result.currentTierName;

        }


        setText(

            "membership-result-points",

            formatNumber(result.points)

        );

        setText(

            "membership-progress-start",

            formatNumber(result.progressStart)

        );

        setText(

            "membership-progress-target",

            formatNumber(result.progressTarget)

        );

        setText(

            "membership-progress-percent",

            formatPercentage(result.progressPercentage)

        );

        setText(

            "membership-result-remaining",

            formatNumber(result.remainingPoints)

        );


        if (result.complete) {

            setText(

                "membership-result-next-tier",

                "Highest tier achieved"

            );

            setText(

                "membership-remaining-label",

                "Additional Tier Points required"

            );

            setText(

                "membership-result-message",

                "Your hypothetical Tier Points balance " +

                "qualifies for Horizon Platinum, our highest " +

                "demonstration membership tier."

            );

        } else {

            setText(

                "membership-result-next-tier",

                "Horizon " + result.nextTierName

            );

            setText(

                "membership-remaining-label",

                "Tier Points remaining"

            );

            setText(

                "membership-result-message",

                "Your hypothetical balance qualifies for " +

                "Horizon " + result.currentTierName +

                ". Earn another " +

                formatNumber(result.remainingPoints) +

                " Tier Points to qualify for Horizon " +

                result.nextTierName + "."

            );

        }


        if (track) {

            track.setAttribute(

                "aria-valuenow",

                String(result.progressPercentage)

            );

            track.setAttribute(

                "aria-valuetext",

                result.complete

                    ? "Highest membership tier achieved"

                    : formatPercentage(

                        result.progressPercentage

                    ) + " towards Horizon " +

                    result.nextTierName

            );

        }


        container.hidden = false;


        if (fill) {

            fill.style.width =

                result.progressPercentage + "%";

        }


        updateJourneyStages(result);

    }


    /* =====================================================
       13. EXAMPLE POINTS SELECTION
       ===================================================== */

    function updateExampleButtons(value) {

        document.querySelectorAll(

            "[data-example-points]"

        ).forEach(function (button) {

            const selected =

                value !== "" &&

                Number(button.dataset.examplePoints) ===

                Number(value);

            button.classList.toggle(

                "is-active",

                selected

            );

            button.setAttribute(

                "aria-pressed",

                String(selected)

            );

        });

    }


    function calculateFromInput() {

        const input = getElement(

            "membership-tier-points"

        );

        if (!input) {

            return;

        }

        clearProgressError();

        clearProgressResult();

        try {

            const result = calculateProgress(

                input.value

            );

            updateExampleButtons(input.value);

            renderProgress(result);

        } catch (error) {

            showProgressError(

                error.message ||

                "Unable to calculate membership progress."

            );

        }

    }


    /* =====================================================
       14. MEMBER ACCOUNT INFORMATION
       ===================================================== */

    function getMemberTierPoints() {

        if (!state.member) {

            return null;

        }

        const members = readStorage(

            "localStorage",

            "veloraHorizonMembers"

        );

        if (!Array.isArray(members)) {

            return null;

        }

        const record = members.find(function (member) {

            return (

                member &&

                member.version === 1 &&

                member.simulation === true &&

                member.status === "active" &&

                String(

                    member.membershipNumber || ""

                ).toUpperCase() ===

                state.member.membershipNumber

            );

        });

        if (!record) {

            return null;

        }

        try {

            return validateTierPoints(

                record.tierPoints

            );

        } catch (error) {

            return null;

        }

    }


    function refreshMemberInformation() {

        state.member =

            window.VeloraHorizon?.getCurrentMember() ||

            null;

        state.memberTierPoints = getMemberTierPoints();

        setHidden(

            "membership-use-my-points",

            state.memberTierPoints === null

        );

        updateExplorerAction();

    }


    /* =====================================================
       15. INITIALISE PROGRESS CALCULATOR
       ===================================================== */

    function initialiseProgressCalculator() {

        const form = getElement(

            "membership-progress-form"

        );

        const input = getElement(

            "membership-tier-points"

        );

        const useMyPoints = getElement(

            "membership-use-my-points"

        );

        if (!form || !input) {

            return;

        }


        form.addEventListener(

            "submit",

            function (event) {

                event.preventDefault();

                if (!form.checkValidity()) {

                    form.reportValidity();

                    return;

                }

                calculateFromInput();

            }

        );


        input.addEventListener(

            "input",

            function () {

                clearProgressError();

                clearProgressResult();

                updateExampleButtons(input.value);

            }

        );


        form.addEventListener(

            "reset",

            function () {

                window.setTimeout(function () {

                    clearProgressError();

                    clearProgressResult();

                    updateExampleButtons(input.value);

                }, 0);

            }

        );


        document.querySelectorAll(

            "[data-example-points]"

        ).forEach(function (button) {

            button.addEventListener(

                "click",

                function () {

                    input.value =

                        button.dataset.examplePoints;

                    calculateFromInput();

                }

            );

        });


        if (useMyPoints) {

            useMyPoints.addEventListener(

                "click",

                function () {

                    refreshMemberInformation();

                    if (state.memberTierPoints === null) {

                        showProgressError(

                            "Your account Tier Points " +

                            "are currently unavailable."

                        );

                        return;

                    }

                    input.value = state.memberTierPoints;

                    calculateFromInput();

                }

            );

        }


        updateExampleButtons(input.value);

    }


    /* =====================================================
       16. HORIZON EARNING EXAMPLE ENGINE
       ===================================================== */

    function calculateEarningExample() {

        const horizon = window.VeloraHorizon;

        if (!horizon || !state.configuration) {

            throw new Error(

                "Horizon earning information is unavailable."

            );

        }

        const fare = 1000;

        const cabin = "economy";

        const farePackage = "comfort";

        const results = TIER_ORDER.map(function (tier) {

            const result = horizon.calculatePoints({

                fare: fare,

                cabin: cabin,

                package: farePackage,

                tier: tier

            }, state.configuration);

            return {

                tier: tier,

                horizonPoints: result.estimatedPoints,

                tierPoints: Math.floor(

                    result.packageAdjustedPoints

                )

            };

        });

        return {

            fare: fare,

            cabin: cabin,

            package: farePackage,

            results: results,

            tierPoints: results[0].tierPoints

        };

    }


    /* =====================================================
       17. DISPLAY EARNING COMPARISON CHART
       ===================================================== */

    function renderEarningExample(example) {

        const maximumPoints = Math.max(

            1,

            ...example.results.map(function (result) {

                return result.horizonPoints;

            })

        );


        example.results.forEach(function (result) {

            const bar = document.querySelector(

                '[data-example-bar="' +

                result.tier + '"]'

            );

            const value = document.querySelector(

                '[data-example-value="' +

                result.tier + '"]'

            );

            if (bar) {

                const percentage =

                    result.horizonPoints /

                    maximumPoints * 100;

                bar.style.width = percentage + "%";

                bar.setAttribute(

                    "aria-hidden",

                    "true"

                );

            }

            if (value) {

                value.textContent = formatNumber(

                    result.horizonPoints

                );

            }

        });


        setText(

            "membership-example-tier-points",

            formatNumber(example.tierPoints)

        );

        setHidden(

            "membership-example-content",

            false

        );

    }


    /* =====================================================
       18. LOAD SHARED HORIZON CONFIGURATION
       ===================================================== */

    async function loadEarningInformation() {

        if (state.loading) {

            return;

        }

        state.loading = true;

        setHidden(

            "membership-example-loading",

            false

        );

        setHidden(

            "membership-example-error",

            true

        );

        setHidden(

            "membership-example-content",

            true

        );


        try {

            if (!window.VeloraHorizon) {

                throw new Error(

                    "The Horizon controller is unavailable."

                );

            }

            state.configuration =

                await window.VeloraHorizon.initialise();

            updateMembershipValues();

            renderTierExplorer(state.selectedTier);

            const example = calculateEarningExample();

            renderEarningExample(example);

        } catch (error) {

            console.warn(

                "Velora membership tiers:",

                error.message

            );

            setHidden(

                "membership-example-error",

                false

            );

        } finally {

            state.loading = false;

            setHidden(

                "membership-example-loading",

                true

            );

        }

    }


    function initialiseEarningExample() {

        const retry = getElement(

            "membership-example-retry"

        );

        if (retry) {

            retry.addEventListener(

                "click",

                loadEarningInformation

            );

        }

        loadEarningInformation();

    }


    /* =====================================================
       19. PRINT MEMBERSHIP COMPARISON
       ===================================================== */

    function printComparison() {

        document.body.classList.add(

            "print-membership-comparison"

        );

        try {

            window.print();

        } finally {

            document.body.classList.remove(

                "print-membership-comparison"

            );

        }

    }


    function initialisePrinting() {

        const printButton = getElement(

            "membership-print-comparison"

        );

        if (printButton) {

            printButton.addEventListener(

                "click",

                printComparison

            );

        }

        window.addEventListener(

            "afterprint",

            function () {

                document.body.classList.remove(

                    "print-membership-comparison"

                );

            }

        );

    }


    /* =====================================================
       20. FAQ ACCORDION
       ===================================================== */

    function initialiseFAQ() {

        const items = Array.from(

            document.querySelectorAll(

                "#membership-faq .experience-faq"

            )

        );

        items.forEach(function (item) {

            item.addEventListener(

                "toggle",

                function () {

                    if (!item.open) {

                        return;

                    }

                    items.forEach(function (other) {

                        if (other !== item && other.open) {

                            other.open = false;

                        }

                    });

                }

            );

        });

    }


    /* =====================================================
       21. RESPONSIVE HORIZON NAVIGATION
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

            navigation.clientWidth / 2 +

            activeRect.width / 2;

        navigation.scrollLeft = Math.max(

            0,

            target

        );

    }


    /* =====================================================
       22. BROWSER STORAGE SYNCHRONISATION
       ===================================================== */

    function initialiseStorageEvents() {

        window.addEventListener(

            "storage",

            function (event) {

                if (

                    event.key === "veloraHorizonMembers" ||

                    event.key === "veloraHorizonSession" ||

                    event.key === null

                ) {

                    refreshMemberInformation();

                }

            }

        );

        window.addEventListener(

            "pageshow",

            refreshMemberInformation

        );

    }


    /* =====================================================
       23. PUBLIC MEMBERSHIP TIER API
       ===================================================== */

    window.VeloraMembershipTiers = Object.freeze({

        getQualifyingTier: getQualifyingTier,

        calculateProgress: calculateProgress,

        getThresholds: function () {

            return {

                blue: TIERS.blue.threshold,

                silver: TIERS.silver.threshold,

                gold: TIERS.gold.threshold,

                platinum: TIERS.platinum.threshold

            };

        },

        getTierDetails: function (tier) {

            if (!isValidTier(tier)) {

                return null;

            }

            return {

                id: tier,

                name: TIERS[tier].name,

                threshold: TIERS[tier].threshold,

                multiplier: getTierMultiplier(tier),

                bonus: getTierBonus(tier),

                benefits: [...TIERS[tier].benefits],

                simulation: true

            };

        },

        getTierOrder: function () {

            return [...TIER_ORDER];

        }

    });


    /* =====================================================
       24. APPLICATION INITIALISATION
       ===================================================== */

    function initialise() {

        if (state.initialised) {

            return;

        }

        if (

            document.body.dataset.horizon !==

            "membership-tiers"

        ) {

            return;

        }

        state.initialised = true;

        refreshMemberInformation();

        updateMembershipValues();

        initialiseTierExplorer();

        initialiseComparison();

        initialiseProgressCalculator();

        initialiseEarningExample();

        initialisePrinting();

        initialiseFAQ();

        initialiseNavigation();

        initialiseStorageEvents();

    }


    /* =====================================================
       25. DOCUMENT READY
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
   END OF MEMBERSHIP TIERS CONTROLLER
   ========================================================= */
