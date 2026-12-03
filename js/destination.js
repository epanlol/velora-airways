
/* ==================================================
   VELORA AIRWAYS
   Dynamic Destination Details
   ================================================== */

document.addEventListener("DOMContentLoaded", () => {

    "use strict";


    /* 01. CONFIGURATION
       ============================================== */

    const CONFIG = Object.freeze({

        airportsURL: "data/airports.json",
        destinationsURL: "data/destinations.json",
        faresURL: "data/fares.json",
        flightsURL: "data/flights.json",
        aircraftURL: "data/aircraft.json",

        imageDirectory: "assets/images/destinations/",

        hub: "KUL",
        currency: "MYR",
        relatedLimit: 3,
        clockInterval: 1000

    });


    const DESTINATION_IMAGES = {

        NRT: "tokyo.webp",
        LHR: "london.webp",
        DXB: "dubai.webp",
        SYD: "sydney.webp",
        ICN: "seoul.webp",
        SIN: "singapore.webp"

    };


    const CABIN_NAMES = {

        economy: "Economy",

        "premium-economy": "Premium Economy",

        business: "Business",

        first: "First Class"

    };


    const CABIN_ORDER = [

        "economy",
        "premium-economy",
        "business",
        "first"

    ];


    const REGION_LABELS = {

        Domestic: "Malaysia",

        "Southeast Asia": "Southeast Asia",

        "East Asia": "East Asia",

        "South Asia": "South Asia",

        "Middle East": "Middle East",

        Oceania: "Oceania",

        Europe: "Europe"

    };


    const state = {

        airports: [],
        destinations: {},
        fares: {},
        flights: [],
        aircraft: [],

        airport: null,
        guide: null,

        clockTimer: null

    };


    /* 02. GENERAL UTILITIES
       ============================================== */

    const $ = id => document.getElementById(id);


    function setText(id, value) {

        const element = $(id);

        if (element) {

            element.textContent = value ?? "";

        }

    }


    function setField(root, name, value) {

        const element = root.querySelector(

            `[data-field="${name}"]`

        );

        if (element) {

            element.textContent = value ?? "";

        }

    }


    function getField(root, name) {

        return root.querySelector(

            `[data-field="${name}"]`

        );

    }


    function cloneTemplate(id) {

        const template = $(id);

        if (!template || !template.content.firstElementChild) {

            throw new Error(

                `Missing template: ${id}`

            );

        }

        return template.content

            .firstElementChild

            .cloneNode(true);

    }


    function getRegionLabel(region) {

        return REGION_LABELS[region] || region;

    }


    function getDestinationCode() {

        const params = new URLSearchParams(

            window.location.search

        );

        return String(params.get("code") || "")

            .trim()

            .toUpperCase();

    }


    function getDestinationImage(code) {

        const filename = DESTINATION_IMAGES[code];

        return filename

            ? CONFIG.imageDirectory + filename

            : null;

    }


    function getDestinationURL(code) {

        const params = new URLSearchParams({

            code: code

        });

        return `destination.html?${params.toString()}`;

    }


    function getBookingURL(code) {

        const params = new URLSearchParams({

            origin: CONFIG.hub,

            destination: code,

            trip: "return",

            cabin: "economy",

            passengers: "1"

        });

        return `book.html?${params.toString()}`;

    }


    function formatMoney(amount) {

        if (

            amount === null ||

            amount === undefined ||

            !Number.isFinite(Number(amount))

        ) {

            return "View fares";

        }

        return new Intl.NumberFormat("en-MY", {

            style: "currency",

            currency: CONFIG.currency,

            currencyDisplay: "code",

            minimumFractionDigits: 2,

            maximumFractionDigits: 2

        }).format(Number(amount));

    }


    function formatDuration(minutes) {

        const total = Math.round(Number(minutes));

        if (!Number.isFinite(total) || total <= 0) {

            return "Not available";

        }

        const hours = Math.floor(total / 60);

        const remainingMinutes = total % 60;

        const parts = [];

        if (hours > 0) {

            parts.push(`${hours}h`);

        }

        if (remainingMinutes > 0) {

            parts.push(`${remainingMinutes}m`);

        }

        return parts.join(" ");

    }


    function getRouteFare(code) {

        const fare = state.fares.routeFares?.[code];

        if (fare === undefined || fare === null) {

            return null;

        }

        const amount = Number(fare);

        return Number.isFinite(amount) && amount >= 0

            ? amount

            : null;

    }


    /* 03. DATABASE LOADING
       ============================================== */

    async function fetchJSON(url) {

        const response = await fetch(url);

        if (!response.ok) {

            throw new Error(

                `Unable to load ${url}.`

            );

        }

        return response.json();

    }


    async function loadDatabases() {

        const [

            airports,

            destinations,

            fares,

            flights,

            aircraft

        ] = await Promise.all([

            fetchJSON(CONFIG.airportsURL),

            fetchJSON(CONFIG.destinationsURL),

            fetchJSON(CONFIG.faresURL),

            fetchJSON(CONFIG.flightsURL),

            fetchJSON(CONFIG.aircraftURL)

        ]);


        if (

            !Array.isArray(airports) ||

            !Array.isArray(flights) ||

            !Array.isArray(aircraft) ||

            !destinations ||

            typeof destinations !== "object" ||

            Array.isArray(destinations) ||

            !fares?.routeFares

        ) {

            throw new Error(

                "One or more destination databases are invalid."

            );

        }


        state.airports = airports;

        state.destinations = destinations;

        state.fares = fares;

        state.flights = flights;

        state.aircraft = aircraft;

    }


    /* 04. DESTINATION VALIDATION
       ============================================== */

    function selectDestination(code) {

        if (!/^[A-Z]{3}$/.test(code)) {

            throw new Error(

                "Please select a valid destination from our destination directory."

            );

        }


        if (code === CONFIG.hub) {

            throw new Error(

                "Kuala Lumpur is our primary operating hub. Please select another destination from our network."

            );

        }


        const airport = state.airports.find(

            item => item.code === code

        );


        if (!airport) {

            throw new Error(

                "The requested destination is not part of our current network."

            );

        }


        const guide = state.destinations[code];


        if (!guide) {

            throw new Error(

                "A travel guide is not currently available for this destination."

            );

        }


        state.airport = airport;

        state.guide = guide;

    }


    /* 05. PAGE METADATA
       ============================================== */

    function updatePageMetadata() {

        const { airport, guide } = state;


        document.title =

            `${airport.city} | Destination Guide | Velora Airways`;


        const description = document.querySelector(

            'meta[name="description"]'

        );


        if (description) {

            description.setAttribute(

                "content",

                guide.introduction

            );

        }

    }


    /* 06. DESTINATION HERO
       ============================================== */

    function renderHero() {

        const { airport, guide } = state;


        setText(

            "destination-breadcrumb",

            airport.city

        );


        setText(

            "destination-hero-country",

            airport.country

        );


        setText(

            "destination-hero-region",

            getRegionLabel(airport.region)

        );


        setText(

            "destination-title",

            airport.city

        );


        setText(

            "destination-tagline",

            guide.tagline

        );


        setText(

            "destination-hero-code",

            airport.code

        );


        setText(

            "destination-hero-watermark",

            airport.code

        );


        const image = $("destination-hero-image");

        const placeholder = $("destination-hero-placeholder");

        const imageURL = getDestinationImage(airport.code);


        image.hidden = true;

        placeholder.hidden = false;


        if (imageURL) {

            image.addEventListener("load", () => {

                image.hidden = false;

                placeholder.hidden = true;

            }, { once: true });


            image.addEventListener("error", () => {

                image.hidden = true;

                placeholder.hidden = false;

            }, { once: true });


            image.alt = `Scenic view of ${airport.city}`;

            image.src = imageURL;

        }

    }


    /* 07. QUICK DESTINATION FACTS
       ============================================== */

    function renderQuickFacts() {

        const { airport, guide } = state;


        setText(

            "destination-fact-country",

            airport.country

        );


        setText(

            "destination-fact-currency",

            guide.currency

        );


        setText(

            "destination-fact-language",

            guide.language

        );

    }


    /* 08. LIVE DESTINATION CLOCK
       ============================================== */

    function startDestinationClock() {

        if (state.clockTimer !== null) {

            window.clearInterval(state.clockTimer);

            state.clockTimer = null;

        }


        const timezone = state.airport.timezone;


        if (!timezone) {

            setText(

                "destination-local-time",

                "Unavailable"

            );

            return;

        }


        try {

            const timeFormatter = new Intl.DateTimeFormat(

                "en-GB",

                {

                    timeZone: timezone,

                    hour: "2-digit",

                    minute: "2-digit",

                    second: "2-digit",

                    hourCycle: "h23"

                }

            );


            const dateFormatter = new Intl.DateTimeFormat(

                "en-GB",

                {

                    timeZone: timezone,

                    weekday: "short",

                    day: "numeric",

                    month: "short",

                    year: "numeric"

                }

            );


            function updateClock() {

                const now = new Date();


                setText(

                    "destination-local-time",

                    timeFormatter.format(now)

                );


                setText(

                    "destination-local-date",

                    dateFormatter.format(now)

                );

            }


            updateClock();


            state.clockTimer = window.setInterval(

                updateClock,

                CONFIG.clockInterval

            );


        } catch (error) {

            setText(

                "destination-local-time",

                "Unavailable"

            );


            setText(

                "destination-local-date",

                ""

            );


            console.warn(

                "Velora destination clock:",

                error

            );

        }

    }


    /* 09. DESTINATION OVERVIEW
       ============================================== */

    function renderOverview() {

        const { airport, guide } = state;


        setText(

            "destination-overview-title",

            `Welcome to ${airport.city}`

        );


        setText(

            "destination-introduction",

            guide.introduction

        );


        setText(

            "destination-best-time",

            guide.bestTime

        );


        const descriptionContainer = $(

            "destination-overview-description"

        );


        const descriptions = Array.isArray(guide.description)

            ? guide.description

            : [guide.description];


        const fragment = document.createDocumentFragment();


        descriptions.filter(Boolean).forEach(text => {

            const paragraph = document.createElement("p");

            paragraph.textContent = text;

            fragment.appendChild(paragraph);

        });


        descriptionContainer.replaceChildren(fragment);

    }


    /* 10. BOOKING PANEL
       ============================================== */

    function renderBookingPanel() {

        const { airport } = state;


        setText(

            "destination-booking-code",

            airport.code

        );


        setText(

            "destination-booking-city",

            airport.city

        );


        setText(

            "destination-starting-fare",

            formatMoney(getRouteFare(airport.code))

        );


        const bookingURL = getBookingURL(airport.code);


        const bookingLinkIDs = [

            "destination-hero-book",

            "destination-sidebar-book",

            "destination-flight-book",

            "destination-cta-book"

        ];


        bookingLinkIDs.forEach(id => {

            const link = $(id);


            if (link) {

                link.href = bookingURL;


                link.setAttribute(

                    "aria-label",

                    `Search flights from Kuala Lumpur to ${airport.city}`

                );

            }

        });

    }


    /* 11. DESTINATION HIGHLIGHTS
       ============================================== */

    function renderHighlights() {

        const { airport, guide } = state;


        setText(

            "destination-highlights-title",

            `Things to see and do in ${airport.city}`

        );


        setText(

            "destination-highlights-intro",

            `Discover memorable experiences and remarkable attractions in and around ${airport.city}.`

        );


        const container = $("destination-highlights");

        const fragment = document.createDocumentFragment();


        const highlights = Array.isArray(guide.highlights)

            ? guide.highlights

            : [];


        highlights.forEach((highlight, index) => {

            const card = cloneTemplate(

                "destination-highlight-template"

            );


            setField(

                card,

                "number",

                String(index + 1).padStart(2, "0")

            );


            setField(

                card,

                "category",

                highlight.category

            );


            setField(

                card,

                "title",

                highlight.title

            );


            setField(

                card,

                "description",

                highlight.description

            );


            fragment.appendChild(card);

        });


        container.replaceChildren(fragment);


        if (highlights.length === 0) {

            const message = document.createElement("p");

            message.className = "text-muted";

            message.textContent =

                "Travel highlights are currently unavailable.";


            container.appendChild(message);

        }

    }


    /* 12. FLIGHT SCHEDULE UTILITIES
       ============================================== */

    function getRouteFlights(code) {

        return state.flights.filter(flight =>

            flight.origin === CONFIG.hub &&

            flight.destination === code

        );

    }


    function getWeeklyFrequency(flights) {

        return flights.reduce((total, flight) => {

            if (!Array.isArray(flight.operatingDays)) {

                return total;

            }


            const validDays = flight.operatingDays

                .map(Number)

                .filter(day =>

                    Number.isInteger(day) &&

                    day >= 1 &&

                    day <= 7

                );


            const uniqueDays = new Set(validDays);


            return total + uniqueDays.size;

        }, 0);

    }


    function getRouteDuration(flights) {

        const durations = flights

            .map(flight => Number(flight.durationMinutes))

            .filter(duration =>

                Number.isFinite(duration) && duration > 0

            );


        if (durations.length === 0) {

            return "Not available";

        }


        const shortest = Math.min(...durations);

        const longest = Math.max(...durations);


        if (shortest === longest) {

            return formatDuration(shortest);

        }


        return (

            `${formatDuration(shortest)} – ` +

            `${formatDuration(longest)}`

        );

    }


    function getRouteAircraft(flights) {

        const aircraftIDs = [

            ...new Set(

                flights

                    .map(flight => flight.aircraftId)

                    .filter(Boolean)

            )

        ];


        const names = aircraftIDs.map(id => {

            const aircraft = state.aircraft.find(

                item => item.id === id

            );


            return aircraft?.name || id;

        });


        return names.length

            ? names.join(" · ")

            : "Not available";

    }


    function getRouteCabins(flights) {

        const availableCabins = new Set();


        flights.forEach(flight => {

            if (Array.isArray(flight.availableCabins)) {

                flight.availableCabins.forEach(cabin => {

                    availableCabins.add(cabin);

                });

            }

        });


        const cabins = CABIN_ORDER

            .filter(cabin => availableCabins.has(cabin))

            .map(cabin => CABIN_NAMES[cabin]);


        return cabins.length

            ? cabins.join(" · ")

            : "Not available";

    }


    /* 13. RENDER FLIGHT INFORMATION
       ============================================== */

    function renderFlightInformation() {

        const { airport } = state;


        const flights = getRouteFlights(airport.code);


        const weeklyFrequency = getWeeklyFrequency(flights);


        setText(

            "destination-flight-duration",

            getRouteDuration(flights)

        );


        setText(

            "destination-flight-frequency",

            weeklyFrequency > 0

                ? `${weeklyFrequency} per week`

                : "Not available"

        );


        setText(

            "destination-flight-aircraft",

            getRouteAircraft(flights)

        );


        setText(

            "destination-flight-cabins",

            getRouteCabins(flights)

        );

    }


    /* 14. AIRPORT INFORMATION
       ============================================== */

    function renderAirportInformation() {

        const { airport } = state;


        setText(

            "destination-airport-code",

            airport.code

        );


        setText(

            "destination-airport-title",

            airport.name

        );


        setText(

            "destination-airport-description",

            `Your Velora Airways journey to ${airport.city} arrives at ${airport.name} (${airport.code}). Plan your onward transport and accommodation arrangements before travelling.`

        );


        setText(

            "destination-airport-iata",

            airport.code

        );


        setText(

            "destination-airport-city",

            airport.city

        );


        setText(

            "destination-airport-country",

            airport.country

        );


        setText(

            "destination-airport-timezone",

            airport.timezone

                ? airport.timezone.replace(/_/g, " ")

                : "Not available"

        );


        const mapLink = $("destination-airport-map");


        const latitude = Number(airport.latitude);

        const longitude = Number(airport.longitude);


        let query;


        if (

            airport.latitude !== null &&

            airport.longitude !== null &&

            Number.isFinite(latitude) &&

            Number.isFinite(longitude) &&

            Math.abs(latitude) <= 90 &&

            Math.abs(longitude) <= 180

        ) {

            query = `${latitude},${longitude}`;

        } else {

            query = `${airport.name}, ${airport.country}`;

        }


        const params = new URLSearchParams({

            api: "1",

            query: query

        });


        mapLink.href =

            `https://www.google.com/maps/search/?${params.toString()}`;


        mapLink.setAttribute(

            "aria-label",

            `View ${airport.name} on Google Maps (opens in a new tab)`

        );

    }


    /* 15. RELATED DESTINATION SELECTION
       ============================================== */

    function getRelatedDestinations() {

        const currentAirport = state.airport;


        const candidates = state.airports.filter(airport =>

            airport.code !== CONFIG.hub &&

            airport.code !== currentAirport.code &&

            Boolean(state.destinations[airport.code])

        );


        const sameRegion = candidates.filter(airport =>

            airport.region === currentAirport.region

        );


        const otherRegions = candidates.filter(airport =>

            airport.region !== currentAirport.region

        );


        function sortByRelevance(a, b) {

            const aSameCountry = Number(

                a.country === currentAirport.country

            );


            const bSameCountry = Number(

                b.country === currentAirport.country

            );


            if (aSameCountry !== bSameCountry) {

                return bSameCountry - aSameCountry;

            }


            const aHasImage = Number(

                Boolean(getDestinationImage(a.code))

            );


            const bHasImage = Number(

                Boolean(getDestinationImage(b.code))

            );


            if (aHasImage !== bHasImage) {

                return bHasImage - aHasImage;

            }


            return a.city.localeCompare(b.city);

        }


        sameRegion.sort(sortByRelevance);

        otherRegions.sort(sortByRelevance);


        return [

            ...sameRegion,

            ...otherRegions

        ].slice(0, CONFIG.relatedLimit);

    }


    /* 16. RELATED DESTINATION CARDS
       ============================================== */

    function createRelatedCard(airport) {

        const card = cloneTemplate(

            "related-destination-template"

        );


        const image = getField(card, "image");

        const placeholder = getField(card, "placeholder");

        const imageURL = getDestinationImage(airport.code);


        setField(

            card,

            "placeholder-code",

            airport.code

        );


        image.hidden = true;

        placeholder.hidden = false;


        if (imageURL) {

            image.addEventListener("load", () => {

                image.hidden = false;

                placeholder.hidden = true;

            }, { once: true });


            image.addEventListener("error", () => {

                image.hidden = true;

                placeholder.hidden = false;

            }, { once: true });


            image.alt = `Scenic view of ${airport.city}`;

            image.loading = "eager";

            image.src = imageURL;

        }


        setField(

            card,

            "code",

            airport.code

        );


        setField(

            card,

            "country",

            airport.country

        );


        setField(

            card,

            "city",

            airport.city

        );


        setField(

            card,

            "price",

            formatMoney(getRouteFare(airport.code))

        );


        const link = getField(card, "link");


        link.href = getDestinationURL(airport.code);


        link.setAttribute(

            "aria-label",

            `Explore ${airport.city}`

        );


        return card;

    }


    function renderRelatedDestinations() {

        const container = $("related-destinations");

        const relatedDestinations = getRelatedDestinations();

        const fragment = document.createDocumentFragment();


        relatedDestinations.forEach(airport => {

            fragment.appendChild(

                createRelatedCard(airport)

            );

        });


        container.replaceChildren(fragment);

    }


    /* 17. FINAL BOOKING CTA
       ============================================== */

    function renderBookingCTA() {

        setText(

            "destination-cta-title",

            `Ready to discover ${state.airport.city}?`

        );

    }


    /* 18. PAGE STATES
       ============================================== */

    function showLoading() {

        $("destination-loading").hidden = false;

        $("destination-error").hidden = true;

        $("destination-interface").hidden = true;

    }


    function showDestination() {

        $("destination-loading").hidden = true;

        $("destination-error").hidden = true;

        $("destination-interface").hidden = false;

    }


    function showError(message) {

        $("destination-loading").hidden = true;

        $("destination-interface").hidden = true;

        $("destination-error").hidden = false;


        setText(

            "destination-error-message",

            message

        );


        document.title =

            "Destination Unavailable | Velora Airways";


        if (state.clockTimer !== null) {

            window.clearInterval(state.clockTimer);

            state.clockTimer = null;

        }

    }


    /* 19. RENDER COMPLETE DESTINATION
       ============================================== */

    function renderDestination() {

        updatePageMetadata();

        renderHero();

        renderQuickFacts();

        renderOverview();

        renderBookingPanel();

        renderHighlights();

        renderFlightInformation();

        renderAirportInformation();

        renderRelatedDestinations();

        renderBookingCTA();

        showDestination();

        startDestinationClock();

    }


    /* 20. CLOCK LIFECYCLE
       ============================================== */

    window.addEventListener("pagehide", () => {

        if (state.clockTimer !== null) {

            window.clearInterval(state.clockTimer);

            state.clockTimer = null;

        }

    });


    window.addEventListener("pageshow", event => {

        if (event.persisted && state.airport) {

            startDestinationClock();

        }

    });


    /* 21. INITIALISE DESTINATION PAGE
       ============================================== */

    async function initialiseDestination() {

        showLoading();


        const code = getDestinationCode();


        if (!/^[A-Z]{3}$/.test(code)) {

            showError(

                "Please choose a destination from our destination directory to view its travel guide."

            );

            return;

        }


        try {

            await loadDatabases();


        } catch (error) {

            console.error(

                "Velora destination database:",

                error

            );


            showError(

                "The destination guide could not be loaded. Please refresh the page or return to our destination directory."

            );

            return;

        }


        try {

            selectDestination(code);

        } catch (error) {

            showError(error.message);

            return;

        }


        try {

            renderDestination();

        } catch (error) {

            console.error(

                "Velora destination page:",

                error

            );


            showError(

                "We encountered a problem displaying this destination. Please return to our destination directory and try again."

            );

        }

    }


    /* 22. START PAGE
       ============================================== */

    initialiseDestination();

});
