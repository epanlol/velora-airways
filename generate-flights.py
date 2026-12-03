
import json
import math
from pathlib import Path
from collections import Counter, defaultdict

# ==================================================
# VELORA AIRWAYS
# Flight Schedule Database Generator
# ==================================================

ROOT = Path(__file__).resolve().parent
DATA = ROOT / "data"

AIRLINE_PREFIX = "VL"
HUB = "KUL"

DAILY = [1, 2, 3, 4, 5, 6, 7]
MON_WED_FRI_SUN = [1, 3, 5, 7]
TUE_THU_SAT = [2, 4, 6]


# 01. LOAD EXISTING DATABASES
# ==================================================

with (DATA / "airports.json").open(
    "r", encoding="utf-8"
) as file:
    airports = {
        a["code"]: a for a in json.load(file)
    }

with (DATA / "aircraft.json").open(
    "r", encoding="utf-8"
) as file:
    aircraft = {
        a["id"]: a for a in json.load(file)
    }


# 02. AIRCRAFT IDENTIFIERS
# ==================================================

B737 = "b737-max8"
A321 = "a321neo"
A330 = "a330-900neo"
B787 = "b787-9"
B777 = "b777-300er"
A350 = "a350-1000"


# 03. MASTER ROUTE CONFIGURATION
# ==================================================
#
# Each route contains:
#
# Airport code
# Starting flight number
# Outbound duration in minutes
# Inbound duration in minutes
# Scheduled departures
#
# Each departure contains:
#
# Departure time from KUL
# Aircraft identifier
# Operating weekdays
#
# Weekdays use ISO numbering:
# Monday = 1, Sunday = 7
#
# ==================================================

routes = [

    # DOMESTIC
    # ----------------------------------------------

    ("KCH", 101, 110, 110, [
        ("06:30", B737, DAILY),
        ("10:30", A321, DAILY),
        ("15:00", B737, DAILY),
        ("20:00", A321, DAILY)
    ]),

    ("SBW", 111, 120, 120, [
        ("07:00", B737, DAILY),
        ("16:00", B737, DAILY)
    ]),

    ("MYY", 121, 140, 140, [
        ("08:00", B737, DAILY),
        ("17:00", A321, DAILY)
    ]),

    ("BTU", 131, 130, 130, [
        ("09:00", B737, DAILY)
    ]),

    ("BKI", 141, 160, 160, [
        ("06:00", A321, DAILY),
        ("10:00", B737, DAILY),
        ("14:00", A321, DAILY),
        ("19:00", B737, DAILY)
    ]),

    ("SDK", 151, 175, 175, [
        ("08:30", B737, DAILY)
    ]),

    ("PEN", 161, 60, 60, [
        ("07:00", B737, DAILY),
        ("11:00", A321, DAILY),
        ("15:00", B737, DAILY),
        ("19:00", A321, DAILY)
    ]),

    ("LGK", 171, 65, 65, [
        ("09:30", B737, DAILY),
        ("16:30", A321, DAILY)
    ]),


    # SOUTHEAST ASIA
    # ----------------------------------------------

    ("SIN", 201, 65, 65, [
        ("07:30", B737, DAILY),
        ("12:30", A321, DAILY),
        ("18:30", B737, DAILY)
    ]),

    ("BKK", 211, 130, 130, [
        ("09:00", A321, DAILY),
        ("17:30", B737, DAILY)
    ]),

    ("HKT", 221, 90, 90, [
        ("10:00", B737, DAILY)
    ]),

    ("CGK", 231, 125, 125, [
        ("08:00", A321, DAILY),
        ("16:00", B737, DAILY)
    ]),

    ("DPS", 241, 185, 185, [
        ("09:30", A321, DAILY),
        ("18:00", A321, DAILY)
    ]),

    ("MNL", 251, 240, 240, [
        ("10:30", A321, DAILY)
    ]),

    ("HAN", 261, 205, 205, [
        ("08:30", B737, DAILY)
    ]),

    ("SGN", 271, 125, 125, [
        ("14:30", B737, DAILY)
    ]),


    # EAST ASIA
    # ----------------------------------------------

    ("NRT", 301, 430, 470, [
        ("12:30", A350, DAILY),
        ("23:30", B787, DAILY)
    ]),

    ("KIX", 311, 400, 430, [
        ("22:30", A330, DAILY)
    ]),

    ("ICN", 321, 390, 410, [
        ("09:00", A330, DAILY),
        ("23:00", B787, DAILY)
    ]),

    ("PEK", 331, 385, 400, [
        ("18:30", A330, DAILY)
    ]),

    ("PVG", 341, 335, 355, [
        ("10:00", A330, DAILY)
    ]),

    ("CAN", 351, 250, 260, [
        ("08:00", A321, DAILY)
    ]),

    ("HKG", 361, 240, 250, [
        ("10:30", A321, DAILY),
        ("19:30", A330, DAILY)
    ]),

    ("TPE", 371, 285, 300, [
        ("14:00", A321, DAILY)
    ]),


    # SOUTH ASIA
    # ----------------------------------------------

    ("DEL", 401, 340, 330, [
        ("18:00", A330, DAILY)
    ]),

    ("BOM", 411, 325, 315, [
        ("19:00", A330, DAILY)
    ]),

    ("MAA", 421, 235, 240, [
        ("08:30", A321, DAILY)
    ]),

    ("MLE", 431, 260, 270, [
        ("10:00", A321, DAILY)
    ]),


    # MIDDLE EAST
    # ----------------------------------------------

    ("DXB", 501, 430, 415, [
        ("10:00", B777, DAILY)
    ]),

    ("DOH", 511, 460, 440, [
        ("20:00", B787, DAILY)
    ]),

    ("JED", 521, 540, 510, [
        ("15:00", A330, MON_WED_FRI_SUN)
    ]),

    ("IST", 531, 660, 620, [
        ("23:00", B787, MON_WED_FRI_SUN)
    ]),


    # OCEANIA
    # ----------------------------------------------

    ("SYD", 601, 490, 525, [
        ("22:30", A350, DAILY)
    ]),

    ("MEL", 611, 475, 510, [
        ("21:30", B787, DAILY)
    ]),

    ("PER", 621, 345, 350, [
        ("09:30", A330, DAILY)
    ]),

    ("AKL", 631, 630, 660, [
        ("21:00", A350, TUE_THU_SAT)
    ]),


    # EUROPE
    # ----------------------------------------------

    ("LHR", 701, 810, 780, [
        ("23:30", A350, DAILY)
    ]),

    ("CDG", 711, 795, 765, [
        ("23:00", B777, MON_WED_FRI_SUN)
    ]),

    ("FRA", 721, 780, 750, [
        ("22:30", B787, TUE_THU_SAT)
    ]),

    ("AMS", 731, 795, 765, [
        ("23:45", A350, MON_WED_FRI_SUN)
    ])
]


# 04. HELPER FUNCTIONS
# ==================================================

def time_to_minutes(value):
    hours, minutes = map(int, value.split(":"))
    return hours * 60 + minutes


def distance_km(origin, destination):

    a = airports[origin]
    b = airports[destination]

    lat1 = math.radians(a["latitude"])
    lat2 = math.radians(b["latitude"])

    dlat = lat2 - lat1

    dlon = math.radians(
        b["longitude"] - a["longitude"]
    )

    value = (
        math.sin(dlat / 2) ** 2
        + math.cos(lat1)
        * math.cos(lat2)
        * math.sin(dlon / 2) ** 2
    )

    value = min(1, max(0, value))

    return round(
        6371 * 2 * math.asin(math.sqrt(value))
    )


def turnaround_minutes(aircraft_id):

    if aircraft_id in [B737, A321]:
        return 45

    return 120


def available_cabins(aircraft_id):

    return [
        cabin["id"]
        for cabin in aircraft[aircraft_id]["cabins"]
    ]


# 05. VALIDATE MASTER ROUTES
# ==================================================

route_codes = [route[0] for route in routes]

assert len(route_codes) == 40
assert len(set(route_codes)) == 40

assert set(route_codes) == (
    set(airports.keys()) - {HUB}
)

assert all(
    "timezone" in airport
    for airport in airports.values()
)


# 06. GENERATE FLIGHT RECORDS
# ==================================================

flights = []

weekly_block_minutes = defaultdict(int)
weekly_cycle_minutes = defaultdict(int)

for route in routes:

    destination, first_number, outbound_duration, \
        inbound_duration, departures = route

    distance = distance_km(HUB, destination)

    for index, schedule in enumerate(departures):

        departure_time, aircraft_id, days = schedule

        assert aircraft_id in aircraft
        assert distance <= aircraft[aircraft_id]["rangeKm"]

        outbound_number = (
            f"{AIRLINE_PREFIX}{first_number + index * 2}"
        )

        inbound_number = (
            f"{AIRLINE_PREFIX}{first_number + index * 2 + 1}"
        )

        turnaround = turnaround_minutes(aircraft_id)

        cabins = available_cabins(aircraft_id)

        region = airports[destination]["region"]

        outbound = {
            "flightNumber": outbound_number,
            "pairedFlightNumber": inbound_number,
            "origin": HUB,
            "destination": destination,
            "region": region,
            "direction": "outbound",
            "aircraftId": aircraft_id,
            "departureTime": departure_time,
            "departureTimezone": airports[HUB]["timezone"],
            "arrivalTimezone": airports[destination]["timezone"],
            "durationMinutes": outbound_duration,
            "distanceKm": distance,
            "operatingDays": days,
            "scheduleType": "fixed",
            "availableCabins": cabins,
            "totalSeats": aircraft[aircraft_id]["totalSeats"],
            "terminal": "Terminal 1",
            "mealIncluded": True
        }

        inbound = {
            "flightNumber": inbound_number,
            "pairedFlightNumber": outbound_number,
            "origin": destination,
            "destination": HUB,
            "region": region,
            "direction": "inbound",
            "aircraftId": aircraft_id,
            "departureTime": None,
            "departureTimezone": airports[destination]["timezone"],
            "arrivalTimezone": airports[HUB]["timezone"],
            "durationMinutes": inbound_duration,
            "distanceKm": distance,
            "operatingDays": None,
            "scheduleType": "paired-return",
            "departureRule": {
                "afterFlight": outbound_number,
                "turnaroundMinutes": turnaround
            },
            "availableCabins": cabins,
            "totalSeats": aircraft[aircraft_id]["totalSeats"],
            "terminal": None,
            "mealIncluded": True
        }

        flights.extend([outbound, inbound])

        weekly_block_minutes[aircraft_id] += (
            outbound_duration + inbound_duration
        ) * len(days)

        hub_turnaround = (
            60 if aircraft_id in [B737, A321]
            else 150
        )

        weekly_cycle_minutes[aircraft_id] += (
            outbound_duration
            + inbound_duration
            + turnaround
            + hub_turnaround
        ) * len(days)


# 07. VALIDATE GENERATED RECORDS
# ==================================================

numbers = [
    flight["flightNumber"]
    for flight in flights
]

assert len(numbers) == len(set(numbers))

flight_lookup = {
    flight["flightNumber"]: flight
    for flight in flights
}

for flight in flights:

    assert flight["origin"] in airports
    assert flight["destination"] in airports
    assert flight["origin"] != flight["destination"]

    assert flight["aircraftId"] in aircraft

    paired = flight_lookup[
        flight["pairedFlightNumber"]
    ]

    assert paired["origin"] == flight["destination"]
    assert paired["destination"] == flight["origin"]
    assert paired["aircraftId"] == flight["aircraftId"]

    assert paired["pairedFlightNumber"] == (
        flight["flightNumber"]
    )

    assert flight["durationMinutes"] > 0

    if flight["direction"] == "outbound":

        assert int(flight["flightNumber"][2:]) % 2 == 1

        assert all(
            day in DAILY
            for day in flight["operatingDays"]
        )

        assert 0 <= time_to_minutes(
            flight["departureTime"]
        ) < 1440

    else:

        assert int(flight["flightNumber"][2:]) % 2 == 0

        assert flight["departureRule"]["afterFlight"] == (
            paired["flightNumber"]
        )


# 08. SAVE FLIGHT DATABASE
# ==================================================

flights.sort(
    key=lambda flight: flight["flightNumber"]
)

output_path = DATA / "flights.json"

with output_path.open(
    "w", encoding="utf-8"
) as file:

    json.dump(
        flights,
        file,
        indent=4,
        ensure_ascii=False
    )

    file.write("\n")


# 09. DISPLAY VALIDATION REPORT
# ==================================================

outbound_flights = [
    f for f in flights
    if f["direction"] == "outbound"
]

weekly_departures = sum(
    len(f["operatingDays"])
    for f in outbound_flights
)

regional_counts = Counter(
    f["region"] for f in outbound_flights
)

print("=" * 60)
print("VELORA AIRWAYS - FLIGHT DATABASE")
print("=" * 60)

print(f"Primary hub: {HUB}")
print(f"Destinations: {len(route_codes)}")
print(f"Airports covered: {len(airports)}")
print(f"Aircraft types: {len(aircraft)}")
print(f"Outbound flight numbers: {len(outbound_flights)}")
print(f"Inbound flight numbers: {len(outbound_flights)}")
print(f"Total flight records: {len(flights)}")
print(f"Weekly flight sectors: {weekly_departures * 2}")
print(f"Unique flight numbers: {len(set(numbers))}")

print()
print("REGIONAL SCHEDULES")
print("-" * 60)

for region, count in regional_counts.items():

    print(
        f"{region:<25} "
        f"{count:>3} outbound schedules"
    )

print()
print("ESTIMATED FLEET UTILISATION")
print("-" * 60)

for aircraft_id, details in aircraft.items():

    count = details["fleetCount"]

    block_hours = (
        weekly_block_minutes[aircraft_id] / 60
    )

    daily_average = block_hours / count / 7

    cycle_hours = (
        weekly_cycle_minutes[aircraft_id] / 60
    )

    utilisation = (
        cycle_hours / (count * 168) * 100
    )

    print(details["name"])

    print(
        f"  Average flight hours per aircraft/day: "
        f"{daily_average:.2f}"
    )

    print(
        f"  Estimated cycle utilisation: "
        f"{utilisation:.1f}%"
    )

    if utilisation > 85:

        print(
            "  WARNING: Schedule requires review."
        )

print()
print("=" * 60)
print("All flight record validations passed.")
print("flights.json generated successfully!")
print("=" * 60)
