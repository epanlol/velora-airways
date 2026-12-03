
/* ==================================================
   VELORA AIRWAYS
   Every Journey, Elevated.
   Shared Website Components
   ================================================== */

"use strict";


/* 01. SVG ICON HELPER
   ================================================== */

function veloraIcon(name, size = "") {

    return `
        <svg class="icon ${size}" aria-hidden="true">
            <use href="assets/icons/icons.svg#${name}"></use>
        </svg>
    `;

}


/* 02. NAVIGATION DATA
   ================================================== */

const veloraNavigation = [

    {
        id: "book",
        label: "Book",

        pages: [
            "book.html",
            "flight-results.html",
            "passenger-details.html",
            "seat-selection.html",
            "booking-summary.html",
            "confirmation.html",
            "manage-booking.html",
            "check-in.html",
            "flight-status.html",
            "fare-types.html"
        ],

        groups: [
            {
                title: "Plan your journey",
                links: [
                    ["Book a flight", "book.html"],
                    ["Fare types", "fare-types.html"]
                ]
            },
            {
                title: "Your booking",
                links: [
                    ["Manage booking", "manage-booking.html"],
                    ["Online check-in", "check-in.html"],
                    ["Flight status", "flight-status.html"]
                ]
            }
        ],

        promotion: {
            image: "assets/images/hero/hero-01.webp",
            alt: "Aircraft flying against a sunset sky",
            title: "Your journey starts here.",
            description: "Discover your next destination with Velora Airways.",
            label: "Book a flight",
            url: "book.html"
        }
    },

    {
        id: "explore",
        label: "Explore",

        pages: [
            "destinations.html",
            "destination.html",
            "route-network.html",
            "offers.html",
            "travel-inspiration.html"
        ],

        groups: [
            {
                title: "Discover the world",
                links: [
                    ["All destinations", "destinations.html"],
                    ["Route network", "route-network.html"]
                ]
            },
            {
                title: "Plan your adventure",
                links: [
                    ["Special offers", "offers.html"],
                    ["Travel inspiration", "travel-inspiration.html"]
                ]
            }
        ],

        promotion: {
            image: "assets/images/hero/hero-02.webp",
            alt: "Mount Fuji and Chureito Pagoda in Japan",
            title: "Discover the extraordinary.",
            description: "Explore remarkable destinations across the world.",
            label: "Explore destinations",
            url: "destinations.html"
        }
    },

    {
        id: "experience",
        label: "Experience",

        pages: [
            "economy.html",
            "premium-economy.html",
            "business.html",
            "first-class.html",
            "dining.html",
            "entertainment.html",
            "connectivity.html",
            "fleet.html",
            "aircraft.html",
            "lounge.html"
        ],

        groups: [
            {
                title: "Cabin classes",
                links: [
                    ["Economy", "economy.html"],
                    ["Premium Economy", "premium-economy.html"],
                    ["Business", "business.html"],
                    ["First Class", "first-class.html"]
                ]
            },
            {
                title: "Onboard experience",
                links: [
                    ["Dining", "dining.html"],
                    ["Entertainment", "entertainment.html"],
                    ["Connectivity", "connectivity.html"]
                ]
            },
            {
                title: "Our facilities",
                links: [
                    ["Our fleet", "fleet.html"],
                    ["Velora Lounge", "lounge.html"]
                ]
            }
        ],

        promotion: {
            image: "assets/images/cabins/business.webp",
            alt: "Illustrative premium business class cabin",
            title: "Experience the extraordinary.",
            description: "A new perspective on comfort and hospitality.",
            label: "Discover Business",
            url: "business.html"
        }
    },

    {
        id: "travel-info",
        label: "Travel Info",

        pages: [
            "baggage.html",
            "travel-requirements.html",
            "check-in-info.html",
            "accessibility.html",
            "children.html",
            "medical.html",
            "pets.html"
        ],

        groups: [
            {
                title: "Before you fly",
                links: [
                    ["Baggage allowance", "baggage.html"],
                    ["Travel requirements", "travel-requirements.html"],
                    ["Check-in information", "check-in-info.html"]
                ]
            },
            {
                title: "Special assistance",
                links: [
                    ["Accessibility", "accessibility.html"],
                    ["Travelling with children", "children.html"],
                    ["Medical assistance", "medical.html"],
                    ["Travelling with pets", "pets.html"]
                ]
            }
        ],

        promotion: {
            image: "assets/images/services/assistance.webp",
            alt: "Illustrative airport passenger assistance",
            title: "Travel with confidence.",
            description: "Everything you need for a smoother journey.",
            label: "Travel information",
            url: "travel-requirements.html"
        }
    },

    {
        id: "horizon",
        label: "Horizon",

        pages: [
            "horizon.html",
            "membership-tiers.html",
            "rewards.html",
            "points-calculator.html",
            "register.html",
            "login.html",
            "dashboard.html"
        ],

        groups: [
            {
                title: "Membership",
                links: [
                    ["Velora Horizon", "horizon.html"],
                    ["Membership tiers", "membership-tiers.html"],
                    ["Join Horizon", "register.html"]
                ]
            },
            {
                title: "Your rewards",
                links: [
                    ["Explore rewards", "rewards.html"],
                    ["Points calculator", "points-calculator.html"],
                    ["Member dashboard", "dashboard.html"]
                ]
            }
        ],

        promotion: {
            image: "assets/images/services/lounge.webp",
            alt: "Illustrative premium airport lounge",
            title: "Every journey brings more.",
            description: "Unlock exceptional rewards with Velora Horizon.",
            label: "Discover Horizon",
            url: "horizon.html"
        }
    },

    {
        id: "about",
        label: "About Us",

        pages: [
            "about.html",
            "history.html",
            "leadership.html",
            "sustainability.html",
            "newsroom.html",
            "news-article.html",
            "careers.html"
        ],

        groups: [
            {
                title: "Our company",
                links: [
                    ["About Velora", "about.html"],
                    ["Our history", "history.html"],
                    ["Leadership", "leadership.html"]
                ]
            },
            {
                title: "Corporate information",
                links: [
                    ["Sustainability", "sustainability.html"],
                    ["Newsroom", "newsroom.html"],
                    ["Careers", "careers.html"]
                ]
            }
        ],

        promotion: {
            image: "assets/images/corporate/cabin-crew.webp",
            alt: "Illustrative airline cabin crew",
            title: "More than an airline.",
            description: "Discover the people and purpose behind Velora Airways.",
            label: "About Velora",
            url: "about.html"
        }
    }

];


/* 03. CURRENT PAGE DETECTION
   ================================================== */

function veloraCurrentPage() {

    const pathname = window.location.pathname;
    const filename = pathname.split("/").pop();

    return filename || "index.html";

}


function veloraActiveAttribute(url) {

    return veloraCurrentPage() === url
        ? 'aria-current="page"'
        : "";

}


/* 04. MEGA MENU GENERATOR
   ================================================== */

function veloraMegaMenu(menu) {

    const isActive = menu.pages.includes(
        veloraCurrentPage()
    );

    const groups = menu.groups.map(function(group) {

        const links = group.links.map(function(link) {

            return `
                <li>
                    <a href="${link[1]}"
                       ${veloraActiveAttribute(link[1])}>
                        ${link[0]}
                    </a>
                </li>
            `;

        }).join("");

        return `
            <div class="mega-menu-group">

                <h3 class="mega-menu-heading">
                    ${group.title}
                </h3>

                <ul class="mega-menu-links">
                    ${links}
                </ul>

            </div>
        `;

    }).join("");

    return `
        <li class="nav-item ${isActive ? "is-active" : ""}">

            <button
                type="button"
                class="nav-trigger"
                id="trigger-${menu.id}"
                aria-expanded="false"
                aria-controls="menu-${menu.id}"
            >

                <span>${menu.label}</span>

                ${veloraIcon("chevron-down", "icon-sm")}

            </button>

            <div
                class="mega-menu"
                id="menu-${menu.id}"
                aria-labelledby="trigger-${menu.id}"
                hidden
            >

                <div class="container mega-menu-inner">

                    <div class="mega-menu-columns">

                        ${groups}

                    </div>

                    <div class="mega-menu-promotion">

                        <img
                            src="${menu.promotion.image}"
                            alt="${menu.promotion.alt}"
                            loading="lazy"
                            class="mega-menu-image"
                        >

                        <div class="mega-menu-promotion-content">

                            <h3>${menu.promotion.title}</h3>

                            <p>${menu.promotion.description}</p>

                            <a href="${menu.promotion.url}"
                               class="mega-menu-promotion-link">

                                ${menu.promotion.label}

                                ${veloraIcon("arrow-right", "icon-sm")}

                            </a>

                        </div>

                    </div>

                </div>

            </div>

        </li>
    `;

}


/* 05. SHARED HEADER
   ================================================== */

function renderVeloraHeader() {

    const header = document.getElementById("site-header");

    if (!header) {
        return;
    }

    const navigation = veloraNavigation
        .map(veloraMegaMenu)
        .join("");

    header.innerHTML = `

        <!-- UTILITY NAVIGATION -->

        <div class="utility-bar">

            <div class="container utility-inner">

                <span class="utility-message">
                    Every Journey, Elevated.
                </span>

                <nav
                    class="utility-navigation"
                    aria-label="Utility navigation"
                >

                    <a href="help.html"
                       class="utility-link"
                       ${veloraActiveAttribute("help.html")}>

                        ${veloraIcon("headphones", "icon-sm")}

                        <span>Help &amp; Support</span>

                    </a>

                    <span class="utility-divider"
                          aria-hidden="true"></span>

                    <span class="utility-link locale-display">

                        ${veloraIcon("globe", "icon-sm")}

                        <span>EN / MYR</span>

                    </span>

                    <span class="utility-divider"
                          aria-hidden="true"></span>

                    <a href="login.html"
                       class="utility-link"
                       ${veloraActiveAttribute("login.html")}>

                        ${veloraIcon("user", "icon-sm")}

                        <span>Sign in</span>

                    </a>

                </nav>

            </div>

        </div>


        <!-- MAIN NAVIGATION -->

        <div class="main-header">

            <div class="container main-header-inner">

                <a
                    href="index.html"
                    class="brand-link"
                    aria-label="Velora Airways homepage"
                    ${veloraActiveAttribute("index.html")}
                >

                    <img
                        src="assets/logos/logo-primary.svg"
                        alt="Velora Airways"
                        class="header-logo"
                    >

                </a>

                <button
                    type="button"
                    class="mobile-menu-toggle"
                    id="mobile-menu-toggle"
                    aria-label="Open navigation"
                    aria-expanded="false"
                    aria-controls="primary-navigation"
                >

                    <span class="mobile-open-icon">
                        ${veloraIcon("menu")}
                    </span>

                    <span class="mobile-close-icon" hidden>
                        ${veloraIcon("x")}
                    </span>

                </button>

                <nav
                    class="primary-navigation"
                    id="primary-navigation"
                    aria-label="Main navigation"
                >

                    <ul class="nav-list">

                        ${navigation}

                    </ul>

                    <div class="mobile-utility">

                        <a href="help.html">
                            ${veloraIcon("headphones", "icon-sm")}
                            Help &amp; Support
                        </a>

                        <a href="login.html">
                            ${veloraIcon("user", "icon-sm")}
                            Sign in
                        </a>

                        <span>
                            ${veloraIcon("globe", "icon-sm")}
                            English / MYR
                        </span>

                    </div>

                </nav>

            </div>

        </div>

        <div class="navigation-backdrop"
             id="navigation-backdrop"
             hidden></div>

    `;

}


/* 06. FOOTER NAVIGATION DATA
   ================================================== */

const veloraFooterLinks = [

    {
        title: "Plan your journey",
        links: [
            ["Book a flight", "book.html"],
            ["Destinations", "destinations.html"],
            ["Special offers", "offers.html"],
            ["Route network", "route-network.html"],
            ["Fare types", "fare-types.html"]
        ]
    },

    {
        title: "Manage your trip",
        links: [
            ["Manage booking", "manage-booking.html"],
            ["Online check-in", "check-in.html"],
            ["Flight status", "flight-status.html"],
            ["Baggage allowance", "baggage.html"],
            ["Travel requirements", "travel-requirements.html"]
        ]
    },

    {
        title: "About Velora",
        links: [
            ["Our company", "about.html"],
            ["Our fleet", "fleet.html"],
            ["Velora Horizon", "horizon.html"],
            ["Sustainability", "sustainability.html"],
            ["Careers", "careers.html"]
        ]
    },

    {
        title: "Help & Support",
        links: [
            ["Help centre", "help.html"],
            ["Frequently asked questions", "faq.html"],
            ["Contact us", "contact.html"],
            ["Feedback", "feedback.html"],
            ["Accessibility", "accessibility.html"]
        ]
    }

];


const veloraLegalLinks = [

    ["Privacy policy", "privacy.html"],
    ["Terms of use", "terms.html"],
    ["Conditions of carriage", "conditions.html"],
    ["Sitemap", "sitemap.html"],
    ["Disclaimer & credits", "disclaimer.html"]

];


/* 07. SHARED FOOTER
   ================================================== */

function renderVeloraFooter() {

    const footer = document.getElementById("site-footer");

    if (!footer) {
        return;
    }

    const year = new Date().getFullYear();

    const columns = veloraFooterLinks.map(function(group) {

        const links = group.links.map(function(link) {

            return `
                <li>
                    <a href="${link[1]}"
                       ${veloraActiveAttribute(link[1])}>
                        ${link[0]}
                    </a>
                </li>
            `;

        }).join("");

        return `
            <div class="footer-column">

                <h2 class="footer-heading">
                    ${group.title}
                </h2>

                <ul class="footer-links">
                    ${links}
                </ul>

            </div>
        `;

    }).join("");


    const legalLinks = veloraLegalLinks.map(function(link) {

        return `
            <li>
                <a href="${link[1]}"
                   ${veloraActiveAttribute(link[1])}>
                    ${link[0]}
                </a>
            </li>
        `;

    }).join("");


    footer.innerHTML = `

        <!-- MAIN FOOTER -->

        <div class="footer-main">

            <div class="container">

                <div class="footer-brand-row">

                    <div class="footer-brand">

                        <a href="index.html"
                           aria-label="Velora Airways homepage">

                            <img
                                src="assets/logos/logo-white.svg"
                                alt="Velora Airways"
                                class="footer-logo"
                                loading="lazy"
                            >

                        </a>

                        <p class="footer-brand-description">

                            Connecting people, places and
                            extraordinary experiences.

                        </p>

                    </div>

                    <div class="footer-support">

                        <div class="footer-support-icon">
                            ${veloraIcon("headphones", "icon-lg")}
                        </div>

                        <div class="footer-support-content">

                            <h2>We're here to help.</h2>

                            <p>Find assistance for your journey.</p>

                            <a href="help.html">

                                Visit our help centre

                                ${veloraIcon("arrow-right", "icon-sm")}

                            </a>

                        </div>

                    </div>

                </div>


                <nav class="footer-navigation"
                     aria-label="Footer navigation">

                    ${columns}

                </nav>

            </div>

        </div>


        <!-- LEGAL FOOTER -->

        <div class="footer-bottom">

            <div class="container">

                <nav aria-label="Legal information">

                    <ul class="footer-legal-links">

                        ${legalLinks}

                    </ul>

                </nav>

                <div class="footer-copyright">

                    <p>

                        &copy; ${year} Velora Airways.
                        All rights reserved.

                    </p>

                    <span class="footer-locale">

                        ${veloraIcon("globe", "icon-sm")}

                        English / MYR

                    </span>

                </div>

                <div class="footer-disclaimer">

                    ${veloraIcon("info", "icon-sm")}

                    <p>

                        Velora Airways is a fictional airline
                        created for an academic website project.
                        Flights, fares, bookings and membership
                        services are simulated. Photographs are
                        illustrative and do not imply affiliation
                        with any real airline.

                        <a href="disclaimer.html">
                            Learn more.
                        </a>

                    </p>

                </div>

            </div>

        </div>

    `;

}


/* 08. COMPONENT INITIALISATION
   ================================================== */

function initialiseVeloraComponents() {

    renderVeloraHeader();
    renderVeloraFooter();

    document.dispatchEvent(
        new CustomEvent("velora:components-ready")
    );

}


if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initialiseVeloraComponents,
        { once: true }
    );

} else {

    initialiseVeloraComponents();

}


/* ==================================================
   END OF SHARED WEBSITE COMPONENTS
   VELORA AIRWAYS
   ================================================== */
