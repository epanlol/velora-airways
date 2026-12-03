
/* ==================================================
   VELORA AIRWAYS
   Aircraft Seat & Additional Services Engine
   ================================================== */

window.VeloraSeatEngine = (() => {

    "use strict";


    /* 01. CONFIGURATION
       ============================================== */

    const STORAGE_KEY = "veloraBookingDraft";

    const CABIN_NAMES = Object.freeze({
        economy: "Economy",
        "premium-economy": "Premium Economy",
        business: "Business",
        first: "First Class"
    });

    const AIRCRAFT_IMAGES = Object.freeze({
        "b737-max8": "assets/images/aircraft/b737-max8.webp",
        "a321neo": "assets/images/aircraft/a321neo.webp",
        "a330-900neo": "assets/images/aircraft/a330-900neo.webp",
        "b787-9": "assets/images/aircraft/b787-9.webp",
        "b777-300er": "assets/images/aircraft/b777-300er.webp",
        "a350-1000": "assets/images/aircraft/a350-1000.webp"
    });

    const WIFI_DESCRIPTIONS = Object.freeze({
        none: "Travel without an additional connectivity package.",
        messaging: "Stay in touch through supported messaging applications.",
        standard: "Browse websites, check emails and stay connected.",
        premium: "Enjoy our enhanced simulated connectivity experience."
    });

    const MEAL_DESCRIPTIONS = Object.freeze({
        standard: "Our standard complimentary onboard meal.",
        vegetarian: "A vegetarian meal without meat or fish.",
        vegan: "A plant-based meal without animal products.",
        halal: "A meal prepared according to halal dietary requirements.",
        child: "A meal designed for younger travellers.",
        diabetic: "A meal designed for passengers requesting diabetic-friendly dining.",
        "gluten-free": "A meal prepared without gluten-containing ingredients."
    });

    let database = null;
    let initialisationPromise = null;


    /* 02. INITIALISATION
       ============================================== */

    function getFlightEngine() {

        if (!window.VeloraFlightEngine) {

            throw new Error(
                "The Velora flight engine is unavailable."
            );

        }

        return window.VeloraFlightEngine;

    }


    async function initialise() {

        if (database) {
            return database;
        }

        if (initialisationPromise) {
            return initialisationPromise;
        }

        initialisationPromise = (async () => {

            const engine = getFlightEngine();

            await engine.initialise();

            database = {
                fares: engine.getFareConfiguration()
            };

            return database;

        })();

        try {

            return await initialisationPromise;

        } catch (error) {

            initialisationPromise = null;
            throw error;

        }

    }


    function requireDatabase() {

        if (!database) {

            throw new Error(
                "The seat engine has not been initialised."
            );

        }

        return database;

    }


    /* 03. GENERAL UTILITIES
       ============================================== */

    function roundMoney(value) {

        const amount = Number(value);

        if (!Number.isFinite(amount) || amount < 0) {

            throw new Error("Invalid monetary amount.");

        }

        return Math.round(
            (amount + Number.EPSILON) * 100
        ) / 100;

    }


    function formatMoney(value) {

        return getFlightEngine().formatMoney(
            roundMoney(value)
        );

    }


    function getCabinName(cabinId) {

        return CABIN_NAMES[cabinId] || cabinId;

    }


    function getAircraftImage(aircraftId) {

        return AIRCRAFT_IMAGES[aircraftId] || null;

    }


    function hashString(value) {

        const text = String(value);

        let hash = 2166136261;

        for (let index = 0; index < text.length; index++) {

            hash ^= text.charCodeAt(index);

            hash = Math.imul(hash, 16777619);

        }

        return hash >>> 0;

    }


    function clone(value) {

        return JSON.parse(JSON.stringify(value));

    }


    /* 04. BOOKING STORAGE
       ============================================== */

    function readBookingDraft() {

        let stored;

        try {

            stored = sessionStorage.getItem(STORAGE_KEY);

        } catch (error) {

            throw new Error(
                "Booking storage is unavailable in this browser."
            );

        }

        if (!stored) {

            throw new Error(
                "No active booking was found. Please select your flights first."
            );

        }

        let draft;

        try {

            draft = JSON.parse(stored);

        } catch (error) {

            throw new Error(
                "Your booking information could not be read."
            );

        }

        validateBookingDraft(draft);

        return draft;

    }


    function saveBookingDraft(draft) {

        validateBookingDraft(draft);

        try {

            sessionStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(draft)
            );

        } catch (error) {

            throw new Error(
                "Your booking changes could not be saved."
            );

        }

        return draft;

    }


    function validateBookingDraft(draft) {

        if (
            !draft ||
            !draft.search ||
            !draft.outbound ||
            !draft.outbound.itinerary ||
            !draft.pricing
        ) {

            throw new Error(
                "Your flight selection is incomplete."
            );

        }

        const passengerCount = Number(
            draft.search.passengers
        );

        if (
            !Number.isInteger(passengerCount) ||
            passengerCount < 1 ||
            passengerCount > 9
        ) {

            throw new Error(
                "The booking contains an invalid passenger count."
            );

        }

        if (
            !Array.isArray(draft.passengers) ||
            draft.passengers.length !== passengerCount
        ) {

            throw new Error(
                "Please complete all passenger details before selecting seats."
            );

        }

        if (
            draft.search.tripType === "return" &&
            (!draft.inbound || !draft.inbound.itinerary)
        ) {

            throw new Error(
                "Your return flight selection is incomplete."
            );

        }

        if (!CABIN_NAMES[draft.search.cabin]) {

            throw new Error(
                "The selected cabin class is invalid."
            );

        }

        if (
            !Number.isFinite(Number(draft.pricing.total)) ||
            Number(draft.pricing.total) < 0
        ) {

            throw new Error(
                "The booking fare is invalid."
            );

        }

        return true;

    }


    /* 05. PASSENGER INFORMATION
       ============================================== */

    function getPassengers(draft) {

        return draft.passengers.map((passenger, index) => {

            const givenName = String(
                passenger.givenName ||
                passenger.firstName ||
                passenger.givenNames ||
                ""
            ).trim();

            const surname = String(
                passenger.surname ||
                passenger.lastName ||
                passenger.familyName ||
                ""
            ).trim();

            const fullName = [
                givenName,
                surname
            ].filter(Boolean).join(" ");

            return {

                id: `P${index + 1}`,

                index,

                name:
                    fullName ||
                    passenger.fullName ||
                    passenger.name ||
                    `Passenger ${index + 1}`,

                title: passenger.title || "",

                givenName,

                surname,

                description: `Passenger ${index + 1}`,

                original: passenger

            };

        });

    }


    /* 06. FLIGHT SEGMENTS
       ============================================== */

    function getSegments(draft) {

        const segments = [];

        function addJourney(selection, direction) {

            if (!selection) {
                return;
            }

            const itinerary = selection.itinerary;

            const packageId =
                selection.package ||
                selection.packageId;

            if (
                !itinerary ||
                !Array.isArray(itinerary.segments) ||
                itinerary.segments.length === 0
            ) {

                throw new Error(
                    "Flight segment information is incomplete."
                );

            }

            const fare = itinerary.fares?.[packageId];

            if (!fare) {

                throw new Error(
                    "The selected fare package is unavailable."
                );

            }

            itinerary.segments.forEach((segment, index) => {

                segments.push({

                    ...segment,

                    id: [
                        direction,
                        index + 1,
                        segment.flightNumber,
                        segment.departureDate
                    ].join("-"),

                    originalId: segment.id,

                    direction,

                    directionLabel:
                        direction === "outbound"
                            ? "Outbound"
                            : "Return",

                    segmentNumber: index + 1,

                    segmentCount: itinerary.segments.length,

                    cabin: draft.search.cabin,

                    cabinName: getCabinName(
                        draft.search.cabin
                    ),

                    packageId,

                    packageName: fare.packageName,

                    fare

                });

            });

        }

        addJourney(draft.outbound, "outbound");

        if (draft.inbound) {

            addJourney(draft.inbound, "inbound");

        }

        return segments;

    }


    function findSegment(draft, segmentId) {

        const segment = getSegments(draft).find(
            item => item.id === segmentId
        );

        if (!segment) {

            throw new Error("Flight segment not found.");

        }

        return segment;

    }


    function findPassenger(draft, passengerId) {

        const passenger = getPassengers(draft).find(
            item => item.id === passengerId
        );

        if (!passenger) {

            throw new Error("Passenger not found.");

        }

        return passenger;

    }


    /* 07. CABIN LAYOUT
       ============================================== */

    function normaliseSeatGroups(groups) {

        if (typeof groups === "string") {

            groups = groups.split(/[\s|/]+/);

        }

        if (!Array.isArray(groups) || !groups.length) {

            throw new Error(
                "The aircraft seat layout is unavailable."
            );

        }

        return groups.map(group => {

            if (
                group &&
                typeof group === "object" &&
                !Array.isArray(group)
            ) {

                group = group.seats || group.letters;

            }

            const letters = Array.isArray(group)
                ? group.map(String)
                : String(group).match(/[A-Z]/gi);

            if (!letters || !letters.length) {

                throw new Error(
                    "The aircraft contains an invalid seat group."
                );

            }

            return letters.map(
                letter => letter.trim().toUpperCase()
            );

        });

    }


    function getCabinLayout(aircraftId, cabinId) {

        const engine = getFlightEngine();

        const aircraft = engine.getAircraft(aircraftId);

        const cabin = engine.getCabin(
            aircraftId,
            cabinId
        );

        if (!aircraft || !cabin) {

            throw new Error(
                "The selected cabin is unavailable on this aircraft."
            );

        }

        const seatGroups = normaliseSeatGroups(
            cabin.seatGroups
        );

        const startRow = Number(cabin.startRow);

        const endRow = Number(cabin.endRow);

        if (
            !Number.isInteger(startRow) ||
            !Number.isInteger(endRow) ||
            startRow < 1 ||
            endRow < startRow
        ) {

            throw new Error(
                "The aircraft contains invalid row information."
            );

        }

        const excludedSeats = new Set(

            (cabin.excludedSeats || []).map(
                seat => String(seat).toUpperCase()
            )

        );

        const allLetters = seatGroups.flat();

        if (
            new Set(allLetters).size !== allLetters.length
        ) {

            throw new Error(
                "The aircraft contains duplicate seat columns."
            );

        }

        return {

            aircraftId,

            aircraftName: aircraft.name,

            cabinId,

            cabinName: getCabinName(cabinId),

            totalSeats: Number(cabin.seats),

            startRow,

            endRow,

            seatGroups,

            excludedSeats,

            allLetters

        };

    }


    /* 08. SEAT POSITION
       ============================================== */

    function getSeatPosition(letter, seatGroups) {

        const firstGroup = seatGroups[0];

        const lastGroup =
            seatGroups[seatGroups.length - 1];

        const firstLetter = firstGroup[0];

        const lastLetter =
            lastGroup[lastGroup.length - 1];

        if (
            letter === firstLetter ||
            letter === lastLetter
        ) {

            return "Window";

        }

        for (
            let index = 0;
            index < seatGroups.length;
            index++
        ) {

            const group = seatGroups[index];

            const isLeftAisle =
                index > 0 &&
                letter === group[0];

            const isRightAisle =
                index < seatGroups.length - 1 &&
                letter === group[group.length - 1];

            if (isLeftAisle || isRightAisle) {

                return "Aisle";

            }

        }

        return "Middle";

    }


    /* 09. PREFERRED SEATS
       ============================================== */

    function isPreferredSeat(row, layout) {

        const rowCount =
            layout.endRow - layout.startRow + 1;

        const preferredRows = new Set([
            layout.startRow
        ]);

        if (rowCount >= 8) {

            preferredRows.add(layout.startRow + 1);

        }

        if (rowCount >= 16) {

            preferredRows.add(
                layout.startRow +
                Math.floor(rowCount / 2)
            );

        }

        return preferredRows.has(row);

    }


    /* 10. SIMULATED SEAT AVAILABILITY
       ============================================== */

    function getOccupancyRate(cabinId) {

        const rates = {

            economy: 0.30,

            "premium-economy": 0.25,

            business: 0.20,

            first: 0.15

        };

        return rates[cabinId] ?? 0.25;

    }


    function getSeatInventory(segment, passengerCount = 1) {

        const layout = getCabinLayout(
            segment.aircraftId,
            segment.cabin
        );

        const seats = [];

        for (
            let row = layout.startRow;
            row <= layout.endRow;
            row++
        ) {

            layout.seatGroups.forEach((group, groupIndex) => {

                group.forEach(letter => {

                    const number = `${row}${letter}`;

                    if (layout.excludedSeats.has(number)) {

                        return;

                    }

                    const seed = [
                        segment.flightNumber,
                        segment.departureDate,
                        segment.aircraftId,
                        segment.cabin,
                        number
                    ].join("|");

                    const occupancyScore =
                        hashString(seed) / 4294967296;

                    seats.push({

                        number,

                        row,

                        letter,

                        groupIndex,

                        position: getSeatPosition(
                            letter,
                            layout.seatGroups
                        ),

                        preferred: isPreferredSeat(
                            row,
                            layout
                        ),

                        occupancyScore,

                        occupied:
                            occupancyScore <
                            getOccupancyRate(segment.cabin)

                    });

                });

            });

        }

        if (seats.length !== layout.totalSeats) {

            throw new Error(
                "The generated seat count does not match the aircraft database."
            );

        }

        if (seats.length < passengerCount) {

            throw new Error(
                "This cabin cannot accommodate all passengers."
            );

        }

        const availableCount = seats.filter(
            seat => !seat.occupied
        ).length;

        if (availableCount < passengerCount) {

            const required =
                passengerCount - availableCount;

            seats
                .filter(seat => seat.occupied)
                .sort(
                    (a, b) =>
                        b.occupancyScore - a.occupancyScore
                )
                .slice(0, required)
                .forEach(seat => {

                    seat.occupied = false;

                });

        }

        return {

            layout,

            seats,

            totalSeats: seats.length,

            occupiedSeats: seats.filter(
                seat => seat.occupied
            ).length,

            availableSeats: seats.filter(
                seat => !seat.occupied
            ).length

        };

    }


    /* 11. FARE CONFIGURATION
       ============================================== */

    function getCabinFare(cabinId) {

        const fares = requireDatabase().fares;

        const cabin = fares.cabinClasses[cabinId];

        if (!cabin) {

            throw new Error(
                "Cabin pricing information is unavailable."
            );

        }

        return cabin;

    }


    function getFarePackage(packageId) {

        const fares = requireDatabase().fares;

        const farePackage = fares.farePackages[packageId];

        if (!farePackage) {

            throw new Error(
                "Fare package information is unavailable."
            );

        }

        return farePackage;

    }


    function getSeatPrices(segment) {

        const cabin = getCabinFare(segment.cabin);

        const farePackage = getFarePackage(
            segment.packageId
        );

        const standard =
            farePackage.standardSeatIncluded ||
            segment.cabin === "first"
                ? 0
                : Number(cabin.standardSeatFee);

        const preferred =
            farePackage.preferredSeatIncluded ||
            segment.cabin === "first"
                ? 0
                : Number(cabin.preferredSeatFee);

        return {

            standard: roundMoney(standard),

            preferred: roundMoney(preferred),

            currency: "MYR"

        };

    }


    function getSeatPrice(segment, seat) {

        const prices = getSeatPrices(segment);

        return seat.preferred
            ? prices.preferred
            : prices.standard;

    }


    function getFareDescription(segment) {

        const prices = getSeatPrices(segment);

        if (
            prices.standard === 0 &&
            prices.preferred === 0
        ) {

            return "Standard and preferred seat selection are included in your fare.";

        }

        if (prices.standard === 0) {

            return "Standard seat selection is included. Preferred seats are available for an additional fee.";

        }

        return "Choose a standard or preferred seat for an additional fee, or receive a complimentary automatic assignment.";

    }


    /* 12. SELECTION STORAGE STRUCTURE
       ============================================== */

    function createEmptySelection() {

        return {

            seat: null,

            extraBaggageKg: 0,

            meal: "standard",

            wifi: "none"

        };

    }


    function initialiseSelections(draft) {

        const previous =
            draft.seatSelections &&
            typeof draft.seatSelections === "object"
                ? draft.seatSelections
                : {};

        const selections = {};

        const segments = getSegments(draft);

        const passengers = getPassengers(draft);

        segments.forEach(segment => {

            selections[segment.id] = {};

            passengers.forEach(passenger => {

                const existing =
                    previous[segment.id]?.[passenger.id];

                selections[segment.id][passenger.id] = {

                    ...createEmptySelection(),

                    ...(existing || {})

                };

            });

        });

        draft.seatSelections = selections;

        return selections;

    }


    function getSelection(
        draft,
        segmentId,
        passengerId
    ) {

        findSegment(draft, segmentId);

        findPassenger(draft, passengerId);

        if (
            !draft.seatSelections ||
            !draft.seatSelections[segmentId] ||
            !draft.seatSelections[segmentId][passengerId]
        ) {

            initialiseSelections(draft);

        }

        return draft.seatSelections[segmentId][passengerId];

    }


    /* 13. ASSIGNED SEATS
       ============================================== */

    function getAssignedSeats(draft, segmentId) {

        const assigned = new Map();

        getPassengers(draft).forEach(passenger => {

            const selection = getSelection(
                draft,
                segmentId,
                passenger.id
            );

            if (selection.seat?.number) {

                assigned.set(

                    selection.seat.number,

                    {

                        passengerId: passenger.id,

                        passengerName: passenger.name,

                        seat: selection.seat

                    }

                );

            }

        });

        return assigned;

    }


    /* 14. INTERACTIVE SEAT MAP
       ============================================== */

    function getSeatMap(
        draft,
        segmentId,
        passengerId
    ) {

        const segment = findSegment(
            draft,
            segmentId
        );

        findPassenger(draft, passengerId);

        const inventory = getSeatInventory(

            segment,

            getPassengers(draft).length

        );

        const assigned = getAssignedSeats(
            draft,
            segmentId
        );

        const seats = inventory.seats.map(seat => {

            const assignment = assigned.get(
                seat.number
            );

            let state;

            if (assignment) {

                state =
                    assignment.passengerId === passengerId
                        ? "selected"
                        : "assigned";

            } else if (seat.occupied) {

                state = "occupied";

            } else if (seat.preferred) {

                state = "preferred";

            } else {

                state = "available";

            }

            return {

                ...seat,

                state,

                price: getSeatPrice(segment, seat),

                assignedPassenger:
                    assignment?.passengerName || null,

                disabled:
                    state === "occupied" ||
                    state === "assigned"

            };

        });

        const seatMap = new Map(

            seats.map(seat => [
                seat.number,
                seat
            ])

        );

        const rows = [];

        for (
            let row = inventory.layout.startRow;
            row <= inventory.layout.endRow;
            row++
        ) {

            rows.push({

                number: row,

                groups: inventory.layout.seatGroups.map(

                    group => group.map(letter => {

                        return seatMap.get(
                            `${row}${letter}`
                        ) || null;

                    })

                )

            });

        }

        return {

            segment,

            layout: inventory.layout,

            rows,

            seats,

            prices: getSeatPrices(segment),

            totalSeats: inventory.totalSeats,

            availableSeats: seats.filter(

                seat =>
                    seat.state === "available" ||
                    seat.state === "preferred"

            ).length

        };

    }


    /* 15. MANUAL SEAT SELECTION
       ============================================== */

    function selectSeat(
        draft,
        segmentId,
        passengerId,
        seatNumber
    ) {

        const map = getSeatMap(
            draft,
            segmentId,
            passengerId
        );

        const number = String(
            seatNumber
        ).trim().toUpperCase();

        const seat = map.seats.find(
            item => item.number === number
        );

        if (!seat) {

            throw new Error(
                "The selected seat does not exist."
            );

        }

        if (seat.disabled) {

            throw new Error(
                "This seat is unavailable. Please choose another seat."
            );

        }

        const selection = getSelection(
            draft,
            segmentId,
            passengerId
        );

        if (selection.seat?.number === number) {

            return selection.seat;

        }

        selection.seat = {

            number: seat.number,

            row: seat.row,

            letter: seat.letter,

            position: seat.position,

            preferred: seat.preferred,

            assignmentType: "manual",

            price: getSeatPrice(
                map.segment,
                seat
            )

        };

        return selection.seat;

    }


    /* 16. REMOVE SEAT SELECTION
       ============================================== */

    function removeSeat(
        draft,
        segmentId,
        passengerId
    ) {

        const selection = getSelection(
            draft,
            segmentId,
            passengerId
        );

        selection.seat = null;

        return selection;

    }


    /* 17. AUTOMATIC SEAT ASSIGNMENT
       ============================================== */

    function autoAssignSeat(
        draft,
        segmentId,
        passengerId
    ) {

        const selection = getSelection(
            draft,
            segmentId,
            passengerId
        );

        if (selection.seat) {

            return selection.seat;

        }

        const map = getSeatMap(
            draft,
            segmentId,
            passengerId
        );

        const available = map.seats.filter(

            seat =>
                seat.state === "available" ||
                seat.state === "preferred"

        );

        if (!available.length) {

            throw new Error(
                "No available seats remain in this cabin."
            );

        }

        const standardSeats = available.filter(
            seat => !seat.preferred
        );

        const candidates = standardSeats.length
            ? standardSeats
            : available;

        candidates.sort((a, b) => {

            if (a.row !== b.row) {

                return a.row - b.row;

            }

            return a.letter.localeCompare(b.letter);

        });

        const seat = candidates[0];

        selection.seat = {

            number: seat.number,

            row: seat.row,

            letter: seat.letter,

            position: seat.position,

            preferred: seat.preferred,

            assignmentType: "automatic",

            price: 0

        };

        return selection.seat;

    }


    function autoAssignAll(draft) {

        const backup = clone(
            initialiseSelections(draft)
        );

        const assigned = [];

        try {

            getSegments(draft).forEach(segment => {

                getPassengers(draft).forEach(passenger => {

                    const selection = getSelection(

                        draft,

                        segment.id,

                        passenger.id

                    );

                    if (!selection.seat) {

                        const seat = autoAssignSeat(

                            draft,

                            segment.id,

                            passenger.id

                        );

                        assigned.push({

                            segmentId: segment.id,

                            passengerId: passenger.id,

                            seat

                        });

                    }

                });

            });

        } catch (error) {

            draft.seatSelections = backup;

            throw error;

        }

        return assigned;

    }


    /* 18. SEAT COMPLETION
       ============================================== */

    function getSeatCompletion(draft) {

        const segments = getSegments(draft);

        const passengers = getPassengers(draft);

        let assigned = 0;

        const total =
            segments.length * passengers.length;

        const bySegment = {};

        segments.forEach(segment => {

            let segmentAssigned = 0;

            passengers.forEach(passenger => {

                const selection = getSelection(

                    draft,

                    segment.id,

                    passenger.id

                );

                if (selection.seat) {

                    assigned++;

                    segmentAssigned++;

                }

            });

            bySegment[segment.id] = {

                assigned: segmentAssigned,

                total: passengers.length,

                complete:
                    segmentAssigned === passengers.length

            };

        });

        return {

            assigned,

            total,

            remaining: total - assigned,

            percentage: total
                ? Math.round(assigned / total * 100)
                : 0,

            complete: assigned === total,

            bySegment

        };

    }


    /* 19. INCLUDED BAGGAGE
       ============================================== */

    function getIncludedBaggage(segment) {

        const cabin = getCabinFare(segment.cabin);

        const farePackage = getFarePackage(
            segment.packageId
        );

        return {

            checkedKg:

                Number(cabin.checkedBaggageKg) +

                Number(farePackage.additionalBaggageKg),

            cabinKg: Number(cabin.cabinBaggageKg)

        };

    }


    /* 20. EXTRA BAGGAGE PRICING
       ============================================== */

    function getBaggageOptions(segment) {

        const fares = requireDatabase().fares;

        const availableKg =
            fares.additionalServices.extraBaggage.availableKg;

        const regionalFee =
            fares.regionalFees[segment.region];

        if (!regionalFee) {

            throw new Error(
                "Baggage pricing is unavailable for this region."
            );

        }

        const included = getIncludedBaggage(segment);

        const pricePer5Kg = Number(
            regionalFee.extraBaggagePer5Kg
        );

        return availableKg.map(value => {

            const kg = Number(value);

            return {

                kg,

                label: kg === 0
                    ? "No extra baggage"
                    : `+${kg} kg`,

                description:
                    `${included.checkedKg + kg} kg total allowance`,

                totalKg: included.checkedKg + kg,

                price: roundMoney(
                    kg / 5 * pricePer5Kg
                )

            };

        });

    }


    function setExtraBaggage(
        draft,
        segmentId,
        passengerId,
        extraKg
    ) {

        const segment = findSegment(
            draft,
            segmentId
        );

        const option = getBaggageOptions(segment).find(

            item => item.kg === Number(extraKg)

        );

        if (!option) {

            throw new Error(
                "Invalid additional baggage allowance."
            );

        }

        const selection = getSelection(

            draft,

            segmentId,

            passengerId

        );

        selection.extraBaggageKg = option.kg;

        return option;

    }


    /* 21. MEAL PREFERENCES
       ============================================== */

    function getMealOptions() {

        const fares = requireDatabase().fares;

        return fares.additionalServices.specialMeals.map(

            meal => ({

                id: meal.id,

                name: meal.name,

                price: roundMoney(meal.price ?? 0),

                description:
                    MEAL_DESCRIPTIONS[meal.id] ||
                    "Complimentary meal preference."

            })

        );

    }


    function setMealPreference(
        draft,
        segmentId,
        passengerId,
        mealId
    ) {

        const meal = getMealOptions().find(

            item => item.id === mealId

        );

        if (!meal) {

            throw new Error(
                "Invalid meal preference."
            );

        }

        const selection = getSelection(

            draft,

            segmentId,

            passengerId

        );

        selection.meal = meal.id;

        return meal;

    }


    /* 22. WI-FI PACKAGES
       ============================================== */

    function getWifiOptions() {

        const fares = requireDatabase().fares;

        const configuration =
            fares.additionalServices.wifi;

        const options = [

            {

                id: "none",

                name: "No Wi-Fi package",

                price: 0,

                description: WIFI_DESCRIPTIONS.none

            }

        ];

        const source =
            configuration.packages || configuration;

        const entries = Array.isArray(source)

            ? source.map(item => [
                item.id,
                item
            ])

            : Object.entries(source);

        entries.forEach(([id, value]) => {

            if (
                !["messaging", "standard", "premium"]
                    .includes(id)
            ) {

                return;

            }

            const price = typeof value === "object"
                ? value.price
                : value;

            const name = typeof value === "object" &&
                value.name

                ? value.name

                : id.charAt(0).toUpperCase() +
                    id.slice(1);

            options.push({

                id,

                name,

                price: roundMoney(price),

                description:
                    WIFI_DESCRIPTIONS[id] ||
                    "In-flight connectivity package."

            });

        });

        return options;

    }


    function setWifiPackage(
        draft,
        segmentId,
        passengerId,
        wifiId
    ) {

        const option = getWifiOptions().find(

            item => item.id === wifiId

        );

        if (!option) {

            throw new Error(
                "Invalid connectivity package."
            );

        }

        const selection = getSelection(

            draft,

            segmentId,

            passengerId

        );

        selection.wifi = option.id;

        return option;

    }


    /* 23. RESET ADDITIONAL SERVICES
       ============================================== */

    function resetExtras(
        draft,
        segmentId,
        passengerId
    ) {

        const selection = getSelection(

            draft,

            segmentId,

            passengerId

        );

        selection.extraBaggageKg = 0;

        selection.meal = "standard";

        selection.wifi = "none";

        return selection;

    }


    /* 24. INDIVIDUAL PASSENGER PRICING
       ============================================== */

    function calculateSelectionPrice(
        draft,
        segmentId,
        passengerId
    ) {

        const segment = findSegment(
            draft,
            segmentId
        );

        const selection = getSelection(

            draft,

            segmentId,

            passengerId

        );

        let seatFee = 0;

        if (selection.seat) {

            const inventory = getSeatInventory(

                segment,

                getPassengers(draft).length

            );

            const seat = inventory.seats.find(

                item =>
                    item.number === selection.seat.number

            );

            if (!seat || seat.occupied) {

                throw new Error(
                    "A selected seat is no longer valid."
                );

            }

            seatFee =
                selection.seat.assignmentType === "automatic"

                    ? 0

                    : getSeatPrice(segment, seat);

        }

        const baggage = getBaggageOptions(segment).find(

            option =>
                option.kg === Number(
                    selection.extraBaggageKg
                )

        );

        const meal = getMealOptions().find(

            option => option.id === selection.meal

        );

        const wifi = getWifiOptions().find(

            option => option.id === selection.wifi

        );

        if (!baggage || !meal || !wifi) {

            throw new Error(
                "The booking contains an invalid additional service."
            );

        }

        const baggageFee = baggage.price;

        const mealFee = meal.price;

        const wifiFee = wifi.price;

        return {

            seatFee: roundMoney(seatFee),

            baggageFee,

            mealFee,

            wifiFee,

            total: roundMoney(

                seatFee +

                baggageFee +

                mealFee +

                wifiFee

            ),

            baggage,

            meal,

            wifi

        };

    }


    /* 25. COMPLETE BOOKING PRICE
       ============================================== */

    function calculateBookingTotal(draft) {

        const engine = getFlightEngine();

        const journeyFare = engine.calculateJourneyFare(

            draft.outbound.itinerary,

            draft.outbound.package,

            draft.inbound?.itinerary || null,

            draft.inbound?.package || null

        );

        const baseFare = roundMoney(journeyFare.total);

        let seatFees = 0;

        let baggageFees = 0;

        let mealFees = 0;

        let wifiFees = 0;

        const details = [];

        getSegments(draft).forEach(segment => {

            getPassengers(draft).forEach(passenger => {

                const price = calculateSelectionPrice(

                    draft,

                    segment.id,

                    passenger.id

                );

                seatFees += price.seatFee;

                baggageFees += price.baggageFee;

                mealFees += price.mealFee;

                wifiFees += price.wifiFee;

                details.push({

                    segmentId: segment.id,

                    passengerId: passenger.id,

                    ...price

                });

            });

        });

        seatFees = roundMoney(seatFees);

        baggageFees = roundMoney(baggageFees);

        mealFees = roundMoney(mealFees);

        wifiFees = roundMoney(wifiFees);

        const extrasTotal = roundMoney(

            baggageFees +

            mealFees +

            wifiFees

        );

        const additionalTotal = roundMoney(

            seatFees +

            extrasTotal

        );

        return {

            currency: "MYR",

            baseFare,

            seatFees,

            baggageFees,

            mealFees,

            wifiFees,

            extrasTotal,

            additionalTotal,

            total: roundMoney(

                baseFare + additionalTotal

            ),

            taxesIncluded: true,

            details

        };

    }


    /* 26. SEAT ASSIGNMENT SUMMARY
       ============================================== */

    function getSeatAssignmentSummary(draft) {

        const summary = [];

        getSegments(draft).forEach(segment => {

            getPassengers(draft).forEach(passenger => {

                const selection = getSelection(

                    draft,

                    segment.id,

                    passenger.id

                );

                const price = calculateSelectionPrice(

                    draft,

                    segment.id,

                    passenger.id

                );

                summary.push({

                    segmentId: segment.id,

                    passengerId: passenger.id,

                    passengerName: passenger.name,

                    flightNumber: segment.flightNumber,

                    route:
                        `${segment.origin} - ${segment.destination}`,

                    seatNumber:
                        selection.seat?.number || null,

                    position:
                        selection.seat?.position || null,

                    assignmentType:
                        selection.seat?.assignmentType || null,

                    price: price.seatFee

                });

            });

        });

        return summary;

    }


    /* 27. ADDITIONAL SERVICES SUMMARY
       ============================================== */

    function getExtrasSummary(draft) {

        const summary = [];

        getSegments(draft).forEach(segment => {

            getPassengers(draft).forEach(passenger => {

                const selection = getSelection(

                    draft,

                    segment.id,

                    passenger.id

                );

                const price = calculateSelectionPrice(

                    draft,

                    segment.id,

                    passenger.id

                );

                const common = {

                    segmentId: segment.id,

                    passengerId: passenger.id,

                    passengerName: passenger.name,

                    flightNumber: segment.flightNumber,

                    route:
                        `${segment.origin} - ${segment.destination}`

                };

                if (selection.extraBaggageKg > 0) {

                    summary.push({

                        ...common,

                        type: "baggage",

                        name:
                            `Extra baggage +${selection.extraBaggageKg} kg`,

                        price: price.baggageFee

                    });

                }

                if (selection.meal !== "standard") {

                    summary.push({

                        ...common,

                        type: "meal",

                        name: price.meal.name,

                        price: price.mealFee

                    });

                }

                if (selection.wifi !== "none") {

                    summary.push({

                        ...common,

                        type: "wifi",

                        name: `${price.wifi.name} Wi-Fi`,

                        price: price.wifiFee

                    });

                }

            });

        });

        return summary;

    }


    /* 28. VALIDATE ALL SELECTIONS
       ============================================== */

    function validateSelections(
        draft,
        requireComplete = false
    ) {

        validateBookingDraft(draft);

        const passengers = getPassengers(draft);

        const segments = getSegments(draft);

        segments.forEach(segment => {

            const inventory = getSeatInventory(

                segment,

                passengers.length

            );

            const usedSeats = new Set();

            passengers.forEach(passenger => {

                const selection = getSelection(

                    draft,

                    segment.id,

                    passenger.id

                );

                if (!selection.seat) {

                    if (requireComplete) {

                        throw new Error(
                            "All passengers must have a seat assignment."
                        );

                    }

                } else {

                    const seat = inventory.seats.find(

                        item =>
                            item.number ===
                            selection.seat.number

                    );

                    if (!seat || seat.occupied) {

                        throw new Error(
                            "The booking contains an unavailable seat."
                        );

                    }

                    if (usedSeats.has(seat.number)) {

                        throw new Error(
                            "Two passengers cannot occupy the same seat."
                        );

                    }

                    if (
                        !["manual", "automatic"].includes(
                            selection.seat.assignmentType
                        )
                    ) {

                        throw new Error(
                            "Invalid seat assignment type."
                        );

                    }

                    usedSeats.add(seat.number);

                }

                calculateSelectionPrice(

                    draft,

                    segment.id,

                    passenger.id

                );

            });

        });

        return true;

    }


    /* 29. SAVE CURRENT PROGRESS
       ============================================== */

    function saveProgress(draft) {

        validateSelections(draft);

        draft.additionalPricing =
            calculateBookingTotal(draft);

        draft.updatedAt =
            new Date().toISOString();

        draft.status = "seats-in-progress";

        saveBookingDraft(draft);

        return draft;

    }


    /* 30. COMPLETE SEATS AND EXTRAS
       ============================================== */

    function completeSelections(draft) {

        autoAssignAll(draft);

        validateSelections(draft, true);

        draft.additionalPricing =
            calculateBookingTotal(draft);

        draft.seatSummary =
            getSeatAssignmentSummary(draft);

        draft.extrasSummary =
            getExtrasSummary(draft);

        draft.updatedAt =
            new Date().toISOString();

        draft.status = "seats-completed";

        saveBookingDraft(draft);

        return draft;

    }


    /* 31. PREPARE BOOKING
       ============================================== */

    async function prepareBooking() {

        await initialise();

        const draft = readBookingDraft();

        initialiseSelections(draft);

        validateSelections(draft);

        return {

            draft,

            passengers: getPassengers(draft),

            segments: getSegments(draft),

            completion: getSeatCompletion(draft),

            pricing: calculateBookingTotal(draft)

        };

    }


    /* 32. PUBLIC ENGINE API
       ============================================== */

    return Object.freeze({

        initialise,

        prepareBooking,

        readBookingDraft,

        saveBookingDraft,

        validateBookingDraft,

        getPassengers,

        getSegments,

        findSegment,

        findPassenger,

        getCabinName,

        getAircraftImage,

        getCabinLayout,

        getSeatInventory,

        getSeatPosition,

        getSeatPrices,

        getSeatPrice,

        getFareDescription,

        initialiseSelections,

        getSelection,

        getAssignedSeats,

        getSeatMap,

        selectSeat,

        removeSeat,

        autoAssignSeat,

        autoAssignAll,

        getSeatCompletion,

        getIncludedBaggage,

        getBaggageOptions,

        setExtraBaggage,

        getMealOptions,

        setMealPreference,

        getWifiOptions,

        setWifiPackage,

        resetExtras,

        calculateSelectionPrice,

        calculateBookingTotal,

        getSeatAssignmentSummary,

        getExtrasSummary,

        validateSelections,

        saveProgress,

        completeSelections,

        formatMoney,

        roundMoney

    });

})();


/* ==================================================
   END OF VELORA SEAT ENGINE
   ================================================== */
