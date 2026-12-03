
/* =========================================================
   VELORA AIRWAYS
   HORIZON MEMBERSHIP LOGIN
   ========================================================= */

(function () {

    "use strict";


    /* =====================================================
       01. CONFIGURATION
       ===================================================== */

    const CONFIG = Object.freeze({

        membersKey: "veloraHorizonMembers",

        sessionKey: "veloraHorizonSession",

        rememberedKey: "veloraHorizonRememberedMember",

        maximumPasswordLength: 128,

        maximumIdentifierLength: 254,

        version: 1

    });


    const TIER_NAMES = Object.freeze({

        blue: "Blue",

        silver: "Silver",

        gold: "Gold",

        platinum: "Platinum"

    });


    const state = {

        processing: false,

        signedInMember: null,

        returnPage: "dashboard.html"

    };


    const elements = {};


    /* =====================================================
       02. GENERAL UTILITIES
       ===================================================== */

    function getElement(id) {

        return document.getElementById(id);

    }


    function setText(id, value) {

        const element = getElement(id);

        if (element) {

            element.textContent = String(value);

        }

    }


    function setHidden(element, hidden) {

        if (element) {

            element.hidden = Boolean(hidden);

        }

    }


    function getAccountsAPI() {

        if (!window.VeloraHorizonAccounts) {

            throw new Error(

                "The Horizon account system could not be loaded. " +

                "Please refresh the page and try again."

            );

        }

        return window.VeloraHorizonAccounts;

    }


    function formatPoints(value) {

        const points = Number(value);

        if (

            !Number.isSafeInteger(points) ||

            points < 0

        ) {

            return "0";

        }

        return new Intl.NumberFormat("en-MY")

            .format(points);

    }


    function getTierName(tier) {

        return TIER_NAMES[tier] || "Blue";

    }


    function scrollToElement(element) {

        if (!element) {

            return;

        }

        const reducedMotion = window.matchMedia(

            "(prefers-reduced-motion: reduce)"

        ).matches;

        element.scrollIntoView({

            behavior: reducedMotion ? "auto" : "smooth",

            block: "start"

        });

    }


    function focusPanel(element) {

        if (!element) {

            return;

        }

        element.focus({

            preventScroll: true

        });

        scrollToElement(element);

    }


    /* =====================================================
       03. CACHE PAGE ELEMENTS
       ===================================================== */

    function cacheElements() {

        elements.layout = getElement("login-layout");

        elements.form = getElement("login-form");

        elements.identifier = getElement("login-identifier");

        elements.password = getElement("login-password");

        elements.passwordToggle = getElement(

            "login-password-toggle"

        );

        elements.capsLock = getElement("login-caps-lock");

        elements.remember = getElement("login-remember");

        elements.error = getElement("login-error");

        elements.errorMessage = getElement(

            "login-error-message"

        );

        elements.submit = getElement("login-submit");

        elements.processing = getElement("login-processing");

        elements.forgotPassword = getElement(

            "login-forgot-password"

        );

        elements.recoveryDialog = getElement(

            "login-recovery-dialog"

        );

        elements.recoveryClose = getElement(

            "login-recovery-close"

        );

        elements.recoveryReturn = getElement(

            "login-recovery-return"

        );

        elements.existingMember = getElement(

            "login-existing-member"

        );

        elements.existingMembership = getElement(

            "login-existing-membership"

        );

        elements.switchAccount = getElement(

            "login-switch-account"

        );

        elements.success = getElement("login-success");

        elements.continue = getElement("login-continue");

    }


    /* =====================================================
       04. IDENTIFIER VALIDATION
       ===================================================== */

    function normaliseIdentifier(value) {

        return String(value || "").trim();

    }


    function isMembershipNumber(value) {

        return /^VH\d{8}$/i.test(value);

    }


    function isEmailAddress(value) {

        return (

            typeof value === "string" &&

            value.length <= CONFIG.maximumIdentifierLength &&

            /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)

        );

    }


    function validateLoginInput(identifier, password) {

        if (!identifier) {

            return {

                valid: false,

                field: "identifier",

                message:

                    "Enter your registered email address or Horizon membership number."

            };

        }

        if (

            !isMembershipNumber(identifier) &&

            !isEmailAddress(identifier)

        ) {

            return {

                valid: false,

                field: "identifier",

                message:

                    "Enter a valid email address or a membership number beginning with VH followed by eight digits."

            };

        }

        if (!password) {

            return {

                valid: false,

                field: "password",

                message:

                    "Enter your demonstration password."

            };

        }

        if (

            password.length >

            CONFIG.maximumPasswordLength

        ) {

            return {

                valid: false,

                field: "password",

                message:

                    "Your password exceeds the permitted length."

            };

        }

        return {

            valid: true

        };

    }


    /* =====================================================
       05. MEMBER RECORD VALIDATION
       ===================================================== */

    function isValidMember(member) {

        return Boolean(

            member &&

            member.version === CONFIG.version &&

            member.simulation === true &&

            member.status === "active" &&

            isMembershipNumber(member.membershipNumber) &&

            typeof member.givenName === "string" &&

            member.givenName.trim().length > 0 &&

            Object.prototype.hasOwnProperty.call(

                TIER_NAMES,

                member.tier

            ) &&

            Number.isSafeInteger(member.availablePoints) &&

            member.availablePoints >= 0 &&

            member.credentials

        );

    }


    function findMember(identifier, members) {

        const accounts = getAccountsAPI();

        if (isMembershipNumber(identifier)) {

            return accounts.findMemberByNumber(

                identifier.toUpperCase(),

                members

            );

        }

        return accounts.findMemberByEmail(

            identifier,

            members

        );

    }


    /* =====================================================
       06. REMEMBER MEMBERSHIP NUMBER
       ===================================================== */

    function getRememberedNumber() {

        try {

            const number = localStorage.getItem(

                CONFIG.rememberedKey

            );

            return isMembershipNumber(number || "")

                ? number.toUpperCase()

                : "";

        } catch (error) {

            return "";

        }

    }


    function rememberMembershipNumber(number, remember) {

        try {

            if (

                remember &&

                isMembershipNumber(number)

            ) {

                localStorage.setItem(

                    CONFIG.rememberedKey,

                    number.toUpperCase()

                );

            } else {

                localStorage.removeItem(

                    CONFIG.rememberedKey

                );

            }

        } catch (error) {

            console.warn(

                "Membership number preference could not be saved.",

                error

            );

        }

    }


    /* =====================================================
       07. URL PARAMETERS

       Only approved internal destinations are permitted.
       External redirect URLs are not accepted.
       ===================================================== */

    function initialiseURLParameters() {

        const parameters = new URLSearchParams(

            window.location.search

        );

        const membership = parameters.get("membership");

        const requestedReturn =

            parameters.get("return") ||

            parameters.get("redirect") ||

            parameters.get("next") ||

            "";


        const allowedPages = [

            "dashboard.html",

            "rewards.html",

            "points-calculator.html",

            "membership-tiers.html",

            "horizon.html"

        ];


        if (requestedReturn) {

            try {

                const target = new URL(

                    requestedReturn,

                    window.location.href

                );

                const filename = target.pathname

                    .split("/")

                    .pop();

                const expected = new URL(

                    filename,

                    window.location.href

                );

                if (

                    target.origin === window.location.origin &&

                    target.pathname === expected.pathname &&

                    allowedPages.includes(filename)

                ) {

                    state.returnPage = filename;

                    if (filename === "rewards.html") {

                        const category =

                            target.searchParams.get("category");

                        if (

                            ["flights", "upgrades", "extras"]

                                .includes(category)

                        ) {

                            state.returnPage +=

                                "?category=" +

                                encodeURIComponent(category);

                        }

                    }

                }

            } catch (error) {

                state.returnPage = "dashboard.html";

            }

        }


        const remembered = getRememberedNumber();

        if (

            membership &&

            isMembershipNumber(membership)

        ) {

            elements.identifier.value =

                membership.toUpperCase();

        } else if (remembered) {

            elements.identifier.value = remembered;

        }

        elements.remember.checked = Boolean(

            remembered &&

            elements.identifier.value === remembered

        );

    }


    /* =====================================================
       08. ERROR DISPLAY
       ===================================================== */

    function clearError() {

        setHidden(elements.error, true);

        if (elements.errorMessage) {

            elements.errorMessage.textContent = "";

        }

        [

            elements.identifier,

            elements.password

        ].forEach(function (field) {

            if (!field) {

                return;

            }

            field.removeAttribute("aria-invalid");

            field.removeAttribute("aria-errormessage");

            field.classList.remove("is-invalid");

        });

    }


    function showError(message, fieldName) {

        clearError();

        elements.errorMessage.textContent = message;

        const field = elements[fieldName];

        if (field) {

            field.setAttribute(

                "aria-invalid",

                "true"

            );

            field.setAttribute(

                "aria-errormessage",

                "login-error-message"

            );

            field.classList.add("is-invalid");

        }

        setHidden(elements.error, false);

        focusPanel(elements.error);

    }


    /* =====================================================
       09. PROCESSING STATE
       ===================================================== */

    function setProcessing(processing) {

        state.processing = Boolean(processing);

        elements.form.setAttribute(

            "aria-busy",

            String(state.processing)

        );

        elements.form.querySelectorAll(

            "input, button"

        ).forEach(function (control) {

            control.disabled = state.processing;

        });

        elements.submit.setAttribute(

            "aria-busy",

            String(state.processing)

        );

        setText(

            "login-submit-label",

            state.processing

                ? "Signing in..."

                : "Sign in to My Horizon"

        );

        setHidden(

            elements.processing,

            !state.processing

        );

    }


    /* =====================================================
       10. PASSWORD VISIBILITY
       ===================================================== */

    function togglePasswordVisibility() {

        const visible =

            elements.password.type === "password";

        elements.password.type =

            visible ? "text" : "password";

        elements.passwordToggle.textContent =

            visible ? "Hide" : "Show";

        elements.passwordToggle.setAttribute(

            "aria-pressed",

            String(visible)

        );

    }


    function resetPasswordField() {

        elements.password.value = "";

        elements.password.type = "password";

        elements.passwordToggle.textContent = "Show";

        elements.passwordToggle.setAttribute(

            "aria-pressed",

            "false"

        );

        setHidden(elements.capsLock, true);

    }


    function detectCapsLock(event) {

        if (

            typeof event.getModifierState !== "function"

        ) {

            return;

        }

        const capsLockEnabled =

            event.getModifierState("CapsLock");

        setHidden(

            elements.capsLock,

            !capsLockEnabled

        );

    }


    /* =====================================================
       11. ACCOUNT AUTHENTICATION

       Uses the shared PBKDF2 verification function
       established in register.js.

       This is local demonstration authentication only.
       ===================================================== */

    async function authenticateMember(identifier, password) {

        const accounts = getAccountsAPI();

        const members = accounts.readMembers();

        const member = findMember(

            identifier,

            members

        );

        if (!isValidMember(member)) {

            return {

                success: false,

                message:

                    "The email, membership number or password is incorrect. Please check your details and try again."

            };

        }

        const verified = await accounts.verifyPassword(

            password,

            member.credentials

        );

        if (!verified) {

            return {

                success: false,

                message:

                    "The email, membership number or password is incorrect. Please check your details and try again."

            };

        }


        /*
           Read the latest member data after verification
           to avoid overwriting newer points or rewards.
        */

        const latestMembers = accounts.readMembers();

        const index = latestMembers.findIndex(

            function (record) {

                return record &&

                    record.membershipNumber ===

                    member.membershipNumber;

            }

        );

        if (index === -1) {

            return {

                success: false,

                message:

                    "This demonstration account is no longer available."

            };

        }

        const latestMember = latestMembers[index];

        if (!isValidMember(latestMember)) {

            return {

                success: false,

                message:

                    "This demonstration account is no longer available."

            };

        }


        /*
           Reject authentication if the credentials
           changed while verification was in progress.
        */

        if (

            JSON.stringify(latestMember.credentials) !==

            JSON.stringify(member.credentials)

        ) {

            return {

                success: false,

                message:

                    "Your account details have changed. Please try signing in again."

            };

        }


        const now = new Date().toISOString();

        const updatedMember = {

            ...latestMember,

            lastLoginAt: now,

            updatedAt: now,

            history: [

                ...(

                    Array.isArray(latestMember.history)

                        ? latestMember.history

                        : []

                ),

                {

                    id: accounts.createId("ACT-"),

                    action: "membership-sign-in",

                    timestamp: now,

                    description:

                        "Signed in to the Horizon demonstration account."

                }

            ]

        };

        latestMembers[index] = updatedMember;

        accounts.saveMembers(latestMembers);

        accounts.createSession(updatedMember);

        return {

            success: true,

            member: updatedMember

        };

    }


    /* =====================================================
       12. SUCCESSFUL LOGIN PANEL
       ===================================================== */

    function showSuccess(member) {

        state.signedInMember = {

            membershipNumber: member.membershipNumber,

            givenName: member.givenName,

            tier: member.tier,

            availablePoints: member.availablePoints

        };

        clearError();

        resetPasswordField();

        setText(

            "login-success-title",

            "Welcome back, " + member.givenName + "!"

        );

        setText(

            "login-success-message",

            "Your Horizon " +

            getTierName(member.tier) +

            " demonstration account has been successfully verified."

        );

        setText(

            "login-success-number",

            member.membershipNumber

        );

        setText(

            "login-success-tier",

            getTierName(member.tier)

        );

        setText(

            "login-success-points",

            formatPoints(member.availablePoints)

        );

        elements.continue.href = state.returnPage;

        if (

            state.returnPage.startsWith("rewards.html")

        ) {

            elements.continue.textContent =

                "Continue to Horizon Rewards";

        } else if (

            state.returnPage === "points-calculator.html"

        ) {

            elements.continue.textContent =

                "Continue to Points Calculator";

        } else if (

            state.returnPage === "membership-tiers.html"

        ) {

            elements.continue.textContent =

                "Explore Membership Tiers";

        } else if (

            state.returnPage === "horizon.html"

        ) {

            elements.continue.textContent =

                "Continue to Velora Horizon";

        }

        setHidden(elements.layout, true);

        setHidden(elements.existingMember, true);

        setHidden(elements.success, false);

        focusPanel(elements.success);

        window.dispatchEvent(

            new CustomEvent(

                "velora:horizon-session-changed",

                {

                    detail: {

                        signedIn: true,

                        membershipNumber:

                            member.membershipNumber

                    }

                }

            )

        );

    }


    /* =====================================================
       13. LOGIN FORM SUBMISSION
       ===================================================== */

    async function handleSubmit(event) {

        event.preventDefault();

        if (state.processing) {

            return;

        }

        clearError();

        const identifier = normaliseIdentifier(

            elements.identifier.value

        );

        let password = elements.password.value;

        const remember = elements.remember.checked;

        const validation = validateLoginInput(

            identifier,

            password

        );

        if (!validation.valid) {

            showError(

                validation.message,

                validation.field

            );

            return;

        }

        setProcessing(true);

        try {

            const result = await authenticateMember(

                identifier,

                password

            );

            if (!result.success) {

                setProcessing(false);

                resetPasswordField();

                showError(

                    result.message,

                    "password"

                );

                return;

            }

            rememberMembershipNumber(

                result.member.membershipNumber,

                remember

            );

            showSuccess(result.member);

        } catch (error) {

            console.error(

                "Velora Horizon sign-in error:",

                error

            );

            setProcessing(false);

            resetPasswordField();

            showError(

                "Your demonstration account could not be accessed. " +

                "Make sure browser storage is available and that " +

                "you are using localhost or HTTPS."

            );

        } finally {

            password = "";

            setProcessing(false);

        }

    }


    /* =====================================================
       14. CURRENT MEMBER SESSION
       ===================================================== */

    function getCurrentMember() {

        if (!window.VeloraHorizon) {

            return null;

        }

        const sessionMember =

            window.VeloraHorizon.getCurrentMember();

        if (!sessionMember) {

            return null;

        }

        const accounts = getAccountsAPI();

        const member = accounts.findMemberByNumber(

            sessionMember.membershipNumber

        );

        return isValidMember(member)

            ? member

            : null;

    }


    /* =====================================================
       15. EXISTING MEMBER PANEL
       ===================================================== */

    function renderExistingMember(member) {

        const accounts = getAccountsAPI();

        setText(

            "login-existing-greeting",

            "Welcome back, " + member.givenName + "."

        );

        setText(

            "login-existing-number",

            member.membershipNumber

        );

        setText(

            "login-existing-name",

            accounts.getFullName(member)

        );

        setText(

            "login-existing-tier",

            getTierName(member.tier).toUpperCase()

        );

        setText(

            "login-existing-tier-name",

            getTierName(member.tier)

        );

        setText(

            "login-existing-points",

            formatPoints(member.availablePoints)

        );

        elements.existingMembership.dataset.tier =

            member.tier;

        const dashboardLink =

            elements.existingMember.querySelector(

                ".login-existing-actions a"

            );

        if (dashboardLink) {

            dashboardLink.href = state.returnPage;

            dashboardLink.textContent =

                state.returnPage.startsWith("rewards.html")

                    ? "Continue to Horizon Rewards"

                    : state.returnPage === "dashboard.html"

                        ? "Access My Horizon"

                        : "Continue to Velora Horizon";

        }

        resetPasswordField();

        clearError();

        setHidden(elements.layout, true);

        setHidden(elements.success, true);

        setHidden(elements.existingMember, false);

    }


    function refreshSession() {

        if (state.processing) {

            return;

        }

        let member = null;

        try {

            member = getCurrentMember();

        } catch (error) {

            console.warn(

                "Unable to restore the Horizon session.",

                error

            );

        }

        if (!member) {

            state.signedInMember = null;

            setHidden(elements.existingMember, true);

            setHidden(elements.success, true);

            setHidden(elements.layout, false);

            return;

        }

        if (

            state.signedInMember &&

            state.signedInMember.membershipNumber ===

            member.membershipNumber

        ) {

            setText(

                "login-success-tier",

                getTierName(member.tier)

            );

            setText(

                "login-success-points",

                formatPoints(member.availablePoints)

            );

            return;

        }

        renderExistingMember(member);

    }


    /* =====================================================
       16. SWITCH ACCOUNT
       ===================================================== */

    function switchAccount() {

        if (state.processing) {

            return;

        }

        try {

            const accounts = getAccountsAPI();

            accounts.signOut();

            state.signedInMember = null;

            elements.form.reset();

            resetPasswordField();

            clearError();

            rememberMembershipNumber("", false);

            elements.identifier.value = "";

            elements.remember.checked = false;

            setHidden(elements.existingMember, true);

            setHidden(elements.success, true);

            setHidden(elements.layout, false);

            elements.identifier.focus({

                preventScroll: true

            });

            scrollToElement(elements.layout);

        } catch (error) {

            console.error(

                "Unable to end the Horizon session.",

                error

            );

            window.alert(

                "The current session could not be ended. Please try again."

            );

        }

    }


    /* =====================================================
       17. ACCOUNT RECOVERY DIALOG
       ===================================================== */

    function openRecoveryDialog() {

        if (

            !elements.recoveryDialog ||

            elements.recoveryDialog.open

        ) {

            return;

        }

        if (

            typeof elements.recoveryDialog.showModal ===

            "function"

        ) {

            elements.recoveryDialog.showModal();

        }

    }


    function closeRecoveryDialog() {

        if (

            elements.recoveryDialog &&

            elements.recoveryDialog.open

        ) {

            elements.recoveryDialog.close();

        }

    }


    function initialiseRecoveryDialog() {

        elements.forgotPassword.addEventListener(

            "click",

            openRecoveryDialog

        );

        elements.recoveryClose.addEventListener(

            "click",

            closeRecoveryDialog

        );

        elements.recoveryReturn.addEventListener(

            "click",

            closeRecoveryDialog

        );

        elements.recoveryDialog.addEventListener(

            "click",

            function (event) {

                if (

                    event.target !== elements.recoveryDialog

                ) {

                    return;

                }

                const bounds =

                    elements.recoveryDialog

                        .getBoundingClientRect();

                const outside =

                    event.clientX < bounds.left ||

                    event.clientX > bounds.right ||

                    event.clientY < bounds.top ||

                    event.clientY > bounds.bottom;

                if (outside) {

                    closeRecoveryDialog();

                }

            }

        );

        elements.recoveryDialog.addEventListener(

            "close",

            function () {

                elements.forgotPassword.focus();

            }

        );

    }


    /* =====================================================
       18. FREQUENTLY ASKED QUESTIONS
       ===================================================== */

    function initialiseFAQ() {

        const questions = Array.from(

            document.querySelectorAll(

                "#login-faq .experience-faq"

            )

        );

        questions.forEach(function (question) {

            question.addEventListener(

                "toggle",

                function () {

                    if (!question.open) {

                        return;

                    }

                    questions.forEach(

                        function (other) {

                            if (

                                other !== question &&

                                other.open

                            ) {

                                other.open = false;

                            }

                        }

                    );

                }

            );

        });

    }


    /* =====================================================
       19. EVENT LISTENERS
       ===================================================== */

    function bindEvents() {

        elements.form.addEventListener(

            "submit",

            handleSubmit

        );

        elements.passwordToggle.addEventListener(

            "click",

            togglePasswordVisibility

        );

        elements.password.addEventListener(

            "keydown",

            detectCapsLock

        );

        elements.password.addEventListener(

            "keyup",

            detectCapsLock

        );

        elements.password.addEventListener(

            "blur",

            function () {

                setHidden(elements.capsLock, true);

            }

        );

        elements.identifier.addEventListener(

            "input",

            clearError

        );

        elements.password.addEventListener(

            "input",

            clearError

        );

        elements.remember.addEventListener(

            "change",

            function () {

                if (!elements.remember.checked) {

                    rememberMembershipNumber("", false);

                }

            }

        );

        elements.switchAccount.addEventListener(

            "click",

            switchAccount

        );

        window.addEventListener(

            "pageshow",

            refreshSession

        );

        window.addEventListener(

            "storage",

            function (event) {

                if (

                    event.key === null ||

                    event.key === CONFIG.membersKey ||

                    event.key === CONFIG.sessionKey

                ) {

                    refreshSession();

                }

            }

        );

        window.addEventListener(

            "velora:horizon-session-changed",

            refreshSession

        );

    }


    /* =====================================================
       20. PAGE INITIALISATION
       ===================================================== */

    function initialisePage() {

        if (

            document.body.dataset.horizon !== "login"

        ) {

            return;

        }

        cacheElements();

        const requiredElements = [

            "layout",

            "form",

            "identifier",

            "password",

            "passwordToggle",

            "remember",

            "error",

            "errorMessage",

            "submit",

            "forgotPassword",

            "recoveryDialog",

            "recoveryClose",

            "recoveryReturn",

            "existingMember",

            "existingMembership",

            "switchAccount",

            "success",

            "continue"

        ];

        const missing = requiredElements.filter(

            function (key) {

                return !elements[key];

            }

        );

        if (missing.length) {

            console.error(

                "Missing login elements:",

                missing

            );

            if (elements.submit) {

                elements.submit.disabled = true;

            }

            return;

        }

        try {

            getAccountsAPI();

        } catch (error) {

            showError(error.message);

            elements.submit.disabled = true;

            return;

        }

        initialiseURLParameters();

        initialiseRecoveryDialog();

        initialiseFAQ();

        bindEvents();

        refreshSession();

    }


    if (document.readyState === "loading") {

        document.addEventListener(

            "DOMContentLoaded",

            initialisePage,

            {

                once: true

            }

        );

    } else {

        initialisePage();

    }


})();


/* =========================================================
   END OF HORIZON MEMBERSHIP LOGIN
   ========================================================= */
