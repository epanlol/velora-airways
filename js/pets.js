
/* =========================================================
   VELORA AIRWAYS
   TRAVELLING WITH PETS
   ========================================================= */

(function () {

    "use strict";


    /* =====================================================
       01. CONFIGURATION
       ===================================================== */

    const CONFIG = {

        animals: {
            cat: "Domestic cat",
            dog: "Domestic dog",
            "assistance-dog": "Recognised assistance dog",
            other: "Other animal"
        },

        transport: {
            unsure: "Not yet decided",
            accompanied: "Accompanied animal transport",
            cargo: "Specialised animal cargo",
            assistance: "Assistance dog arrangements"
        },

        journeys: {
            domestic: "Domestic travel",
            "east-malaysia": "Travel involving Sabah or Sarawak",
            international: "International travel"
        },

        flights: {
            direct: "Direct flight",
            connecting: "Connecting flight"
        },

        departures: {
            advance: "More than 14 days away",
            soon: "Within 7–14 days",
            urgent: "Less than 7 days away"
        },

        needs: [
            "carrier",
            "health",
            "permits",
            "quarantine",
            "special-care"
        ]

    };


    /* =====================================================
       02. APPLICATION STATE
       ===================================================== */

    const state = {
        guide: null,
        initialised: false
    };

    const elements = {};


    /* =====================================================
       03. DOM REFERENCES
       ===================================================== */

    function cacheElements() {

        elements.form =
            document.getElementById("pet-planner-form");

        elements.animal =
            document.getElementById("pet-animal");

        elements.transport =
            document.getElementById("pet-transport-type");

        elements.journey =
            document.getElementById("pet-journey");

        elements.flight =
            document.getElementById("pet-flight");

        elements.departure =
            document.getElementById("pet-departure");

        elements.acknowledgement =
            document.getElementById("pet-acknowledgement");

        elements.error =
            document.getElementById("pet-planner-error");

        elements.result =
            document.getElementById("pet-planner-result");

        elements.placeholder =
            document.getElementById("pet-result-placeholder");

        elements.resultContent =
            document.getElementById("pet-result-content");

        elements.resultTitle =
            document.getElementById("pet-result-title");

        elements.resultSummary =
            document.getElementById("pet-result-summary");

        elements.resultAnimal =
            document.getElementById("pet-result-animal");

        elements.resultTransport =
            document.getElementById("pet-result-transport");

        elements.resultJourney =
            document.getElementById("pet-result-journey");

        elements.resultFlight =
            document.getElementById("pet-result-flight");

        elements.resultNotice =
            document.getElementById("pet-result-notice");

        elements.resultNoticeTitle =
            document.getElementById("pet-result-notice-title");

        elements.resultNoticeText =
            document.getElementById("pet-result-notice-text");

        elements.resultPreparation =
            document.getElementById("pet-result-preparation");

        elements.resultDocuments =
            document.getElementById("pet-result-documents");

        elements.resultHandling =
            document.getElementById("pet-result-handling");

        elements.resultArrival =
            document.getElementById("pet-result-arrival");

        elements.resultQuestions =
            document.getElementById("pet-result-questions");

        elements.printButton =
            document.getElementById("pet-print-guide");

        elements.animalButtons =
            Array.from(
                document.querySelectorAll("[data-pet-animal]")
            );

        elements.transportButtons =
            Array.from(
                document.querySelectorAll("[data-pet-transport]")
            );

        elements.needs =
            Array.from(
                document.querySelectorAll(
                    '#pet-planner-form input[name="pet-needs"]'
                )
            );

        elements.checklist =
            Array.from(
                document.querySelectorAll("[data-pet-checklist]")
            );

        elements.checklistCount =
            document.getElementById("pet-checklist-count");

        elements.checklistReset =
            document.getElementById("pet-checklist-reset");

        elements.checklistProgress =
            document.getElementById("pet-checklist-progress");

        elements.checklistProgressFill =
            document.getElementById("pet-checklist-progress-fill");

        elements.checklistComplete =
            document.getElementById("pet-checklist-complete");

    }


    /* =====================================================
       04. GENERAL UTILITIES
       ===================================================== */

    function hasOwn(object, key) {

        return Object.prototype.hasOwnProperty.call(
            object,
            key
        );

    }


    function uniqueItems(items) {

        return Array.from(new Set(items));

    }


    function setText(element, value) {

        if (element) {
            element.textContent = value;
        }

    }


    function renderList(element, items) {

        if (!element) {
            return;
        }

        element.replaceChildren();

        uniqueItems(items).forEach(function (item) {

            const listItem = document.createElement("li");

            listItem.textContent = item;

            element.appendChild(listItem);

        });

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


    /* =====================================================
       05. READ PLANNER SELECTIONS
       ===================================================== */

    function readForm() {

        return {

            animal: elements.animal.value,

            transport: elements.transport.value,

            journey: elements.journey.value,

            flight: elements.flight.value,

            departure: elements.departure.value,

            needs: elements.needs
                .filter(function (input) {
                    return input.checked;
                })
                .map(function (input) {
                    return input.value;
                })

        };

    }


    /* =====================================================
       06. VALIDATE PLANNER SELECTIONS
       ===================================================== */

    function validateDetails(details) {

        if (!details || typeof details !== "object") {

            return {
                valid: false,
                message: "Please provide your travel arrangements."
            };

        }

        const fields = [

            {
                value: details.animal,
                options: CONFIG.animals,
                message: "Please select a valid animal type."
            },

            {
                value: details.transport,
                options: CONFIG.transport,
                message: "Please select a valid transportation arrangement."
            },

            {
                value: details.journey,
                options: CONFIG.journeys,
                message: "Please select a valid journey type."
            },

            {
                value: details.flight,
                options: CONFIG.flights,
                message: "Please select a valid flight arrangement."
            },

            {
                value: details.departure,
                options: CONFIG.departures,
                message: "Please select your planned departure period."
            }

        ];

        for (const field of fields) {

            if (!hasOwn(field.options, field.value)) {

                return {
                    valid: false,
                    message: field.message
                };

            }

        }

        if (
            !Array.isArray(details.needs) ||
            details.needs.some(function (need) {
                return !CONFIG.needs.includes(need);
            })
        ) {

            return {
                valid: false,
                message: "One or more preparation topics are invalid."
            };

        }

        return {
            valid: true,
            message: ""
        };

    }


    /* =====================================================
       07. TRANSPORTATION REVIEW
       ===================================================== */

    function evaluateTransport(details) {

        const animal = details.animal;
        const transport = details.transport;

        if (
            transport === "assistance" &&
            animal !== "assistance-dog"
        ) {

            return {

                level: "error",

                title: "Review your transportation selection",

                text:
                    "The selected assistance dog arrangement " +
                    "does not correspond to the animal type. " +
                    "Ordinary companion animals are not " +
                    "automatically eligible for assistance " +
                    "dog arrangements."

            };

        }

        if (
            animal === "other" &&
            transport === "accompanied"
        ) {

            return {

                level: "warning",

                title: "Specialised assessment recommended",

                text:
                    "The fictional accompanied animal transport " +
                    "option is intended for eligible domestic " +
                    "cats and dogs. Other species may require " +
                    "specialised live animal transportation."

            };

        }

        if (
            animal === "assistance-dog" &&
            transport !== "assistance" &&
            transport !== "unsure"
        ) {

            return {

                level: "warning",

                title: "Review accessibility arrangements",

                text:
                    "Recognised assistance dogs should be " +
                    "considered under applicable accessibility " +
                    "requirements. Discuss appropriate cabin " +
                    "or alternative arrangements with the " +
                    "actual operating airline."

            };

        }

        if (details.departure === "urgent") {

            return {

                level: "warning",

                title: "Time-sensitive preparation",

                text:
                    "Your planned departure is less than seven " +
                    "days away. Some animal health, permit and " +
                    "quarantine requirements may take weeks or " +
                    "months. Confirm all applicable deadlines " +
                    "before proceeding."

            };

        }

        if (transport === "unsure") {

            return {

                level: "warning",

                title: "Transportation arrangements undecided",

                text:
                    "Identify a suitable transportation method " +
                    "with an actual airline or authorised " +
                    "animal transportation provider before " +
                    "finalising your travel plans."

            };

        }

        if (
            details.journey === "international" ||
            details.journey === "east-malaysia" ||
            details.flight === "connecting"
        ) {

            return {

                level: "warning",

                title: "Additional requirements may apply",

                text:
                    "Your itinerary may involve additional " +
                    "animal movement, transit, inspection or " +
                    "handling requirements. Confirm the " +
                    "conditions for every part of the journey."

            };

        }

        return {

            level: "information",

            title: "Individual confirmation required",

            text:
                "Your selections provide a starting point " +
                "for preparation. They do not establish " +
                "animal eligibility, transportation " +
                "availability or regulatory approval."

        };

    }


    /* =====================================================
       08. GENERAL PREPARATION RECOMMENDATIONS
       ===================================================== */

    function buildPreparation(details) {

        const items = [

            "Confirm separate animal transportation " +
            "arrangements before relying on a passenger booking.",

            "Discuss the animal's suitability for travel " +
            "with a qualified veterinarian.",

            "Review the complete itinerary, including " +
            "departure, transit and arrival arrangements."

        ];

        if (details.departure === "advance") {

            items.push(

                "Begin preparation now and establish the " +
                "actual deadlines for vaccinations, testing, " +
                "permits and transportation confirmation."

            );

        }

        if (details.departure === "soon") {

            items.push(

                "Contact the transportation provider and " +
                "responsible authorities promptly to establish " +
                "whether all requirements can be completed " +
                "before the planned departure."

            );

        }

        if (details.departure === "urgent") {

            items.push(

                "Do not assume that a short preparation period " +
                "is sufficient. Alternative travel dates may " +
                "be necessary if requirements cannot be met."

            );

        }

        if (details.animal === "cat") {

            items.push(

                "Discuss carrier familiarisation, individual " +
                "health considerations and appropriate care " +
                "for your cat with a qualified professional."

            );

        }

        if (details.animal === "dog") {

            items.push(

                "Confirm breed-related transportation " +
                "restrictions, individual health considerations " +
                "and suitable handling arrangements."

            );

        }

        if (details.animal === "assistance-dog") {

            items.push(

                "Contact the operating airline's accessibility " +
                "team to discuss assistance dog recognition, " +
                "documentation and cabin arrangements."

            );

        }

        if (details.animal === "other") {

            items.push(

                "Identify a transportation provider experienced " +
                "with the particular species and confirm " +
                "species-specific regulatory requirements."

            );

        }

        if (details.flight === "connecting") {

            items.push(

                "Consider whether a direct itinerary is " +
                "available and suitable, and review the " +
                "additional handling involved in connections."

            );

        }

        if (details.needs.includes("carrier")) {

            items.push(

                "Obtain the applicable carrier specifications " +
                "before purchasing or preparing a travel carrier."

            );

        }

        if (details.needs.includes("health")) {

            items.push(

                "Arrange a veterinary consultation and confirm " +
                "the required health documents and their " +
                "permitted validity periods."

            );

        }

        if (details.needs.includes("special-care")) {

            items.push(

                "Discuss individual welfare considerations, " +
                "including age, breed, health and environmental " +
                "conditions, with the relevant professionals."

            );

        }

        return uniqueItems(items);

    }


    /* =====================================================
       09. DOCUMENTATION RECOMMENDATIONS
       ===================================================== */

    function buildDocuments(details) {

        const items = [

            "Confirm the required veterinary health certificate " +
            "and authorised issuing professional.",

            "Review applicable vaccination, testing and " +
            "animal identification requirements.",

            "Obtain separate transportation acceptance " +
            "and handling confirmation."

        ];

        if (details.journey === "domestic") {

            items.push(

                "Verify animal movement requirements with " +
                "the responsible Malaysian veterinary authorities."

            );

        }

        if (details.journey === "east-malaysia") {

            items.push(

                "Review the specific animal movement and " +
                "entry requirements applicable to Sabah " +
                "or Sarawak.",

                "Confirm whether state-specific permits, " +
                "health documents, inspections or quarantine " +
                "arrangements are required."

            );

        }

        if (details.journey === "international") {

            items.push(

                "Confirm the destination country's animal " +
                "import requirements and permitted entry points.",

                "Review applicable export permits, import " +
                "permits and official veterinary documentation.",

                "Check the requirements for the return journey " +
                "as well as the outbound journey."

            );

        }

        if (details.flight === "connecting") {

            items.push(

                "Verify whether each transit location requires " +
                "additional animal permits, inspections or " +
                "documentation."

            );

        }

        if (details.animal === "assistance-dog") {

            items.push(

                "Confirm the assistance dog documentation " +
                "required under applicable accessibility " +
                "and aviation regulations."

            );

        }

        if (details.animal === "other") {

            items.push(

                "Check whether species-specific licences, " +
                "wildlife regulations or conservation-related " +
                "permits apply."

            );

        }

        if (details.needs.includes("permits")) {

            items.push(

                "Prepare a document schedule covering issuing " +
                "authorities, application deadlines, validity " +
                "periods and required originals or copies."

            );

        }

        if (details.needs.includes("quarantine")) {

            items.push(

                "Confirm any quarantine facility reservations " +
                "and official inspection documentation."

            );

        }

        return uniqueItems(items);

    }


    /* =====================================================
       10. TRANSPORTATION AND HANDLING
       ===================================================== */

    function buildHandling(details) {

        const items = [

            "Confirm that the actual aircraft, route and " +
            "transportation provider can accommodate the animal.",

            "Obtain the confirmed reporting time, handover " +
            "location and handling instructions.",

            "Review temperature restrictions and other " +
            "environmental conditions that may affect acceptance."

        ];

        switch (details.transport) {

            case "accompanied":

                items.push(

                    "Confirm whether accompanied animal " +
                    "transportation is available for the " +
                    "selected species and itinerary.",

                    "Obtain the applicable carrier, weight, " +
                    "compartment and handling requirements."

                );

                break;


            case "cargo":

                items.push(

                    "Arrange an individual assessment with " +
                    "an authorised live animal cargo provider.",

                    "Confirm cargo acceptance, terminal " +
                    "procedures, handling arrangements and " +
                    "the applicable quotation."

                );

                break;


            case "assistance":

                items.push(

                    "Confirm whether the animal qualifies " +
                    "under applicable assistance dog requirements.",

                    "Discuss suitable cabin positioning, " +
                    "safety arrangements and individual " +
                    "accessibility needs with the operating airline."

                );

                break;


            default:

                items.push(

                    "Compare appropriate transportation methods " +
                    "with an actual airline or specialised " +
                    "animal transportation provider."

                );

        }

        if (details.flight === "connecting") {

            items.push(

                "Obtain animal transportation confirmation " +
                "for every flight segment.",

                "Confirm who is responsible for the animal " +
                "during connections and transfer handling.",

                "Review arrangements for delays, missed " +
                "connections and extended transit periods."

            );

        }

        if (details.needs.includes("carrier")) {

            items.push(

                "Confirm carrier construction, internal space, " +
                "ventilation, security, identification and " +
                "water access requirements."

            );

        }

        if (details.needs.includes("special-care")) {

            items.push(

                "Discuss appropriate care, feeding, hydration " +
                "and individual welfare arrangements with " +
                "the veterinarian and transportation provider."

            );

        }

        items.push(

            "Do not administer travel medication or sedatives " +
            "without appropriate veterinary guidance and " +
            "confirmation of transportation requirements."

        );

        return uniqueItems(items);

    }


    /* =====================================================
       11. ARRIVAL RECOMMENDATIONS
       ===================================================== */

    function buildArrival(details) {

        const items = [

            "Confirm the animal collection location and " +
            "the person authorised to receive the animal.",

            "Review arrival inspection and clearance procedures.",

            "Prepare suitable onward transportation after " +
            "the animal has been released."

        ];

        if (details.journey === "international") {

            items.push(

                "Confirm border clearance, veterinary " +
                "inspection and applicable quarantine procedures.",

                "Check whether an authorised agent or " +
                "advance appointment is required at arrival."

            );

        }

        if (details.journey === "east-malaysia") {

            items.push(

                "Confirm state-specific arrival inspection " +
                "and animal movement clearance procedures."

            );

        }

        if (details.transport === "cargo") {

            items.push(

                "Confirm cargo terminal collection hours, " +
                "release documentation and handling arrangements."

            );

        }

        if (details.animal === "assistance-dog") {

            items.push(

                "Review accessible arrival arrangements and " +
                "any applicable animal entry procedures."

            );

        }

        if (details.needs.includes("quarantine")) {

            items.push(

                "Verify whether quarantine is required and " +
                "confirm facility availability, reservation " +
                "procedures and release conditions."

            );

        }

        items.push(

            "Seek veterinary assistance if the animal " +
            "shows concerning symptoms following transportation."

        );

        return uniqueItems(items);

    }


    /* =====================================================
       12. QUESTIONS FOR TRANSPORTATION PROVIDERS
       ===================================================== */

    function buildQuestions(details) {

        const items = [

            "Is this animal accepted for the proposed " +
            "transportation method and complete itinerary?",

            "What documents and approvals are required?",

            "What are the applicable transportation charges " +
            "and separate handling costs?",

            "What reporting time and handover location apply?",

            "What happens if transportation is delayed, " +
            "cancelled or cannot proceed?"

        ];

        if (
            details.animal === "cat" ||
            details.animal === "dog"
        ) {

            items.push(

                "Are there breed, age, weight or " +
                "individual health-related restrictions?"

            );

        }

        if (details.animal === "assistance-dog") {

            items.push(

                "What accessibility arrangements and " +
                "assistance dog documentation apply?"

            );

        }

        if (details.animal === "other") {

            items.push(

                "What species-specific transportation and " +
                "handling requirements apply?"

            );

        }

        if (details.flight === "connecting") {

            items.push(

                "Who is responsible for the animal " +
                "during each connection?"

            );

        }

        if (details.needs.includes("carrier")) {

            items.push(

                "What carrier specifications must be met " +
                "for this animal and transportation method?"

            );

        }

        if (details.needs.includes("health")) {

            items.push(

                "Which veterinary documents are required " +
                "and how long are they valid?"

            );

        }

        if (details.needs.includes("permits")) {

            items.push(

                "Which authorities issue the required " +
                "animal movement permits?"

            );

        }

        if (details.needs.includes("quarantine")) {

            items.push(

                "Are quarantine arrangements or advance " +
                "inspection appointments required?"

            );

        }

        if (details.needs.includes("special-care")) {

            items.push(

                "What individual welfare arrangements " +
                "can be accommodated during transportation?"

            );

        }

        return uniqueItems(items);

    }


    /* =====================================================
       13. GENERATE COMPLETE PREPARATION GUIDE
       ===================================================== */

    function generateGuide(details) {

        const validation = validateDetails(details);

        if (!validation.valid) {

            return {

                valid: false,

                message: validation.message

            };

        }

        const animalLabel =
            CONFIG.animals[details.animal];

        const transportLabel =
            CONFIG.transport[details.transport];

        const journeyLabel =
            CONFIG.journeys[details.journey];

        const flightLabel =
            CONFIG.flights[details.flight];

        const departureLabel =
            CONFIG.departures[details.departure];

        let title = "Your pet travel preparation guide";

        switch (details.animal) {

            case "cat":
                title = "Your cat's travel preparation guide";
                break;

            case "dog":
                title = "Your dog's travel preparation guide";
                break;

            case "assistance-dog":
                title = "Your assistance dog travel guide";
                break;

            case "other":
                title = "Your animal transportation guide";
                break;

        }

        return {

            valid: true,

            simulation: true,

            acceptanceConfirmed: false,

            reservationCreated: false,

            title: title,

            summary:
                "This personalised guide is based on your " +
                "selected animal type, proposed transportation " +
                "and itinerary. Planned departure: " +
                departureLabel.toLowerCase() +
                ". Review each recommendation with the " +
                "appropriate transportation provider and authorities.",

            overview: {

                animal: animalLabel,

                transport: transportLabel,

                journey: journeyLabel,

                flight: flightLabel,

                departure: departureLabel

            },

            notice: evaluateTransport(details),

            preparation: buildPreparation(details),

            documents: buildDocuments(details),

            handling: buildHandling(details),

            arrival: buildArrival(details),

            questions: buildQuestions(details)

        };

    }


    /* =====================================================
       14. PLANNER ERROR MANAGEMENT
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
       15. RENDER PREPARATION GUIDE
       ===================================================== */

    function renderGuide(guide) {

        if (!guide || !guide.valid) {
            return;
        }

        setText(
            elements.resultTitle,
            guide.title
        );

        setText(
            elements.resultSummary,
            guide.summary
        );

        setText(
            elements.resultAnimal,
            guide.overview.animal
        );

        setText(
            elements.resultTransport,
            guide.overview.transport
        );

        setText(
            elements.resultJourney,
            guide.overview.journey
        );

        setText(
            elements.resultFlight,
            guide.overview.flight
        );

        setText(
            elements.resultNoticeTitle,
            guide.notice.title
        );

        setText(
            elements.resultNoticeText,
            guide.notice.text
        );

        elements.resultNotice.classList.remove(
            "is-warning",
            "is-error"
        );

        if (guide.notice.level === "warning") {

            elements.resultNotice.classList.add(
                "is-warning"
            );

        }

        if (guide.notice.level === "error") {

            elements.resultNotice.classList.add(
                "is-error"
            );

        }

        renderList(
            elements.resultPreparation,
            guide.preparation
        );

        renderList(
            elements.resultDocuments,
            guide.documents
        );

        renderList(
            elements.resultHandling,
            guide.handling
        );

        renderList(
            elements.resultArrival,
            guide.arrival
        );

        renderList(
            elements.resultQuestions,
            guide.questions
        );

        elements.placeholder.hidden = true;

        elements.resultContent.hidden = false;

        state.guide = guide;

        elements.resultTitle.focus({
            preventScroll: true
        });

        scrollToElement(elements.result);

    }


    /* =====================================================
       16. CLEAR PREPARATION GUIDE
       ===================================================== */

    function clearGuide() {

        state.guide = null;

        if (elements.placeholder) {
            elements.placeholder.hidden = false;
        }

        if (elements.resultContent) {
            elements.resultContent.hidden = true;
        }

        if (elements.resultNotice) {

            elements.resultNotice.classList.remove(
                "is-warning",
                "is-error"
            );

        }

        document.body.classList.remove(
            "print-pet-guide"
        );

    }


    /* =====================================================
       17. UPDATE SELECTION CARDS
       ===================================================== */

    function updateSelectionCards() {

        if (!elements.animal || !elements.transport) {
            return;
        }

        const selectedAnimal =
            elements.animal.value;

        const selectedTransport =
            elements.transport.value;

        elements.animalButtons.forEach(function (button) {

            const selected =
                button.dataset.petAnimal === selectedAnimal;

            button.setAttribute(
                "aria-pressed",
                String(selected)
            );

            const card = button.closest(
                ".pets-animal-card"
            );

            if (card) {

                card.classList.toggle(
                    "is-selected",
                    selected
                );

            }

        });

        elements.transportButtons.forEach(function (button) {

            const selected =
                button.dataset.petTransport ===
                selectedTransport;

            button.setAttribute(
                "aria-pressed",
                String(selected)
            );

            const card = button.closest(
                ".pets-transport-card"
            );

            if (card) {

                card.classList.toggle(
                    "is-selected",
                    selected
                );

            }

        });

    }


    /* =====================================================
       18. UPDATE PREPARATION TOPICS
       ===================================================== */

    function updatePreparationTopics() {

        elements.needs.forEach(function (input) {

            const label = input.closest(
                ".pets-option"
            );

            if (label) {

                label.classList.toggle(
                    "is-selected",
                    input.checked
                );

            }

        });

    }


    /* =====================================================
       19. OPEN PLANNER
       ===================================================== */

    function openPlanner(focusElement) {

        clearGuide();

        clearError();

        updateSelectionCards();

        updatePreparationTopics();

        const planner =
            document.getElementById("pet-planner");

        if (focusElement) {

            focusElement.focus({
                preventScroll: true
            });

        }

        scrollToElement(planner);

    }


    /* =====================================================
       20. ANIMAL SELECTION BUTTONS
       ===================================================== */

    function initialiseAnimalButtons() {

        elements.animalButtons.forEach(function (button) {

            button.addEventListener("click", function () {

                const animal = button.dataset.petAnimal;

                if (!hasOwn(CONFIG.animals, animal)) {
                    return;
                }

                elements.animal.value = animal;

                if (animal === "assistance-dog") {

                    elements.transport.value = "assistance";

                } else if (animal === "other") {

                    elements.transport.value = "cargo";

                } else {

                    elements.transport.value = "accompanied";

                }

                elements.acknowledgement.checked = false;

                openPlanner(elements.animal);

            });

        });

    }


    /* =====================================================
       21. TRANSPORTATION SELECTION BUTTONS
       ===================================================== */

    function initialiseTransportButtons() {

        elements.transportButtons.forEach(function (button) {

            button.addEventListener("click", function () {

                const transport =
                    button.dataset.petTransport;

                if (!hasOwn(CONFIG.transport, transport)) {
                    return;
                }

                elements.transport.value = transport;

                if (transport === "assistance") {

                    elements.animal.value = "assistance-dog";

                }

                if (
                    transport === "accompanied" &&
                    (
                        elements.animal.value === "other" ||
                        elements.animal.value === "assistance-dog"
                    )
                ) {

                    elements.animal.value = "cat";

                }

                elements.acknowledgement.checked = false;

                openPlanner(elements.transport);

            });

        });

    }


    /* =====================================================
       22. FORM CHANGE HANDLER
       ===================================================== */

    function handleFormChange(event) {

        clearError();

        clearGuide();

        if (event.target !== elements.acknowledgement) {

            elements.acknowledgement.checked = false;

        }

        if (event.target === elements.animal) {

            if (elements.animal.value === "assistance-dog") {

                elements.transport.value = "assistance";

            } else if (elements.animal.value === "other") {

                if (
                    elements.transport.value === "assistance" ||
                    elements.transport.value === "accompanied"
                ) {

                    elements.transport.value = "unsure";

                }

            } else if (
                elements.transport.value === "assistance"
            ) {

                elements.transport.value = "unsure";

            }

        }

        updateSelectionCards();

        updatePreparationTopics();

    }


    /* =====================================================
       23. FORM SUBMISSION
       ===================================================== */

    function handleSubmit(event) {

        event.preventDefault();

        clearError();

        clearGuide();

        if (!elements.form.checkValidity()) {

            elements.form.reportValidity();

            return;

        }

        if (!elements.acknowledgement.checked) {

            showError(

                "Please acknowledge that this planner " +
                "provides educational preparation information only."

            );

            elements.acknowledgement.focus();

            return;

        }

        const details = readForm();

        const guide = generateGuide(details);

        if (!guide.valid) {

            showError(guide.message);

            return;

        }

        renderGuide(guide);

    }


    /* =====================================================
       24. FORM RESET
       ===================================================== */

    function handleReset() {

        window.setTimeout(function () {

            clearError();

            clearGuide();

            updateSelectionCards();

            updatePreparationTopics();

        }, 0);

    }


    /* =====================================================
       25. PRINT PREPARATION GUIDE
       ===================================================== */

    function printGuide() {

        if (!state.guide || !state.guide.valid) {
            return;
        }

        document.body.classList.add(
            "print-pet-guide"
        );

        try {

            window.print();

        } finally {

            document.body.classList.remove(
                "print-pet-guide"
            );

        }

    }


    function initialisePrinting() {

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
                    "print-pet-guide"
                );

            }
        );

    }


    /* =====================================================
       26. CHECKLIST PROGRESS
       ===================================================== */

    function updateChecklist() {

        const total = elements.checklist.length;

        if (total === 0) {
            return;
        }

        const completed = elements.checklist.filter(
            function (input) {
                return input.checked;
            }
        ).length;

        const percentage =
            Math.round((completed / total) * 100);

        elements.checklist.forEach(function (input) {

            const label = input.closest(
                ".pets-checklist-item"
            );

            if (label) {

                label.classList.toggle(
                    "is-complete",
                    input.checked
                );

            }

        });

        setText(

            elements.checklistCount,

            completed + " of " + total + " items reviewed"

        );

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
                completed + " of " + total + " items reviewed"
            );

            elements.checklistProgress.classList.toggle(
                "is-complete",
                completed === total
            );

        }

        if (elements.checklistProgressFill) {

            elements.checklistProgressFill.style.width =
                percentage + "%";

        }

        if (elements.checklistReset) {

            elements.checklistReset.disabled =
                completed === 0;

        }

        if (elements.checklistComplete) {

            elements.checklistComplete.hidden =
                completed !== total;

        }

    }


    /* =====================================================
       27. RESET CHECKLIST
       ===================================================== */

    function resetChecklist() {

        elements.checklist.forEach(function (input) {

            input.checked = false;

        });

        updateChecklist();

        if (elements.checklist.length > 0) {

            elements.checklist[0].focus({
                preventScroll: true
            });

        }

    }


    /* =====================================================
       28. INITIALISE CHECKLIST
       ===================================================== */

    function initialiseChecklist() {

        elements.checklist.forEach(function (input) {

            input.checked = false;

            input.addEventListener(
                "change",
                updateChecklist
            );

        });

        if (elements.checklistReset) {

            elements.checklistReset.addEventListener(
                "click",
                resetChecklist
            );

        }

        updateChecklist();

    }


    /* =====================================================
       29. FAQ ACCORDION
       ===================================================== */

    function initialiseFAQ() {

        const questions = Array.from(

            document.querySelectorAll(
                "#pet-faq .experience-faq"
            )

        );

        questions.forEach(function (question) {

            question.addEventListener("toggle", function () {

                if (!question.open) {
                    return;
                }

                questions.forEach(function (otherQuestion) {

                    if (
                        otherQuestion !== question &&
                        otherQuestion.open
                    ) {

                        otherQuestion.open = false;

                    }

                });

            });

        });

    }


    /* =====================================================
       30. TRAVEL NAVIGATION POSITION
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

        if (
            navigation.scrollWidth <= navigation.clientWidth
        ) {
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

            (
                navigation.clientWidth -
                activeLink.offsetWidth
            ) / 2;

        navigation.scrollLeft = Math.max(
            0,
            targetPosition
        );

    }


    /* =====================================================
       31. INITIALISE PLANNER
       ===================================================== */

    function initialisePlanner() {

        if (
            !elements.form ||
            !elements.animal ||
            !elements.transport ||
            !elements.journey ||
            !elements.flight ||
            !elements.departure ||
            !elements.acknowledgement ||
            !elements.result ||
            !elements.placeholder ||
            !elements.resultContent ||
            !elements.resultTitle ||
            !elements.resultNotice
        ) {

            console.warn(

                "Velora Airways: Pet planner elements " +
                "could not be initialised."

            );

            return;

        }

        elements.form.addEventListener(
            "submit",
            handleSubmit
        );

        elements.form.addEventListener(
            "change",
            handleFormChange
        );

        elements.form.addEventListener(
            "reset",
            handleReset
        );

        initialiseAnimalButtons();

        initialiseTransportButtons();

        initialisePrinting();

        updateSelectionCards();

        updatePreparationTopics();

        clearError();

        clearGuide();

    }


    /* =====================================================
       32. PUBLIC PLANNER API
       ===================================================== */

    window.VeloraPets = Object.freeze({

        generateGuide: generateGuide,

        validateDetails: validateDetails,

        getConfiguration: function () {

            return JSON.parse(
                JSON.stringify(CONFIG)
            );

        }

    });


    /* =====================================================
       33. APPLICATION INITIALISATION
       ===================================================== */

    function initialise() {

        if (state.initialised) {
            return;
        }

        if (
            document.body.dataset.travelInfo !== "pets"
        ) {
            return;
        }

        state.initialised = true;

        cacheElements();

        initialisePlanner();

        initialiseChecklist();

        initialiseFAQ();

        initialiseTravelNavigation();

        window.addEventListener(
            "resize",
            initialiseTravelNavigation
        );

    }


    /* =====================================================
       34. DOCUMENT READY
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
   END OF TRAVELLING WITH PETS
   ========================================================= */
