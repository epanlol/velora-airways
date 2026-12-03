
/* =========================================================
   VELORA AIRWAYS
   MEDICAL ASSISTANCE
   ========================================================= */

(function () {

    "use strict";


    /* =====================================================
       01. CONFIGURATION
       ===================================================== */

    const CONFIG = {

        categories: {
            general: "General medical preparation",
            clearance: "Medical clearance information",
            medication: "Medication and supplies",
            equipment: "Medical equipment",
            assistance: "Individual support arrangements"
        },

        journeys: {
            domestic: "Domestic flight",
            international: "International flight"
        },

        flights: {
            direct: "Direct flight",
            connecting: "Connecting flight"
        },

        durations: {
            short: "Less than 3 hours",
            medium: "3–6 hours",
            long: "More than 6 hours"
        },

        companions: {
            independent: "Travelling independently",
            companion: "Travelling with a companion",
            undecided: "Not yet confirmed"
        },

        needs: [
            "documentation",
            "storage",
            "battery",
            "onboard",
            "mobility",
            "dietary"
        ]

    };


    /* =====================================================
       02. APPLICATION STATE
       ===================================================== */

    const state = {
        currentGuide: null,
        initialised: false
    };

    const elements = {};


    /* =====================================================
       03. GENERAL UTILITIES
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


    function hasValue(object, value) {

        return Object.prototype.hasOwnProperty.call(
            object,
            value
        );

    }


    function uniqueItems(items) {

        return Array.from(new Set(items));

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
                ? "instant"
                : "smooth",
            block: "start"
        });

    }


    function renderList(id, items) {

        const list = getElement(id);

        if (!list) {
            return;
        }

        const fragment = document.createDocumentFragment();

        items.forEach(function (item) {

            const li = document.createElement("li");

            li.textContent = item;

            fragment.appendChild(li);

        });

        list.replaceChildren(fragment);

    }


    /* =====================================================
       04. CACHE PAGE ELEMENTS
       ===================================================== */

    function cacheElements() {

        elements.planner = getElement("medical-planner");

        elements.form = getElement("medical-planner-form");

        elements.category = getElement("medical-category");

        elements.journey = getElement("medical-journey");

        elements.flight = getElement("medical-flight");

        elements.duration = getElement("medical-duration");

        elements.companion = getElement("medical-companion");

        elements.acknowledgement = getElement(
            "medical-acknowledgement"
        );

        elements.error = getElement("medical-planner-error");

        elements.result = getElement("medical-planner-result");

        elements.placeholder = getElement(
            "medical-result-placeholder"
        );

        elements.resultContent = getElement(
            "medical-result-content"
        );

        elements.notice = getElement("medical-result-notice");

        elements.printButton = getElement(
            "medical-print-guide"
        );

        elements.categoryButtons = Array.from(
            document.querySelectorAll(
                "[data-medical-category]"
            )
        );

        elements.needInputs = Array.from(
            document.querySelectorAll(
                'input[name="medical-needs"]'
            )
        );

        elements.checklistInputs = Array.from(
            document.querySelectorAll(
                "[data-medical-checklist]"
            )
        );

        elements.checklistCount = getElement(
            "medical-checklist-count"
        );

        elements.checklistProgress = getElement(
            "medical-checklist-progress"
        );

        elements.checklistProgressFill = getElement(
            "medical-checklist-progress-fill"
        );

        elements.checklistComplete = getElement(
            "medical-checklist-complete"
        );

        elements.checklistReset = getElement(
            "medical-checklist-reset"
        );

        elements.faqItems = Array.from(
            document.querySelectorAll(
                "#medical-faq .experience-faq"
            )
        );

    }


    /* =====================================================
       05. READ PLANNER PREFERENCES
       ===================================================== */

    function readPreferences() {

        return {

            category: elements.category.value,

            journey: elements.journey.value,

            flight: elements.flight.value,

            duration: elements.duration.value,

            companion: elements.companion.value,

            needs: elements.needInputs
                .filter(function (input) {
                    return input.checked;
                })
                .map(function (input) {
                    return input.value;
                }),

            acknowledged: elements.acknowledgement.checked

        };

    }


    /* =====================================================
       06. VALIDATE PREFERENCES
       ===================================================== */

    function validatePreferences(preferences) {

        if (!preferences || typeof preferences !== "object") {

            return {
                valid: false,
                message: "Please complete the preparation planner."
            };

        }

        const fields = [

            {
                value: preferences.category,
                options: CONFIG.categories,
                message: "Please select a preparation category."
            },

            {
                value: preferences.journey,
                options: CONFIG.journeys,
                message: "Please select a journey type."
            },

            {
                value: preferences.flight,
                options: CONFIG.flights,
                message: "Please select a flight arrangement."
            },

            {
                value: preferences.duration,
                options: CONFIG.durations,
                message: "Please select an estimated journey duration."
            },

            {
                value: preferences.companion,
                options: CONFIG.companions,
                message: "Please select an accompanying arrangement."
            }

        ];

        for (const field of fields) {

            if (!hasValue(field.options, field.value)) {

                return {
                    valid: false,
                    message: field.message
                };

            }

        }

        if (!Array.isArray(preferences.needs)) {

            return {
                valid: false,
                message: "Please review your preparation topics."
            };

        }

        const invalidNeeds = preferences.needs.some(
            function (need) {
                return !CONFIG.needs.includes(need);
            }
        );

        if (invalidNeeds) {

            return {
                valid: false,
                message: "One or more preparation topics are invalid."
            };

        }

        if (preferences.acknowledged !== true) {

            return {
                valid: false,
                message:
                    "Please acknowledge that this planner provides " +
                    "educational preparation guidance only."
            };

        }

        return {
            valid: true,
            message: ""
        };

    }


    /* =====================================================
       07. ERROR MANAGEMENT
       ===================================================== */

    function showError(message) {

        if (!elements.error) {
            return;
        }

        elements.error.textContent = message;

        elements.error.hidden = false;

    }


    function clearError() {

        if (!elements.error) {
            return;
        }

        elements.error.textContent = "";

        elements.error.hidden = true;

    }


    /* =====================================================
       08. CREATE BASE PREPARATION GUIDE
       ===================================================== */

    function createBaseGuide(preferences) {

        return {

            title: "Your medical travel preparation guide",

            summary:
                "This educational guide brings together general " +
                "preparation considerations for your selected " +
                CONFIG.durations[preferences.duration].toLowerCase() +
                " journey. Review the applicable topics with your " +
                "healthcare professional and actual operating airline.",

            category: CONFIG.categories[preferences.category],

            journey: CONFIG.journeys[preferences.journey],

            flight: CONFIG.flights[preferences.flight],

            companion: CONFIG.companions[preferences.companion],

            notice: {

                warning: false,

                title: "Confirm your individual arrangements",

                text:
                    "Requirements vary according to the passenger, " +
                    "itinerary and operating airline. This guide does " +
                    "not establish medical fitness or travel eligibility."

            },

            preparation: [

                "Discuss your planned journey with a qualified healthcare professional where appropriate.",

                "Confirm the operating airline's medical travel and assistance requirements.",

                "Review travel insurance coverage and applicable exclusions."

            ],

            documents: [

                "Confirm which supporting documents are required for your journey.",

                "Keep applicable travel documentation accessible.",

                "Use only authorised airline channels for confidential medical information."

            ],

            airport: [

                "Follow the operating airline's recommended airport arrival time.",

                "Allow sufficient time for applicable security screening and assistance arrangements.",

                "Keep confirmed arrangements and relevant contact information accessible."

            ],

            onboard: [

                "Follow cabin crew safety instructions and your individual professional medical guidance.",

                "Use medical equipment only in accordance with confirmed airline arrangements.",

                "Notify cabin crew promptly if you become unwell during an actual flight."

            ],

            questions: [

                "Are there any additional requirements for my planned journey?",

                "Which arrangements require advance airline confirmation?",

                "Which authorised contact channel should I use?"

            ],

            simulation: true,

            medicalAssessment: false,

            validAsMedicalClearance: false

        };

    }


    /* =====================================================
       09. CATEGORY-BASED RECOMMENDATIONS
       ===================================================== */

    function applyCategoryRecommendations(
        guide,
        preferences
    ) {

        switch (preferences.category) {

            case "clearance":

                guide.title =
                    "Medical clearance preparation guide";

                guide.notice = {

                    warning: true,

                    title: "Advance medical review may be required",

                    text:
                        "Confirm whether the operating airline " +
                        "requires medical clearance or supporting " +
                        "documentation. This planner cannot " +
                        "determine whether clearance is necessary " +
                        "or issue medical approval."

                };

                guide.preparation.push(

                    "Confirm whether an airline-specific medical clearance process applies.",

                    "Discuss the complete itinerary with an appropriate healthcare professional.",

                    "Allow sufficient time for any required professional assessment and airline review."

                );

                guide.documents.push(

                    "Obtain the current medical documentation requirements directly from the operating airline.",

                    "Confirm submission deadlines and document validity requirements.",

                    "Prepare applicable airline confirmation before departure."

                );

                guide.airport.push(

                    "Keep any required airline approval accessible for airport verification."

                );

                guide.questions.push(

                    "Is an airline-specific medical clearance form required?",

                    "Who must complete the required documentation?",

                    "Does approval apply to all flight segments, including the return journey?"

                );

                break;


            case "medication":

                guide.title =
                    "Medication travel preparation guide";

                guide.preparation.push(

                    "Discuss medication transport and storage requirements with a pharmacist or healthcare professional.",

                    "Review how essential medication can remain accessible throughout the journey.",

                    "Confirm applicable medication transport restrictions before departure."

                );

                guide.documents.push(

                    "Prepare prescriptions or supporting letters where required.",

                    "Retain appropriate medication identification and labels.",

                    "Check whether permits or additional documentation are necessary."

                );

                guide.airport.push(

                    "Confirm airport security procedures for medication, liquids and medical supplies."

                );

                guide.onboard.push(

                    "Follow the medication instructions provided by your healthcare professional.",

                    "Do not assume cabin crew can administer routine medication or provide refrigeration."

                );

                guide.questions.push(

                    "What documentation is required for medication transport?",

                    "Are there specific restrictions on medical liquids or supplies?",

                    "Which medication storage arrangements can be accommodated?"

                );

                break;


            case "equipment":

                guide.title =
                    "Medical equipment preparation guide";

                guide.notice = {

                    warning: true,

                    title: "Equipment acceptance must be confirmed",

                    text:
                        "Medical equipment transport and onboard " +
                        "use may require advance approval. Confirm " +
                        "the exact equipment model, intended use " +
                        "and applicable safety requirements with " +
                        "the operating airline."

                };

                guide.preparation.push(

                    "Confirm whether your equipment can be transported or used onboard.",

                    "Discuss suitable equipment arrangements with the manufacturer and healthcare professional.",

                    "Obtain applicable airline approval before relying on equipment availability."

                );

                guide.documents.push(

                    "Prepare the equipment manufacturer, model, dimensions and weight.",

                    "Prepare battery specifications and relevant manufacturer instructions where applicable.",

                    "Keep any required equipment acceptance confirmation accessible."

                );

                guide.airport.push(

                    "Allow additional time for applicable equipment inspection and handling.",

                    "Confirm how approved equipment will be handled during boarding and arrival."

                );

                guide.onboard.push(

                    "Do not assume aircraft power outlets are suitable for medical equipment.",

                    "Follow confirmed equipment use and stowage requirements."

                );

                guide.questions.push(

                    "Is my exact equipment model accepted?",

                    "What battery and power requirements apply?",

                    "Is onboard use permitted or is transport only allowed?",

                    "What equipment handling arrangements are available?"

                );

                break;


            case "assistance":

                guide.title =
                    "Individual support preparation guide";

                guide.preparation.push(

                    "Identify the airport accessibility and personal support arrangements you wish to discuss.",

                    "Confirm which assistance services are available throughout the itinerary.",

                    "Discuss suitable accompanying arrangements if personal care or medical supervision is required."

                );

                guide.documents.push(

                    "Prepare applicable assistance confirmations and equipment handling information."

                );

                guide.airport.push(

                    "Confirm the location and reporting time for any arranged airport assistance.",

                    "Allow additional time for confirmed mobility or boarding assistance."

                );

                guide.onboard.push(

                    "Confirm the scope of onboard passenger assistance before departure.",

                    "Do not assume continuous nursing or personal medical care is available."

                );

                guide.questions.push(

                    "What airport and boarding assistance can be arranged?",

                    "What personal care services are outside the scope of cabin crew duties?",

                    "Are any accompanying arrangements required for my circumstances?"

                );

                break;


            default:

                guide.preparation.push(

                    "Review which medical preparation topics are relevant to your individual journey."

                );

                guide.questions.push(

                    "Should I arrange any additional medical or accessibility support before departure?"

                );

                break;

        }

    }


    /* =====================================================
       10. JOURNEY-BASED RECOMMENDATIONS
       ===================================================== */

    function applyJourneyRecommendations(
        guide,
        preferences
    ) {

        if (preferences.journey === "international") {

            guide.preparation.push(

                "Review medical and medication-related regulations in your destination and transit countries.",

                "Confirm suitable healthcare access and travel insurance arrangements at your destination."

            );

            guide.documents.push(

                "Check whether destination or transit authorities require medication permits or supporting documentation."

            );

            guide.airport.push(

                "Allow sufficient time for international check-in, security and applicable immigration procedures."

            );

            guide.questions.push(

                "Are additional requirements applicable to international or transit travel?"

            );

        } else {

            guide.airport.push(

                "Review domestic airport check-in and security requirements."

            );

        }

        if (preferences.flight === "connecting") {

            guide.preparation.push(

                "Confirm medical equipment and assistance arrangements with every operating airline.",

                "Review whether connection times are suitable for your confirmed individual arrangements."

            );

            guide.documents.push(

                "Check whether separate approvals are required for individual flight segments."

            );

            guide.airport.push(

                "Confirm transfer assistance, terminal changes and equipment handling during connections."

            );

            guide.onboard.push(

                "Review equipment, medication and assistance arrangements for each flight segment."

            );

            guide.questions.push(

                "Will confirmed assistance continue during the connection?",

                "Are equipment acceptance requirements different between operating airlines?"

            );

        } else {

            guide.airport.push(

                "Confirm applicable assistance at both the departure and arrival airports."

            );

        }

    }


    /* =====================================================
       11. DURATION-BASED RECOMMENDATIONS
       ===================================================== */

    function applyDurationRecommendations(
        guide,
        preferences
    ) {

        switch (preferences.duration) {

            case "short":

                guide.preparation.push(

                    "Consider the complete travel period, including airport waiting time, rather than flight duration alone."

                );

                break;


            case "medium":

                guide.preparation.push(

                    "Discuss medication, equipment and individual comfort arrangements for the complete journey."

                );

                guide.questions.push(

                    "Are there any additional arrangements to confirm for this journey duration?"

                );

                break;


            case "long":

                guide.preparation.push(

                    "Discuss extended travel considerations with an appropriate healthcare professional.",

                    "Prepare for the complete journey duration, including connections and possible delays."

                );

                guide.documents.push(

                    "Confirm applicable equipment power and supply arrangements for the planned journey."

                );

                guide.onboard.push(

                    "Follow your healthcare professional's individual guidance for extended travel."

                );

                guide.questions.push(

                    "What equipment, power or personal support arrangements should be confirmed for a longer journey?"

                );

                break;

        }

    }


    /* =====================================================
       12. COMPANION RECOMMENDATIONS
       ===================================================== */

    function applyCompanionRecommendations(
        guide,
        preferences
    ) {

        switch (preferences.companion) {

            case "independent":

                guide.preparation.push(

                    "Confirm whether your individual circumstances require any additional support arrangements."

                );

                guide.questions.push(

                    "Are there any individual assistance or accompanying requirements I should confirm?"

                );

                break;


            case "companion":

                guide.preparation.push(

                    "Discuss the responsibilities and practical arrangements of your accompanying person."

                );

                guide.airport.push(

                    "Confirm seating and boarding arrangements for both travellers."

                );

                guide.questions.push(

                    "Can suitable seating and boarding arrangements be confirmed for my companion?"

                );

                break;


            case "undecided":

                guide.preparation.push(

                    "Discuss whether an accompanying person would be appropriate for your individual circumstances."

                );

                guide.questions.push(

                    "Are accompanying arrangements required or recommended under the applicable airline policy?"

                );

                break;

        }

    }


    /* =====================================================
       13. ADDITIONAL PREPARATION TOPICS
       ===================================================== */

    function applyAdditionalRecommendations(
        guide,
        preferences
    ) {

        const needs = preferences.needs;


        /* Supporting documentation */

        if (needs.includes("documentation")) {

            guide.documents.push(

                "Confirm required medical letters, airline forms and supporting documentation.",

                "Check documentation deadlines, accepted languages and validity requirements."

            );

            guide.questions.push(

                "Which documents must be prepared and how should they be submitted securely?"

            );

        }


        /* Medication storage */

        if (needs.includes("storage")) {

            guide.preparation.push(

                "Discuss appropriate medication storage conditions with a pharmacist."

            );

            guide.documents.push(

                "Prepare information about any proposed medication cooling or storage equipment."

            );

            guide.onboard.push(

                "Do not rely on onboard refrigeration unless the operating airline has specifically confirmed an arrangement."

            );

            guide.questions.push(

                "Can the proposed medication storage equipment be accepted onboard?"

            );

        }


        /* Battery-powered equipment */

        if (needs.includes("battery")) {

            guide.notice = {

                warning: true,

                title: "Confirm battery and equipment requirements",

                text:
                    "Battery-powered medical equipment may be " +
                    "subject to specific aviation safety rules. " +
                    "Confirm equipment acceptance, battery " +
                    "specifications and transport arrangements " +
                    "with the operating airline before departure."

            };

            guide.documents.push(

                "Prepare battery type, capacity and manufacturer specifications.",

                "Confirm applicable restrictions on installed and spare batteries."

            );

            guide.airport.push(

                "Follow confirmed airline and airport security procedures for battery-powered equipment."

            );

            guide.questions.push(

                "Which battery transport and equipment acceptance requirements apply to my exact device?"

            );

        }


        /* Onboard equipment use */

        if (needs.includes("onboard")) {

            guide.notice.warning = true;

            guide.notice.title =
                "Confirm onboard equipment arrangements";

            guide.notice.text =
                "Equipment transport approval does not necessarily " +
                "permit onboard use. Confirm the intended use, " +
                "power arrangements and applicable aviation safety " +
                "requirements with the operating airline.";

            guide.preparation.push(

                "Confirm whether the proposed equipment can be used during the flight."

            );

            guide.onboard.push(

                "Follow the operating airline's confirmed equipment use and power requirements."

            );

            guide.questions.push(

                "During which stages of the flight may the approved equipment be used?"

            );

        }


        /* Airport accessibility */

        if (needs.includes("mobility")) {

            guide.preparation.push(

                "Review wheelchair, mobility and airport accessibility assistance options."

            );

            guide.airport.push(

                "Confirm assistance meeting points and applicable boarding arrangements."

            );

            guide.questions.push(

                "Can accessibility assistance be arranged at departure, transit and arrival airports?"

            );

        }


        /* Dietary arrangements */

        if (needs.includes("dietary")) {

            guide.preparation.push(

                "Confirm available meal options and applicable special meal request deadlines."

            );

            guide.onboard.push(

                "Do not assume that an airline meal is suitable for individual medical dietary requirements or guaranteed allergen-free."

            );

            guide.questions.push(

                "Which dietary arrangements are available, and what limitations should I consider?"

            );

        }

    }


    /* =====================================================
       14. GENERATE COMPLETE GUIDE
       ===================================================== */

    function generateGuide(preferences) {

        const validation = validatePreferences(preferences);

        if (!validation.valid) {

            return {
                valid: false,
                message: validation.message,
                guide: null
            };

        }

        const guide = createBaseGuide(preferences);

        applyCategoryRecommendations(
            guide,
            preferences
        );

        applyJourneyRecommendations(
            guide,
            preferences
        );

        applyDurationRecommendations(
            guide,
            preferences
        );

        applyCompanionRecommendations(
            guide,
            preferences
        );

        applyAdditionalRecommendations(
            guide,
            preferences
        );

        guide.preparation = uniqueItems(
            guide.preparation
        );

        guide.documents = uniqueItems(
            guide.documents
        );

        guide.airport = uniqueItems(
            guide.airport
        );

        guide.onboard = uniqueItems(
            guide.onboard
        );

        guide.questions = uniqueItems(
            guide.questions
        );

        return {
            valid: true,
            message: "",
            guide: guide
        };

    }


    /* =====================================================
       15. RENDER PREPARATION GUIDE
       ===================================================== */

    function renderGuide(guide) {

        if (!guide) {
            return;
        }

        setText(
            "medical-result-title",
            guide.title
        );

        setText(
            "medical-result-summary",
            guide.summary
        );

        setText(
            "medical-result-category",
            guide.category
        );

        setText(
            "medical-result-journey",
            guide.journey
        );

        setText(
            "medical-result-flight",
            guide.flight
        );

        setText(
            "medical-result-companion",
            guide.companion
        );

        setText(
            "medical-result-notice-title",
            guide.notice.title
        );

        setText(
            "medical-result-notice-text",
            guide.notice.text
        );

        if (elements.notice) {

            elements.notice.classList.toggle(
                "is-warning",
                guide.notice.warning
            );

        }

        renderList(
            "medical-result-preparation",
            guide.preparation
        );

        renderList(
            "medical-result-documents",
            guide.documents
        );

        renderList(
            "medical-result-airport",
            guide.airport
        );

        renderList(
            "medical-result-onboard",
            guide.onboard
        );

        renderList(
            "medical-result-questions",
            guide.questions
        );

        elements.placeholder.hidden = true;

        elements.resultContent.hidden = false;

        state.currentGuide = guide;

        const heading = getElement(
            "medical-result-title"
        );

        if (heading) {

            heading.setAttribute("tabindex", "-1");

            heading.focus({
                preventScroll: true
            });

        }

        scrollToElement(elements.result);

    }


    /* =====================================================
       16. CLEAR PREPARATION GUIDE
       ===================================================== */

    function clearGuide() {

        state.currentGuide = null;

        if (elements.placeholder) {

            elements.placeholder.hidden = false;

        }

        if (elements.resultContent) {

            elements.resultContent.hidden = true;

        }

        const textFields = [

            "medical-result-summary",
            "medical-result-category",
            "medical-result-journey",
            "medical-result-flight",
            "medical-result-companion",
            "medical-result-notice-text"

        ];

        textFields.forEach(function (id) {

            setText(id, "");

        });

        const lists = [

            "medical-result-preparation",
            "medical-result-documents",
            "medical-result-airport",
            "medical-result-onboard",
            "medical-result-questions"

        ];

        lists.forEach(function (id) {

            renderList(id, []);

        });

        if (elements.notice) {

            elements.notice.classList.remove(
                "is-warning"
            );

        }

        clearError();

    }


    /* =====================================================
       17. PLANNER SUBMISSION
       ===================================================== */

    function handlePlannerSubmit(event) {

        event.preventDefault();

        clearError();

        const preferences = readPreferences();

        const result = generateGuide(preferences);

        if (!result.valid) {

            clearGuide();

            showError(result.message);

            return;

        }

        renderGuide(result.guide);

    }


    /* =====================================================
       18. CATEGORY BUTTONS
       ===================================================== */

    function updateCategoryButtons() {

        if (!elements.category) {
            return;
        }

        const currentCategory = elements.category.value;

        elements.categoryButtons.forEach(
            function (button) {

                const selected =
                    button.dataset.medicalCategory ===
                    currentCategory;

                button.setAttribute(
                    "aria-pressed",
                    String(selected)
                );

                const card = button.closest(
                    ".medical-service-card"
                );

                if (card) {

                    card.classList.toggle(
                        "is-selected",
                        selected
                    );

                }

            }
        );

    }


    function selectCategory(category) {

        if (!hasValue(CONFIG.categories, category)) {
            return;
        }

        elements.category.value = category;

        updateCategoryButtons();

        clearGuide();

        scrollToElement(elements.planner);

        elements.category.focus({
            preventScroll: true
        });

    }


    function initialiseCategoryButtons() {

        elements.categoryButtons.forEach(
            function (button) {

                button.addEventListener(
                    "click",
                    function () {

                        selectCategory(
                            button.dataset.medicalCategory
                        );

                    }
                );

            }
        );

        updateCategoryButtons();

    }


    /* =====================================================
       19. CHECKBOX VISUAL STATES
       ===================================================== */

    function updateOptionStates() {

        elements.needInputs.forEach(
            function (input) {

                const label = input.closest(
                    ".medical-option"
                );

                if (label) {

                    label.classList.toggle(
                        "is-selected",
                        input.checked
                    );

                }

            }
        );

    }


    /* =====================================================
       20. PLANNER RESET AND CHANGE EVENTS
       ===================================================== */

    function handlePlannerChange() {

        clearGuide();

        updateCategoryButtons();

        updateOptionStates();

    }


    function handlePlannerReset() {

        window.requestAnimationFrame(function () {

            clearGuide();

            updateCategoryButtons();

            updateOptionStates();

        });

    }


    function initialisePlanner() {

        const requiredElements = [

            elements.form,
            elements.category,
            elements.journey,
            elements.flight,
            elements.duration,
            elements.companion,
            elements.acknowledgement,
            elements.placeholder,
            elements.resultContent

        ];

        if (requiredElements.some(function (element) {
            return !element;
        })) {

            console.warn(
                "Velora Medical: Planner elements are missing."
            );

            return;

        }

        elements.form.reset();

        elements.form.addEventListener(
            "submit",
            handlePlannerSubmit
        );

        elements.form.addEventListener(
            "change",
            handlePlannerChange
        );

        elements.form.addEventListener(
            "reset",
            handlePlannerReset
        );

        initialiseCategoryButtons();

        updateOptionStates();

        clearGuide();

    }


    /* =====================================================
       21. PRINT PREPARATION GUIDE
       ===================================================== */

    function printGuide() {

        if (!state.currentGuide) {
            return;
        }

        document.body.classList.add(
            "print-medical-guide"
        );

        try {

            window.print();

        } finally {

            document.body.classList.remove(
                "print-medical-guide"
            );

        }

    }


    function initialisePrint() {

        if (elements.printButton) {

            elements.printButton.addEventListener(
                "click",
                printGuide
            );

        }

        window.addEventListener(
            "afterprint",
            function () {

                document.body.classList.remove(
                    "print-medical-guide"
                );

            }
        );

    }


    /* =====================================================
       22. MEDICAL PREPARATION CHECKLIST
       ===================================================== */

    function updateChecklist() {

        const total = elements.checklistInputs.length;

        if (total === 0) {
            return;
        }

        const completed = elements.checklistInputs.filter(
            function (input) {
                return input.checked;
            }
        ).length;

        const percentage = Math.round(
            completed / total * 100
        );

        const allReviewed = completed === total;

        if (elements.checklistCount) {

            elements.checklistCount.textContent =
                completed + " of " + total +
                " items reviewed";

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
                completed + " of " + total +
                " preparation topics reviewed"
            );

            elements.checklistProgress.classList.toggle(
                "is-complete",
                allReviewed
            );

        }

        if (elements.checklistProgressFill) {

            elements.checklistProgressFill.style.width =
                percentage + "%";

        }

        elements.checklistInputs.forEach(
            function (input) {

                const label = input.closest(
                    ".medical-checklist-item"
                );

                if (label) {

                    label.classList.toggle(
                        "is-complete",
                        input.checked
                    );

                }

            }
        );

        if (elements.checklistComplete) {

            elements.checklistComplete.hidden =
                !allReviewed;

        }

        if (elements.checklistReset) {

            elements.checklistReset.disabled =
                completed === 0;

        }

    }


    function resetChecklist() {

        elements.checklistInputs.forEach(
            function (input) {

                input.checked = false;

            }
        );

        updateChecklist();

    }


    function initialiseChecklist() {

        elements.checklistInputs.forEach(
            function (input) {

                input.checked = false;

                input.addEventListener(
                    "change",
                    updateChecklist
                );

            }
        );

        if (elements.checklistReset) {

            elements.checklistReset.addEventListener(
                "click",
                resetChecklist
            );

        }

        updateChecklist();

    }


    /* =====================================================
       23. FAQ ACCORDION
       ===================================================== */

    function initialiseFAQ() {

        elements.faqItems.forEach(
            function (item) {

                item.addEventListener(
                    "toggle",
                    function () {

                        if (!item.open) {
                            return;
                        }

                        elements.faqItems.forEach(
                            function (otherItem) {

                                if (otherItem !== item) {

                                    otherItem.open = false;

                                }

                            }
                        );

                    }
                );

            }
        );

    }


    /* =====================================================
       24. TRAVEL NAVIGATION
       ===================================================== */

    function initialiseTravelNavigation() {

        const navigation = document.querySelector(
            ".travel-navigation-inner"
        );

        const activeLink = document.querySelector(
            ".travel-navigation-link.is-active"
        );

        if (!navigation || !activeLink) {
            return;
        }

        const navigationRect =
            navigation.getBoundingClientRect();

        const activeRect =
            activeLink.getBoundingClientRect();

        const targetPosition =
            navigation.scrollLeft +
            activeRect.left -
            navigationRect.left -
            (navigation.clientWidth - activeRect.width) / 2;

        navigation.scrollLeft = Math.max(
            0,
            targetPosition
        );

    }


    /* =====================================================
       25. PRIVACY AND PAGE RESTORATION
       ===================================================== */

    function initialisePrivacyProtection() {

        if (elements.form) {

            elements.form.setAttribute(
                "autocomplete",
                "off"
            );

        }

        elements.checklistInputs.forEach(
            function (input) {

                input.setAttribute(
                    "autocomplete",
                    "off"
                );

            }
        );

        /*
         * No localStorage, sessionStorage, cookies,
         * external requests or analytics are used
         * by this medical planner.
         *
         * Planner selections remain in memory
         * only while the page is active.
         */

        window.addEventListener(
            "pagehide",
            function () {

                state.currentGuide = null;

                if (elements.form) {

                    elements.form.reset();

                }

                clearGuide();

                resetChecklist();

            }
        );

        window.addEventListener(
            "pageshow",
            function (event) {

                if (event.persisted) {

                    if (elements.form) {

                        elements.form.reset();

                    }

                    clearGuide();

                    resetChecklist();

                    updateCategoryButtons();

                    updateOptionStates();

                }

            }
        );

    }


    /* =====================================================
       26. PUBLIC APPLICATION INTERFACE
       ===================================================== */

    window.VeloraMedical = Object.freeze({

        generateGuide: generateGuide,

        validatePreferences: validatePreferences,

        getConfiguration: function () {

            return JSON.parse(
                JSON.stringify(CONFIG)
            );

        },

        getCurrentGuide: function () {

            if (!state.currentGuide) {
                return null;
            }

            return JSON.parse(
                JSON.stringify(state.currentGuide)
            );

        }

    });


    /* =====================================================
       27. APPLICATION INITIALISATION
       ===================================================== */

    function initialise() {

        if (state.initialised) {
            return;
        }

        if (
            document.body.dataset.travelInfo !==
            "medical"
        ) {
            return;
        }

        cacheElements();

        initialisePlanner();

        initialisePrint();

        initialiseChecklist();

        initialiseFAQ();

        initialiseTravelNavigation();

        initialisePrivacyProtection();

        state.initialised = true;

    }


    /* =====================================================
       28. DOCUMENT READY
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
   END OF MEDICAL ASSISTANCE
   ========================================================= */
