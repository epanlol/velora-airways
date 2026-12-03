
/* =========================================================
   VELORA AIRWAYS
   CHECK-IN INFORMATION
   ========================================================= */

(function () {

    "use strict";


    /* =====================================================
       01. CONFIGURATION
       ===================================================== */

    const CONFIG = Object.freeze({

        onlineCheckinOpenMinutes: 2880,

        onlineCheckinCloseMinutes: 60,

        boardingMinutes: 40,

        domesticArrivalMinutes: 120,

        internationalArrivalMinutes: 180,

        assistanceBufferMinutes: 30

    });


    const state = {

        result: null

    };


    const elements = {};


    /* =====================================================
       02. ELEMENT REFERENCES
       ===================================================== */

    function cacheElements() {

        elements.form =
            document.getElementById("checkin-timing-form");

        elements.journey =
            document.getElementById("checkin-journey-type");

        elements.date =
            document.getElementById("checkin-departure-date");

        elements.time =
            document.getElementById("checkin-departure-time");

        elements.baggage =
            document.getElementById("checkin-baggage");

        elements.assistance =
            document.getElementById("checkin-assistance");

        elements.error =
            document.getElementById("checkin-timing-error");

        elements.result =
            document.getElementById("checkin-timing-result");

        elements.placeholder =
            document.getElementById("checkin-timing-placeholder");

        elements.content =
            document.getElementById("checkin-timing-content");

        elements.advice =
            document.getElementById("checkin-result-advice-list");

        elements.print =
            document.getElementById("checkin-print-timeline");

    }


    /* =====================================================
       03. GENERAL UTILITIES
       ===================================================== */

    function setText(id, value) {

        const element = document.getElementById(id);

        if (element) {

            element.textContent = value;

        }

    }


    function getToday() {

        const now = new Date();

        const year = now.getFullYear();

        const month = String(
            now.getMonth() + 1
        ).padStart(2, "0");

        const day = String(
            now.getDate()
        ).padStart(2, "0");

        return `${year}-${month}-${day}`;

    }


    function formatDateTime(timestamp) {

        return new Intl.DateTimeFormat("en-GB", {

            weekday: "short",

            day: "numeric",

            month: "short",

            year: "numeric",

            hour: "2-digit",

            minute: "2-digit",

            hourCycle: "h23",

            timeZone: "UTC"

        }).format(new Date(timestamp));

    }


    function formatDuration(minutes) {

        const hours = Math.floor(minutes / 60);

        const remainingMinutes = minutes % 60;

        const parts = [];

        if (hours > 0) {

            parts.push(
                `${hours} ${hours === 1 ? "hour" : "hours"}`
            );

        }

        if (remainingMinutes > 0) {

            parts.push(
                `${remainingMinutes} minutes`
            );

        }

        return parts.join(" ") || "0 minutes";

    }


    function subtractMinutes(timestamp, minutes) {

        return timestamp - minutes * 60 * 1000;

    }


    function scrollToResult() {

        if (
            !window.matchMedia(
                "(max-width: 900px)"
            ).matches
        ) {

            return;

        }

        const reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

        elements.result.scrollIntoView({

            behavior: reducedMotion
                ? "auto"
                : "smooth",

            block: "start"

        });

    }


    /* =====================================================
       04. DEPARTURE DATE AND TIME

       UTC is used internally for clock arithmetic only.
       Entered times represent the departure airport's
       local clock, not an actual UTC flight timestamp.
       ===================================================== */

    function parseDeparture(date, time) {

        if (
            typeof date !== "string" ||
            typeof time !== "string"
        ) {

            return null;

        }

        if (
            !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
            !/^\d{2}:\d{2}$/.test(time)
        ) {

            return null;

        }

        const timestamp = Date.parse(
            `${date}T${time}:00Z`
        );

        if (!Number.isFinite(timestamp)) {

            return null;

        }

        const parsed = new Date(timestamp);

        if (
            parsed.toISOString().slice(0, 16) !==
            `${date}T${time}`
        ) {

            return null;

        }

        return timestamp;

    }


    /* =====================================================
       05. FORM CONFIGURATION
       ===================================================== */

    function configureForm() {

        /*
           No minimum date is enforced because the
           departure airport may be in a different
           time zone from the visitor's device.
        */

        if (!elements.date.value) {

            elements.date.value = getToday();

        }

        if (!elements.time.value) {

            elements.time.value = "15:00";

        }

    }


    /* =====================================================
       06. FORM DATA
       ===================================================== */

    function readForm() {

        return {

            journey: elements.journey.value,

            date: elements.date.value,

            time: elements.time.value,

            baggage: elements.baggage.value,

            assistance: elements.assistance.value

        };

    }


    /* =====================================================
       07. FORM VALIDATION
       ===================================================== */

    function validateDetails(details) {

        if (!details || typeof details !== "object") {

            return "Please enter your departure details.";

        }

        if (
            !["domestic", "international"]
                .includes(details.journey)
        ) {

            return "Please select a valid journey type.";

        }

        if (!details.date) {

            return "Please select your departure date.";

        }

        if (!details.time) {

            return "Please enter your scheduled departure time.";

        }

        if (
            parseDeparture(
                details.date,
                details.time
            ) === null
        ) {

            return "Please enter a valid departure date and time.";

        }

        if (
            !["checked", "cabin"]
                .includes(details.baggage)
        ) {

            return "Please select your baggage arrangements.";

        }

        if (
            ![
                "none",
                "mobility",
                "children",
                "medical",
                "other"
            ].includes(details.assistance)
        ) {

            return "Please select a valid assistance option.";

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
       08. AIRPORT ARRIVAL RECOMMENDATION
       ===================================================== */

    function getArrivalMinutes(details) {

        let minutes = details.journey === "domestic"

            ? CONFIG.domesticArrivalMinutes

            : CONFIG.internationalArrivalMinutes;

        if (details.assistance !== "none") {

            minutes += CONFIG.assistanceBufferMinutes;

        }

        return minutes;

    }


    /* =====================================================
       09. JOURNEY-SPECIFIC PREPARATION
       ===================================================== */

    function getJourneyAdvice(details) {

        const advice = [];

        if (details.journey === "domestic") {

            advice.push(

                "Prepare valid identification accepted for your domestic journey.",

                "Verify any additional immigration requirements when travelling to or from Sabah and Sarawak."

            );

        } else {

            advice.push(

                "Prepare your passport and any required visas, entry authorisations or supporting travel documents.",

                "Allow sufficient time for document verification, immigration and security screening."

            );

        }

        return advice;

    }


    /* =====================================================
       10. BAGGAGE PREPARATION
       ===================================================== */

    function getBaggageAdvice(details) {

        if (details.baggage === "checked") {

            return [

                "Review your checked baggage allowance and applicable size and safety restrictions.",

                "Visit the appropriate baggage drop or check-in counter before its applicable deadline."

            ];

        }

        return [

            "Ensure your cabin baggage complies with the permitted weight, dimensions and security restrictions.",

            "If online check-in is complete, proceed towards security unless additional counter verification is required."

        ];

    }


    /* =====================================================
       11. ADDITIONAL ASSISTANCE GUIDANCE
       ===================================================== */

    function getAssistanceAdvice(details) {

        switch (details.assistance) {

            case "mobility":

                return [

                    "Arrange mobility or wheelchair assistance with the operating airline before travelling.",

                    "Confirm the designated assistance meeting point and any equipment transport requirements."

                ];

            case "children":

                return [

                    "Prepare identification and any applicable supporting documents for children and infants.",

                    "Allow additional time for family baggage, pushchairs and boarding arrangements."

                ];

            case "medical":

                return [

                    "Confirm any medical clearance or assistance arrangements with the operating airline in advance.",

                    "Prepare required medical documentation and confirm arrangements for medicines or medical equipment."

                ];

            case "other":

                return [

                    "Confirm your individual assistance requirements with the operating airline before departure.",

                    "Allow additional time for any required airport arrangements."

                ];

            default:

                return [];

        }

    }


    /* =====================================================
       12. PERSONALISED PREPARATION GUIDE
       ===================================================== */

    function buildPreparationGuide(details) {

        const advice = [

            "Complete online check-in during the available check-in window where eligible.",

            ...getJourneyAdvice(details),

            ...getBaggageAdvice(details),

            ...getAssistanceAdvice(details),

            "Confirm your departure terminal and monitor the latest flight and gate information.",

            "Be at your assigned gate before scheduled boarding begins."

        ];

        if (details.assistance !== "none") {

            advice.push(

                "An additional 30-minute planning buffer has been included. Your individual circumstances may require an earlier arrival."

            );

        }

        return advice;

    }


    /* =====================================================
       13. DEPARTURE TIMING CALCULATOR
       ===================================================== */

    function calculateTimeline(details) {

        const error = validateDetails(details);

        if (error) {

            throw new Error(error);

        }

        const departure = parseDeparture(

            details.date,

            details.time

        );

        const arrivalMinutes =
            getArrivalMinutes(details);

        const checkinOpens = subtractMinutes(

            departure,

            CONFIG.onlineCheckinOpenMinutes

        );

        const airportArrival = subtractMinutes(

            departure,

            arrivalMinutes

        );

        const checkinCloses = subtractMinutes(

            departure,

            CONFIG.onlineCheckinCloseMinutes

        );

        const boarding = subtractMinutes(

            departure,

            CONFIG.boardingMinutes

        );

        return {

            details: { ...details },

            journeyName:

                details.journey === "domestic"

                    ? "Domestic departure"

                    : "International departure",

            arrivalMinutes: arrivalMinutes,

            assistanceBuffer:

                details.assistance !== "none"

                    ? CONFIG.assistanceBufferMinutes

                    : 0,

            timings: {

                checkinOpens: checkinOpens,

                airportArrival: airportArrival,

                checkinCloses: checkinCloses,

                boarding: boarding,

                departure: departure

            },

            formatted: {

                checkinOpens:
                    formatDateTime(checkinOpens),

                airportArrival:
                    formatDateTime(airportArrival),

                checkinCloses:
                    formatDateTime(checkinCloses),

                boarding:
                    formatDateTime(boarding),

                departure:
                    formatDateTime(departure)

            },

            advice: buildPreparationGuide(details),

            simulation: true,

            timeBasis: "Departure airport local clock"

        };

    }


    /* =====================================================
       14. RENDER PREPARATION GUIDE
       ===================================================== */

    function renderAdvice(advice) {

        elements.advice.replaceChildren();

        advice.forEach(function (message) {

            const item =
                document.createElement("li");

            item.textContent = message;

            elements.advice.appendChild(item);

        });

    }


    /* =====================================================
       15. RENDER DEPARTURE TIMELINE
       ===================================================== */

    function renderTimeline(result) {

        setText(

            "checkin-result-journey",

            result.journeyName

        );

        setText(

            "checkin-result-departure",

            `Departure: ${result.formatted.departure} (local time)`

        );

        setText(

            "checkin-result-opens",

            result.formatted.checkinOpens

        );

        setText(

            "checkin-result-arrival",

            result.formatted.airportArrival

        );

        setText(

            "checkin-result-closes",

            result.formatted.checkinCloses

        );

        setText(

            "checkin-result-boarding",

            result.formatted.boarding

        );

        setText(

            "checkin-result-flight",

            result.formatted.departure

        );

        let arrivalNote =

            formatDuration(result.arrivalMinutes) +

            " before departure";

        if (result.assistanceBuffer > 0) {

            arrivalNote +=

                " — includes 30-minute assistance buffer";

        }

        setText(

            "checkin-result-arrival-note",

            arrivalNote

        );

        renderAdvice(result.advice);

        elements.placeholder.hidden = true;

        elements.content.hidden = false;

        state.result = result;

        scrollToResult();

    }


    /* =====================================================
       16. RESET CALCULATOR RESULT
       ===================================================== */

    function resetResult() {

        state.result = null;

        elements.placeholder.hidden = false;

        elements.content.hidden = true;

        elements.advice.replaceChildren();

        clearError();

    }


    /* =====================================================
       17. FORM SUBMISSION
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

            const result =
                calculateTimeline(details);

            renderTimeline(result);

        } catch (error) {

            console.error(

                "Velora Check-in Calculator:",

                error

            );

            resetResult();

            showError(

                "Your departure timeline could not be calculated. Please review your details and try again."

            );

        }

    }


    /* =====================================================
       18. FORM RESET
       ===================================================== */

    function handleReset() {

        window.setTimeout(function () {

            elements.journey.value = "domestic";

            elements.date.value = getToday();

            elements.time.value = "15:00";

            elements.baggage.value = "checked";

            elements.assistance.value = "none";

            resetResult();

        }, 0);

    }


    /* =====================================================
       19. PRINT DEPARTURE TIMELINE
       ===================================================== */

    function printTimeline() {

        if (!state.result) {

            return;

        }

        document.body.classList.add(
            "print-checkin-timeline"
        );

        try {

            window.print();

        } finally {

            document.body.classList.remove(
                "print-checkin-timeline"
            );

        }

    }


    function initialisePrint() {

        elements.print.addEventListener(

            "click",

            printTimeline

        );

        window.addEventListener(

            "afterprint",

            function () {

                document.body.classList.remove(
                    "print-checkin-timeline"
                );

            }

        );

    }


    /* =====================================================
       20. FAQ ACCORDION
       ===================================================== */

    function initialiseFaq() {

        const items = Array.from(

            document.querySelectorAll(

                "#checkin-info-faq .experience-faq"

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
       21. TRAVEL INFORMATION NAVIGATION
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
       22. FORM EVENT HANDLERS
       ===================================================== */

    function initialiseEvents() {

        elements.form.addEventListener(

            "submit",

            handleSubmit

        );

        elements.form.addEventListener(

            "reset",

            handleReset

        );

        elements.form.addEventListener(

            "input",

            resetResult

        );

        elements.form.addEventListener(

            "change",

            resetResult

        );

    }


    /* =====================================================
       23. PUBLIC API
       ===================================================== */

    window.VeloraCheckinInfo = Object.freeze({

        calculateTimeline: calculateTimeline,

        getConfiguration: function () {

            return { ...CONFIG };

        },

        getCurrentTimeline: function () {

            return state.result

                ? JSON.parse(
                    JSON.stringify(state.result)
                )

                : null;

        }

    });


    /* =====================================================
       24. INITIALISATION
       ===================================================== */

    function initialise() {

        cacheElements();

        if (!elements.form) {

            return;

        }

        configureForm();

        initialiseEvents();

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
   END OF CHECK-IN INFORMATION
   ========================================================= */
