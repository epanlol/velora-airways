
/* =========================================================
   VELORA AIRWAYS
   CUSTOMER FEEDBACK CONTROLLER
   ========================================================= */

(function () {

    "use strict";


    /* =====================================================
       01. CONFIGURATION
       ===================================================== */

    const FEEDBACK_TYPES = {

        compliment: "Compliment",
        suggestion: "Suggestion",
        concern: "Concern",
        review: "General review"

    };

    const RATING_LABELS = {

        1: "Very dissatisfied",
        2: "Dissatisfied",
        3: "Neutral",
        4: "Satisfied",
        5: "Very satisfied"

    };

    const CATEGORIES = {

        website: {

            name: "Website & Digital Experience",

            topics: [

                "Website navigation",
                "Visual design",
                "Mobile experience",
                "Website performance",
                "Information accuracy",
                "Interactive features",
                "Other website experience"

            ],

            journey: false,

            guidance: "Explore our Help Centre for information about the demonstration website and its features.",

            link: "help.html"

        },

        booking: {

            name: "Booking & Reservations",

            topics: [

                "Flight search",
                "Flight availability",
                "Fare selection",
                "Passenger details",
                "Seat selection",
                "Booking confirmation",
                "Manage booking",
                "Cancellation and refunds"

            ],

            journey: true,

            guidance: "Use Manage Booking to review an existing demonstration reservation or explore our fare conditions.",

            link: "manage-booking.html"

        },

        "check-in": {

            name: "Check-in & Airport Experience",

            topics: [

                "Online check-in",
                "Boarding pass",
                "Airport check-in",
                "Boarding experience",
                "Flight status",
                "Airport information"

            ],

            journey: true,

            guidance: "Our check-in information page explains the demonstration check-in process and recommended airport arrival times.",

            link: "check-in-info.html"

        },

        cabin: {

            name: "Cabin Comfort",

            topics: [

                "Seat comfort",
                "Cabin cleanliness",
                "Legroom",
                "Cabin environment",
                "Cabin facilities",
                "Overall cabin experience"

            ],

            journey: true,

            guidance: "Discover the seating, facilities and benefits available across our fictional cabin classes.",

            link: "economy.html"

        },

        service: {

            name: "Customer & Cabin Service",

            topics: [

                "Cabin crew hospitality",
                "Customer assistance",
                "Service professionalism",
                "Communication",
                "Service consistency",
                "Overall service experience"

            ],

            journey: true,

            guidance: "For questions about demonstration services, visit our dedicated Contact Us page.",

            link: "contact.html"

        },

        dining: {

            name: "Inflight Dining",

            topics: [

                "Meal quality",
                "Menu variety",
                "Beverage selection",
                "Special meals",
                "Meal presentation",
                "Dining experience"

            ],

            journey: true,

            guidance: "Explore our illustrative inflight menus and special meal options.",

            link: "dining.html"

        },

        entertainment: {

            name: "Entertainment & Connectivity",

            topics: [

                "Entertainment selection",
                "Entertainment interface",
                "Wi-Fi packages",
                "Connectivity experience",
                "Content variety",
                "Device compatibility"

            ],

            journey: true,

            guidance: "Explore the fictional entertainment catalogue and demonstration connectivity packages.",

            link: "entertainment.html"

        },

        baggage: {

            name: "Baggage Experience",

            topics: [

                "Cabin baggage allowance",
                "Checked baggage allowance",
                "Additional baggage",
                "Baggage calculator",
                "Baggage information",
                "Special baggage"

            ],

            journey: true,

            guidance: "Review our baggage allowances, restrictions and interactive baggage calculator.",

            link: "baggage.html"

        },

        membership: {

            name: "Velora Horizon",

            topics: [

                "Membership registration",
                "Membership sign-in",
                "Points calculator",
                "Membership tiers",
                "Rewards redemption",
                "Member dashboard",
                "Journey points claim"

            ],

            journey: false,

            guidance: "Explore Velora Horizon membership benefits, points and demonstration rewards.",

            link: "horizon.html"

        },

        accessibility: {

            name: "Accessibility & Assistance",

            topics: [

                "Website accessibility",
                "Wheelchair assistance",
                "Special assistance",
                "Medical travel information",
                "Accessible communication",
                "Assistance planning"

            ],

            journey: true,

            guidance: "Our accessibility page provides information and a demonstration assistance planner.",

            link: "accessibility.html"

        },

        lounge: {

            name: "Velora Lounge",

            topics: [

                "Lounge eligibility",
                "Lounge facilities",
                "Dining facilities",
                "Relaxation areas",
                "Business facilities",
                "Overall lounge experience"

            ],

            journey: true,

            guidance: "Explore our fictional lounge facilities and interactive eligibility checker.",

            link: "lounge.html"

        },

        general: {

            name: "General Experience",

            topics: [

                "Overall experience",
                "Brand presentation",
                "Corporate information",
                "Travel information",
                "Service improvement",
                "Other feedback"

            ],

            journey: false,

            guidance: "Visit our Help Centre to explore additional information and support resources.",

            link: "help.html"

        }

    };

    const CABINS = {

        economy: "Economy",
        "premium-economy": "Premium Economy",
        business: "Business",
        first: "First Class"

    };


    /* =====================================================
       02. APPLICATION STATE
       ===================================================== */

    const state = {

        initialised: false,
        submitted: false,
        validationAttempted: false,
        receipt: null

    };

    let form = null;


    /* =====================================================
       03. DOM UTILITIES
       ===================================================== */

    function byId(id) {

        return document.getElementById(id);

    }

    function setText(id, value) {

        const element = byId(id);

        if (element) {

            element.textContent = String(value);

        }

    }

    function setHidden(id, hidden) {

        const element = byId(id);

        if (element) {

            element.hidden = hidden;

        }

    }

    function getValue(id) {

        const element = byId(id);

        return element ? element.value.trim() : "";

    }

    function setValue(id, value) {

        const element = byId(id);

        if (element) {

            element.value = value;

        }

    }

    function getRadioValue(name) {

        const input = form.querySelector(
            'input[name="' + name + '"]:checked'
        );

        return input ? input.value : "";

    }

    function setRadioValue(name, value) {

        form.querySelectorAll(
            'input[name="' + name + '"]'
        ).forEach(function (input) {

            input.checked = input.value === String(value);

        });

    }

    function isChecked(id) {

        const input = byId(id);

        return Boolean(input && input.checked);

    }

    function setChecked(id, checked) {

        const input = byId(id);

        if (input) {

            input.checked = checked;

        }

    }

    function announce(message) {

        setText("feedback-announcement", message);

    }

    function scrollToForm() {

        const section = byId("feedback-section");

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
       04. GENERAL UTILITIES
       ===================================================== */

    function getToday() {

        const date = new Date();

        const year = date.getFullYear();

        const month = String(
            date.getMonth() + 1
        ).padStart(2, "0");

        const day = String(
            date.getDate()
        ).padStart(2, "0");

        return year + "-" + month + "-" + day;

    }

    function formatDateTime(value) {

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {

            return "Not available";

        }

        return new Intl.DateTimeFormat("en-MY", {

            dateStyle: "medium",
            timeStyle: "short"

        }).format(date);

    }

    function createReference() {

        const characters =
            "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

        const randomValues = new Uint32Array(10);

        if (window.crypto && window.crypto.getRandomValues) {

            window.crypto.getRandomValues(randomValues);

        } else {

            for (let i = 0; i < randomValues.length; i++) {

                randomValues[i] = Math.floor(
                    Math.random() * 4294967296
                );

            }

        }

        let reference = "VA-FBK-DEMO-";

        randomValues.forEach(function (value) {

            reference += characters[
                value % characters.length
            ];

        });

        return reference;

    }

    function getOptionalRating(id) {

        const value = getValue(id);

        if (value === "") {

            return null;

        }

        const rating = Number(value);

        return Number.isInteger(rating) &&
            rating >= 1 &&
            rating <= 5
            ? rating
            : null;

    }

    function getRecommendationScore() {

        const value = getRadioValue("recommendation");

        if (value === "") {

            return null;

        }

        const score = Number(value);

        return Number.isInteger(score) &&
            score >= 0 &&
            score <= 10
            ? score
            : null;

    }

    function getOverallRating() {

        const rating = Number(
            getRadioValue("overallRating")
        );

        return Number.isInteger(rating) &&
            rating >= 1 &&
            rating <= 5
            ? rating
            : null;

    }

    function getRatingDescription(rating) {

        if (!rating) {

            return "No rating selected";

        }

        return rating + " / 5 - " + RATING_LABELS[rating];

    }

    function getRecommendationDescription(score) {

        if (score === null) {

            return "No score selected";

        }

        if (score === 0) {

            return "0 / 10 - Not at all likely";

        }

        if (score <= 6) {

            return score + " / 10 - Low likelihood";

        }

        if (score <= 8) {

            return score + " / 10 - Moderate likelihood";

        }

        if (score === 10) {

            return "10 / 10 - Extremely likely";

        }

        return score + " / 10 - High likelihood";

    }


    /* =====================================================
       05. FEEDBACK TYPE SELECTION
       ===================================================== */

    function updateTypeCards() {

        const selectedType = getValue("feedback-type");

        document.querySelectorAll(
            "[data-feedback-select]"
        ).forEach(function (button) {

            const selected =
                button.dataset.feedbackSelect === selectedType;

            const card = button.closest(
                ".feedback-type-card"
            );

            button.setAttribute(
                "aria-pressed",
                String(selected)
            );

            if (card) {

                card.classList.toggle(
                    "is-selected",
                    selected
                );

            }

        });

    }

    function selectFeedbackType(type, moveToForm) {

        if (!Object.hasOwn(FEEDBACK_TYPES, type)) {

            return false;

        }

        setValue("feedback-type", type);

        updateTypeCards();

        updatePreview();

        clearFieldError("feedback-type");

        if (state.validationAttempted) {

            renderErrors(validateForm());

        }

        if (moveToForm) {

            scrollToForm();

            byId("feedback-type").focus({

                preventScroll: true

            });

        }

        announce(
            FEEDBACK_TYPES[type] + " selected."
        );

        return true;

    }


    /* =====================================================
       06. DYNAMIC CATEGORY TOPICS
       ===================================================== */

    function updateCategory(preserveTopic) {

        const categoryId = getValue("feedback-category");

        const category = CATEGORIES[categoryId];

        const topicSelect = byId("feedback-topic");

        const previousTopic = preserveTopic
            ? topicSelect.value
            : "";

        topicSelect.replaceChildren();

        const placeholder = document.createElement("option");

        placeholder.value = "";

        placeholder.textContent = category
            ? "Select a specific topic"
            : "Select a category first";

        topicSelect.appendChild(placeholder);

        if (!category) {

            topicSelect.disabled = true;

            setHidden("feedback-guidance", true);

            updateJourneyFields(false);

            updatePreview();

            return;

        }

        category.topics.forEach(function (topic) {

            const option = document.createElement("option");

            option.value = topic;

            option.textContent = topic;

            topicSelect.appendChild(option);

        });

        topicSelect.disabled = false;

        if (category.topics.includes(previousTopic)) {

            topicSelect.value = previousTopic;

        }

        setText(
            "feedback-guidance-title",
            category.name
        );

        setText(
            "feedback-guidance-text",
            category.guidance
        );

        const guidanceLink = byId(
            "feedback-guidance-link"
        );

        guidanceLink.href = category.link;

        setHidden("feedback-guidance", false);

        updateJourneyFields(category.journey);

        updatePreview();

    }


    /* =====================================================
       07. OPTIONAL JOURNEY INFORMATION
       ===================================================== */

    function updateJourneyFields(visible) {

        setHidden(
            "feedback-journey-fields",
            !visible
        );

        [

            "feedback-reference",
            "feedback-flight",
            "feedback-date",
            "feedback-cabin"

        ].forEach(function (id) {

            const input = byId(id);

            input.disabled = !visible;

            if (!visible) {

                input.value = "";

                clearFieldError(id);

            }

        });

    }

    function normaliseReference() {

        const input = byId("feedback-reference");

        input.value = input.value
            .toUpperCase()
            .replace(/[^A-Z0-9]/g, "")
            .slice(0, 6);

    }

    function normaliseFlightNumber() {

        const input = byId("feedback-flight");

        input.value = input.value
            .toUpperCase()
            .replace(/[^A-Z0-9]/g, "")
            .slice(0, 6);

    }


    /* =====================================================
       08. INTERACTIVE STAR RATING
       ===================================================== */

    function paintStars(rating, preview) {

        document.querySelectorAll(
            ".feedback-star-option"
        ).forEach(function (label) {

            const input = label.querySelector("input");

            const value = Number(input.value);

            label.classList.toggle(

                "is-filled",

                !preview && value <= rating

            );

            label.classList.toggle(

                "is-hovered",

                preview && value <= rating

            );

        });

    }

    function updateRating() {

        const rating = getOverallRating();

        paintStars(rating || 0, false);

        setText(

            "feedback-rating-description",

            getRatingDescription(rating)

        );

        if (rating) {

            clearFieldError("feedback-rating");

        }

        updatePreview();

    }

    function initialiseStarRating() {

        const ratingContainer = byId("feedback-rating");

        const options = ratingContainer.querySelectorAll(
            ".feedback-star-option"
        );

        options.forEach(function (label) {

            const input = label.querySelector("input");

            label.addEventListener(

                "pointerenter",

                function (event) {

                    if (event.pointerType === "touch") {

                        return;

                    }

                    paintStars(

                        Number(input.value),

                        true

                    );

                }

            );

            input.addEventListener(

                "change",

                updateRating

            );

        });

        ratingContainer.addEventListener(

            "pointerleave",

            function () {

                paintStars(

                    getOverallRating() || 0,

                    false

                );

            }

        );

    }


    /* =====================================================
       09. RECOMMENDATION SCORE
       ===================================================== */

    function updateRecommendation() {

        const score = getRecommendationScore();

        document.querySelectorAll(
            ".feedback-score-option"
        ).forEach(function (label) {

            const input = label.querySelector("input");

            label.classList.toggle(

                "is-selected",

                score !== null &&
                Number(input.value) === score

            );

        });

        setText(

            "feedback-score-description",

            getRecommendationDescription(score)

        );

        setHidden(

            "feedback-clear-score",

            score === null

        );

        updatePreview();

    }

    function clearRecommendation() {

        setRadioValue("recommendation", "");

        updateRecommendation();

        const firstScore = form.querySelector(

            'input[name="recommendation"][value="0"]'

        );

        if (firstScore) {

            firstScore.focus();

        }

        announce("Recommendation score cleared.");

    }


    /* =====================================================
       10. CHARACTER COUNTERS
       ===================================================== */

    function updateCounter(inputId, counterId, maximum) {

        const input = byId(inputId);

        const counter = byId(counterId);

        const length = input.value.length;

        counter.textContent = length + " / " + maximum;

        counter.classList.toggle(

            "is-warning",

            length >= maximum * 0.9 &&
            length < maximum

        );

        counter.classList.toggle(

            "is-limit",

            length >= maximum

        );

    }

    function updateCharacterCounters() {

        updateCounter(

            "feedback-message",

            "feedback-character-count",

            2000

        );

        updateCounter(

            "feedback-improvement",

            "feedback-improvement-count",

            500

        );

    }


    /* =====================================================
       11. CUSTOMER IDENTITY
       ===================================================== */

    function updateIdentity() {

        const identified =
            getRadioValue("identityMode") === "identified";

        setHidden(

            "feedback-identity-fields",

            !identified

        );

        [

            "feedback-name",
            "feedback-email"

        ].forEach(function (id) {

            const input = byId(id);

            input.disabled = !identified;

            input.required = identified;

            if (!identified) {

                input.value = "";

                clearFieldError(id);

            }

        });

        document.querySelectorAll(
            ".feedback-identity-option"
        ).forEach(function (label) {

            const input = label.querySelector("input");

            label.classList.toggle(

                "is-selected",

                input.checked

            );

        });

        updatePreview();

    }


    /* =====================================================
       12. FORM VALIDATION
       ===================================================== */

    function validateForm() {

        const errors = {};

        const type = getValue("feedback-type");

        const categoryId = getValue("feedback-category");

        const category = CATEGORIES[categoryId];

        const topic = getValue("feedback-topic");

        const subject = getValue("feedback-subject");

        const message = getValue("feedback-message");

        const improvement = getValue(
            "feedback-improvement"
        );

        const identified =
            getRadioValue("identityMode") === "identified";


        // Feedback type

        if (!Object.hasOwn(FEEDBACK_TYPES, type)) {

            errors["feedback-type"] =
                "Please select a feedback type.";

        }


        // Category

        if (!Object.hasOwn(CATEGORIES, categoryId)) {

            errors["feedback-category"] =
                "Please select an experience category.";

        }


        // Specific topic

        if (category && !category.topics.includes(topic)) {

            errors["feedback-topic"] =
                "Please select a specific topic.";

        }


        // Optional journey information

        if (category && category.journey) {

            const reference = getValue(
                "feedback-reference"
            );

            const flight = getValue(
                "feedback-flight"
            );

            const date = getValue(
                "feedback-date"
            );

            if (reference && !/^[A-Z0-9]{6}$/.test(reference)) {

                errors["feedback-reference"] =
                    "Enter a six-character demonstration booking reference.";

            }

            if (flight && !/^VL[0-9]{1,4}$/.test(flight)) {

                errors["feedback-flight"] =
                    "Enter a Velora flight number, such as VL101.";

            }

            if (

                byId("feedback-date").validity.badInput ||

                (date && date > getToday())

            ) {

                errors["feedback-date"] =
                    "Enter a valid experience date that is not in the future.";

            }

        }


        // Overall satisfaction

        if (getOverallRating() === null) {

            errors["feedback-rating"] =
                "Please select an overall satisfaction rating.";

        }


        // Subject

        if (subject.length < 5 || subject.length > 100) {

            errors["feedback-subject"] =
                "Enter a subject between 5 and 100 characters.";

        }


        // Feedback message

        if (message.length < 20 || message.length > 2000) {

            errors["feedback-message"] =
                "Enter feedback between 20 and 2000 characters.";

        }


        // Optional improvement

        if (improvement.length > 500) {

            errors["feedback-improvement"] =
                "Additional suggestions cannot exceed 500 characters.";

        }


        // Fictional identity

        if (identified) {

            const name = getValue("feedback-name");

            const email = getValue("feedback-email");

            if (

                name.length < 2 ||

                name.length > 100 ||

                !/^[\p{L}\p{M} .'-]+$/u.test(name)

            ) {

                errors["feedback-name"] =
                    "Enter a valid fictional name, such as Alex Demo.";

            }

            if (

                email.length > 120 ||

                !/^[A-Z0-9.!#$%&'*+/=?^_`{|}~-]+@example\.com$/i.test(email) ||

                byId("feedback-email").validity.typeMismatch

            ) {

                errors["feedback-email"] =
                    "Use a fictional email ending in @example.com.";

            }

        }


        // Required acknowledgements

        if (!isChecked("feedback-privacy")) {

            errors["feedback-privacy"] =
                "Please acknowledge the Privacy Policy and Terms of Use.";

        }

        if (!isChecked("feedback-simulation")) {

            errors["feedback-simulation"] =
                "Please confirm that you understand the demonstration conditions.";

        }

        return errors;

    }


    /* =====================================================
       13. INLINE VALIDATION ERRORS
       ===================================================== */

    function showFieldError(id, message) {

        const input = byId(id);

        const error = byId(id + "-error");

        if (input) {

            input.classList.add("is-invalid");

            input.setAttribute(

                "aria-invalid",

                "true"

            );

        }

        if (error) {

            error.textContent = message;

            error.hidden = false;

        }

    }

    function clearFieldError(id) {

        const input = byId(id);

        const error = byId(id + "-error");

        if (input) {

            input.classList.remove("is-invalid");

            input.removeAttribute("aria-invalid");

        }

        if (error) {

            error.textContent = "";

            error.hidden = true;

        }

    }

    function clearAllErrors() {

        form.querySelectorAll(
            '[aria-invalid="true"], .is-invalid'
        ).forEach(function (element) {

            element.classList.remove("is-invalid");

            element.removeAttribute("aria-invalid");

        });

        form.querySelectorAll(
            ".form-error"
        ).forEach(function (element) {

            element.textContent = "";

            element.hidden = true;

        });

        byId("feedback-error-list").replaceChildren();

        setHidden("feedback-error-summary", true);

    }

    function focusField(id) {

        const input = byId(id);

        if (!input) {

            return;

        }

        if (id === "feedback-rating") {

            const radio = input.querySelector(

                "input:checked, input[type='radio']"

            );

            if (radio) {

                radio.focus();

            }

        } else {

            input.focus();

        }

    }

    function renderErrors(errors, focusSummary) {

        clearAllErrors();

        const entries = Object.entries(errors);

        if (entries.length === 0) {

            return;

        }

        const list = byId("feedback-error-list");

        entries.forEach(function (entry) {

            const id = entry[0];

            const message = entry[1];

            showFieldError(id, message);

            const item = document.createElement("li");

            const link = document.createElement("a");

            link.href = "#" + id;

            link.textContent = message;

            link.addEventListener(

                "click",

                function (event) {

                    event.preventDefault();

                    focusField(id);

                }

            );

            item.appendChild(link);

            list.appendChild(item);

        });

        setHidden("feedback-error-summary", false);

        if (focusSummary) {

            byId("feedback-error-summary").focus();

        }

    }


    /* =====================================================
       14. FORM COMPLETION PROGRESS
       ===================================================== */

    function calculateCompletion() {

        const type = getValue("feedback-type");

        const categoryId = getValue("feedback-category");

        const category = CATEGORIES[categoryId];

        const topic = getValue("feedback-topic");

        const subject = getValue("feedback-subject");

        const message = getValue("feedback-message");

        const errors = validateForm();

        const checks = [

            Object.hasOwn(FEEDBACK_TYPES, type),

            Object.hasOwn(CATEGORIES, categoryId),

            Boolean(
                category &&
                category.topics.includes(topic)
            ),

            getOverallRating() !== null,

            subject.length >= 5 &&
            subject.length <= 100,

            message.length >= 20 &&
            message.length <= 2000,

            isChecked("feedback-privacy"),

            isChecked("feedback-simulation")

        ];

        if (getRadioValue("identityMode") === "identified") {

            checks.push(

                !errors["feedback-name"],

                !errors["feedback-email"]

            );

        }

        const completed = checks.filter(Boolean).length;

        let percentage = Math.round(

            completed / checks.length * 100

        );

        if (

            percentage === 100 &&

            Object.keys(errors).length > 0

        ) {

            percentage = 99;

        }

        return percentage;

    }

    function updateProgress() {

        const percentage = calculateCompletion();

        setText(

            "feedback-progress-text",

            percentage + "%"

        );

        const progress = byId("feedback-progress");

        const fill = byId("feedback-progress-fill");

        progress.setAttribute(

            "aria-valuenow",

            String(percentage)

        );

        progress.classList.toggle(

            "is-complete",

            percentage === 100

        );

        fill.style.width = percentage + "%";

    }


    /* =====================================================
       15. LIVE FEEDBACK SUMMARY
       ===================================================== */

    function updatePreview() {

        const rating = getOverallRating();

        const type = getValue("feedback-type");

        const category = CATEGORIES[
            getValue("feedback-category")
        ];

        const score = getRecommendationScore();

        const identity = getRadioValue("identityMode");

        setText(

            "feedback-preview-rating",

            rating === null ? "-" : rating

        );

        setText(

            "feedback-preview-description",

            rating
                ? RATING_LABELS[rating]
                : "No rating selected"

        );

        document.querySelectorAll(
            "[data-preview-star]"
        ).forEach(function (star) {

            star.classList.toggle(

                "is-filled",

                Number(star.dataset.previewStar) <=
                    (rating || 0)

            );

        });

        setText(

            "feedback-preview-type",

            FEEDBACK_TYPES[type] || "Not selected"

        );

        setText(

            "feedback-preview-category",

            category ? category.name : "Not selected"

        );

        setText(

            "feedback-preview-score",

            score === null
                ? "Not selected"
                : score + " / 10"

        );

        setText(

            "feedback-preview-identity",

            identity === "identified"
                ? "Fictional details"
                : "Anonymous"

        );

        updateProgress();

    }


    /* =====================================================
       16. SAMPLE FEEDBACK
       ===================================================== */

    function fillSampleFeedback() {

        resetForm(false);

        setValue(

            "feedback-type",

            "suggestion"

        );

        setValue(

            "feedback-category",

            "website"

        );

        updateCategory(false);

        setValue(

            "feedback-topic",

            "Interactive features"

        );

        setRadioValue("overallRating", 5);

        setValue("feedback-rating-usability", "5");

        setValue("feedback-rating-information", "5");

        setValue("feedback-rating-service", "4");

        setValue("feedback-rating-design", "5");

        setRadioValue("recommendation", 9);

        setValue(

            "feedback-subject",

            "Excellent website experience"

        );

        setValue(

            "feedback-message",

            "The Velora Airways demonstration website is easy to navigate and presents airline information clearly. The interactive flight search, booking process and membership features make the website feel realistic and engaging."

        );

        setValue(

            "feedback-improvement",

            "Consider introducing additional destination photographs and more travel inspiration articles in future versions of the demonstration website."

        );

        setRadioValue(

            "identityMode",

            "identified"

        );

        updateIdentity();

        setValue(

            "feedback-name",

            "Alex Demo"

        );

        setValue(

            "feedback-email",

            "alex@example.com"

        );


        // Acknowledgements must be completed manually.

        setChecked("feedback-privacy", false);

        setChecked("feedback-simulation", false);

        updateTypeCards();

        updateRating();

        updateRecommendation();

        updateCharacterCounters();

        updatePreview();

        clearAllErrors();

        announce(

            "Sample feedback filled. Review the information and complete the required acknowledgements before submitting."

        );

        scrollToForm();

    }


    /* =====================================================
       17. COLLECT FEEDBACK INFORMATION
       ===================================================== */

    function collectFeedback() {

        const categoryId = getValue("feedback-category");

        const category = CATEGORIES[categoryId];

        const type = getValue("feedback-type");

        const identityMode = getRadioValue("identityMode");

        const identified = identityMode === "identified";

        const rating = getOverallRating();

        const score = getRecommendationScore();

        const cabin = getValue("feedback-cabin");

        return {

            version: 1,

            reference: createReference(),

            airline: "Velora Airways",

            simulation: true,

            status: "demonstration-completed",

            submittedAt: new Date().toISOString(),

            feedbackType: type,

            feedbackTypeName: FEEDBACK_TYPES[type],

            category: categoryId,

            categoryName: category.name,

            topic: getValue("feedback-topic"),

            overallRating: rating,

            ratingDescription: RATING_LABELS[rating],

            detailedRatings: {

                usability: getOptionalRating(
                    "feedback-rating-usability"
                ),

                information: getOptionalRating(
                    "feedback-rating-information"
                ),

                service: getOptionalRating(
                    "feedback-rating-service"
                ),

                design: getOptionalRating(
                    "feedback-rating-design"
                )

            },

            recommendationScore: score,

            subject: getValue("feedback-subject"),

            message: getValue("feedback-message"),

            improvement: getValue("feedback-improvement"),

            journey: category.journey ? {

                bookingReference: getValue(
                    "feedback-reference"
                ) || null,

                flightNumber: getValue(
                    "feedback-flight"
                ) || null,

                experienceDate: getValue(
                    "feedback-date"
                ) || null,

                cabin: cabin || null,

                cabinName: CABINS[cabin] || null

            } : null,

            customer: {

                identityMode: identityMode,

                name: identified
                    ? getValue("feedback-name")
                    : "Anonymous",

                email: identified
                    ? getValue("feedback-email")
                    : null

            },

            acknowledgements: {

                privacyAcknowledged: true,

                simulationConfirmed: true

            },

            transmitted: false,

            persistentlyStored: false,

            published: false

        };

    }


    /* =====================================================
       18. SUCCESS CONFIRMATION
       ===================================================== */

    function renderReceipt(receipt) {

        setText(

            "feedback-success-reference",

            receipt.reference

        );

        setText(

            "feedback-success-name",

            receipt.customer.name

        );

        setText(

            "feedback-success-type",

            receipt.feedbackTypeName

        );

        setText(

            "feedback-success-category",

            receipt.categoryName

        );

        setText(

            "feedback-success-topic",

            receipt.topic

        );

        setText(

            "feedback-success-subject",

            receipt.subject

        );

        setText(

            "feedback-success-rating",

            receipt.overallRating + " / 5"

        );

        setText(

            "feedback-success-score",

            receipt.recommendationScore === null

                ? "Not provided"

                : receipt.recommendationScore + " / 10"

        );

        setText(

            "feedback-success-date",

            formatDateTime(receipt.submittedAt)

        );

        document.querySelectorAll(
            "[data-success-star]"
        ).forEach(function (star) {

            star.classList.toggle(

                "is-filled",

                Number(star.dataset.successStar) <=
                    receipt.overallRating

            );

        });

        setDialogStatus("", false);

    }

    function openSuccessDialog() {

        const dialog = byId("feedback-success-dialog");

        if (!dialog.open) {

            dialog.showModal();

        }

        dialog.scrollTop = 0;

    }

    function closeSuccessDialog() {

        const dialog = byId("feedback-success-dialog");

        if (dialog.open) {

            dialog.close();

        }

    }

    function setDialogStatus(message, isError) {

        const status = byId("feedback-dialog-status");

        status.textContent = message;

        status.classList.toggle(

            "is-error",

            Boolean(isError)

        );

    }


    /* =====================================================
       19. FORM SUBMISSION
       ===================================================== */

    function handleSubmit(event) {

        event.preventDefault();

        if (state.submitted && state.receipt) {

            openSuccessDialog();

            return;

        }

        state.validationAttempted = true;

        const errors = validateForm();

        if (Object.keys(errors).length > 0) {

            renderErrors(errors, true);

            updatePreview();

            announce(

                "Please correct the highlighted feedback form errors."

            );

            return;

        }

        clearAllErrors();

        const receipt = collectFeedback();

        state.receipt = receipt;

        state.submitted = true;

        renderReceipt(receipt);

        lockSubmittedForm();

        openSuccessDialog();

        announce(

            "Demonstration feedback completed. Your reference is " +

            receipt.reference

        );

    }


    /* =====================================================
       20. SUBMITTED FORM STATE
       ===================================================== */

    function lockSubmittedForm() {

        form.querySelectorAll(
            "fieldset"
        ).forEach(function (fieldset) {

            fieldset.disabled = true;

        });

        document.querySelectorAll(
            "[data-feedback-select]"
        ).forEach(function (button) {

            button.disabled = true;

        });

        byId("feedback-fill-demo").disabled = true;

        const submitButton = byId("feedback-submit");

        submitButton.textContent = "View feedback receipt";

        submitButton.disabled = false;

        byId("feedback-reset").textContent = "New feedback";

        state.validationAttempted = false;

    }

    function unlockForm() {

        form.querySelectorAll(
            "fieldset"
        ).forEach(function (fieldset) {

            fieldset.disabled = false;

        });

        document.querySelectorAll(
            "[data-feedback-select]"
        ).forEach(function (button) {

            button.disabled = false;

        });

        byId("feedback-fill-demo").disabled = false;

        byId("feedback-reset").disabled = false;

        const submitButton = byId("feedback-submit");

        submitButton.disabled = false;

        submitButton.textContent = "Submit feedback";

        const svg = document.createElementNS(

            "http://www.w3.org/2000/svg",

            "svg"

        );

        svg.setAttribute(

            "class",

            "icon icon-sm"

        );

        svg.setAttribute(

            "aria-hidden",

            "true"

        );

        const use = document.createElementNS(

            "http://www.w3.org/2000/svg",

            "use"

        );

        use.setAttribute(

            "href",

            "assets/icons/icons.svg#arrow-right"

        );

        svg.appendChild(use);

        submitButton.appendChild(svg);

        byId("feedback-reset").textContent = "Clear form";

    }


    /* =====================================================
       21. COPY FEEDBACK REFERENCE
       ===================================================== */

    async function copyReference() {

        if (!state.receipt) {

            return;

        }

        const reference = state.receipt.reference;

        try {

            if (

                navigator.clipboard &&

                window.isSecureContext

            ) {

                await navigator.clipboard.writeText(

                    reference

                );

            } else {

                const textarea = document.createElement(

                    "textarea"

                );

                textarea.value = reference;

                textarea.style.position = "fixed";

                textarea.style.opacity = "0";

                textarea.setAttribute("readonly", "");

                byId("feedback-success-dialog")
                    .appendChild(textarea);

                textarea.select();

                let copied = false;

                try {

                    copied = document.execCommand("copy");

                } finally {

                    textarea.remove();

                }

                if (!copied) {

                    throw new Error("Copy failed.");

                }

            }

            setDialogStatus(

                "Feedback reference copied.",

                false

            );

        } catch (error) {

            setDialogStatus(

                "Unable to copy automatically. Please select and copy the reference manually.",

                true

            );

        }

    }


    /* =====================================================
       22. GENERATE TEXT RECEIPT
       ===================================================== */

    function formatOptionalRating(rating) {

        return rating === null

            ? "Not applicable"

            : rating + " / 5";

    }

    function generateReceiptText(receipt) {

        const lines = [

            "==================================================",

            "                 VELORA AIRWAYS",

            "              Every Journey, Elevated.",

            "==================================================",

            "",

            "DEMONSTRATION CUSTOMER FEEDBACK RECEIPT",

            "",

            "Reference: " + receipt.reference,

            "Submission date: " +
                formatDateTime(receipt.submittedAt),

            "Status: Demonstration completed",

            "",

            "--------------------------------------------------",

            "CUSTOMER INFORMATION",

            "--------------------------------------------------",

            "",

            "Customer: " + receipt.customer.name,

            "Identity: " +

                (

                    receipt.customer.identityMode === "identified"

                        ? "Fictional details"

                        : "Anonymous"

                ),

            "",

            "--------------------------------------------------",

            "EXPERIENCE DETAILS",

            "--------------------------------------------------",

            "",

            "Feedback type: " + receipt.feedbackTypeName,

            "Category: " + receipt.categoryName,

            "Topic: " + receipt.topic,

            "",

            "--------------------------------------------------",

            "EXPERIENCE RATINGS",

            "--------------------------------------------------",

            "",

            "Overall satisfaction: " +

                receipt.overallRating + " / 5",

            "Description: " + receipt.ratingDescription,

            "",

            "Ease of use: " +

                formatOptionalRating(

                    receipt.detailedRatings.usability

                ),

            "Information clarity: " +

                formatOptionalRating(

                    receipt.detailedRatings.information

                ),

            "Service experience: " +

                formatOptionalRating(

                    receipt.detailedRatings.service

                ),

            "Website design: " +

                formatOptionalRating(

                    receipt.detailedRatings.design

                ),

            "Recommendation score: " +

                (

                    receipt.recommendationScore === null

                        ? "Not provided"

                        : receipt.recommendationScore + " / 10"

                ),

            "",

            "--------------------------------------------------",

            "WRITTEN FEEDBACK",

            "--------------------------------------------------",

            "",

            "Subject: " + receipt.subject,

            "",

            receipt.message,

            "",

            "Additional suggestions:",

            "",

            receipt.improvement || "Not provided",

            ""

        ];

        if (receipt.journey) {

            lines.push(

                "--------------------------------------------------",

                "OPTIONAL DEMONSTRATION JOURNEY DETAILS",

                "--------------------------------------------------",

                "",

                "Booking reference: " +

                    (receipt.journey.bookingReference ||
                        "Not provided"),

                "Flight number: " +

                    (receipt.journey.flightNumber ||
                        "Not provided"),

                "Experience date: " +

                    (receipt.journey.experienceDate ||
                        "Not provided"),

                "Cabin class: " +

                    (receipt.journey.cabinName ||
                        "Not provided"),

                ""

            );

        }

        lines.push(

            "--------------------------------------------------",

            "IMPORTANT DEMONSTRATION NOTICE",

            "--------------------------------------------------",

            "",

            "Velora Airways is a fictional airline created",

            "for an academic website development project.",

            "",

            "This feedback was processed locally within",

            "the demonstration webpage. It has not been",

            "transmitted to an actual airline, published",

            "or saved in a customer feedback database.",

            "",

            "This receipt does not represent an actual",

            "customer service case or complaint reference.",

            "",

            "Thank you for exploring Velora Airways.",

            "",

            "=================================================="

        );

        return lines.join("\r\n");

    }


    /* =====================================================
       23. DOWNLOAD FEEDBACK RECEIPT
       ===================================================== */

    function downloadReceipt() {

        if (!state.receipt) {

            return;

        }

        try {

            const text = generateReceiptText(

                state.receipt

            );

            const blob = new Blob(

                [text],

                {

                    type: "text/plain;charset=utf-8"

                }

            );

            const url = URL.createObjectURL(blob);

            const link = document.createElement("a");

            link.href = url;

            link.download =

                "Velora-Feedback-" +

                state.receipt.reference +

                ".txt";

            document.body.appendChild(link);

            link.click();

            link.remove();

            window.setTimeout(function () {

                URL.revokeObjectURL(url);

            }, 1000);

            setDialogStatus(

                "Feedback receipt download requested.",

                false

            );

        } catch (error) {

            setDialogStatus(

                "Unable to prepare the receipt. Please try again.",

                true

            );

        }

    }


    /* =====================================================
       24. RESET FORM
       ===================================================== */

    function resetForm(moveToForm) {

        closeSuccessDialog();

        const resetDialog = byId("feedback-reset-dialog");

        if (resetDialog.open) {

            resetDialog.close();

        }

        state.submitted = false;

        state.validationAttempted = false;

        state.receipt = null;

        unlockForm();

        form.reset();

        setRadioValue(

            "identityMode",

            "anonymous"

        );

        updateCategory(false);

        updateIdentity();

        updateTypeCards();

        updateRating();

        updateRecommendation();

        updateCharacterCounters();

        clearAllErrors();

        updatePreview();

        setDialogStatus("", false);


        // Remove previous receipt information from the dialog.

        [

            "feedback-success-reference",

            "feedback-success-name",

            "feedback-success-type",

            "feedback-success-category",

            "feedback-success-topic",

            "feedback-success-subject",

            "feedback-success-score",

            "feedback-success-date",

            "feedback-success-rating"

        ].forEach(function (id) {

            setText(id, "-");

        });

        document.querySelectorAll(
            "[data-success-star]"
        ).forEach(function (star) {

            star.classList.remove("is-filled");

        });

        if (moveToForm) {

            scrollToForm();

            byId("feedback-type").focus({

                preventScroll: true

            });

            announce("Feedback form cleared.");

        }

    }

    function requestReset() {

        const dialog = byId("feedback-reset-dialog");

        if (!dialog.open) {

            dialog.showModal();

        }

    }


    /* =====================================================
       25. FAQ ACCORDION
       ===================================================== */

    function initialiseFAQs() {

        const items = document.querySelectorAll(

            ".feedback-faq"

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
       26. URL PARAMETERS
       ===================================================== */

    function applyURLParameters() {

        const parameters = new URLSearchParams(

            window.location.search

        );

        const type = parameters.get("type");

        const category = parameters.get("category");

        const topic = parameters.get("topic");

        if (type && Object.hasOwn(FEEDBACK_TYPES, type)) {

            setValue("feedback-type", type);

        }

        if (category && Object.hasOwn(CATEGORIES, category)) {

            setValue("feedback-category", category);

            updateCategory(false);

            if (

                topic &&

                CATEGORIES[category].topics.includes(topic)

            ) {

                setValue("feedback-topic", topic);

            }

        }

        updateTypeCards();

        updatePreview();

    }


    /* =====================================================
       27. EVENT LISTENERS
       ===================================================== */

    function bindEvents() {

        document.querySelectorAll(
            "[data-feedback-select]"
        ).forEach(function (button) {

            button.addEventListener(

                "click",

                function () {

                    selectFeedbackType(

                        button.dataset.feedbackSelect,

                        true

                    );

                }

            );

        });

        byId("feedback-type").addEventListener(

            "change",

            updateTypeCards

        );

        byId("feedback-category").addEventListener(

            "change",

            function () {

                updateCategory(false);

            }

        );

        byId("feedback-reference").addEventListener(

            "input",

            normaliseReference

        );

        byId("feedback-flight").addEventListener(

            "input",

            normaliseFlightNumber

        );

        form.querySelectorAll(
            'input[name="recommendation"]'
        ).forEach(function (input) {

            input.addEventListener(

                "change",

                updateRecommendation

            );

        });

        form.querySelectorAll(
            'input[name="identityMode"]'
        ).forEach(function (input) {

            input.addEventListener(

                "change",

                updateIdentity

            );

        });

        byId("feedback-clear-score").addEventListener(

            "click",

            clearRecommendation

        );

        byId("feedback-message").addEventListener(

            "input",

            updateCharacterCounters

        );

        byId("feedback-improvement").addEventListener(

            "input",

            updateCharacterCounters

        );

        form.addEventListener(

            "input",

            function () {

                if (state.submitted) {

                    return;

                }

                updatePreview();

            }

        );

        form.addEventListener(

            "change",

            function () {

                if (state.submitted) {

                    return;

                }

                updatePreview();

                if (state.validationAttempted) {

                    renderErrors(validateForm(), false);

                }

            }

        );

        form.addEventListener(

            "submit",

            handleSubmit

        );

        byId("feedback-fill-demo").addEventListener(

            "click",

            fillSampleFeedback

        );

        byId("feedback-reset").addEventListener(

            "click",

            requestReset

        );

        byId("feedback-cancel-reset").addEventListener(

            "click",

            function () {

                byId("feedback-reset-dialog").close();

            }

        );

        byId("feedback-confirm-reset").addEventListener(

            "click",

            function () {

                resetForm(true);

            }

        );

        byId("feedback-close-dialog").addEventListener(

            "click",

            closeSuccessDialog

        );

        byId("feedback-copy-reference").addEventListener(

            "click",

            copyReference

        );

        byId("feedback-download-receipt").addEventListener(

            "click",

            downloadReceipt

        );

        byId("feedback-new").addEventListener(

            "click",

            function () {

                resetForm(true);

            }

        );

        byId("feedback-success-dialog").addEventListener(

            "close",

            function () {

                if (state.submitted) {

                    byId("feedback-submit").focus();

                }

            }

        );

    }


    /* =====================================================
       28. IMAGE FALLBACK
       ===================================================== */

    function initialiseImageFallback() {

        const image = document.querySelector(

            ".feedback-experience-image img"

        );

        if (!image) {

            return;

        }

        function hideUnavailableImage() {

            image.hidden = true;

            const caption = document.querySelector(

                ".feedback-image-caption"

            );

            if (caption) {

                caption.textContent = "Velora Airways";

            }

        }

        image.addEventListener(

            "error",

            hideUnavailableImage

        );

        if (

            image.complete &&

            image.naturalWidth === 0

        ) {

            hideUnavailableImage();

        }

    }


    /* =====================================================
       29. SUPPORT NAVIGATION
       ===================================================== */

    function initialiseSupportNavigation() {

        const navigation = document.querySelector(

            ".support-navigation-inner"

        );

        const activeLink = document.querySelector(

            ".support-navigation-link.is-active"

        );

        if (!navigation || !activeLink) {

            return;

        }

        if (navigation.scrollWidth > navigation.clientWidth) {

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

    }


    /* =====================================================
       30. PUBLIC CONTROLLER API
       ===================================================== */

    window.VeloraFeedback = Object.freeze({

        isInitialised: function () {

            return state.initialised;

        },

        getFeedbackTypes: function () {

            return Object.assign({}, FEEDBACK_TYPES);

        },

        getCategories: function () {

            return JSON.parse(

                JSON.stringify(CATEGORIES)

            );

        },

        getCompletion: function () {

            return state.initialised

                ? calculateCompletion()

                : 0;

        },

        getReceipt: function () {

            return state.receipt

                ? JSON.parse(JSON.stringify(state.receipt))

                : null;

        },

        fillSample: function () {

            if (state.initialised) {

                fillSampleFeedback();

            }

        },

        reset: function () {

            if (state.initialised) {

                resetForm(false);

            }

        },

        selectType: function (type) {

            if (

                !state.initialised ||

                state.submitted

            ) {

                return false;

            }

            return selectFeedbackType(type, false);

        }

    });


    /* =====================================================
       31. INITIALISATION
       ===================================================== */

    function initialise() {

        if (

            state.initialised ||

            !document.body ||

            document.body.dataset.support !== "feedback"

        ) {

            return;

        }

        form = byId("feedback-form");

        if (!form) {

            return;

        }

        byId("feedback-date").max = getToday();

        bindEvents();

        initialiseStarRating();

        initialiseFAQs();

        initialiseImageFallback();

        initialiseSupportNavigation();

        resetForm(false);

        applyURLParameters();

        state.initialised = true;

        document.dispatchEvent(

            new CustomEvent(

                "velora:feedback-ready",

                {

                    detail: {

                        simulation: true,

                        categories: Object.keys(

                            CATEGORIES

                        ).length

                    }

                }

            )

        );

    }


    /* =====================================================
       32. DOCUMENT READY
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
   END OF CUSTOMER FEEDBACK CONTROLLER
   ========================================================= */
