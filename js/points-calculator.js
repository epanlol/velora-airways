
/* =========================================================
   VELORA AIRWAYS
   HORIZON POINTS CALCULATOR
   ========================================================= */

(function () {

    "use strict";


    /* =====================================================
       01. CONFIGURATION
       ===================================================== */

    const CONFIG = Object.freeze({

        rewardsUrl: "data/rewards.json",

        minimumFare: 1,
        maximumFare: 100000,

        minimumJourneys: 1,
        maximumJourneys: 100,

        maximumRewardSuggestions: 3,

        defaultFare: 1000,
        defaultCabin: "economy",
        defaultPackage: "comfort",
        defaultTier: "blue",
        defaultJourneys: 1

    });


    const CABINS = Object.freeze({

        economy: "Economy",

        "premium-economy": "Premium Economy",

        business: "Business",

        first: "First Class"

    });


    const PACKAGES = Object.freeze({

        essential: "Essential",

        comfort: "Comfort",

        flex: "Flex"

    });


    const TIERS = Object.freeze({

        blue: "Horizon Blue",

        silver: "Horizon Silver",

        gold: "Horizon Gold",

        platinum: "Horizon Platinum"

    });


    const REWARD_CATEGORIES = Object.freeze({

        flights: "Flight rewards",

        upgrades: "Cabin upgrades",

        extras: "Travel extras",

        experiences: "Travel experiences"

    });


    const state = {

        configuration: null,

        rewards: [],

        rewardsLoaded: false,

        rewardsLoading: false,

        member: null,

        calculation: null,

        initialising: false,

        ready: false

    };


    const elements = {};


    /* =====================================================
       02. GENERAL UTILITIES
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


    function setHidden(element, hidden) {

        if (element) {

            element.hidden = Boolean(hidden);

        }

    }


    function hasOwn(object, key) {

        return Object.prototype.hasOwnProperty.call(
            object,
            key
        );

    }


    function formatNumber(value) {

        return new Intl.NumberFormat("en-MY", {

            maximumFractionDigits: 0

        }).format(Number(value) || 0);

    }


    function formatMoney(value) {

        return new Intl.NumberFormat("en-MY", {

            style: "currency",

            currency: "MYR",

            currencyDisplay: "code",

            minimumFractionDigits: 2,

            maximumFractionDigits: 2

        }).format(Number(value) || 0);

    }


    function formatDecimal(value) {

        return new Intl.NumberFormat("en-MY", {

            maximumFractionDigits: 4

        }).format(Number(value) || 0);

    }


    function formatMultiplier(value) {

        return formatDecimal(value) + "×";

    }


    function createElement(tag, className, text) {

        const element = document.createElement(tag);

        if (className) {

            element.className = className;

        }

        if (text !== undefined && text !== null) {

            element.textContent = String(text);

        }

        return element;

    }


    function createIcon(name, size) {

        const svg = document.createElementNS(

            "http://www.w3.org/2000/svg",

            "svg"

        );

        svg.setAttribute(

            "class",

            "icon" + (size ? " " + size : "")

        );

        svg.setAttribute("aria-hidden", "true");

        const use = document.createElementNS(

            "http://www.w3.org/2000/svg",

            "use"

        );

        use.setAttribute(

            "href",

            "assets/icons/icons.svg#" + name

        );

        svg.appendChild(use);

        return svg;

    }


    function scrollToCalculator() {

        const calculator = getElement("calculator");

        if (!calculator) {

            return;

        }

        const reducedMotion = window.matchMedia(

            "(prefers-reduced-motion: reduce)"

        ).matches;

        calculator.scrollIntoView({

            behavior: reducedMotion ? "auto" : "smooth",

            block: "start"

        });

    }


    /* =====================================================
       03. CACHE HTML ELEMENTS
       ===================================================== */

    function cacheElements() {

        elements.loading = getElement("points-loading");

        elements.error = getElement("points-error");

        elements.retry = getElement("points-retry");

        elements.interface = getElement(

            "points-calculator-interface"

        );

        elements.form = getElement(

            "points-calculator-form"

        );

        elements.fare = getElement("points-fare");

        elements.cabin = getElement("points-cabin");

        elements.package = getElement("points-package");

        elements.tier = getElement("points-tier");

        elements.journeys = getElement("points-journeys");

        elements.validation = getElement(

            "points-validation-error"

        );

        elements.results = getElement("points-results");

        elements.comparison = getElement(

            "points-comparison-panel"

        );

        elements.copy = getElement("points-copy-result");

        elements.print = getElement("points-print-result");

        elements.actionStatus = getElement(

            "points-action-status"

        );

        elements.memberSection = getElement(

            "points-member-section"

        );

        elements.useMemberTier = getElement(

            "points-use-member-tier"

        );

        elements.rewardsLoading = getElement(

            "points-rewards-loading"

        );

        elements.rewardsError = getElement(

            "points-rewards-error"

        );

        elements.rewardsRetry = getElement(

            "points-rewards-retry"

        );

        elements.rewardsGrid = getElement(

            "points-rewards-grid"

        );

        elements.rewardsEmpty = getElement(

            "points-rewards-empty"

        );

    }


    /* =====================================================
       04. VALIDATION
       ===================================================== */

    function validateInput(input) {

        const fare = Number(input.fare);

        const journeys = Number(input.journeys);

        if (

            input.fare === "" ||

            input.fare === null ||

            !Number.isFinite(fare) ||

            fare < CONFIG.minimumFare ||

            fare > CONFIG.maximumFare

        ) {

            return {

                valid: false,

                field: "fare",

                message:

                    "Enter an eligible fare between MYR 1 and MYR 100,000."

            };

        }


        if (

            Math.abs(

                fare * 100 - Math.round(fare * 100)

            ) > 0.000001

        ) {

            return {

                valid: false,

                field: "fare",

                message:

                    "Enter a fare with no more than two decimal places."

            };

        }


        if (!hasOwn(CABINS, input.cabin)) {

            return {

                valid: false,

                field: "cabin",

                message: "Select a valid travel cabin."

            };

        }


        if (!hasOwn(PACKAGES, input.package)) {

            return {

                valid: false,

                field: "package",

                message: "Select a valid fare package."

            };

        }


        if (!hasOwn(TIERS, input.tier)) {

            return {

                valid: false,

                field: "tier",

                message: "Select a valid membership tier."

            };

        }


        if (

            !Number.isInteger(journeys) ||

            journeys < CONFIG.minimumJourneys ||

            journeys > CONFIG.maximumJourneys

        ) {

            return {

                valid: false,

                field: "journeys",

                message:

                    "Enter a whole number between 1 and 100 journeys."

            };

        }


        return {

            valid: true,

            values: {

                fare: Math.round(fare * 100) / 100,

                cabin: input.cabin,

                package: input.package,

                tier: input.tier,

                journeys: journeys

            }

        };

    }


    function clearValidation() {

        const fields = [

            elements.fare,

            elements.cabin,

            elements.package,

            elements.tier,

            elements.journeys

        ];

        fields.forEach(function (field) {

            if (field) {

                field.removeAttribute("aria-invalid");

                field.removeAttribute("aria-errormessage");

            }

        });

        if (elements.validation) {

            elements.validation.textContent = "";

            elements.validation.hidden = true;

        }

    }


    function showValidation(result, focusField) {

        clearValidation();

        const field = elements[result.field];

        if (field) {

            field.setAttribute("aria-invalid", "true");

            field.setAttribute(

                "aria-errormessage",

                "points-validation-error"

            );

            if (focusField) {

                field.focus();

            }

        }

        if (elements.validation) {

            elements.validation.textContent = result.message;

            elements.validation.hidden = false;

        }

    }


    function readForm() {

        return {

            fare: elements.fare.value,

            cabin: elements.cabin.value,

            package: elements.package.value,

            tier: elements.tier.value,

            journeys: elements.journeys.value

        };

    }


    /* =====================================================
       05. POINTS CALCULATION ENGINE
       ===================================================== */

    function calculateEstimate(input) {

        if (!state.configuration) {

            throw new Error(

                "Horizon configuration has not been loaded."

            );

        }

        const validation = validateInput(input);

        if (!validation.valid) {

            throw new Error(validation.message);

        }

        const values = validation.values;

        const calculation = window.VeloraHorizon.calculatePoints({

            fare: values.fare,

            cabin: values.cabin,

            package: values.package,

            tier: values.tier

        }, state.configuration);


        /*
           Correct insignificant floating-point errors
           before rounding down to a whole point.
        */

        const rawPoints = Number(calculation.rawPoints);

        const nearestInteger = Math.round(rawPoints);

        const correctedPoints =

            Math.abs(rawPoints - nearestInteger) < 0.00000001

                ? nearestInteger

                : rawPoints;


        const pointsPerJourney = Math.floor(correctedPoints);

        const totalPoints =

            pointsPerJourney * values.journeys;


        return {

            ...calculation,

            fare: values.fare,

            cabin: values.cabin,

            cabinName: CABINS[values.cabin],

            package: values.package,

            packageName: PACKAGES[values.package],

            tier: values.tier,

            tierName: TIERS[values.tier],

            journeys: values.journeys,

            totalFare: Math.round(

                values.fare * values.journeys * 100

            ) / 100,

            pointsPerJourney: pointsPerJourney,

            totalPoints: totalPoints,

            estimatedPoints: totalPoints,

            simulation: true,

            pointsCredited: false

        };

    }


    function calculateComparison(input) {

        return Object.keys(TIERS).map(function (tier) {

            return calculateEstimate({

                ...input,

                tier: tier

            });

        });

    }


    /* =====================================================
       06. DISPLAY CALCULATION RESULTS
       ===================================================== */

    function renderCalculation(result) {

        const journeyLabel =

            result.journeys === 1

                ? "journey"

                : "identical journeys";


        setText(

            "points-result-total",

            formatNumber(result.totalPoints)

        );


        setText(

            "points-result-description",

            result.cabinName +

            " · " +

            result.packageName +

            " · " +

            result.tierName +

            " · " +

            result.journeys +

            " " +

            journeyLabel

        );


        setText(

            "points-result-fare",

            formatMoney(result.fare)

        );


        setText(

            "points-result-base",

            formatDecimal(result.baseRate) +

            " point" +

            (result.baseRate === 1 ? "" : "s") +

            " / MYR"

        );


        setText(

            "points-result-cabin",

            formatMultiplier(result.cabinMultiplier)

        );


        setText(

            "points-result-package",

            formatMultiplier(result.packageMultiplier)

        );


        setText(

            "points-result-tier",

            formatMultiplier(result.tierMultiplier)

        );


        setText(

            "points-result-per-journey",

            formatNumber(result.pointsPerJourney)

        );


        setText(

            "points-result-journeys",

            formatNumber(result.journeys)

        );


        setText(

            "points-result-final",

            formatNumber(result.totalPoints)

        );


        const formula =

            formatMoney(result.fare) +

            " × " +

            formatDecimal(result.baseRate) +

            " × " +

            formatDecimal(result.cabinMultiplier) +

            " × " +

            formatDecimal(result.packageMultiplier) +

            " × " +

            formatDecimal(result.tierMultiplier) +

            " = " +

            formatNumber(result.pointsPerJourney) +

            " points per journey (rounded down)." +

            " × " +

            result.journeys +

            " journey" +

            (result.journeys === 1 ? "" : "s") +

            " = " +

            formatNumber(result.totalPoints) +

            " points.";


        setText("points-result-formula", formula);

        setText(

            "points-reward-estimate",

            formatNumber(result.totalPoints)

        );

        if (elements.copy) {

            elements.copy.disabled = false;

        }

        if (elements.print) {

            elements.print.disabled = false;

        }

    }


    /* =====================================================
       07. MEMBERSHIP TIER COMPARISON
       ===================================================== */

    function renderComparison(result) {

        const comparison = calculateComparison({

            fare: result.fare,

            cabin: result.cabin,

            package: result.package,

            journeys: result.journeys

        });


        const highestPoints = Math.max(

            ...comparison.map(function (item) {

                return item.totalPoints;

            }),

            1

        );


        const bluePoints = comparison.find(function (item) {

            return item.tier === "blue";

        }).totalPoints;


        comparison.forEach(function (item) {

            const tier = item.tier;

            const card = document.querySelector(

                '.points-tier-comparison[data-tier="' +

                tier +

                '"]'

            );


            const points = document.querySelector(

                '[data-comparison-points="' + tier + '"]'

            );


            const multiplier = document.querySelector(

                '[data-comparison-multiplier="' + tier + '"]'

            );


            const bar = document.querySelector(

                '[data-comparison-bar="' + tier + '"]'

            );


            const difference = document.querySelector(

                '[data-comparison-difference="' + tier + '"]'

            );


            if (card) {

                const selected = tier === result.tier;

                card.classList.toggle(

                    "is-selected",

                    selected

                );

                if (selected) {

                    card.setAttribute(

                        "aria-current",

                        "true"

                    );

                } else {

                    card.removeAttribute("aria-current");

                }

            }


            if (points) {

                points.textContent = formatNumber(

                    item.totalPoints

                );

            }


            if (multiplier) {

                multiplier.textContent = formatMultiplier(

                    item.tierMultiplier

                );

            }


            if (bar) {

                const percentage = Math.min(

                    100,

                    item.totalPoints / highestPoints * 100

                );

                bar.style.width = percentage + "%";

                bar.setAttribute("aria-hidden", "true");

            }


            if (difference) {

                const extraPoints =

                    item.totalPoints - bluePoints;

                if (tier === "blue") {

                    difference.textContent =

                        "Base membership earnings";

                } else {

                    difference.textContent =

                        "+" +

                        formatNumber(extraPoints) +

                        " points compared with Blue";

                }

                if (tier === result.tier) {

                    difference.textContent +=

                        " · Selected tier";

                }

            }

        });


        setText(

            "points-comparison-description",

            "Based on " +

            formatMoney(result.fare) +

            " per journey, " +

            result.cabinName +

            ", " +

            result.packageName +

            " fare and " +

            result.journeys +

            " journey" +

            (result.journeys === 1 ? "." : "s.")

        );


        setHidden(elements.comparison, false);

    }


    /* =====================================================
       08. UPDATE MULTIPLIER TABLES
       ===================================================== */

    function renderMultipliers() {

        const configuration = state.configuration;

        if (!configuration) {

            return;

        }


        setText(

            "points-base-rate",

            formatDecimal(configuration.baseRate) +

            " point" +

            (configuration.baseRate === 1 ? "" : "s") +

            " per MYR"

        );


        const groups = [

            {

                selector: "data-cabin-multiplier",

                values: configuration.cabinMultipliers

            },

            {

                selector: "data-package-multiplier",

                values: configuration.packageMultipliers

            },

            {

                selector: "data-tier-multiplier",

                values: configuration.tierMultipliers

            }

        ];


        groups.forEach(function (group) {

            document.querySelectorAll(

                "[" + group.selector + "]"

            ).forEach(function (element) {

                const key = element.getAttribute(

                    group.selector

                );

                if (hasOwn(group.values, key)) {

                    element.textContent = formatMultiplier(

                        group.values[key]

                    );

                }

            });

        });

    }


    /* =====================================================
       09. MEMBERSHIP ACCOUNT INTEGRATION
       ===================================================== */

    function refreshMember() {

        try {

            state.member = window.VeloraHorizon

                ? window.VeloraHorizon.getCurrentMember()

                : null;

        } catch (error) {

            state.member = null;

        }


        if (!state.member) {

            setHidden(elements.memberSection, true);

            return;

        }


        const member = state.member;


        setText(

            "points-member-greeting",

            "Welcome back, " + member.givenName

        );


        setText(

            "points-member-tier",

            TIERS[member.tier] || "Horizon Blue"

        );


        setText(

            "points-member-balance",

            formatNumber(member.availablePoints)

        );


        setHidden(elements.memberSection, false);

    }


    function useMemberTier() {

        refreshMember();

        if (

            !state.ready ||

            !state.member ||

            !hasOwn(TIERS, state.member.tier)

        ) {

            return;

        }

        elements.tier.value = state.member.tier;

        performCalculation(true);

        scrollToCalculator();

    }


    /* =====================================================
       10. REWARDS DATA NORMALISATION
       ===================================================== */

    function normaliseCategory(category) {

        const value = String(category || "")

            .trim()

            .toLowerCase();


        const aliases = {

            flight: "flights",

            flights: "flights",

            "flight-rewards": "flights",

            "flight rewards": "flights",

            upgrade: "upgrades",

            upgrades: "upgrades",

            "cabin-upgrades": "upgrades",

            "cabin upgrades": "upgrades",

            extra: "extras",

            extras: "extras",

            "travel-extras": "extras",

            "travel extras": "extras",

            experience: "experiences",

            experiences: "experiences"

        };


        return aliases[value] || "extras";

    }


    function getRewardCost(reward) {

        const candidates = [

            reward.points,

            reward.pointsRequired,

            reward.pointsCost,

            reward.costPoints,

            reward.requiredPoints,

            reward.redemptionPoints,

            reward.pointsPrice,

            reward.cost && reward.cost.points,

            reward.cost,

            reward.price && reward.price.points,

            reward.redemption && reward.redemption.points

        ];


        for (const candidate of candidates) {

            if (

                typeof candidate !== "number" &&

                typeof candidate !== "string"

            ) {

                continue;

            }


            const value = Number(

                String(candidate).replace(/,/g, "")

            );


            if (

                Number.isSafeInteger(value) &&

                value > 0

            ) {

                return value;

            }

        }


        return null;

    }


    function extractRewardList(data) {

        if (Array.isArray(data)) {

            return data;

        }

        if (!data || typeof data !== "object") {

            return [];

        }


        const possibleLists = [

            data.rewards,

            data.items,

            data.catalogue,

            data.catalog,

            data.rewardCatalogue,

            data.rewardCatalog

        ];


        for (const list of possibleLists) {

            if (Array.isArray(list)) {

                return list;

            }

            if (

                list &&

                typeof list === "object" &&

                Array.isArray(list.rewards)

            ) {

                return list.rewards;

            }

            if (

                list &&

                typeof list === "object" &&

                Array.isArray(list.items)

            ) {

                return list.items;

            }

        }


        const groupedRewards = [];

        const groups = [

            "flights",

            "upgrades",

            "extras",

            "experiences"

        ];


        groups.forEach(function (category) {

            const group =

                data[category] ||

                (data.rewards && data.rewards[category]) ||

                (data.catalogue && data.catalogue[category]);

            if (Array.isArray(group)) {

                group.forEach(function (reward) {

                    groupedRewards.push({

                        ...reward,

                        category: reward.category || category

                    });

                });

            }

        });


        return groupedRewards;

    }


    function normaliseReward(reward, index) {

        if (!reward || typeof reward !== "object") {

            return null;

        }


        if (

            reward.active === false ||

            reward.available === false ||

            reward.enabled === false ||

            reward.status === "unavailable" ||

            reward.status === "inactive" ||

            reward.status === "disabled"

        ) {

            return null;

        }


        const title = String(

            reward.title ||

            reward.name ||

            reward.rewardName ||

            ""

        ).trim();


        const points = getRewardCost(reward);


        if (!title || points === null) {

            return null;

        }


        let image =

            reward.image ||

            reward.imagePath ||

            reward.imageUrl ||

            reward.thumbnail ||

            "";


        if (image && typeof image === "object") {

            image = image.src || image.path || "";

        }


        return {

            id: String(

                reward.id ||

                reward.code ||

                "reward-" + index

            ),

            title: title,

            category: normaliseCategory(

                reward.category ||

                reward.type ||

                reward.categoryId

            ),

            description: String(

                reward.description ||

                reward.summary ||

                reward.shortDescription ||

                "Explore this reward in the Horizon catalogue."

            ),

            points: points,

            image: typeof image === "string" ? image : ""

        };

    }


    /* =====================================================
       11. LOAD REWARDS CATALOGUE
       ===================================================== */

    async function loadRewards() {

        if (state.rewardsLoading) {

            return;

        }


        state.rewardsLoading = true;

        state.rewardsLoaded = false;


        setHidden(elements.rewardsLoading, false);

        setHidden(elements.rewardsError, true);

        setHidden(elements.rewardsGrid, true);

        setHidden(elements.rewardsEmpty, true);


        setText("points-reward-count", "—");


        try {

            const response = await fetch(

                CONFIG.rewardsUrl,

                {

                    cache: "no-cache"

                }

            );


            if (!response.ok) {

                throw new Error(

                    "Rewards catalogue could not be loaded."

                );

            }


            const data = await response.json();

            const rawRewards = extractRewardList(data);


            const rewards = rawRewards

                .map(normaliseReward)

                .filter(Boolean);


            if (!rewards.length) {

                throw new Error(

                    "No supported rewards were found."

                );

            }


            const uniqueRewards = new Map();


            rewards.forEach(function (reward) {

                if (!uniqueRewards.has(reward.id)) {

                    uniqueRewards.set(reward.id, reward);

                }

            });


            state.rewards = Array.from(

                uniqueRewards.values()

            ).sort(function (a, b) {

                return a.points - b.points ||

                    a.title.localeCompare(b.title);

            });


            state.rewardsLoaded = true;


            setHidden(elements.rewardsLoading, true);

            setHidden(elements.rewardsError, true);


            renderRewardPotential();

        } catch (error) {

            console.error(

                "Velora Horizon rewards error:",

                error

            );


            state.rewards = [];

            state.rewardsLoaded = false;


            setHidden(elements.rewardsLoading, true);

            setHidden(elements.rewardsError, false);

            setHidden(elements.rewardsGrid, true);

            setHidden(elements.rewardsEmpty, true);


            setText("points-reward-count", "—");

        } finally {

            state.rewardsLoading = false;

        }

    }


    /* =====================================================
       12. REWARD CARD CREATION
       ===================================================== */

    function getRewardIcon(category) {

        const icons = {

            flights: "plane",

            upgrades: "armchair",

            extras: "gift",

            experiences: "star"

        };

        return icons[category] || "gift";

    }


    function getSafeImagePath(path) {

        if (typeof path !== "string") {

            return "";

        }


        const value = path.trim().replace(/\\/g, "/");


        if (

            !/^assets\/images\/[a-zA-Z0-9_./-]+\.(webp|png|jpg|jpeg)$/i

                .test(value) ||

            value.includes("..")

        ) {

            return "";

        }


        return value;

    }


    function createRewardFallback(category) {

        const fallback = createElement(

            "div",

            "points-reward-image-icon"

        );


        fallback.appendChild(

            createIcon(getRewardIcon(category), "icon-xl")

        );


        return fallback;

    }


    function createRewardCard(reward) {

        const card = createElement(

            "article",

            "points-reward-card"

        );


        const imageContainer = createElement(

            "div",

            "points-reward-image"

        );


        const imagePath = getSafeImagePath(reward.image);


        if (imagePath) {

            const image = createElement("img");

            image.src = imagePath;

            image.alt = "";

            image.loading = "lazy";


            image.addEventListener(

                "error",

                function () {

                    image.replaceWith(

                        createRewardFallback(reward.category)

                    );

                },

                {

                    once: true

                }

            );


            imageContainer.appendChild(image);

        } else {

            imageContainer.appendChild(

                createRewardFallback(reward.category)

            );

        }


        const category = createElement(

            "span",

            "points-reward-category",

            REWARD_CATEGORIES[reward.category] ||

            "Horizon reward"

        );


        imageContainer.appendChild(category);


        const content = createElement(

            "div",

            "points-reward-content"

        );


        const title = createElement(

            "h3",

            "",

            reward.title

        );


        const description = createElement(

            "p",

            "",

            reward.description

        );


        const price = createElement(

            "div",

            "points-reward-price"

        );


        price.appendChild(

            createElement(

                "strong",

                "",

                formatNumber(reward.points)

            )

        );


        price.appendChild(

            createElement(

                "span",

                "",

                "Horizon Points"

            )

        );


        const affordable = createElement(

            "div",

            "points-reward-affordable"

        );


        affordable.appendChild(

            createIcon("check-circle", "icon-sm")

        );


        affordable.appendChild(

            createElement(

                "span",

                "",

                "Within your estimated points"

            )

        );


        const link = createElement(

            "a",

            "btn btn-outline btn-block",

            "Explore rewards"

        );


        const parameters = new URLSearchParams({

            category: reward.category

        });


        link.href =

            "rewards.html?" + parameters.toString();


        content.append(

            title,

            description,

            price,

            affordable,

            link

        );


        card.append(

            imageContainer,

            content

        );


        return card;

    }


    /* =====================================================
       13. REWARD POTENTIAL
       ===================================================== */

    function renderRewardPotential() {

        if (

            !state.rewardsLoaded ||

            !state.calculation

        ) {

            return;

        }


        const total = state.calculation.totalPoints;


        const affordableRewards = state.rewards.filter(

            function (reward) {

                return reward.points <= total;

            }

        );


        setText(

            "points-reward-estimate",

            formatNumber(total)

        );


        setText(

            "points-reward-count",

            formatNumber(affordableRewards.length)

        );


        if (elements.rewardsGrid) {

            elements.rewardsGrid.replaceChildren();

        }


        if (!affordableRewards.length) {

            setHidden(elements.rewardsGrid, true);

            setHidden(elements.rewardsEmpty, false);


            const cheapestReward = state.rewards[0];


            if (cheapestReward) {

                const remaining = Math.max(

                    0,

                    cheapestReward.points - total

                );


                setText(

                    "points-rewards-empty-message",

                    "Your estimate is " +

                    formatNumber(remaining) +

                    " points below the lowest-cost reward " +

                    "in the current catalogue."

                );

            }


            return;

        }


        setHidden(elements.rewardsEmpty, true);


        /*
           Show up to three affordable rewards.

           Prioritise rewards closest to the estimated
           points balance.
        */

        const suggestions = affordableRewards

            .slice()

            .sort(function (a, b) {

                return b.points - a.points ||

                    a.title.localeCompare(b.title);

            })

            .slice(0, CONFIG.maximumRewardSuggestions);


        const fragment = document.createDocumentFragment();


        suggestions.forEach(function (reward) {

            fragment.appendChild(

                createRewardCard(reward)

            );

        });


        if (elements.rewardsGrid) {

            elements.rewardsGrid.appendChild(fragment);

        }


        setHidden(elements.rewardsGrid, false);

    }


    /* =====================================================
       14. MAIN CALCULATION CONTROLLER
       ===================================================== */

    function clearCalculation() {

        state.calculation = null;


        const resetValues = {

            "points-result-total": "—",

            "points-result-description":

                "Enter valid journey details to calculate your points.",

            "points-result-fare": "—",

            "points-result-base": "—",

            "points-result-cabin": "—",

            "points-result-package": "—",

            "points-result-tier": "—",

            "points-result-per-journey": "—",

            "points-result-journeys": "—",

            "points-result-final": "—",

            "points-result-formula":

                "Fare × Base rate × Cabin × Package × Tier",

            "points-reward-estimate": "—",

            "points-reward-count": "—"

        };


        Object.entries(resetValues).forEach(function (entry) {

            setText(entry[0], entry[1]);

        });


        setHidden(elements.comparison, true);

        setHidden(elements.rewardsGrid, true);

        setHidden(elements.rewardsEmpty, true);


        if (elements.copy) {

            elements.copy.disabled = true;

        }

        if (elements.print) {

            elements.print.disabled = true;

        }

    }


    function performCalculation(focusInvalidField) {

        if (!state.ready) {

            return null;

        }


        clearValidation();

        clearActionStatus();


        const input = readForm();

        const validation = validateInput(input);


        if (!validation.valid) {

            clearCalculation();

            showValidation(validation, focusInvalidField);

            return null;

        }


        try {

            const result = calculateEstimate(

                validation.values

            );


            state.calculation = result;


            renderCalculation(result);

            renderComparison(result);

            renderRewardPotential();


            return result;

        } catch (error) {

            console.error(

                "Velora points calculation error:",

                error

            );


            clearCalculation();


            showValidation({

                field: null,

                message:

                    "Your points estimate could not be calculated. " +

                    "Please check your journey details and try again."

            }, false);


            return null;

        }

    }


    /* =====================================================
       15. EXAMPLE JOURNEYS
       ===================================================== */

    function getExampleInput(button) {

        return {

            fare: Number(button.dataset.fare),

            cabin: button.dataset.cabin,

            package: button.dataset.package,

            tier: button.dataset.tier,

            journeys: Number(

                button.dataset.journeys || 1

            )

        };

    }


    function renderExamples() {

        document.querySelectorAll(

            "[data-points-example]"

        ).forEach(function (button) {

            try {

                const result = calculateEstimate(

                    getExampleInput(button)

                );


                const output = document.querySelector(

                    '[data-example-points="' +

                    button.dataset.pointsExample +

                    '"]'

                );


                if (output) {

                    output.textContent = formatNumber(

                        result.totalPoints

                    );

                }

            } catch (error) {

                console.warn(

                    "Unable to calculate journey example:",

                    error

                );

            }

        });

    }


    function applyExample(button) {

        if (!state.ready) {

            return;

        }


        const input = getExampleInput(button);

        const validation = validateInput(input);


        if (!validation.valid) {

            return;

        }


        applyFormValues(validation.values);

        performCalculation(true);

        scrollToCalculator();

    }


    /* =====================================================
       16. FORM VALUES AND URL PREFERENCES
       ===================================================== */

    function applyFormValues(values) {

        if (values.fare !== undefined) {

            elements.fare.value = values.fare;

        }


        if (hasOwn(CABINS, values.cabin)) {

            elements.cabin.value = values.cabin;

        }


        if (hasOwn(PACKAGES, values.package)) {

            elements.package.value = values.package;

        }


        if (hasOwn(TIERS, values.tier)) {

            elements.tier.value = values.tier;

        }


        if (values.journeys !== undefined) {

            elements.journeys.value = values.journeys;

        }

    }


    function applyUrlPreferences() {

        const parameters = new URLSearchParams(

            window.location.search

        );


        const values = {};


        const fare = Number(parameters.get("fare"));


        if (

            parameters.has("fare") &&

            Number.isFinite(fare) &&

            fare >= CONFIG.minimumFare &&

            fare <= CONFIG.maximumFare

        ) {

            values.fare = Math.round(fare * 100) / 100;

        }


        const cabin = parameters.get("cabin");


        if (hasOwn(CABINS, cabin)) {

            values.cabin = cabin;

        }


        const packageId =

            parameters.get("package") ||

            parameters.get("farePackage");


        if (hasOwn(PACKAGES, packageId)) {

            values.package = packageId;

        }


        const tier = parameters.get("tier");


        if (hasOwn(TIERS, tier)) {

            values.tier = tier;

        } else if (

            state.member &&

            hasOwn(TIERS, state.member.tier)

        ) {

            values.tier = state.member.tier;

        }


        const journeys = Number(

            parameters.get("journeys")

        );


        if (

            Number.isInteger(journeys) &&

            journeys >= CONFIG.minimumJourneys &&

            journeys <= CONFIG.maximumJourneys

        ) {

            values.journeys = journeys;

        }


        applyFormValues(values);

    }


    function resetCalculator() {

        window.setTimeout(function () {

            applyFormValues({

                fare: CONFIG.defaultFare,

                cabin: CONFIG.defaultCabin,

                package: CONFIG.defaultPackage,

                tier: CONFIG.defaultTier,

                journeys: CONFIG.defaultJourneys

            });


            clearValidation();

            clearActionStatus();

            performCalculation(false);

        }, 0);

    }


    /* =====================================================
       17. COPY CALCULATION
       ===================================================== */

    function createCalculationReport(result) {

        return [

            "VELORA AIRWAYS",

            "VELORA HORIZON — POINTS ESTIMATE",

            "",

            "Eligible fare per journey: " +

                formatMoney(result.fare),

            "Travel cabin: " + result.cabinName,

            "Fare package: " + result.packageName,

            "Membership tier: " + result.tierName,

            "Number of journeys: " + result.journeys,

            "Total eligible fare: " +

                formatMoney(result.totalFare),

            "",

            "CALCULATION BREAKDOWN",

            "",

            "Base earning rate: " +

                formatDecimal(result.baseRate) +

                " point(s) per MYR",

            "Cabin multiplier: " +

                formatMultiplier(result.cabinMultiplier),

            "Fare package multiplier: " +

                formatMultiplier(result.packageMultiplier),

            "Membership multiplier: " +

                formatMultiplier(result.tierMultiplier),

            "Points per journey: " +

                formatNumber(result.pointsPerJourney),

            "",

            "TOTAL ESTIMATED HORIZON POINTS: " +

                formatNumber(result.totalPoints),

            "",

            "This calculation is an educational simulation.",

            "Estimated points have no monetary value.",

            "No points have been credited to any account.",

            "",

            "Every Journey, Elevated."

        ].join("\n");

    }


    function showActionStatus(message, isError) {

        if (!elements.actionStatus) {

            return;

        }


        elements.actionStatus.textContent = message;


        elements.actionStatus.classList.toggle(

            "is-error",

            Boolean(isError)

        );

    }


    function clearActionStatus() {

        if (elements.actionStatus) {

            elements.actionStatus.textContent = "";

            elements.actionStatus.classList.remove(

                "is-error"

            );

        }

    }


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


        let copied = false;


        try {

            copied = document.execCommand("copy");

        } catch (error) {

            copied = false;

        } finally {

            textarea.remove();


            if (

                previousFocus &&

                typeof previousFocus.focus === "function"

            ) {

                previousFocus.focus();

            }

        }


        return copied;

    }


    async function copyCalculation() {

        if (!state.calculation) {

            return;

        }


        const report = createCalculationReport(

            state.calculation

        );


        try {

            if (

                navigator.clipboard &&

                window.isSecureContext

            ) {

                await navigator.clipboard.writeText(report);

            } else if (!fallbackCopy(report)) {

                throw new Error("Clipboard unavailable.");

            }


            showActionStatus(

                "Your points calculation has been copied.",

                false

            );

        } catch (error) {

            if (fallbackCopy(report)) {

                showActionStatus(

                    "Your points calculation has been copied.",

                    false

                );

            } else {

                showActionStatus(

                    "Unable to copy the calculation. " +

                    "You can use the print estimate option instead.",

                    true

                );

            }

        }

    }


    /* =====================================================
       18. PRINT CALCULATION
       ===================================================== */

    function printCalculation() {

        if (!state.calculation) {

            return;

        }


        clearActionStatus();

        window.print();

    }


    /* =====================================================
       19. FREQUENTLY ASKED QUESTIONS
       ===================================================== */

    function initialiseFAQ() {

        const questions = Array.from(

            document.querySelectorAll(

                "#points-faq .experience-faq"

            )

        );


        questions.forEach(function (question) {

            question.addEventListener(

                "toggle",

                function () {

                    if (!question.open) {

                        return;

                    }


                    questions.forEach(function (other) {

                        if (

                            other !== question &&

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
       20. EVENT LISTENERS
       ===================================================== */

    function bindEvents() {

        elements.form.addEventListener(

            "submit",

            function (event) {

                event.preventDefault();

                performCalculation(true);

            }

        );


        elements.form.addEventListener(

            "reset",

            resetCalculator

        );


        elements.form.addEventListener(

            "input",

            function () {

                clearValidation();

                clearActionStatus();

                clearCalculation();

            }

        );


        elements.form.addEventListener(

            "change",

            function () {

                clearValidation();

                clearActionStatus();

                clearCalculation();

            }

        );


        if (elements.retry) {

            elements.retry.addEventListener(

                "click",

                initialiseCalculator

            );

        }


        if (elements.rewardsRetry) {

            elements.rewardsRetry.addEventListener(

                "click",

                loadRewards

            );

        }


        if (elements.useMemberTier) {

            elements.useMemberTier.addEventListener(

                "click",

                useMemberTier

            );

        }


        if (elements.copy) {

            elements.copy.addEventListener(

                "click",

                copyCalculation

            );

        }


        if (elements.print) {

            elements.print.addEventListener(

                "click",

                printCalculation

            );

        }


        document.querySelectorAll(

            "[data-points-example]"

        ).forEach(function (button) {

            button.addEventListener(

                "click",

                function () {

                    applyExample(button);

                }

            );

        });


        window.addEventListener(

            "pageshow",

            function () {

                refreshMember();

            }

        );


        window.addEventListener(

            "storage",

            function (event) {

                if (

                    event.key === null ||

                    event.key === "veloraHorizonMembers" ||

                    event.key === "veloraHorizonSession"

                ) {

                    refreshMember();

                }

            }

        );

    }


    /* =====================================================
       21. INITIALISE CALCULATOR
       ===================================================== */

    async function initialiseCalculator() {

        if (state.initialising) {

            return;

        }


        state.initialising = true;

        state.ready = false;


        setHidden(elements.loading, false);

        setHidden(elements.error, true);

        setHidden(elements.interface, true);

        setHidden(elements.comparison, true);


        try {

            if (

                !window.VeloraHorizon ||

                typeof window.VeloraHorizon.initialise !== "function"

            ) {

                throw new Error(

                    "The Horizon calculation engine is unavailable."

                );

            }


            state.configuration =

                await window.VeloraHorizon.initialise();


            if (!state.configuration) {

                throw new Error(

                    "Invalid Horizon points configuration."

                );

            }


            refreshMember();

            renderMultipliers();

            renderExamples();

            applyUrlPreferences();


            state.ready = true;


            setHidden(elements.loading, true);

            setHidden(elements.error, true);

            setHidden(elements.interface, false);


            performCalculation(false);


            if (

                !state.rewardsLoaded &&

                !state.rewardsLoading

            ) {

                loadRewards();

            }

        } catch (error) {

            console.error(

                "Velora points calculator initialisation error:",

                error

            );


            state.ready = false;


            setHidden(elements.loading, true);

            setHidden(elements.interface, true);

            setHidden(elements.error, false);

            setHidden(elements.comparison, true);

            setHidden(elements.rewardsLoading, true);


            if (!state.rewardsLoaded) {

                setHidden(elements.rewardsError, false);

            }


            setText("points-reward-count", "—");

        } finally {

            state.initialising = false;

        }

    }


    /* =====================================================
       22. PUBLIC CALCULATOR API
       ===================================================== */

    window.VeloraPointsCalculator = Object.freeze({

        calculate: calculateEstimate,

        compareTiers: calculateComparison,

        validate: validateInput,

        getCurrentEstimate: function () {

            return state.calculation

                ? { ...state.calculation }

                : null;

        },

        isReady: function () {

            return state.ready;

        }

    });


    /* =====================================================
       23. PAGE INITIALISATION
       ===================================================== */

    function initialisePage() {

        if (

            document.body.dataset.horizon !==

            "points-calculator"

        ) {

            return;

        }


        cacheElements();


        if (

            !elements.form ||

            !elements.fare ||

            !elements.cabin ||

            !elements.package ||

            !elements.tier ||

            !elements.journeys

        ) {

            console.error(

                "Required points calculator elements are missing."

            );

            setHidden(elements.loading, true);

            setHidden(elements.error, false);

            return;

        }


        bindEvents();

        initialiseFAQ();

        initialiseCalculator();

    }


    if (document.readyState === "loading") {

        document.addEventListener(

            "DOMContentLoaded",

            initialisePage,

            {

                once: true

            }

        );

    } else {

        initialisePage();

    }


})();


/* =========================================================
   END OF HORIZON POINTS CALCULATOR
   ========================================================= */
