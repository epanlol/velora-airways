
/* =========================================================
   VELORA AIRWAYS
   TRAVEL REQUIREMENTS
   ========================================================= */

(function () {

    "use strict";


    /* =====================================================
       01. CONFIGURATION
       ===================================================== */

    const CONFIG = {

        airportsUrl: "data/airports.json",

        checklistStorageKey: "veloraTravelChecklist",

        hub: "KUL",

        eastMalaysiaAirports: [
            "KCH",
            "SBW",
            "MYY",
            "BTU",
            "BKI",
            "SDK"
        ]

    };


    const state = {

        airports: [],

        airportMap: new Map(),

        loaded: false,

        loading: false,

        result: null

    };


    const elements = {};


    /* =====================================================
       02. OFFICIAL GOVERNMENT RESOURCES
       ===================================================== */

    const RESOURCES = {

        Malaysia: [
            {
                name: "Immigration Department of Malaysia",
                url: "https://www.imi.gov.my/"
            },
            {
                name: "Royal Malaysian Customs Department",
                url: "https://www.customs.gov.my/"
            }
        ],

        Singapore: [
            {
                name: "Immigration & Checkpoints Authority",
                url: "https://www.ica.gov.sg/"
            }
        ],

        Thailand: [
            {
                name: "Ministry of Foreign Affairs Thailand",
                url: "https://www.mfa.go.th/"
            }
        ],

        Indonesia: [
            {
                name: "Directorate General of Immigration",
                url: "https://www.imigrasi.go.id/"
            }
        ],

        Philippines: [
            {
                name: "Bureau of Immigration Philippines",
                url: "https://immigration.gov.ph/"
            }
        ],

        Vietnam: [
            {
                name: "Vietnam Immigration Department",
                url: "https://immigration.gov.vn/"
            }
        ],

        Japan: [
            {
                name: "Ministry of Foreign Affairs of Japan",
                url: "https://www.mofa.go.jp/"
            }
        ],

        "South Korea": [
            {
                name: "Korea Visa Portal",
                url: "https://www.visa.go.kr/"
            }
        ],

        China: [
            {
                name: "Ministry of Foreign Affairs of China",
                url: "https://www.mfa.gov.cn/"
            }
        ],

        "Hong Kong": [
            {
                name: "Hong Kong Immigration Department",
                url: "https://www.immd.gov.hk/"
            }
        ],

        Taiwan: [
            {
                name: "Bureau of Consular Affairs",
                url: "https://www.boca.gov.tw/"
            }
        ],

        India: [
            {
                name: "Indian Visa Online",
                url: "https://indianvisaonline.gov.in/"
            }
        ],

        Maldives: [
            {
                name: "Maldives Immigration",
                url: "https://www.immigration.gov.mv/"
            }
        ],

        "United Arab Emirates": [
            {
                name: "UAE Government Portal",
                url: "https://u.ae/"
            }
        ],

        Qatar: [
            {
                name: "Ministry of Interior Qatar",
                url: "https://portal.moi.gov.qa/"
            }
        ],

        "Saudi Arabia": [
            {
                name: "Ministry of Foreign Affairs Saudi Arabia",
                url: "https://www.mofa.gov.sa/"
            }
        ],

        Turkey: [
            {
                name: "Ministry of Foreign Affairs Türkiye",
                url: "https://www.mfa.gov.tr/"
            }
        ],

        Australia: [
            {
                name: "Australian Department of Home Affairs",
                url: "https://immi.homeaffairs.gov.au/"
            }
        ],

        "New Zealand": [
            {
                name: "Immigration New Zealand",
                url: "https://www.immigration.govt.nz/"
            }
        ],

        "United Kingdom": [
            {
                name: "UK Government — Visas and Immigration",
                url: "https://www.gov.uk/browse/visas-immigration"
            }
        ],

        France: [
            {
                name: "France Visas",
                url: "https://france-visas.gouv.fr/"
            }
        ],

        Germany: [
            {
                name: "German Federal Foreign Office",
                url: "https://www.auswaertiges-amt.de/"
            }
        ],

        Netherlands: [
            {
                name: "Netherlands Worldwide",
                url: "https://www.netherlandsworldwide.nl/"
            }
        ]

    };


    const GENERAL_RESOURCES = {

        malaysiaImmigration: {
            name: "Immigration Department of Malaysia",
            url: "https://www.imi.gov.my/"
        },

        foreignAffairs: {
            name: "Ministry of Foreign Affairs Malaysia",
            url: "https://www.kln.gov.my/"
        },

        health: {
            name: "World Health Organization",
            url: "https://www.who.int/"
        },

        europeanUnion: {
            name: "European Union — Official Portal",
            url: "https://european-union.europa.eu/"
        }

    };


    /* =====================================================
       03. AIRPORT COUNTRY MAPPING
       ===================================================== */

    const AIRPORT_COUNTRIES = {

        KUL: "Malaysia",
        KCH: "Malaysia",
        SBW: "Malaysia",
        MYY: "Malaysia",
        BTU: "Malaysia",
        BKI: "Malaysia",
        SDK: "Malaysia",
        PEN: "Malaysia",
        LGK: "Malaysia",

        SIN: "Singapore",
        BKK: "Thailand",
        HKT: "Thailand",
        CGK: "Indonesia",
        DPS: "Indonesia",
        MNL: "Philippines",
        HAN: "Vietnam",
        SGN: "Vietnam",

        NRT: "Japan",
        KIX: "Japan",
        ICN: "South Korea",
        PEK: "China",
        PVG: "China",
        CAN: "China",
        HKG: "Hong Kong",
        TPE: "Taiwan",

        DEL: "India",
        BOM: "India",
        MAA: "India",
        MLE: "Maldives",

        DXB: "United Arab Emirates",
        DOH: "Qatar",
        JED: "Saudi Arabia",
        IST: "Turkey",

        SYD: "Australia",
        MEL: "Australia",
        PER: "Australia",
        AKL: "New Zealand",

        LHR: "United Kingdom",
        CDG: "France",
        FRA: "Germany",
        AMS: "Netherlands"

    };


    const PURPOSE_LABELS = {

        tourism: "Tourism and leisure",

        business: "Business visit",

        family: "Visiting family or friends",

        study: "Education and study",

        employment: "Employment",

        transit: "Transit",

        other: "Other purpose"

    };


    const CONNECTION_LABELS = {

        direct: "Direct flight",

        kul: "Connecting through Kuala Lumpur",

        other: "Connecting through another airport",

        unknown: "Not decided yet"

    };


    /* =====================================================
       04. ELEMENT REFERENCES
       ===================================================== */

    function cacheElements() {

        elements.loading =
            document.getElementById("requirements-loading");

        elements.error =
            document.getElementById("requirements-error");

        elements.retry =
            document.getElementById("requirements-retry");

        elements.interface =
            document.getElementById("requirements-interface");

        elements.form =
            document.getElementById("requirements-form");

        elements.nationality =
            document.getElementById("requirements-nationality");

        elements.origin =
            document.getElementById("requirements-origin");

        elements.destination =
            document.getElementById("requirements-destination");

        elements.purpose =
            document.getElementById("requirements-purpose");

        elements.date =
            document.getElementById("requirements-date");

        elements.connection =
            document.getElementById("requirements-connection");

        elements.formError =
            document.getElementById("requirements-form-error");

        elements.resultCard =
            document.getElementById("requirements-result-card");

        elements.placeholder =
            document.getElementById(
                "requirements-result-placeholder"
            );

        elements.resultContent =
            document.getElementById(
                "requirements-result-content"
            );

        elements.resultChecks =
            document.getElementById(
                "requirements-result-checks"
            );

        elements.resultResources =
            document.getElementById(
                "requirements-result-resources"
            );

        elements.resultBook =
            document.getElementById(
                "requirements-result-book"
            );

        elements.checklist =
            document.getElementById(
                "requirements-checklist"
            );

        elements.checklistCount =
            document.getElementById(
                "requirements-checklist-count"
            );

        elements.checklistProgress =
            document.getElementById(
                "requirements-checklist-progress"
            );

        elements.checklistFill =
            document.getElementById(
                "requirements-checklist-progress-fill"
            );

        elements.checklistReset =
            document.getElementById(
                "requirements-checklist-reset"
            );

        elements.checklistComplete =
            document.getElementById(
                "requirements-checklist-complete"
            );

    }


    /* =====================================================
       05. GENERAL UTILITIES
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


    function addDays(dateString, days) {

        const date = new Date(
            dateString + "T12:00:00"
        );

        date.setDate(date.getDate() + days);

        const year = date.getFullYear();

        const month = String(
            date.getMonth() + 1
        ).padStart(2, "0");

        const day = String(
            date.getDate()
        ).padStart(2, "0");

        return `${year}-${month}-${day}`;

    }


    function formatDate(dateString) {

        const date = new Date(
            dateString + "T12:00:00"
        );

        if (Number.isNaN(date.getTime())) {

            return dateString;

        }

        return new Intl.DateTimeFormat("en-GB", {

            day: "numeric",

            month: "long",

            year: "numeric"

        }).format(date);

    }


    function createIcon(name) {

        const namespace =
            "http://www.w3.org/2000/svg";

        const svg = document.createElementNS(
            namespace,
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
            namespace,
            "use"
        );

        use.setAttribute(
            "href",
            `assets/icons/icons.svg#${name}`
        );

        svg.appendChild(use);

        return svg;

    }


    function scrollToElement(element) {

        if (!element) {

            return;

        }

        const reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

        element.scrollIntoView({

            behavior: reducedMotion
                ? "auto"
                : "smooth",

            block: "start"

        });

    }


    /* =====================================================
       06. LOAD AIRPORT DATABASE
       ===================================================== */

    async function loadAirports() {

        if (state.loading) {

            return;

        }

        state.loading = true;

        elements.loading.hidden = false;

        elements.error.hidden = true;

        elements.interface.hidden = true;

        try {

            const response = await fetch(
                CONFIG.airportsUrl
            );

            if (!response.ok) {

                throw new Error(
                    "Unable to load airport database."
                );

            }

            const data = await response.json();

            const airports = Array.isArray(data)
                ? data
                : data.airports;

            if (
                !Array.isArray(airports) ||
                airports.length === 0
            ) {

                throw new Error(
                    "Invalid airport database."
                );

            }

            state.airports = airports

                .filter(function (airport) {

                    return (
                        airport &&
                        airport.code &&
                        airport.city &&
                        airport.country
                    );

                })

                .map(function (airport) {

                    return {

                        ...airport,

                        code: String(
                            airport.code
                        ).toUpperCase()

                    };

                });

            if (state.airports.length === 0) {

                throw new Error(
                    "No valid airports found."
                );

            }

            state.airportMap = new Map(

                state.airports.map(function (airport) {

                    return [
                        airport.code,
                        airport
                    ];

                })

            );

            populateAirportSelects();

            configureDate();

            restoreUrlParameters();

            updateConnectionOptions();

            state.loaded = true;

            elements.loading.hidden = true;

            elements.interface.hidden = false;

        } catch (error) {

            console.error(
                "Velora Travel Requirements:",
                error
            );

            state.loaded = false;

            elements.loading.hidden = true;

            elements.interface.hidden = true;

            elements.error.hidden = false;

        } finally {

            state.loading = false;

        }

    }


    /* =====================================================
       07. AIRPORT SELECTION
       ===================================================== */

    function getSortedAirports() {

        return [...state.airports].sort(

            function (first, second) {

                if (first.code === CONFIG.hub) {

                    return -1;

                }

                if (second.code === CONFIG.hub) {

                    return 1;

                }

                return first.city.localeCompare(
                    second.city
                );

            }

        );

    }


    function createAirportOption(airport) {

        const option = document.createElement(
            "option"
        );

        option.value = airport.code;

        option.textContent =
            `${airport.city} (${airport.code})`;

        return option;

    }


    function populateAirportSelects() {

        const airports = getSortedAirports();

        elements.origin.replaceChildren();

        elements.destination.replaceChildren();

        const originPlaceholder =
            document.createElement("option");

        originPlaceholder.value = "";

        originPlaceholder.textContent =
            "Select departure airport";

        elements.origin.appendChild(
            originPlaceholder
        );

        const destinationPlaceholder =
            document.createElement("option");

        destinationPlaceholder.value = "";

        destinationPlaceholder.textContent =
            "Select destination airport";

        elements.destination.appendChild(
            destinationPlaceholder
        );

        airports.forEach(function (airport) {

            elements.origin.appendChild(
                createAirportOption(airport)
            );

            elements.destination.appendChild(
                createAirportOption(airport)
            );

        });

        if (state.airportMap.has(CONFIG.hub)) {

            elements.origin.value = CONFIG.hub;

        }

        updateDestinationOptions();

    }


    function updateDestinationOptions() {

        const origin = elements.origin.value;

        Array.from(
            elements.destination.options
        ).forEach(function (option) {

            option.disabled = Boolean(
                option.value &&
                option.value === origin
            );

        });

        if (
            elements.destination.value === origin
        ) {

            elements.destination.value = "";

        }

    }


    function updateConnectionOptions() {

        const origin = elements.origin.value;

        const destination =
            elements.destination.value;

        const directOption =
            elements.connection.querySelector(
                'option[value="direct"]'
            );

        const hubOption =
            elements.connection.querySelector(
                'option[value="kul"]'
            );

        const hasBoth = Boolean(
            origin && destination
        );

        const involvesHub = (
            origin === CONFIG.hub ||
            destination === CONFIG.hub
        );

        if (directOption) {

            directOption.disabled =
                hasBoth && !involvesHub;

        }

        if (hubOption) {

            hubOption.disabled = involvesHub;

        }

        const selectedOption =
            elements.connection.selectedOptions[0];

        if (
            selectedOption &&
            selectedOption.disabled
        ) {

            elements.connection.value =
                involvesHub ? "direct" : "kul";

        }

    }


    /* =====================================================
       08. DATE CONFIGURATION
       ===================================================== */

    function configureDate() {

        elements.date.min = getToday();

        if (
            !elements.date.value ||
            elements.date.value < getToday()
        ) {

            elements.date.value = getToday();

        }

    }


    /* =====================================================
       09. URL PARAMETER INTEGRATION
       ===================================================== */

    function restoreUrlParameters() {

        const parameters = new URLSearchParams(
            window.location.search
        );

        const origin = (
            parameters.get("origin") || ""
        ).toUpperCase();

        const destination = (
            parameters.get("destination") ||
            parameters.get("code") ||
            ""
        ).toUpperCase();

        const departure =
            parameters.get("departure");

        if (state.airportMap.has(origin)) {

            elements.origin.value = origin;

        }

        updateDestinationOptions();

        if (
            state.airportMap.has(destination) &&
            destination !== elements.origin.value
        ) {

            elements.destination.value =
                destination;

        }

        if (
            departure &&
            /^\d{4}-\d{2}-\d{2}$/.test(departure) &&
            departure >= getToday()
        ) {

            elements.date.value = departure;

        }

        updateConnectionOptions();

    }


    /* =====================================================
       10. FORM VALIDATION
       ===================================================== */

    function showFormError(message) {

        elements.formError.textContent = message;

        elements.formError.hidden = false;

    }


    function clearFormError() {

        elements.formError.textContent = "";

        elements.formError.hidden = true;

    }


    function readForm() {

        return {

            nationality:
                elements.nationality.value,

            origin:
                elements.origin.value,

            destination:
                elements.destination.value,

            purpose:
                elements.purpose.value,

            departure:
                elements.date.value,

            connection:
                elements.connection.value

        };

    }


    function validateForm(details) {

        if (!state.loaded) {

            return "Destination information is not available.";

        }

        if (!details.nationality) {

            return "Please select your passport nationality.";

        }

        if (
            !state.airportMap.has(details.origin)
        ) {

            return "Please select a valid departure airport.";

        }

        if (
            !state.airportMap.has(details.destination)
        ) {

            return "Please select a valid destination airport.";

        }

        if (
            details.origin === details.destination
        ) {

            return "Your departure and destination airports must be different.";

        }

        if (
            !Object.prototype.hasOwnProperty.call(
                PURPOSE_LABELS,
                details.purpose
            )
        ) {

            return "Please select a valid purpose of travel.";

        }

        if (
            !details.departure ||
            !/^\d{4}-\d{2}-\d{2}$/.test(
                details.departure
            )
        ) {

            return "Please select your intended departure date.";

        }

        if (details.departure < getToday()) {

            return "Your departure date cannot be in the past.";

        }

        if (
            !Object.prototype.hasOwnProperty.call(
                CONNECTION_LABELS,
                details.connection
            )
        ) {

            return "Please select a valid connection option.";

        }

        const involvesHub = (

            details.origin === CONFIG.hub ||

            details.destination === CONFIG.hub

        );

        if (
            details.connection === "direct" &&
            !involvesHub
        ) {

            return "Velora Airways journeys between these airports connect through Kuala Lumpur.";

        }

        if (
            details.connection === "kul" &&
            involvesHub
        ) {

            return "Kuala Lumpur cannot be both your journey endpoint and your connecting airport.";

        }

        return null;

    }


    /* =====================================================
       11. JOURNEY CLASSIFICATION
       ===================================================== */

    function getAirportCountry(airport) {

        return (
            AIRPORT_COUNTRIES[airport.code] ||
            airport.country
        );

    }


    function classifyJourney(origin, destination) {

        const originCountry =
            getAirportCountry(origin);

        const destinationCountry =
            getAirportCountry(destination);

        const domestic = (
            originCountry === "Malaysia" &&
            destinationCountry === "Malaysia"
        );

        const involvesEastMalaysia = (

            CONFIG.eastMalaysiaAirports.includes(
                origin.code
            ) ||

            CONFIG.eastMalaysiaAirports.includes(
                destination.code
            )

        );

        return {

            domestic: domestic,

            international: !domestic,

            involvesEastMalaysia:
                involvesEastMalaysia,

            label: domestic
                ? "Domestic travel"
                : "International travel",

            originCountry: originCountry,

            destinationCountry: destinationCountry

        };

    }


    /* =====================================================
       12. DOMESTIC PREPARATION GUIDANCE
       ===================================================== */

    function buildDomesticGuidance(
        details,
        classification
    ) {

        const checks = [];

        if (details.nationality === "Malaysia") {

            checks.push({

                title: "Identification",

                description:
                    "Carry valid Malaysian identification accepted for your journey. Confirm the documents required for your age and destination."

            });

        } else {

            checks.push({

                title: "Passport and immigration status",

                description:
                    "Carry your valid passport and any applicable Malaysian immigration pass, visa or residence documentation."

            });

        }

        checks.push({

            title: "Passenger details",

            description:
                "Ensure the name on your booking matches the identification document you intend to use."

        });

        if (classification.involvesEastMalaysia) {

            checks.push({

                title: "Sabah and Sarawak immigration",

                description:
                    "Special immigration arrangements may apply. Verify entry permission, identification requirements and any restrictions on your intended stay."

            });

        }

        checks.push({

            title: "Supporting documents",

            description:
                "Prepare additional documents for children, passengers requiring assistance or other individual circumstances."

        });

        checks.push({

            title: "Baggage and security",

            description:
                "Review your baggage allowance and airport security restrictions before departure."

        });

        return checks;

    }


    /* =====================================================
       13. INTERNATIONAL PREPARATION GUIDANCE
       ===================================================== */

    function buildInternationalGuidance(
        details,
        classification
    ) {

        const checks = [];

        const country =
            classification.destinationCountry;

        checks.push({

            title: "Passport validity",

            description:
                `Confirm that your passport meets the validity and document requirements for ${country} and all transit locations.`

        });

        checks.push({

            title: "Visa and entry authorisation",

            description:
                `Verify the visa, electronic travel authorisation or entry permission applicable to your passport nationality and purpose of travel in ${country}.`

        });

        checks.push({

            title: "Arrival formalities",

            description:
                "Check whether arrival cards, immigration declarations or other pre-arrival registrations are required."

        });

        checks.push({

            title: "Supporting travel documents",

            description:
                "Prepare accommodation details, evidence of onward travel, sufficient funds and other supporting documents where applicable."

        });

        checks.push({

            title: "Health and medical requirements",

            description:
                "Review current health guidance, vaccination documentation and any applicable requirements for prescribed medicines."

        });

        checks.push({

            title: "Customs and import restrictions",

            description:
                `Check the declaration requirements and restrictions on food, medicines, currency and other goods entering ${country}.`

        });

        if (country === "Malaysia") {

            checks.push({

                title: "Entering Malaysia",

                description:
                    "Confirm the Malaysian entry procedures and arrival documentation applicable to your nationality and immigration status."

            });

        }

        if (classification.involvesEastMalaysia) {

            checks.push({

                title: "Sabah and Sarawak immigration",

                description:
                    "Verify any additional immigration arrangements affecting the Malaysian portion of your journey."

            });

        }

        return checks;

    }


    /* =====================================================
       14. PURPOSE-SPECIFIC GUIDANCE
       ===================================================== */

    function buildPurposeGuidance(details) {

        switch (details.purpose) {

            case "tourism":

                return {

                    title: "Tourism requirements",

                    description:
                        "Confirm the permitted length of stay and activities under the entry permission applicable to your journey."

                };

            case "business":

                return {

                    title: "Business visit requirements",

                    description:
                        "Verify whether your planned business activities require specific permission, an invitation letter or supporting company documentation."

                };

            case "family":

                return {

                    title: "Family visit documentation",

                    description:
                        "Prepare host contact information, accommodation details and invitation or relationship documents where required."

                };

            case "study":

                return {

                    title: "Student entry requirements",

                    description:
                        "Confirm any student visa, study permit, admission letter and education-related documentation required for your intended programme."

                };

            case "employment":

                return {

                    title: "Employment authorisation",

                    description:
                        "Confirm the work permit, employment visa and employer documentation required before undertaking any employment."

                };

            case "transit":

                return {

                    title: "Transit permission",

                    description:
                        "Verify whether you may remain in the international transit area or must obtain permission to enter the transit country."

                };

            default:

                return {

                    title: "Purpose-specific documentation",

                    description:
                        "Consult the relevant authorities about the documents and permissions applicable to your intended activities."

                };

        }

    }


    /* =====================================================
       15. CONNECTION GUIDANCE
       ===================================================== */

    function buildConnectionGuidance(details) {

        switch (details.connection) {

            case "kul":

                return {

                    title: "Connecting through Kuala Lumpur",

                    description:
                        "Verify Malaysian transit or entry requirements, baggage transfer arrangements and whether immigration clearance is necessary for your connection."

                };

            case "other":

                return {

                    title: "Additional transit airport",

                    description:
                        "Identify every transit airport and verify its visa, security, baggage transfer and immigration requirements. Additional flights may require separate arrangements."

                };

            case "unknown":

                return {

                    title: "Confirm your connecting itinerary",

                    description:
                        "Once your flights are selected, check all transit locations and determine whether additional entry or transit documents are required."

                };

            default:

                return null;

        }

    }


    /* =====================================================
       16. DESTINATION-SPECIFIC GUIDANCE
       ===================================================== */

    function buildDestinationGuidance(country) {

        const checks = [];

        const schengenDestinations = [

            "France",

            "Germany",

            "Netherlands"

        ];

        if (schengenDestinations.includes(country)) {

            checks.push({

                title: "Schengen travel arrangements",

                description:
                    "Verify the applicable Schengen entry requirements, permitted stay and any travel authorisation or border procedures in effect on your travel date."

            });

        }

        if (country === "United Kingdom") {

            checks.push({

                title: "United Kingdom entry permission",

                description:
                    "Check whether your nationality and purpose of travel require a visa, electronic travel authorisation or another form of permission."

            });

        }

        if (country === "Australia") {

            checks.push({

                title: "Australian travel and biosecurity",

                description:
                    "Verify the appropriate travel permission and Australia's requirements for declaring food, plants, animal products and other regulated items."

            });

        }

        if (country === "New Zealand") {

            checks.push({

                title: "New Zealand travel and biosecurity",

                description:
                    "Check applicable entry authorisation, traveller declarations and biosecurity requirements before arrival."

            });

        }

        if (country === "Saudi Arabia") {

            checks.push({

                title: "Purpose-specific entry arrangements",

                description:
                    "Verify the entry permission and any special documentation or health requirements applicable to tourism, business or religious travel."

            });

        }

        if (country === "Hong Kong") {

            checks.push({

                title: "Hong Kong immigration arrangements",

                description:
                    "Check Hong Kong's own immigration and entry requirements rather than assuming mainland China entry permissions also apply."

            });

        }

        if (country === "Singapore") {

            checks.push({

                title: "Singapore arrival procedures",

                description:
                    "Verify the applicable immigration, arrival declaration and entry requirements through the Immigration & Checkpoints Authority."

            });

        }

        return checks;

    }


    /* =====================================================
       17. OFFICIAL RESOURCE SELECTION
       ===================================================== */

    function getOfficialResources(
        details,
        classification
    ) {

        const country =
            classification.destinationCountry;

        const resources = [

            ...(RESOURCES[country] || [])

        ];

        if (
            classification.domestic ||
            classification.involvesEastMalaysia ||
            details.connection === "kul"
        ) {

            resources.push(
                GENERAL_RESOURCES.malaysiaImmigration
            );

        }

        if (
            ["France", "Germany", "Netherlands"]
                .includes(country)
        ) {

            resources.push(
                GENERAL_RESOURCES.europeanUnion
            );

        }

        if (
            details.nationality === "Malaysia"
        ) {

            resources.push(
                GENERAL_RESOURCES.foreignAffairs
            );

        }

        if (classification.international) {

            resources.push(
                GENERAL_RESOURCES.health
            );

        }

        const uniqueResources = new Map();

        resources.forEach(function (resource) {

            uniqueResources.set(
                resource.url,
                resource
            );

        });

        return Array.from(
            uniqueResources.values()
        );

    }


    /* =====================================================
       18. GENERATE PREPARATION GUIDE
       ===================================================== */

    function generateGuide(details) {

        const origin =
            state.airportMap.get(details.origin);

        const destination =
            state.airportMap.get(
                details.destination
            );

        const classification =
            classifyJourney(
                origin,
                destination
            );

        let checks = classification.domestic

            ? buildDomesticGuidance(
                details,
                classification
            )

            : buildInternationalGuidance(
                details,
                classification
            );

        if (classification.international) {

            checks.push(
                buildPurposeGuidance(details)
            );

            checks = checks.concat(

                buildDestinationGuidance(
                    classification.destinationCountry
                )

            );

        }

        const connectionGuidance =
            buildConnectionGuidance(details);

        if (connectionGuidance) {

            checks.push(connectionGuidance);

        }

        const resources =
            getOfficialResources(
                details,
                classification
            );

        return {

            details: { ...details },

            origin: origin,

            destination: destination,

            classification: classification,

            checks: checks,

            resources: resources

        };

    }


    /* =====================================================
       19. RENDER PREPARATION CHECKS
       ===================================================== */

    function renderChecks(checks) {

        elements.resultChecks.replaceChildren();

        checks.forEach(function (check) {

            const item =
                document.createElement("li");

            const title =
                document.createElement("strong");

            title.textContent =
                check.title + ": ";

            item.appendChild(title);

            item.appendChild(

                document.createTextNode(
                    check.description
                )

            );

            elements.resultChecks.appendChild(
                item
            );

        });

    }


    /* =====================================================
       20. RENDER OFFICIAL RESOURCES
       ===================================================== */

    function renderResources(resources) {

        elements.resultResources.replaceChildren();

        resources.forEach(function (resource) {

            const link =
                document.createElement("a");

            link.href = resource.url;

            link.target = "_blank";

            link.rel = "noopener noreferrer";

            const text =
                document.createElement("span");

            text.textContent = resource.name;

            link.appendChild(text);

            link.appendChild(
                createIcon("arrow-right")
            );

            elements.resultResources.appendChild(
                link
            );

        });

    }


    /* =====================================================
       21. BOOKING SYSTEM INTEGRATION
       ===================================================== */

    function createBookingUrl(details) {

        const parameters = new URLSearchParams({

            origin: details.origin,

            destination: details.destination,

            trip: "one-way",

            cabin: "economy",

            passengers: "1"

        });

        const maximumDate =
            addDays(getToday(), 365);

        if (
            details.departure >= getToday() &&
            details.departure <= maximumDate
        ) {

            parameters.set(
                "departure",
                details.departure
            );

        }

        return "book.html?" +
            parameters.toString();

    }


    /* =====================================================
       22. DISPLAY RESULT
       ===================================================== */

    function renderGuide(guide) {

        const details = guide.details;

        const origin = guide.origin;

        const destination = guide.destination;

        const classification =
            guide.classification;

        setText(
            "requirements-result-title",
            destination.city
        );

        setText(
            "requirements-result-country",
            classification.destinationCountry
        );

        setText(
            "requirements-result-origin",
            origin.code
        );

        setText(
            "requirements-result-origin-city",
            origin.city
        );

        setText(
            "requirements-result-destination",
            destination.code
        );

        setText(
            "requirements-result-destination-city",
            destination.city
        );

        setText(
            "requirements-result-type",
            classification.label
        );

        setText(
            "requirements-result-nationality",
            details.nationality === "Other"
                ? "Other nationality"
                : details.nationality
        );

        setText(
            "requirements-result-purpose",
            PURPOSE_LABELS[details.purpose]
        );

        setText(
            "requirements-result-date",
            formatDate(details.departure)
        );

        setText(
            "requirements-result-connection",
            CONNECTION_LABELS[details.connection]
        );

        renderChecks(guide.checks);

        renderResources(guide.resources);

        elements.resultBook.href =
            createBookingUrl(details);

        elements.placeholder.hidden = true;

        elements.resultContent.hidden = false;

        state.result = guide;

        if (
            window.matchMedia(
                "(max-width: 900px)"
            ).matches
        ) {

            scrollToElement(elements.resultCard);

        }

    }


    /* =====================================================
       23. RESET RESULT
       ===================================================== */

    function resetResult() {

        state.result = null;

        elements.placeholder.hidden = false;

        elements.resultContent.hidden = true;

        elements.resultChecks.replaceChildren();

        elements.resultResources.replaceChildren();

        elements.resultBook.href = "book.html";

        clearFormError();

    }


    /* =====================================================
       24. FORM SUBMISSION
       ===================================================== */

    function handleFormSubmit(event) {

        event.preventDefault();

        clearFormError();

        const details = readForm();

        const error = validateForm(details);

        if (error) {

            resetResult();

            showFormError(error);

            return;

        }

        try {

            const guide =
                generateGuide(details);

            renderGuide(guide);

        } catch (error) {

            console.error(
                "Unable to generate preparation guide:",
                error
            );

            resetResult();

            showFormError(
                "Your preparation guide could not be generated. Please try again."
            );

        }

    }


    /* =====================================================
       25. FORM RESET
       ===================================================== */

    function handleFormReset() {

        window.setTimeout(function () {

            if (
                state.airportMap.has(CONFIG.hub)
            ) {

                elements.origin.value =
                    CONFIG.hub;

            }

            elements.destination.value = "";

            elements.nationality.value = "";

            elements.purpose.value = "tourism";

            elements.connection.value = "direct";

            elements.date.value = getToday();

            updateDestinationOptions();

            updateConnectionOptions();

            resetResult();

        }, 0);

    }


    /* =====================================================
       26. CHECKLIST STORAGE
       ===================================================== */

    function getChecklistInputs() {

        if (!elements.checklist) {

            return [];

        }

        return Array.from(

            elements.checklist.querySelectorAll(
                'input[type="checkbox"][data-checklist-item]'
            )

        );

    }


    function readChecklistStorage() {

        try {

            const raw = localStorage.getItem(
                CONFIG.checklistStorageKey
            );

            if (!raw) {

                return {};

            }

            const saved = JSON.parse(raw);

            if (
                !saved ||
                typeof saved !== "object" ||
                Array.isArray(saved)
            ) {

                return {};

            }

            return saved;

        } catch (error) {

            console.warn(
                "Checklist storage is unavailable.",
                error
            );

            return {};

        }

    }


    function saveChecklist() {

        const inputs = getChecklistInputs();

        const saved = {};

        inputs.forEach(function (input) {

            saved[input.dataset.checklistItem] =
                input.checked;

        });

        try {

            localStorage.setItem(

                CONFIG.checklistStorageKey,

                JSON.stringify(saved)

            );

        } catch (error) {

            console.warn(
                "Checklist progress could not be saved.",
                error
            );

        }

    }


    function restoreChecklist() {

        const saved = readChecklistStorage();

        getChecklistInputs().forEach(

            function (input) {

                const key =
                    input.dataset.checklistItem;

                input.checked =
                    saved[key] === true;

            }

        );

        updateChecklistProgress();

    }


    /* =====================================================
       27. CHECKLIST PROGRESS
       ===================================================== */

    function updateChecklistProgress() {

        const inputs = getChecklistInputs();

        const total = inputs.length;

        const completed = inputs.filter(

            function (input) {

                return input.checked;

            }

        ).length;

        const percentage = total > 0

            ? completed / total * 100

            : 0;

        inputs.forEach(function (input) {

            const item = input.closest(
                ".requirements-checklist-item"
            );

            if (item) {

                item.classList.toggle(
                    "is-complete",
                    input.checked
                );

            }

        });

        elements.checklistCount.textContent =
            `${completed} of ${total} items completed`;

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
            `${completed} of ${total} items completed`
        );

        elements.checklistFill.style.width =
            `${percentage}%`;

        elements.checklistReset.disabled =
            completed === 0;

        elements.checklistComplete.hidden =
            total === 0 || completed !== total;

    }


    /* =====================================================
       28. CHECKLIST RESET
       ===================================================== */

    function resetChecklist() {

        getChecklistInputs().forEach(

            function (input) {

                input.checked = false;

            }

        );

        try {

            localStorage.removeItem(
                CONFIG.checklistStorageKey
            );

        } catch (error) {

            console.warn(
                "Unable to clear saved checklist.",
                error
            );

        }

        updateChecklistProgress();

    }


    /* =====================================================
       29. CHECKLIST EVENT HANDLERS
       ===================================================== */

    function initialiseChecklist() {

        if (!elements.checklist) {

            return;

        }

        restoreChecklist();

        elements.checklist.addEventListener(

            "change",

            function (event) {

                if (
                    event.target.matches(
                        'input[data-checklist-item]'
                    )
                ) {

                    updateChecklistProgress();

                    saveChecklist();

                }

            }

        );

        elements.checklistReset.addEventListener(

            "click",

            resetChecklist

        );

        window.addEventListener(

            "storage",

            function (event) {

                if (
                    event.key ===
                        CONFIG.checklistStorageKey ||
                    event.key === null
                ) {

                    restoreChecklist();

                }

            }

        );

    }


    /* =====================================================
       30. FAQ ACCORDION
       ===================================================== */

    function initialiseFaq() {

        const items = Array.from(

            document.querySelectorAll(
                "#travel-faq .experience-faq"
            )

        );

        items.forEach(function (item) {

            item.addEventListener(

                "toggle",

                function () {

                    if (!item.open) {

                        return;

                    }

                    items.forEach(

                        function (otherItem) {

                            if (
                                otherItem !== item
                            ) {

                                otherItem.open = false;

                            }

                        }

                    );

                }

            );

        });

    }


    /* =====================================================
       31. TRAVEL NAVIGATION
       ===================================================== */

    function initialiseTravelNavigation() {

        const navigation =
            document.querySelector(
                ".travel-navigation-inner"
            );

        const activeLink =
            document.querySelector(
                ".travel-navigation-link.is-active"
            );

        if (!navigation || !activeLink) {

            return;

        }

        const navigationRect =
            navigation.getBoundingClientRect();

        const linkRect =
            activeLink.getBoundingClientRect();

        if (
            navigation.scrollWidth >
            navigation.clientWidth
        ) {

            navigation.scrollLeft +=

                linkRect.left -

                navigationRect.left -

                navigation.clientWidth / 2 +

                activeLink.clientWidth / 2;

        }

    }


    /* =====================================================
       32. FORM EVENT HANDLERS
       ===================================================== */

    function initialiseFormEvents() {

        elements.form.addEventListener(

            "submit",

            handleFormSubmit

        );

        elements.form.addEventListener(

            "reset",

            handleFormReset

        );

        elements.origin.addEventListener(

            "change",

            function () {

                updateDestinationOptions();

                updateConnectionOptions();

                resetResult();

            }

        );

        elements.destination.addEventListener(

            "change",

            function () {

                updateConnectionOptions();

                resetResult();

            }

        );

        [

            elements.nationality,

            elements.purpose,

            elements.date,

            elements.connection

        ].forEach(function (element) {

            element.addEventListener(

                "change",

                resetResult

            );

        });

        elements.retry.addEventListener(

            "click",

            loadAirports

        );

    }


    /* =====================================================
       33. PUBLIC API
       ===================================================== */

    window.VeloraTravelRequirements = Object.freeze({

        getAirports: function () {

            return state.airports.map(
                airport => ({ ...airport })
            );

        },

        getCurrentGuide: function () {

            return state.result

                ? JSON.parse(
                    JSON.stringify(state.result)
                )

                : null;

        },

        getChecklistProgress: function () {

            const inputs = getChecklistInputs();

            const completed = inputs.filter(

                input => input.checked

            ).length;

            return {

                total: inputs.length,

                completed: completed,

                percentage: inputs.length

                    ? Math.round(
                        completed /
                        inputs.length * 100
                    )

                    : 0

            };

        },

        resetChecklist: resetChecklist

    });


    /* =====================================================
       34. INITIALISATION
       ===================================================== */

    function initialise() {

        cacheElements();

        if (!elements.form) {

            return;

        }

        initialiseFormEvents();

        initialiseChecklist();

        initialiseFaq();

        initialiseTravelNavigation();

        loadAirports();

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
   END OF TRAVEL REQUIREMENTS
   ========================================================= */
