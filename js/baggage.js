
/* =========================================================
   VELORA AIRWAYS
   BAGGAGE INFORMATION CONTROLLER
   ========================================================= */

(function () {

    "use strict";


    /* =====================================================
       01. CONFIGURATION
       ===================================================== */

    const CONFIG = {

        faresUrl: "data/fares.json",

        checklistStorageKey: "veloraBaggageChecklist",

        cabinIds: [
            "economy",
            "premium-economy",
            "business",
            "first"
        ],

        fareIds: [
            "essential",
            "comfort",
            "flex"
        ],

        regions: [
            "Domestic",
            "Southeast Asia",
            "East Asia",
            "South Asia",
            "Middle East",
            "Oceania",
            "Europe"
        ],

        extraWeights: [0, 5, 10, 15, 20],

        maximumPassengers: 9,

        maximumSegments: 4

    };


    const CABIN_NAMES = {

        economy: "Economy",

        "premium-economy": "Premium Economy",

        business: "Business",

        first: "First"

    };


    const FARE_NAMES = {

        essential: "Essential",

        comfort: "Comfort",

        flex: "Flex"

    };


    const REGION_NAMES = {

        Domestic: "Domestic — Malaysia",

        "Southeast Asia": "Southeast Asia",

        "East Asia": "East Asia",

        "South Asia": "South Asia",

        "Middle East": "Middle East",

        Oceania: "Australia & New Zealand",

        Europe: "Europe"

    };


    /* =====================================================
       02. APPLICATION STATE
       ===================================================== */

    const state = {

        fares: null,

        ready: false,

        loading: false,

        result: null

    };


    const elements = {};


    /* =====================================================
       03. DOM UTILITIES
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

            element.hidden = hidden;

        }

    }


    function formatMoney(amount) {

        return new Intl.NumberFormat("en-MY", {

            style: "currency",

            currency: "MYR",

            currencyDisplay: "code",

            minimumFractionDigits: 2,

            maximumFractionDigits: 2

        }).format(amount);

    }


    function formatWeight(weight) {

        return `${weight} kg`;

    }


    function formatAdditionalWeight(weight) {

        return weight > 0

            ? `+${weight} kg`

            : "0 kg";

    }


    function isValidNumber(value) {

        return (

            typeof value === "number" &&

            Number.isFinite(value) &&

            value >= 0

        );

    }


    /* =====================================================
       04. CACHE PAGE ELEMENTS
       ===================================================== */

    function cacheElements() {

        elements.loading =
            getElement("baggage-loading");

        elements.error =
            getElement("baggage-error");

        elements.retry =
            getElement("baggage-retry");

        elements.interface =
            getElement("baggage-calculator-interface");

        elements.form =
            getElement("baggage-calculator-form");

        elements.cabin =
            getElement("baggage-cabin");

        elements.fare =
            getElement("baggage-fare");

        elements.region =
            getElement("baggage-region");

        elements.passengers =
            getElement("baggage-passengers");

        elements.segments =
            getElement("baggage-segments");

        elements.extra =
            getElement("baggage-extra");

        elements.fareHint =
            getElement("baggage-fare-hint");

        elements.resultCard =
            getElement("baggage-result-card");

        elements.resultPlaceholder =
            getElement("baggage-result-placeholder");

        elements.resultContent =
            getElement("baggage-result-content");

        elements.resultBook =
            getElement("baggage-result-book");

        elements.rateBody =
            getElement("baggage-rate-body");

        elements.rateTemplate =
            getElement("baggage-rate-row-template");

        elements.extraCards =
            Array.from(
                document.querySelectorAll(
                    "[data-extra-select]"
                )
            );

        elements.checklist =
            getElement("baggage-checklist");

        elements.checklistItems =
            Array.from(
                document.querySelectorAll(
                    "#baggage-checklist [data-checklist-item]"
                )
            );

        elements.checklistCount =
            getElement("baggage-checklist-count");

        elements.checklistProgress =
            getElement("baggage-checklist-progress");

        elements.checklistProgressFill =
            getElement("baggage-checklist-progress-fill");

        elements.checklistReset =
            getElement("baggage-checklist-reset");

        elements.checklistComplete =
            getElement("baggage-checklist-complete");

    }


    /* =====================================================
       05. DATABASE ACCESS
       ===================================================== */

    function getCabin(cabinId) {

        return state.fares?.cabinClasses?.[cabinId] || null;

    }


    function getFare(fareId) {

        return state.fares?.farePackages?.[fareId] || null;

    }


    function getRegion(region) {

        return state.fares?.regionalFees?.[region] || null;

    }


    function getRegionalRate(region) {

        const configuration = getRegion(region);

        if (!configuration) {

            throw new Error(
                `Unknown flight region: ${region}`
            );

        }

        const rate = configuration.extraBaggagePer5Kg;

        if (!isValidNumber(rate)) {

            throw new Error(
                `Invalid baggage rate for ${region}`
            );

        }

        return rate;

    }


    /* =====================================================
       06. DATABASE VALIDATION
       ===================================================== */

    function validateDatabase(data) {

        if (!data || typeof data !== "object") {

            throw new Error(
                "Invalid fare configuration."
            );

        }


        if (
            !data.cabinClasses ||
            !data.farePackages ||
            !data.regionalFees
        ) {

            throw new Error(
                "Required baggage configuration is missing."
            );

        }


        CONFIG.cabinIds.forEach(function (cabinId) {

            const cabin = data.cabinClasses[cabinId];

            if (
                !cabin ||
                !isValidNumber(cabin.cabinBaggageKg) ||
                !isValidNumber(cabin.checkedBaggageKg)
            ) {

                throw new Error(
                    `Invalid cabin allowance: ${cabinId}`
                );

            }

        });


        CONFIG.fareIds.forEach(function (fareId) {

            const fare = data.farePackages[fareId];

            if (
                !fare ||
                !isValidNumber(fare.additionalBaggageKg)
            ) {

                throw new Error(
                    `Invalid fare allowance: ${fareId}`
                );

            }

        });


        CONFIG.regions.forEach(function (region) {

            const fees = data.regionalFees[region];

            if (
                !fees ||
                !isValidNumber(fees.extraBaggagePer5Kg)
            ) {

                throw new Error(
                    `Invalid regional baggage rate: ${region}`
                );

            }

        });


        if (data.currency && data.currency !== "MYR") {

            throw new Error(
                "Unsupported baggage pricing currency."
            );

        }


        return true;

    }


    /* =====================================================
       07. LOADING STATES
       ===================================================== */

    function showLoading() {

        state.loading = true;

        state.ready = false;

        setHidden(elements.loading, false);

        setHidden(elements.error, true);

        setHidden(elements.interface, true);


        elements.extraCards.forEach(function (card) {

            card.disabled = true;

        });


        if (elements.retry) {

            elements.retry.disabled = true;

        }

    }


    function showReady() {

        state.loading = false;

        state.ready = true;

        setHidden(elements.loading, true);

        setHidden(elements.error, true);

        setHidden(elements.interface, false);


        elements.extraCards.forEach(function (card) {

            card.disabled = false;

        });


        if (elements.retry) {

            elements.retry.disabled = false;

        }

    }


    function showError(error) {

        state.loading = false;

        state.ready = false;

        state.fares = null;

        state.result = null;

        setHidden(elements.loading, true);

        setHidden(elements.error, false);

        setHidden(elements.interface, true);


        elements.extraCards.forEach(function (card) {

            card.disabled = true;

        });


        if (elements.retry) {

            elements.retry.disabled = false;

        }


        renderRateMessage(
            "Regional baggage rates are currently unavailable."
        );


        console.error(
            "Velora baggage information:",
            error
        );

    }


    /* =====================================================
       08. LOAD FARE DATABASE
       ===================================================== */

    async function loadBaggageData() {

        if (state.loading) {

            return;

        }


        showLoading();


        renderRateMessage(
            "Loading regional baggage rates..."
        );


        try {

            const response = await fetch(
                CONFIG.faresUrl
            );


            if (!response.ok) {

                throw new Error(
                    `Unable to load fares.json (${response.status})`
                );

            }


            const data = await response.json();


            validateDatabase(data);


            state.fares = data;


            populateCabinAllowances();

            populateCheckedAllowances();

            populateRegionalRates();

            updateFareHint();

            updateExtraCards();

            clearResult();


            showReady();


        } catch (error) {

            showError(error);

        }

    }


    /* =====================================================
       09. CABIN BAGGAGE ALLOWANCE CARDS
       ===================================================== */

    function populateCabinAllowances() {

        const items = document.querySelectorAll(
            "[data-cabin-weight]"
        );


        items.forEach(function (item) {

            const cabinId = item.dataset.cabinWeight;

            const cabin = getCabin(cabinId);


            if (!cabin) {

                return;

            }


            item.textContent = cabin.cabinBaggageKg;

        });

    }


    /* =====================================================
       10. CHECKED BAGGAGE ALLOWANCE TABLE
       ===================================================== */

    function populateCheckedAllowances() {

        const cells = document.querySelectorAll(
            "[data-checked-cabin][data-checked-fare]"
        );


        cells.forEach(function (cell) {

            const cabin = getCabin(
                cell.dataset.checkedCabin
            );

            const fare = getFare(
                cell.dataset.checkedFare
            );


            if (!cabin || !fare) {

                return;

            }


            const allowance =

                cabin.checkedBaggageKg +

                fare.additionalBaggageKg;


            cell.textContent = formatWeight(allowance);

        });

    }


    /* =====================================================
       11. REGIONAL RATE TABLE MESSAGE
       ===================================================== */

    function renderRateMessage(message) {

        if (!elements.rateBody) {

            return;

        }


        const row = document.createElement("tr");

        const cell = document.createElement("td");


        cell.colSpan = 5;

        cell.textContent = message;


        row.appendChild(cell);


        elements.rateBody.replaceChildren(row);

    }


    /* =====================================================
       12. REGIONAL BAGGAGE RATE TABLE
       ===================================================== */

    function populateRegionalRates() {

        if (
            !elements.rateBody ||
            !elements.rateTemplate
        ) {

            return;

        }


        const fragment = document.createDocumentFragment();


        CONFIG.regions.forEach(function (region) {

            const row = elements.rateTemplate.content
                .cloneNode(true);


            const regionCell = row.querySelector(
                '[data-field="region"]'
            );


            if (regionCell) {

                regionCell.textContent =
                    REGION_NAMES[region] || region;

            }


            const rate = getRegionalRate(region);


            [5, 10, 15, 20].forEach(function (weight) {

                const cell = row.querySelector(
                    `[data-field="${weight}"]`
                );


                if (cell) {

                    const price = (weight / 5) * rate;

                    cell.textContent = formatMoney(price);

                }

            });


            fragment.appendChild(row);

        });


        elements.rateBody.replaceChildren(fragment);

    }


    /* =====================================================
       13. FARE PACKAGE HINT
       ===================================================== */

    function updateFareHint() {

        if (
            !state.fares ||
            !elements.fareHint ||
            !elements.cabin ||
            !elements.fare
        ) {

            return;

        }


        const cabin = getCabin(
            elements.cabin.value
        );

        const fare = getFare(
            elements.fare.value
        );


        if (!cabin || !fare) {

            return;

        }


        const base = cabin.checkedBaggageKg;

        const bonus = fare.additionalBaggageKg;

        const total = base + bonus;

        const fareName =

            FARE_NAMES[elements.fare.value] ||

            fare.name;


        if (bonus === 0) {

            elements.fareHint.textContent =

                `${fareName} includes ${total} kg ` +

                "of checked baggage per passenger.";

        } else {

            elements.fareHint.textContent =

                `${fareName} includes an additional ` +

                `${bonus} kg, giving you ${total} kg ` +

                "of checked baggage per passenger.";

        }

    }


    /* =====================================================
       14. READ CALCULATOR INPUTS
       ===================================================== */

    function readCalculatorInputs() {

        return {

            cabinId: elements.cabin.value,

            fareId: elements.fare.value,

            region: elements.region.value,

            passengers: Number(
                elements.passengers.value
            ),

            segments: Number(
                elements.segments.value
            ),

            extraWeight: Number(
                elements.extra.value
            )

        };

    }


    /* =====================================================
       15. VALIDATE CALCULATOR INPUTS
       ===================================================== */

    function validateInputs(inputs) {

        if (
            !CONFIG.cabinIds.includes(inputs.cabinId)
        ) {

            throw new Error(
                "Please select a valid travel class."
            );

        }


        if (
            !CONFIG.fareIds.includes(inputs.fareId)
        ) {

            throw new Error(
                "Please select a valid fare package."
            );

        }


        if (
            !CONFIG.regions.includes(inputs.region)
        ) {

            throw new Error(
                "Please select a valid flight region."
            );

        }


        if (
            !Number.isInteger(inputs.passengers) ||
            inputs.passengers < 1 ||
            inputs.passengers > CONFIG.maximumPassengers
        ) {

            throw new Error(
                "Please select between 1 and 9 passengers."
            );

        }


        if (
            !Number.isInteger(inputs.segments) ||
            inputs.segments < 1 ||
            inputs.segments > CONFIG.maximumSegments
        ) {

            throw new Error(
                "Please select between 1 and 4 flight segments."
            );

        }


        if (
            !CONFIG.extraWeights.includes(
                inputs.extraWeight
            )
        ) {

            throw new Error(
                "Please select a valid additional baggage weight."
            );

        }


        return true;

    }


    /* =====================================================
       16. BAGGAGE CALCULATION ENGINE
       ===================================================== */

    function calculateAllowance(inputs) {

        validateInputs(inputs);


        const cabin = getCabin(inputs.cabinId);

        const fare = getFare(inputs.fareId);


        if (!cabin || !fare) {

            throw new Error(
                "The selected baggage configuration is unavailable."
            );

        }


        const cabinAllowance = cabin.cabinBaggageKg;

        const baseCheckedAllowance = cabin.checkedBaggageKg;

        const fareBonus = fare.additionalBaggageKg;


        const includedCheckedAllowance =

            baseCheckedAllowance + fareBonus;


        const totalCheckedAllowance =

            includedCheckedAllowance +

            inputs.extraWeight;


        const ratePer5Kg = getRegionalRate(
            inputs.region
        );


        const extraUnits = inputs.extraWeight / 5;


        const costPerPassengerPerSegment =

            extraUnits * ratePer5Kg;


        const costPerPassenger =

            costPerPassengerPerSegment *

            inputs.segments;


        const totalCost = Math.round(

            costPerPassengerPerSegment *

            inputs.passengers *

            inputs.segments *

            100

        ) / 100;


        return {

            cabinId: inputs.cabinId,

            cabinName: CABIN_NAMES[inputs.cabinId],

            fareId: inputs.fareId,

            fareName: FARE_NAMES[inputs.fareId],

            region: inputs.region,

            regionName:
                REGION_NAMES[inputs.region] ||
                inputs.region,

            passengers: inputs.passengers,

            segments: inputs.segments,

            cabinAllowance: cabinAllowance,

            baseCheckedAllowance: baseCheckedAllowance,

            fareBonus: fareBonus,

            includedCheckedAllowance:
                includedCheckedAllowance,

            extraWeight: inputs.extraWeight,

            totalCheckedAllowance:
                totalCheckedAllowance,

            ratePer5Kg: ratePer5Kg,

            costPerPassengerPerSegment:
                costPerPassengerPerSegment,

            costPerPassenger: costPerPassenger,

            totalCost: totalCost,

            currency: "MYR",

            simulation: true

        };

    }


    /* =====================================================
       17. GENERATE BOOKING LINK
       ===================================================== */

    function generateBookingLink(result) {

        const parameters = new URLSearchParams();


        parameters.set(
            "cabin",
            result.cabinId
        );


        parameters.set(
            "fare",
            result.fareId
        );


        parameters.set(
            "passengers",
            String(result.passengers)
        );


        return `book.html?${parameters.toString()}`;

    }


    /* =====================================================
       18. DISPLAY CALCULATION RESULT
       ===================================================== */

    function renderResult(result) {

        setText(

            "baggage-result-title",

            `${result.cabinName} — ${result.fareName}`

        );


        setText(

            "baggage-result-region",

            result.regionName

        );


        setText(

            "baggage-result-cabin",

            result.cabinAllowance

        );


        setText(

            "baggage-result-checked",

            result.includedCheckedAllowance

        );


        setText(

            "baggage-result-base",

            formatWeight(
                result.baseCheckedAllowance
            )

        );


        setText(

            "baggage-result-bonus",

            formatAdditionalWeight(
                result.fareBonus
            )

        );


        setText(

            "baggage-result-extra",

            formatAdditionalWeight(
                result.extraWeight
            )

        );


        setText(

            "baggage-result-total-weight",

            formatWeight(
                result.totalCheckedAllowance
            )

        );


        setText(

            "baggage-result-passengers",

            result.passengers

        );


        setText(

            "baggage-result-segments",

            result.segments

        );


        setText(

            "baggage-result-rate",

            formatMoney(
                result.ratePer5Kg
            )

        );


        setText(

            "baggage-result-cost",

            formatMoney(
                result.totalCost
            )

        );


        if (elements.resultBook) {

            elements.resultBook.href =
                generateBookingLink(result);

        }


        setHidden(
            elements.resultPlaceholder,
            true
        );


        setHidden(
            elements.resultContent,
            false
        );


        state.result = result;

    }


    /* =====================================================
       19. CLEAR CALCULATION RESULT
       ===================================================== */

    function clearResult() {

        state.result = null;


        setHidden(
            elements.resultPlaceholder,
            false
        );


        setHidden(
            elements.resultContent,
            true
        );


        if (elements.resultBook) {

            elements.resultBook.href = "book.html";

        }

    }


    /* =====================================================
       20. CALCULATOR ERROR HANDLING
       ===================================================== */

    function showCalculationError(error) {

        clearResult();


        if (!elements.form) {

            return;

        }


        let message = getElement(
            "baggage-calculation-message"
        );


        if (!message) {

            message = document.createElement("div");

            message.id = "baggage-calculation-message";

            message.className = "alert alert-error";

            message.setAttribute("role", "alert");

            message.style.marginTop = "16px";


            elements.form.appendChild(message);

        }


        message.textContent =

            error.message ||

            "Unable to calculate your baggage allowance.";


        message.hidden = false;


        console.error(
            "Velora baggage calculator:",
            error
        );

    }


    function clearCalculationError() {

        const message = getElement(
            "baggage-calculation-message"
        );


        if (message) {

            message.hidden = true;

        }

    }


    /* =====================================================
       21. CALCULATOR SUBMISSION
       ===================================================== */

    function handleCalculation(event) {

        if (event) {

            event.preventDefault();

        }


        if (!state.ready || !elements.form) {

            return;

        }


        clearCalculationError();


        if (!elements.form.reportValidity()) {

            return;

        }


        try {

            const inputs = readCalculatorInputs();

            const result = calculateAllowance(inputs);


            renderResult(result);

            updateExtraCards();


        } catch (error) {

            showCalculationError(error);

        }

    }


    /* =====================================================
       22. CALCULATOR INPUT CHANGES
       ===================================================== */

    function handleInputChange() {

        clearCalculationError();

        updateFareHint();

        updateExtraCards();


        /*
         * Remove previous results when an input changes.
         * This prevents outdated estimates being displayed.
         */

        clearResult();

    }


    /* =====================================================
       23. RESET CALCULATOR
       ===================================================== */

    function handleCalculatorReset() {

        /*
         * The browser restores default form values
         * after dispatching the reset event.
         */

        window.setTimeout(function () {

            clearCalculationError();

            clearResult();

            updateFareHint();

            updateExtraCards();

        }, 0);

    }


    /* =====================================================
       24. ADDITIONAL BAGGAGE CARD STATES
       ===================================================== */

    function updateExtraCards() {

        if (!elements.extra) {

            return;

        }


        const selectedWeight = Number(
            elements.extra.value
        );


        elements.extraCards.forEach(function (card) {

            const cardWeight = Number(
                card.dataset.extraSelect
            );


            const selected =

                selectedWeight === cardWeight;


            card.classList.toggle(
                "is-selected",
                selected
            );


            card.setAttribute(

                "aria-pressed",

                String(selected)

            );

        });

    }


    /* =====================================================
       25. SCROLL BEHAVIOUR
       ===================================================== */

    function getScrollBehaviour() {

        const reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;


        return reducedMotion

            ? "instant"

            : "smooth";

    }


    /* =====================================================
       26. ADDITIONAL BAGGAGE QUICK SELECTION
       ===================================================== */

    function handleExtraSelection(event) {

        if (!state.ready) {

            return;

        }


        const card = event.currentTarget;


        const weight = Number(
            card.dataset.extraSelect
        );


        if (!CONFIG.extraWeights.includes(weight)) {

            return;

        }


        elements.extra.value = String(weight);


        updateExtraCards();

        handleCalculation();


        const calculator = getElement(
            "baggage-calculator"
        );


        if (calculator) {

            calculator.scrollIntoView({

                behavior: getScrollBehaviour(),

                block: "start"

            });

        }


        if (elements.extra) {

            elements.extra.focus({

                preventScroll: true

            });

        }

    }


    /* =====================================================
       27. RESTORE CHECKLIST PROGRESS
       ===================================================== */

    function restoreChecklist() {

        let savedItems = [];


        try {

            const saved = localStorage.getItem(
                CONFIG.checklistStorageKey
            );


            if (saved) {

                const parsed = JSON.parse(saved);


                if (Array.isArray(parsed)) {

                    savedItems = parsed.filter(
                        function (item) {

                            return typeof item === "string";

                        }
                    );

                }

            }


        } catch (error) {

            console.warn(

                "Unable to restore baggage checklist:",

                error

            );

        }


        elements.checklistItems.forEach(function (item) {

            item.checked = savedItems.includes(
                item.dataset.checklistItem
            );

        });


        updateChecklist(false);

    }


    /* =====================================================
       28. SAVE CHECKLIST PROGRESS
       ===================================================== */

    function saveChecklist() {

        const completedItems = elements.checklistItems

            .filter(function (item) {

                return item.checked;

            })

            .map(function (item) {

                return item.dataset.checklistItem;

            });


        try {

            localStorage.setItem(

                CONFIG.checklistStorageKey,

                JSON.stringify(completedItems)

            );


        } catch (error) {

            /*
             * The checklist remains usable when browser
             * storage is unavailable or restricted.
             */

            console.warn(

                "Unable to save baggage checklist:",

                error

            );

        }

    }


    /* =====================================================
       29. UPDATE CHECKLIST INTERFACE
       ===================================================== */

    function updateChecklist(shouldSave = true) {

        const total = elements.checklistItems.length;


        if (total === 0) {

            return;

        }


        const completed = elements.checklistItems

            .filter(function (item) {

                return item.checked;

            })

            .length;


        const percentage =

            (completed / total) * 100;


        elements.checklistItems.forEach(function (item) {

            const label = item.closest(
                ".baggage-checklist-item"
            );


            if (label) {

                label.classList.toggle(

                    "is-complete",

                    item.checked

                );

            }

        });


        if (elements.checklistCount) {

            elements.checklistCount.textContent =

                `${completed} of ${total} items completed`;

        }


        if (elements.checklistProgress) {

            elements.checklistProgress.setAttribute(

                "aria-valuemax",

                String(total)

            );


            elements.checklistProgress.setAttribute(

                "aria-valuenow",

                String(completed)

            );


            elements.checklistProgress.setAttribute(

                "aria-valuetext",

                `${completed} of ${total} items completed`

            );

        }


        if (elements.checklistProgressFill) {

            elements.checklistProgressFill.style.width =

                `${percentage}%`;

        }


        const allCompleted = completed === total;


        setHidden(

            elements.checklistComplete,

            !allCompleted

        );


        if (elements.checklistReset) {

            elements.checklistReset.disabled =

                completed === 0;

        }


        if (shouldSave) {

            saveChecklist();

        }

    }


    /* =====================================================
       30. RESET CHECKLIST
       ===================================================== */

    function resetChecklist() {

        elements.checklistItems.forEach(function (item) {

            item.checked = false;

        });


        updateChecklist(false);


        try {

            localStorage.removeItem(
                CONFIG.checklistStorageKey
            );


        } catch (error) {

            console.warn(

                "Unable to clear baggage checklist:",

                error

            );

        }


        if (elements.checklistItems.length > 0) {

            elements.checklistItems[0].focus({

                preventScroll: true

            });

        }

    }


    /* =====================================================
       31. INITIALISE CHECKLIST
       ===================================================== */

    function initialiseChecklist() {

        if (!elements.checklist) {

            return;

        }


        elements.checklistItems.forEach(function (item) {

            item.addEventListener(

                "change",

                function () {

                    updateChecklist(true);

                }

            );

        });


        if (elements.checklistReset) {

            elements.checklistReset.addEventListener(

                "click",

                resetChecklist

            );

        }


        restoreChecklist();

    }


    /* =====================================================
       32. FAQ ACCORDION
       ===================================================== */

    function initialiseFAQ() {

        const groups = document.querySelectorAll(
            ".experience-faq-list"
        );


        groups.forEach(function (group) {

            const items = Array.from(

                group.querySelectorAll(
                    "details.experience-faq"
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
       33. TRAVEL NAVIGATION
       ===================================================== */

    function initialiseTravelNavigation() {

        const navigation = document.querySelector(
            ".travel-navigation-inner"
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

            const linkRect =
                activeLink.getBoundingClientRect();


            const targetPosition =

                navigation.scrollLeft +

                linkRect.left -

                navigationRect.left -

                (navigation.clientWidth / 2) +

                (activeLink.offsetWidth / 2);


            navigation.scrollLeft = Math.max(

                0,

                targetPosition

            );

        }

    }


    /* =====================================================
       34. CALCULATOR EVENT LISTENERS
       ===================================================== */

    function initialiseCalculator() {

        if (
            !elements.form ||
            !elements.cabin ||
            !elements.fare ||
            !elements.region ||
            !elements.passengers ||
            !elements.segments ||
            !elements.extra
        ) {

            console.error(
                "Required baggage calculator elements are missing."
            );

            return;

        }


        elements.form.addEventListener(

            "submit",

            handleCalculation

        );


        elements.form.addEventListener(

            "reset",

            handleCalculatorReset

        );


        const fields = [

            elements.cabin,

            elements.fare,

            elements.region,

            elements.passengers,

            elements.segments,

            elements.extra

        ];


        fields.forEach(function (field) {

            field.addEventListener(

                "change",

                handleInputChange

            );

        });


        elements.extraCards.forEach(function (card) {

            card.setAttribute(

                "aria-pressed",

                "false"

            );


            card.addEventListener(

                "click",

                handleExtraSelection

            );

        });


        if (elements.retry) {

            elements.retry.addEventListener(

                "click",

                loadBaggageData

            );

        }


        loadBaggageData();

    }


    /* =====================================================
       35. PAGE INITIALISATION
       ===================================================== */

    function initialise() {

        cacheElements();


        initialiseChecklist();

        initialiseFAQ();

        initialiseTravelNavigation();

        initialiseCalculator();

    }


    /* =====================================================
       36. DOCUMENT READY
       ===================================================== */

    if (document.readyState === "loading") {

        document.addEventListener(

            "DOMContentLoaded",

            initialise

        );

    } else {

        initialise();

    }


})();


/* =========================================================
   END OF BAGGAGE INFORMATION CONTROLLER
   ========================================================= */
