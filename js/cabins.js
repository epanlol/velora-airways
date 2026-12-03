
/* ==================================================
   VELORA AIRWAYS
   Shared Cabin Experience Controller

   Economy
   Premium Economy
   Business Class
   First Class
   ================================================== */

document.addEventListener("DOMContentLoaded", () => {

    "use strict";


    /* 01. CONFIGURATION
       ============================================== */

    const CONFIG = {

        faresURL: "data/fares.json",

        aircraftURL: "data/aircraft.json",

        aircraftImagePath: "assets/images/aircraft/",

        bookingURL: "book.html",

        aircraftDetailsURL: "aircraft.html"

    };


    const CABIN_NAMES = {

        economy: "Economy Class",

        "premium-economy": "Premium Economy",

        business: "Business Class",

        first: "First Class"

    };


    const AIRCRAFT_IMAGES = {

        "b737-max8": "b737-max8.webp",

        "a321neo": "a321neo.webp",

        "a330-900neo": "a330-900neo.webp",

        "b787-9": "b787-9.webp",

        "b777-300er": "b777-300er.webp",

        "a350-1000": "a350-1000.webp"

    };


    const AIRCRAFT_ORDER = [

        "b737-max8",

        "a321neo",

        "a330-900neo",

        "b787-9",

        "b777-300er",

        "a350-1000"

    ];


    const PACKAGE_ORDER = [

        "essential",

        "comfort",

        "flex"

    ];


    /* 02. APPLICATION STATE
       ============================================== */

    const requestedCabin = document.body.dataset.cabin;


    if (

        !Object.prototype.hasOwnProperty.call(

            CABIN_NAMES,

            requestedCabin

        )

    ) {

        return;

    }


    const state = {

        cabin: requestedCabin,

        fares: null,

        aircraft: [],

        faresReady: false,

        aircraftReady: false,

        aircraftLoading: false

    };


    /* 03. DOM UTILITIES
       ============================================== */

    const $ = id => document.getElementById(id);


    function setText(element, value) {

        if (element) {

            element.textContent = value ?? "";

        }

    }


    function setCabinValue(field, value) {

        document.querySelectorAll(

            `[data-cabin-value="${field}"]`

        ).forEach(element => {

            setText(element, value);

        });

    }


    function getField(root, field) {

        return root.querySelector(

            `[data-field="${field}"]`

        );

    }


    function setField(root, field, value) {

        setText(

            getField(root, field),

            value

        );

    }


    function setFareValue(card, field, value) {

        card.querySelectorAll(

            `[data-fare-value="${field}"]`

        ).forEach(element => {

            setText(element, value);

        });

    }


    function setFareRestriction(card, field, restricted) {

        card.querySelectorAll(

            `[data-fare-value="${field}"]`

        ).forEach(element => {

            element.classList.toggle(

                "is-restricted",

                Boolean(restricted)

            );

        });

    }


    /* 04. DATABASE UTILITIES
       ============================================== */

    async function fetchJSON(url) {

        const response = await fetch(url);

        if (!response.ok) {

            throw new Error(

                `Unable to load ${url}`

            );

        }

        return response.json();

    }


    function getCabinConfiguration() {

        return state.fares?.cabinClasses?.[state.cabin]

            || null;

    }


    function getFarePackage(packageId) {

        return state.fares?.farePackages?.[packageId]

            || null;

    }


    function getCabinName() {

        return CABIN_NAMES[state.cabin];

    }


    /* 05. FORMAT UTILITIES
       ============================================== */

    function formatNumber(value) {

        if (

            value == null ||

            !Number.isFinite(Number(value))

        ) {

            return "—";

        }


        return new Intl.NumberFormat(

            "en-MY"

        ).format(Number(value));

    }


    function formatWeight(value) {

        return `${formatNumber(value)} kg`;

    }


    function formatPercentage(value) {

        const number = Number(value);


        if (

            value == null ||

            !Number.isFinite(number)

        ) {

            return "—";

        }


        return `${Math.round(number * 100)}%`;

    }


    /* 06. BOOKING LINKS
       ============================================== */

    function createBookingURL(packageId = null) {

        const params = new URLSearchParams({

            cabin: state.cabin

        });


        if (

            packageId &&

            PACKAGE_ORDER.includes(packageId)

        ) {

            params.set(

                "fare",

                packageId

            );

        }


        return `${CONFIG.bookingURL}?${params.toString()}`;

    }


    function createAircraftURL(aircraftId) {

        return (

            CONFIG.aircraftDetailsURL +

            "?id=" +

            encodeURIComponent(aircraftId)

        );

    }


    /* 07. BAGGAGE CALCULATIONS
       ============================================== */

    function getCabinBaggage() {

        const cabin = getCabinConfiguration();


        return Number(

            cabin?.cabinBaggageKg

        );

    }


    function getCheckedBaggage(packageId) {

        const cabin = getCabinConfiguration();

        const farePackage = getFarePackage(packageId);


        if (!cabin || !farePackage) {

            return null;

        }


        const base = Number(

            cabin.checkedBaggageKg

        );


        const additional = Number(

            farePackage.additionalBaggageKg ?? 0

        );


        if (

            !Number.isFinite(base) ||

            !Number.isFinite(additional)

        ) {

            return null;

        }


        return base + additional;

    }


    function getCheckedBaggageRange() {

        const allowances = PACKAGE_ORDER

            .map(packageId => {

                return getCheckedBaggage(packageId);

            })

            .filter(value => {

                return (

                    value !== null &&

                    Number.isFinite(value)

                );

            });


        if (!allowances.length) {

            return null;

        }


        return {

            minimum: Math.min(...allowances),

            maximum: Math.max(...allowances)

        };

    }


    /* 08. SEAT SELECTION BENEFITS
       ============================================== */

    function getSeatBenefit(packageId) {

        const cabin = getCabinConfiguration();

        const farePackage = getFarePackage(packageId);


        if (!cabin || !farePackage) {

            return {

                label: "Subject to fare conditions",

                restricted: false

            };

        }


        const standardSeatFree =

            cabin.standardSeatFee != null &&

            Number(cabin.standardSeatFee) === 0;


        const preferredSeatFree =

            cabin.preferredSeatFee != null &&

            Number(cabin.preferredSeatFee) === 0;


        if (

            preferredSeatFree ||

            farePackage.preferredSeatIncluded === true

        ) {

            return {

                label: "Free preferred seat selection",

                restricted: false

            };

        }


        if (

            standardSeatFree ||

            farePackage.standardSeatIncluded === true

        ) {

            return {

                label: "Free standard seat selection",

                restricted: false

            };

        }


        return {

            label: "Paid seat selection",

            restricted: true

        };

    }


    /* 09. FLIGHT CHANGE BENEFITS
       ============================================== */

    function getChangeBenefit(packageId) {

        const farePackage = getFarePackage(packageId);


        if (!farePackage) {

            return {

                label: "Subject to fare conditions",

                restricted: false

            };

        }


        if (farePackage.changesAllowed === false) {

            return {

                label: "Flight changes not permitted",

                restricted: true

            };

        }


        const multiplier = Number(

            farePackage.changeFeeMultiplier

        );


        if (

            farePackage.changeFeeMultiplier != null &&

            multiplier === 0

        ) {

            return {

                label: "No change fee",

                restricted: false

            };

        }


        if (

            farePackage.changeFeeMultiplier != null &&

            multiplier > 0 &&

            multiplier < 1

        ) {

            return {

                label: "Reduced change fee",

                restricted: false

            };

        }


        return {

            label: "Standard change fee",

            restricted: true

        };

    }


    /* 10. REFUND BENEFITS
       ============================================== */

    function getRefundBenefit(packageId) {

        const farePackage = getFarePackage(packageId);


        if (!farePackage) {

            return {

                label: "Subject to fare conditions",

                restricted: false

            };

        }


        if (farePackage.refundable !== true) {

            return {

                label: "Non-refundable fare",

                restricted: true

            };

        }


        if (

            farePackage.refundFeeMultiplier != null &&

            Number(farePackage.refundFeeMultiplier) === 0

        ) {

            return {

                label: "Refundable fare",

                restricted: false

            };

        }


        return {

            label: "Refundable with a fee",

            restricted: false

        };

    }


    /* 11. HORIZON POINTS BENEFITS
       ============================================== */

    function getPointsBenefit(packageId) {

        const farePackage = getFarePackage(packageId);


        if (!farePackage) {

            return "Horizon points on eligible fares";

        }


        return (

            formatPercentage(

                farePackage.pointsMultiplier

            ) +

            " Horizon points"

        );

    }


    /* 12. UPDATE CABIN BENEFITS
       ============================================== */

    function renderCabinBenefits() {

        const cabin = getCabinConfiguration();


        if (!cabin) {

            return;

        }


        const cabinBaggage = getCabinBaggage();

        const checkedRange = getCheckedBaggageRange();


        setCabinValue(

            "name",

            getCabinName()

        );


        if (Number.isFinite(cabinBaggage)) {

            setCabinValue(

                "cabin-baggage",

                formatWeight(cabinBaggage)

            );

        }


        if (checkedRange) {

            setCabinValue(

                "checked-baggage",

                formatWeight(checkedRange.minimum)

            );


            const rangeText =

                checkedRange.minimum === checkedRange.maximum

                    ? formatWeight(checkedRange.minimum)

                    : `${checkedRange.minimum}–${checkedRange.maximum} kg`;


            setCabinValue(

                "checked-baggage-range",

                rangeText

            );

        }


        setCabinValue(

            "priority-check-in",

            cabin.priorityCheckIn

                ? "Included"

                : "Not included as standard"

        );


        setCabinValue(

            "priority-boarding",

            cabin.priorityBoarding

                ? "Included"

                : "Not included as standard"

        );


        setCabinValue(

            "lounge-access",

            cabin.loungeAccess

                ? "Complimentary access"

                : "Not included as standard"

        );


        setCabinValue(

            "meal-service",

            cabin.mealIncluded

                ? "Complimentary meal service"

                : "Subject to flight conditions"

        );

    }


    /* 13. UPDATE INDIVIDUAL FARE CARDS
       ============================================== */

    function renderFareCard(card) {

        const packageId = card.dataset.farePackage;


        const farePackage = getFarePackage(packageId);

        const cabin = getCabinConfiguration();


        if (!farePackage || !cabin) {

            return;

        }


        const baggage = getCheckedBaggage(packageId);

        const cabinBaggage = getCabinBaggage();


        if (baggage !== null) {

            setFareValue(

                card,

                "baggage",

                formatWeight(baggage)

            );

        }


        if (Number.isFinite(cabinBaggage)) {

            setFareValue(

                card,

                "cabin-baggage",

                `${formatWeight(cabinBaggage)} cabin baggage`

            );

        }


        const seat = getSeatBenefit(packageId);


        setFareValue(

            card,

            "seat",

            seat.label

        );


        setFareRestriction(

            card,

            "seat",

            seat.restricted

        );


        const change = getChangeBenefit(packageId);


        setFareValue(

            card,

            "change",

            change.label

        );


        setFareRestriction(

            card,

            "change",

            change.restricted

        );


        const refund = getRefundBenefit(packageId);


        setFareValue(

            card,

            "refund",

            refund.label

        );


        setFareRestriction(

            card,

            "refund",

            refund.restricted

        );


        setFareValue(

            card,

            "points",

            getPointsBenefit(packageId)

        );


        setFareValue(

            card,

            "priority-boarding",

            cabin.priorityBoarding

                ? "Priority boarding included"

                : "Standard boarding"

        );


        setFareValue(

            card,

            "priority-check-in",

            cabin.priorityCheckIn

                ? "Priority check-in included"

                : "Standard check-in"

        );


        setFareValue(

            card,

            "lounge",

            cabin.loungeAccess

                ? "Complimentary lounge access"

                : "Lounge access not included"

        );


        setFareRestriction(

            card,

            "lounge",

            !cabin.loungeAccess

        );


        card.querySelectorAll(

            "[data-fare-book]"

        ).forEach(link => {

            link.href = createBookingURL(packageId);


            link.setAttribute(

                "aria-label",

                `Choose ${farePackage.name || packageId} fare in ${getCabinName()}`

            );

        });

    }


    /* 14. RENDER ALL FARE PACKAGES
       ============================================== */

    function renderFarePackages() {

        document.querySelectorAll(

            "[data-fare-package]"

        ).forEach(card => {

            renderFareCard(card);

        });

    }


    /* 15. FARE DATABASE INITIALISATION
       ============================================== */

    async function initialiseFares() {

        try {

            const fares = await fetchJSON(

                CONFIG.faresURL

            );


            if (

                !fares?.cabinClasses?.[state.cabin] ||

                !fares?.farePackages ||

                !PACKAGE_ORDER.every(

                    id => fares.farePackages[id]

                )

            ) {

                throw new Error(

                    "Invalid cabin fare configuration."

                );

            }


            state.fares = fares;

            state.faresReady = true;


            renderCabinBenefits();

            renderFarePackages();


        } catch (error) {

            state.faresReady = false;


            console.warn(

                "Velora Airways cabin fares:",

                error

            );


            /*
               Static HTML fare information remains
               available if the database cannot load.
            */

        }

    }


    /* 16. AIRCRAFT CABIN UTILITIES
       ============================================== */

    function getAircraftCabin(aircraft) {

        if (Array.isArray(aircraft.cabins)) {

            return aircraft.cabins.find(cabin => {

                return cabin.id === state.cabin;

            }) || null;

        }


        if (

            aircraft.cabins &&

            typeof aircraft.cabins === "object"

        ) {

            return aircraft.cabins[state.cabin]

                || null;

        }


        return null;

    }


    function getAvailableAircraft() {

        return state.aircraft

            .filter(aircraft => {

                const cabin = getAircraftCabin(aircraft);


                return (

                    cabin &&

                    Number(cabin.seats) > 0

                );

            })

            .sort((first, second) => {

                const firstIndex = AIRCRAFT_ORDER.indexOf(

                    first.id

                );


                const secondIndex = AIRCRAFT_ORDER.indexOf(

                    second.id

                );


                return (

                    (firstIndex < 0 ? 999 : firstIndex) -

                    (secondIndex < 0 ? 999 : secondIndex)

                );

            });

    }


    function getAircraftCategory(aircraft) {

        if (aircraft.id === "a350-1000") {

            return "Flagship aircraft";

        }


        if (

            aircraft.id === "b737-max8" ||

            aircraft.id === "a321neo"

        ) {

            return "Narrow-body aircraft";

        }


        return "Wide-body aircraft";

    }


    /* 17. AIRCRAFT IMAGE HANDLING
       ============================================== */

    function renderAircraftImage(card, aircraft) {

        const image = getField(

            card,

            "image"

        );


        const placeholder = getField(

            card,

            "placeholder"

        );


        if (!image || !placeholder) {

            return;

        }


        image.hidden = true;

        placeholder.hidden = false;


        const filename = AIRCRAFT_IMAGES[aircraft.id];


        if (!filename) {

            return;

        }


        image.alt =

            `Illustrative photograph of ${aircraft.name}`;


        image.addEventListener(

            "load",

            () => {

                image.hidden = false;

                placeholder.hidden = true;

            },

            { once: true }

        );


        image.addEventListener(

            "error",

            () => {

                image.hidden = true;

                placeholder.hidden = false;

            },

            { once: true }

        );


        image.src =

            CONFIG.aircraftImagePath +

            filename;


        /*
           Reveal the image so native lazy loading
           can operate normally. The placeholder
           remains visible until loading succeeds.
        */

        image.hidden = false;


        if (

            image.complete &&

            image.naturalWidth > 0

        ) {

            placeholder.hidden = true;

        }

    }


    /* 18. CREATE AIRCRAFT CARD
       ============================================== */

    function createAircraftCard(aircraft) {

        const template = $("cabin-aircraft-template");


        if (!template?.content?.firstElementChild) {

            throw new Error(

                "Aircraft card template is missing."

            );

        }


        const card = template

            .content

            .firstElementChild

            .cloneNode(true);


        const cabin = getAircraftCabin(aircraft);


        card.dataset.aircraftId = aircraft.id;


        setField(

            card,

            "category",

            getAircraftCategory(aircraft)

        );


        setField(

            card,

            "name",

            aircraft.name

        );


        setField(

            card,

            "cabin-seats",

            formatNumber(cabin.seats)

        );


        setField(

            card,

            "fleet-count",

            formatNumber(aircraft.fleetCount)

        );


        setField(

            card,

            "total-seats",

            formatNumber(aircraft.totalSeats)

        );


        renderAircraftImage(

            card,

            aircraft

        );


        const link = getField(card, "link");


        if (link) {

            link.href = createAircraftURL(

                aircraft.id

            );


            link.setAttribute(

                "aria-label",

                `Explore ${aircraft.name} aircraft details`

            );

        }


        return card;

    }


    /* 19. AIRCRAFT STATISTICS
       ============================================== */

    function renderAircraftStatistics(aircraftList) {

        const fleetCount = aircraftList.reduce(

            (total, aircraft) => {

                const count = Number(

                    aircraft.fleetCount

                );


                return total +

                    (Number.isFinite(count) ? count : 0);

            },

            0

        );


        const totalCabinSeats = aircraftList.reduce(

            (total, aircraft) => {

                const cabin = getAircraftCabin(aircraft);


                const seats = Number(cabin?.seats);

                const count = Number(aircraft.fleetCount);


                if (

                    !Number.isFinite(seats) ||

                    !Number.isFinite(count)

                ) {

                    return total;

                }


                return total + (seats * count);

            },

            0

        );


        setCabinValue(

            "aircraft-types",

            formatNumber(aircraftList.length)

        );


        setCabinValue(

            "fleet-count",

            formatNumber(fleetCount)

        );


        setCabinValue(

            "total-cabin-seats",

            formatNumber(totalCabinSeats)

        );

    }


    /* 20. RENDER AIRCRAFT GRID
       ============================================== */

    function renderAircraft() {

        const grid = $("cabin-aircraft-grid");


        if (!grid) {

            return;

        }


        const aircraftList = getAvailableAircraft();


        if (!aircraftList.length) {

            throw new Error(

                "No aircraft available for this cabin class."

            );

        }


        const fragment =

            document.createDocumentFragment();


        aircraftList.forEach(aircraft => {

            fragment.appendChild(

                createAircraftCard(aircraft)

            );

        });


        grid.replaceChildren(fragment);


        renderAircraftStatistics(aircraftList);

    }


    /* 21. AIRCRAFT LOADING STATE
       ============================================== */

    function showAircraftLoading() {

        state.aircraftLoading = true;


        const loading = $("cabin-aircraft-loading");

        const error = $("cabin-aircraft-error");

        const grid = $("cabin-aircraft-grid");


        if (loading) {

            loading.hidden = false;

        }


        if (error) {

            error.hidden = true;

        }


        if (grid) {

            grid.hidden = true;

            grid.setAttribute("aria-busy", "true");

        }

    }


    /* 22. AIRCRAFT SUCCESS STATE
       ============================================== */

    function showAircraftSuccess() {

        state.aircraftLoading = false;

        state.aircraftReady = true;


        const loading = $("cabin-aircraft-loading");

        const error = $("cabin-aircraft-error");

        const grid = $("cabin-aircraft-grid");


        if (loading) {

            loading.hidden = true;

        }


        if (error) {

            error.hidden = true;

        }


        if (grid) {

            grid.hidden = false;

            grid.setAttribute("aria-busy", "false");

        }

    }


    /* 23. AIRCRAFT ERROR STATE
       ============================================== */

    function showAircraftError(error) {

        state.aircraftLoading = false;

        state.aircraftReady = false;


        const loading = $("cabin-aircraft-loading");

        const errorPanel = $("cabin-aircraft-error");

        const grid = $("cabin-aircraft-grid");


        if (loading) {

            loading.hidden = true;

        }


        if (grid) {

            grid.hidden = true;

            grid.setAttribute("aria-busy", "false");

        }


        if (errorPanel) {

            errorPanel.hidden = false;

        }


        console.error(

            "Velora Airways cabin aircraft:",

            error

        );

    }


    /* 24. AIRCRAFT DATABASE INITIALISATION
       ============================================== */

    async function initialiseAircraft() {

        if (

            state.aircraftLoading ||

            !$("cabin-aircraft-grid")

        ) {

            return;

        }


        showAircraftLoading();


        try {

            const aircraft = await fetchJSON(

                CONFIG.aircraftURL

            );


            if (

                !Array.isArray(aircraft) ||

                !aircraft.length

            ) {

                throw new Error(

                    "Invalid aircraft database."

                );

            }


            state.aircraft = aircraft;


            renderAircraft();

            showAircraftSuccess();


        } catch (error) {

            showAircraftError(error);

        }

    }


    /* 25. CABIN NAVIGATION
       ============================================== */

    function initialiseCabinNavigation() {

        const navigation = document.querySelector(

            ".cabin-navigation-inner"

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


        /*
           Keep the selected cabin visible when
           the navigation becomes horizontally
           scrollable on mobile devices.
        */

        function positionActiveLink() {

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


            const target =

                navigation.scrollLeft +

                linkRect.left -

                navigationRect.left -

                (navigation.clientWidth - linkRect.width) / 2;


            navigation.scrollLeft = Math.max(

                0,

                target

            );

        }


        positionActiveLink();

        window.addEventListener(

            "resize",

            positionActiveLink,

            { passive: true }

        );

    }


    /* 26. FAQ ACCESSIBILITY
       ============================================== */

    function initialiseFAQs() {

        const questions = document.querySelectorAll(

            ".cabin-faq"

        );


        questions.forEach(question => {

            question.addEventListener(

                "toggle",

                () => {

                    question.classList.toggle(

                        "is-open",

                        question.open

                    );

                }

            );

        });


        /*
           Native details and summary elements
           retain their built-in keyboard support.
           Multiple answers may remain open.
        */

    }


    /* 27. BOOKING BUTTON SYNCHRONISATION
       ============================================== */

    function initialiseBookingLinks() {

        document.querySelectorAll(

            "[data-cabin-book]"

        ).forEach(link => {

            link.href = createBookingURL();

        });


        document.querySelectorAll(

            "[data-fare-package]"

        ).forEach(card => {

            const packageId = card.dataset.farePackage;


            card.querySelectorAll(

                "[data-fare-book]"

            ).forEach(link => {

                link.href = createBookingURL(packageId);

            });

        });

    }


    /* 28. EVENT LISTENERS
       ============================================== */

    function initialiseControls() {

        const retryButton = $("cabin-aircraft-retry");


        if (retryButton) {

            retryButton.addEventListener(

                "click",

                initialiseAircraft

            );

        }


        initialiseCabinNavigation();

        initialiseFAQs();

        initialiseBookingLinks();

    }


    /* 29. APPLICATION INITIALISATION
       ============================================== */

    async function initialiseCabinPage() {

        initialiseControls();


        /*
           Fare and aircraft databases load
           independently so a failure in one
           does not disable the other.
        */

        await Promise.allSettled([

            initialiseFares(),

            initialiseAircraft()

        ]);

    }


    /* 30. START APPLICATION
       ============================================== */

    initialiseCabinPage();

});
