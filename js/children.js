
/* =========================================================
   VELORA AIRWAYS
   TRAVELLING WITH CHILDREN
   ========================================================= */

(function () {

    "use strict";


    /* =====================================================
       01. CONFIGURATION
       ===================================================== */

    const STORAGE_KEY = "veloraFamilyChecklist";

    const AGE_GROUPS = {

        infant: {
            label: "Under 2 years",
            name: "Infant",
            title: "Your infant travel guide"
        },

        "young-child": {
            label: "2–4 years",
            name: "Young child",
            title: "Your young child travel guide"
        },

        child: {
            label: "5–11 years",
            name: "Child",
            title: "Your child travel guide"
        },

        teenager: {
            label: "12–17 years",
            name: "Young passenger",
            title: "Your young passenger travel guide"
        }

    };

    const JOURNEY_TYPES = {
        domestic: "Domestic flight",
        international: "International flight"
    };

    const FLIGHT_TYPES = {
        direct: "Direct flight",
        connecting: "Connecting flight"
    };

    const DURATION_TYPES = {
        short: "Less than 3 hours",
        medium: "3–6 hours",
        long: "More than 6 hours"
    };

    const COMPANION_TYPES = {
        parent: "Parent or guardian",
        "other-adult": "Another adult",
        alone: "Without an adult"
    };

    const ALLOWED_OPTIONS = [
        "stroller",
        "bassinet",
        "restraint",
        "meal",
        "assistance"
    ];


    /* =====================================================
       02. GENERAL UTILITIES
       ===================================================== */

    function getElement(id) {
        return document.getElementById(id);
    }

    function setText(id, value) {

        const element = getElement(id);

        if (element) {
            element.textContent = value;
        }

    }

    function hasKey(object, key) {

        return Object.prototype.hasOwnProperty.call(
            object,
            key
        );

    }

    function uniqueItems(items) {
        return [...new Set(items)];
    }

    function scrollToElement(element) {

        if (!element) {
            return;
        }

        const reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

        element.scrollIntoView({
            behavior: reducedMotion ? "auto" : "smooth",
            block: "start"
        });

    }


    /* =====================================================
       03. PLANNER INPUT VALIDATION
       ===================================================== */

    function validatePreferences(preferences) {

        if (!preferences || typeof preferences !== "object") {

            return {
                valid: false,
                message: "Please complete your travel preferences."
            };

        }

        if (!hasKey(AGE_GROUPS, preferences.age)) {

            return {
                valid: false,
                message: "Please select a valid passenger age group."
            };

        }

        if (!hasKey(JOURNEY_TYPES, preferences.journey)) {

            return {
                valid: false,
                message: "Please select a valid journey type."
            };

        }

        if (!hasKey(FLIGHT_TYPES, preferences.flight)) {

            return {
                valid: false,
                message: "Please select a valid flight arrangement."
            };

        }

        if (!hasKey(DURATION_TYPES, preferences.duration)) {

            return {
                valid: false,
                message: "Please select a valid journey duration."
            };

        }

        if (!hasKey(COMPANION_TYPES, preferences.companion)) {

            return {
                valid: false,
                message: "Please select an accompanying arrangement."
            };

        }

        return {
            valid: true,
            message: ""
        };

    }


    /* =====================================================
       04. NORMALISE ADDITIONAL OPTIONS
       ===================================================== */

    function normaliseOptions(preferences) {

        const selected = Array.isArray(preferences.options)
            ? preferences.options
            : [];

        return uniqueItems(selected).filter(function (option) {

            if (!ALLOWED_OPTIONS.includes(option)) {
                return false;
            }

            if (option === "bassinet") {

                return preferences.age === "infant" &&
                       preferences.companion !== "alone";

            }

            if (option === "stroller" ||
                option === "restraint") {

                return (
                    preferences.age === "infant" ||
                    preferences.age === "young-child"
                ) && preferences.companion !== "alone";

            }

            return true;

        });

    }


    /* =====================================================
       05. YOUNG PASSENGER POLICY
       ===================================================== */

    function evaluateTravelPolicy(preferences) {

        const age = preferences.age;
        const companion = preferences.companion;
        const flight = preferences.flight;

        if (
            companion === "alone" &&
            (age === "infant" || age === "young-child")
        ) {

            return {

                status: "restricted",

                title: "Accompanying adult required",

                description:
                    "Under the proposed Velora Airways policy, " +
                    "children under five years old cannot travel " +
                    "independently. Arrange travel with a suitable " +
                    "accompanying adult and confirm the actual " +
                    "airline requirements before making reservations."

            };

        }

        if (companion === "alone" && age === "child") {

            return {

                status: "warning",

                title: "Unaccompanied minor service required",

                description:
                    "Under our fictional service policy, children " +
                    "aged 5–11 travelling alone require confirmed " +
                    "unaccompanied minor arrangements and advance " +
                    "approval. This website cannot arrange supervision." +
                    (
                        flight === "connecting"
                            ? " Connecting itineraries require additional review."
                            : ""
                    )

            };

        }

        if (companion === "alone" && age === "teenager") {

            return {

                status: "warning",

                title: "Confirm independent travel arrangements",

                description:
                    "Young passengers aged 12–17 may require " +
                    "parental consent, additional documentation " +
                    "or young passenger assistance. Confirm " +
                    "eligibility with the operating airline." +
                    (
                        flight === "connecting"
                            ? " Confirm supervision and transfer arrangements for every flight."
                            : ""
                    )

            };

        }

        if (companion === "other-adult") {

            return {

                status: "warning",

                title: "Additional consent may be required",

                description:
                    "When travelling with an adult who is not " +
                    "the child's parent or legal guardian, " +
                    "additional consent or guardianship " +
                    "documentation may be required. Confirm " +
                    "the applicable requirements before departure."

            };

        }

        if (age === "infant") {

            return {

                status: "warning",

                title: "Confirm infant travel arrangements",

                description:
                    "Confirm minimum travel age, approved " +
                    "seating and restraint arrangements, " +
                    "equipment acceptance and infant travel " +
                    "requirements with the operating airline."

            };

        }

        return {

            status: "information",

            title: "Family travel preparation",

            description:
                "Your selections indicate travel with a parent " +
                "or guardian. Confirm documentation, seating " +
                "and any individual assistance requirements " +
                "before departure."

        };

    }


    /* =====================================================
       06. AIRPORT ARRIVAL RECOMMENDATION
       ===================================================== */

    function calculateArrivalRecommendation(preferences) {

        let minutes = preferences.journey === "international"
            ? 180
            : 120;

        const options = normaliseOptions(preferences);

        const requiresAdditionalTime =

            preferences.age === "infant" ||

            preferences.age === "young-child" ||

            preferences.companion === "alone" ||

            options.includes("assistance") ||

            options.includes("stroller") ||

            options.includes("restraint");

        if (requiresAdditionalTime) {
            minutes += 30;
        }

        return minutes;

    }

    function formatArrivalTime(minutes) {

        const hours = Math.floor(minutes / 60);
        const remaining = minutes % 60;

        let result = hours + (hours === 1 ? " hour" : " hours");

        if (remaining > 0) {
            result += " " + remaining + " min";
        }

        return result + " before departure";

    }


    /* =====================================================
       07. BASE TRAVEL RECOMMENDATIONS
       ===================================================== */

    function createBaseRecommendations() {

        return {

            preparation: [

                "Confirm the young passenger's identification " +
                "and applicable travel documentation.",

                "Review seating arrangements and confirm " +
                "the operating airline's family travel policies.",

                "Check baggage allowances and restrictions " +
                "before preparing the family's belongings."

            ],

            airport: [

                "Allow sufficient time for check-in, " +
                "security screening and boarding procedures.",

                "Keep travel documents and essential " +
                "belongings easily accessible.",

                "Confirm boarding information and any " +
                "previously arranged assistance."

            ],

            onboard: [

                "Follow cabin crew instructions and " +
                "applicable onboard safety requirements.",

                "Keep essential belongings accessible " +
                "without obstructing aisles or exits."

            ],

            packing: [

                "Required identification and travel documents.",

                "Comfortable clothing and spare layers.",

                "Age-appropriate hygiene supplies.",

                "Required medicines and relevant documentation, " +
                "subject to applicable transport restrictions."

            ]

        };

    }


    /* =====================================================
       08. AGE-SPECIFIC RECOMMENDATIONS
       ===================================================== */

    function addAgeRecommendations(recommendations, age) {

        switch (age) {

            case "infant":

                recommendations.preparation.push(

                    "Confirm infant travel eligibility, seating " +
                    "and approved restraint arrangements.",

                    "Prepare suitable feeding and changing supplies.",

                    "Consult an appropriate healthcare professional " +
                    "if travelling with a newborn or an infant " +
                    "with individual medical requirements."

                );

                recommendations.airport.push(

                    "Confirm handling arrangements for infant " +
                    "equipment at the check-in counter.",

                    "Allow additional time for feeding, " +
                    "changing and family preparation."

                );

                recommendations.onboard.push(

                    "Use only seating and restraint arrangements " +
                    "approved by the operating airline.",

                    "Follow crew instructions regarding infant " +
                    "feeding, bassinets and movement within the cabin."

                );

                recommendations.packing.push(

                    "Nappies, wipes and changing supplies.",

                    "Suitable infant feeding supplies, subject " +
                    "to airport security requirements.",

                    "Extra infant clothing and a suitable comfort item."

                );

                break;


            case "young-child":

                recommendations.preparation.push(

                    "Confirm suitable individual seating " +
                    "and any approved child restraint arrangements.",

                    "Prepare the child for airport procedures " +
                    "using simple, age-appropriate explanations."

                );

                recommendations.airport.push(

                    "Allow additional time for toilet breaks " +
                    "and unexpected family requirements."

                );

                recommendations.onboard.push(

                    "Prepare simple activities suitable " +
                    "for the child's age.",

                    "Keep the child appropriately supervised " +
                    "throughout the journey."

                );

                recommendations.packing.push(

                    "Small toys, picture books or colouring activities.",

                    "Spare clothing and suitable snacks " +
                    "subject to applicable restrictions."

                );

                break;


            case "child":

                recommendations.preparation.push(

                    "Discuss the journey and expected airport " +
                    "procedures with the child.",

                    "Consider suitable seating, meals " +
                    "and entertainment preferences."

                );

                recommendations.airport.push(

                    "Ensure the child understands the importance " +
                    "of remaining with their accompanying adult " +
                    "or authorised airline representative."

                );

                recommendations.onboard.push(

                    "Prepare age-appropriate reading, games " +
                    "or entertainment activities."

                );

                recommendations.packing.push(

                    "Books, games or suitable entertainment devices.",

                    "Headphones and a small personal comfort item."

                );

                break;


            case "teenager":

                recommendations.preparation.push(

                    "Review travel documentation and " +
                    "individual responsibilities together.",

                    "Discuss airport navigation, boarding " +
                    "procedures and emergency contact arrangements."

                );

                recommendations.airport.push(

                    "Ensure the young passenger understands " +
                    "their itinerary and boarding information."

                );

                recommendations.onboard.push(

                    "Encourage responsible use of electronic " +
                    "devices and compliance with crew instructions."

                );

                recommendations.packing.push(

                    "Charged electronic devices and suitable headphones.",

                    "Emergency contact information."

                );

                break;

        }

    }


    /* =====================================================
       09. JOURNEY-SPECIFIC RECOMMENDATIONS
       ===================================================== */

    function addJourneyRecommendations(
        recommendations,
        preferences
    ) {

        if (preferences.journey === "international") {

            recommendations.preparation.push(

                "Confirm passport validity, visa requirements " +
                "and applicable entry or transit documentation " +
                "for the young passenger.",

                "Review parental consent requirements with " +
                "the relevant destination authorities."

            );

            recommendations.airport.push(

                "Allow sufficient time for immigration " +
                "and international departure procedures."

            );

            recommendations.packing.push(

                "Required passports, visas and consent documents."

            );

        } else {

            recommendations.preparation.push(

                "Confirm accepted domestic identification " +
                "and any applicable regional immigration requirements."

            );

        }

        if (preferences.flight === "connecting") {

            recommendations.preparation.push(

                "Review the complete connecting itinerary " +
                "and confirm transfer requirements for every flight.",

                "Confirm whether baggage and infant equipment " +
                "must be collected during the connection."

            );

            recommendations.airport.push(

                "Check connecting flight information and " +
                "allow sufficient time for terminal transfers."

            );

            recommendations.packing.push(

                "Essential supplies for possible connection delays."

            );

        }

        if (preferences.duration === "medium") {

            recommendations.onboard.push(

                "Prepare suitable activities and refreshments " +
                "for the expected journey duration."

            );

        }

        if (preferences.duration === "long") {

            recommendations.preparation.push(

                "Consider the young passenger's usual " +
                "meal, rest and comfort requirements " +
                "when preparing for a longer journey."

            );

            recommendations.onboard.push(

                "Prepare a variety of suitable activities " +
                "and allow opportunities for rest.",

                "Follow crew instructions regarding safe " +
                "movement and onboard facilities."

            );

            recommendations.packing.push(

                "Additional clothing and comfort supplies " +
                "for the extended journey."

            );

        }

    }


    /* =====================================================
       10. ACCOMPANYING ARRANGEMENTS
       ===================================================== */

    function addCompanionRecommendations(
        recommendations,
        preferences
    ) {

        if (preferences.companion === "parent") {

            recommendations.preparation.push(

                "Confirm whether consent from another parent " +
                "or legal guardian is required for the itinerary."

            );

        }

        if (preferences.companion === "other-adult") {

            recommendations.preparation.push(

                "Confirm required parental consent, " +
                "guardianship documentation and " +
                "authorisation for the accompanying adult."

            );

            recommendations.packing.push(

                "Applicable consent letters and " +
                "guardian contact information."

            );

        }

        if (preferences.companion === "alone") {

            recommendations.preparation.push(

                "Obtain confirmation of independent travel " +
                "eligibility before making a reservation.",

                "Confirm the authorised departure and " +
                "arrival guardians, where required.",

                "Discuss supervision and emergency contact " +
                "arrangements with the operating airline."

            );

            recommendations.airport.push(

                "Follow the confirmed airline handover " +
                "and identification procedures."

            );

            recommendations.onboard.push(

                "Follow the confirmed supervision arrangements " +
                "and seek assistance from authorised crew members."

            );

            recommendations.packing.push(

                "Required supervision forms and " +
                "authorised guardian contact information."

            );

        }

    }


    /* =====================================================
       11. ADDITIONAL EQUIPMENT AND SERVICES
       ===================================================== */

    function addOptionRecommendations(
        recommendations,
        options
    ) {

        options.forEach(function (option) {

            switch (option) {

                case "stroller":

                    recommendations.preparation.push(

                        "Confirm stroller dimensions, " +
                        "transport acceptance and handling procedures."

                    );

                    recommendations.airport.push(

                        "Confirm whether the stroller must be " +
                        "checked in or handed over at the departure gate."

                    );

                    recommendations.packing.push(

                        "Stroller identification label " +
                        "and confirmed equipment arrangements."

                    );

                    break;


                case "bassinet":

                    recommendations.preparation.push(

                        "Confirm bassinet availability, " +
                        "aircraft compatibility and infant " +
                        "size or weight requirements."

                    );

                    recommendations.airport.push(

                        "Reconfirm any approved bassinet " +
                        "and associated seating arrangements."

                    );

                    recommendations.onboard.push(

                        "Use the bassinet only in accordance " +
                        "with cabin crew safety instructions."

                    );

                    break;


                case "restraint":

                    recommendations.preparation.push(

                        "Confirm that the child restraint " +
                        "system meets applicable aviation " +
                        "requirements and aircraft seat restrictions."

                    );

                    recommendations.packing.push(

                        "Approved child restraint equipment " +
                        "and applicable supporting documentation."

                    );

                    break;


                case "meal":

                    recommendations.preparation.push(

                        "Confirm suitable meal preferences " +
                        "and dietary requirements in advance."

                    );

                    recommendations.onboard.push(

                        "Reconfirm meal requirements with " +
                        "the cabin crew where appropriate."

                    );

                    recommendations.packing.push(

                        "Suitable backup food or feeding supplies, " +
                        "subject to applicable restrictions."

                    );

                    break;


                case "assistance":

                    recommendations.preparation.push(

                        "Discuss individual accessibility " +
                        "or assistance requirements with " +
                        "the operating airline before travel."

                    );

                    recommendations.airport.push(

                        "Confirm previously arranged assistance " +
                        "and the applicable meeting location."

                    );

                    recommendations.packing.push(

                        "Required assistance equipment and " +
                        "relevant supporting documentation."

                    );

                    break;

            }

        });

    }


    /* =====================================================
       12. RESTRICTED TRAVEL RECOMMENDATIONS
       ===================================================== */

    function createRestrictedRecommendations() {

        return {

            preparation: [

                "Change the proposed travel arrangement " +
                "to include a suitable accompanying adult.",

                "Confirm actual age eligibility and " +
                "airline requirements before making reservations.",

                "Review documentation, seating and " +
                "individual travel requirements."

            ],

            airport: [

                "Do not proceed with an independent travel " +
                "arrangement under this proposed policy.",

                "Confirm revised arrangements before " +
                "travelling to the airport."

            ],

            onboard: [

                "Arrange suitable adult supervision " +
                "and approved seating before travel."

            ],

            packing: [

                "Required identification and travel documents.",

                "Age-appropriate clothing and hygiene supplies.",

                "Confirmed seating, equipment and " +
                "accompanying arrangements."

            ]

        };

    }


    /* =====================================================
       13. GENERATE FAMILY TRAVEL GUIDE
       ===================================================== */

    function generateTravelGuide(preferences) {

        const validation = validatePreferences(preferences);

        if (!validation.valid) {
            return validation;
        }

        const options = normaliseOptions(preferences);

        const policy = evaluateTravelPolicy(preferences);

        let recommendations;

        if (policy.status === "restricted") {

            recommendations = createRestrictedRecommendations();

        } else {

            recommendations = createBaseRecommendations();

            addAgeRecommendations(
                recommendations,
                preferences.age
            );

            addJourneyRecommendations(
                recommendations,
                preferences
            );

            addCompanionRecommendations(
                recommendations,
                preferences
            );

            addOptionRecommendations(
                recommendations,
                options
            );

        }

        const arrivalMinutes = policy.status === "restricted"
            ? null
            : calculateArrivalRecommendation(preferences);

        Object.keys(recommendations).forEach(function (key) {

            recommendations[key] = uniqueItems(
                recommendations[key]
            );

        });

        const ageGroup = AGE_GROUPS[preferences.age];

        const summary =

            policy.status === "restricted"

                ? "Your selected travel arrangement requires " +
                  "revision under our proposed young passenger policy."

                : "Preparation guidance for a young passenger " +
                  "aged " + ageGroup.label.toLowerCase() +
                  ", travelling on a " +
                  JOURNEY_TYPES[preferences.journey].toLowerCase() +
                  " with a " +
                  FLIGHT_TYPES[preferences.flight].toLowerCase() +
                  " arrangement. Estimated journey duration: " +
                  DURATION_TYPES[preferences.duration].toLowerCase() +
                  ".";

        return {

            valid: true,

            title: ageGroup.title,

            summary: summary,

            age: ageGroup.label,

            journey:
                JOURNEY_TYPES[preferences.journey] +
                " · " +
                FLIGHT_TYPES[preferences.flight],

            companion: COMPANION_TYPES[preferences.companion],

            arrivalMinutes: arrivalMinutes,

            arrival: arrivalMinutes === null

                ? "Revise travel arrangements"

                : formatArrivalTime(arrivalMinutes),

            policy: policy,

            recommendations: recommendations,

            options: options,

            simulation: true,

            confirmsEligibility: false,

            createsBooking: false

        };

    }


    /* =====================================================
       14. READ PLANNER FORM
       ===================================================== */

    function readPlannerForm(form) {

        const data = new FormData(form);

        return {

            age: String(data.get("age") || ""),

            journey: String(data.get("journey") || ""),

            flight: String(data.get("flight") || ""),

            duration: String(data.get("duration") || ""),

            companion: String(data.get("companion") || ""),

            options: data.getAll("family-needs")

        };

    }


    /* =====================================================
       15. RENDER RECOMMENDATION LIST
       ===================================================== */

    function renderList(id, items) {

        const list = getElement(id);

        if (!list) {
            return;
        }

        list.replaceChildren();

        const fragment = document.createDocumentFragment();

        items.forEach(function (item) {

            const li = document.createElement("li");

            li.textContent = item;

            fragment.appendChild(li);

        });

        list.appendChild(fragment);

    }


    /* =====================================================
       16. DISPLAY PLANNER RESULTS
       ===================================================== */

    function renderTravelGuide(guide) {

        const placeholder = getElement(
            "family-result-placeholder"
        );

        const content = getElement(
            "family-result-content"
        );

        const notice = getElement(
            "family-result-notice"
        );

        if (!placeholder || !content || !notice) {
            return;
        }

        setText("family-result-title", guide.title);

        setText("family-result-summary", guide.summary);

        setText("family-result-age", guide.age);

        setText("family-result-journey", guide.journey);

        setText("family-result-arrival", guide.arrival);

        setText("family-result-companion", guide.companion);

        setText(
            "family-result-notice-title",
            guide.policy.title
        );

        setText(
            "family-result-notice-text",
            guide.policy.description
        );

        notice.classList.remove(
            "is-warning",
            "is-restricted"
        );

        if (guide.policy.status === "warning") {

            notice.classList.add("is-warning");

        }

        if (guide.policy.status === "restricted") {

            notice.classList.add("is-restricted");

        }

        renderList(
            "family-result-preparation",
            guide.recommendations.preparation
        );

        const airportRecommendations = [
            ...guide.recommendations.airport
        ];

        if (guide.arrivalMinutes !== null) {

            airportRecommendations.unshift(

                "Suggested airport arrival: " +
                guide.arrival +
                ". This is an educational planning estimate; " +
                "follow the operating airline's actual " +
                "airport arrival and check-in requirements."

            );

        }

        renderList(
            "family-result-airport",
            airportRecommendations
        );

        renderList(
            "family-result-onboard",
            guide.recommendations.onboard
        );

        renderList(
            "family-result-packing",
            guide.recommendations.packing
        );

        placeholder.hidden = true;

        content.hidden = false;

        if (window.innerWidth <= 900) {

            scrollToElement(
                getElement("family-planner-result")
            );

        }

    }


    /* =====================================================
       17. RESET PLANNER RESULTS
       ===================================================== */

    function clearTravelGuide() {

        const placeholder = getElement(
            "family-result-placeholder"
        );

        const content = getElement(
            "family-result-content"
        );

        if (placeholder) {
            placeholder.hidden = false;
        }

        if (content) {
            content.hidden = true;
        }

    }

    function showPlannerError(message) {

        const error = getElement("family-planner-error");

        if (!error) {
            return;
        }

        error.textContent = message;

        error.hidden = false;

    }

    function clearPlannerError() {

        const error = getElement("family-planner-error");

        if (!error) {
            return;
        }

        error.textContent = "";

        error.hidden = true;

    }


    /* =====================================================
       18. AGE-DEPENDENT EQUIPMENT OPTIONS
       ===================================================== */

    function updateEquipmentOptions() {

        const ageSelect = getElement("family-age");

        const companionSelect = getElement("family-companion");

        if (!ageSelect || !companionSelect) {
            return;
        }

        const age = ageSelect.value;

        const companion = companionSelect.value;

        const labels = document.querySelectorAll(
            "[data-family-option]"
        );

        labels.forEach(function (label) {

            const option = label.dataset.familyOption;

            const input = label.querySelector(
                'input[type="checkbox"]'
            );

            if (!input) {
                return;
            }

            let enabled = true;

            if (option === "bassinet") {

                enabled =
                    age === "infant" &&
                    companion !== "alone";

            }

            if (
                option === "stroller" ||
                option === "restraint"
            ) {

                enabled =

                    (
                        age === "infant" ||
                        age === "young-child"
                    ) && companion !== "alone";

            }

            input.disabled = !enabled;

            if (!enabled) {
                input.checked = false;
            }

            label.classList.toggle(
                "is-disabled",
                !enabled
            );

            label.classList.toggle(
                "is-selected",
                input.checked
            );

        });

    }


    /* =====================================================
       19. ACCOMPANYING ARRANGEMENT HINT
       ===================================================== */

    function updateCompanionHint() {

        const age = getElement("family-age");

        const companion = getElement("family-companion");

        const hint = getElement("family-companion-hint");

        if (!age || !companion || !hint) {
            return;
        }

        let message =
            "Select the arrangement applicable " +
            "to the young passenger.";

        let warning = false;

        if (companion.value === "alone") {

            warning = true;

            if (
                age.value === "infant" ||
                age.value === "young-child"
            ) {

                message =
                    "Under our proposed policy, children " +
                    "under five require an accompanying adult.";

            } else if (age.value === "child") {

                message =
                    "Our proposed policy requires " +
                    "unaccompanied minor service for " +
                    "children aged 5–11 travelling alone.";

            } else {

                message =
                    "Confirm independent travel eligibility " +
                    "and applicable consent requirements.";

            }

        } else if (companion.value === "other-adult") {

            warning = true;

            message =
                "Additional parental consent or " +
                "guardianship documentation may be required.";

        }

        hint.textContent = message;

        hint.classList.toggle(
            "is-warning",
            warning
        );

    }


    /* =====================================================
       20. AGE CATEGORY CARD SELECTION
       ===================================================== */

    function updateAgeCards(age) {

        const cards = document.querySelectorAll(
            ".children-age-card"
        );

        cards.forEach(function (card) {

            const button = card.querySelector(
                "[data-child-age]"
            );

            if (!button) {
                return;
            }

            const selected = button.dataset.childAge === age;

            card.classList.toggle(
                "is-selected",
                selected
            );

            button.setAttribute(
                "aria-pressed",
                String(selected)
            );

        });

    }

    function initialiseAgeButtons() {

        const buttons = document.querySelectorAll(
            "[data-child-age]"
        );

        buttons.forEach(function (button) {

            button.addEventListener("click", function () {

                const age = button.dataset.childAge;

                const select = getElement("family-age");

                if (!select || !hasKey(AGE_GROUPS, age)) {
                    return;
                }

                select.value = age;

                updateAgeCards(age);

                updateEquipmentOptions();

                updateCompanionHint();

                clearPlannerError();

                clearTravelGuide();

                scrollToElement(
                    getElement("family-travel-planner")
                );

                select.focus({
                    preventScroll: true
                });

            });

        });

    }


    /* =====================================================
       21. PLANNER FORM EVENTS
       ===================================================== */

    function initialisePlanner() {

        const form = getElement("family-planner-form");

        if (!form) {
            return;
        }

        const ageSelect = getElement("family-age");

        updateEquipmentOptions();

        updateCompanionHint();

        if (ageSelect) {
            updateAgeCards(ageSelect.value);
        }

        form.addEventListener("change", function () {

            updateEquipmentOptions();

            updateCompanionHint();

            if (ageSelect) {
                updateAgeCards(ageSelect.value);
            }

            clearPlannerError();

            clearTravelGuide();

        });

        form.addEventListener("submit", function (event) {

            event.preventDefault();

            clearPlannerError();

            const preferences = readPlannerForm(form);

            const guide = generateTravelGuide(preferences);

            if (!guide.valid) {

                clearTravelGuide();

                showPlannerError(guide.message);

                return;

            }

            renderTravelGuide(guide);

        });

        form.addEventListener("reset", function () {

            window.setTimeout(function () {

                clearPlannerError();

                clearTravelGuide();

                updateEquipmentOptions();

                updateCompanionHint();

                if (ageSelect) {
                    updateAgeCards(ageSelect.value);
                }

            }, 0);

        });

    }


    /* =====================================================
       22. PRINT FAMILY TRAVEL GUIDE
       ===================================================== */

    function initialisePrintGuide() {

        const button = getElement("family-print-guide");

        const content = getElement("family-result-content");

        if (!button || !content) {
            return;
        }

        button.addEventListener("click", function () {

            if (content.hidden) {
                return;
            }

            document.body.classList.add(
                "print-family-guide"
            );

            try {

                window.print();

            } finally {

                document.body.classList.remove(
                    "print-family-guide"
                );

            }

        });

        window.addEventListener("afterprint", function () {

            document.body.classList.remove(
                "print-family-guide"
            );

        });

    }


    /* =====================================================
       23. CHECKLIST STORAGE
       ===================================================== */

    function readChecklistStorage() {

        try {

            const stored = localStorage.getItem(
                STORAGE_KEY
            );

            if (!stored) {
                return {};
            }

            const parsed = JSON.parse(stored);

            if (
                !parsed ||
                typeof parsed !== "object" ||
                Array.isArray(parsed)
            ) {
                return {};
            }

            return parsed;

        } catch (error) {

            return {};

        }

    }

    function saveChecklistStorage(checkboxes) {

        const state = {};

        checkboxes.forEach(function (checkbox) {

            state[checkbox.dataset.familyChecklist] =
                checkbox.checked;

        });

        try {

            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(state)
            );

            return true;

        } catch (error) {

            return false;

        }

    }


    /* =====================================================
       24. CHECKLIST PROGRESS
       ===================================================== */

    function updateChecklistProgress(checkboxes) {

        const total = checkboxes.length;

        const completed = checkboxes.filter(
            function (checkbox) {
                return checkbox.checked;
            }
        ).length;

        const percentage = total > 0

            ? (completed / total) * 100

            : 0;

        const allComplete =
            total > 0 && completed === total;

        setText(

            "family-checklist-count",

            completed + " of " +
            total + " items completed"

        );

        const progress = getElement(
            "family-checklist-progress"
        );

        const fill = getElement(
            "family-checklist-progress-fill"
        );

        const completion = getElement(
            "family-checklist-complete"
        );

        if (progress) {

            progress.setAttribute(
                "aria-valuemax",
                String(total)
            );

            progress.setAttribute(
                "aria-valuenow",
                String(completed)
            );

            progress.setAttribute(

                "aria-valuetext",

                completed + " of " +
                total + " items completed"

            );

            progress.classList.toggle(
                "is-complete",
                allComplete
            );

        }

        if (fill) {

            fill.style.width = percentage + "%";

        }

        if (completion) {

            completion.hidden = !allComplete;

        }

        checkboxes.forEach(function (checkbox) {

            const label = checkbox.closest(
                ".children-checklist-item"
            );

            if (label) {

                label.classList.toggle(
                    "is-complete",
                    checkbox.checked
                );

            }

        });

    }


    /* =====================================================
       25. INITIALISE PACKING CHECKLIST
       ===================================================== */

    function initialiseChecklist() {

        const container = getElement("family-checklist");

        if (!container) {
            return;
        }

        const checkboxes = Array.from(

            container.querySelectorAll(
                "[data-family-checklist]"
            )

        );

        const stored = readChecklistStorage();

        const note = document.querySelector(
            ".children-checklist-note"
        );

        function persistChecklist() {

            const saved = saveChecklistStorage(checkboxes);

            if (note) {

                note.textContent = saved

                    ? "Your checklist progress is saved " +
                      "locally on this browser."

                    : "Browser storage is unavailable. " +
                      "Your checklist will remain available " +
                      "until you leave or reload this page.";

            }

        }

        checkboxes.forEach(function (checkbox) {

            const key = checkbox.dataset.familyChecklist;

            checkbox.checked = stored[key] === true;

            checkbox.addEventListener("change", function () {

                updateChecklistProgress(checkboxes);

                persistChecklist();

            });

        });

        const reset = getElement("family-checklist-reset");

        if (reset) {

            reset.addEventListener("click", function () {

                checkboxes.forEach(function (checkbox) {

                    checkbox.checked = false;

                });

                updateChecklistProgress(checkboxes);

                persistChecklist();

            });

        }

        updateChecklistProgress(checkboxes);

        window.addEventListener("storage", function (event) {

            if (event.key !== STORAGE_KEY &&
                event.key !== null) {
                return;
            }

            const updated = readChecklistStorage();

            checkboxes.forEach(function (checkbox) {

                checkbox.checked =

                    updated[
                        checkbox.dataset.familyChecklist
                    ] === true;

            });

            updateChecklistProgress(checkboxes);

        });

    }


    /* =====================================================
       26. FREQUENTLY ASKED QUESTIONS
       ===================================================== */

    function initialiseFAQ() {

        const questions = document.querySelectorAll(
            "#children-faq .experience-faq"
        );

        questions.forEach(function (question) {

            question.addEventListener("toggle", function () {

                if (!question.open) {
                    return;
                }

                questions.forEach(function (other) {

                    if (other !== question && other.open) {

                        other.open = false;

                    }

                });

            });

        });

    }


    /* =====================================================
       27. TRAVEL INFORMATION NAVIGATION
       ===================================================== */

    function initialiseTravelNavigation() {

        const navigation = document.querySelector(
            ".travel-navigation-inner"
        );

        const active = document.querySelector(
            ".travel-navigation-link.is-active"
        );

        if (!navigation || !active) {
            return;
        }

        function centreActiveLink() {

            const navigationRect =
                navigation.getBoundingClientRect();

            const activeRect =
                active.getBoundingClientRect();

            const target =

                navigation.scrollLeft +

                activeRect.left -

                navigationRect.left -

                (navigation.clientWidth / 2) +

                (activeRect.width / 2);

            const maximum = Math.max(

                0,

                navigation.scrollWidth -
                navigation.clientWidth

            );

            navigation.scrollLeft = Math.max(

                0,

                Math.min(target, maximum)

            );

        }

        centreActiveLink();

        window.addEventListener(
            "resize",
            centreActiveLink
        );

    }


    /* =====================================================
       28. PUBLIC PLANNER API
       ===================================================== */

    window.VeloraFamilyTravel = Object.freeze({

        generateTravelGuide: generateTravelGuide,

        evaluateTravelPolicy: function (preferences) {

            const validation =
                validatePreferences(preferences);

            if (!validation.valid) {
                return validation;
            }

            return evaluateTravelPolicy(preferences);

        },

        calculateArrivalRecommendation:
            function (preferences) {

                const validation =
                    validatePreferences(preferences);

                if (!validation.valid) {
                    return null;
                }

                const policy =
                    evaluateTravelPolicy(preferences);

                if (policy.status === "restricted") {
                    return null;
                }

                return calculateArrivalRecommendation(
                    preferences
                );

            },

        getAgeGroups: function () {

            return JSON.parse(
                JSON.stringify(AGE_GROUPS)
            );

        }

    });


    /* =====================================================
       29. PAGE INITIALISATION
       ===================================================== */

    function initialise() {

        if (
            document.body.dataset.travelInfo !== "children"
        ) {
            return;
        }

        initialisePlanner();

        initialiseAgeButtons();

        initialisePrintGuide();

        initialiseChecklist();

        initialiseFAQ();

        initialiseTravelNavigation();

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
   END OF TRAVELLING WITH CHILDREN
   ========================================================= */
