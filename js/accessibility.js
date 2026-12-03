
/* =========================================================
   VELORA AIRWAYS
   ACCESSIBILITY & SPECIAL ASSISTANCE
   ========================================================= */

(function () {

    "use strict";


    /* =====================================================
       01. CONFIGURATION
       ===================================================== */

    const CONFIG = Object.freeze({

        advanceNoticeHours: 48,

        domesticArrivalMinutes: 120,

        internationalArrivalMinutes: 180,

        assistanceBufferMinutes: 30

    });


    const state = {

        result: null

    };


    const elements = {};


    /* =====================================================
       02. MOBILITY ASSISTANCE CONFIGURATION
       ===================================================== */

    const MOBILITY = {

        none: {

            name: "Not requested",

            services: [],

            preparation: [],

            airport: []

        },

        wchr: {

            name: "WCHR — Distance assistance",

            services: [

                "Wheelchair assistance for longer distances through the airport.",

                "Support reaching the departure gate and navigating arrival facilities."

            ],

            preparation: [

                "Confirm airport wheelchair assistance for departure and arrival.",

                "Explain your ability to use stairs and move independently within the aircraft."

            ],

            airport: [

                "Locate the designated wheelchair assistance meeting point.",

                "Inform assistance staff about your preferred level of mobility support."

            ]

        },

        wchs: {

            name: "WCHS — Stair assistance",

            services: [

                "Wheelchair assistance throughout airport terminals.",

                "Suitable boarding and disembarkation arrangements that avoid the need to use stairs."

            ],

            preparation: [

                "Confirm arrangements for accessing the aircraft without using stairs.",

                "Discuss your ability to move independently between the aircraft entrance and your seat."

            ],

            airport: [

                "Confirm the available boarding equipment with airport assistance staff.",

                "Allow additional time for assisted boarding and disembarkation."

            ]

        },

        wchc: {

            name: "WCHC — Full mobility assistance",

            services: [

                "Mobility assistance throughout the airport journey.",

                "Boarding, disembarkation and aircraft seat transfer assistance.",

                "Advance discussion of suitable seating and onboard accessibility arrangements."

            ],

            preparation: [

                "Discuss your individual transfer requirements with the operating airline.",

                "Confirm suitable seating, aisle wheelchair availability and aircraft accessibility arrangements.",

                "Discuss any personal care requirements separately from standard cabin crew assistance."

            ],

            airport: [

                "Meet the designated assistance team before completing departure procedures.",

                "Explain your preferred transfer method and equipment handling requirements.",

                "Confirm arrangements for disembarkation and mobility equipment collection."

            ]

        },

        unsure: {

            name: "Guidance required",

            services: [

                "Individual discussion to identify an appropriate mobility assistance category."

            ],

            preparation: [

                "Explain which airport activities or aircraft access procedures require assistance.",

                "Ask the operating airline to help identify suitable mobility arrangements."

            ],

            airport: [

                "Discuss your confirmed mobility requirements with airport assistance staff."

            ]

        }

    };


    /* =====================================================
       03. ADDITIONAL ASSISTANCE CONFIGURATION
       ===================================================== */

    const ADDITIONAL_NEEDS = {

        visual: {

            name: "Visual assistance",

            services: [

                "Airport orientation and navigation assistance.",

                "Verbal flight information and individual safety communication."

            ],

            preparation: [

                "Communicate your preferred method of receiving flight and safety information.",

                "Confirm any airport guidance arrangements before travelling."

            ],

            airport: [

                "Request verbal updates about boarding and gate changes.",

                "Discuss orientation to your seat and relevant cabin facilities."

            ]

        },

        hearing: {

            name: "Hearing assistance",

            services: [

                "Alternative communication and visual flight information.",

                "Individual safety and boarding communication arrangements."

            ],

            preparation: [

                "Tell the operating airline your preferred communication method.",

                "Confirm how important flight updates and boarding notifications can be communicated."

            ],

            airport: [

                "Monitor available visual flight information displays.",

                "Discuss suitable safety communication arrangements with cabin crew."

            ]

        },

        "non-visible": {

            name: "Non-visible accessibility support",

            services: [

                "Individualised communication and additional preparation time.",

                "Support considerations for unfamiliar or busy airport environments."

            ],

            preparation: [

                "Identify which airport procedures or environments may require additional support.",

                "Discuss practical assistance preferences without unnecessary disclosure of personal medical information."

            ],

            airport: [

                "Request clear explanations of unfamiliar procedures when needed.",

                "Ask about suitable waiting areas or additional processing time where available."

            ]

        },

        medical: {

            name: "Medical arrangements",

            services: [

                "Advance discussion of medical documentation and equipment requirements."

            ],

            preparation: [

                "Confirm whether medical documentation or airline clearance is required.",

                "Discuss medicines, medical devices and any necessary support with the operating airline.",

                "Consult an appropriate healthcare professional regarding individual medical fitness to travel."

            ],

            airport: [

                "Keep required medical documentation accessible.",

                "Inform relevant airline staff about previously confirmed medical arrangements."

            ]

        },

        animal: {

            name: "Assistance animal",

            services: [

                "Advance assessment of assistance animal transport arrangements.",

                "Consideration of applicable route, cabin and destination requirements."

            ],

            preparation: [

                "Confirm assistance animal eligibility with the operating airline.",

                "Prepare applicable animal health, identification and destination documentation.",

                "Verify requirements for every connecting destination."

            ],

            airport: [

                "Present the required assistance animal documentation.",

                "Follow confirmed airport and onboard arrangements for your assistance animal."

            ]

        }

    };


    /* =====================================================
       04. MOBILITY EQUIPMENT CONFIGURATION
       ===================================================== */

    const EQUIPMENT = {

        none: {

            services: [],

            preparation: [],

            airport: []

        },

        manual: {

            services: [

                "Transport and handling arrangements for a personal manual wheelchair."

            ],

            preparation: [

                "Prepare your wheelchair's dimensions, weight and folding instructions.",

                "Identify removable components and special handling requirements.",

                "Confirm equipment acceptance and collection arrangements with the operating airline."

            ],

            airport: [

                "Provide equipment handling instructions to the relevant assistance team.",

                "Confirm where your wheelchair will be returned after arrival."

            ]

        },

        powered: {

            services: [

                "Advance transport assessment for powered mobility equipment.",

                "Review of battery specifications and aircraft loading limitations."

            ],

            preparation: [

                "Prepare the equipment manufacturer's handling instructions.",

                "Record the equipment dimensions, weight, battery chemistry and battery capacity.",

                "Obtain explicit transport confirmation from the operating airline before travelling.",

                "Do not assume battery-powered equipment is accepted without assessment."

            ],

            airport: [

                "Present confirmed equipment transport arrangements and battery documentation.",

                "Explain equipment handling requirements to authorised airline staff.",

                "Confirm equipment collection arrangements at your destination."

            ]

        },

        "walking-aid": {

            services: [

                "Suitable transport and storage considerations for personal walking aids."

            ],

            preparation: [

                "Prepare the dimensions and handling information for your assistive device.",

                "Confirm onboard storage or alternative transport arrangements."

            ],

            airport: [

                "Discuss when your walking aid will be available during boarding and arrival."

            ]

        }

    };


    /* =====================================================
       05. ELEMENT REFERENCES
       ===================================================== */

    function cacheElements() {

        elements.form =
            document.getElementById("assistance-planner-form");

        elements.journey =
            document.getElementById("assistance-journey");

        elements.flight =
            document.getElementById("assistance-flight");

        elements.mobility =
            document.getElementById("assistance-mobility");

        elements.equipment =
            document.getElementById("assistance-equipment");

        elements.companion =
            document.getElementById("assistance-companion");

        elements.departure =
            document.getElementById("assistance-departure");

        elements.error =
            document.getElementById("assistance-planner-error");

        elements.result =
            document.getElementById("assistance-planner-result");

        elements.placeholder =
            document.getElementById("assistance-result-placeholder");

        elements.content =
            document.getElementById("assistance-result-content");

        elements.notice =
            document.getElementById("assistance-result-notice");

        elements.services =
            document.getElementById("assistance-result-services");

        elements.preparation =
            document.getElementById("assistance-result-preparation");

        elements.airport =
            document.getElementById("assistance-result-airport");

        elements.print =
            document.getElementById("assistance-print-guide");

        elements.mobilityButtons = Array.from(

            document.querySelectorAll(
                "[data-mobility-select]"
            )

        );

        elements.options = Array.from(

            document.querySelectorAll(
                'input[name="assistance-needs"]'
            )

        );

    }


    /* =====================================================
       06. GENERAL UTILITIES
       ===================================================== */

    function setText(id, value) {

        const element = document.getElementById(id);

        if (element) {

            element.textContent = value;

        }

    }


    function uniqueItems(items) {

        return Array.from(new Set(items));

    }


    function formatDuration(minutes) {

        const hours = Math.floor(minutes / 60);

        const remaining = minutes % 60;

        let result = `${hours} ${hours === 1 ? "hour" : "hours"}`;

        if (remaining > 0) {

            result += ` ${remaining} minutes`;

        }

        return result;

    }


    function prefersReducedMotion() {

        return window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

    }


    function scrollToElement(element) {

        if (!element) {

            return;

        }

        element.scrollIntoView({

            behavior: prefersReducedMotion()
                ? "auto"
                : "smooth",

            block: "start"

        });

    }


    function hasOwn(object, key) {

        return Object.prototype.hasOwnProperty.call(
            object,
            key
        );

    }


    /* =====================================================
       07. READ PLANNER FORM
       ===================================================== */

    function readForm() {

        return {

            journey: elements.journey.value,

            flight: elements.flight.value,

            mobility: elements.mobility.value,

            needs: elements.options

                .filter(function (option) {

                    return option.checked;

                })

                .map(function (option) {

                    return option.value;

                }),

            equipment: elements.equipment.value,

            companion: elements.companion.value,

            departure: elements.departure.value

        };

    }


    /* =====================================================
       08. VALIDATE PLANNER DETAILS
       ===================================================== */

    function validateDetails(details) {

        if (!details || typeof details !== "object") {

            return "Please complete your journey preferences.";

        }

        if (
            !["domestic", "international"]
                .includes(details.journey)
        ) {

            return "Please select a valid journey type.";

        }

        if (
            !["direct", "connecting"]
                .includes(details.flight)
        ) {

            return "Please select a valid flight arrangement.";

        }

        if (!hasOwn(MOBILITY, details.mobility)) {

            return "Please select a valid mobility assistance option.";

        }

        if (
            !Array.isArray(details.needs) ||

            details.needs.some(function (need) {

                return !hasOwn(ADDITIONAL_NEEDS, need);

            })
        ) {

            return "Please review your additional assistance selections.";

        }

        if (!hasOwn(EQUIPMENT, details.equipment)) {

            return "Please select a valid mobility equipment option.";

        }

        if (
            !["alone", "companion"]
                .includes(details.companion)
        ) {

            return "Please select your travel arrangements.";

        }

        if (
            !["advance", "soon", "urgent"]
                .includes(details.departure)
        ) {

            return "Please select the time until departure.";

        }

        return null;

    }


    function showError(message) {

        elements.error.textContent = message;

        elements.error.hidden = false;

    }


    function clearError() {

        elements.error.textContent = "";

        elements.error.hidden = true;

    }


    /* =====================================================
       09. DETERMINE ASSISTANCE REQUIREMENTS
       ===================================================== */

    function hasAssistanceRequirements(details) {

        return (

            details.mobility !== "none" ||

            details.needs.length > 0 ||

            details.equipment !== "none"

        );

    }


    function getArrivalMinutes(details) {

        let minutes = details.journey === "domestic"

            ? CONFIG.domesticArrivalMinutes

            : CONFIG.internationalArrivalMinutes;

        if (hasAssistanceRequirements(details)) {

            minutes += CONFIG.assistanceBufferMinutes;

        }

        return minutes;

    }


    /* =====================================================
       10. ADVANCE PLANNING NOTICE
       ===================================================== */

    function getPlanningNotice(details) {

        if (!hasAssistanceRequirements(details)) {

            return {

                warning: false,

                title: "General travel preparation",

                text:

                    "No specific assistance requirements have been selected. Follow the standard airport arrival recommendations and confirm your travel documents before departure."

            };

        }

        if (details.departure === "urgent") {

            return {

                warning: true,

                title: "Contact the operating airline promptly",

                text:

                    "Your departure is less than 24 hours away. Discuss your assistance requirements with the actual operating airline as soon as possible. Short notice does not automatically mean assistance is unavailable."

            };

        }

        if (details.departure === "soon") {

            return {

                warning: true,

                title: "Confirm your arrangements soon",

                text:

                    "Your departure is within 48 hours. Contact the operating airline promptly to discuss assistance availability, equipment acceptance and any necessary documentation."

            };

        }

        return {

            warning: false,

            title: "Plan your assistance in advance",

            text:

                "You have selected more than 48 hours before departure. Use this time to discuss your requirements and confirm appropriate assistance arrangements with the operating airline."

        };

    }


    /* =====================================================
       11. GENERAL JOURNEY RECOMMENDATIONS
       ===================================================== */

    function getJourneyRecommendations(details) {

        const result = {

            services: [],

            preparation: [],

            airport: []

        };

        if (details.journey === "domestic") {

            result.preparation.push(

                "Prepare valid identification accepted for your domestic journey.",

                "Verify applicable immigration requirements when travelling to or from Sabah and Sarawak."

            );

        } else {

            result.preparation.push(

                "Prepare your passport and any required visas or entry authorisations.",

                "Review accessibility arrangements and relevant requirements at your destination."

            );

            result.airport.push(

                "Allow sufficient time for immigration and document verification."

            );

        }

        if (details.flight === "connecting") {

            if (hasAssistanceRequirements(details)) {

                result.services.push(

                    "Assistance coordination for each flight segment and connecting airport."

                );

                result.preparation.push(

                    "Confirm assistance arrangements with every operating airline.",

                    "Check that connection times accommodate your individual assistance requirements."

                );

                result.airport.push(

                    "Confirm the assistance handover arrangements at your connecting airport."

                );

            } else {

                result.preparation.push(

                    "Review your connecting airport procedures and available transfer time."

                );

            }

            result.airport.push(

                "Confirm the departure gate and boarding time for your onward flight."

            );

        }

        return result;

    }


    /* =====================================================
       12. TRAVEL COMPANION RECOMMENDATIONS
       ===================================================== */

    function getCompanionRecommendations(details) {

        const result = {

            services: [],

            preparation: [],

            airport: []

        };

        if (details.companion === "companion") {

            result.preparation.push(

                "Discuss suitable seating arrangements for you and your travel companion.",

                "Agree on the assistance or personal support your companion will provide."

            );

            result.airport.push(

                "Coordinate your companion's boarding arrangements with the relevant airline staff."

            );

        } else if (hasAssistanceRequirements(details)) {

            result.preparation.push(

                "Discuss your individual support requirements when travelling independently.",

                "Confirm whether any additional arrangements are necessary under applicable aviation safety procedures."

            );

            result.airport.push(

                "Communicate your preferred assistance arrangements to the relevant airport and airline staff."

            );

        }

        return result;

    }


    /* =====================================================
       13. COMBINE RECOMMENDATION GROUPS
       ===================================================== */

    function mergeRecommendations(target, source) {

        target.services.push(
            ...source.services
        );

        target.preparation.push(
            ...source.preparation
        );

        target.airport.push(
            ...source.airport
        );

    }


    /* =====================================================
       14. GENERATE ASSISTANCE GUIDE
       ===================================================== */

    function generateGuide(details) {

        const error = validateDetails(details);

        if (error) {

            throw new Error(error);

        }

        const requiresAssistance =
            hasAssistanceRequirements(details);

        const arrivalMinutes =
            getArrivalMinutes(details);

        const recommendations = {

            services: [],

            preparation: [],

            airport: []

        };


        /* Mobility assistance */

        mergeRecommendations(

            recommendations,

            MOBILITY[details.mobility]

        );


        /* Additional assistance needs */

        uniqueItems(details.needs).forEach(function (need) {

            mergeRecommendations(

                recommendations,

                ADDITIONAL_NEEDS[need]

            );

        });


        /* Personal mobility equipment */

        mergeRecommendations(

            recommendations,

            EQUIPMENT[details.equipment]

        );


        /* Journey and flight arrangements */

        mergeRecommendations(

            recommendations,

            getJourneyRecommendations(details)

        );


        /* Travel companion arrangements */

        mergeRecommendations(

            recommendations,

            getCompanionRecommendations(details)

        );


        /* General assistance recommendations */

        if (requiresAssistance) {

            recommendations.preparation.unshift(

                "Confirm your assistance arrangements directly with the actual operating airline before departure."

            );

            recommendations.preparation.push(

                "Keep relevant confirmation details and documentation accessible throughout your journey."

            );

            recommendations.airport.unshift(

                "Arrive at the airport with sufficient time to complete your confirmed assistance arrangements."

            );

        } else {

            recommendations.services.push(

                "No specific special assistance services have been selected.",

                "Standard passenger information and airport preparation guidance."

            );

        }


        /* General preparation */

        recommendations.preparation.push(

            "Review baggage allowances and applicable safety restrictions.",

            "Confirm your departure terminal, flight schedule and check-in arrangements."

        );

        recommendations.airport.push(

            "Complete check-in, baggage drop and security procedures as applicable.",

            "Monitor flight information and arrive at the assigned gate before boarding begins."

        );


        /* Recommended arrival time */

        if (requiresAssistance) {

            recommendations.preparation.push(

                "An additional 30-minute planning buffer has been included in your recommended airport arrival time. Individual arrangements may require an earlier arrival."

            );

        }


        /* Count selected assistance considerations */

        const considerationCount =

            (details.mobility !== "none" ? 1 : 0) +

            uniqueItems(details.needs).length +

            (details.equipment !== "none" ? 1 : 0);


        /* Build result summary */

        let summary;

        if (requiresAssistance) {

            summary =

                `Your guide includes ${considerationCount} selected assistance ` +

                `${considerationCount === 1 ? "consideration" : "considerations"}. ` +

                "Use these recommendations to prepare for your journey and discuss suitable arrangements with the operating airline.";

        } else {

            summary =

                "You have not selected specific assistance requirements. Your guide includes general travel preparation recommendations based on your journey.";

        }


        /* Return complete guide */

        return {

            title: requiresAssistance

                ? "Your personalised assistance plan"

                : "Your travel preparation guide",

            summary: summary,

            journeyName: details.journey === "domestic"

                ? "Domestic flight"

                : "International flight",

            flightName: details.flight === "direct"

                ? "Direct flight"

                : "Connecting flight",

            mobilityName: MOBILITY[details.mobility].name,

            arrivalMinutes: arrivalMinutes,

            arrivalText:

                formatDuration(arrivalMinutes) +

                " before departure",

            assistanceRequired: requiresAssistance,

            considerationCount: considerationCount,

            notice: getPlanningNotice(details),

            services: uniqueItems(
                recommendations.services
            ),

            preparation: uniqueItems(
                recommendations.preparation
            ),

            airport: uniqueItems(
                recommendations.airport
            ),

            details: {

                ...details,

                needs: uniqueItems(details.needs)

            },

            simulation: true,

            requestSubmitted: false,

            assistanceConfirmed: false

        };

    }


    /* =====================================================
       15. RENDER RECOMMENDATION LIST
       ===================================================== */

    function renderList(element, items) {

        element.replaceChildren();

        items.forEach(function (message) {

            const item = document.createElement("li");

            item.textContent = message;

            element.appendChild(item);

        });

    }


    /* =====================================================
       16. RENDER ASSISTANCE GUIDE
       ===================================================== */

    function renderGuide(result) {

        setText(

            "assistance-result-title",

            result.title

        );

        setText(

            "assistance-result-summary",

            result.summary

        );

        setText(

            "assistance-result-journey",

            result.journeyName

        );

        setText(

            "assistance-result-arrival",

            result.arrivalText

        );

        setText(

            "assistance-result-mobility",

            result.mobilityName

        );

        setText(

            "assistance-result-flight",

            result.flightName

        );

        setText(

            "assistance-result-notice-title",

            result.notice.title

        );

        setText(

            "assistance-result-notice-text",

            result.notice.text

        );

        elements.notice.classList.toggle(

            "is-warning",

            result.notice.warning

        );

        renderList(

            elements.services,

            result.services

        );

        renderList(

            elements.preparation,

            result.preparation

        );

        renderList(

            elements.airport,

            result.airport

        );

        elements.placeholder.hidden = true;

        elements.content.hidden = false;

        state.result = result;

        if (
            window.matchMedia(
                "(max-width: 900px)"
            ).matches
        ) {

            scrollToElement(elements.result);

        }

    }


    /* =====================================================
       17. RESET RESULT PANEL
       ===================================================== */

    function resetResult() {

        state.result = null;

        elements.placeholder.hidden = false;

        elements.content.hidden = true;

        elements.notice.classList.remove(
            "is-warning"
        );

        elements.services.replaceChildren();

        elements.preparation.replaceChildren();

        elements.airport.replaceChildren();

        clearError();

    }


    /* =====================================================
       18. WHEELCHAIR CARD SELECTION
       ===================================================== */

    function updateMobilityCards() {

        const selected = elements.mobility.value;

        elements.mobilityButtons.forEach(function (button) {

            const active =

                button.dataset.mobilitySelect === selected;

            const card = button.closest(

                ".accessibility-wheelchair-card"

            );

            button.setAttribute(

                "aria-pressed",

                String(active)

            );

            button.textContent = active

                ? "Assistance selected"

                : "Select this assistance";

            if (card) {

                card.classList.toggle(

                    "is-selected",

                    active

                );

            }

        });

    }


    function selectMobility(value) {

        if (
            !["wchr", "wchs", "wchc"]
                .includes(value)
        ) {

            return;

        }

        elements.mobility.value = value;

        resetResult();

        updateMobilityCards();

        elements.mobility.focus({

            preventScroll: true

        });

        scrollToElement(

            document.getElementById(
                "assistance-planner"
            )

        );

    }


    function initialiseMobilityCards() {

        elements.mobilityButtons.forEach(function (button) {

            button.addEventListener(

                "click",

                function () {

                    selectMobility(

                        button.dataset.mobilitySelect

                    );

                }

            );

        });

        updateMobilityCards();

    }


    /* =====================================================
       19. CHECKBOX SELECTION STATES
       ===================================================== */

    function updateCheckboxStates() {

        elements.options.forEach(function (option) {

            const label = option.closest(

                ".accessibility-option"

            );

            if (label) {

                label.classList.toggle(

                    "is-selected",

                    option.checked

                );

            }

        });

    }


    /* =====================================================
       20. FORM SUBMISSION
       ===================================================== */

    function handleSubmit(event) {

        event.preventDefault();

        clearError();

        const details = readForm();

        const error = validateDetails(details);

        if (error) {

            resetResult();

            showError(error);

            return;

        }

        try {

            const result = generateGuide(details);

            renderGuide(result);

        } catch (error) {

            console.error(

                "Velora Assistance Planner:",

                error

            );

            resetResult();

            showError(

                "Your assistance guide could not be generated. Please review your selections and try again."

            );

        }

    }


    /* =====================================================
       21. FORM CHANGE HANDLER
       ===================================================== */

    function handleChange() {

        resetResult();

        updateMobilityCards();

        updateCheckboxStates();

    }


    /* =====================================================
       22. FORM RESET
       ===================================================== */

    function handleReset() {

        window.setTimeout(function () {

            resetResult();

            updateMobilityCards();

            updateCheckboxStates();

        }, 0);

    }


    /* =====================================================
       23. PRINT ASSISTANCE GUIDE
       ===================================================== */

    function printGuide() {

        if (!state.result) {

            return;

        }

        document.body.classList.add(

            "print-assistance-guide"

        );

        try {

            window.print();

        } finally {

            document.body.classList.remove(

                "print-assistance-guide"

            );

        }

    }


    function initialisePrint() {

        elements.print.addEventListener(

            "click",

            printGuide

        );

        window.addEventListener(

            "afterprint",

            function () {

                document.body.classList.remove(

                    "print-assistance-guide"

                );

            }

        );

    }


    /* =====================================================
       24. FAQ ACCORDION
       ===================================================== */

    function initialiseFaq() {

        const items = Array.from(

            document.querySelectorAll(

                "#accessibility-faq .experience-faq"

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

                        if (other !== item) {

                            other.open = false;

                        }

                    });

                }

            );

        });

    }


    /* =====================================================
       25. TRAVEL INFORMATION NAVIGATION
       ===================================================== */

    function initialiseNavigation() {

        const navigation = document.querySelector(

            ".travel-navigation-inner"

        );

        const activeLink = document.querySelector(

            ".travel-navigation-link.is-active"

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

        const linkRect =

            activeLink.getBoundingClientRect();

        navigation.scrollLeft +=

            linkRect.left -

            navigationRect.left -

            navigation.clientWidth / 2 +

            activeLink.clientWidth / 2;

    }


    /* =====================================================
       26. FORM EVENT HANDLERS
       ===================================================== */

    function initialiseEvents() {

        elements.form.addEventListener(

            "submit",

            handleSubmit

        );

        elements.form.addEventListener(

            "change",

            handleChange

        );

        elements.form.addEventListener(

            "reset",

            handleReset

        );

    }


    /* =====================================================
       27. PUBLIC API
       ===================================================== */

    window.VeloraAccessibility = Object.freeze({

        generateGuide: generateGuide,

        getConfiguration: function () {

            return { ...CONFIG };

        },

        getCurrentGuide: function () {

            return state.result

                ? JSON.parse(

                    JSON.stringify(state.result)

                )

                : null;

        }

    });


    /* =====================================================
       28. INITIALISATION
       ===================================================== */

    function initialise() {

        cacheElements();

        if (!elements.form) {

            return;

        }

        const requiredElements = [

            "journey",

            "flight",

            "mobility",

            "equipment",

            "companion",

            "departure",

            "error",

            "result",

            "placeholder",

            "content",

            "notice",

            "services",

            "preparation",

            "airport",

            "print"

        ];

        const missingElements = requiredElements.filter(

            function (name) {

                return !elements[name];

            }

        );

        if (missingElements.length > 0) {

            console.error(

                "Velora Accessibility: Missing page elements.",

                missingElements

            );

            return;

        }

        initialiseEvents();

        initialiseMobilityCards();

        updateCheckboxStates();

        initialisePrint();

        initialiseFaq();

        initialiseNavigation();

    }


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
   END OF ACCESSIBILITY & SPECIAL ASSISTANCE
   ========================================================= */
