
"use strict";

/* ==================================================
   VELORA AIRWAYS
   Core Flight Search Engine
   ================================================== */

window.VeloraFlightEngine = (() => {

    const HUB = "KUL";
    const DAY = 86400000;
    const MINUTE = 60000;

    let database = null;
    let loadingPromise = null;

    const formatterCache = new Map();
    const scheduleCache = new Map();


    /* 01. LOAD DATABASES
       ================================================== */

    async function loadJSON(filename) {

        const response = await fetch(`data/${filename}`);

        if (!response.ok) {
            throw new Error(`Unable to load ${filename}`);
        }

        return response.json();
    }

    async function initialise() {

        if (database) return database;

        if (!loadingPromise) {

            loadingPromise = Promise.all([
                loadJSON("airports.json"),
                loadJSON("aircraft.json"),
                loadJSON("flights.json"),
                loadJSON("fares.json")
            ]).then(([airports, aircraft, flights, fares]) => {

                database = {
                    airports,
                    aircraft,
                    flights,
                    fares,

                    airportMap: new Map(
                        airports.map(a => [a.code, a])
                    ),

                    aircraftMap: new Map(
                        aircraft.map(a => [a.id, a])
                    ),

                    flightMap: new Map(
                        flights.map(f => [f.flightNumber, f])
                    )
                };

                return database;

            }).catch(error => {

                loadingPromise = null;
                throw error;

            });

        }

        return loadingPromise;
    }

    function requireDatabase() {

        if (!database) {
            throw new Error(
                "Flight engine has not been initialised."
            );
        }

        return database;
    }


    /* 02. DATE AND TIME UTILITIES
       ================================================== */

    function dateParts(timestamp, timezone) {

        if (!formatterCache.has(timezone)) {

            formatterCache.set(
                timezone,
                new Intl.DateTimeFormat("en-GB", {
                    timeZone: timezone,
                    year: "numeric",
                    month: "2-digit",
                    day: "2-digit",
                    hour: "2-digit",
                    minute: "2-digit",
                    second: "2-digit",
                    hourCycle: "h23"
                })
            );

        }

        const formatter = formatterCache.get(timezone);

        const result = {};

        formatter.formatToParts(
            new Date(timestamp)
        ).forEach(part => {

            if (part.type !== "literal") {
                result[part.type] = part.value;
            }

        });

        return result;
    }

    function localDate(timestamp, timezone) {

        const p = dateParts(timestamp, timezone);

        return `${p.year}-${p.month}-${p.day}`;
    }

    function localTime(timestamp, timezone) {

        const p = dateParts(timestamp, timezone);

        return `${p.hour}:${p.minute}`;
    }

    function isValidDate(date) {

        if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
            return false;
        }

        const value = Date.parse(`${date}T00:00:00Z`);

        return Number.isFinite(value) &&
            new Date(value).toISOString().slice(0, 10) === date;
    }

    function addDays(date, amount) {

        const timestamp =
            Date.parse(`${date}T00:00:00Z`) +
            amount * DAY;

        return new Date(timestamp)
            .toISOString()
            .slice(0, 10);
    }

    function weekday(date) {

        const day = new Date(
            `${date}T00:00:00Z`
        ).getUTCDay();

        return day === 0 ? 7 : day;
    }

    function localToUTC(date, time, timezone) {

        const [year, month, day] =
            date.split("-").map(Number);

        const [hour, minute] =
            time.split(":").map(Number);

        const target = Date.UTC(
            year,
            month - 1,
            day,
            hour,
            minute,
            0
        );

        let guess = target;

        for (let i = 0; i < 6; i++) {

            const p = dateParts(guess, timezone);

            const represented = Date.UTC(
                Number(p.year),
                Number(p.month) - 1,
                Number(p.day),
                Number(p.hour),
                Number(p.minute),
                Number(p.second)
            );

            const difference = target - represented;

            if (difference === 0) {
                return guess;
            }

            guess += difference;
        }

        if (
            localDate(guess, timezone) !== date ||
            localTime(guess, timezone) !== time
        ) {
            throw new Error(
                "Invalid local departure time."
            );
        }

        return guess;
    }

    function formatDuration(minutes) {

        const hours = Math.floor(minutes / 60);
        const remaining = minutes % 60;

        return `${hours}h ${String(remaining)
            .padStart(2, "0")}m`;
    }

    function formatMoney(amount) {

        return new Intl.NumberFormat("en-MY", {
            style: "currency",
            currency: "MYR",
            currencyDisplay: "code",
            minimumFractionDigits: 2
        }).format(amount);
    }

    function roundMoney(amount) {

        return Math.round(
            (amount + Number.EPSILON) * 100
        ) / 100;
    }


    /* 03. AIRPORT AND AIRCRAFT INFORMATION
       ================================================== */

    function getAirport(code) {

        return requireDatabase()
            .airportMap.get(code) || null;
    }

    function getAircraft(id) {

        return requireDatabase()
            .aircraftMap.get(id) || null;
    }

    function getCabin(aircraftId, cabinId) {

        const aircraft = getAircraft(aircraftId);

        if (!aircraft) return null;

        return aircraft.cabins.find(
            cabin => cabin.id === cabinId
        ) || null;
    }


    /* 04. GENERATE DATED FLIGHT INSTANCES
       ================================================== */

    function createFlightInstance(
        flight,
        departureUTC
    ) {

        const origin = getAirport(flight.origin);
        const destination = getAirport(flight.destination);
        const aircraft = getAircraft(flight.aircraftId);

        const arrivalUTC =
            departureUTC +
            flight.durationMinutes * MINUTE;

        const departureDate = localDate(
            departureUTC,
            origin.timezone
        );

        const arrivalDate = localDate(
            arrivalUTC,
            destination.timezone
        );

        const arrivalDayOffset = Math.round(
            (
                Date.parse(`${arrivalDate}T00:00:00Z`) -
                Date.parse(`${departureDate}T00:00:00Z`)
            ) / DAY
        );

        return {
            id: `${flight.flightNumber}-${departureUTC}`,

            flightNumber: flight.flightNumber,

            origin: flight.origin,
            destination: flight.destination,

            originCity: origin.city,
            destinationCity: destination.city,

            originAirport: origin.name,
            destinationAirport: destination.name,

            region: flight.region,

            aircraftId: flight.aircraftId,
            aircraftName: aircraft.name,

            departureUTC,
            arrivalUTC,

            departureDate,
            arrivalDate,

            departureTime: localTime(
                departureUTC,
                origin.timezone
            ),

            arrivalTime: localTime(
                arrivalUTC,
                destination.timezone
            ),

            departureTimezone: origin.timezone,
            arrivalTimezone: destination.timezone,

            arrivalDayOffset,

            durationMinutes: flight.durationMinutes,
            distanceKm: flight.distanceKm,

            availableCabins: [
                ...flight.availableCabins
            ],

            terminal: flight.terminal,

            mealIncluded: flight.mealIncluded
        };
    }

    function createOutbound(flight, date) {

        if (
            !flight.operatingDays.includes(
                weekday(date)
            )
        ) {
            return null;
        }

        const departureUTC = localToUTC(
            date,
            flight.departureTime,
            flight.departureTimezone
        );

        return createFlightInstance(
            flight,
            departureUTC
        );
    }

    function getDatedFlights(flight, date) {

        const key = `${flight.flightNumber}|${date}`;

        if (scheduleCache.has(key)) {
            return scheduleCache.get(key);
        }

        const results = [];

        if (flight.direction === "outbound") {

            const instance = createOutbound(
                flight,
                date
            );

            if (instance) {
                results.push(instance);
            }

        } else {

            const paired = requireDatabase()
                .flightMap.get(
                    flight.departureRule.afterFlight
                );

            if (!paired) {
                throw new Error(
                    "Paired flight schedule is missing."
                );
            }

            /*
               Examine nearby hub departure dates
               to identify the correct local return date.
            */

            for (let offset = -3; offset <= 1; offset++) {

                const hubDate = addDays(date, offset);

                const outbound = createOutbound(
                    paired,
                    hubDate
                );

                if (!outbound) continue;

                const departureUTC =
                    outbound.arrivalUTC +
                    flight.departureRule.turnaroundMinutes *
                    MINUTE;

                const inbound = createFlightInstance(
                    flight,
                    departureUTC
                );

                if (inbound.departureDate === date) {
                    results.push(inbound);
                }

            }

        }

        results.sort(
            (a, b) => a.departureUTC - b.departureUTC
        );

        if (scheduleCache.size >= 10000) {
            scheduleCache.clear();
        }

        scheduleCache.set(key, results);

        return results;
    }


    /* 05. FARE CALCULATIONS
       ================================================== */

    function getFareConfiguration() {

        return requireDatabase().fares;
    }

    function calculateSegmentFare(
        segment,
        cabinId,
        packageId
    ) {

        const fares = getFareConfiguration();

        const cabin = fares.cabinClasses[cabinId];
        const farePackage = fares.farePackages[packageId];

        if (!cabin || !farePackage) {
            throw new Error("Invalid fare selection.");
        }

        if (
            !segment.availableCabins.includes(cabinId)
        ) {
            throw new Error(
                "Selected cabin is unavailable."
            );
        }

        const routeCode =
            segment.origin === HUB
                ? segment.destination
                : segment.origin;

        const baseFare = fares.routeFares[routeCode];

        if (!Number.isFinite(baseFare)) {
            throw new Error("Route fare is missing.");
        }

        return roundMoney(
            baseFare *
            cabin.multiplier *
            farePackage.multiplier
        );
    }

    function calculateItineraryFare(
        segments,
        cabinId,
        packageId,
        passengers = 1
    ) {

        const fares = getFareConfiguration();

        const cabin = fares.cabinClasses[cabinId];
        const farePackage = fares.farePackages[packageId];

        if (!cabin || !farePackage) {
            throw new Error("Invalid fare selection.");
        }

        if (
            !Number.isInteger(passengers) ||
            passengers < 1 ||
            passengers > fares.pricing.maximumPassengers
        ) {
            throw new Error("Invalid passenger count.");
        }

        const segmentPrices = segments.map(segment => ({

            flightNumber: segment.flightNumber,

            price: calculateSegmentFare(
                segment,
                cabinId,
                packageId
            )

        }));

        const perPassenger = roundMoney(
            segmentPrices.reduce(
                (total, item) => total + item.price,
                0
            )
        );

        return {
            currency: fares.currency,

            cabin: cabinId,
            cabinName: cabin.name,

            package: packageId,
            packageName: farePackage.name,

            passengers,

            perPassenger,

            total: roundMoney(
                perPassenger * passengers
            ),

            segmentPrices,

            checkedBaggageKg:
                cabin.checkedBaggageKg +
                farePackage.additionalBaggageKg,

            cabinBaggageKg: cabin.cabinBaggageKg,

            standardSeatIncluded:
                farePackage.standardSeatIncluded ||
                cabin.standardSeatFee === 0,

            preferredSeatIncluded:
                farePackage.preferredSeatIncluded ||
                cabin.preferredSeatFee === 0,

            refundable: farePackage.refundable,

            changeFeeMultiplier:
                farePackage.changeFeeMultiplier,

            pointsMultiplier:
                farePackage.pointsMultiplier,

            loungeAccess: cabin.loungeAccess,

            priorityBoarding: cabin.priorityBoarding,

            taxesIncluded: fares.pricing.taxesIncluded
        };
    }


    /* 06. SIMULATED CABIN CAPACITY
       ================================================== */

    function cabinAvailable(
        flight,
        cabinId,
        passengers
    ) {

        const cabin = getCabin(
            flight.aircraftId,
            cabinId
        );

        return Boolean(
            cabin &&
            cabin.seats >= passengers &&
            flight.availableCabins.includes(cabinId)
        );
    }


    /* 07. BUILD ITINERARIES
       ================================================== */

    function buildItinerary(
        segments,
        cabinId,
        passengers
    ) {

        const first = segments[0];

        const last = segments[
            segments.length - 1
        ];

        const connections = [];

        for (let i = 0; i < segments.length - 1; i++) {

            const current = segments[i];
            const next = segments[i + 1];

            connections.push({

                airport: current.destination,

                city: current.destinationCity,

                durationMinutes: Math.round(
                    (
                        next.departureUTC -
                        current.arrivalUTC
                    ) / MINUTE
                )

            });

        }

        const fares = {};

        Object.keys(
            getFareConfiguration().farePackages
        ).forEach(packageId => {

            fares[packageId] = calculateItineraryFare(
                segments,
                cabinId,
                packageId,
                passengers
            );

        });

        return {

            id: segments.map(
                segment => segment.id
            ).join("_"),

            origin: first.origin,
            destination: last.destination,

            originCity: first.originCity,
            destinationCity: last.destinationCity,

            departureDate: first.departureDate,
            arrivalDate: last.arrivalDate,

            departureTime: first.departureTime,
            arrivalTime: last.arrivalTime,

            departureUTC: first.departureUTC,
            arrivalUTC: last.arrivalUTC,

            durationMinutes: Math.round(
                (
                    last.arrivalUTC -
                    first.departureUTC
                ) / MINUTE
            ),

            stops: segments.length - 1,

            segments,
            connections,

            cabin: cabinId,
            passengers,

            fares,

            lowestFare: fares.essential.total

        };
    }


    /* 08. DIRECT FLIGHT SEARCH
       ================================================== */

    function findDirectFlights(
        origin,
        destination,
        date,
        cabinId,
        passengers
    ) {

        const schedules = requireDatabase()
            .flights.filter(flight =>

                flight.origin === origin &&
                flight.destination === destination &&
                flight.availableCabins.includes(cabinId)

            );

        return schedules.flatMap(flight =>

            getDatedFlights(flight, date)

        ).filter(flight =>

            cabinAvailable(
                flight,
                cabinId,
                passengers
            )

        ).sort(

            (a, b) => a.departureUTC - b.departureUTC

        );
    }


    /* 09. CONNECTING FLIGHT SEARCH
       ================================================== */

    function findConnectingFlights(
        origin,
        destination,
        date,
        cabinId,
        passengers
    ) {

        if (origin === HUB || destination === HUB) {
            return [];
        }

        const minimumConnection = 90;
        const maximumConnection = 720;

        const firstFlights = findDirectFlights(
            origin,
            HUB,
            date,
            cabinId,
            passengers
        );

        const results = [];

        for (const first of firstFlights) {

            const hubArrivalDate = first.arrivalDate;

            for (let offset = 0; offset <= 1; offset++) {

                const connectionDate = addDays(
                    hubArrivalDate,
                    offset
                );

                const secondFlights = findDirectFlights(
                    HUB,
                    destination,
                    connectionDate,
                    cabinId,
                    passengers
                );

                for (const second of secondFlights) {

                    const connectionMinutes = (
                        second.departureUTC -
                        first.arrivalUTC
                    ) / MINUTE;

                    if (
                        connectionMinutes <
                            minimumConnection ||
                        connectionMinutes >
                            maximumConnection
                    ) {
                        continue;
                    }

                    results.push(
                        buildItinerary(
                            [first, second],
                            cabinId,
                            passengers
                        )
                    );

                }

            }

        }

        return results;
    }


    /* 10. SEARCH VALIDATION
       ================================================== */

    function validateSearch(criteria) {

        const fares = getFareConfiguration();

        if (
            !getAirport(criteria.origin) ||
            !getAirport(criteria.destination)
        ) {
            throw new Error(
                "Please select valid airports."
            );
        }

        if (
            criteria.origin === criteria.destination
        ) {
            throw new Error(
                "Departure and destination must be different."
            );
        }

        if (!isValidDate(criteria.date)) {
            throw new Error(
                "Please select a valid travel date."
            );
        }

        const today = localDate(
            Date.now(),
            getAirport(criteria.origin).timezone
        );

        if (criteria.date < today) {
            throw new Error(
                "Travel date cannot be in the past."
            );
        }

        if (criteria.date > addDays(today, 365)) {
            throw new Error(
                "Flights can be searched up to 365 days ahead."
            );
        }

        if (!fares.cabinClasses[criteria.cabin]) {
            throw new Error(
                "Please select a valid cabin class."
            );
        }

        if (
            !Number.isInteger(criteria.passengers) ||
            criteria.passengers < 1 ||
            criteria.passengers >
                fares.pricing.maximumPassengers
        ) {
            throw new Error(
                "Please select a valid passenger count."
            );
        }

    }


    /* 11. MAIN SEARCH FUNCTION
       ================================================== */

    async function searchFlights(options) {

        await initialise();

        const criteria = {

            origin: String(
                options.origin || ""
            ).trim().toUpperCase(),

            destination: String(
                options.destination || ""
            ).trim().toUpperCase(),

            date: String(options.date || ""),

            cabin: options.cabin || "economy",

            passengers: Number(
                options.passengers ?? 1
            )

        };

        validateSearch(criteria);

        const directFlights = findDirectFlights(
            criteria.origin,
            criteria.destination,
            criteria.date,
            criteria.cabin,
            criteria.passengers
        ).map(flight =>

            buildItinerary(
                [flight],
                criteria.cabin,
                criteria.passengers
            )

        );

        const connectingFlights =
            findConnectingFlights(
                criteria.origin,
                criteria.destination,
                criteria.date,
                criteria.cabin,
                criteria.passengers
            );

        const now = Date.now();

        const unique = new Map();

        [
            ...directFlights,
            ...connectingFlights
        ].forEach(itinerary => {

            if (itinerary.departureUTC > now) {

                unique.set(
                    itinerary.id,
                    itinerary
                );

            }

        });

        const results = Array.from(
            unique.values()
        );

        return sortFlights(results, "departure");
    }


    /* 12. SORTING AND FILTERING
       ================================================== */

    function sortFlights(
        itineraries,
        method = "departure"
    ) {

        const results = [...itineraries];

        switch (method) {

            case "price":

                results.sort(
                    (a, b) =>
                        a.lowestFare - b.lowestFare ||
                        a.durationMinutes - b.durationMinutes
                );

                break;

            case "duration":

                results.sort(
                    (a, b) =>
                        a.durationMinutes - b.durationMinutes
                );

                break;

            case "arrival":

                results.sort(
                    (a, b) =>
                        a.arrivalUTC - b.arrivalUTC
                );

                break;

            default:

                results.sort(
                    (a, b) =>
                        a.departureUTC - b.departureUTC
                );

        }

        return results;
    }

    function filterFlights(
        itineraries,
        filters = {}
    ) {

        return itineraries.filter(itinerary => {

            if (
                filters.nonstopOnly &&
                itinerary.stops !== 0
            ) {
                return false;
            }

            if (
                Number.isFinite(filters.maximumPrice) &&
                itinerary.lowestFare >
                    filters.maximumPrice
            ) {
                return false;
            }

            if (filters.aircraftId) {

                const matches =
                    itinerary.segments.some(segment =>

                        segment.aircraftId ===
                        filters.aircraftId

                    );

                if (!matches) return false;
            }

            if (filters.departurePeriod) {

                const hour = Number(
                    itinerary.departureTime.split(":")[0]
                );

                const periods = {

                    morning: hour >= 6 && hour < 12,

                    afternoon: hour >= 12 && hour < 18,

                    evening: hour >= 18 && hour < 24,

                    night: hour >= 0 && hour < 6

                };

                if (
                    !periods[filters.departurePeriod]
                ) {
                    return false;
                }

            }

            return true;

        });
    }


    /* 13. FLIGHT NUMBER LOOKUP
       ================================================== */

    async function findFlightByNumber(
        flightNumber,
        date
    ) {

        await initialise();

        const number = String(flightNumber)
            .replace(/\s+/g, "")
            .toUpperCase();

        const flight = database.flightMap.get(number);

        if (!flight || !isValidDate(date)) {
            return [];
        }

        return getDatedFlights(flight, date);
    }


    /* 14. RETURN FLIGHT SEARCH
       ================================================== */

    async function searchReturnFlights(
        options,
        selectedOutbound = null
    ) {

        const results = await searchFlights({

            origin: options.destination,

            destination: options.origin,

            date: options.returnDate,

            cabin: options.cabin,

            passengers: options.passengers

        });

        if (!selectedOutbound) {
            return results;
        }

        /*
           Prevent the return flight from departing
           before the outbound journey has arrived.
        */

        return results.filter(itinerary =>

            itinerary.departureUTC >=
                selectedOutbound.arrivalUTC +
                90 * MINUTE

        );
    }


    /* 15. COMPLETE JOURNEY PRICING
       ================================================== */

    function calculateJourneyFare(
        outbound,
        outboundPackage,
        inbound = null,
        inboundPackage = null
    ) {

        const outboundFare =
            outbound.fares[outboundPackage];

        if (!outboundFare) {
            throw new Error("Invalid outbound fare.");
        }

        const inboundFare = inbound
            ? inbound.fares[inboundPackage]
            : null;

        if (inbound && !inboundFare) {
            throw new Error("Invalid return fare.");
        }

        if (inbound) {

            if (
                inbound.origin !== outbound.destination ||
                inbound.destination !== outbound.origin ||
                inbound.passengers !== outbound.passengers ||
                inbound.cabin !== outbound.cabin ||
                inbound.departureUTC <
                    outbound.arrivalUTC + 90 * MINUTE
            ) {
                throw new Error(
                    "Invalid return itinerary."
                );
            }

        }

        return {

            currency: "MYR",

            tripType: inbound ? "return" : "one-way",

            passengers: outbound.passengers,

            outbound: outboundFare,

            inbound: inboundFare,

            total: roundMoney(

                outboundFare.total +
                (inboundFare ? inboundFare.total : 0)

            ),

            taxesIncluded: true

        };
    }


    /* 16. PUBLIC ENGINE FUNCTIONS
       ================================================== */

    return Object.freeze({

        initialise,

        getAirport,
        getAircraft,
        getCabin,
        getFareConfiguration,

        searchFlights,
        searchReturnFlights,

        findFlightByNumber,

        calculateSegmentFare,
        calculateItineraryFare,
        calculateJourneyFare,

        sortFlights,
        filterFlights,

        formatMoney,
        formatDuration,

        localDate,
        localTime,
        addDays

    });

})();

/* ==================================================
   END OF VELORA FLIGHT ENGINE
   ================================================== */
