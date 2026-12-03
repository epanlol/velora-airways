
/* =========================================================
   VELORA AIRWAYS
   HORIZON REWARDS & BENEFITS
   ========================================================= */

(function () {

    "use strict";

    const CONFIG = {
        database: "data/rewards.json",
        fares: "data/fares.json",
        membersKey: "veloraHorizonMembers",
        sessionKey: "veloraHorizonSession",
        pageSize: 6
    };

    const state = {
        database: null,
        rewards: [],
        categories: [],
        member: null,
        category: "all",
        search: "",
        sort: "featured",
        maxPoints: "all",
        affordableOnly: false,
        visibleCount: CONFIG.pageSize,
        selectedReward: null,
        processing: false,
        lastTrigger: null
    };


    /* =====================================================
       01. GENERAL UTILITIES
       ===================================================== */

    function $(id) {
        return document.getElementById(id);
    }

    function escapeHTML(value) {

        return String(value ?? "").replace(
            /[&<>"']/g,
            function (character) {
                return {
                    "&": "&amp;",
                    "<": "&lt;",
                    ">": "&gt;",
                    '"': "&quot;",
                    "'": "&#39;"
                }[character];
            }
        );

    }

    function setText(id, value) {

        const element = $(id);

        if (element) {
            element.textContent = value;
        }

    }

    function setHTML(id, value) {

        const element = $(id);

        if (element) {
            element.innerHTML = value;
        }

    }

    function show(id, visible = true) {

        const element = $(id);

        if (element) {
            element.hidden = !visible;
        }

    }

    function bind(id, event, handler) {

        const element = $(id);

        if (element) {
            element.addEventListener(event, handler);
        }

    }

    function formatPoints(value) {

        return new Intl.NumberFormat("en-MY", {
            maximumFractionDigits: 0
        }).format(Number(value) || 0);

    }

    function formatDate(value) {

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return "Unavailable";
        }

        return new Intl.DateTimeFormat("en-MY", {
            day: "numeric",
            month: "short",
            year: "numeric"
        }).format(date);

    }

    function icon(name, size = "") {

        const allowedIcons = [
            "plane",
            "armchair",
            "luggage",
            "wifi",
            "gift",
            "star",
            "check-circle",
            "info",
            "wallet",
            "arrow-right",
            "clock",
            "x"
        ];

        const safeName = allowedIcons.includes(name)
            ? name
            : "gift";

        return `
            <svg class="icon ${escapeHTML(size)}"
                 aria-hidden="true">
                <use href="assets/icons/icons.svg#${safeName}">
                </use>
            </svg>
        `;

    }

    function safeImage(path) {

        if (
            typeof path === "string" &&
            /^assets\/images\/[a-z0-9/_-]+\.webp$/i.test(path)
        ) {
            return path;
        }

        return null;

    }

    async function fetchJSON(url) {

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Unable to load " + url);
        }

        return response.json();

    }


    /* =====================================================
       02. MEMBERSHIP STORAGE
       ===================================================== */

    function readStorage(storage, key, fallback) {

        try {

            const raw = storage.getItem(key);

            return raw ? JSON.parse(raw) : fallback;

        } catch (error) {

            return fallback;

        }

    }

    function readMembers() {

        const members = readStorage(
            localStorage,
            CONFIG.membersKey,
            []
        );

        return Array.isArray(members) ? members : [];

    }

    function readSession() {

        return readStorage(
            sessionStorage,
            CONFIG.sessionKey,
            null
        );

    }

    function getCurrentMember() {

        const session = readSession();

        if (
            !session ||
            session.version !== 1 ||
            session.simulation !== true ||
            !/^VH[0-9]{8}$/.test(
                session.membershipNumber || ""
            )
        ) {
            return null;
        }

        return readMembers().find(function (member) {

            return (
                member.membershipNumber ===
                    session.membershipNumber &&
                member.version === 1 &&
                member.simulation === true &&
                member.status === "active" &&
                Number.isSafeInteger(member.availablePoints) &&
                member.availablePoints >= 0
            );

        }) || null;

    }

    function getMemberName(member) {

        if (!member) {
            return "Member";
        }

        return (
            member.givenName ||
            member.firstName ||
            member.profile?.givenName ||
            member.profile?.firstName ||
            member.name ||
            "Member"
        );

    }

    function getTier(member) {

        const tier = String(
            member?.tier || "blue"
        ).toLowerCase();

        return [
            "blue",
            "silver",
            "gold",
            "platinum"
        ].includes(tier) ? tier : "blue";

    }

    function getTierName(member) {

        const tier = getTier(member);

        return "Horizon " +
            tier.charAt(0).toUpperCase() +
            tier.slice(1);

    }

    function getBalance() {

        return state.member
            ? state.member.availablePoints
            : 0;

    }

    function getRedemptions(member) {

        if (!member) {
            return [];
        }

        return Array.isArray(member.redemptions)
            ? member.redemptions
            : [];

    }

    function refreshMember() {

        state.member = getCurrentMember();

        if (!state.member) {
            state.affordableOnly = false;
        }

    }


    /* =====================================================
       03. DATABASE VALIDATION
       ===================================================== */

    function validateDatabase(database) {

        if (
            !database ||
            database.simulation !== true ||
            !Array.isArray(database.rewards) ||
            !Array.isArray(database.categories)
        ) {
            throw new Error("Invalid rewards database.");
        }

        const ids = new Set();

        const categoryIds = new Set(
            database.categories.map(
                category => category.id
            )
        );

        database.rewards.forEach(function (reward) {

            if (
                !reward.id ||
                ids.has(reward.id) ||
                !reward.name ||
                !categoryIds.has(reward.category) ||
                !Number.isSafeInteger(reward.points) ||
                reward.points <= 0
            ) {
                throw new Error("Invalid reward record.");
            }

            ids.add(reward.id);

        });

        return database;

    }

    function getCategory(id) {

        return state.categories.find(
            category => category.id === id
        ) || {
            id: id,
            name: "Reward",
            label: "REWARD",
            icon: "gift"
        };

    }

    function getReward(id) {

        return state.rewards.find(
            reward => reward.id === id
        ) || null;

    }


    /* =====================================================
       04. MEMBERSHIP BALANCE PANEL
       ===================================================== */

    function renderMemberPanel() {

        const signedIn = Boolean(state.member);

        show("reward-guest-panel", !signedIn);
        show("reward-member-panel", signedIn);

        show("reward-guest-balance", !signedIn);
        show("reward-member-balance", signedIn);

        const guestPanel = document.querySelector(
            ".rewards-balance-panel:not(.is-member)"
        );

        const memberPanel = document.querySelector(
            ".rewards-balance-panel.is-member"
        );

        if (guestPanel) {
            guestPanel.hidden = signedIn;
        }

        if (memberPanel) {
            memberPanel.hidden = !signedIn;
        }

        const affordable = $("reward-affordable-only");

        if (affordable) {

            affordable.disabled = !signedIn;
            affordable.checked = state.affordableOnly;

        }

        if (!signedIn) {
            return;
        }

        const name = getMemberName(state.member);
        const balance = formatPoints(getBalance());

        setText("reward-member-name", name);
        setText("reward-member-greeting", "Welcome, " + name);
        setText("reward-member-points", balance);
        setText("reward-available-points", balance);
        setText("reward-member-tier", getTierName(state.member));

        const tierBadge = $("reward-member-tier");

        if (tierBadge) {
            tierBadge.dataset.tier = getTier(state.member);
        }

        if (memberPanel) {

            const points = memberPanel.querySelector(
                ".rewards-member-points strong"
            );

            if (points) {
                points.textContent = balance;
            }

            const badge = memberPanel.querySelector(
                ".horizon-tier-badge"
            );

            if (badge) {

                badge.textContent = getTierName(state.member);
                badge.dataset.tier = getTier(state.member);

            }

        }

    }


    /* =====================================================
       05. REWARD IMAGE GENERATOR
       ===================================================== */

    function renderImage(reward, className) {

        const image = safeImage(reward.image);

        if (image) {

            return `
                <img src="${escapeHTML(image)}"
                     alt="${escapeHTML(reward.imageAlt)}"
                     loading="lazy"
                     decoding="async">
            `;

        }

        return `
            <div class="${escapeHTML(className)}">
                ${icon(reward.icon, "icon-xl")}
            </div>
        `;

    }


    /* =====================================================
       06. FEATURED REWARDS
       ===================================================== */

    function renderFeaturedRewards() {

        const container =
            $("reward-featured-grid") ||
            $("rewards-featured-grid") ||
            document.querySelector(".rewards-featured-grid");

        if (!container) {
            return;
        }

        const featured = state.rewards
            .filter(reward => reward.featured)
            .sort(
                (a, b) =>
                    a.featuredOrder - b.featuredOrder
            )
            .slice(0, 3);

        container.innerHTML = featured.map(function (reward) {

            const category = getCategory(reward.category);

            return `
                <article class="rewards-featured-card">

                    <div class="rewards-featured-image">

                        ${renderImage(
                            reward,
                            "reward-card-image-icon"
                        )}

                        <span class="rewards-featured-label">
                            ${escapeHTML(category.label)}
                        </span>

                    </div>

                    <div class="rewards-featured-content">

                        <span class="eyebrow">
                            FEATURED REWARD
                        </span>

                        <h3>${escapeHTML(reward.name)}</h3>

                        <p>
                            ${escapeHTML(reward.description)}
                        </p>

                        <div class="rewards-featured-footer">

                            <div class="rewards-price">

                                <strong>
                                    ${formatPoints(reward.points)}
                                </strong>

                                <span>Horizon Points</span>

                            </div>

                            <button type="button"
                                    class="btn btn-outline"
                                    data-reward-id="${escapeHTML(reward.id)}">
                                View reward
                                ${icon("arrow-right", "icon-sm")}
                            </button>

                        </div>

                    </div>

                </article>
            `;

        }).join("");

    }


    /* =====================================================
       07. FILTERING AND SORTING
       ===================================================== */

    function getFilteredRewards() {

        let rewards = [...state.rewards];

        if (state.category !== "all") {

            rewards = rewards.filter(
                reward => reward.category === state.category
            );

        }

        if (state.search) {

            const query = state.search.toLowerCase().trim();

            rewards = rewards.filter(function (reward) {

                const searchable = [
                    reward.name,
                    reward.description,
                    reward.longDescription,
                    getCategory(reward.category).name,
                    ...(reward.tags || []),
                    ...(reward.keywords || [])
                ].join(" ").toLowerCase();

                return searchable.includes(query);

            });

        }

        if (state.maxPoints !== "all") {

            const maximum = Number(state.maxPoints);

            if (Number.isFinite(maximum)) {

                rewards = rewards.filter(
                    reward => reward.points <= maximum
                );

            }

        }

        if (state.affordableOnly && state.member) {

            rewards = rewards.filter(
                reward => reward.points <= getBalance()
            );

        }

        switch (state.sort) {

            case "points-low":

                rewards.sort(
                    (a, b) => a.points - b.points
                );

                break;

            case "points-high":

                rewards.sort(
                    (a, b) => b.points - a.points
                );

                break;

            case "name":

                rewards.sort(
                    (a, b) => a.name.localeCompare(b.name)
                );

                break;

            default:

                rewards.sort(
                    (a, b) =>
                        Number(b.featured) -
                        Number(a.featured) ||
                        a.featuredOrder - b.featuredOrder
                );

        }

        return rewards;

    }

    function getCategoryButtons() {

        return document.querySelectorAll(
            ".rewards-filter[data-category], " +
            ".rewards-filter[data-reward-category], " +
            ".rewards-filter[data-filter]"
        );

    }

    function getButtonCategory(button) {

        return (
            button.dataset.category ||
            button.dataset.rewardCategory ||
            button.dataset.filter ||
            "all"
        );

    }

    function updateCategoryButtons() {

        getCategoryButtons().forEach(function (button) {

            const active =
                getButtonCategory(button) === state.category;

            button.classList.toggle("is-active", active);

            button.setAttribute(
                "aria-pressed",
                String(active)
            );

        });

    }

    function syncFilters() {

        const search = $("reward-search");
        const sort = $("reward-sort");
        const maximum = $("reward-max-points");
        const affordable = $("reward-affordable-only");

        if (search) {
            search.value = state.search;
        }

        if (sort) {
            sort.value = state.sort;
        }

        if (maximum) {
            maximum.value = state.maxPoints;
        }

        if (affordable) {
            affordable.checked = state.affordableOnly;
        }

        updateCategoryButtons();

    }

    function updateURL() {

        const url = new URL(window.location.href);

        if (state.category === "all") {

            url.searchParams.delete("category");

        } else {

            url.searchParams.set(
                "category",
                state.category
            );

        }

        history.replaceState(null, "", url);

    }

    function applyFilters() {

        state.visibleCount = CONFIG.pageSize;

        updateCategoryButtons();
        updateURL();
        renderCatalogue();

    }

    function resetFilters() {

        state.category = "all";
        state.search = "";
        state.sort = "featured";
        state.maxPoints = "all";
        state.affordableOnly = false;
        state.visibleCount = CONFIG.pageSize;

        syncFilters();
        updateURL();
        renderCatalogue();

    }


    /* =====================================================
       08. REWARD CARD GENERATOR
       ===================================================== */

    function renderRewardCard(reward) {

        const category = getCategory(reward.category);

        let affordability = "";

        if (state.member) {

            const difference =
                reward.points - getBalance();

            if (difference <= 0) {

                affordability = `
                    <div class="reward-card-affordability
                                is-affordable">

                        ${icon("check-circle")}

                        You have enough points

                    </div>
                `;

            } else {

                affordability = `
                    <div class="reward-card-affordability
                                is-insufficient">

                        ${icon("info")}

                        ${formatPoints(difference)}
                        more points needed

                    </div>
                `;

            }

        }

        const tags = (reward.tags || [])
            .slice(0, 3)
            .map(function (tag) {

                return `<span>${escapeHTML(tag)}</span>`;

            }).join("");

        return `
            <article class="reward-card"
                     data-category="${escapeHTML(reward.category)}">

                <div class="reward-card-image">

                    ${renderImage(
                        reward,
                        "reward-card-image-icon"
                    )}

                    <span class="reward-card-category">
                        ${escapeHTML(category.label)}
                    </span>

                    ${
                        reward.featured
                            ? `
                                <span class="reward-card-featured">
                                    Featured
                                </span>
                              `
                            : ""
                    }

                </div>

                <div class="reward-card-content">

                    <h3>${escapeHTML(reward.name)}</h3>

                    <p class="reward-card-description">
                        ${escapeHTML(reward.description)}
                    </p>

                    <div class="reward-card-meta">
                        ${tags}
                    </div>

                    <div class="reward-card-footer">

                        <div class="reward-card-price">

                            <strong>
                                ${formatPoints(reward.points)}
                            </strong>

                            <span>Horizon Points</span>

                        </div>

                        <button type="button"
                                class="btn btn-outline btn-sm"
                                data-reward-id="${escapeHTML(reward.id)}">

                            View reward

                            ${icon("arrow-right", "icon-sm")}

                        </button>

                    </div>

                    ${affordability}

                </div>

            </article>
        `;

    }


    /* =====================================================
       09. CATALOGUE RENDERING
       ===================================================== */

    function renderCatalogue() {

        const grid = $("reward-grid");

        if (!grid || !state.database) {
            return;
        }

        const filtered = getFilteredRewards();

        const visible = filtered.slice(
            0,
            state.visibleCount
        );

        grid.innerHTML = visible
            .map(renderRewardCard)
            .join("");

        const countMessage =
            "Showing " + visible.length +
            " of " + filtered.length +
            (filtered.length === 1 ? " reward" : " rewards");

        setText("reward-results-count", countMessage);
        setText("reward-result-count", countMessage);
        setText("reward-count", countMessage);

        const toolbar = document.querySelector(
            ".rewards-results-toolbar p"
        );

        if (toolbar) {
            toolbar.textContent = countMessage;
        }

        show("reward-empty", filtered.length === 0);
        show("reward-no-results", filtered.length === 0);
        show("reward-grid", filtered.length > 0);

        show(
            "reward-load-more-wrapper",
            visible.length < filtered.length
        );

        show(
            "reward-load-more",
            visible.length < filtered.length
        );

        setText(
            "reward-load-more-count",
            formatPoints(filtered.length - visible.length) +
            " more rewards"
        );

    }


    /* =====================================================
       10. DIALOG UTILITIES
       ===================================================== */

    function openDialog(id) {

        const dialog = $(id);

        if (!dialog) {
            return;
        }

        if (dialog.open) {
            return;
        }

        if (typeof dialog.showModal === "function") {

            dialog.showModal();

        } else {

            dialog.setAttribute("open", "");

        }

    }

    function closeDialog(id) {

        const dialog = $(id);

        if (!dialog) {
            return;
        }

        if (typeof dialog.close === "function") {

            if (dialog.open) {
                dialog.close();
            }

        } else {

            dialog.removeAttribute("open");

        }

    }

    function restoreFocus() {

        if (
            state.lastTrigger &&
            state.lastTrigger.isConnected
        ) {

            state.lastTrigger.focus();

        } else {

            $("reward-search")?.focus();

        }

    }

    function setDialogValue(ids, value) {

        ids.forEach(id => setText(id, value));

    }


    /* =====================================================
       11. REWARD DETAILS DIALOG
       ===================================================== */

    function renderRewardDetails(reward) {

        const category = getCategory(reward.category);

        const imageContainer =
            $("reward-dialog-image") ||
            document.querySelector(".reward-dialog-image");

        if (imageContainer) {

            imageContainer.innerHTML = `
                ${renderImage(
                    reward,
                    "reward-dialog-image-icon"
                )}

                <span class="reward-dialog-category"
                      id="reward-dialog-category">
                    ${escapeHTML(category.label)}
                </span>
            `;

        }

        setDialogValue(
            ["reward-dialog-title", "reward-dialog-name"],
            reward.name
        );

        setText(
            "reward-dialog-category",
            category.label
        );

        setText(
            "reward-dialog-description",
            reward.longDescription || reward.description
        );

        setDialogValue(
            ["reward-dialog-points", "reward-dialog-price"],
            formatPoints(reward.points)
        );

        const information = Object.entries(
            reward.information || {}
        ).map(function ([label, value]) {

            return `
                <div>
                    <dt>${escapeHTML(label)}</dt>
                    <dd>${escapeHTML(value)}</dd>
                </div>
            `;

        }).join("");

        const informationContainer =
            $("reward-dialog-information") ||
            document.querySelector(
                ".reward-dialog-information dl"
            );

        if (informationContainer) {

            const target =
                informationContainer.tagName === "DL"
                    ? informationContainer
                    : informationContainer.querySelector("dl");

            if (target) {
                target.innerHTML = information;
            }

        }

        const conditions = [
            ...(reward.conditions || []),
            "This reward is a demonstration and is not valid for actual travel or services."
        ].map(function (condition) {

            return `<li>${escapeHTML(condition)}</li>`;

        }).join("");

        const conditionsContainer =
            $("reward-dialog-conditions") ||
            document.querySelector(
                ".reward-dialog-conditions ul"
            );

        if (conditionsContainer) {

            const target =
                conditionsContainer.tagName === "UL"
                    ? conditionsContainer
                    : conditionsContainer.querySelector("ul");

            if (target) {
                target.innerHTML = conditions;
            }

        }

        const relatedLink = $("reward-dialog-related-link");

        if (relatedLink) {

            if (
                typeof reward.relatedPage === "string" &&
                /^[a-z0-9-]+\.html(?:\?[a-z0-9=&-]+)?$/i
                    .test(reward.relatedPage)
            ) {

                relatedLink.href = reward.relatedPage;
                relatedLink.hidden = false;

            } else {

                relatedLink.hidden = true;

            }

        }

        renderDialogBalance(reward);

    }

    function renderDialogBalance(reward) {

        refreshMember();

        const signedIn = Boolean(state.member);
        const balance = getBalance();
        const remaining = balance - reward.points;

        show("reward-dialog-guest", !signedIn);
        show("reward-dialog-member", signedIn);

        show("reward-dialog-guest-actions", !signedIn);
        show("reward-dialog-member-actions", signedIn);

        show(
            "reward-dialog-insufficient",
            signedIn && remaining < 0
        );

        setDialogValue(
            [
                "reward-dialog-current-balance",
                "reward-dialog-current-points"
            ],
            formatPoints(balance)
        );

        setDialogValue(
            [
                "reward-dialog-required-points",
                "reward-dialog-points-required"
            ],
            formatPoints(reward.points)
        );

        setDialogValue(
            [
                "reward-dialog-remaining-balance",
                "reward-dialog-remaining-points"
            ],
            formatPoints(Math.max(0, remaining))
        );

        setDialogValue(
            [
                "reward-dialog-missing-points",
                "reward-dialog-points-needed"
            ],
            formatPoints(Math.max(0, -remaining))
        );

        const redeemButton = $("reward-redeem-button");

        if (redeemButton) {

            redeemButton.hidden = !signedIn;

            redeemButton.disabled =
                !signedIn || remaining < 0;

        }

    }

    function viewReward(id, trigger) {

        const reward = getReward(id);

        if (!reward) {
            return;
        }

        state.selectedReward = reward;
        state.lastTrigger = trigger || null;

        renderRewardDetails(reward);

        openDialog("reward-details-dialog");

    }


    /* =====================================================
       12. REDEMPTION CONFIRMATION
       ===================================================== */

    function getConfirmationCheckbox() {

        return (
            $("reward-confirm-checkbox") ||
            $("reward-confirm-acknowledgement") ||
            document.querySelector(
                "#reward-confirm-dialog input[type='checkbox']"
            )
        );

    }

    function setConfirmationError(message) {

        setText("reward-confirm-error", message);

        show(
            "reward-confirm-error",
            Boolean(message)
        );

    }

    function updateConfirmButton() {

        const checkbox = getConfirmationCheckbox();
        const button = $("reward-confirm-submit");

        if (button) {

            button.disabled =
                state.processing ||
                !checkbox ||
                !checkbox.checked;

        }

    }

    function prepareRedemption() {

        refreshMember();

        const reward = state.selectedReward;

        if (
            !reward ||
            !state.member ||
            getBalance() < reward.points
        ) {

            if (reward) {
                renderDialogBalance(reward);
            }

            return;

        }

        setDialogValue(
            [
                "reward-confirm-name",
                "reward-confirm-reward"
            ],
            reward.name
        );

        setDialogValue(
            [
                "reward-confirm-points",
                "reward-confirm-cost"
            ],
            formatPoints(reward.points)
        );

        setDialogValue(
            [
                "reward-confirm-current-balance",
                "reward-confirm-balance"
            ],
            formatPoints(getBalance())
        );

        setDialogValue(
            [
                "reward-confirm-remaining-balance",
                "reward-confirm-remaining"
            ],
            formatPoints(getBalance() - reward.points)
        );

        const checkbox = getConfirmationCheckbox();

        if (checkbox) {
            checkbox.checked = false;
        }

        setConfirmationError("");
        updateConfirmButton();

        closeDialog("reward-details-dialog");
        openDialog("reward-confirm-dialog");

    }


    /* =====================================================
       13. REDEMPTION REFERENCE
       ===================================================== */

    function generateReference(members) {

        const existing = new Set();

        members.forEach(function (member) {

            getRedemptions(member).forEach(function (record) {

                if (record.reference) {
                    existing.add(record.reference);
                }

            });

        });

        const characters =
            "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

        let reference;

        do {

            const bytes = new Uint8Array(10);

            window.crypto.getRandomValues(bytes);

            reference = "HR-" + Array.from(bytes)
                .map(
                    byte => characters[
                        byte % characters.length
                    ]
                )
                .join("");

        } while (existing.has(reference));

        return reference;

    }


    /* =====================================================
       14. REDEMPTION TRANSACTION
       ===================================================== */

    function redeemReward() {

        const reward = state.selectedReward;

        if (!reward || !reward.active) {

            throw new Error(
                "This reward is no longer available."
            );

        }

        const session = readSession();

        if (
            !session ||
            session.version !== 1 ||
            session.simulation !== true ||
            !/^VH[0-9]{8}$/.test(
                session.membershipNumber || ""
            )
        ) {

            throw new Error(
                "Please sign in again before redeeming."
            );

        }

        const members = readMembers();

        const index = members.findIndex(function (member) {

            return (
                member.membershipNumber ===
                    session.membershipNumber &&
                member.version === 1 &&
                member.simulation === true &&
                member.status === "active"
            );

        });

        if (index === -1) {

            throw new Error(
                "Your membership account could not be found."
            );

        }

        const member = members[index];

        const previousBalance = member.availablePoints;

        if (
            !Number.isSafeInteger(previousBalance) ||
            previousBalance < reward.points
        ) {

            throw new Error(
                "You do not have enough available Horizon Points."
            );

        }

        const remainingBalance =
            previousBalance - reward.points;

        const timestamp = new Date().toISOString();

        const redemption = {
            version: 1,
            reference: generateReference(members),
            rewardId: reward.id,
            rewardName: reward.name,
            category: reward.category,
            points: reward.points,
            pointsSpent: reward.points,
            previousBalance: previousBalance,
            remainingBalance: remainingBalance,
            membershipNumber: member.membershipNumber,
            redeemedAt: timestamp,
            status: "completed",
            simulation: true,
            validForTravel: false
        };

        const redemptions = [
            ...getRedemptions(member),
            redemption
        ];

        const updatedMember = {
            ...member,
            availablePoints: remainingBalance,
            redemptions: redemptions,
            updatedAt: timestamp
        };

        /*
         * Tier Points and membership tier remain unchanged.
         * Redemption does not modify existing bookings.
         */

        members[index] = updatedMember;

        try {

            localStorage.setItem(
                CONFIG.membersKey,
                JSON.stringify(members)
            );

        } catch (error) {

            throw new Error(
                "The redemption could not be saved. " +
                "Please check your browser storage settings."
            );

        }

        state.member = updatedMember;

        return redemption;

    }


    /* =====================================================
       15. CONFIRM REDEMPTION
       ===================================================== */

    async function confirmRedemption(event) {

        event?.preventDefault();

        if (state.processing) {
            return;
        }

        const checkbox = getConfirmationCheckbox();

        if (!checkbox || !checkbox.checked) {

            setConfirmationError(
                "Please acknowledge the demonstration conditions."
            );

            return;

        }

        state.processing = true;

        updateConfirmButton();
        setConfirmationError("");

        let redemption;

        try {

            /*
             * Use a browser lock where supported to reduce
             * simultaneous redemption conflicts across tabs.
             */

            if (navigator.locks?.request) {

                redemption = await navigator.locks.request(
                    "velora-horizon-redemption",
                    redeemReward
                );

            } else {

                redemption = redeemReward();

            }

        } catch (error) {

            setConfirmationError(
                error.message ||
                "Unable to complete the redemption."
            );

            refreshMember();

            state.processing = false;
            updateConfirmButton();

            return;

        }

        state.processing = false;

        closeDialog("reward-confirm-dialog");

        renderMemberPanel();
        renderCatalogue();
        renderHistory();
        renderSuccess(redemption);

        window.dispatchEvent(
            new CustomEvent(
                "velora:horizon-updated",
                {
                    detail: {
                        membershipNumber:
                            redemption.membershipNumber,
                        action: "reward-redeemed"
                    }
                }
            )
        );

        openDialog("reward-success-dialog");

    }


    /* =====================================================
       16. SUCCESS DIALOG
       ===================================================== */

    function renderSuccess(redemption) {

        setDialogValue(
            [
                "reward-success-name",
                "reward-success-reward"
            ],
            redemption.rewardName
        );

        setText(
            "reward-success-reference",
            redemption.reference
        );

        setDialogValue(
            [
                "reward-success-points",
                "reward-success-points-used"
            ],
            formatPoints(redemption.pointsSpent)
        );

        setDialogValue(
            [
                "reward-success-balance",
                "reward-success-remaining"
            ],
            formatPoints(redemption.remainingBalance)
        );

        setText(
            "reward-success-date",
            formatDate(redemption.redeemedAt)
        );

    }


    /* =====================================================
       17. REDEMPTION HISTORY
       ===================================================== */

    function renderHistory() {

        const records = getRedemptions(state.member)
            .filter(
                record => record.status === "completed"
            )
            .sort(
                (a, b) =>
                    new Date(b.redeemedAt) -
                    new Date(a.redeemedAt)
            );

        const signedIn = Boolean(state.member);
        const hasRecords = records.length > 0;

        show("reward-history-guest", !signedIn);

        show(
            "reward-history-empty",
            signedIn && !hasRecords
        );

        show(
            "reward-history-content",
            signedIn && hasRecords
        );

        const totalSpent = records.reduce(
            function (total, record) {

                return total + (
                    Number(
                        record.pointsSpent ??
                        record.points
                    ) || 0
                );

            },
            0
        );

        setDialogValue(
            [
                "reward-history-total",
                "reward-history-count",
                "reward-total-redemptions"
            ],
            formatPoints(records.length)
        );

        setDialogValue(
            [
                "reward-history-points",
                "reward-history-points-spent",
                "reward-total-points-spent"
            ],
            formatPoints(totalSpent)
        );

        setDialogValue(
            [
                "reward-history-balance",
                "reward-history-available-points"
            ],
            formatPoints(getBalance())
        );

        const body = $("reward-history-body");

        if (!body) {
            return;
        }

        body.innerHTML = records.map(function (record) {

            const category = getCategory(record.category);

            return `
                <tr>

                    <td>
                        <strong>
                            ${escapeHTML(record.reference)}
                        </strong>
                    </td>

                    <td>
                        ${escapeHTML(record.rewardName)}
                    </td>

                    <td>
                        ${escapeHTML(category.name)}
                    </td>

                    <td>
                        ${formatDate(record.redeemedAt)}
                    </td>

                    <td>
                        ${formatPoints(
                            record.pointsSpent ??
                            record.points
                        )}
                    </td>

                    <td>
                        <span class="reward-history-status">
                            Completed
                        </span>
                    </td>

                </tr>
            `;

        }).join("");

    }


    /* =====================================================
       18. MEMBERSHIP MULTIPLIERS
       ===================================================== */

    async function loadMultipliers() {

        try {

            const fares = await fetchJSON(CONFIG.fares);

            const bonuses = fares.loyalty?.tierBonus;

            if (!bonuses) {
                return;
            }

            [
                "blue",
                "silver",
                "gold",
                "platinum"
            ].forEach(function (tier) {

                const multiplier = Number(bonuses[tier]);

                if (
                    !Number.isFinite(multiplier) ||
                    multiplier <= 0
                ) {
                    return;
                }

                document.querySelectorAll(
                    `[data-horizon-multiplier="${tier}"], ` +
                    `[data-reward-multiplier="${tier}"], ` +
                    `.rewards-multiplier-card.tier-${tier} > strong`
                ).forEach(function (element) {

                    element.textContent = multiplier + "×";

                });

            });

        } catch (error) {

            /*
             * Retain the published static tier multipliers
             * if the fare database cannot be loaded.
             */

            console.warn(
                "Horizon multipliers could not be refreshed.",
                error
            );

        }

    }


    /* =====================================================
       19. IMAGE FALLBACK
       ===================================================== */

    function handleImageError(event) {

        const image = event.target;

        if (
            image.tagName !== "IMG" ||
            !image.closest(
                ".reward-card-image, " +
                ".rewards-featured-image, " +
                ".reward-dialog-image"
            )
        ) {
            return;
        }

        const fallback = document.createElement("div");

        fallback.className = image.closest(
            ".reward-dialog-image"
        )
            ? "reward-dialog-image-icon"
            : "reward-card-image-icon";

        fallback.innerHTML = icon("gift", "icon-xl");

        image.replaceWith(fallback);

    }


    /* =====================================================
       20. URL PARAMETERS
       ===================================================== */

    function restoreURLParameters() {

        const params = new URLSearchParams(
            window.location.search
        );

        const category = params.get("category");

        if (
            category &&
            state.categories.some(
                item => item.id === category
            )
        ) {

            state.category = category;

        }

        const reward = params.get("reward");

        if (reward && getReward(reward)) {

            viewReward(reward);

        }

    }


    /* =====================================================
       21. EVENT LISTENERS
       ===================================================== */

    function bindEvents() {

        bind("reward-search", "input", function (event) {

            state.search = event.target.value;

            applyFilters();

        });

        bind("reward-sort", "change", function (event) {

            state.sort = event.target.value;

            applyFilters();

        });

        bind(
            "reward-max-points",
            "change",
            function (event) {

                state.maxPoints = event.target.value;

                applyFilters();

            }
        );

        bind(
            "reward-affordable-only",
            "change",
            function (event) {

                refreshMember();

                state.affordableOnly =
                    Boolean(state.member) &&
                    event.target.checked;

                applyFilters();

            }
        );

        bind(
            "reward-reset-filters",
            "click",
            resetFilters
        );

        bind(
            "reward-empty-reset",
            "click",
            resetFilters
        );

        bind(
            "reward-clear-filters",
            "click",
            resetFilters
        );

        bind(
            "reward-load-more",
            "click",
            function () {

                state.visibleCount += CONFIG.pageSize;

                renderCatalogue();

            }
        );

        getCategoryButtons().forEach(function (button) {

            button.addEventListener("click", function () {

                state.category = getButtonCategory(button);

                applyFilters();

            });

        });

        document.addEventListener(
            "click",
            function (event) {

                const trigger = event.target.closest(
                    "[data-reward-id], " +
                    "[data-view-reward], " +
                    "[data-reward]"
                );

                if (trigger) {

                    const rewardId =
                        trigger.dataset.rewardId ||
                        trigger.dataset.viewReward ||
                        trigger.dataset.reward;

                    if (getReward(rewardId)) {

                        event.preventDefault();

                        viewReward(rewardId, trigger);

                        return;

                    }

                }

                const closeButton = event.target.closest(
                    ".reward-dialog-close, " +
                    "[data-close-dialog], " +
                    "[data-reward-close]"
                );

                if (closeButton) {

                    const dialog =
                        closeButton.closest("dialog");

                    if (
                        dialog &&
                        [
                            "reward-details-dialog",
                            "reward-confirm-dialog",
                            "reward-success-dialog"
                        ].includes(dialog.id)
                    ) {

                        event.preventDefault();

                        if (state.processing) {
                            return;
                        }

                        closeDialog(dialog.id);
                        restoreFocus();

                    }

                }

            }
        );

        bind(
            "reward-redeem-button",
            "click",
            prepareRedemption
        );

        const checkbox = getConfirmationCheckbox();

        if (checkbox) {

            checkbox.addEventListener(
                "change",
                updateConfirmButton
            );

        }

        const confirmButton = $("reward-confirm-submit");

        if (confirmButton) {

            confirmButton.addEventListener(
                "click",
                confirmRedemption
            );

        }

        const confirmForm = document.querySelector(
            "#reward-confirm-dialog form"
        );

        if (confirmForm) {

            confirmForm.addEventListener(
                "submit",
                confirmRedemption
            );

        }

        [
            "reward-confirm-cancel",
            "reward-confirm-back"
        ].forEach(function (id) {

            bind(id, "click", function () {

                if (state.processing) {
                    return;
                }

                closeDialog("reward-confirm-dialog");

                if (state.selectedReward) {

                    renderRewardDetails(
                        state.selectedReward
                    );

                    openDialog("reward-details-dialog");

                }

            });

        });

        [
            "reward-success-close",
            "reward-success-done",
            "reward-success-continue"
        ].forEach(function (id) {

            bind(id, "click", function () {

                closeDialog("reward-success-dialog");
                restoreFocus();

            });

        });

        bind(
            "reward-success-history",
            "click",
            function () {

                closeDialog("reward-success-dialog");

                const section =
                    $("reward-history") ||
                    $("redemption-history") ||
                    $("reward-history-content");

                if (section) {

                    section.scrollIntoView({
                        behavior: "smooth",
                        block: "start"
                    });

                }

            }
        );

        [
            "reward-details-dialog",
            "reward-confirm-dialog",
            "reward-success-dialog"
        ].forEach(function (id) {

            const dialog = $(id);

            if (!dialog) {
                return;
            }

            dialog.addEventListener(
                "click",
                function (event) {

                    if (
                        event.target !== dialog ||
                        state.processing
                    ) {
                        return;
                    }

                    const rectangle =
                        dialog.getBoundingClientRect();

                    const outside =
                        event.clientX < rectangle.left ||
                        event.clientX > rectangle.right ||
                        event.clientY < rectangle.top ||
                        event.clientY > rectangle.bottom;

                    if (outside) {

                        closeDialog(id);
                        restoreFocus();

                    }

                }
            );

            dialog.addEventListener(
                "cancel",
                function (event) {

                    if (state.processing) {

                        event.preventDefault();

                    } else {

                        requestAnimationFrame(restoreFocus);

                    }

                }
            );

        });

        bind("reward-retry", "click", loadRewards);

        bind(
            "reward-retry-button",
            "click",
            loadRewards
        );

        document.addEventListener(
            "error",
            handleImageError,
            true
        );

        window.addEventListener(
            "storage",
            function (event) {

                if (
                    event.key === CONFIG.membersKey ||
                    event.key === null
                ) {

                    refreshAccountInterface();

                }

            }
        );

        window.addEventListener(
            "pageshow",
            refreshAccountInterface
        );

        window.addEventListener(
            "velora:horizon-updated",
            refreshAccountInterface
        );

        document.querySelectorAll(
            ".experience-faq-list details"
        ).forEach(function (details) {

            details.addEventListener("toggle", function () {

                if (!details.open) {
                    return;
                }

                const group = details.closest(
                    ".experience-faq-list"
                );

                group?.querySelectorAll(
                    "details[open]"
                ).forEach(function (other) {

                    if (other !== details) {
                        other.open = false;
                    }

                });

            });

        });

    }


    /* =====================================================
       22. ACCOUNT INTERFACE REFRESH
       ===================================================== */

    function refreshAccountInterface() {

        refreshMember();

        renderMemberPanel();

        if (state.database) {

            renderCatalogue();
            renderHistory();

        }

        const dialog = $("reward-details-dialog");

        if (dialog?.open && state.selectedReward) {

            renderDialogBalance(state.selectedReward);

        }

    }


    /* =====================================================
       23. DATABASE LOADING
       ===================================================== */

    async function loadRewards() {

        show("reward-loading", true);
        show("reward-error", false);
        show("reward-grid", false);
        show("reward-empty", false);
        show("reward-no-results", false);
        show("reward-load-more-wrapper", false);

        try {

            const database = validateDatabase(
                await fetchJSON(CONFIG.database)
            );

            state.database = database;

            state.categories = database.categories;

            state.rewards = database.rewards.filter(
                reward => reward.active === true
            );

            refreshMember();

            restoreURLParameters();
            syncFilters();

            renderMemberPanel();
            renderFeaturedRewards();
            renderCatalogue();
            renderHistory();

            show("reward-loading", false);
            show("reward-error", false);

        } catch (error) {

            console.error(
                "Velora Horizon rewards error:",
                error
            );

            show("reward-loading", false);
            show("reward-error", true);

            setText(
                "reward-error-message",
                "We could not load the rewards catalogue. " +
                "Please try again."
            );

        }

    }


    /* =====================================================
       24. PUBLIC INTERFACE
       ===================================================== */

    window.VeloraRewards = Object.freeze({

        getRewards: function () {

            return JSON.parse(
                JSON.stringify(state.rewards)
            );

        },

        getCategories: function () {

            return JSON.parse(
                JSON.stringify(state.categories)
            );

        },

        getAvailablePoints: function () {

            refreshMember();

            return getBalance();

        },

        getRedemptionHistory: function () {

            refreshMember();

            return JSON.parse(
                JSON.stringify(
                    getRedemptions(state.member)
                )
            );

        },

        refresh: refreshAccountInterface

    });


    /* =====================================================
       25. INITIALISATION
       ===================================================== */

    function initialise() {

        if (
            document.body.dataset.horizon !== "rewards"
        ) {
            return;
        }

        refreshMember();

        bindEvents();
        renderMemberPanel();

        loadRewards();
        loadMultipliers();

    }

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
   END OF HORIZON REWARDS & BENEFITS
   ========================================================= */
