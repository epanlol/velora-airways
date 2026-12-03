
/* =========================================================
   VELORA AIRWAYS
   HORIZON MEMBER DASHBOARD
   ========================================================= */

(function () {

    "use strict";

    const CONFIG = {
        membersKey: "veloraHorizonMembers",
        sessionKey: "veloraHorizonSession",
        bookingsKey: "veloraBookings",
        thresholds: {
            blue: 0,
            silver: 10000,
            gold: 25000,
            platinum: 50000
        },
        multipliers: {
            blue: 1,
            silver: 1.25,
            gold: 1.5,
            platinum: 2
        }
    };

    const state = {
        member: null,
        panel: "overview",
        selectedReward: null,
        claimCandidates: [],
        claimReference: "",
        claimSurname: "",
        processing: false
    };

    /* =====================================================
       01. UTILITIES
       ===================================================== */

    const $ = id => document.getElementById(id);

    function text(id, value) {
        const element = $(id);
        if (element) {
            element.textContent = String(value ?? "");
        }
    }

    function show(id, visible = true) {
        const element = $(id);
        if (element) {
            element.hidden = !visible;
        }
    }

    function bind(id, event, handler) {
        $(id)?.addEventListener(event, handler);
    }

    function value(id) {
        return $(id)?.value || "";
    }

    function setValue(id, content) {
        if ($(id)) {
            $(id).value = content ?? "";
        }
    }

    function escapeHTML(value) {
        return String(value ?? "").replace(
            /[&<>"']/g,
            character => ({
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;"
            })[character]
        );
    }

    function points(value) {
        return new Intl.NumberFormat("en-MY", {
            maximumFractionDigits: 0
        }).format(Number(value) || 0);
    }

    function date(value) {
        const parsed = new Date(value);

        if (!value || Number.isNaN(parsed.getTime())) {
            return "Unavailable";
        }

        return new Intl.DateTimeFormat("en-MY", {
            day: "numeric",
            month: "short",
            year: "numeric"
        }).format(parsed);
    }

    function fullName(member) {
        return [
            member.givenName,
            member.surname
        ].filter(Boolean).join(" ");
    }

    function tierName(tier) {
        return "Horizon " +
            tier.charAt(0).toUpperCase() +
            tier.slice(1);
    }

    function normalise(value) {
        return String(value || "")
            .normalize("NFC")
            .trim()
            .replace(/\s+/g, " ")
            .toLowerCase();
    }

    function icon(name) {
        return `
            <svg class="icon" aria-hidden="true">
                <use href="assets/icons/icons.svg#${name}">
                </use>
            </svg>
        `;
    }

    function createId(prefix) {
        return prefix + crypto.randomUUID()
            .replace(/-/g, "")
            .toUpperCase();
    }

    function notify(message) {
        text("dashboard-notification-message", message);
        show("dashboard-notification");
    }

    function error(id, message = "") {
        text(id, message);
        show(id, Boolean(message));
    }

    function openDialog(id) {
        const dialog = $(id);

        if (dialog && !dialog.open) {
            dialog.showModal();
        }
    }

    function closeDialog(id) {
        const dialog = $(id);

        if (dialog?.open) {
            dialog.close();
        }
    }

    function download(filename, content, type = "text/plain") {
        const blob = new Blob([content], {
            type: type + ";charset=utf-8"
        });

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = filename;

        document.body.appendChild(link);
        link.click();
        link.remove();

        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    async function copyText(content) {
        if (!navigator.clipboard) {
            throw new Error("Clipboard access is unavailable.");
        }

        await navigator.clipboard.writeText(content);
    }

    /* =====================================================
       02. STORAGE AND ACCOUNT MANAGEMENT
       ===================================================== */

    function readStorage(storage, key, fallback) {
        const raw = storage.getItem(key);

        if (raw === null) {
            return fallback;
        }

        return JSON.parse(raw);
    }

    function readMembers() {
        const members = readStorage(
            localStorage,
            CONFIG.membersKey,
            []
        );

        if (!Array.isArray(members)) {
            throw new Error("Invalid membership records.");
        }

        return members;
    }

    function readBookings() {
        const bookings = readStorage(
            localStorage,
            CONFIG.bookingsKey,
            []
        );

        if (!Array.isArray(bookings)) {
            throw new Error("Invalid booking records.");
        }

        return bookings;
    }

    function getCurrentMember() {
        const session = readStorage(
            sessionStorage,
            CONFIG.sessionKey,
            null
        );

        if (
            !session ||
            session.version !== 1 ||
            session.simulation !== true ||
            !/^VH\d{8}$/.test(session.membershipNumber || "")
        ) {
            return null;
        }

        return readMembers().find(member =>
            member &&
            member.version === 1 &&
            member.simulation === true &&
            member.status === "active" &&
            member.membershipNumber === session.membershipNumber &&
            Object.hasOwn(CONFIG.thresholds, member.tier) &&
            Number.isSafeInteger(member.availablePoints) &&
            member.availablePoints >= 0 &&
            Number.isSafeInteger(member.tierPoints) &&
            member.tierPoints >= 0
        ) || null;
    }

    function updateMember(updater) {
        const current = getCurrentMember();

        if (
            !current ||
            current.membershipNumber !== state.member?.membershipNumber
        ) {
            throw new Error("Please sign in again.");
        }

        const members = readMembers();

        const index = members.findIndex(member =>
            member.membershipNumber === current.membershipNumber
        );

        if (index < 0) {
            throw new Error("Membership account not found.");
        }

        const updated = updater(members[index]);

        updated.updatedAt = new Date().toISOString();

        members[index] = updated;

        localStorage.setItem(
            CONFIG.membersKey,
            JSON.stringify(members)
        );

        state.member = updated;

        return updated;
    }

    async function withMemberLock(callback) {
        if (navigator.locks) {
            return navigator.locks.request(
                "velora-horizon-members",
                callback
            );
        }

        return callback();
    }

    function addHistory(member, action, description) {
        member.history = [
            ...(member.history || []),
            {
                id: createId("ACT-"),
                action,
                description,
                timestamp: new Date().toISOString()
            }
        ];
    }

    function getRedemptions(member = state.member) {
        return Array.isArray(member?.redemptions)
            ? member.redemptions
            : [];
    }

    function getClaims(member = state.member) {
        return Array.isArray(member?.claimedFlights)
            ? member.claimedFlights
            : [];
    }

    /* =====================================================
       03. DASHBOARD NAVIGATION
       ===================================================== */

    function openPanel(panel, updateURL = true) {
        const panels = [
            "overview",
            "activity",
            "rewards",
            "journeys",
            "profile"
        ];

        if (!panels.includes(panel)) {
            panel = "overview";
        }

        state.panel = panel;

        panels.forEach(name => {
            const active = name === panel;
            const tab = $("dashboard-tab-" + name);

            show("dashboard-panel-" + name, active);

            if (tab) {
                tab.classList.toggle("is-active", active);
                tab.setAttribute(
                    "aria-selected",
                    String(active)
                );
                tab.tabIndex = active ? 0 : -1;
            }
        });

        if (updateURL) {
            const url = new URL(location.href);
            url.searchParams.set("panel", panel);
            history.replaceState(null, "", url);
        }
    }

    function initialiseNavigation() {
        const tabs = Array.from(
            document.querySelectorAll("[data-dashboard-tab]")
        );

        tabs.forEach((tab, index) => {
            tab.addEventListener("click", () => {
                openPanel(tab.dataset.dashboardTab);
            });

            tab.addEventListener("keydown", event => {
                let next = index;

                if (
                    event.key === "ArrowRight" ||
                    event.key === "ArrowDown"
                ) {
                    next = (index + 1) % tabs.length;
                } else if (
                    event.key === "ArrowLeft" ||
                    event.key === "ArrowUp"
                ) {
                    next = (index - 1 + tabs.length) % tabs.length;
                } else if (event.key === "Home") {
                    next = 0;
                } else if (event.key === "End") {
                    next = tabs.length - 1;
                } else {
                    return;
                }

                event.preventDefault();

                openPanel(tabs[next].dataset.dashboardTab);
                tabs[next].focus();
            });
        });

        document.querySelectorAll("[data-dashboard-open]")
            .forEach(button => {
                button.addEventListener("click", () => {
                    openPanel(button.dataset.dashboardOpen);

                    $("dashboard-tab-" + state.panel)?.focus();
                });
            });

        const requested = new URLSearchParams(location.search)
            .get("panel");

        openPanel(requested || "overview", false);
    }

    /* =====================================================
       04. MEMBERSHIP OVERVIEW
       ===================================================== */

    function renderOverview() {
        const member = state.member;
        const tier = member.tier;
        const name = fullName(member);

        text("dashboard-greeting", "Welcome back, " + member.givenName);
        text(
            "dashboard-hero-description",
            "Manage your Horizon membership and discover your next journey."
        );

        text("dashboard-avatar", (
            member.givenName.charAt(0) +
            (member.surname || "").charAt(0)
        ).toUpperCase());

        text("dashboard-sidebar-name", name);
        text("dashboard-sidebar-number", member.membershipNumber);
        text("dashboard-sidebar-tier", tierName(tier));

        text("dashboard-card-number", member.membershipNumber);
        text("dashboard-card-name", name.toUpperCase());
        text("dashboard-card-tier", tierName(tier));

        text("dashboard-tier-title", tierName(tier));

        text(
            "dashboard-tier-description",
            {
                blue: "Your journey towards greater rewards starts here.",
                silver: "Enjoy enhanced Horizon Points earning.",
                gold: "Discover enhanced earning and eligible lounge access.",
                platinum: "Experience our highest membership earning rate."
            }[tier]
        );

        text(
            "dashboard-member-since",
            date(member.joinedAt || member.createdAt)
        );

        text(
            "dashboard-tier-multiplier",
            CONFIG.multipliers[tier] + "×"
        );

        text(
            "dashboard-available-points",
            points(member.availablePoints)
        );

        text("dashboard-tier-points", points(member.tierPoints));
        text("dashboard-reward-count", points(getRedemptions().length));

        [
            "dashboard-membership-card",
            "dashboard-sidebar-tier"
        ].forEach(id => {
            const element = $(id);

            if (element) {
                element.dataset.tier = tier;

                element.classList.remove(
                    "tier-blue",
                    "tier-silver",
                    "tier-gold",
                    "tier-platinum"
                );

                element.classList.add("tier-" + tier);
            }
        });

        renderProgress();
        renderRecentActivity();
    }

    /* =====================================================
       05. TIER PROGRESSION
       ===================================================== */

    function getQualifyingTier(total) {
        if (total >= 50000) return "platinum";
        if (total >= 25000) return "gold";
        if (total >= 10000) return "silver";

        return "blue";
    }

    function renderProgress() {
        const member = state.member;

        const order = [
            "blue",
            "silver",
            "gold",
            "platinum"
        ];

        const index = order.indexOf(member.tier);
        const next = order[index + 1] || null;

        const start = CONFIG.thresholds[member.tier];
        const target = next
            ? CONFIG.thresholds[next]
            : start;

        const remaining = next
            ? Math.max(0, target - member.tierPoints)
            : 0;

        const percentage = next
            ? Math.max(
                0,
                Math.min(
                    100,
                    (member.tierPoints - start) /
                    (target - start) * 100
                )
            )
            : 100;

        text("dashboard-current-tier", tierName(member.tier));

        text(
            "dashboard-next-tier",
            next ? tierName(next) : "Highest tier achieved"
        );

        text("dashboard-progress-start", points(start));
        text("dashboard-progress-target", points(target));

        text(
            "dashboard-progress-message",
            next
                ? points(remaining) + " more Tier Points to reach " +
                  tierName(next) + "."
                : "You have reached our highest membership tier."
        );

        const fill = $("dashboard-progress-fill");
        const track = $("dashboard-progress-track");

        if (fill) {
            fill.style.width = percentage + "%";
        }

        if (track) {
            track.setAttribute(
                "aria-valuenow",
                String(Math.round(percentage))
            );
        }

        document.querySelectorAll("[data-dashboard-tier]")
            .forEach(item => {
                const tierIndex = order.indexOf(
                    item.dataset.dashboardTier
                );

                item.classList.toggle(
                    "is-current",
                    tierIndex === index
                );

                item.classList.toggle(
                    "is-complete",
                    tierIndex <= index
                );
            });
    }

    /* =====================================================
       06. POINTS ACTIVITY
       ===================================================== */

    function getActivity() {
        const member = state.member;

        const transactions = Array.isArray(member.transactions)
            ? member.transactions
            : [];

        const redemptions = getRedemptions();

        const references = new Set(
            redemptions.map(record => record.reference)
        );

        const activity = transactions
            .filter(record => !references.has(record.reference))
            .map(record => ({
                type: record.type || "earned",
                description: record.description || "Points activity",
                reference: record.reference || "",
                timestamp: record.timestamp || record.createdAt,
                points: Number(record.points) || 0,
                tierPoints: Number(record.tierPoints) || 0,
                balance: record.balanceAfter ??
                    record.remainingBalance ?? null
            }));

        redemptions.forEach(record => {
            activity.push({
                type: "redeemed",
                description: record.rewardName,
                reference: record.reference,
                timestamp: record.redeemedAt,
                points: -Math.abs(
                    record.pointsSpent ?? record.points ?? 0
                ),
                tierPoints: 0,
                balance: record.remainingBalance
            });
        });

        return activity.sort(
            (a, b) =>
                new Date(b.timestamp) - new Date(a.timestamp)
        );
    }

    function signedPoints(amount) {
        return (amount > 0 ? "+" : "") + points(amount);
    }

    function renderRecentActivity() {
        const activity = getActivity().slice(0, 5);
        const container = $("dashboard-recent-activity");

        if (container) {
            container.innerHTML = activity.map(record => `
                <div class="dashboard-activity-item">
                    <div class="dashboard-activity-icon">
                        ${icon(record.points < 0 ? "gift" : "plane")}
                    </div>

                    <div class="dashboard-activity-copy">
                        <strong>
                            ${escapeHTML(record.description)}
                        </strong>
                        <span>${escapeHTML(date(record.timestamp))}</span>
                    </div>

                    <strong class="${record.points < 0
                        ? "is-negative"
                        : "is-positive"}">
                        ${signedPoints(record.points)}
                    </strong>
                </div>
            `).join("");
        }

        show("dashboard-recent-empty", activity.length === 0);
        show("dashboard-recent-activity", activity.length > 0);
    }

    function getFilteredActivity() {
        let activity = getActivity();

        const filter = value("dashboard-activity-filter");
        const sort = value("dashboard-activity-sort");

        if (["earned", "earning", "earn"].includes(filter)) {
            activity = activity.filter(record => record.points > 0);
        }

        if (["redeemed", "redemption", "redeem"].includes(filter)) {
            activity = activity.filter(record => record.points < 0);
        }

        if (["oldest", "date-asc"].includes(sort)) {
            activity.reverse();
        }

        if (["points-high", "highest"].includes(sort)) {
            activity.sort(
                (a, b) => Math.abs(b.points) - Math.abs(a.points)
            );
        }

        if (["points-low", "lowest"].includes(sort)) {
            activity.sort(
                (a, b) => Math.abs(a.points) - Math.abs(b.points)
            );
        }

        return activity;
    }

    function renderActivity() {
        const activity = getFilteredActivity();
        const table = $("dashboard-activity-table");

        text(
            "dashboard-activity-balance",
            points(state.member.availablePoints)
        );

        text(
            "dashboard-activity-count",
            activity.length + " transaction" +
            (activity.length === 1 ? "" : "s")
        );

        if (table) {
            table.innerHTML = activity.map(record => `
                <tr>
                    <td>${escapeHTML(date(record.timestamp))}</td>
                    <td>
                        <strong>
                            ${escapeHTML(record.description)}
                        </strong>
                        <small>
                            ${escapeHTML(record.reference)}
                        </small>
                    </td>
                    <td>
                        ${record.points < 0 ? "Redemption" : "Earned"}
                    </td>
                    <td class="${record.points < 0
                        ? "is-negative"
                        : "is-positive"}">
                        ${signedPoints(record.points)}
                    </td>
                    <td>${signedPoints(record.tierPoints)}</td>
                    <td>
                        ${record.balance === null
                            ? "—"
                            : points(record.balance)}
                    </td>
                </tr>
            `).join("");
        }

        show("dashboard-activity-table-wrapper", activity.length > 0);
        show("dashboard-activity-empty", activity.length === 0);
    }

    function exportActivity() {
        const rows = [
            [
                "Date",
                "Description",
                "Reference",
                "Horizon Points",
                "Tier Points",
                "Balance"
            ],
            ...getFilteredActivity().map(record => [
                date(record.timestamp),
                record.description,
                record.reference,
                record.points,
                record.tierPoints,
                record.balance ?? ""
            ])
        ];

        const csv = rows.map(row =>
            row.map(cell => {
                let content = String(cell);

                if (
                    typeof cell === "string" &&
                    /^[=+\-@\t\r]/.test(content)
                ) {
                    content = "'" + content;
                }

                return '"' + content.replace(/"/g, '""') + '"';
            }).join(",")
        ).join("\r\n");

        download(
            "velora-horizon-activity.csv",
            csv,
            "text/csv"
        );

        notify("Your points activity has been exported.");
    }

    /* =====================================================
       07. REWARD VOUCHERS
       ===================================================== */

    function renderRewards() {
        const all = getRedemptions();

        const filter = value("dashboard-reward-filter");

        const records = all.filter(record => {
            return !filter ||
                filter === "all" ||
                record.category === filter ||
                record.status === filter;
        }).sort(
            (a, b) =>
                new Date(b.redeemedAt) - new Date(a.redeemedAt)
        );

        const total = all.reduce(
            (sum, record) =>
                sum + Number(record.pointsSpent ?? record.points ?? 0),
            0
        );

        text("dashboard-total-rewards", points(all.length));
        text("dashboard-total-redeemed", points(total));

        const container = $("dashboard-reward-list");

        if (container) {
            container.innerHTML = records.map(record => `
                <article class="dashboard-reward-card">

                    <div class="dashboard-reward-icon">
                        ${icon("gift")}
                    </div>

                    <div class="dashboard-reward-content">
                        <span class="eyebrow">
                            DEMONSTRATION REWARD
                        </span>

                        <h3>${escapeHTML(record.rewardName)}</h3>

                        <p>
                            ${escapeHTML(record.reference)}
                            · ${escapeHTML(date(record.redeemedAt))}
                        </p>

                        <span class="badge">
                            ${escapeHTML(record.status || "completed")}
                        </span>
                    </div>

                    <div class="dashboard-reward-actions">
                        <strong>
                            ${points(record.pointsSpent ?? record.points)}
                            points
                        </strong>

                        <button type="button"
                                class="btn btn-outline btn-sm"
                                data-dashboard-voucher="${escapeHTML(
                                    record.reference
                                )}">
                            View voucher
                        </button>
                    </div>

                </article>
            `).join("");
        }

        show("dashboard-reward-list", records.length > 0);
        show("dashboard-reward-empty", records.length === 0);
    }

    function viewVoucher(reference) {
        const record = getRedemptions().find(
            item => item.reference === reference
        );

        if (!record) return;

        state.selectedReward = record;

        text("dashboard-reward-dialog-title", record.rewardName);
        text("dashboard-voucher-reference", record.reference);
        text("dashboard-voucher-category", record.category);

        text(
            "dashboard-voucher-points",
            points(record.pointsSpent ?? record.points)
        );

        text("dashboard-voucher-date", date(record.redeemedAt));

        text(
            "dashboard-voucher-member",
            state.member.membershipNumber
        );

        openDialog("dashboard-reward-dialog");
    }

    function downloadVoucher() {
        const record = state.selectedReward;

        if (!record) return;

        const content = [
            "VELORA AIRWAYS",
            "VELORA HORIZON REWARD VOUCHER",
            "",
            "Reward: " + record.rewardName,
            "Reference: " + record.reference,
            "Membership: " + state.member.membershipNumber,
            "Category: " + record.category,
            "Points redeemed: " +
                points(record.pointsSpent ?? record.points),
            "Redeemed on: " + date(record.redeemedAt),
            "",
            "EDUCATIONAL DEMONSTRATION ONLY",
            "Not valid for actual travel, upgrades or services."
        ].join("\n");

        download(record.reference + ".txt", content);
    }

    /* =====================================================
       08. BOOKING AND PASSENGER MATCHING
       ===================================================== */

    function getMembershipNumber(passenger) {
        const membership = passenger.membership;

        if (typeof membership === "string") {
            return membership.trim().toUpperCase();
        }

        return String(
            membership?.membershipNumber ||
            membership?.number ||
            passenger.membershipNumber ||
            ""
        ).trim().toUpperCase();
    }

    function passengerMatches(passenger, member) {
        const membership = getMembershipNumber(passenger);

        const sameName =
            normalise(passenger.givenName) ===
                normalise(member.givenName) &&
            normalise(passenger.surname) ===
                normalise(member.surname);

        const sameBirthDate =
            passenger.dateOfBirth === member.dateOfBirth;

        return sameName &&
            sameBirthDate &&
            (!membership || membership === member.membershipNumber);
    }

    function getMatchingPassengers(booking, member) {
        return (booking.passengers || []).filter(
            passenger => passengerMatches(passenger, member)
        );
    }

    function getMemberBookings() {
        return readBookings().filter(booking =>
            booking.simulation === true &&
            getMatchingPassengers(booking, state.member).length > 0
        );
    }

    function getSegments(booking) {
        const segments = [];

        ["outbound", "inbound"].forEach(direction => {
            const journey = booking[direction];

            if (!journey?.itinerary?.segments) return;

            const packageId =
                typeof journey.package === "string"
                    ? journey.package
                    : journey.package?.id ||
                      journey.package?.package;

            journey.itinerary.segments.forEach((segment, index) => {
                segments.push({
                    ...segment,
                    direction,
                    packageId,
                    cabin: journey.itinerary.cabin ||
                        booking.search?.cabin,
                    fare: journey.itinerary.fares?.[packageId],
                    segmentId:
                        direction + "-" +
                        (index + 1) + "-" +
                        segment.flightNumber + "-" +
                        segment.departureDate
                });
            });
        });

        return segments;
    }

    function getClaimKey(booking, passenger, segment) {
        return [
            booking.reference,
            passenger.id,
            segment.segmentId
        ].join(":");
    }

    function isClaimed(key) {
        return readMembers().some(member =>
            getClaims(member).some(record =>
                record.claimKey === key
            )
        );
    }

    function hasCompletedCheckIn(booking, passenger, segment) {
        return (booking.checkIn?.records || []).some(record =>
            record.passengerId === passenger.id &&
            record.segmentId === segment.segmentId &&
            record.status === "checked-in"
        );
    }

    /* =====================================================
       09. ELIGIBLE FLIGHT POINTS
       ===================================================== */

    function getEligibleFlights(booking) {
        if (
            booking.status !== "confirmed" ||
            booking.simulation !== true
        ) {
            return [];
        }

        const passengers = getMatchingPassengers(
            booking,
            state.member
        );

        const candidates = [];

        passengers.forEach(passenger => {
            getSegments(booking).forEach(segment => {
                const arrival = new Date(segment.arrivalUTC).getTime();

                if (
                    !Number.isFinite(arrival) ||
                    arrival > Date.now()
                ) {
                    return;
                }

                if (!hasCompletedCheckIn(
                    booking,
                    passenger,
                    segment
                )) {
                    return;
                }

                const claimKey = getClaimKey(
                    booking,
                    passenger,
                    segment
                );

                if (isClaimed(claimKey)) {
                    return;
                }

                const segmentFare = segment.fare?.segmentPrices?.find(
                    record => record.flightNumber === segment.flightNumber
                );

                const fare = Number(segmentFare?.price);

                if (!Number.isFinite(fare) || fare <= 0) {
                    return;
                }

                try {
                    const calculation =
                        window.VeloraHorizon.calculatePoints({
                            fare,
                            cabin: segment.cabin,
                            package: segment.packageId,
                            tier: state.member.tier
                        });

                    candidates.push({
                        claimKey,
                        bookingReference: booking.reference,
                        passengerId: passenger.id,
                        passengerName: fullName(passenger),
                        segmentId: segment.segmentId,
                        flightNumber: segment.flightNumber,
                        origin: segment.origin,
                        destination: segment.destination,
                        departureDate: segment.departureDate,
                        arrivalUTC: segment.arrivalUTC,
                        cabin: segment.cabin,
                        package: segment.packageId,
                        eligibleFare: fare,
                        horizonPoints: calculation.estimatedPoints,
                        tierPoints: Math.floor(
                            calculation.packageAdjustedPoints
                        )
                    });

                } catch (exception) {
                    console.warn(
                        "Unable to calculate eligible flight points.",
                        exception
                    );
                }
            });
        });

        return candidates;
    }

    /* =====================================================
       10. MY JOURNEYS
       ===================================================== */

    function getJourneyStatus(booking) {
        if (booking.status === "cancelled") {
            return "cancelled";
        }

        const segments = getSegments(booking);

        if (
            segments.length &&
            segments.every(segment =>
                new Date(segment.arrivalUTC).getTime() <= Date.now()
            )
        ) {
            return "completed";
        }

        return "upcoming";
    }

    function renderJourneys() {
        const bookings = getMemberBookings();
        const filter = value("dashboard-journey-filter");

        const eligible = bookings.flatMap(getEligibleFlights);

        text("dashboard-booking-count", points(bookings.length));
        text("dashboard-eligible-count", points(eligible.length));
        text("dashboard-credited-count", points(getClaims().length));

        const filtered = bookings.filter(booking =>
            !filter ||
            filter === "all" ||
            getJourneyStatus(booking) === filter ||
            (
                filter === "eligible" &&
                getEligibleFlights(booking).length > 0
            )
        );

        const container = $("dashboard-journey-list");

        if (container) {
            container.innerHTML = filtered.map(booking => {
                const itinerary = booking.outbound?.itinerary;
                const status = getJourneyStatus(booking);
                const eligibleCount =
                    getEligibleFlights(booking).length;

                return `
                    <article class="dashboard-journey-card">

                        <div class="dashboard-journey-icon">
                            ${icon("plane")}
                        </div>

                        <div class="dashboard-journey-content">

                            <span class="eyebrow">
                                ${escapeHTML(booking.reference)}
                            </span>

                            <h3>
                                ${escapeHTML(itinerary?.origin || "")}
                                &rarr;
                                ${escapeHTML(itinerary?.destination || "")}
                            </h3>

                            <p>
                                ${escapeHTML(date(
                                    itinerary?.departureDate
                                ))}
                            </p>

                            <span class="badge">
                                ${escapeHTML(status)}
                            </span>

                            ${eligibleCount > 0
                                ? `<p>${eligibleCount} eligible flight(s)</p>`
                                : ""}

                        </div>

                        <div class="dashboard-journey-actions">

                            <a class="btn btn-outline btn-sm"
                               href="manage-booking.html?reference=${
                                   encodeURIComponent(booking.reference)
                               }">
                                Manage booking
                            </a>

                            ${eligibleCount > 0
                                ? `
                                    <button type="button"
                                            class="btn btn-primary btn-sm"
                                            data-dashboard-claim="${
                                                escapeHTML(booking.reference)
                                            }">
                                        Claim points
                                    </button>
                                `
                                : ""}

                        </div>

                    </article>
                `;
            }).join("");
        }

        show("dashboard-journey-list", filtered.length > 0);
        show("dashboard-journey-empty", filtered.length === 0);
    }

    /* =====================================================
       11. SEARCH FOR ELIGIBLE FLIGHTS
       ===================================================== */

    function findClaimBooking(reference, surname) {
        return readBookings().find(booking =>
            booking.reference === reference &&
            booking.simulation === true &&
            (booking.passengers || []).some(passenger =>
                passengerMatches(passenger, state.member) &&
                normalise(
                    passenger.surname || passenger.givenName
                ) === normalise(surname)
            )
        ) || null;
    }

    function renderClaimCandidates() {
        const container = $("dashboard-claim-flights");

        if (container) {
            container.innerHTML = state.claimCandidates.map(record => `
                <label class="dashboard-claim-flight">

                    <input type="checkbox"
                           data-claim-key="${escapeHTML(record.claimKey)}"
                           checked>

                    <div>
                        <strong>
                            ${escapeHTML(record.flightNumber)}
                            · ${escapeHTML(record.origin)}
                            &rarr;
                            ${escapeHTML(record.destination)}
                        </strong>

                        <p>
                            ${escapeHTML(date(record.departureDate))}
                            · ${escapeHTML(record.passengerName)}
                        </p>
                    </div>

                    <div>
                        <strong>
                            +${points(record.horizonPoints)}
                        </strong>

                        <small>Horizon Points</small>
                    </div>

                </label>
            `).join("");
        }

        show("dashboard-claim-result");
        updateClaimTotal();
    }

    function getSelectedClaims() {
        const keys = new Set(
            Array.from(
                document.querySelectorAll(
                    "[data-claim-key]:checked"
                )
            ).map(input => input.dataset.claimKey)
        );

        return state.claimCandidates.filter(
            record => keys.has(record.claimKey)
        );
    }

    function getClaimTotals(records) {
        return records.reduce(
            (total, record) => ({
                horizon: total.horizon + record.horizonPoints,
                tier: total.tier + record.tierPoints
            }),
            {
                horizon: 0,
                tier: 0
            }
        );
    }

    function updateClaimTotal() {
        const selected = getSelectedClaims();
        const totals = getClaimTotals(selected);

        text("dashboard-claim-points", points(totals.horizon));
        text("dashboard-claim-tier-points", points(totals.tier));

        show("dashboard-claim-total", selected.length > 0);

        const button = $("dashboard-claim-confirm");

        if (button) {
            button.disabled = selected.length === 0;
        }
    }

    function searchClaims(event) {
        event?.preventDefault();

        error("dashboard-claim-error");
        show("dashboard-claim-result", false);

        state.claimCandidates = [];

        try {
            state.member = getCurrentMember();

            if (!state.member) {
                throw new Error("Please sign in again.");
            }

            const reference = value("dashboard-claim-reference")
                .trim().toUpperCase();

            const surname = value("dashboard-claim-surname").trim();

            if (!reference || !surname) {
                throw new Error(
                    "Enter your booking reference and passenger surname."
                );
            }

            const booking = findClaimBooking(reference, surname);

            if (!booking) {
                throw new Error(
                    "No matching booking was found for this membership."
                );
            }

            state.claimCandidates = getEligibleFlights(booking);
            state.claimReference = reference;
            state.claimSurname = surname;

            if (!state.claimCandidates.length) {
                throw new Error(
                    "There are no eligible unclaimed flights. " +
                    "Flights must be completed, checked in and not cancelled."
                );
            }

            renderClaimCandidates();

        } catch (exception) {
            error("dashboard-claim-error", exception.message);
        }
    }

    /* =====================================================
       12. CONFIRM AND CREDIT POINTS
       ===================================================== */

    function prepareClaim() {
        const selected = getSelectedClaims();

        if (!selected.length) return;

        const totals = getClaimTotals(selected);

        text(
            "dashboard-confirm-horizon-points",
            points(totals.horizon)
        );

        text(
            "dashboard-confirm-tier-points",
            points(totals.tier)
        );

        error("dashboard-claim-dialog-error");

        openDialog("dashboard-claim-dialog");
    }

    async function finaliseClaim() {
        if (state.processing) return;

        const selected = getSelectedClaims();

        if (!selected.length) return;

        state.processing = true;

        const button = $("dashboard-finalise-claim");

        if (button) button.disabled = true;

        error("dashboard-claim-dialog-error");

        try {
            await withMemberLock(() => {
                const current = getCurrentMember();

                if (
                    !current ||
                    current.membershipNumber !==
                        state.member.membershipNumber
                ) {
                    throw new Error("Please sign in again.");
                }

                state.member = current;

                const booking = findClaimBooking(
                    state.claimReference,
                    state.claimSurname
                );

                if (!booking) {
                    throw new Error("The booking is no longer available.");
                }

                const eligible = getEligibleFlights(booking);

                const fresh = selected.map(record =>
                    eligible.find(
                        candidate =>
                            candidate.claimKey === record.claimKey
                    )
                );

                if (
                    fresh.some(record => !record) ||
                    fresh.some((record, index) =>
                        record.horizonPoints !==
                            selected[index].horizonPoints ||
                        record.tierPoints !==
                            selected[index].tierPoints
                    )
                ) {
                    throw new Error(
                        "Eligibility or points have changed. " +
                        "Close this dialog and search again."
                    );
                }

                const totals = getClaimTotals(fresh);

                updateMember(member => {
                    const now = new Date().toISOString();
                    const previousTier = member.tier;

                    member.transactions = [
                        ...(member.transactions || [])
                    ];

                    member.claimedFlights = [
                        ...getClaims(member)
                    ];

                    fresh.forEach(record => {
                        member.availablePoints += record.horizonPoints;
                        member.tierPoints += record.tierPoints;

                        member.claimedFlights.push({
                            ...record,
                            claimedAt: now,
                            simulation: true
                        });

                        member.transactions.push({
                            id: createId("TX-"),
                            type: "earned",
                            description:
                                record.flightNumber + " · " +
                                record.origin + "–" +
                                record.destination,
                            reference: record.bookingReference,
                            claimKey: record.claimKey,
                            points: record.horizonPoints,
                            tierPoints: record.tierPoints,
                            balanceAfter: member.availablePoints,
                            timestamp: now,
                            simulation: true
                        });
                    });

                    if (
                        !Number.isSafeInteger(member.availablePoints) ||
                        !Number.isSafeInteger(member.tierPoints)
                    ) {
                        throw new Error("Points balance exceeds the supported limit.");
                    }

                    member.totalPointsEarned =
                        Number(member.totalPointsEarned || 0) +
                        totals.horizon;

                    member.lifetimePoints =
                        Number(member.lifetimePoints || 0) +
                        totals.horizon;

                    member.tier = getQualifyingTier(
                        member.tierPoints
                    );

                    if (member.tier !== previousTier) {
                        member.tierHistory = [
                            ...(member.tierHistory || []),
                            {
                                tier: member.tier,
                                tierPoints: member.tierPoints,
                                achievedAt: now,
                                reason: "flight-points-credited"
                            }
                        ];
                    }

                    addHistory(
                        member,
                        "flight-points-credited",
                        totals.horizon +
                        " Horizon Points credited from " +
                        fresh.length + " completed flight(s)."
                    );

                    return member;
                });
            });

            closeDialog("dashboard-claim-dialog");

            state.claimCandidates = [];

            $("dashboard-claim-form")?.reset();

            show("dashboard-claim-result", false);

            renderAll();

            notify(
                "Your eligible demonstration flight points " +
                "have been successfully credited."
            );

        } catch (exception) {
            error(
                "dashboard-claim-dialog-error",
                exception.message
            );

        } finally {
            state.processing = false;

            if (button) button.disabled = false;
        }
    }

    /* =====================================================
       13. PROFILE INFORMATION
       ===================================================== */

    function renderProfile() {
        const member = state.member;

        text(
            "dashboard-profile-number",
            member.membershipNumber
        );

        text("dashboard-profile-name", fullName(member));
        text("dashboard-profile-tier", tierName(member.tier));

        text(
            "dashboard-profile-created",
            date(member.createdAt)
        );

        text(
            "dashboard-profile-last-login",
            date(member.lastLoginAt)
        );

        resetProfile();
    }

    function resetProfile() {
        const member = state.member;

        setValue("dashboard-profile-email", member.email);

        setValue(
            "dashboard-profile-country-code",
            member.contact?.countryCode || "+60"
        );

        setValue(
            "dashboard-profile-phone",
            member.contact?.phone || ""
        );

        const marketing = $("dashboard-profile-marketing");

        if (marketing) {
            marketing.checked = Boolean(
                member.preferences?.newsletter
            );
        }

        error("dashboard-profile-error");
    }

    async function saveProfile(event) {
        event.preventDefault();

        error("dashboard-profile-error");

        const email = value("dashboard-profile-email")
            .trim().toLowerCase();

        const countryCode = value("dashboard-profile-country-code");

        const phone = value("dashboard-profile-phone")
            .trim().replace(/[\s()-]/g, "");

        const marketing =
            $("dashboard-profile-marketing")?.checked || false;

        try {
            if (
                email.length > 254 ||
                !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
            ) {
                throw new Error(
                    "Enter a valid fictional email address."
                );
            }

            if (
                phone &&
                (
                    !/^\+\d{1,4}$/.test(countryCode) ||
                    !/^\d{5,14}$/.test(phone) ||
                    countryCode.replace("+", "").length +
                        phone.length > 15
                )
            ) {
                throw new Error("Enter a valid demonstration phone number.");
            }

            await withMemberLock(() => {
                const duplicate = readMembers().some(member =>
                    member.membershipNumber !==
                        state.member.membershipNumber &&
                    normalise(member.email) === normalise(email)
                );

                if (duplicate) {
                    throw new Error(
                        "This email address is already registered."
                    );
                }

                updateMember(member => {
                    if (member.email !== email) {
                        member.emailVerified = false;
                    }

                    member.email = email;

                    member.contact = {
                        ...(member.contact || {}),
                        countryCode,
                        phone,
                        fullPhone: phone ? countryCode + phone : ""
                    };

                    member.preferences = {
                        ...(member.preferences || {}),
                        newsletter: marketing
                    };

                    addHistory(
                        member,
                        "profile-updated",
                        "Membership contact details updated."
                    );

                    return member;
                });
            });

            renderProfile();

            notify("Your profile has been updated.");

        } catch (exception) {
            error("dashboard-profile-error", exception.message);
        }
    }

    /* =====================================================
       14. PASSWORD MANAGEMENT
       ===================================================== */

    async function changePassword(event) {
        event.preventDefault();

        if (state.processing) return;

        error("dashboard-password-error");

        const current = value("dashboard-current-password");
        const password = value("dashboard-new-password");
        const confirmation = value("dashboard-confirm-password");

        const accounts = window.VeloraHorizonAccounts;

        state.processing = true;

        const button = $("dashboard-password-save");

        if (button) button.disabled = true;

        try {
            if (!accounts) {
                throw new Error("Account services are unavailable.");
            }

            if (!accounts.evaluatePassword(password).valid) {
                throw new Error(
                    "Use 8–128 characters, uppercase and lowercase " +
                    "letters, a number and a special character."
                );
            }

            if (password !== confirmation) {
                throw new Error("Your new passwords do not match.");
            }

            if (password === current) {
                throw new Error(
                    "Choose a different demonstration password."
                );
            }

            const member = getCurrentMember();

            if (!member) {
                throw new Error("Please sign in again.");
            }

            const oldHash = member.credentials?.hash;

            const valid = await accounts.verifyPassword(
                current,
                member.credentials
            );

            if (!valid) {
                throw new Error("The current password is incorrect.");
            }

            const credentials =
                await accounts.createCredentials(password);

            await withMemberLock(() => {
                updateMember(record => {
                    if (record.credentials?.hash !== oldHash) {
                        throw new Error(
                            "Your credentials have changed. Please sign in again."
                        );
                    }

                    record.credentials = credentials;

                    addHistory(
                        record,
                        "password-changed",
                        "Demonstration account password changed."
                    );

                    return record;
                });
            });

            $("dashboard-password-form")?.reset();

            updatePasswordVisibility();

            notify("Your demonstration password has been changed.");

        } catch (exception) {
            error("dashboard-password-error", exception.message);

        } finally {
            state.processing = false;

            if (button) button.disabled = false;
        }
    }

    function updatePasswordVisibility() {
        const visible =
            $("dashboard-show-passwords")?.checked || false;

        [
            "dashboard-current-password",
            "dashboard-new-password",
            "dashboard-confirm-password"
        ].forEach(id => {
            const input = $(id);

            if (input) {
                input.type = visible ? "text" : "password";
            }
        });
    }

    /* =====================================================
       15. PROFILE EXPORT
       ===================================================== */

    function exportProfile() {
        const member = state.member;

        const {
            credentials,
            ...profile
        } = member;

        profile.totalPointsRedeemed = getRedemptions()
            .reduce(
                (sum, record) =>
                    sum + Number(
                        record.pointsSpent ?? record.points ?? 0
                    ),
                0
            );

        const exportData = {
            airline: "Velora Airways",
            simulation: true,
            exportedAt: new Date().toISOString(),
            profile
        };

        download(
            member.membershipNumber + "-profile.json",
            JSON.stringify(exportData, null, 2),
            "application/json"
        );

        notify(
            "Your demonstration profile has been exported. " +
            "Password credentials are excluded."
        );
    }

    /* =====================================================
       16. MEMBERSHIP CARD
       ===================================================== */

    async function copyMembershipNumber() {
        try {
            await copyText(state.member.membershipNumber);

            notify("Your membership number has been copied.");

        } catch (exception) {
            notify(
                "Clipboard unavailable. Membership number: " +
                state.member.membershipNumber
            );
        }
    }

    function printMembershipCard() {
        document.body.classList.add("print-membership-card");

        window.print();

        document.body.classList.remove("print-membership-card");
    }

    /* =====================================================
       17. SIGN OUT
       ===================================================== */

    function signOut() {
        sessionStorage.removeItem(CONFIG.sessionKey);

        state.member = null;
        state.claimCandidates = [];
        state.selectedReward = null;

        location.replace("login.html");
    }

    /* =====================================================
       18. RENDER DASHBOARD
       ===================================================== */

    function renderAll() {
        if (!state.member) return;

        renderOverview();
        renderActivity();
        renderRewards();
        renderJourneys();
        renderProfile();
    }

    async function initialiseDashboard() {
        show("dashboard-loading");
        show("dashboard-guest", false);
        show("dashboard-member", false);
        show("dashboard-error", false);
        show("dashboard-hero-actions", false);

        try {
            state.member = getCurrentMember();

            if (!state.member) {
                text("dashboard-greeting", "My Horizon");

                text(
                    "dashboard-hero-description",
                    "Sign in to manage your Velora Horizon membership."
                );

                show("dashboard-guest");

                return;
            }

            if (!window.VeloraHorizon) {
                throw new Error("Horizon services are unavailable.");
            }

            await window.VeloraHorizon.initialise();

            state.member = getCurrentMember();

            if (!state.member) {
                show("dashboard-guest");
                return;
            }

            renderAll();

            show("dashboard-member");
            show("dashboard-hero-actions");

            openPanel(state.panel, false);

        } catch (exception) {
            console.error(exception);

            text(
                "dashboard-error-message",
                exception.message ||
                    "Unable to load your Horizon dashboard."
            );

            show("dashboard-error");

        } finally {
            show("dashboard-loading", false);
        }
    }

    /* =====================================================
       19. EVENT LISTENERS
       ===================================================== */

    function initialiseEvents() {

        bind(
            "dashboard-retry",
            "click",
            initialiseDashboard
        );

        bind(
            "dashboard-refresh",
            "click",
            async () => {
                await initialiseDashboard();

                if (state.member && !$("dashboard-member")?.hidden) {
                    notify("Your dashboard has been refreshed.");
                }
            }
        );

        bind(
            "dashboard-notification-close",
            "click",
            () => show("dashboard-notification", false)
        );

        bind(
            "dashboard-copy-number",
            "click",
            copyMembershipNumber
        );

        bind(
            "dashboard-print-card",
            "click",
            printMembershipCard
        );

        bind(
            "dashboard-activity-filter",
            "change",
            renderActivity
        );

        bind(
            "dashboard-activity-sort",
            "change",
            renderActivity
        );

        bind(
            "dashboard-export-activity",
            "click",
            exportActivity
        );

        bind(
            "dashboard-reward-filter",
            "change",
            renderRewards
        );

        bind(
            "dashboard-download-voucher",
            "click",
            downloadVoucher
        );

        bind(
            "dashboard-journey-filter",
            "change",
            renderJourneys
        );

        bind(
            "dashboard-claim-form",
            "submit",
            searchClaims
        );

        bind(
            "dashboard-claim-flights",
            "change",
            updateClaimTotal
        );

        bind(
            "dashboard-claim-confirm",
            "click",
            prepareClaim
        );

        bind(
            "dashboard-finalise-claim",
            "click",
            finaliseClaim
        );

        bind(
            "dashboard-profile-form",
            "submit",
            saveProfile
        );

        bind(
            "dashboard-profile-reset",
            "click",
            event => {
                event.preventDefault();
                resetProfile();
            }
        );

        bind(
            "dashboard-password-form",
            "submit",
            changePassword
        );

        bind(
            "dashboard-show-passwords",
            "change",
            updatePasswordVisibility
        );

        bind(
            "dashboard-export-profile",
            "click",
            exportProfile
        );

        bind(
            "dashboard-confirm-signout",
            "click",
            signOut
        );

        document.querySelectorAll("[data-dashboard-signout]")
            .forEach(button => {
                button.addEventListener("click", () => {
                    openDialog("dashboard-signout-dialog");
                });
            });

        document.querySelectorAll("[data-dashboard-close]")
            .forEach(button => {
                button.addEventListener("click", () => {
                    closeDialog(button.dataset.dashboardClose);
                });
            });

        document.addEventListener("click", event => {
            const voucher = event.target.closest(
                "[data-dashboard-voucher]"
            );

            if (voucher) {
                viewVoucher(voucher.dataset.dashboardVoucher);
            }

            const claim = event.target.closest(
                "[data-dashboard-claim]"
            );

            if (claim) {
                openPanel("journeys");

                setValue(
                    "dashboard-claim-reference",
                    claim.dataset.dashboardClaim
                );

                setValue(
                    "dashboard-claim-surname",
                    state.member.surname ||
                    state.member.givenName
                );

                searchClaims();

                $("dashboard-claim-form")?.scrollIntoView({
                    behavior: matchMedia(
                        "(prefers-reduced-motion: reduce)"
                    ).matches ? "auto" : "smooth",
                    block: "start"
                });
            }
        });

        document.querySelectorAll("#dashboard-faq details")
            .forEach(detail => {
                detail.addEventListener("toggle", () => {
                    if (!detail.open) return;

                    document.querySelectorAll(
                        "#dashboard-faq details"
                    ).forEach(other => {
                        if (other !== detail) {
                            other.open = false;
                        }
                    });
                });
            });

        window.addEventListener("afterprint", () => {
            document.body.classList.remove(
                "print-membership-card"
            );
        });

        window.addEventListener("storage", event => {
            if (
                event.key === CONFIG.membersKey ||
                event.key === CONFIG.bookingsKey ||
                event.key === null
            ) {
                if (!state.processing) {
                    initialiseDashboard();
                }
            }
        });

        window.addEventListener("pageshow", event => {
            if (event.persisted) {
                initialiseDashboard();
            }
        });
    }

    /* =====================================================
       20. INITIALISATION
       ===================================================== */

    function initialise() {
        if (!$("dashboard-member")) return;

        initialiseNavigation();
        initialiseEvents();
        initialiseDashboard();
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
