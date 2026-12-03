
/* =========================================================
   VELORA AIRWAYS
   CUSTOMER ENQUIRY CONTROLLER
   ========================================================= */

(function () {

    "use strict";

    /* =====================================================
       01. CONFIGURATION
       ===================================================== */

    const CONFIG = Object.freeze({

        maximumMessageLength: 1500,

        minimumMessageLength: 20,

        maximumSubjectLength: 100,

        minimumSubjectLength: 5,

        referencePrefix: "VA-ENQ-DEMO-",

        referenceCharacters: "ABCDEFGHJKLMNPQRSTUVWXYZ23456789",

        titles: ["Mr", "Ms", "Mrs", "Dr", "Mx", "Other"]

    });


    /* =====================================================
       02. ENQUIRY CATEGORIES AND TOPICS
       ===================================================== */

    const CATEGORIES = {

        booking: {

            name: "Bookings & Reservations",

            reference: true,

            topics: [
                ["new-booking", "Making a new booking"],
                ["existing-booking", "Existing booking enquiry"],
                ["booking-confirmation", "Booking confirmation"],
                ["passenger-details", "Passenger information"],
                ["seat-selection", "Seat selection"],
                ["booking-changes", "Booking changes"],
                ["other", "Other booking enquiry"]
            ],

            guidanceTitle: "Manage your reservation",

            guidanceText:
                "View your demonstration booking, passenger details, seat assignments and available booking options through Manage Booking.",

            guidanceLink: "manage-booking.html",

            guidanceLabel: "Manage your booking"

        },

        fares: {

            name: "Fares & Refunds",

            reference: true,

            topics: [
                ["fare-packages", "Fare packages"],
                ["fare-pricing", "Ticket pricing"],
                ["change-fees", "Change fees"],
                ["cancellation", "Booking cancellation"],
                ["refund-eligibility", "Refund eligibility"],
                ["payment", "Demonstration payment"],
                ["other", "Other fare enquiry"]
            ],

            guidanceTitle: "Understand your fare conditions",

            guidanceText:
                "Compare Essential, Comfort and Flex fare packages, including baggage allowances, change fees and refund conditions.",

            guidanceLink: "fare-types.html",

            guidanceLabel: "Compare fare packages"

        },

        baggage: {

            name: "Baggage",

            reference: true,

            topics: [
                ["cabin-baggage", "Cabin baggage allowance"],
                ["checked-baggage", "Checked baggage allowance"],
                ["extra-baggage", "Additional baggage"],
                ["restricted-items", "Restricted items"],
                ["special-baggage", "Special baggage"],
                ["baggage-concern", "Delayed or damaged baggage scenario"],
                ["other", "Other baggage enquiry"]
            ],

            guidanceTitle: "Check your baggage allowance",

            guidanceText:
                "Use our baggage information and allowance calculator to understand the baggage included with your cabin and fare package.",

            guidanceLink: "baggage.html",

            guidanceLabel: "View baggage information"

        },

        "check-in": {

            name: "Check-in & Boarding",

            reference: true,

            topics: [
                ["online-check-in", "Online check-in"],
                ["airport-check-in", "Airport check-in"],
                ["boarding-pass", "Boarding pass"],
                ["check-in-window", "Check-in opening and closing times"],
                ["boarding", "Boarding information"],
                ["flight-status", "Flight status"],
                ["other", "Other check-in enquiry"]
            ],

            guidanceTitle: "Prepare for your departure",

            guidanceText:
                "Demonstration online check-in opens 48 hours before departure and closes 60 minutes before departure.",

            guidanceLink: "check-in-info.html",

            guidanceLabel: "View check-in information"

        },

        travel: {

            name: "Travel & Special Assistance",

            reference: true,

            topics: [
                ["travel-documents", "Travel documents"],
                ["accessibility", "Accessibility and mobility assistance"],
                ["medical", "Medical assistance"],
                ["children", "Travelling with children"],
                ["special-meals", "Special meal requirements"],
                ["pets", "Travelling with pets"],
                ["other", "Other travel enquiry"]
            ],

            guidanceTitle: "Plan your travel requirements",

            guidanceText:
                "Explore our travel information and assistance guides. Assistance should ideally be planned at least 48 hours before departure.",

            guidanceLink: "accessibility.html",

            guidanceLabel: "Explore special assistance"

        },

        experience: {

            name: "Inflight Experience",

            reference: true,

            topics: [
                ["cabin-classes", "Cabin classes"],
                ["dining", "Inflight dining"],
                ["entertainment", "Inflight entertainment"],
                ["connectivity", "Inflight Wi-Fi"],
                ["lounge", "Velora Lounge"],
                ["aircraft", "Aircraft and fleet"],
                ["other", "Other inflight enquiry"]
            ],

            guidanceTitle: "Discover the Velora experience",

            guidanceText:
                "Explore our cabin classes, inflight services, dining, entertainment and aircraft information.",

            guidanceLink: "economy.html",

            guidanceLabel: "Explore our cabin experience"

        },

        membership: {

            name: "Velora Horizon",

            membership: true,

            topics: [
                ["registration", "Membership registration"],
                ["sign-in", "Account sign-in"],
                ["membership-tiers", "Membership tiers"],
                ["earning-points", "Earning Horizon Points"],
                ["missing-points", "Claiming eligible points"],
                ["rewards", "Reward redemption"],
                ["account-details", "Membership account details"],
                ["other", "Other membership enquiry"]
            ],

            guidanceTitle: "Explore Velora Horizon",

            guidanceText:
                "Learn about membership benefits, earning points, membership tiers and demonstration reward redemption.",

            guidanceLink: "horizon.html",

            guidanceLabel: "Visit Velora Horizon"

        },

        technical: {

            name: "Website & Technical Support",

            topics: [
                ["website-navigation", "Website navigation"],
                ["booking-system", "Booking system issue"],
                ["check-in-system", "Check-in system issue"],
                ["membership-system", "Membership system issue"],
                ["display-issue", "Website display issue"],
                ["browser-storage", "Browser storage and saved information"],
                ["accessibility", "Website accessibility"],
                ["other", "Other technical enquiry"]
            ],

            guidanceTitle: "Using the demonstration website",

            guidanceText:
                "Some website features use local browser storage. Demonstration bookings and membership information may not be available on another browser or device.",

            guidanceLink: "faq.html?category=general",

            guidanceLabel: "View website support FAQs"

        },

        corporate: {

            name: "Corporate Enquiries",

            topics: [
                ["company-information", "Company information"],
                ["careers", "Career opportunities"],
                ["media", "Media and newsroom enquiries"],
                ["sustainability", "Sustainability information"],
                ["partnerships", "Corporate partnership scenario"],
                ["other", "Other corporate enquiry"]
            ],

            guidanceTitle: "Learn about Velora Airways",

            guidanceText:
                "Discover our fictional corporate profile, leadership, history, sustainability commitments and career opportunities.",

            guidanceLink: "about.html",

            guidanceLabel: "About Velora Airways"

        },

        general: {

            name: "General Information",

            topics: [
                ["airline-information", "General airline information"],
                ["destinations", "Destinations and routes"],
                ["website-information", "About this website"],
                ["privacy", "Privacy information"],
                ["terms", "Terms and conditions"],
                ["other", "Other general enquiry"]
            ],

            guidanceTitle: "Find useful information",

            guidanceText:
                "Visit our Help Centre for customer support resources and frequently asked questions.",

            guidanceLink: "help.html",

            guidanceLabel: "Visit Help Centre"

        }

    };


    /* =====================================================
       03. APPLICATION STATE
       ===================================================== */

    const state = {

        receipt: null,

        submitting: false,

        submitted: false,

        validationAttempted: false,

        initialised: false

    };

    const elements = {};


    /* =====================================================
       04. DOM ELEMENTS
       ===================================================== */

    function cacheElements() {

        const ids = {

            form: "contact-form",

            title: "contact-title",

            name: "contact-name",

            email: "contact-email",

            country: "contact-country",

            category: "contact-category",

            topic: "contact-topic",

            reference: "contact-reference",

            membership: "contact-membership",

            subject: "contact-subject",

            message: "contact-message",

            privacy: "contact-privacy",

            simulation: "contact-simulation",

            characterCount: "contact-character-count",

            guidance: "contact-category-guidance",

            guidanceTitle: "contact-guidance-title",

            guidanceText: "contact-guidance-text",

            guidanceLink: "contact-guidance-link",

            bookingField: "contact-booking-field",

            membershipField: "contact-membership-field",

            errorSummary: "contact-error-summary",

            errorList: "contact-error-list",

            fillDemo: "contact-fill-demo",

            reset: "contact-reset",

            submit: "contact-submit",

            successDialog: "contact-success-dialog",

            closeDialog: "contact-close-dialog",

            successReference: "contact-success-reference",

            successName: "contact-success-name",

            successCategory: "contact-success-category",

            successTopic: "contact-success-topic",

            successSubject: "contact-success-subject",

            successDate: "contact-success-date",

            copyReference: "contact-copy-reference",

            downloadReceipt: "contact-download-receipt",

            newEnquiry: "contact-new-enquiry",

            dialogStatus: "contact-dialog-status",

            resetDialog: "contact-reset-dialog",

            cancelReset: "contact-cancel-reset",

            confirmReset: "contact-confirm-reset",

            announcement: "contact-announcement"

        };

        Object.entries(ids).forEach(function (entry) {

            elements[entry[0]] =
                document.getElementById(entry[1]);

        });

        const missing = Object.keys(elements).filter(

            function (key) {

                return !elements[key];

            }

        );

        if (missing.length > 0) {

            console.error(
                "Velora Contact: missing page elements.",
                missing
            );

            return false;

        }

        return true;

    }


    /* =====================================================
       05. GENERAL UTILITIES
       ===================================================== */

    function cleanText(value) {

        return String(value || "").trim();

    }


    function cleanSingleLine(value) {

        return cleanText(value).replace(/\s+/g, " ");

    }


    function getCategory(categoryId) {

        return Object.prototype.hasOwnProperty.call(
            CATEGORIES,
            categoryId
        )

            ? CATEGORIES[categoryId]

            : null;

    }


    function getTopic(categoryId, topicId) {

        const category = getCategory(categoryId);

        if (!category) {

            return null;

        }

        return category.topics.find(function (topic) {

            return topic[0] === topicId;

        }) || null;

    }


    function createOption(value, label) {

        const option = document.createElement("option");

        option.value = value;

        option.textContent = label;

        return option;

    }


    function announce(message) {

        elements.announcement.textContent = message;

    }


    function formatDate(value) {

        return new Intl.DateTimeFormat("en-MY", {

            dateStyle: "long",

            timeStyle: "short",

            timeZone: "Asia/Kuala_Lumpur"

        }).format(new Date(value)) + " (MYT)";

    }


    function isValidSelectValue(element) {

        return Boolean(element.value) &&

            Array.from(element.options).some(

                function (option) {

                    return option.value === element.value &&
                        !option.disabled;

                }

            );

    }


    /* =====================================================
       06. DYNAMIC ENQUIRY TOPICS
       ===================================================== */

    function updateTopics(preferredTopic = "") {

        const category = getCategory(
            elements.category.value
        );

        elements.topic.replaceChildren();

        if (!category) {

            elements.topic.appendChild(

                createOption(
                    "",
                    "Select a category first"
                )

            );

            elements.topic.disabled = true;

            return;

        }

        elements.topic.appendChild(

            createOption("", "Select an enquiry topic")

        );

        category.topics.forEach(function (topic) {

            elements.topic.appendChild(

                createOption(topic[0], topic[1])

            );

        });

        elements.topic.disabled = false;

        if (getTopic(elements.category.value, preferredTopic)) {

            elements.topic.value = preferredTopic;

        }

    }


    /* =====================================================
       07. CONTEXTUAL GUIDANCE
       ===================================================== */

    function updateGuidance() {

        const category = getCategory(
            elements.category.value
        );

        if (!category) {

            elements.guidance.hidden = true;

            return;

        }

        elements.guidanceTitle.textContent =
            category.guidanceTitle;

        elements.guidanceText.textContent =
            category.guidanceText;

        elements.guidanceLink.href =
            category.guidanceLink;

        elements.guidanceLink.textContent =
            category.guidanceLabel;

        elements.guidance.hidden = false;

    }


    /* =====================================================
       08. CONDITIONAL REFERENCE FIELDS
       ===================================================== */

    function updateConditionalFields() {

        const category = getCategory(
            elements.category.value
        );

        const showBooking = Boolean(

            category && category.reference

        );

        const showMembership = Boolean(

            category && category.membership

        );

        elements.bookingField.hidden = !showBooking;

        elements.reference.disabled = !showBooking;

        elements.membershipField.hidden = !showMembership;

        elements.membership.disabled = !showMembership;

        if (!showBooking) {

            elements.reference.value = "";

            clearFieldError("reference");

        }

        if (!showMembership) {

            elements.membership.value = "";

            clearFieldError("membership");

        }

    }


    function updateCategory(preferredTopic = "") {

        updateTopics(preferredTopic);

        updateGuidance();

        updateConditionalFields();

        clearFieldError("topic");

    }


    /* =====================================================
       09. CHARACTER COUNTER
       ===================================================== */

    function updateCharacterCount() {

        const length = elements.message.value.length;

        elements.characterCount.textContent =

            length + " / " + CONFIG.maximumMessageLength;

        elements.characterCount.classList.toggle(

            "is-warning",

            length >= 1350 &&
            length < CONFIG.maximumMessageLength

        );

        elements.characterCount.classList.toggle(

            "is-limit",

            length >= CONFIG.maximumMessageLength

        );

    }


    /* =====================================================
       10. FIELD VALIDATION
       ===================================================== */

    function validateField(key) {

        const field = elements[key];

        if (!field || field.disabled) {

            return "";

        }

        const value = cleanText(field.value);

        switch (key) {

            case "title":

                if (!CONFIG.titles.includes(value)) {

                    return "Please select your title.";

                }

                break;


            case "name":

                if (value.length < 2 || value.length > 100) {

                    return "Enter a fictional name between 2 and 100 characters.";

                }

                if (!/^[\p{L}\p{M}][\p{L}\p{M}\s.'’-]*$/u.test(value)) {

                    return "Enter a valid fictional name using letters and permitted punctuation.";

                }

                break;


            case "email":

                if (

                    value.length > 120 ||

                    !/^[A-Z0-9.!#$%&'*+/=?^_`{|}~-]+@example\.com$/i.test(value) ||

                    field.validity.typeMismatch

                ) {

                    return "Enter a fictional email address ending in @example.com.";

                }

                break;


            case "country":

                if (!isValidSelectValue(field)) {

                    return "Please select a country or region.";

                }

                break;


            case "category":

                if (!getCategory(value)) {

                    return "Please select an enquiry category.";

                }

                break;


            case "topic":

                if (!getTopic(elements.category.value, value)) {

                    return "Please select an enquiry topic.";

                }

                break;


            case "reference":

                if (

                    value &&

                    !/^[A-Z0-9]{6}$/i.test(value)

                ) {

                    return "Enter a valid six-character demonstration booking reference.";

                }

                break;


            case "membership":

                if (

                    value &&

                    !/^VH[0-9]{8}$/i.test(value)

                ) {

                    return "Enter a demonstration membership number beginning with VH followed by eight digits.";

                }

                break;


            case "subject":

                if (

                    value.length < CONFIG.minimumSubjectLength ||

                    value.length > CONFIG.maximumSubjectLength

                ) {

                    return "Enter a subject between 5 and 100 characters.";

                }

                break;


            case "message":

                if (

                    value.length < CONFIG.minimumMessageLength ||

                    field.value.length > CONFIG.maximumMessageLength

                ) {

                    return "Enter a message between 20 and 1500 characters.";

                }

                break;


            case "privacy":

                if (!field.checked) {

                    return "Please acknowledge the Privacy Policy and Terms of Use.";

                }

                break;


            case "simulation":

                if (!field.checked) {

                    return "Please confirm that this enquiry uses fictional information.";

                }

                break;

        }

        return "";

    }


    /* =====================================================
       11. INLINE VALIDATION ERRORS
       ===================================================== */

    function getErrorElement(key) {

        return document.getElementById(

            elements[key].id + "-error"

        );

    }


    function showFieldError(key, message) {

        const field = elements[key];

        const error = getErrorElement(key);

        field.setAttribute("aria-invalid", "true");

        field.classList.add("is-invalid");

        if (error) {

            error.textContent = message;

            error.hidden = false;

        }

    }


    function clearFieldError(key) {

        const field = elements[key];

        const error = getErrorElement(key);

        field.removeAttribute("aria-invalid");

        field.classList.remove("is-invalid");

        if (error) {

            error.textContent = "";

            error.hidden = true;

        }

    }


    const FIELD_KEYS = [

        "title",

        "name",

        "email",

        "country",

        "category",

        "topic",

        "reference",

        "membership",

        "subject",

        "message",

        "privacy",

        "simulation"

    ];


    function clearAllErrors() {

        FIELD_KEYS.forEach(clearFieldError);

        elements.errorList.replaceChildren();

        elements.errorSummary.hidden = true;

    }


    /* =====================================================
       12. ERROR SUMMARY
       ===================================================== */

    function renderErrorSummary(errors, focus = false) {

        elements.errorList.replaceChildren();

        if (errors.length === 0) {

            elements.errorSummary.hidden = true;

            return;

        }

        errors.forEach(function (error) {

            const item = document.createElement("li");

            const link = document.createElement("a");

            link.href = "#" + elements[error.key].id;

            link.textContent = error.message;

            link.addEventListener("click", function (event) {

                event.preventDefault();

                elements[error.key].focus();

            });

            item.appendChild(link);

            elements.errorList.appendChild(item);

        });

        elements.errorSummary.hidden = false;

        if (focus) {

            elements.errorSummary.focus();

        }

    }


    function validateForm(focus = false) {

        const errors = [];

        FIELD_KEYS.forEach(function (key) {

            const message = validateField(key);

            if (message) {

                showFieldError(key, message);

                errors.push({

                    key: key,

                    message: message

                });

            } else {

                clearFieldError(key);

            }

        });

        renderErrorSummary(errors, focus);

        return errors.length === 0;

    }


    function handleFieldChange(key) {

        if (state.validationAttempted) {

            validateForm(false);

        } else if (

            elements[key].getAttribute("aria-invalid") === "true"

        ) {

            const message = validateField(key);

            if (message) {

                showFieldError(key, message);

            } else {

                clearFieldError(key);

            }

        }

    }


    /* =====================================================
       13. DEMONSTRATION SAMPLE INFORMATION
       ===================================================== */

    function fillSampleInformation() {

        if (state.submitted) {

            resetForm(false);

        }

        elements.title.value = "Mr";

        elements.name.value = "Alex Demo";

        elements.email.value = "alex@example.com";

        elements.country.value = "Malaysia";

        elements.category.value = "baggage";

        updateCategory("checked-baggage");

        elements.reference.value = "ABC234";

        elements.subject.value =
            "Checked baggage allowance enquiry";

        elements.message.value =

            "Hello Velora Airways. I would like to understand " +

            "the checked baggage allowance included with an " +

            "Economy Comfort fare for a demonstration flight " +

            "from Kuala Lumpur to Kuching. Thank you.";

        /*
           Acknowledgements are intentionally not selected.
           The visitor must review and confirm them manually.
        */

        elements.privacy.checked = false;

        elements.simulation.checked = false;

        state.validationAttempted = false;

        clearAllErrors();

        updateCharacterCount();

        announce(

            "Sample information added. Please review the form and complete the acknowledgements."

        );

    }


    /* =====================================================
       14. REFERENCE GENERATION
       ===================================================== */

    function generateReference() {

        const characters = CONFIG.referenceCharacters;

        const values = new Uint32Array(8);

        window.crypto.getRandomValues(values);

        let reference = CONFIG.referencePrefix;

        values.forEach(function (value) {

            reference += characters[

                value % characters.length

            ];

        });

        return reference;

    }


    /* =====================================================
       15. CREATE DEMONSTRATION RECEIPT
       ===================================================== */

    function createReceipt() {

        const categoryId = elements.category.value;

        const category = getCategory(categoryId);

        const topic = getTopic(

            categoryId,

            elements.topic.value

        );

        return {

            version: 1,

            airline: "Velora Airways",

            reference: generateReference(),

            customerName: cleanSingleLine(

                elements.title.value + " " +

                elements.name.value

            ),

            category: category.name,

            topic: topic[1],

            subject: cleanSingleLine(

                elements.subject.value

            ),

            submittedAt: new Date().toISOString(),

            status: "demonstration-completed",

            simulation: true,

            transmitted: false,

            actualSupportCase: false

        };

    }


    /* =====================================================
       16. CONFIRMATION DIALOG
       ===================================================== */

    function renderReceipt() {

        if (!state.receipt) {

            return;

        }

        const receipt = state.receipt;

        elements.successReference.textContent =
            receipt.reference;

        elements.successName.textContent =
            receipt.customerName;

        elements.successCategory.textContent =
            receipt.category;

        elements.successTopic.textContent =
            receipt.topic;

        elements.successSubject.textContent =
            receipt.subject;

        elements.successDate.textContent =
            formatDate(receipt.submittedAt);

        elements.dialogStatus.textContent = "";

        elements.dialogStatus.classList.remove("is-error");

    }


    function openSuccessDialog() {

        if (!state.receipt) {

            return;

        }

        renderReceipt();

        if (!elements.successDialog.open) {

            elements.successDialog.showModal();

        }

        elements.closeDialog.focus();

    }


    function closeSuccessDialog() {

        if (elements.successDialog.open) {

            elements.successDialog.close();

        }

    }


    /* =====================================================
       17. FORM SUBMISSION
       ===================================================== */

    function handleSubmit(event) {

        event.preventDefault();

        if (state.submitting) {

            return;

        }

        if (state.submitted && state.receipt) {

            openSuccessDialog();

            return;

        }

        state.validationAttempted = true;

        if (!validateForm(true)) {

            announce(

                "Please correct the highlighted enquiry fields."

            );

            return;

        }

        state.submitting = true;

        elements.submit.disabled = true;

        try {

            /*
               No fetch request, email delivery or storage
               operation is performed.

               The receipt exists only in page memory.
            */

            state.receipt = createReceipt();

            state.submitted = true;

            clearAllErrors();

            openSuccessDialog();

            /*
               Remove the original form information after
               creating the limited demonstration receipt.
            */

            elements.form.reset();

            updateCategory();

            updateCharacterCount();

            elements.submit.textContent = "View enquiry receipt";

            announce(

                "Demonstration enquiry completed successfully. " +

                "No actual message has been transmitted."

            );

            document.dispatchEvent(

                new CustomEvent("velora:contact-completed", {

                    detail: {

                        reference: state.receipt.reference,

                        simulation: true,

                        transmitted: false

                    }

                })

            );

        } catch (error) {

            console.error(

                "Velora Contact: enquiry completion failed.",

                error

            );

            state.receipt = null;

            state.submitted = false;

            announce(

                "Unable to complete the demonstration enquiry. Please try again."

            );

            const item = document.createElement("li");

            item.textContent =

                "Unable to complete the enquiry. Please try again.";

            elements.errorList.replaceChildren(item);

            elements.errorSummary.hidden = false;

            elements.errorSummary.focus();

        } finally {

            state.submitting = false;

            elements.submit.disabled = false;

        }

    }


    /* =====================================================
       18. DIALOG STATUS MESSAGES
       ===================================================== */

    function setDialogStatus(message, error = false) {

        elements.dialogStatus.textContent = message;

        elements.dialogStatus.classList.toggle(

            "is-error",

            error

        );

    }


    /* =====================================================
       19. COPY ENQUIRY REFERENCE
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

                await navigator.clipboard.writeText(reference);

            } else {

                const textarea = document.createElement("textarea");

                textarea.value = reference;

                textarea.style.position = "fixed";

                textarea.style.opacity = "0";

                textarea.setAttribute("readonly", "");

                elements.successDialog.appendChild(textarea);

                textarea.select();

                let copied = false;

                try {

                    copied = document.execCommand("copy");

                } finally {

                    textarea.remove();

                }

                if (!copied) {

                    throw new Error("Clipboard unavailable.");

                }

            }

            setDialogStatus("Enquiry reference copied.");

        } catch (error) {

            setDialogStatus(

                "Unable to copy automatically. Please select and copy the reference manually.",

                true

            );

        }

    }


    /* =====================================================
       20. RECEIPT DOCUMENT
       ===================================================== */

    function buildReceiptText(receipt) {

        return [

            "==================================================",

            "                 VELORA AIRWAYS",

            "            Every Journey, Elevated.",

            "==================================================",

            "",

            "DEMONSTRATION CUSTOMER ENQUIRY RECEIPT",

            "",

            "Reference: " + receipt.reference,

            "Customer: " + receipt.customerName,

            "Category: " + receipt.category,

            "Topic: " + receipt.topic,

            "Subject: " + receipt.subject,

            "Submission date: " + formatDate(receipt.submittedAt),

            "Status: Demonstration completed",

            "",

            "--------------------------------------------------",

            "IMPORTANT INFORMATION",

            "--------------------------------------------------",

            "",

            "Velora Airways is a fictional airline created",

            "for an academic website project.",

            "",

            "This receipt confirms the completion of a local",

            "demonstration enquiry only.",

            "",

            "No message has been transmitted to an actual",

            "customer service team.",

            "",

            "No actual customer service case has been created.",

            "No customer service response will be issued.",

            "",

            "This document is not an official airline record.",

            "",

            "==================================================",

            "          FOR EDUCATIONAL PURPOSES ONLY",

            "=================================================="

        ].join("\r\n");

    }


    /* =====================================================
       21. DOWNLOAD RECEIPT
       ===================================================== */

    function downloadReceipt() {

        if (!state.receipt) {

            return;

        }

        try {

            const content = buildReceiptText(state.receipt);

            const blob = new Blob(

                [content],

                { type: "text/plain;charset=utf-8" }

            );

            const url = URL.createObjectURL(blob);

            const anchor = document.createElement("a");

            anchor.href = url;

            anchor.download =

                "velora-enquiry-" +

                state.receipt.reference.toLowerCase() +

                ".txt";

            elements.successDialog.appendChild(anchor);

            anchor.click();

            anchor.remove();

            window.setTimeout(function () {

                URL.revokeObjectURL(url);

            }, 1000);

            setDialogStatus(

                "Receipt download requested."

            );

        } catch (error) {

            setDialogStatus(

                "Unable to download the receipt. Please try again.",

                true

            );

        }

    }


    /* =====================================================
       22. RESET FORM
       ===================================================== */

    function resetForm(restoreFocus = true) {

        elements.form.reset();

        state.receipt = null;

        state.submitted = false;

        state.submitting = false;

        state.validationAttempted = false;

        updateCategory();

        updateCharacterCount();

        clearAllErrors();

        elements.submit.disabled = false;

        elements.submit.replaceChildren(

            document.createTextNode("Submit enquiry")

        );

        const namespace = "http://www.w3.org/2000/svg";

        const svg = document.createElementNS(

            namespace,

            "svg"

        );

        const use = document.createElementNS(

            namespace,

            "use"

        );

        svg.setAttribute("class", "icon icon-sm");

        svg.setAttribute("aria-hidden", "true");

        use.setAttribute(

            "href",

            "assets/icons/icons.svg#arrow-right"

        );

        svg.appendChild(use);

        elements.submit.appendChild(svg);

        [
            "successReference",
            "successName",
            "successCategory",
            "successTopic",
            "successSubject",
            "successDate"
        ].forEach(function (key) {

            elements[key].textContent = "—";

        });

        elements.dialogStatus.textContent = "";

        if (restoreFocus) {

            elements.title.focus();

        }

        announce("Enquiry form cleared.");

    }


    /* =====================================================
       23. RESET CONFIRMATION
       ===================================================== */

    function hasFormInformation() {

        return FIELD_KEYS.some(function (key) {

            const field = elements[key];

            if (field.type === "checkbox") {

                return field.checked;

            }

            return cleanText(field.value).length > 0;

        }) || state.receipt !== null;

    }


    function requestReset() {

        if (!hasFormInformation()) {

            resetForm();

            return;

        }

        if (!elements.resetDialog.open) {

            elements.resetDialog.showModal();

        }

        elements.cancelReset.focus();

    }


    function confirmReset() {

        if (elements.resetDialog.open) {

            elements.resetDialog.close();

        }

        resetForm();

    }


    function startNewEnquiry() {

        closeSuccessDialog();

        resetForm();

    }


    /* =====================================================
       24. URL PARAMETER SUPPORT
       ===================================================== */

    function readURLParameters() {

        const parameters = new URLSearchParams(

            window.location.search

        );

        const category = parameters.get("category");

        const topic = parameters.get("topic");

        if (category && getCategory(category)) {

            elements.category.value = category;

            updateCategory(topic || "");

        }

        /*
           Personal information is intentionally not
           accepted through URL parameters.
        */

    }


    /* =====================================================
       25. FAQ ACCORDION
       ===================================================== */

    function initialiseFAQ() {

        const questions = Array.from(

            document.querySelectorAll(".contact-faq")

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
       26. SUPPORT NAVIGATION
       ===================================================== */

    function centreActiveNavigation() {

        const navigation = document.querySelector(

            ".support-navigation-inner"

        );

        const active = document.querySelector(

            ".support-navigation-link.is-active"

        );

        if (!navigation || !active) {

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

            active.getBoundingClientRect();

        navigation.scrollLeft +=

            activeRect.left -

            navigationRect.left -

            (navigation.clientWidth - activeRect.width) / 2;

    }


    /* =====================================================
       27. PREPARE FORM FOR NEW INPUT
       ===================================================== */

    function handleNewInput() {

        if (!state.submitted) {

            return;

        }

        state.receipt = null;

        state.submitted = false;

        state.validationAttempted = false;

        elements.submit.textContent = "Submit enquiry";

    }


    /* =====================================================
       28. EVENT LISTENERS
       ===================================================== */

    function bindEvents() {

        elements.form.addEventListener(

            "submit",

            handleSubmit

        );

        elements.category.addEventListener(

            "change",

            function () {

                handleNewInput();

                updateCategory();

                handleFieldChange("category");

            }

        );

        FIELD_KEYS.forEach(function (key) {

            const field = elements[key];

            if (key === "category") {

                return;

            }

            const eventName =

                field.tagName === "SELECT" ||

                field.type === "checkbox"

                    ? "change"

                    : "input";

            field.addEventListener(

                eventName,

                function () {

                    handleNewInput();

                    if (

                        key === "reference" ||

                        key === "membership"

                    ) {

                        field.value = field.value.toUpperCase();

                    }

                    if (key === "message") {

                        updateCharacterCount();

                    }

                    handleFieldChange(key);

                }

            );

        });

        elements.fillDemo.addEventListener(

            "click",

            fillSampleInformation

        );

        elements.reset.addEventListener(

            "click",

            requestReset

        );

        elements.cancelReset.addEventListener(

            "click",

            function () {

                elements.resetDialog.close();

            }

        );

        elements.confirmReset.addEventListener(

            "click",

            confirmReset

        );

        elements.closeDialog.addEventListener(

            "click",

            closeSuccessDialog

        );

        elements.copyReference.addEventListener(

            "click",

            copyReference

        );

        elements.downloadReceipt.addEventListener(

            "click",

            downloadReceipt

        );

        elements.newEnquiry.addEventListener(

            "click",

            startNewEnquiry

        );

        elements.successDialog.addEventListener(

            "close",

            function () {

                if (state.submitted) {

                    elements.submit.focus();

                }

            }

        );

        elements.resetDialog.addEventListener(

            "close",

            function () {

                if (hasFormInformation()) {

                    elements.reset.focus();

                }

            }

        );

    }


    /* =====================================================
       29. PUBLIC CONTACT API
       ===================================================== */

    window.VeloraContact = Object.freeze({

        isInitialised: function () {

            return state.initialised;

        },

        getCategories: function () {

            return Object.entries(CATEGORIES).map(

                function (entry) {

                    return {

                        id: entry[0],

                        name: entry[1].name,

                        topicCount: entry[1].topics.length

                    };

                }

            );

        },

        getTopics: function (categoryId) {

            const category = getCategory(categoryId);

            if (!category) {

                return [];

            }

            return category.topics.map(function (topic) {

                return {

                    id: topic[0],

                    name: topic[1]

                };

            });

        },

        getStatistics: function () {

            return {

                categories: Object.keys(CATEGORIES).length,

                topics: Object.values(CATEGORIES).reduce(

                    function (total, category) {

                        return total + category.topics.length;

                    },

                    0

                ),

                simulation: true,

                persistentStorage: false,

                messageTransmission: false

            };

        },

        hasReceipt: function () {

            return state.receipt !== null;

        },

        getReceiptReference: function () {

            return state.receipt

                ? state.receipt.reference

                : null;

        },

        fillSample: function () {

            if (state.initialised) {

                fillSampleInformation();

            }

        },

        reset: function () {

            if (state.initialised) {

                requestReset();

            }

        }

    });


    /* =====================================================
       30. INITIALISATION
       ===================================================== */

    function initialise() {

        if (

            !document.body ||

            document.body.dataset.support !== "contact"

        ) {

            return;

        }

        if (!cacheElements()) {

            return;

        }

        elements.form.reset();

        clearAllErrors();

        updateCategory();

        updateCharacterCount();

        readURLParameters();

        bindEvents();

        initialiseFAQ();

        centreActiveNavigation();

        state.initialised = true;

        elements.submit.disabled = false;

        document.dispatchEvent(

            new CustomEvent("velora:contact-ready", {

                detail: {

                    categories: Object.keys(CATEGORIES).length,

                    simulation: true

                }

            })

        );

    }


    /* =====================================================
       31. START APPLICATION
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
   END OF CUSTOMER ENQUIRY CONTROLLER
   ========================================================= */
