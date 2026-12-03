
/* =========================================================
   VELORA AIRWAYS
   CAREERS PAGE CONTROLLER
   ========================================================= */

(function () {

    "use strict";


    /* =====================================================
       01. CONFIGURATION
       ===================================================== */

    const CONFIG = Object.freeze({

        database: "data/careers.json",

        pageSize: 6,

        referencePrefix: "VA-APP-DEMO-",

        iconPath: "assets/icons/icons.svg",

        simulation: true

    });


    /* =====================================================
       02. APPLICATION STATE
       ===================================================== */

    const state = {

        database: null,

        vacancies: [],

        departments: new Map(),

        locations: new Map(),

        employmentTypes: new Map(),

        filteredVacancies: [],

        visibleCount: CONFIG.pageSize,

        selectedJob: null,

        application: null,

        previousFocus: null,

        loading: false,

        submitting: false,

        filters: {

            search: "",

            department: "all",

            location: "all",

            employment: "all",

            sort: "newest"

        }

    };


    /* =====================================================
       03. DOM ELEMENTS
       ===================================================== */

    const elements = {};


    function cacheElements() {

        const ids = [

            "career-search",
            "career-department",
            "career-location",
            "career-employment",
            "career-sort",
            "career-reset",
            "career-result-count",
            "career-loading",
            "career-error",
            "career-retry",
            "career-job-list",
            "career-empty",
            "career-empty-reset",
            "career-load-more-wrapper",
            "career-load-more",
            "career-pagination-status",
            "career-internship-filter",

            "career-job-dialog",
            "career-dialog-reference",
            "career-dialog-close",
            "career-dialog-department",
            "career-dialog-title",
            "career-dialog-location",
            "career-dialog-employment",
            "career-dialog-posted",
            "career-dialog-description",
            "career-dialog-responsibilities",
            "career-dialog-requirements",
            "career-dialog-benefits",
            "career-dialog-back",
            "career-apply",

            "career-application-dialog",
            "career-application-reference",
            "career-application-close",
            "career-application-position",
            "career-application-form",
            "career-fill-sample",
            "career-applicant-name",
            "career-applicant-email",
            "career-applicant-education",
            "career-applicant-experience",
            "career-applicant-availability",
            "career-applicant-motivation",
            "career-motivation-count",
            "career-consent-fictional",
            "career-consent-simulation",
            "career-application-error",
            "career-application-back",
            "career-submit-application",

            "career-success-dialog",
            "career-success-close",
            "career-success-reference",
            "career-copy-reference",
            "career-copy-status",
            "career-success-position",
            "career-success-applicant",
            "career-success-date",
            "career-download-confirmation",
            "career-success-done"

        ];

        ids.forEach(function (id) {

            elements[id] = document.getElementById(id);

        });

    }


    function get(id) {

        return elements[id] || null;

    }


    function setText(id, value) {

        const element = get(id);

        if (element) {

            element.textContent = value ?? "";

        }

    }


    function setHidden(id, hidden) {

        const element = get(id);

        if (element) {

            element.hidden = hidden;

        }

    }


    function listen(id, event, handler) {

        const element = get(id);

        if (element) {

            element.addEventListener(event, handler);

        }

    }


    /* =====================================================
       04. GENERAL UTILITIES
       ===================================================== */

    function normalise(value) {

        return String(value ?? "")
            .trim()
            .toLowerCase();

    }


    function escapeHTML(value) {

        return String(value ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");

    }


    function icon(name, size = "icon-sm") {

        return `

            <svg class="icon ${size}" aria-hidden="true">

                <use href="${CONFIG.iconPath}#${name}"></use>

            </svg>

        `;

    }


    function formatDate(value) {

        if (!value) {

            return "Not specified";

        }

        const date = /^\d{4}-\d{2}-\d{2}$/.test(value)
            ? new Date(value + "T12:00:00Z")
            : new Date(value);

        if (Number.isNaN(date.getTime())) {

            return "Not specified";

        }

        return new Intl.DateTimeFormat("en-MY", {

            day: "numeric",

            month: "long",

            year: "numeric",

            timeZone: "Asia/Kuala_Lumpur"

        }).format(date);

    }


    function getDepartmentName(id) {

        return state.departments.get(id)?.name || id;

    }


    function getLocationName(code) {

        return state.locations.get(code)?.city || code;

    }


    function getEmploymentName(id) {

        return state.employmentTypes.get(id)?.name || id;

    }


    function scrollToVacancies() {

        const section = document.getElementById(
            "job-opportunities"
        );

        if (!section) {

            return;

        }

        const reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

        section.scrollIntoView({

            behavior: reducedMotion ? "auto" : "smooth",

            block: "start"

        });

    }


    /* =====================================================
       05. DATABASE VALIDATION
       ===================================================== */

    function validateDatabase(data) {

        if (!data || data.simulation !== true) {

            throw new Error(
                "Invalid careers simulation database."
            );

        }

        if (
            !Array.isArray(data.departments) ||
            !Array.isArray(data.locations) ||
            !Array.isArray(data.employmentTypes) ||
            !Array.isArray(data.vacancies)
        ) {

            throw new Error(
                "Incomplete careers database."
            );

        }

        const departments = new Set(

            data.departments.map(function (item) {

                return item.id;

            })

        );

        const locations = new Set(

            data.locations.map(function (item) {

                return item.code;

            })

        );

        const employmentTypes = new Set(

            data.employmentTypes.map(function (item) {

                return item.id;

            })

        );

        const references = new Set();

        data.vacancies.forEach(function (job) {

            if (
                typeof job.id !== "string" ||
                typeof job.title !== "string" ||
                typeof job.description !== "string" ||
                !job.id.trim() ||
                !job.title.trim() ||
                references.has(job.id)
            ) {

                throw new Error(
                    "Invalid or duplicate vacancy reference."
                );

            }

            if (
                !departments.has(job.department) ||
                !locations.has(job.location) ||
                !employmentTypes.has(job.employmentType)
            ) {

                throw new Error(
                    "Invalid vacancy classification: " + job.id
                );

            }

            if (
                !Array.isArray(job.responsibilities) ||
                !Array.isArray(job.requirements) ||
                !Array.isArray(job.benefits)
            ) {

                throw new Error(
                    "Incomplete vacancy information: " + job.id
                );

            }

            if (
                !/^\d{4}-\d{2}-\d{2}$/.test(job.postedDate) ||
                Number.isNaN(Date.parse(job.postedDate))
            ) {

                throw new Error(
                    "Invalid vacancy posting date: " + job.id
                );

            }

            references.add(job.id);

        });

        return true;

    }


    /* =====================================================
       06. LOAD CAREERS DATABASE
       ===================================================== */

    async function loadDatabase() {

        if (state.loading) {

            return;

        }

        state.loading = true;

        setHidden("career-loading", false);
        setHidden("career-error", true);
        setHidden("career-job-list", true);
        setHidden("career-empty", true);
        setHidden("career-load-more-wrapper", true);

        setText(
            "career-result-count",
            "Loading opportunities..."
        );

        try {

            const response = await fetch(CONFIG.database);

            if (!response.ok) {

                throw new Error(
                    "Unable to retrieve careers database."
                );

            }

            const data = await response.json();

            validateDatabase(data);

            state.database = data;

            state.departments = new Map(

                data.departments.map(function (department) {

                    return [department.id, department];

                })

            );

            state.locations = new Map(

                data.locations.map(function (location) {

                    return [location.code, location];

                })

            );

            state.employmentTypes = new Map(

                data.employmentTypes.map(function (type) {

                    return [type.id, type];

                })

            );

            state.vacancies = data.vacancies.filter(

                function (job) {

                    return job.status === "open";

                }

            );

            restoreURLFilters();

            syncFilterControls();

            applyFilters();

            openRequestedJob();

            document.dispatchEvent(

                new CustomEvent("velora:careers-ready", {

                    detail: {

                        vacancies: state.vacancies.length,

                        departments: state.departments.size,

                        locations: state.locations.size,

                        simulation: true

                    }

                })

            );

        } catch (error) {

            console.error(
                "[Velora Careers]",
                error
            );

            state.database = null;

            setHidden("career-error", false);

            setText(
                "career-result-count",
                "Opportunities unavailable"
            );

        } finally {

            state.loading = false;

            setHidden("career-loading", true);

        }

    }


    /* =====================================================
       07. URL FILTER MANAGEMENT
       ===================================================== */

    function restoreURLFilters() {

        const params = new URLSearchParams(
            window.location.search
        );

        const search = params.get("search");

        const department = params.get("department");

        const location = params.get("location");

        const employment = params.get("employment");

        const sort = params.get("sort");

        state.filters.search = search
            ? search.slice(0, 150)
            : "";

        state.filters.department =

            state.departments.has(department)
                ? department
                : "all";

        state.filters.location =

            state.locations.has(location)
                ? location
                : "all";

        state.filters.employment =

            state.employmentTypes.has(employment)
                ? employment
                : "all";

        state.filters.sort =

            ["newest", "title-asc", "department"].includes(sort)
                ? sort
                : "newest";

    }


    function updateURLFilters() {

        const url = new URL(window.location.href);

        const filters = state.filters;

        const values = {

            search: filters.search.trim(),

            department: filters.department,

            location: filters.location,

            employment: filters.employment,

            sort: filters.sort

        };

        Object.entries(values).forEach(

            function ([key, value]) {

                if (
                    !value ||
                    value === "all" ||
                    (key === "sort" && value === "newest")
                ) {

                    url.searchParams.delete(key);

                } else {

                    url.searchParams.set(key, value);

                }

            }

        );

        try {

            window.history.replaceState(
                null,
                "",
                url.href
            );

        } catch (error) {

            console.warn(
                "[Velora Careers] URL update unavailable.",
                error
            );

        }

    }


    function syncFilterControls() {

        const controls = {

            "career-search": state.filters.search,

            "career-department": state.filters.department,

            "career-location": state.filters.location,

            "career-employment": state.filters.employment,

            "career-sort": state.filters.sort

        };

        Object.entries(controls).forEach(

            function ([id, value]) {

                const element = get(id);

                if (element) {

                    element.value = value;

                }

            }

        );

    }


    /* =====================================================
       08. SEARCH AND FILTERING
       ===================================================== */

    function matchesSearch(job, search) {

        const query = normalise(search);

        if (!query) {

            return true;

        }

        const searchableText = normalise([

            job.id,

            job.title,

            job.description,

            job.experienceLevel,

            getDepartmentName(job.department),

            getLocationName(job.location),

            getEmploymentName(job.employmentType),

            ...job.responsibilities,

            ...job.requirements

        ].join(" "));

        const words = query.split(/\s+/);

        return words.every(function (word) {

            return searchableText.includes(word);

        });

    }


    function sortVacancies(vacancies) {

        const sorted = [...vacancies];

        switch (state.filters.sort) {

            case "title-asc":

                sorted.sort(function (a, b) {

                    return a.title.localeCompare(b.title);

                });

                break;


            case "department":

                sorted.sort(function (a, b) {

                    return getDepartmentName(a.department)
                        .localeCompare(
                            getDepartmentName(b.department)
                        ) ||

                        a.title.localeCompare(b.title);

                });

                break;


            case "newest":

            default:

                sorted.sort(function (a, b) {

                    return b.postedDate.localeCompare(
                        a.postedDate
                    ) ||

                    a.title.localeCompare(b.title);

                });

                break;

        }

        return sorted;

    }


    function applyFilters(resetPagination = true) {

        if (!state.database) {

            return;

        }

        if (resetPagination) {

            state.visibleCount = CONFIG.pageSize;

        }

        const filters = state.filters;

        const matching = state.vacancies.filter(

            function (job) {

                const departmentMatches =

                    filters.department === "all" ||
                    job.department === filters.department;

                const locationMatches =

                    filters.location === "all" ||
                    job.location === filters.location;

                const employmentMatches =

                    filters.employment === "all" ||
                    job.employmentType === filters.employment;

                return (

                    departmentMatches &&

                    locationMatches &&

                    employmentMatches &&

                    matchesSearch(job, filters.search)

                );

            }

        );

        state.filteredVacancies = sortVacancies(matching);

        renderVacancies();

        updateURLFilters();

    }


    function resetFilters(scroll = false) {

        state.filters = {

            search: "",

            department: "all",

            location: "all",

            employment: "all",

            sort: "newest"

        };

        syncFilterControls();

        applyFilters();

        if (scroll) {

            scrollToVacancies();

        }

    }


    /* =====================================================
       09. VACANCY CARD GENERATION
       ===================================================== */

    function createVacancyCard(job) {

        const article = document.createElement("article");

        article.className = "careers-job-card";

        article.dataset.jobId = job.id;

        const department = escapeHTML(
            getDepartmentName(job.department)
        );

        const location = escapeHTML(
            getLocationName(job.location)
        );

        const employment = escapeHTML(
            getEmploymentName(job.employmentType)
        );

        const experience = escapeHTML(
            job.experienceLevel
        );

        const featuredBadge = job.featured

            ? `

                <span class="careers-job-badge">

                    ${icon("star")}

                    Featured

                </span>

            `

            : "";

        article.innerHTML = `

            <div class="careers-job-content">

                <div class="careers-job-header">

                    <span class="careers-job-department"
                          data-department="${escapeHTML(job.department)}">

                        ${department}

                    </span>

                    <span class="careers-job-reference">

                        ${escapeHTML(job.id)}

                    </span>

                    ${featuredBadge}

                </div>

                <h3>${escapeHTML(job.title)}</h3>

                <div class="careers-job-meta">

                    <span>

                        ${icon("map-pin")}

                        ${location}, Malaysia

                    </span>

                    <span>

                        ${icon("clock")}

                        ${employment}

                    </span>

                    <span>

                        ${icon("user")}

                        ${experience}

                    </span>

                </div>

                <p class="careers-job-description">

                    ${escapeHTML(job.description)}

                </p>

            </div>

            <div class="careers-job-actions">

                <button type="button"
                        class="btn btn-primary"
                        data-career-job="${escapeHTML(job.id)}"
                        aria-label="View details for ${escapeHTML(job.title)}">

                    View details

                    ${icon("arrow-right")}

                </button>

                <span class="careers-job-posted">

                    Posted ${escapeHTML(formatDate(job.postedDate))}

                </span>

            </div>

        `;

        return article;

    }


    /* =====================================================
       10. RENDER VACANCIES
       ===================================================== */

    function renderVacancies() {

        const container = get("career-job-list");

        if (!container) {

            return;

        }

        const total = state.filteredVacancies.length;

        const visible = state.filteredVacancies.slice(
            0,
            state.visibleCount
        );

        container.replaceChildren();

        setHidden("career-error", true);

        setText(

            "career-result-count",

            total === 1

                ? "1 matching opportunity"

                : `${total} matching opportunities`

        );

        if (total === 0) {

            setHidden("career-job-list", true);

            setHidden("career-empty", false);

            setHidden("career-load-more-wrapper", true);

            return;

        }

        const fragment = document.createDocumentFragment();

        visible.forEach(function (job) {

            fragment.appendChild(
                createVacancyCard(job)
            );

        });

        container.appendChild(fragment);

        setHidden("career-job-list", false);

        setHidden("career-empty", true);

        setHidden("career-load-more-wrapper", false);

        setText(

            "career-pagination-status",

            `Showing ${visible.length} of ${total} opportunities`

        );

        setHidden(

            "career-load-more",

            visible.length >= total

        );

    }


    function loadMoreVacancies() {

        const previousCount = state.visibleCount;

        state.visibleCount += CONFIG.pageSize;

        renderVacancies();

        const buttons = get("career-job-list")
            ?.querySelectorAll("[data-career-job]");

        if (buttons && buttons[previousCount]) {

            buttons[previousCount].focus({

                preventScroll: true

            });

        }

    }


    /* =====================================================
       11. DIALOG MANAGEMENT
       ===================================================== */

    function getDialogs() {

        return [

            get("career-job-dialog"),

            get("career-application-dialog"),

            get("career-success-dialog")

        ].filter(Boolean);

    }


    function syncDialogState() {

        const anyOpen = getDialogs().some(

            function (dialog) {

                return dialog.open;

            }

        );

        document.body.classList.toggle(

            "careers-dialog-open",

            anyOpen

        );

    }


    function showDialog(dialog) {

        if (!dialog || dialog.open) {

            return;

        }

        getDialogs().forEach(function (otherDialog) {

            if (
                otherDialog !== dialog &&
                otherDialog.open
            ) {

                otherDialog.close();

            }

        });

        dialog.showModal();

        const body = dialog.querySelector(
            ".careers-dialog-body"
        );

        if (body) {

            body.scrollTop = 0;

        }

        syncDialogState();

    }


    function closeAllDialogs(restoreFocus = true) {

        getDialogs().forEach(function (dialog) {

            if (dialog.open) {

                dialog.close();

            }

        });

        syncDialogState();

        if (
            restoreFocus &&
            state.previousFocus &&
            state.previousFocus.isConnected
        ) {

            state.previousFocus.focus({

                preventScroll: true

            });

        }

        state.previousFocus = null;

        state.selectedJob = null;

        state.application = null;

        const form = get("career-application-form");

        if (form) {

            form.reset();

        }

        clearApplicationErrors();

        updateCharacterCount();

    }


    function bindDialogEvents() {

        getDialogs().forEach(function (dialog) {

            dialog.addEventListener(

                "cancel",

                function (event) {

                    event.preventDefault();

                    closeAllDialogs();

                }

            );

            dialog.addEventListener(

                "close",

                syncDialogState

            );

            let startedOnBackdrop = false;

            dialog.addEventListener(

                "pointerdown",

                function (event) {

                    startedOnBackdrop = event.target === dialog;

                }

            );

            dialog.addEventListener(

                "click",

                function (event) {

                    if (
                        startedOnBackdrop &&
                        event.target === dialog
                    ) {

                        const bounds =
                            dialog.getBoundingClientRect();

                        const outside =

                            event.clientX < bounds.left ||

                            event.clientX > bounds.right ||

                            event.clientY < bounds.top ||

                            event.clientY > bounds.bottom;

                        if (outside) {

                            closeAllDialogs();

                        }

                    }

                    startedOnBackdrop = false;

                }

            );

        });

    }


    /* =====================================================
       12. JOB DETAILS
       ===================================================== */

    function populateList(id, values) {

        const list = get(id);

        if (!list) {

            return;

        }

        list.replaceChildren();

        values.forEach(function (value) {

            const item = document.createElement("li");

            item.textContent = value;

            list.appendChild(item);

        });

    }


    function openJobDetails(jobId, trigger = null) {

        const job = state.vacancies.find(

            function (item) {

                return item.id === jobId;

            }

        );

        if (!job) {

            return false;

        }

        if (trigger) {

            state.previousFocus = trigger;

        } else if (!state.previousFocus) {

            state.previousFocus = get("career-search");

        }

        state.selectedJob = job;

        setText("career-dialog-reference", job.id);

        setText("career-dialog-title", job.title);

        setText(

            "career-dialog-department",

            getDepartmentName(job.department)

        );

        const departmentLabel = get(
            "career-dialog-department"
        );

        if (departmentLabel) {

            departmentLabel.dataset.department =
                job.department;

        }

        setText(

            "career-dialog-location",

            getLocationName(job.location) + ", Malaysia"

        );

        setText(

            "career-dialog-employment",

            getEmploymentName(job.employmentType)

        );

        setText(

            "career-dialog-posted",

            "Posted " + formatDate(job.postedDate)

        );

        setText(

            "career-dialog-description",

            job.description

        );

        populateList(

            "career-dialog-responsibilities",

            job.responsibilities

        );

        populateList(

            "career-dialog-requirements",

            job.requirements

        );

        populateList(

            "career-dialog-benefits",

            job.benefits

        );

        showDialog(get("career-job-dialog"));

        return true;

    }


    function openRequestedJob() {

        const params = new URLSearchParams(
            window.location.search
        );

        const jobId = params.get("job");

        if (jobId) {

            openJobDetails(jobId);

        }

    }


    /* =====================================================
       13. APPLICATION FORM
       ===================================================== */

    function openApplication(reset = true) {

        if (!state.selectedJob) {

            return;

        }

        const form = get("career-application-form");

        if (reset && form) {

            form.reset();

        }

        state.application = null;

        clearApplicationErrors();

        setText(

            "career-application-reference",

            state.selectedJob.id

        );

        setText(

            "career-application-position",

            state.selectedJob.title +

            " — " +

            getLocationName(state.selectedJob.location)

        );

        updateCharacterCount();

        showDialog(get("career-application-dialog"));

    }


    /* =====================================================
       14. SAMPLE APPLICANT
       ===================================================== */

    function fillSampleApplication() {

        if (!state.selectedJob) {

            return;

        }

        const internship =

            state.selectedJob.employmentType === "internship";

        const experienced =

            state.selectedJob.experienceLevel ===
            "Experienced Professional";

        const sample = {

            "career-applicant-name": "Alex Demo",

            "career-applicant-email": "alex@example.com",

            "career-applicant-education":

                experienced ? "professional" : "diploma",

            "career-applicant-experience":

                internship

                    ? "none"

                    : experienced

                        ? "five-plus"

                        : "one-three",

            "career-applicant-availability": "one-month",

            "career-applicant-motivation":

                "I am interested in exploring the " +

                state.selectedJob.title +

                " role as part of the Velora Airways " +

                "academic recruitment demonstration. " +

                "This statement contains fictional information."

        };

        Object.entries(sample).forEach(

            function ([id, value]) {

                const field = get(id);

                if (field) {

                    field.value = value;

                }

            }

        );

        clearApplicationErrors();

        updateCharacterCount();

        get("career-consent-fictional")?.focus();

    }


    /* =====================================================
       15. CHARACTER COUNTER
       ===================================================== */

    function updateCharacterCount() {

        const field = get(
            "career-applicant-motivation"
        );

        const counter = get(
            "career-motivation-count"
        );

        if (!field || !counter) {

            return;

        }

        const length = field.value.length;

        counter.textContent = length;

        counter.parentElement.classList.toggle(

            "is-limit",

            length >= 450

        );

    }


    /* =====================================================
       16. APPLICATION ERROR MANAGEMENT
       ===================================================== */

    function clearApplicationErrors() {

        setHidden("career-application-error", true);

        setText("career-application-error", "");

        const form = get("career-application-form");

        if (!form) {

            return;

        }

        form.querySelectorAll("[aria-invalid]").forEach(

            function (field) {

                field.removeAttribute("aria-invalid");

            }

        );

    }


    function showApplicationError(message, fieldId = null) {

        setText("career-application-error", message);

        setHidden("career-application-error", false);

        if (fieldId) {

            const field = get(fieldId);

            if (field) {

                field.setAttribute(
                    "aria-invalid",
                    "true"
                );

                field.focus();

            }

        }

    }


    /* =====================================================
       17. APPLICATION VALIDATION
       ===================================================== */

    function validateApplication() {

        clearApplicationErrors();

        const name = get(
            "career-applicant-name"
        ).value.trim();

        const email = get(
            "career-applicant-email"
        ).value.trim().toLowerCase();

        const education = get(
            "career-applicant-education"
        ).value;

        const experience = get(
            "career-applicant-experience"
        ).value;

        const availability = get(
            "career-applicant-availability"
        ).value;

        const motivation = get(
            "career-applicant-motivation"
        ).value.trim();

        const fictionalConsent = get(
            "career-consent-fictional"
        ).checked;

        const simulationConsent = get(
            "career-consent-simulation"
        ).checked;


        /* Validate applicant name */

        if (
            name.length < 2 ||
            name.length > 100 ||
            !/^[\p{L}\p{M}\s.'’-]+$/u.test(name)
        ) {

            showApplicationError(

                "Please enter a valid fictional applicant name.",

                "career-applicant-name"

            );

            return null;

        }


        /* Require a reserved example email domain */

        if (!/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@example\.com$/i.test(email)) {

            showApplicationError(

                "Please use a fictional email address ending in @example.com.",

                "career-applicant-email"

            );

            return null;

        }


        /* Validate education */

        const educationOptions = [

            "secondary",

            "certificate",

            "diploma",

            "degree",

            "postgraduate",

            "professional"

        ];

        if (!educationOptions.includes(education)) {

            showApplicationError(

                "Please select an education level.",

                "career-applicant-education"

            );

            return null;

        }


        /* Validate experience */

        const experienceOptions = [

            "none",

            "under-one",

            "one-three",

            "three-five",

            "five-plus"

        ];

        if (!experienceOptions.includes(experience)) {

            showApplicationError(

                "Please select an experience level.",

                "career-applicant-experience"

            );

            return null;

        }


        /* Validate availability */

        const availabilityOptions = [

            "immediate",

            "two-weeks",

            "one-month",

            "two-months",

            "flexible"

        ];

        if (!availabilityOptions.includes(availability)) {

            showApplicationError(

                "Please select your demonstration availability.",

                "career-applicant-availability"

            );

            return null;

        }


        /* Validate motivation */

        if (motivation.length > 500) {

            showApplicationError(

                "The statement of interest must not exceed 500 characters.",

                "career-applicant-motivation"

            );

            return null;

        }


        /* Validate declarations */

        if (!fictionalConsent) {

            showApplicationError(

                "Please confirm that the applicant information is fictional.",

                "career-consent-fictional"

            );

            return null;

        }

        if (!simulationConsent) {

            showApplicationError(

                "Please acknowledge that this is a simulated application.",

                "career-consent-simulation"

            );

            return null;

        }

        return {

            name,

            email,

            education,

            experience,

            availability,

            motivation

        };

    }


    /* =====================================================
       18. APPLICATION REFERENCE GENERATION
       ===================================================== */

    function generateReference() {

        const characters =

            "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

        const bytes = new Uint8Array(10);

        window.crypto.getRandomValues(bytes);

        let reference = "";

        bytes.forEach(function (byte) {

            reference += characters[
                byte % characters.length
            ];

        });

        return CONFIG.referencePrefix + reference;

    }


    /* =====================================================
       19. SIMULATED APPLICATION SUBMISSION
       ===================================================== */

    function submitApplication(event) {

        event.preventDefault();

        if (
            state.submitting ||
            !state.selectedJob
        ) {

            return;

        }

        const form = get("career-application-form");

        if (!form.reportValidity()) {

            return;

        }

        const applicant = validateApplication();

        if (!applicant) {

            return;

        }

        state.submitting = true;

        const submitButton = get(
            "career-submit-application"
        );

        submitButton.disabled = true;

        try {

            const application = {

                version: 1,

                reference: generateReference(),

                jobId: state.selectedJob.id,

                jobTitle: state.selectedJob.title,

                department: getDepartmentName(
                    state.selectedJob.department
                ),

                location: getLocationName(
                    state.selectedJob.location
                ),

                employmentType: getEmploymentName(
                    state.selectedJob.employmentType
                ),

                applicantName: applicant.name,

                submittedAt: new Date().toISOString(),

                status: "demonstration-completed",

                simulation: true,

                validForEmployment: false

            };

            /*
                No applicant information is transmitted.

                No localStorage or sessionStorage is used.

                Email, education, experience and motivation
                are not retained in the application receipt.
            */

            state.application = application;

            form.reset();

            updateCharacterCount();

            showApplicationSuccess(application);

        } catch (error) {

            console.error(

                "[Velora Careers] Application error:",

                error

            );

            showApplicationError(

                "Unable to complete the demonstration. Please try again."

            );

        } finally {

            state.submitting = false;

            submitButton.disabled = false;

        }

    }


    /* =====================================================
       20. APPLICATION CONFIRMATION
       ===================================================== */

    function showApplicationSuccess(application) {

        setText(

            "career-success-reference",

            application.reference

        );

        setText(

            "career-success-position",

            application.jobTitle

        );

        setText(

            "career-success-applicant",

            application.applicantName

        );

        setText(

            "career-success-date",

            formatDate(application.submittedAt)

        );

        setText("career-copy-status", "");

        get("career-copy-status")
            ?.classList.remove("is-error");

        showDialog(get("career-success-dialog"));

    }


    /* =====================================================
       21. COPY APPLICATION REFERENCE
       ===================================================== */

    async function copyApplicationReference() {

        if (!state.application) {

            return;

        }

        const reference = state.application.reference;

        const status = get("career-copy-status");

        try {

            if (!navigator.clipboard) {

                throw new Error(
                    "Clipboard API unavailable."
                );

            }

            await navigator.clipboard.writeText(reference);

            if (
                state.application?.reference !== reference
            ) {

                return;

            }

            status.classList.remove("is-error");

            status.textContent = "Reference copied.";

        } catch (error) {

            status.classList.add("is-error");

            status.textContent =

                "Unable to copy automatically. " +

                "Please select and copy the reference manually.";

        }

    }


    /* =====================================================
       22. DOWNLOAD APPLICATION RECEIPT
       ===================================================== */

    function downloadApplicationReceipt() {

        if (!state.application) {

            return;

        }

        const application = state.application;

        const receipt = [

            "================================================",

            "VELORA AIRWAYS",

            "Every Journey, Elevated.",

            "================================================",

            "",

            "DEMONSTRATION APPLICATION RECEIPT",

            "",

            "Application reference: " + application.reference,

            "Vacancy reference: " + application.jobId,

            "Position: " + application.jobTitle,

            "Department: " + application.department,

            "Location: " + application.location + ", Malaysia",

            "Employment type: " + application.employmentType,

            "",

            "Fictional applicant: " + application.applicantName,

            "Submission date: " + formatDate(
                application.submittedAt
            ),

            "Status: Demonstration completed",

            "",

            "------------------------------------------------",

            "IMPORTANT NOTICE",

            "------------------------------------------------",

            "",

            "Velora Airways is a fictional airline created",

            "for an academic website project.",

            "",

            "This receipt confirms completion of a simulated",

            "recruitment application only.",

            "",

            "It is not an employment application, interview",

            "invitation, employment offer or legal document.",

            "",

            "No application information has been transmitted",

            "to an employer or recruitment team.",

            "",

            "No email or SMS confirmation will be sent.",

            "",

            "================================================",

            "END OF DEMONSTRATION RECEIPT",

            "================================================"

        ].join("\r\n");

        const blob = new Blob(

            [receipt],

            {

                type: "text/plain;charset=utf-8"

            }

        );

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");

        link.href = url;

        link.download =

            application.reference + ".txt";

        document.body.appendChild(link);

        link.click();

        link.remove();

        window.setTimeout(function () {

            URL.revokeObjectURL(url);

        }, 1000);

    }


    /* =====================================================
       23. DEPARTMENT SHORTCUTS
       ===================================================== */

    function filterByDepartment(department) {

        if (!state.departments.has(department)) {

            return false;

        }

        state.filters.search = "";

        state.filters.department = department;

        state.filters.location = "all";

        state.filters.employment = "all";

        state.filters.sort = "newest";

        syncFilterControls();

        applyFilters();

        scrollToVacancies();

        return true;

    }


    function filterInternships() {

        state.filters.search = "";

        state.filters.department = "all";

        state.filters.location = "all";

        state.filters.employment = "internship";

        state.filters.sort = "newest";

        syncFilterControls();

        applyFilters();

        scrollToVacancies();

    }


    /* =====================================================
       24. FAQ ACCORDION
       ===================================================== */

    function initialiseFAQ() {

        const questions = document.querySelectorAll(

            "#careers-faq .experience-faq"

        );

        questions.forEach(function (question) {

            question.addEventListener(

                "toggle",

                function () {

                    if (!question.open) {

                        return;

                    }

                    questions.forEach(function (other) {

                        if (other !== question) {

                            other.open = false;

                        }

                    });

                }

            );

        });

    }


    /* =====================================================
       25. CORPORATE NAVIGATION
       ===================================================== */

    function initialiseNavigation() {

        const navigation = document.querySelector(

            ".corporate-navigation-inner"

        );

        const activeLink = navigation?.querySelector(

            ".corporate-navigation-link.is-active"

        );

        if (!navigation || !activeLink) {

            return;

        }

        if (
            navigation.scrollWidth >
            navigation.clientWidth
        ) {

            const navigationBounds =
                navigation.getBoundingClientRect();

            const activeBounds =
                activeLink.getBoundingClientRect();

            navigation.scrollLeft +=

                activeBounds.left -

                navigationBounds.left -

                (navigation.clientWidth -

                activeBounds.width) / 2;

        }

    }


    /* =====================================================
       26. IMAGE FALLBACKS
       ===================================================== */

    function initialiseImages() {

        const images = document.querySelectorAll(

            'body[data-corporate="careers"] main img'

        );

        images.forEach(function (image) {

            function handleError() {

                image.hidden = true;

                image.parentElement.classList.add(
                    "is-image-unavailable"
                );

            }

            image.addEventListener(

                "error",

                handleError,

                {

                    once: true

                }

            );

            if (
                image.complete &&
                image.naturalWidth === 0
            ) {

                handleError();

            }

        });

    }


    /* =====================================================
       27. EVENT LISTENERS
       ===================================================== */

    function bindEvents() {


        /* Vacancy search */

        listen(

            "career-search",

            "input",

            function (event) {

                state.filters.search =

                    event.target.value.slice(0, 150);

                applyFilters();

            }

        );


        /* Department filter */

        listen(

            "career-department",

            "change",

            function (event) {

                state.filters.department = event.target.value;

                applyFilters();

            }

        );


        /* Location filter */

        listen(

            "career-location",

            "change",

            function (event) {

                state.filters.location = event.target.value;

                applyFilters();

            }

        );


        /* Employment filter */

        listen(

            "career-employment",

            "change",

            function (event) {

                state.filters.employment = event.target.value;

                applyFilters();

            }

        );


        /* Sort vacancies */

        listen(

            "career-sort",

            "change",

            function (event) {

                state.filters.sort = event.target.value;

                applyFilters();

            }

        );


        /* Reset filters */

        listen(

            "career-reset",

            "click",

            function () {

                resetFilters();

            }

        );

        listen(

            "career-empty-reset",

            "click",

            function () {

                resetFilters();

                get("career-search")?.focus();

            }

        );


        /* Retry database retrieval */

        listen(

            "career-retry",

            "click",

            loadDatabase

        );


        /* Pagination */

        listen(

            "career-load-more",

            "click",

            loadMoreVacancies

        );


        /* Vacancy card event delegation */

        listen(

            "career-job-list",

            "click",

            function (event) {

                const button = event.target.closest(

                    "[data-career-job]"

                );

                if (!button) {

                    return;

                }

                openJobDetails(

                    button.dataset.careerJob,

                    button

                );

            }

        );


        /* Department shortcuts */

        document.querySelectorAll(

            "[data-career-department]"

        ).forEach(function (button) {

            button.addEventListener(

                "click",

                function () {

                    filterByDepartment(

                        button.dataset.careerDepartment

                    );

                }

            );

        });


        /* Internship shortcut */

        listen(

            "career-internship-filter",

            "click",

            filterInternships

        );


        /* Job details controls */

        listen(

            "career-dialog-close",

            "click",

            function () {

                closeAllDialogs();

            }

        );

        listen(

            "career-dialog-back",

            "click",

            function () {

                closeAllDialogs();

            }

        );

        listen(

            "career-apply",

            "click",

            function () {

                openApplication(true);

            }

        );


        /* Application controls */

        listen(

            "career-application-close",

            "click",

            function () {

                closeAllDialogs();

            }

        );

        listen(

            "career-application-back",

            "click",

            function () {

                if (state.selectedJob) {

                    openJobDetails(state.selectedJob.id);

                }

            }

        );

        listen(

            "career-fill-sample",

            "click",

            fillSampleApplication

        );

        listen(

            "career-applicant-motivation",

            "input",

            updateCharacterCount

        );

        listen(

            "career-application-form",

            "submit",

            submitApplication

        );


        /* Clear validation styling when editing */

        const form = get("career-application-form");

        if (form) {

            form.addEventListener(

                "input",

                function (event) {

                    event.target.removeAttribute(
                        "aria-invalid"
                    );

                    setHidden(
                        "career-application-error",
                        true
                    );

                }

            );

        }


        /* Application confirmation controls */

        listen(

            "career-success-close",

            "click",

            function () {

                closeAllDialogs();

            }

        );

        listen(

            "career-copy-reference",

            "click",

            copyApplicationReference

        );

        listen(

            "career-download-confirmation",

            "click",

            downloadApplicationReceipt

        );

        listen(

            "career-success-done",

            "click",

            function () {

                closeAllDialogs(false);

                scrollToVacancies();

                get("career-search")?.focus({

                    preventScroll: true

                });

            }

        );


        /* Browser navigation */

        window.addEventListener(

            "popstate",

            function () {

                if (!state.database) {

                    return;

                }

                closeAllDialogs(false);

                restoreURLFilters();

                syncFilterControls();

                applyFilters();

                openRequestedJob();

            }

        );

        bindDialogEvents();

    }


    /* =====================================================
       28. PUBLIC CAREERS API
       ===================================================== */

    window.VeloraCareers = Object.freeze({

        getVacancies: function () {

            return JSON.parse(
                JSON.stringify(state.vacancies)
            );

        },

        getFilteredVacancies: function () {

            return JSON.parse(
                JSON.stringify(state.filteredVacancies)
            );

        },

        getVacancy: function (id) {

            const job = state.vacancies.find(

                function (item) {

                    return item.id === id;

                }

            );

            return job

                ? JSON.parse(JSON.stringify(job))

                : null;

        },

        getStatistics: function () {

            return {

                vacancies: state.vacancies.length,

                departments: state.departments.size,

                locations: state.locations.size,

                fullTime: state.vacancies.filter(

                    function (job) {

                        return job.employmentType === "full-time";

                    }

                ).length,

                contract: state.vacancies.filter(

                    function (job) {

                        return job.employmentType === "contract";

                    }

                ).length,

                internships: state.vacancies.filter(

                    function (job) {

                        return job.employmentType === "internship";

                    }

                ).length,

                simulation: true

            };

        },

        getFilters: function () {

            return {

                ...state.filters

            };

        },

        filterByDepartment: filterByDepartment,

        filterInternships: filterInternships,

        resetFilters: function () {

            resetFilters();

        },

        openJobDetails: openJobDetails,

        isDataLoaded: function () {

            return state.database !== null;

        }

    });


    /* =====================================================
       29. INITIALISATION
       ===================================================== */

    function initialise() {

        if (

            document.body.dataset.corporate !== "careers"

        ) {

            return;

        }

        cacheElements();

        /*
            Prevent accidental form navigation if a later
            initialisation step encounters an error.
        */

        const form = get("career-application-form");

        if (form) {

            form.addEventListener(

                "submit",

                function (event) {

                    event.preventDefault();

                }

            );

        }

        bindEvents();

        initialiseFAQ();

        initialiseNavigation();

        initialiseImages();

        loadDatabase();

    }


    if (document.readyState === "loading") {

        document.addEventListener(

            "DOMContentLoaded",

            initialise,

            {

                once: true

            }

        );

    } else {

        initialise();

    }

})();


/* =========================================================
   END OF CAREERS PAGE CONTROLLER
   ========================================================= */
