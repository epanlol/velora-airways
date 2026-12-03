
/* ==================================================
   VELORA AIRWAYS
   Every Journey, Elevated.
   Flight Booking JavaScript
   ================================================== */

"use strict";

document.addEventListener("DOMContentLoaded", function () {

    initialiseFlightSearch();
    initialiseBookingServices();

});


/* 01. AIRPORT DATABASE
   ================================================== */

let veloraAirportDatabase = null;

async function loadVeloraAirports() {

    if (veloraAirportDatabase !== null) {

        return veloraAirportDatabase;

    }

    const response = await fetch("data/airports.json");

    if (!response.ok) {

        throw new Error(
            "Unable to load the airport database."
        );

    }

    const airports = await response.json();

    if (!Array.isArray(airports)) {

        throw new Error(
            "Invalid airport database format."
        );

    }

    veloraAirportDatabase = airports;

    return airports;

}


/* 02. DATE UTILITIES
   ================================================== */

function veloraDateString(date) {

    const year = date.getFullYear();

    const month = String(
        date.getMonth() + 1
    ).padStart(2, "0");

    const day = String(
        date.getDate()
    ).padStart(2, "0");

    return `${year}-${month}-${day}`;

}


function veloraFutureDate(days) {

    const date = new Date();

    date.setDate(date.getDate() + days);

    return veloraDateString(date);

}


/* 03. AIRPORT SEARCH UTILITIES
   ================================================== */

function normaliseAirportText(value) {

    return String(value)
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim();

}


function formatAirportLabel(airport) {

    return `${airport.city} (${airport.code})`;

}


function findExactAirport(value, airports) {

    const query = normaliseAirportText(value);

    if (!query) return null;

    return airports.find(function (airport) {

        return [

            airport.code,
            airport.city,
            airport.name,
            formatAirportLabel(airport)

        ].some(function (item) {

            return normaliseAirportText(item) === query;

        });

    }) || null;

}


function searchVeloraAirports(value, airports) {

    const query = normaliseAirportText(value);

    if (!query) {

        return airports.filter(function (airport) {

            return airport.hub || airport.featured;

        });

    }

    const results = airports.filter(function (airport) {

        const searchableText = normaliseAirportText(

            [
                airport.code,
                airport.city,
                airport.name,
                airport.country,
                airport.region,
                formatAirportLabel(airport)
            ].join(" ")

        );

        return query.split(/\s+/).every(function (word) {

            return searchableText.includes(word);

        });

    });


    /* Prioritise airport code and city matches */

    function getScore(airport) {

        const code = normaliseAirportText(
            airport.code
        );

        const city = normaliseAirportText(
            airport.city
        );

        if (code === query) return 0;

        if (city === query) return 1;

        if (city.startsWith(query)) return 2;

        if (code.startsWith(query)) return 3;

        return 4;

    }

    results.sort(function (a, b) {

        return getScore(a) - getScore(b) ||
            a.city.localeCompare(b.city);

    });

    return results.slice(0, 10);

}


/* 04. AIRPORT AUTOCOMPLETE
   ================================================== */

function createAirportAutocomplete(
    input,
    suggestions,
    airports
) {

    let selectedAirport = findExactAirport(
        input.value,
        airports
    );

    let displayedAirports = [];
    let activeIndex = -1;


    /* Accessibility attributes */

    input.setAttribute("role", "combobox");

    input.setAttribute(
        "aria-autocomplete",
        "list"
    );

    input.setAttribute(
        "aria-expanded",
        "false"
    );

    input.setAttribute(
        "aria-controls",
        suggestions.id
    );

    suggestions.setAttribute(
        "role",
        "listbox"
    );

    suggestions.setAttribute(
        "aria-label",
        "Airport suggestions"
    );


    /* Close suggestions */

    function closeSuggestions() {

        suggestions.hidden = true;

        input.setAttribute(
            "aria-expanded",
            "false"
        );

        input.removeAttribute(
            "aria-activedescendant"
        );

        activeIndex = -1;

    }


    /* Select airport */

    function selectAirport(airport) {

        selectedAirport = airport || null;

        if (airport) {

            input.value = formatAirportLabel(airport);

            input.dataset.airportCode = airport.code;

        } else {

            input.value = "";

            delete input.dataset.airportCode;

        }

        input.removeAttribute("aria-invalid");

        input.setCustomValidity("");

        closeSuggestions();

    }


    /* Highlight keyboard selection */

    function highlightSuggestion(index) {

        const items = Array.from(

            suggestions.querySelectorAll(
                ".airport-suggestion"
            )

        );

        if (items.length === 0) return;

        activeIndex =
            (index + items.length) % items.length;

        items.forEach(function (item, itemIndex) {

            const active = itemIndex === activeIndex;

            item.classList.toggle(
                "is-active",
                active
            );

            item.setAttribute(
                "aria-selected",
                String(active)
            );

        });

        const activeItem = items[activeIndex];

        input.setAttribute(
            "aria-activedescendant",
            activeItem.id
        );

        activeItem.scrollIntoView({

            block: "nearest"

        });

    }


    /* Generate suggestion list */

    function renderSuggestions() {

        const query = selectedAirport
            ? ""
            : input.value;

        displayedAirports = searchVeloraAirports(
            query,
            airports
        );

        suggestions.replaceChildren();

        activeIndex = -1;

        input.removeAttribute(
            "aria-activedescendant"
        );


        /* No matching airports */

        if (displayedAirports.length === 0) {

            const message =
                document.createElement("div");

            message.className =
                "airport-no-results";

            message.setAttribute("role", "status");

            message.textContent =
                "No matching airports found. " +
                "Try another city or airport code.";

            suggestions.appendChild(message);

        } else {


            /* Suggestion heading */

            const heading =
                document.createElement("div");

            heading.className =
                "airport-suggestion-heading";

            heading.setAttribute(
                "aria-hidden",
                "true"
            );

            heading.textContent = query.trim()
                ? "Matching airports"
                : "Popular airports";

            suggestions.appendChild(heading);


            /* Airport options */

            displayedAirports.forEach(
                function (airport, index) {

                    const option =
                        document.createElement("div");

                    option.className =
                        "airport-suggestion";

                    option.id =
                        `${input.id}-airport-${index}`;

                    option.setAttribute(
                        "role",
                        "option"
                    );

                    option.setAttribute(
                        "aria-selected",
                        "false"
                    );


                    const information =
                        document.createElement("div");

                    information.className =
                        "airport-suggestion-info";


                    const city =
                        document.createElement("span");

                    city.className =
                        "airport-suggestion-city";

                    city.textContent =
                        `${airport.city}, ${airport.country}`;


                    const airportName =
                        document.createElement("span");

                    airportName.className =
                        "airport-suggestion-name";

                    airportName.textContent =
                        airport.name;


                    const code =
                        document.createElement("span");

                    code.className =
                        "airport-suggestion-code";

                    code.textContent =
                        airport.code;


                    information.appendChild(city);

                    information.appendChild(
                        airportName
                    );

                    option.appendChild(information);

                    option.appendChild(code);


                    /* Prevent premature focus loss */

                    option.addEventListener(
                        "mousedown",
                        function (event) {

                            event.preventDefault();

                        }
                    );


                    /* Select airport on click */

                    option.addEventListener(
                        "click",
                        function () {

                            selectAirport(airport);

                        }
                    );

                    suggestions.appendChild(option);

                }
            );

        }

        suggestions.hidden = false;

        input.setAttribute(
            "aria-expanded",
            "true"
        );

    }


    /* Show suggestions on focus */

    input.addEventListener(
        "focus",
        function () {

            if (selectedAirport) {

                input.select();

            }

            renderSuggestions();

        }
    );


    /* Show suggestions when clicked again */

    input.addEventListener(
        "click",
        function () {

            if (suggestions.hidden) {

                renderSuggestions();

            }

        }
    );


    /* Search as user types */

    input.addEventListener(
        "input",
        function () {

            selectedAirport = null;

            delete input.dataset.airportCode;

            input.removeAttribute("aria-invalid");

            input.setCustomValidity("");

            renderSuggestions();

        }
    );


    /* Keyboard navigation */

    input.addEventListener(
        "keydown",
        function (event) {

            switch (event.key) {

                case "ArrowDown":

                    event.preventDefault();

                    if (suggestions.hidden) {

                        renderSuggestions();

                    }

                    highlightSuggestion(
                        activeIndex + 1
                    );

                    break;


                case "ArrowUp":

                    event.preventDefault();

                    if (suggestions.hidden) {

                        renderSuggestions();

                    }

                    highlightSuggestion(

                        activeIndex < 0
                            ? displayedAirports.length - 1
                            : activeIndex - 1

                    );

                    break;


                case "Enter":

                    if (!suggestions.hidden) {

                        event.preventDefault();

                        if (activeIndex >= 0) {

                            selectAirport(
                                displayedAirports[activeIndex]
                            );

                        } else if (
                            displayedAirports.length === 1
                        ) {

                            selectAirport(
                                displayedAirports[0]
                            );

                        } else {

                            const exactAirport =
                                findExactAirport(
                                    input.value,
                                    airports
                                );

                            if (exactAirport) {

                                selectAirport(exactAirport);

                            }

                        }

                    }

                    break;


                case "Escape":

                    if (!suggestions.hidden) {

                        event.preventDefault();

                        event.stopPropagation();

                        closeSuggestions();

                    }

                    break;


                case "Tab":

                    closeSuggestions();

                    break;

            }

        }
    );


    /* Resolve exact airport when leaving input */

    input.addEventListener(
        "blur",
        function () {

            const exactAirport = findExactAirport(
                input.value,
                airports
            );

            if (exactAirport) {

                selectAirport(exactAirport);

            } else {

                closeSuggestions();

            }

        }
    );


    /* Close when clicking outside */

    document.addEventListener(
        "click",
        function (event) {

            if (
                !input.contains(event.target) &&
                !suggestions.contains(event.target)
            ) {

                closeSuggestions();

            }

        }
    );


    /* Initialise existing airport */

    if (selectedAirport) {

        selectAirport(selectedAirport);

    }


    /* Public autocomplete methods */

    return {

        getAirport: function () {

            return findExactAirport(
                input.value,
                airports
            );

        },

        setAirport: selectAirport,

        close: closeSuggestions

    };

}


/* 05. FLIGHT SEARCH INITIALISATION
   ================================================== */

async function initialiseFlightSearch() {

    const form = document.getElementById(
        "flight-search-form"
    );

    if (!form) return;


    /* Form elements */

    const originInput =
        document.getElementById("origin");

    const destinationInput =
        document.getElementById("destination");

    const originSuggestions =
        document.getElementById(
            "origin-suggestions"
        );

    const destinationSuggestions =
        document.getElementById(
            "destination-suggestions"
        );

    const swapButton =
        document.getElementById("swap-airports");

    const departureInput =
        document.getElementById("departure-date");

    const returnInput =
        document.getElementById("return-date");

    const returnField =
        document.getElementById("return-date-field");

    const bookingDetails =
        form.querySelector(".booking-details");

    const passengersInput =
        document.getElementById("passengers");

    const cabinInput =
        document.getElementById("cabin");

    const tripOptions =
        form.querySelectorAll('input[name="trip"]');

    const errorMessage =
        document.getElementById(
            "flight-search-error"
        );

    const submitButton =
        form.querySelector('button[type="submit"]');

    let airports = [];
    let originAutocomplete;
    let destinationAutocomplete;


    /* Display validation error */

    function showError(message, field = null) {

        if (errorMessage) {

            errorMessage.textContent = message;

            errorMessage.hidden = false;

        }

        if (field) {

            field.setAttribute(
                "aria-invalid",
                "true"
            );

            field.focus();

        }

    }


    /* Clear validation errors */

    function clearErrors() {

        if (errorMessage) {

            errorMessage.hidden = true;

            errorMessage.textContent = "";

        }

        form.querySelectorAll(
            '[aria-invalid="true"]'
        ).forEach(function (field) {

            field.removeAttribute("aria-invalid");

        });

    }


    /* Get selected trip type */

    function getTripType() {

        const selected = form.querySelector(
            'input[name="trip"]:checked'
        );

        return selected
            ? selected.value
            : "return";

    }


    /* Initialise dates */

    const today = veloraDateString(new Date());

    departureInput.min = today;

    departureInput.max = veloraFutureDate(365);

    returnInput.min = today;

    returnInput.max = veloraFutureDate(365);

    /* Retrieve booking preferences from URL */

    const bookingParams = new URLSearchParams(
        window.location.search
    );

    const preferredCabin = bookingParams.get("cabin");

    const preferredFare = bookingParams.get("fare");

    const validPreferredFares = [
        "essential",
        "comfort",
        "flex"
    ];

    if ([
        "economy",
        "premium-economy",
        "business",
        "first"
    ].includes(preferredCabin)) {

        cabinInput.value = preferredCabin;

    }

    const requestedPassengers = Number(
        bookingParams.get("passengers")
    );

    if (
        Number.isInteger(requestedPassengers) &&
        requestedPassengers >= 1 &&
        requestedPassengers <= 9
    ) {

        passengersInput.value =
            String(requestedPassengers);

    }

    const requestedTrip = bookingParams.get("trip");

    tripOptions.forEach(option => {

        if (option.value === requestedTrip) {

            option.checked = true;

        }

    });

    function applyRequestedDate(input, parameter) {

        const value = bookingParams.get(parameter);

        if (
            value &&
            /^\d{4}-\d{2}-\d{2}$/.test(value) &&
            value >= input.min &&
            value <= input.max
        ) {

            input.value = value;

        }

    }

    applyRequestedDate(departureInput, "departure");

    applyRequestedDate(returnInput, "return");

    /* Default travel dates */

    if (!departureInput.value) {

        departureInput.value =
            veloraFutureDate(7);

    }

    if (!returnInput.value) {

        returnInput.value =
            veloraFutureDate(14);

    }


    /* Synchronise return date */

    function updateReturnDate() {

        returnInput.min =
            departureInput.value || today;

        if (
            departureInput.value &&
            returnInput.value &&
            returnInput.value < departureInput.value
        ) {

            returnInput.value =
                departureInput.value;

        }

    }

    departureInput.addEventListener(
        "change",
        function () {

            updateReturnDate();

            clearErrors();

        }
    );

    updateReturnDate();


    /* Return and one-way selection */

    function updateTripType() {

        const isOneWay =
            getTripType() === "one-way";

        returnField.hidden = isOneWay;

        returnInput.disabled = isOneWay;

        returnInput.required = !isOneWay;

        bookingDetails.classList.toggle(
            "is-one-way",
            isOneWay
        );

        if (!isOneWay) {

            updateReturnDate();

        }

        clearErrors();

    }

    tripOptions.forEach(function (option) {

        option.addEventListener(
            "change",
            updateTripType
        );

    });

    updateTripType();


    /* Clear errors when form changes */

    form.addEventListener(
        "input",
        clearErrors
    );

    form.addEventListener(
        "change",
        clearErrors
    );


    /* Load airport database */

    submitButton.disabled = true;

    try {

        airports = await loadVeloraAirports();

        /* Restore airports from URL parameters */

        const requestedOrigin = findExactAirport(
            bookingParams.get("origin") || "",
            airports
        );

        const requestedDestination = findExactAirport(
            bookingParams.get("destination") || "",
            airports
        );

        if (requestedOrigin) {

            originInput.value =
                formatAirportLabel(requestedOrigin);

        }

        if (requestedDestination) {

            destinationInput.value =
                formatAirportLabel(requestedDestination);

        }

        originAutocomplete =
            createAirportAutocomplete(
                originInput,
                originSuggestions,
                airports
            );

        destinationAutocomplete =
            createAirportAutocomplete(
                destinationInput,
                destinationSuggestions,
                airports
            );

        submitButton.disabled = false;

    } catch (error) {

        console.error(
            "Velora airport database:",
            error
        );

        showError(

            "The airport database could not be loaded. " +
            "Please refresh the page and try again."

        );

        return;

    }


    /* Swap departure and arrival airports */

    swapButton.addEventListener(
        "click",
        function () {

            const origin =
                originAutocomplete.getAirport();

            const destination =
                destinationAutocomplete.getAirport();

            originAutocomplete.setAirport(
                destination
            );

            destinationAutocomplete.setAirport(
                origin
            );

            clearErrors();

        }
    );


    /* Validate and submit flight search */

    form.addEventListener(
        "submit",
        function (event) {

            event.preventDefault();

            clearErrors();

            originAutocomplete.close();

            destinationAutocomplete.close();


            /* Validate airports */

            const origin =
                originAutocomplete.getAirport();

            const destination =
                destinationAutocomplete.getAirport();

            if (!origin) {

                showError(

                    "Please select a valid departure airport.",

                    originInput

                );

                return;

            }

            if (!destination) {

                showError(

                    "Please select a valid arrival airport.",

                    destinationInput

                );

                return;

            }

            if (origin.code === destination.code) {

                showError(

                    "Departure and arrival airports " +
                    "must be different.",

                    destinationInput

                );

                return;

            }


            /* Validate travel dates */

            const currentDate =
                veloraDateString(new Date());

            const maximumDate =
                veloraFutureDate(365);

            const departure =
                departureInput.value;

            const returnDate =
                returnInput.value;

            const tripType =
                getTripType();

            if (
                !departure ||
                departure < currentDate ||
                departure > maximumDate
            ) {

                showError(

                    "Please select a valid departure date " +
                    "within the next 365 days.",

                    departureInput

                );

                return;

            }

            if (
                tripType === "return" &&
                (
                    !returnDate ||
                    returnDate < departure ||
                    returnDate > maximumDate
                )
            ) {

                showError(

                    "Please select a valid return date " +
                    "on or after your departure date.",

                    returnInput

                );

                return;

            }


            /* Validate passenger count */

            const passengers =
                Number(passengersInput.value);

            if (
                !Number.isInteger(passengers) ||
                passengers < 1 ||
                passengers > 9
            ) {

                showError(

                    "Please select between 1 and 9 passengers.",

                    passengersInput

                );

                return;

            }


            /* Validate cabin class */

            const validCabins = [

                "economy",
                "premium-economy",
                "business",
                "first"

            ];

            const cabin = cabinInput.value;

            if (!validCabins.includes(cabin)) {

                showError(

                    "Please select a valid cabin class.",

                    cabinInput

                );

                return;

            }


            /* Prepare flight search parameters */

            const searchParameters =
                new URLSearchParams({

                    trip: tripType,

                    origin: origin.code,

                    destination: destination.code,

                    departure: departure,

                    passengers: String(passengers),

                    cabin: cabin

                });

            if (tripType === "return") {

                searchParameters.set(
                    "return",
                    returnDate
                );

            }


            /* Transfer preferred fare package */

            if (
                validPreferredFares.includes(preferredFare)
            ) {

                searchParameters.set(
                    "fare",
                    preferredFare
                );

            }

            /* Save search for booking workflow */

            try {

                sessionStorage.setItem(

                    "veloraFlightSearch",

                    JSON.stringify(

                        Object.fromEntries(
                            searchParameters
                        )

                    )

                );

            } catch (error) {

                console.warn(
                    "Flight search storage unavailable."
                );

            }


            /* Navigate to flight results */

            window.location.href =

                "flight-results.html?" +

                searchParameters.toString();

        }
    );

}


/* 06. MANAGE BOOKING AND CHECK-IN
   ================================================== */

function initialiseBookingServices() {

    initialiseBookingServiceForm({

        formId: "manage-preview-form",

        referenceId: "manage-reference",

        surnameId: "manage-surname",

        storageKey: "veloraManageRequest",

        destination: "manage-booking.html"

    });


    initialiseBookingServiceForm({

        formId: "checkin-preview-form",

        referenceId: "checkin-reference",

        surnameId: "checkin-surname",

        storageKey: "veloraCheckinRequest",

        destination: "check-in.html"

    });


    initialiseFlightStatusForm();

}


function initialiseBookingServiceForm(config) {

    const form =
        document.getElementById(config.formId);

    if (!form) return;

    const referenceInput =
        document.getElementById(config.referenceId);

    const surnameInput =
        document.getElementById(config.surnameId);


    /* Disable personal information autocomplete */

    referenceInput.autocomplete = "off";

    surnameInput.autocomplete = "off";


    /* Format booking reference */

    referenceInput.addEventListener(
        "input",
        function () {

            referenceInput.value =
                referenceInput.value
                    .toUpperCase()
                    .replace(/[^A-Z0-9]/g, "")
                    .slice(0, 6);

            referenceInput.setCustomValidity("");

        }
    );

    surnameInput.addEventListener(
        "input",
        function () {

            surnameInput.setCustomValidity("");

        }
    );


    /* Submit booking service request */

    form.addEventListener(
        "submit",
        function (event) {

            event.preventDefault();

            const reference =
                referenceInput.value.trim().toUpperCase();

            const surname =
                surnameInput.value.trim();

            if (!/^[A-Z0-9]{6}$/.test(reference)) {

                referenceInput.setCustomValidity(

                    "Enter a valid six-character " +
                    "booking reference."

                );

                referenceInput.reportValidity();

                return;

            }

            if (!surname) {

                surnameInput.setCustomValidity(

                    "Please enter a fictional " +
                    "passenger surname."

                );

                surnameInput.reportValidity();

                return;

            }


            /* Store fictional details in session only */

            try {

                sessionStorage.setItem(

                    config.storageKey,

                    JSON.stringify({

                        reference: reference,

                        surname: surname

                    })

                );

            } catch (error) {

                alert(

                    "Session storage is unavailable. " +
                    "Please open the booking service page directly."

                );

                return;

            }


            /* Continue to booking service */

            window.location.href =
                config.destination;

        }
    );

}


/* 07. FLIGHT STATUS
   ================================================== */

function initialiseFlightStatusForm() {

    const form = document.getElementById(
        "status-preview-form"
    );

    if (!form) return;

    const flightInput =
        document.getElementById("flight-number");

    const dateInput =
        document.getElementById("status-date");


    /* Default flight status date */

    const yesterday = new Date();

    yesterday.setDate(
        yesterday.getDate() - 1
    );

    dateInput.min =
        veloraDateString(yesterday);

    dateInput.max =
        veloraFutureDate(2);

    dateInput.value =
        veloraDateString(new Date());


    /* Format flight number */

    flightInput.addEventListener(
        "input",
        function () {

            flightInput.value =
                flightInput.value.toUpperCase();

            flightInput.setCustomValidity("");

        }
    );


    /* Validate flight status search */

    form.addEventListener(
        "submit",
        function (event) {

            event.preventDefault();

            let flightNumber =
                flightInput.value
                    .trim()
                    .toUpperCase()
                    .replace(/\s+/g, "");


            /* Accept numbers without airline prefix */

            if (/^\d{1,4}$/.test(flightNumber)) {

                flightNumber =
                    "VA" + flightNumber;

            }


            /* Validate Velora flight number */

            if (!/^VA\d{1,4}$/.test(flightNumber)) {

                flightInput.setCustomValidity(

                    "Enter a Velora Airways flight number, " +
                    "such as VA101."

                );

                flightInput.reportValidity();

                return;

            }

            if (
                !dateInput.value ||
                dateInput.value < dateInput.min ||
                dateInput.value > dateInput.max
            ) {

                dateInput.reportValidity();

                return;

            }


            /* Prepare flight status parameters */

            const parameters =
                new URLSearchParams({

                    flight: flightNumber,

                    date: dateInput.value

                });

            window.location.href =

                "flight-status.html?" +

                parameters.toString();

        }
    );

}


/* ==================================================
   END OF FLIGHT BOOKING JAVASCRIPT
   VELORA AIRWAYS
   ================================================== */
