
/* =========================================================
   VELORA AIRWAYS
   VELORA LOUNGE CONTROLLER
   ========================================================= */

(function () {

    "use strict";


    /* =====================================================
       01. LOUNGE CONFIGURATION
       ===================================================== */

    const CONFIG = {

        airport: "KUL",

        airportName: "Kuala Lumpur (KUL)",

        terminal: "KLIA Terminal 1",

        operatingHours: "24 hours daily",

        eligibleCabins: [
            "business",
            "first"
        ],

        eligibleMemberships: [
            "gold",
            "platinum"
        ],

        eligibleJourneys: [
            "international",
            "connection"
        ],

        simulation: true

    };


    /* =====================================================
       02. DISPLAY LABELS
       ===================================================== */

    const CABIN_NAMES = {

        "economy": "Economy Class",

        "premium-economy": "Premium Economy",

        "business": "Business Class",

        "first": "First Class"

    };


    const MEMBERSHIP_NAMES = {

        "none": "Not a member",

        "blue": "Horizon Blue",

        "silver": "Horizon Silver",

        "gold": "Horizon Gold",

        "platinum": "Horizon Platinum"

    };


    const JOURNEY_NAMES = {

        "international": "International departure",

        "domestic": "Domestic departure",

        "connection": "International connection",

        "arrival": "Arrival only"

    };


    const AIRPORT_NAMES = {

        "KUL": "Kuala Lumpur (KUL)",

        "other": "Another airport"

    };


    /* =====================================================
       03. DOM HELPERS
       ===================================================== */

    function $(id) {

        return document.getElementById(id);

    }


    function setText(id, value) {

        const element = $(id);

        if (element) {

            element.textContent = value;

        }

    }


    function setHidden(id, hidden) {

        const element = $(id);

        if (element) {

            element.hidden = hidden;

        }

    }


    function setIcon(id, iconName) {

        const element = $(id);

        if (!element) {

            return;

        }

        element.setAttribute(

            "href",

            "assets/icons/icons.svg#" + iconName

        );

    }


    /* =====================================================
       04. READ TRAVEL DETAILS
       ===================================================== */

    function getTravelDetails() {

        return {

            airport: $("lounge-airport").value,

            cabin: $("lounge-cabin").value,

            membership: $("lounge-membership").value,

            journey: $("lounge-journey").value,

            veloraFlight: $("lounge-velora-flight").checked

        };

    }


    /* =====================================================
       05. VALIDATE TRAVEL DETAILS
       ===================================================== */

    function validateTravelDetails(details) {

        if (!details || typeof details !== "object") {

            return false;

        }

        if (!Object.hasOwn(AIRPORT_NAMES, details.airport)) {

            return false;

        }

        if (!Object.hasOwn(CABIN_NAMES, details.cabin)) {

            return false;

        }

        if (!Object.hasOwn(
            MEMBERSHIP_NAMES,
            details.membership
        )) {

            return false;

        }

        if (!Object.hasOwn(JOURNEY_NAMES, details.journey)) {

            return false;

        }

        if (typeof details.veloraFlight !== "boolean") {

            return false;

        }

        return true;

    }


    /* =====================================================
       06. CHECK LOUNGE ELIGIBILITY
       ===================================================== */

    function evaluateEligibility(details) {

        if (!validateTravelDetails(details)) {

            return {

                eligible: false,

                valid: false,

                reason: "invalid-details",

                basis: "Incomplete details",

                title: "Complete your travel details.",

                description:

                    "Please select valid travel details " +
                    "before checking your lounge eligibility.",

                icon: "info",

                link: "#lounge-checker",

                linkText: "Review your travel details"

            };

        }


        /* -------------------------------------------------
           06A. Airline requirement
           ------------------------------------------------- */

        if (!details.veloraFlight) {

            return {

                eligible: false,

                valid: true,

                reason: "airline-not-eligible",

                basis: "Airline requirement",

                title: "Velora Airways flight required.",

                description:

                    "Complimentary access to Velora Lounge " +
                    "is available to eligible passengers " +
                    "travelling on a Velora Airways flight.",

                icon: "plane",

                link: "book.html",

                linkText: "Explore Velora Airways flights"

            };

        }


        /* -------------------------------------------------
           06B. Airport requirement
           ------------------------------------------------- */

        if (details.airport !== CONFIG.airport) {

            return {

                eligible: false,

                valid: true,

                reason: "airport-not-eligible",

                basis: "Airport restriction",

                title: "Lounge unavailable at this airport.",

                description:

                    "Our current Velora Lounge is located " +
                    "at Kuala Lumpur International Airport, " +
                    "Terminal 1. Complimentary lounge access " +
                    "is not available at other airports " +
                    "within this demonstration network.",

                icon: "map-pin",

                link: "#lounge-location",

                linkText: "View our lounge location"

            };

        }


        /* -------------------------------------------------
           06C. Arrival-only journeys
           ------------------------------------------------- */

        if (details.journey === "arrival") {

            return {

                eligible: false,

                valid: true,

                reason: "arrival-not-eligible",

                basis: "Departure lounge only",

                title: "Arrival access is not included.",

                description:

                    "Velora Lounge is a departure lounge. " +
                    "Passengers arriving in Kuala Lumpur " +
                    "without an eligible onward international " +
                    "flight cannot access the facility.",

                icon: "plane-landing",

                link: "#lounge-access",

                linkText: "Review lounge access requirements"

            };

        }


        /* -------------------------------------------------
           06D. Domestic departure restriction
           ------------------------------------------------- */

        if (details.journey === "domestic") {

            return {

                eligible: false,

                valid: true,

                reason: "domestic-not-eligible",

                basis: "International departures only",

                title: "Domestic access is not available.",

                description:

                    "Velora Lounge is located within the " +
                    "international departure area of KLIA " +
                    "Terminal 1. Domestic-only departures " +
                    "are not eligible, regardless of cabin " +
                    "class or membership tier.",

                icon: "info",

                link: "#lounge-location",

                linkText: "View lounge location and access"

            };

        }


        /* -------------------------------------------------
           06E. General journey requirement
           ------------------------------------------------- */

        if (!CONFIG.eligibleJourneys.includes(details.journey)) {

            return {

                eligible: false,

                valid: true,

                reason: "journey-not-eligible",

                basis: "Journey restriction",

                title: "Your journey is not eligible.",

                description:

                    "An eligible international departure " +
                    "or international connection through " +
                    "Kuala Lumpur is required.",

                icon: "info",

                link: "#lounge-access",

                linkText: "Review lounge eligibility"

            };

        }


        /* -------------------------------------------------
           06F. Cabin and membership privileges
           ------------------------------------------------- */

        const cabinEligible = CONFIG.eligibleCabins.includes(

            details.cabin

        );


        const membershipEligible =

            CONFIG.eligibleMemberships.includes(

                details.membership

            );


        /* -------------------------------------------------
           06G. Both cabin and membership eligible
           ------------------------------------------------- */

        if (cabinEligible && membershipEligible) {

            return {

                eligible: true,

                valid: true,

                reason: "cabin-and-membership",

                basis: "Travel class and membership",

                title: "You're eligible.",

                description:

                    "Your " +

                    CABIN_NAMES[details.cabin] +

                    " ticket and " +

                    MEMBERSHIP_NAMES[details.membership] +

                    " membership both qualify you for " +
                    "complimentary access to Velora Lounge " +
                    "before your eligible international " +
                    "departure from Kuala Lumpur.",

                icon: "check-circle",

                link: "#lounge-location",

                linkText: "View lounge information"

            };

        }


        /* -------------------------------------------------
           06H. Cabin-based eligibility
           ------------------------------------------------- */

        if (cabinEligible) {

            return {

                eligible: true,

                valid: true,

                reason: "cabin-eligible",

                basis: "Travel class",

                title: "You're eligible.",

                description:

                    "Your " +

                    CABIN_NAMES[details.cabin] +

                    " ticket includes complimentary access " +
                    "to Velora Lounge before your eligible " +
                    "international departure from " +
                    "Kuala Lumpur. No additional lounge " +
                    "payment is required.",

                icon: "check-circle",

                link: "#lounge-location",

                linkText: "View lounge information"

            };

        }


        /* -------------------------------------------------
           06I. Membership-based eligibility
           ------------------------------------------------- */

        if (membershipEligible) {

            return {

                eligible: true,

                valid: true,

                reason: "membership-eligible",

                basis: "Membership privileges",

                title: "You're eligible.",

                description:

                    "Your " +

                    MEMBERSHIP_NAMES[details.membership] +

                    " membership includes complimentary " +
                    "access to Velora Lounge on eligible " +
                    "international departures from " +
                    "Kuala Lumpur, regardless of your " +
                    "booked cabin class.",

                icon: "award",

                link: "#lounge-location",

                linkText: "View lounge information"

            };

        }


        /* -------------------------------------------------
           06J. No qualifying privileges
           ------------------------------------------------- */

        return {

            eligible: false,

            valid: true,

            reason: "privileges-not-included",

            basis: "No qualifying privileges",

            title: "Lounge access is not included.",

            description:

                "Your selected travel class and membership " +
                "tier do not currently include complimentary " +
                "lounge access. Consider travelling in " +
                "Business Class or First Class, or explore " +
                "Horizon Gold and Platinum membership " +
                "privileges for future journeys.",

            icon: "info",

            link: "membership-tiers.html",

            linkText: "Explore Horizon membership benefits"

        };

    }


    /* =====================================================
       07. DISPLAY ELIGIBILITY RESULT
       ===================================================== */

    function renderEligibility(details, result) {

        const resultCard = $("lounge-result-card");

        const resultLink = $("lounge-result-link");


        if (!resultCard || !resultLink) {

            return;

        }


        /* Remove previous result states */

        resultCard.classList.remove(

            "is-eligible",

            "is-ineligible"

        );


        /* Apply current result state */

        resultCard.classList.add(

            result.eligible

                ? "is-eligible"

                : "is-ineligible"

        );


        /* Result heading and explanation */

        setText(

            "lounge-result-label",

            result.eligible

                ? "COMPLIMENTARY LOUNGE ACCESS"

                : "LOUNGE ACCESS INFORMATION"

        );


        setText(

            "lounge-result-title",

            result.title

        );


        setText(

            "lounge-result-description",

            result.description

        );


        setIcon(

            "lounge-result-icon-use",

            result.icon

        );


        /* Personalised travel information */

        setText(

            "lounge-result-airport",

            AIRPORT_NAMES[details.airport] || "Not selected"

        );


        setText(

            "lounge-result-cabin",

            CABIN_NAMES[details.cabin] || "Not selected"

        );


        setText(

            "lounge-result-membership",

            MEMBERSHIP_NAMES[details.membership] || "Not selected"

        );


        setText(

            "lounge-result-basis",

            result.basis

        );


        /* Complimentary benefits */

        setHidden(

            "lounge-result-benefits",

            !result.eligible

        );


        /* Recommended next action */

        resultLink.setAttribute(

            "href",

            result.link

        );


        setText(

            "lounge-result-link-text",

            result.linkText

        );


        /* Reveal result */

        setHidden(

            "lounge-result-placeholder",

            true

        );


        setHidden(

            "lounge-result-content",

            false

        );


        /* Scroll to result on mobile */

        if (window.matchMedia("(max-width: 767px)").matches) {

            const reducedMotion = window.matchMedia(

                "(prefers-reduced-motion: reduce)"

            ).matches;


            resultCard.scrollIntoView({

                behavior: reducedMotion ? "auto" : "smooth",

                block: "center"

            });

        }

    }


    /* =====================================================
       08. RESET ELIGIBILITY RESULT
       ===================================================== */

    function resetEligibilityResult() {

        const resultCard = $("lounge-result-card");

        const resultLink = $("lounge-result-link");


        if (resultCard) {

            resultCard.classList.remove(

                "is-eligible",

                "is-ineligible"

            );

        }


        setHidden(

            "lounge-result-content",

            true

        );


        setHidden(

            "lounge-result-placeholder",

            false

        );


        setHidden(

            "lounge-result-benefits",

            true

        );


        setText(

            "lounge-result-label",

            "ACCESS INFORMATION"

        );


        setText(

            "lounge-result-title",

            "Lounge eligibility"

        );


        setText(

            "lounge-result-description",

            ""

        );


        setText(

            "lounge-result-airport",

            "—"

        );


        setText(

            "lounge-result-cabin",

            "—"

        );


        setText(

            "lounge-result-membership",

            "—"

        );


        setText(

            "lounge-result-basis",

            "—"

        );


        setIcon(

            "lounge-result-icon-use",

            "check-circle"

        );


        if (resultLink) {

            resultLink.setAttribute(

                "href",

                "#lounge-location"

            );

        }


        setText(

            "lounge-result-link-text",

            "View lounge information"

        );

    }


    /* =====================================================
       09. INITIALISE ACCESS CHECKER
       ===================================================== */

    function initialiseAccessChecker() {

        const form = $("lounge-access-form");


        if (!form) {

            return;

        }


        const requiredElements = [

            "lounge-airport",

            "lounge-cabin",

            "lounge-membership",

            "lounge-journey",

            "lounge-velora-flight",

            "lounge-result-card",

            "lounge-result-placeholder",

            "lounge-result-content",

            "lounge-result-link"

        ];


        const missingElements = requiredElements.filter(

            id => !$(id)

        );


        if (missingElements.length > 0) {

            console.error(

                "Velora Lounge: Missing required elements.",

                missingElements

            );

            return;

        }


        /* -------------------------------------------------
           09A. Form submission
           ------------------------------------------------- */

        form.addEventListener("submit", function (event) {

            event.preventDefault();


            if (!form.checkValidity()) {

                form.reportValidity();

                return;

            }


            const details = getTravelDetails();


            const result = evaluateEligibility(details);


            renderEligibility(

                details,

                result

            );

        });


        /* -------------------------------------------------
           09B. Form reset
           ------------------------------------------------- */

        form.addEventListener("reset", function () {

            resetEligibilityResult();

        });


        /* -------------------------------------------------
           09C. Clear outdated results
           ------------------------------------------------- */

        form.addEventListener("change", function () {

            resetEligibilityResult();

        });


        /* Establish initial result state */

        resetEligibilityResult();

    }


    /* =====================================================
       10. HERO ACCESS CHECKER LINK
       ===================================================== */

    function initialiseHeroAccessLink() {

        const heroLink = document.querySelector(

            '.lounge-hero a[href="#lounge-access"]'

        );


        if (!heroLink) {

            return;

        }


        /*
         * The hero button is labelled "Check lounge access".
         * Direct it to the interactive checker instead of
         * the general eligibility overview.
         */

        heroLink.setAttribute(

            "href",

            "#lounge-checker"

        );

    }


    /* =====================================================
       11. FREQUENTLY ASKED QUESTIONS
       ===================================================== */

    function initialiseFAQ() {

        const faqItems = Array.from(

            document.querySelectorAll(

                ".experience-faq"

            )

        );


        if (faqItems.length === 0) {

            return;

        }


        faqItems.forEach(function (item) {

            item.addEventListener("toggle", function () {

                if (!item.open) {

                    return;

                }


                faqItems.forEach(function (otherItem) {

                    if (

                        otherItem !== item &&

                        otherItem.open

                    ) {

                        otherItem.open = false;

                    }

                });

            });

        });

    }


    /* =====================================================
       12. EXPERIENCE NAVIGATION
       ===================================================== */

    function initialiseExperienceNavigation() {

        const navigation = document.querySelector(

            ".experience-navigation-inner"

        );


        if (!navigation) {

            return;

        }


        const activeLink = navigation.querySelector(

            ".experience-navigation-link.is-active"

        );


        if (!activeLink) {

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


        const targetScroll =

            navigation.scrollLeft +

            activeRect.left -

            navigationRect.left -

            (

                navigation.clientWidth -

                activeLink.clientWidth

            ) / 2;


        navigation.scrollLeft = Math.max(

            0,

            targetScroll

        );

    }


    /* =====================================================
       13. PAGE INITIALISATION
       ===================================================== */

    function initialise() {

        if (

            document.body.dataset.experience !== "lounge"

        ) {

            return;

        }


        initialiseAccessChecker();

        initialiseHeroAccessLink();

        initialiseFAQ();

        initialiseExperienceNavigation();

    }


    /* =====================================================
       14. PUBLIC ELIGIBILITY API
       ===================================================== */

    /*
     * Exposes the eligibility rules for future integration
     * with the Velora Horizon membership section.
     *
     * This API is informational only. It does not verify
     * real bookings, membership accounts or lounge access.
     */

    window.VeloraLounge = Object.freeze({

        evaluateEligibility: evaluateEligibility,

        getConfiguration: function () {

            return {

                airport: CONFIG.airport,

                airportName: CONFIG.airportName,

                terminal: CONFIG.terminal,

                operatingHours: CONFIG.operatingHours,

                eligibleCabins: [

                    ...CONFIG.eligibleCabins

                ],

                eligibleMemberships: [

                    ...CONFIG.eligibleMemberships

                ],

                eligibleJourneys: [

                    ...CONFIG.eligibleJourneys

                ],

                simulation: CONFIG.simulation

            };

        }

    });


    /* =====================================================
       15. START CONTROLLER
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
   END OF VELORA LOUNGE CONTROLLER
   ========================================================= */
