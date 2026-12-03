
/* =========================================================
   VELORA AIRWAYS
   HORIZON MEMBERSHIP REGISTRATION
   ========================================================= */

(function () {

    "use strict";


    /* =====================================================
       01. CONFIGURATION
       ===================================================== */

    const CONFIG = Object.freeze({

        membersKey: "veloraHorizonMembers",

        sessionKey: "veloraHorizonSession",

        version: 1,

        membershipPrefix: "VH",

        minimumAge: 18,

        minimumPasswordLength: 8,

        maximumPasswordLength: 128,

        passwordIterations: 600000,

        passwordAlgorithm: "PBKDF2",

        passwordHash: "SHA-256",

        saltLength: 16,

        derivedKeyLength: 256,

        startingTier: "blue",

        startingPoints: 0,

        startingTierPoints: 0

    });


    const TITLES = [

        "Mr",
        "Mrs",
        "Ms",
        "Miss",
        "Dr",
        "Mx",
        "Other"

    ];


    const COUNTRIES = [

        "MY", "SG", "BN", "ID", "TH",
        "PH", "VN", "JP", "KR", "CN",
        "IN", "AU", "NZ", "AE", "GB",
        "FR", "DE", "NL", "US", "OTHER"

    ];


    const state = {

        processing: false,

        registeredMember: null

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


    function normaliseEmail(email) {

        return String(email || "")
            .trim()
            .toLowerCase();

    }


    function normaliseName(name) {

        return String(name || "")
            .normalize("NFC")
            .trim()
            .replace(/\s+/g, " ");

    }


    function getFullName(member) {

        return [

            member.givenName,

            member.surname

        ].filter(Boolean).join(" ");

    }


    function getLocalDateString(date) {

        const year = date.getFullYear();

        const month = String(
            date.getMonth() + 1
        ).padStart(2, "0");

        const day = String(
            date.getDate()
        ).padStart(2, "0");

        return year + "-" + month + "-" + day;

    }


    function createId(prefix) {

        const bytes = new Uint8Array(12);

        window.crypto.getRandomValues(bytes);

        return prefix + Array.from(bytes)

            .map(function (byte) {

                return byte.toString(16).padStart(2, "0");

            })

            .join("")

            .toUpperCase();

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


    /* =====================================================
       03. BROWSER STORAGE
       ===================================================== */

    function readMembers() {

        const stored = localStorage.getItem(

            CONFIG.membersKey

        );

        if (stored === null) {

            return [];

        }

        let members;

        try {

            members = JSON.parse(stored);

        } catch (error) {

            throw new Error(

                "The saved membership data could not be read."

            );

        }

        if (!Array.isArray(members)) {

            throw new Error(

                "The saved membership data is invalid."

            );

        }

        return members;

    }


    function saveMembers(members) {

        if (!Array.isArray(members)) {

            throw new Error("Invalid membership data.");

        }

        localStorage.setItem(

            CONFIG.membersKey,

            JSON.stringify(members)

        );

    }


    function findMemberByEmail(email, members) {

        const normalised = normaliseEmail(email);

        const records = members || readMembers();

        return records.find(function (member) {

            return member &&

                normaliseEmail(member.email) === normalised;

        }) || null;

    }


    function findMemberByNumber(number, members) {

        const membershipNumber = String(number || "")

            .trim()

            .toUpperCase();

        const records = members || readMembers();

        return records.find(function (member) {

            return member &&

                member.membershipNumber === membershipNumber;

        }) || null;

    }


    function createSession(member) {

        const session = {

            version: CONFIG.version,

            simulation: true,

            membershipNumber: member.membershipNumber,

            signedInAt: new Date().toISOString()

        };

        sessionStorage.setItem(

            CONFIG.sessionKey,

            JSON.stringify(session)

        );

        return session;

    }


    /* =====================================================
       04. MEMBERSHIP NUMBER GENERATION
       ===================================================== */

    function generateMembershipNumber(members) {

        const records = members || readMembers();

        const existingNumbers = new Set(

            records.filter(Boolean).map(function (member) {

                return member.membershipNumber;

            })

        );

        for (let attempt = 0; attempt < 1000; attempt++) {

            const random = new Uint32Array(1);

            window.crypto.getRandomValues(random);

            const digits = String(

                10000000 + random[0] % 90000000

            );

            const membershipNumber =

                CONFIG.membershipPrefix + digits;

            if (!existingNumbers.has(membershipNumber)) {

                return membershipNumber;

            }

        }

        throw new Error(

            "A unique membership number could not be generated."

        );

    }


    /* =====================================================
       05. PASSWORD DERIVATION
       ===================================================== */

    function bytesToHex(bytes) {

        return Array.from(bytes)

            .map(function (byte) {

                return byte.toString(16).padStart(2, "0");

            })

            .join("");

    }


    function hexToBytes(hex) {

        if (

            typeof hex !== "string" ||

            hex.length % 2 !== 0 ||

            !/^[0-9a-f]+$/i.test(hex)

        ) {

            throw new Error("Invalid credential encoding.");

        }

        const bytes = new Uint8Array(hex.length / 2);

        for (let index = 0; index < bytes.length; index++) {

            bytes[index] = parseInt(

                hex.slice(index * 2, index * 2 + 2),

                16

            );

        }

        return bytes;

    }


    function ensureCryptoAvailable() {

        if (

            !window.isSecureContext ||

            !window.crypto ||

            !window.crypto.subtle

        ) {

            throw new Error(

                "Account creation requires HTTPS or a local web server. " +

                "Open Velora Airways through localhost or GitHub Pages."

            );

        }

    }


    async function derivePassword(password, salt, iterations) {

        ensureCryptoAvailable();

        const encoder = new TextEncoder();

        const key = await window.crypto.subtle.importKey(

            "raw",

            encoder.encode(password),

            "PBKDF2",

            false,

            ["deriveBits"]

        );

        const derivedBits = await window.crypto.subtle.deriveBits(

            {

                name: "PBKDF2",

                salt: salt,

                iterations: iterations,

                hash: "SHA-256"

            },

            key,

            CONFIG.derivedKeyLength

        );

        return bytesToHex(

            new Uint8Array(derivedBits)

        );

    }


    async function createCredentials(password) {

        ensureCryptoAvailable();

        const salt = new Uint8Array(

            CONFIG.saltLength

        );

        window.crypto.getRandomValues(salt);

        const hash = await derivePassword(

            password,

            salt,

            CONFIG.passwordIterations

        );

        return {

            algorithm: CONFIG.passwordAlgorithm,

            hashAlgorithm: CONFIG.passwordHash,

            iterations: CONFIG.passwordIterations,

            salt: bytesToHex(salt),

            hash: hash,

            encoding: "hex",

            keyLength: CONFIG.derivedKeyLength

        };

    }


    async function verifyPassword(password, credentials) {

        if (

            typeof password !== "string" ||

            password.length === 0 ||

            password.length > CONFIG.maximumPasswordLength ||

            !credentials ||

            credentials.algorithm !== "PBKDF2" ||

            credentials.hashAlgorithm !== "SHA-256" ||

            credentials.encoding !== "hex" ||

            credentials.keyLength !== 256 ||

            !Number.isInteger(credentials.iterations) ||

            credentials.iterations < 100000 ||

            credentials.iterations > 1000000 ||

            !/^[0-9a-f]{32}$/i.test(credentials.salt || "") ||

            !/^[0-9a-f]{64}$/i.test(credentials.hash || "")

        ) {

            return false;

        }

        const calculatedHash = await derivePassword(

            password,

            hexToBytes(credentials.salt),

            credentials.iterations

        );

        const expectedHash = credentials.hash.toLowerCase();

        let difference = 0;

        for (let index = 0; index < calculatedHash.length; index++) {

            difference |=

                calculatedHash.charCodeAt(index) ^

                expectedHash.charCodeAt(index);

        }

        return difference === 0;

    }


    /* =====================================================
       06. PASSWORD REQUIREMENTS
       ===================================================== */

    function evaluatePassword(password) {

        const value = String(password || "");

        const rules = {

            length:

                value.length >= CONFIG.minimumPasswordLength &&

                value.length <= CONFIG.maximumPasswordLength,

            case:

                /[A-Z]/.test(value) &&

                /[a-z]/.test(value),

            number:

                /[0-9]/.test(value),

            special:

                /[^A-Za-z0-9\s]/.test(value)

        };

        const score = Object.values(rules)

            .filter(Boolean).length;

        return {

            rules: rules,

            score: score,

            valid: score === 4

        };

    }


    function renderPasswordStrength() {

        if (!elements.password) {

            return;

        }

        const password = elements.password.value;

        const evaluation = evaluatePassword(password);

        const score = password ? evaluation.score : 0;

        const labels = [

            "Not entered",

            "Weak",

            "Fair",

            "Good",

            "Requirements met"

        ];

        const classes = [

            "",

            "is-weak",

            "is-fair",

            "is-good",

            "is-strong"

        ];

        if (elements.strengthLabel) {

            elements.strengthLabel.textContent =

                password && score === 0

                    ? "Weak"

                    : labels[score];

            elements.strengthLabel.classList.remove(

                "is-weak",

                "is-fair",

                "is-good",

                "is-strong"

            );

            const className = password && score === 0

                ? "is-weak"

                : classes[score];

            if (className) {

                elements.strengthLabel.classList.add(

                    className

                );

            }

        }

        if (elements.strengthTrack) {

            elements.strengthTrack.dataset.strength = score;

            elements.strengthTrack.setAttribute(

                "aria-valuenow",

                String(score)

            );

            elements.strengthTrack.setAttribute(

                "aria-valuetext",

                score + " of 4 requirements satisfied"

            );

        }

        document.querySelectorAll(

            "[data-password-rule]"

        ).forEach(function (item) {

            const rule = item.dataset.passwordRule;

            item.classList.toggle(

                "is-met",

                Boolean(evaluation.rules[rule])

            );

        });

    }


    /* =====================================================
       07. PASSWORD VISIBILITY
       ===================================================== */

    function initialisePasswordToggles() {

        document.querySelectorAll(

            "[data-password-target]"

        ).forEach(function (button) {

            button.addEventListener("click", function () {

                const input = getElement(

                    button.dataset.passwordTarget

                );

                if (!input) {

                    return;

                }

                const visible = input.type === "password";

                input.type = visible ? "text" : "password";

                button.textContent = visible ? "Hide" : "Show";

                button.setAttribute(

                    "aria-pressed",

                    String(visible)

                );

            });

        });

    }


    /* =====================================================
       08. DATE OF BIRTH VALIDATION
       ===================================================== */

    function parseDateOfBirth(value) {

        if (!/^\d{4}-\d{2}-\d{2}$/.test(value || "")) {

            return null;

        }

        const parts = value.split("-").map(Number);

        const year = parts[0];

        const month = parts[1];

        const day = parts[2];

        if (year < 1900) {

            return null;

        }

        const date = new Date(

            year,

            month - 1,

            day

        );

        if (

            date.getFullYear() !== year ||

            date.getMonth() !== month - 1 ||

            date.getDate() !== day

        ) {

            return null;

        }

        return date;

    }


    function calculateAge(value) {

        const birthDate = parseDateOfBirth(value);

        if (!birthDate) {

            return null;

        }

        const today = new Date();

        let age = today.getFullYear() -

            birthDate.getFullYear();

        const monthDifference =

            today.getMonth() - birthDate.getMonth();

        if (

            monthDifference < 0 ||

            (

                monthDifference === 0 &&

                today.getDate() < birthDate.getDate()

            )

        ) {

            age--;

        }

        return age;

    }


    function initialiseDateLimits() {

        if (!elements.dateOfBirth) {

            return;

        }

        const today = new Date();

        const maximumDate = new Date(

            today.getFullYear() - CONFIG.minimumAge,

            today.getMonth(),

            1

        );

        const lastDayOfMonth = new Date(

            maximumDate.getFullYear(),

            maximumDate.getMonth() + 1,

            0

        ).getDate();

        maximumDate.setDate(

            Math.min(today.getDate(), lastDayOfMonth)

        );

        elements.dateOfBirth.min = "1900-01-01";

        elements.dateOfBirth.max =

            getLocalDateString(maximumDate);

    }


    /* =====================================================
       09. FORM ELEMENTS
       ===================================================== */

    function cacheElements() {

        elements.form = getElement("register-form");

        elements.formCard = getElement("register-form-card");

        elements.layout = document.querySelector(

            ".register-layout"

        );

        elements.title = getElement("register-title");

        elements.givenName = getElement(

            "register-given-name"

        );

        elements.surname = getElement("register-surname");

        elements.dateOfBirth = getElement("register-dob");

        elements.country = getElement("register-country");

        elements.email = getElement("register-email");

        elements.confirmEmail = getElement(

            "register-confirm-email"

        );

        elements.password = getElement("register-password");

        elements.confirmPassword = getElement(

            "register-confirm-password"

        );

        elements.newsletter = getElement(

            "register-newsletter"

        );

        elements.rewardUpdates = getElement(

            "register-reward-updates"

        );

        elements.terms = getElement("register-terms");

        elements.simulation = getElement(

            "register-simulation"

        );

        elements.strengthLabel = getElement(

            "register-strength-label"

        );

        elements.strengthTrack = getElement(

            "register-strength-track"

        );

        elements.error = getElement("register-error");

        elements.errorList = getElement(

            "register-error-list"

        );

        elements.submit = getElement("register-submit");

        elements.processing = getElement(

            "register-processing"

        );

        elements.success = getElement("register-success");

        elements.copyNumber = getElement(

            "register-copy-number"

        );

        elements.copyStatus = getElement(

            "register-copy-status"

        );

        elements.existingMember = getElement(

            "register-existing-member"

        );

    }


    /* =====================================================
       10. READ REGISTRATION FORM
       ===================================================== */

    function readForm() {

        return {

            title: elements.title.value,

            givenName: normaliseName(

                elements.givenName.value

            ),

            surname: normaliseName(

                elements.surname.value

            ),

            dateOfBirth: elements.dateOfBirth.value,

            country: elements.country.value,

            email: normaliseEmail(elements.email.value),

            confirmEmail: normaliseEmail(

                elements.confirmEmail.value

            ),

            password: elements.password.value,

            confirmPassword: elements.confirmPassword.value,

            newsletter: elements.newsletter.checked,

            rewardUpdates: elements.rewardUpdates.checked,

            terms: elements.terms.checked,

            simulation: elements.simulation.checked

        };

    }


    /* =====================================================
       11. FORM VALIDATION
       ===================================================== */

    function isValidName(value) {

        return (

            typeof value === "string" &&

            value.length >= 1 &&

            value.length <= 80 &&

            /\p{L}/u.test(value) &&

            /^[\p{L}\p{M}\s.'’\-]+$/u.test(value)

        );

    }


    function isValidEmail(value) {

        return (

            typeof value === "string" &&

            value.length <= 254 &&

            /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)

        );

    }


    function validateRegistration(input, members) {

        const errors = [];

        function addError(field, message) {

            errors.push({

                field: field,

                message: message

            });

        }

        if (!TITLES.includes(input.title)) {

            addError(

                "title",

                "Please select your title."

            );

        }

        if (!isValidName(input.givenName)) {

            addError(

                "givenName",

                "Enter a valid given name using letters and permitted name punctuation."

            );

        }

        if (

            input.surname &&

            !isValidName(input.surname)

        ) {

            addError(

                "surname",

                "Enter a valid surname."

            );

        }

        const age = calculateAge(input.dateOfBirth);

        if (age === null || age < 0) {

            addError(

                "dateOfBirth",

                "Enter a valid date of birth."

            );

        } else if (age < CONFIG.minimumAge) {

            addError(

                "dateOfBirth",

                "You must be at least 18 years old to register."

            );

        }

        if (!COUNTRIES.includes(input.country)) {

            addError(

                "country",

                "Please select your country of residence."

            );

        }

        if (!isValidEmail(input.email)) {

            addError(

                "email",

                "Enter a valid fictional email address."

            );

        } else if (

            findMemberByEmail(input.email, members)

        ) {

            addError(

                "email",

                "An account with this email address already exists. Please sign in."

            );

        }

        if (

            !input.confirmEmail ||

            input.email !== input.confirmEmail

        ) {

            addError(

                "confirmEmail",

                "Your email addresses must match."

            );

        }

        const password = evaluatePassword(

            input.password

        );

        if (!password.valid) {

            addError(

                "password",

                "Your demonstration password must satisfy all four password requirements."

            );

        }

        if (

            !input.confirmPassword ||

            input.password !== input.confirmPassword

        ) {

            addError(

                "confirmPassword",

                "Your passwords must match."

            );

        }

        if (!input.terms) {

            addError(

                "terms",

                "You must accept the Terms of Use and acknowledge the Privacy Policy."

            );

        }

        if (!input.simulation) {

            addError(

                "simulation",

                "You must acknowledge that Velora Horizon is an educational simulation."

            );

        }

        return {

            valid: errors.length === 0,

            errors: errors

        };

    }


    /* =====================================================
       12. VALIDATION DISPLAY
       ===================================================== */

    function clearErrors() {

        if (elements.form) {

            elements.form.querySelectorAll(

                '[aria-invalid="true"]'

            ).forEach(function (field) {

                field.removeAttribute("aria-invalid");

                field.removeAttribute("aria-errormessage");

                field.classList.remove("is-invalid");

            });

        }

        if (elements.errorList) {

            elements.errorList.replaceChildren();

        }

        setHidden(elements.error, true);

    }


    function showErrors(errors) {

        clearErrors();

        if (!elements.errorList) {

            return;

        }

        errors.forEach(function (error) {

            const field = elements[error.field];

            const item = document.createElement("li");

            if (field) {

                field.setAttribute(

                    "aria-invalid",

                    "true"

                );

                field.setAttribute(

                    "aria-errormessage",

                    "register-error-list"

                );

                field.classList.add("is-invalid");

                const link = document.createElement("a");

                link.href = "#" + field.id;

                link.textContent = error.message;

                link.addEventListener("click", function (event) {

                    event.preventDefault();

                    field.focus();

                    scrollToElement(field);

                });

                item.appendChild(link);

            } else {

                item.textContent = error.message;

            }

            elements.errorList.appendChild(item);

        });

        setHidden(elements.error, false);

        if (elements.error) {

            elements.error.focus({

                preventScroll: true

            });

            scrollToElement(elements.error);

        }

    }


    /* =====================================================
       13. PROCESSING STATE
       ===================================================== */

    function setProcessing(processing) {

        state.processing = Boolean(processing);

        if (elements.form) {

            elements.form.setAttribute(

                "aria-busy",

                String(state.processing)

            );

            elements.form.querySelectorAll(

                "input, select, button"

            ).forEach(function (control) {

                control.disabled = state.processing;

            });

        }

        if (elements.submit) {

            elements.submit.setAttribute(

                "aria-busy",

                String(state.processing)

            );

        }

        setText(

            "register-submit-label",

            state.processing

                ? "Creating your account..."

                : "Create my Horizon account"

        );

        setHidden(

            elements.processing,

            !state.processing

        );

    }


    /* =====================================================
       14. MEMBERSHIP ACCOUNT STRUCTURE
       ===================================================== */

    function buildMember(input, credentials, members) {

        const now = new Date().toISOString();

        return {

            version: CONFIG.version,

            simulation: true,

            validForRealWorldUse: false,

            status: "active",

            membershipNumber: generateMembershipNumber(

                members

            ),

            title: input.title,

            givenName: input.givenName,

            surname: input.surname,

            dateOfBirth: input.dateOfBirth,

            country: input.country,

            email: input.email,

            emailVerified: false,

            credentials: credentials,

            tier: CONFIG.startingTier,

            availablePoints: CONFIG.startingPoints,

            tierPoints: CONFIG.startingTierPoints,

            lifetimePoints: 0,

            totalPointsEarned: 0,

            totalPointsRedeemed: 0,

            preferences: {

                newsletter: input.newsletter,

                rewardUpdates: input.rewardUpdates

            },

            acknowledgements: {

                termsAccepted: true,

                privacyAcknowledged: true,

                simulationConfirmed: true,

                acceptedAt: now

            },

            transactions: [],

            redemptions: [],

            claimedFlights: [],

            tierHistory: [

                {

                    tier: "blue",

                    tierPoints: 0,

                    achievedAt: now,

                    reason: "membership-registration"

                }

            ],

            history: [

                {

                    id: createId("ACT-"),

                    action: "membership-created",

                    timestamp: now,

                    description:

                        "Horizon Blue demonstration membership created."

                }

            ],

            createdAt: now,

            joinedAt: now,

            updatedAt: now,

            lastLoginAt: now

        };

    }


    /* =====================================================
       15. ACCOUNT CREATION
       ===================================================== */

    async function registerMember(input) {

        ensureCryptoAvailable();

        let members = readMembers();

        const validation = validateRegistration(

            input,

            members

        );

        if (!validation.valid) {

            return {

                success: false,

                errors: validation.errors

            };

        }

        const credentials = await createCredentials(

            input.password

        );

        /*
           Read the latest records again after password
           derivation to reduce stale-data conflicts.
        */

        members = readMembers();

        if (findMemberByEmail(input.email, members)) {

            return {

                success: false,

                errors: [

                    {

                        field: "email",

                        message:

                            "An account with this email address already exists."

                    }

                ]

            };

        }

        const member = buildMember(

            input,

            credentials,

            members

        );

        /*
           Save the account before creating the session.
           If session creation fails, the account remains
           available for manual sign-in.
        */

        members.push(member);

        saveMembers(members);

        let signedIn = false;

        try {

            createSession(member);

            signedIn = true;

        } catch (error) {

            console.warn(

                "Membership created, but automatic sign-in failed.",

                error

            );

        }

        return {

            success: true,

            signedIn: signedIn,

            member: member

        };

    }


    /* =====================================================
       16. REGISTRATION SUCCESS
       ===================================================== */

    function showSuccess(member, signedIn) {

        state.registeredMember = {

            membershipNumber: member.membershipNumber,

            givenName: member.givenName,

            surname: member.surname

        };

        setText(

            "register-success-title",

            "Welcome to Velora Horizon!"

        );

        setText(

            "register-success-message",

            "Welcome, " + member.givenName + "! " +

            "Your complimentary Horizon Blue membership " +

            "has been successfully created." +

            (

                signedIn

                    ? " You are now signed in."

                    : " Please sign in to access your account."

            )

        );

        setText(

            "register-success-number",

            member.membershipNumber

        );

        setText(

            "register-success-name",

            getFullName(member)

        );

        if (elements.form) {

            elements.form.reset();

        }

        if (elements.password) {

            elements.password.value = "";

            elements.password.type = "password";

        }

        if (elements.confirmPassword) {

            elements.confirmPassword.value = "";

            elements.confirmPassword.type = "password";

        }

        document.querySelectorAll(

            "[data-password-target]"

        ).forEach(function (button) {

            button.textContent = "Show";

            button.setAttribute("aria-pressed", "false");

        });

        renderPasswordStrength();

        clearErrors();

        setHidden(elements.layout, true);

        setHidden(elements.existingMember, true);

        const heading = document.querySelector(

            "#registration > .container > .section-heading"

        );

        setHidden(heading, true);

        setHidden(elements.success, false);

        if (!signedIn && elements.success) {

            const dashboardLink = elements.success.querySelector(

                'a[href="dashboard.html"]'

            );

            if (dashboardLink) {

                dashboardLink.href =

                    "login.html?membership=" +

                    encodeURIComponent(member.membershipNumber);

                dashboardLink.textContent =

                    "Sign in to My Horizon";

            }

        }

        if (elements.success) {

            elements.success.focus({

                preventScroll: true

            });

            scrollToElement(elements.success);

        }

        window.dispatchEvent(

            new CustomEvent("velora:horizon-session-changed", {

                detail: {

                    signedIn: signedIn,

                    membershipNumber: member.membershipNumber

                }

            })

        );

    }


    /* =====================================================
       17. FORM SUBMISSION CONTROLLER
       ===================================================== */

    async function handleSubmit(event) {

        event.preventDefault();

        if (state.processing || state.registeredMember) {

            return;

        }

        clearErrors();

        const input = readForm();

        try {

            const existingSession = window.VeloraHorizon

                ? window.VeloraHorizon.getCurrentMember()

                : null;

            if (existingSession) {

                refreshExistingMember();

                return;

            }

            const validation = validateRegistration(

                input,

                readMembers()

            );

            if (!validation.valid) {

                showErrors(validation.errors);

                return;

            }

            setProcessing(true);

            const result = await registerMember(input);

            if (!result.success) {

                setProcessing(false);

                showErrors(result.errors);

                return;

            }

            showSuccess(

                result.member,

                result.signedIn

            );

        } catch (error) {

            console.error(

                "Velora Horizon registration error:",

                error

            );

            setProcessing(false);

            showErrors([

                {

                    field: null,

                    message:

                        error instanceof Error

                            ? error.message

                            : "Your account could not be created. Please try again."

                }

            ]);

        } finally {

            input.password = "";

            input.confirmPassword = "";

            setProcessing(false);

        }

    }


    /* =====================================================
       18. EXISTING MEMBER DETECTION
       ===================================================== */

    function refreshExistingMember() {

        if (state.registeredMember || state.processing) {

            return;

        }

        let member = null;

        try {

            if (window.VeloraHorizon) {

                member = window.VeloraHorizon.getCurrentMember();

            }

        } catch (error) {

            member = null;

        }

        if (!member) {

            setHidden(elements.existingMember, true);

            setHidden(elements.layout, false);

            return;

        }

        setText(

            "register-existing-greeting",

            "Welcome back, " + member.givenName + "."

        );

        if (elements.form) {

            elements.form.reset();

            renderPasswordStrength();

        }

        setHidden(elements.existingMember, false);

        setHidden(elements.layout, true);

        setHidden(elements.success, true);

    }


    /* =====================================================
       19. COPY MEMBERSHIP NUMBER
       ===================================================== */

    function fallbackCopy(text) {

        const textarea = document.createElement("textarea");

        const previousFocus = document.activeElement;

        textarea.value = text;

        textarea.setAttribute("readonly", "");

        textarea.style.position = "fixed";

        textarea.style.left = "-9999px";

        document.body.appendChild(textarea);

        textarea.select();

        let copied = false;

        try {

            copied = document.execCommand("copy");

        } catch (error) {

            copied = false;

        } finally {

            textarea.remove();

            if (

                previousFocus &&

                typeof previousFocus.focus === "function"

            ) {

                previousFocus.focus();

            }

        }

        return copied;

    }


    async function copyMembershipNumber() {

        if (!state.registeredMember) {

            return;

        }

        const number =

            state.registeredMember.membershipNumber;

        let copied = false;

        try {

            if (

                navigator.clipboard &&

                window.isSecureContext

            ) {

                await navigator.clipboard.writeText(number);

                copied = true;

            } else {

                copied = fallbackCopy(number);

            }

        } catch (error) {

            copied = fallbackCopy(number);

        }

        if (elements.copyStatus) {

            elements.copyStatus.textContent = copied

                ? "Membership number copied."

                : "Unable to copy automatically. Please select and copy your membership number.";

            elements.copyStatus.classList.toggle(

                "is-error",

                !copied

            );

        }

    }


    /* =====================================================
       20. FREQUENTLY ASKED QUESTIONS
       ===================================================== */

    function initialiseFAQ() {

        const questions = Array.from(

            document.querySelectorAll(

                "#register-faq .experience-faq"

            )

        );

        questions.forEach(function (question) {

            question.addEventListener("toggle", function () {

                if (!question.open) {

                    return;

                }

                questions.forEach(function (other) {

                    if (other !== question && other.open) {

                        other.open = false;

                    }

                });

            });

        });

    }


    /* =====================================================
       21. EVENT LISTENERS
       ===================================================== */

    function bindEvents() {

        elements.form.addEventListener(

            "submit",

            handleSubmit

        );

        elements.password.addEventListener(

            "input",

            renderPasswordStrength

        );

        elements.form.addEventListener(

            "input",

            function (event) {

                const field = event.target;

                if (

                    field &&

                    field.hasAttribute("aria-invalid")

                ) {

                    field.removeAttribute("aria-invalid");

                    field.removeAttribute("aria-errormessage");

                    field.classList.remove("is-invalid");

                }

            }

        );

        elements.form.addEventListener(

            "reset",

            function () {

                window.setTimeout(function () {

                    renderPasswordStrength();

                    clearErrors();

                }, 0);

            }

        );

        if (elements.copyNumber) {

            elements.copyNumber.addEventListener(

                "click",

                copyMembershipNumber

            );

        }

        window.addEventListener(

            "pageshow",

            refreshExistingMember

        );

        window.addEventListener(

            "storage",

            function (event) {

                if (

                    event.key === null ||

                    event.key === CONFIG.membersKey ||

                    event.key === CONFIG.sessionKey

                ) {

                    refreshExistingMember();

                }

            }

        );

    }


    /* =====================================================
       22. SHARED ACCOUNT API

       This API will also be used by the login page.
       It is a demonstration account system, not a
       production authentication or authorisation service.
       ===================================================== */

    window.VeloraHorizonAccounts = Object.freeze({

        getStorageKeys: function () {

            return {

                members: CONFIG.membersKey,

                session: CONFIG.sessionKey

            };

        },

        readMembers: readMembers,

        saveMembers: saveMembers,

        findMemberByEmail: findMemberByEmail,

        findMemberByNumber: findMemberByNumber,

        normaliseEmail: normaliseEmail,

        getFullName: getFullName,

        createCredentials: createCredentials,

        verifyPassword: verifyPassword,

        evaluatePassword: evaluatePassword,

        createSession: createSession,

        calculateAge: calculateAge,

        createId: createId,

        signOut: function () {

            sessionStorage.removeItem(

                CONFIG.sessionKey

            );

            window.dispatchEvent(

                new CustomEvent(

                    "velora:horizon-session-changed",

                    {

                        detail: {

                            signedIn: false

                        }

                    }

                )

            );

        }

    });


    /* =====================================================
       23. PAGE INITIALISATION
       ===================================================== */

    function initialisePage() {

        if (

            document.body.dataset.horizon !== "register"

        ) {

            return;

        }

        cacheElements();

        const requiredElements = [

            "form",

            "title",

            "givenName",

            "surname",

            "dateOfBirth",

            "country",

            "email",

            "confirmEmail",

            "password",

            "confirmPassword",

            "newsletter",

            "rewardUpdates",

            "terms",

            "simulation",

            "error",

            "errorList",

            "submit",

            "success"

        ];

        const missing = requiredElements.filter(

            function (key) {

                return !elements[key];

            }

        );

        if (missing.length) {

            console.error(

                "Missing registration elements:",

                missing

            );

            if (elements.submit) {

                elements.submit.disabled = true;

            }

            return;

        }

        initialiseDateLimits();

        initialisePasswordToggles();

        initialiseFAQ();

        bindEvents();

        renderPasswordStrength();

        refreshExistingMember();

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
   END OF HORIZON MEMBERSHIP REGISTRATION
   ========================================================= */
