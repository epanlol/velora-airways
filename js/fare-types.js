
/* ==================================================
   VELORA AIRWAYS
   Fare Comparison Controller
   ================================================== */

"use strict";

document.addEventListener("DOMContentLoaded", function () {

    const $ = id => document.getElementById(id);

    const packageIds = [
        "essential",
        "comfort",
        "flex"
    ];

    const cabinIds = [
        "economy",
        "premium-economy",
        "business",
        "first"
    ];

    const state = {
        configuration: null,
        cabin: "economy",
        loading: false
    };


    /* 01. DOM REFERENCES
       ============================================== */

    const elements = {

        buttons: document.querySelectorAll(
            ".fare-cabin-button"
        ),

        loading: $("fare-loading"),
        error: $("fare-error"),
        errorMessage: $("fare-error-message"),
        retry: $("fare-retry"),
        interface: $("fare-interface"),

        cabinImage: $("fare-cabin-image"),
        cabinTitle: $("fare-cabin-title"),
        cabinDescription: $("fare-cabin-description"),
        cabinBaggage: $("fare-cabin-baggage"),
        cabinLink: $("fare-cabin-link"),

        packageCards: $("fare-package-cards"),
        comparisonBody: $("fare-comparison-body"),
        baggageBody: $("fare-baggage-body"),

        packageTemplate: $("fare-package-template"),
        benefitTemplate: $("fare-benefit-template"),

        announcement: $("fare-announcement")

    };


    /* 02. CABIN CONTENT
       ============================================== */

    const cabinContent = {

        economy: {

            name: "Economy",

            description:
                "Comfort in every journey. Enjoy thoughtfully designed seating, complimentary dining and essential comforts wherever you fly.",

            image:
                "assets/images/cabins/economy.webp",

            page: "economy.html"

        },

        "premium-economy": {

            name: "Premium Economy",

            description:
                "A little more extraordinary. Discover additional personal space, enhanced comfort and priority services throughout your journey.",

            image:
                "assets/images/cabins/premium-economy.webp",

            page: "premium-economy.html"

        },

        business: {

            name: "Business",

            description:
                "Elevate the way you travel. Experience refined dining, premium seating, lounge access and personalised service.",

            image:
                "assets/images/cabins/business.webp",

            page: "business.html"

        },

        first: {

            name: "First Class",

            description:
                "Beyond exceptional. Discover our most exclusive travel experience, available aboard selected Airbus A350-1000 flights.",

            image:
                "assets/images/cabins/first-class.webp",

            page: "first-class.html"

        }

    };


    /* 03. PACKAGE CONTENT
       ============================================== */

    const packageContent = {

        essential: {

            name: "Essential",

            tagline: "THE ESSENTIALS",

            icon: "ticket",

            description:
                "Everything you need for a comfortable journey at our most accessible fare."

        },

        comfort: {

            name: "Comfort",

            tagline: "A LITTLE MORE",

            icon: "armchair",

            description:
                "Additional baggage, complimentary standard seats and greater flexibility for your journey."

        },

        flex: {

            name: "Flex",

            tagline: "MORE FREEDOM",

            icon: "calendar",

            description:
                "Our most flexible fare with generous baggage allowances and enhanced travel benefits."

        }

    };


    /* 04. GENERAL UTILITIES
       ============================================== */

    function announce(message) {

        elements.announcement.textContent = message;

    }


    function setField(card, field, value) {

        const target = card.querySelector(
            `[data-field="${field}"]`
        );

        if (target) {

            target.textContent = String(value ?? "—");

        }

    }


    function createIcon(name, size = "") {

        const namespace =
            "http://www.w3.org/2000/svg";

        const svg = document.createElementNS(
            namespace,
            "svg"
        );

        svg.setAttribute(
            "class",
            `icon ${size}`.trim()
        );

        svg.setAttribute(
            "aria-hidden",
            "true"
        );

        const use = document.createElementNS(
            namespace,
            "use"
        );

        use.setAttribute(
            "href",
            `assets/icons/icons.svg#${name}`
        );

        svg.appendChild(use);

        return svg;

    }


    function formatMoney(amount) {

        return new Intl.NumberFormat("en-MY", {

            style: "currency",
            currency: "MYR",
            currencyDisplay: "code",
            maximumFractionDigits: 2

        }).format(amount);

    }


    function formatPercentage(multiplier) {

        return `${Math.round(multiplier * 100)}%`;

    }


    function getCabin(id = state.cabin) {

        return state.configuration.cabinClasses[id];

    }


    function getPackage(id) {

        return state.configuration.farePackages[id];

    }


    /* 05. DATABASE VALIDATION
       ============================================== */

    function validateConfiguration(configuration) {

        if (

            !configuration ||

            !configuration.cabinClasses ||

            !configuration.farePackages

        ) {

            throw new Error(
                "Invalid fare configuration."
            );

        }

        cabinIds.forEach(id => {

            const cabin = configuration.cabinClasses[id];

            if (!cabin) {

                throw new Error(
                    `Missing cabin configuration: ${id}`
                );

            }

            const numericFields = [

                "checkedBaggageKg",
                "cabinBaggageKg",
                "standardSeatFee",
                "preferredSeatFee"

            ];

            numericFields.forEach(field => {

                if (

                    !Number.isFinite(cabin[field]) ||

                    cabin[field] < 0

                ) {

                    throw new Error(
                        `Invalid ${field} for ${id}.`
                    );

                }

            });

        });

        packageIds.forEach(id => {

            const fare = configuration.farePackages[id];

            if (!fare) {

                throw new Error(
                    `Missing fare package: ${id}`
                );

            }

            const numericFields = [

                "additionalBaggageKg",
                "changeFeeMultiplier",
                "pointsMultiplier"

            ];

            numericFields.forEach(field => {

                if (

                    !Number.isFinite(fare[field]) ||

                    fare[field] < 0

                ) {

                    throw new Error(
                        `Invalid ${field} for ${id}.`
                    );

                }

            });

        });

        return configuration;

    }


    /* 06. FARE BENEFIT CALCULATIONS
       ============================================== */

    function getFareBenefits(cabinId, packageId) {

        const cabin = getCabin(cabinId);

        const fare = getPackage(packageId);

        return {

            checkedBaggage:

                cabin.checkedBaggageKg +
                fare.additionalBaggageKg,

            cabinBaggage:

                cabin.cabinBaggageKg,

            standardSeatIncluded:

                fare.standardSeatIncluded === true ||
                cabin.standardSeatFee === 0,

            preferredSeatIncluded:

                fare.preferredSeatIncluded === true ||
                cabin.preferredSeatFee === 0,

            standardSeatFee:

                cabin.standardSeatFee,

            preferredSeatFee:

                cabin.preferredSeatFee,

            changesAllowed:

                fare.changesAllowed !== false,

            changeFeeMultiplier:

                fare.changeFeeMultiplier,

            refundable:

                fare.refundable === true,

            refundFeeMultiplier:

                fare.refundFeeMultiplier,

            pointsMultiplier:

                fare.pointsMultiplier,

            priorityCheckIn:

                cabin.priorityCheckIn === true,

            priorityBoarding:

                cabin.priorityBoarding === true,

            loungeAccess:

                cabin.loungeAccess === true,

            mealIncluded:

                cabin.mealIncluded !== false

        };

    }


    /* 07. BENEFIT LABELS
       ============================================== */

    function getChangeLabel(benefits) {

        if (!benefits.changesAllowed) {

            return "Changes not permitted";

        }

        if (benefits.changeFeeMultiplier === 0) {

            return "No change fee";

        }

        if (benefits.changeFeeMultiplier < 1) {

            return "Reduced change fee";

        }

        return "Standard change fee";

    }


    function getRefundLabel(benefits) {

        if (!benefits.refundable) {

            return "Non-refundable";

        }

        if (benefits.refundFeeMultiplier === 0) {

            return "Refundable without fare cancellation fee";

        }

        return "Refundable with a fee";

    }


    function getStandardSeatLabel(benefits) {

        return benefits.standardSeatIncluded

            ? "Complimentary standard seat selection"

            : "Paid standard seat selection";

    }


    function getPreferredSeatLabel(benefits) {

        return benefits.preferredSeatIncluded

            ? "Complimentary preferred seat selection"

            : "Paid preferred seat selection";

    }


    /* 08. CABIN SELECTOR
       ============================================== */

    function updateCabinButtons() {

        elements.buttons.forEach(button => {

            const active =

                button.dataset.cabin === state.cabin;

            button.classList.toggle(
                "is-active",
                active
            );

            button.setAttribute(
                "aria-pressed",
                String(active)
            );

            button.disabled = state.loading;

        });

    }


    function selectCabin(cabinId) {

        if (

            !cabinIds.includes(cabinId) ||

            !state.configuration ||

            state.loading

        ) {

            return;

        }

        state.cabin = cabinId;

        renderInterface();

        updateURL();

        announce(

            `Showing ${cabinContent[cabinId].name} fare benefits.`

        );

    }


    elements.buttons.forEach(button => {

        button.addEventListener("click", () => {

            selectCabin(button.dataset.cabin);

        });

    });


    /* 09. CABIN OVERVIEW
       ============================================== */

    function renderCabinOverview() {

        const content = cabinContent[state.cabin];

        const cabin = getCabin();

        elements.cabinTitle.textContent =

            content.name;

        elements.cabinDescription.textContent =

            content.description;

        elements.cabinImage.src =

            content.image;

        elements.cabinImage.alt =

            `Illustrative ${content.name} aircraft cabin`;

        elements.cabinBaggage.textContent =

            `${cabin.cabinBaggageKg} kg cabin baggage`;

        elements.cabinLink.href =

            content.page;

    }


    /* 10. BENEFIT LIST ITEMS
       ============================================== */

    function createBenefit(text, type = "included") {

        const item = elements.benefitTemplate.content

            .firstElementChild

            .cloneNode(true);

        const iconContainer = item.querySelector(
            '[data-field="icon"]'
        );

        const iconNames = {

            included: "check-circle",
            limited: "info",
            unavailable: "x",
            neutral: "info"

        };

        iconContainer.appendChild(

            createIcon(
                iconNames[type] || "info",
                "icon-sm"
            )

        );

        item.classList.add(`is-${type}`);

        setField(item, "text", text);

        return item;

    }


    /* 11. PACKAGE CARD GENERATION
       ============================================== */

    function createPackageCard(packageId) {

        const content = packageContent[packageId];

        const benefits = getFareBenefits(

            state.cabin,
            packageId

        );

        const card = elements.packageTemplate.content

            .firstElementChild

            .cloneNode(true);

        card.dataset.package = packageId;

        const recommendation = card.querySelector(

            '[data-field="recommendation"]'

        );

        if (packageId === "comfort") {

            card.classList.add("is-recommended");

            recommendation.hidden = false;

        }

        const iconContainer = card.querySelector(

            '[data-field="icon"]'

        );

        iconContainer.appendChild(

            createIcon(content.icon)

        );

        setField(card, "name", content.name);

        setField(card, "tagline", content.tagline);

        setField(card, "description", content.description);

        setField(

            card,

            "checked-baggage",

            `${benefits.checkedBaggage} kg`

        );

        setField(

            card,

            "points",

            formatPercentage(benefits.pointsMultiplier)

        );


        /* BUILD BENEFIT LIST */

        const list = card.querySelector(

            '[data-field="benefits"]'

        );

        list.appendChild(

            createBenefit(

                `${benefits.cabinBaggage} kg cabin baggage`

            )

        );

        if (benefits.mealIncluded) {

            list.appendChild(

                createBenefit("Complimentary onboard meals")

            );

        }

        list.appendChild(

            createBenefit(

                getStandardSeatLabel(benefits),

                benefits.standardSeatIncluded
                    ? "included"
                    : "limited"

            )

        );

        list.appendChild(

            createBenefit(

                getPreferredSeatLabel(benefits),

                benefits.preferredSeatIncluded
                    ? "included"
                    : "limited"

            )

        );

        list.appendChild(

            createBenefit(

                getChangeLabel(benefits),

                benefits.changeFeeMultiplier === 0
                    ? "included"
                    : "limited"

            )

        );

        list.appendChild(

            createBenefit(

                getRefundLabel(benefits),

                !benefits.refundable

                    ? "unavailable"

                    : benefits.refundFeeMultiplier === 0

                        ? "included"

                        : "limited"

            )

        );

        if (benefits.priorityCheckIn) {

            list.appendChild(

                createBenefit("Priority check-in")

            );

        }

        if (benefits.priorityBoarding) {

            list.appendChild(

                createBenefit("Priority boarding")

            );

        }

        if (benefits.loungeAccess) {

            list.appendChild(

                createBenefit("Complimentary lounge access")

            );

        }

        const bookLink = card.querySelector(

            '[data-field="book-link"]'

        );

        const params = new URLSearchParams({

            cabin: state.cabin,

            fare: packageId

        });

        bookLink.href =

            `book.html?${params.toString()}`;

        return card;

    }


    function renderPackageCards() {

        const fragment =

            document.createDocumentFragment();

        packageIds.forEach(packageId => {

            fragment.appendChild(

                createPackageCard(packageId)

            );

        });

        elements.packageCards.replaceChildren(fragment);

    }


    /* 12. TABLE VALUE GENERATION
       ============================================== */

    function tableValue(text, type = "neutral") {

        return { text, type };

    }


    function booleanValue(value) {

        return value

            ? tableValue("Included", "included")

            : tableValue("Not included", "unavailable");

    }


    function createTableCell(value) {

        const cell = document.createElement("td");

        const wrapper = document.createElement("span");

        wrapper.className =

            `fare-table-value is-${value.type}`;

        const icons = {

            included: "check-circle",

            limited: "info",

            unavailable: "x"

        };

        if (icons[value.type]) {

            wrapper.appendChild(

                createIcon(

                    icons[value.type],

                    "icon-sm"

                )

            );

        }

        const text = document.createElement("span");

        text.textContent = value.text;

        wrapper.appendChild(text);

        cell.appendChild(wrapper);

        return cell;

    }


    function createCategoryRow(label) {

        const row = document.createElement("tr");

        row.className = "fare-table-category";

        const cell = document.createElement("th");

        cell.colSpan = 4;

        cell.textContent = label;

        row.appendChild(cell);

        return row;

    }


    function createComparisonRow(label, callback) {

        const row = document.createElement("tr");

        const heading = document.createElement("th");

        heading.scope = "row";

        heading.textContent = label;

        row.appendChild(heading);

        packageIds.forEach(packageId => {

            const benefits = getFareBenefits(

                state.cabin,

                packageId

            );

            row.appendChild(

                createTableCell(

                    callback(benefits)

                )

            );

        });

        return row;

    }


    /* 13. DETAILED COMPARISON TABLE
       ============================================== */

    function renderComparisonTable() {

        const fragment =

            document.createDocumentFragment();


        function category(label) {

            fragment.appendChild(

                createCategoryRow(label)

            );

        }


        function row(label, callback) {

            fragment.appendChild(

                createComparisonRow(label, callback)

            );

        }


        /* BAGGAGE */

        category("Baggage allowance");

        row("Checked baggage", benefits =>

            tableValue(

                `${benefits.checkedBaggage} kg`,

                "highlighted"

            )

        );

        row("Cabin baggage", benefits =>

            tableValue(

                `${benefits.cabinBaggage} kg`,

                "highlighted"

            )

        );

        row("Additional baggage purchase", () =>

            tableValue("Available for a fee", "limited")

        );


        /* SEATING */

        category("Seating and onboard experience");

        row("Standard seat selection", benefits =>

            benefits.standardSeatIncluded

                ? tableValue("Complimentary", "included")

                : tableValue(

                    formatMoney(benefits.standardSeatFee),

                    "limited"

                )

        );

        row("Preferred seat selection", benefits =>

            benefits.preferredSeatIncluded

                ? tableValue("Complimentary", "included")

                : tableValue(

                    formatMoney(benefits.preferredSeatFee),

                    "limited"

                )

        );

        row("Automatic seat assignment", () =>

            tableValue("Complimentary", "included")

        );

        row("Onboard meals", benefits =>

            booleanValue(benefits.mealIncluded)

        );

        row("Special meal requests", () =>

            tableValue(

                "Complimentary, subject to availability",

                "included"

            )

        );

        row("Onboard Wi-Fi", () =>

            tableValue(

                "Paid packages on equipped aircraft",

                "limited"

            )

        );


        /* AIRPORT SERVICES */

        category("Airport privileges");

        row("Priority check-in", benefits =>

            booleanValue(benefits.priorityCheckIn)

        );

        row("Priority boarding", benefits =>

            booleanValue(benefits.priorityBoarding)

        );

        row("Lounge access", benefits =>

            booleanValue(benefits.loungeAccess)

        );

        row("Online check-in", () =>

            tableValue(

                "48 hours before departure",

                "included"

            )

        );


        /* FLEXIBILITY */

        category("Fare flexibility");

        row("Flight changes", benefits =>

            tableValue(

                getChangeLabel(benefits),

                !benefits.changesAllowed

                    ? "unavailable"

                    : benefits.changeFeeMultiplier === 0

                        ? "included"

                        : "limited"

            )

        );

        row("Applicable fare differences", () =>

            tableValue(

                "Payable where applicable",

                "neutral"

            )

        );

        row("Fare refunds", benefits =>

            tableValue(

                getRefundLabel(benefits),

                !benefits.refundable

                    ? "unavailable"

                    : benefits.refundFeeMultiplier === 0

                        ? "included"

                        : "limited"

            )

        );

        row("Purchased extras refund", () =>

            tableValue(

                "Non-refundable",

                "unavailable"

            )

        );


        /* LOYALTY */

        category("Velora Horizon rewards");

        row("Fare points multiplier", benefits =>

            tableValue(

                formatPercentage(

                    benefits.pointsMultiplier

                ),

                "highlighted"

            )

        );

        row("Eligible cabin and tier bonuses", () =>

            tableValue("Applicable", "included")

        );


        /* PRICING */

        category("Pricing information");

        row("Simulated taxes", () =>

            tableValue("Included", "included")

        );

        row("Optional service charges", () =>

            tableValue(

                "Calculated separately",

                "neutral"

            )

        );


        elements.comparisonBody.replaceChildren(

            fragment

        );

    }


    /* 14. BAGGAGE ALLOWANCE TABLE
       ============================================== */

    function renderBaggageTable() {

        const fragment =

            document.createDocumentFragment();

        cabinIds.forEach(cabinId => {

            const row = document.createElement("tr");

            row.dataset.cabin = cabinId;

            row.classList.toggle(

                "is-selected",

                cabinId === state.cabin

            );

            const heading = document.createElement("th");

            heading.scope = "row";

            heading.textContent =

                cabinContent[cabinId].name;

            row.appendChild(heading);

            packageIds.forEach(packageId => {

                const benefits = getFareBenefits(

                    cabinId,

                    packageId

                );

                const cell = document.createElement("td");

                cell.textContent =

                    `${benefits.checkedBaggage} kg`;

                row.appendChild(cell);

            });

            const cabinCell =

                document.createElement("td");

            cabinCell.textContent =

                `${getCabin(cabinId).cabinBaggageKg} kg`;

            row.appendChild(cabinCell);

            fragment.appendChild(row);

        });

        elements.baggageBody.replaceChildren(fragment);

    }


    /* 15. HORIZON POINTS
       ============================================== */

    function renderHorizonPoints() {

        packageIds.forEach(packageId => {

            const target = $(

                `fare-${packageId}-points`

            );

            if (target) {

                target.textContent =

                    formatPercentage(

                        getPackage(packageId)

                            .pointsMultiplier

                    );

            }

        });

    }


    /* 16. URL PARAMETERS
       ============================================== */

    function readInitialCabin() {

        const params = new URLSearchParams(

            window.location.search

        );

        const cabin = params.get("cabin");

        if (cabinIds.includes(cabin)) {

            state.cabin = cabin;

        }

    }


    function updateURL() {

        const url = new URL(window.location.href);

        url.searchParams.set(

            "cabin",

            state.cabin

        );

        try {

            window.history.replaceState(

                null,

                "",

                url

            );

        } catch (error) {

            console.warn(

                "Unable to update fare comparison URL:",

                error

            );

        }

    }


    /* 17. RENDER COMPLETE INTERFACE
       ============================================== */

    function renderInterface() {

        updateCabinButtons();

        renderCabinOverview();

        renderPackageCards();

        renderComparisonTable();

        renderBaggageTable();

        renderHorizonPoints();

    }


    /* 18. LOADING AND ERROR STATES
       ============================================== */

    function setLoading(loading) {

        state.loading = loading;

        elements.loading.hidden = !loading;

        elements.retry.disabled = loading;

        elements.buttons.forEach(button => {

            button.disabled =

                loading || !state.configuration;

        });

    }


    function showError(message) {

        elements.errorMessage.textContent = message;

        elements.error.hidden = false;

        elements.interface.hidden = true;

        announce(message);

    }


    /* 19. DATA INITIALISATION
       ============================================== */

    async function initialise() {

        if (state.loading) {

            return;

        }

        elements.error.hidden = true;

        elements.interface.hidden = true;

        setLoading(true);

        try {

            const response = await fetch(

                "data/fares.json"

            );

            if (!response.ok) {

                throw new Error(

                    `Unable to load fares.json: ${response.status}`

                );

            }

            const configuration =

                await response.json();

            state.configuration =

                validateConfiguration(configuration);

            readInitialCabin();

            renderInterface();

            elements.interface.hidden = false;

            announce(

                `${cabinContent[state.cabin].name} fare comparison loaded.`

            );

        } catch (error) {

            console.error(

                "Velora fare comparison initialisation failed:",

                error

            );

            state.configuration = null;

            showError(

                "Fare information could not be loaded. " +

                "Please try again."

            );

        } finally {

            setLoading(false);

            updateCabinButtons();

            if (!state.configuration) {

                elements.buttons.forEach(button => {

                    button.disabled = true;

                });

            }

        }

    }


    /* 20. RETRY CONTROL
       ============================================== */

    elements.retry.addEventListener(

        "click",

        initialise

    );


    /* 21. START CONTROLLER
       ============================================== */

    initialise();

});


/* ==================================================
   END OF FARE COMPARISON CONTROLLER
   ================================================== */
