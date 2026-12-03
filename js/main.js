
/* ==================================================
   VELORA AIRWAYS
   Every Journey, Elevated.
   Global JavaScript Controller
   ================================================== */

"use strict";


/* 01. NAVIGATION INITIALISATION
   ================================================== */

function initialiseVeloraNavigation() {

    const header = document.getElementById("site-header");

    const navigation = document.getElementById(
        "primary-navigation"
    );

    const mobileToggle = document.getElementById(
        "mobile-menu-toggle"
    );

    const backdrop = document.getElementById(
        "navigation-backdrop"
    );

    const triggers = document.querySelectorAll(
        ".nav-trigger"
    );


    /* Prevent initialisation before components exist */

    if (
        !header ||
        !navigation ||
        !mobileToggle ||
        !backdrop ||
        !triggers.length
    ) {
        return;
    }


    /* Prevent duplicate event listeners */

    if (header.dataset.navigationReady === "true") {
        return;
    }

    header.dataset.navigationReady = "true";


    /* Navigation settings */

    const mobileBreakpoint = window.matchMedia(
        "(max-width: 1024px)"
    );

    const mobileOpenIcon = mobileToggle.querySelector(
        ".mobile-open-icon"
    );

    const mobileCloseIcon = mobileToggle.querySelector(
        ".mobile-close-icon"
    );

    let activeTrigger = null;
    let mobileMenuOpen = false;


/* 02. MEGA MENU CONTROLS
   ================================================== */

    function getMenu(trigger) {

        if (!trigger) {
            return null;
        }

        return document.getElementById(
            trigger.getAttribute("aria-controls")
        );

    }


    function closeMegaMenu(restoreFocus = false) {

        if (!activeTrigger) {
            return;
        }

        const previousTrigger = activeTrigger;
        const menu = getMenu(previousTrigger);

        previousTrigger.setAttribute(
            "aria-expanded",
            "false"
        );

        if (menu) {
            menu.hidden = true;
        }

        activeTrigger = null;

        header.classList.remove("has-open-menu");

        backdrop.hidden = true;

        if (restoreFocus) {
            previousTrigger.focus();
        }

    }


    function openMegaMenu(trigger) {

        const menu = getMenu(trigger);

        if (!menu) {
            return;
        }

        closeMegaMenu();

        trigger.setAttribute(
            "aria-expanded",
            "true"
        );

        menu.hidden = false;

        activeTrigger = trigger;

        header.classList.add("has-open-menu");

        if (!mobileBreakpoint.matches) {

            backdrop.hidden = false;

        } else {

            backdrop.hidden = true;

        }

    }


    function toggleMegaMenu(trigger) {

        const isExpanded = trigger.getAttribute(
            "aria-expanded"
        ) === "true";

        if (isExpanded) {

            closeMegaMenu();

        } else {

            openMegaMenu(trigger);

        }

    }


/* 03. MOBILE MENU CONTROLS
   ================================================== */

    function openMobileMenu() {

        if (!mobileBreakpoint.matches) {
            return;
        }

        mobileMenuOpen = true;

        mobileToggle.setAttribute(
            "aria-expanded",
            "true"
        );

        mobileToggle.setAttribute(
            "aria-label",
            "Close navigation"
        );

        navigation.classList.add("is-open");

        header.classList.add("mobile-menu-open");

        document.body.classList.add(
            "navigation-open"
        );

        if (mobileOpenIcon) {
            mobileOpenIcon.hidden = true;
        }

        if (mobileCloseIcon) {
            mobileCloseIcon.hidden = false;
        }

    }


    function closeMobileMenu(restoreFocus = false) {

        closeMegaMenu();

        mobileMenuOpen = false;

        mobileToggle.setAttribute(
            "aria-expanded",
            "false"
        );

        mobileToggle.setAttribute(
            "aria-label",
            "Open navigation"
        );

        navigation.classList.remove("is-open");

        header.classList.remove("mobile-menu-open");

        document.body.classList.remove(
            "navigation-open"
        );

        if (mobileOpenIcon) {
            mobileOpenIcon.hidden = false;
        }

        if (mobileCloseIcon) {
            mobileCloseIcon.hidden = true;
        }

        if (
            restoreFocus &&
            mobileBreakpoint.matches
        ) {
            mobileToggle.focus();
        }

    }


    function toggleMobileMenu() {

        if (mobileMenuOpen) {

            closeMobileMenu();

        } else {

            openMobileMenu();

        }

    }


/* 04. CLICK INTERACTIONS
   ================================================== */

    triggers.forEach(function(trigger) {

        trigger.addEventListener(
            "click",
            function() {

                toggleMegaMenu(trigger);

            }
        );

    });


    mobileToggle.addEventListener(
        "click",
        toggleMobileMenu
    );


    backdrop.addEventListener(
        "click",
        function() {

            closeMegaMenu(true);

        }
    );


    document.addEventListener(
        "click",
        function(event) {

            if (!header.contains(event.target)) {

                if (mobileMenuOpen) {

                    closeMobileMenu();

                } else {

                    closeMegaMenu();

                }

            }

        }
    );


/* 05. KEYBOARD NAVIGATION
   ================================================== */

    triggers.forEach(function(trigger, index) {

        trigger.addEventListener(
            "keydown",
            function(event) {

                if (mobileBreakpoint.matches) {
                    return;
                }


                /* Move to the next navigation category */

                if (event.key === "ArrowRight") {

                    event.preventDefault();

                    const nextIndex =
                        (index + 1) % triggers.length;

                    closeMegaMenu();

                    triggers[nextIndex].focus();

                }


                /* Move to the previous category */

                if (event.key === "ArrowLeft") {

                    event.preventDefault();

                    const previousIndex =
                        (index - 1 + triggers.length)
                        % triggers.length;

                    closeMegaMenu();

                    triggers[previousIndex].focus();

                }


                /* Open menu and focus its first link */

                if (event.key === "ArrowDown") {

                    event.preventDefault();

                    openMegaMenu(trigger);

                    const menu = getMenu(trigger);

                    const firstLink = menu
                        ? menu.querySelector("a[href]")
                        : null;

                    if (firstLink) {
                        firstLink.focus();
                    }

                }


                /* Move to the first category */

                if (event.key === "Home") {

                    event.preventDefault();

                    closeMegaMenu();

                    triggers[0].focus();

                }


                /* Move to the final category */

                if (event.key === "End") {

                    event.preventDefault();

                    closeMegaMenu();

                    triggers[
                        triggers.length - 1
                    ].focus();

                }

            }
        );

    });


    /* Escape key support */

    document.addEventListener(
        "keydown",
        function(event) {

            if (event.key !== "Escape") {
                return;
            }

            if (activeTrigger) {

                event.preventDefault();

                closeMegaMenu(true);

                return;

            }

            if (mobileMenuOpen) {

                event.preventDefault();

                closeMobileMenu(true);

            }

        }
    );


/* 06. FOCUS MANAGEMENT
   ================================================== */

    header.addEventListener(
        "focusout",
        function(event) {

            const nextElement = event.relatedTarget;

            if (!nextElement) {
                return;
            }


            /* Close navigation when focus leaves header */

            if (!header.contains(nextElement)) {

                if (mobileMenuOpen) {

                    closeMobileMenu();

                } else {

                    closeMegaMenu();

                }

                return;

            }


            /* Close desktop dropdown when focus
               moves outside the active category */

            if (
                activeTrigger &&
                !mobileBreakpoint.matches
            ) {

                const activeItem =
                    activeTrigger.closest(".nav-item");

                if (
                    activeItem &&
                    !activeItem.contains(nextElement)
                ) {

                    closeMegaMenu();

                }

            }

        }
    );


/* 07. NAVIGATION LINK HANDLING
   ================================================== */

    navigation.addEventListener(
        "click",
        function(event) {

            const link = event.target.closest(
                "a[href]"
            );

            if (!link) {
                return;
            }

            if (
                event.ctrlKey ||
                event.metaKey ||
                event.shiftKey ||
                event.altKey
            ) {
                return;
            }

            if (mobileMenuOpen) {

                closeMobileMenu();

            } else {

                closeMegaMenu();

            }

        }
    );


/* 08. RESPONSIVE NAVIGATION RESET
   ================================================== */

    function handleBreakpointChange() {

        const focusedElement = document.activeElement;

        const focusInsideNavigation =
            navigation.contains(focusedElement);

        const focusOnToggle =
            focusedElement === mobileToggle;

        closeMobileMenu();

        if (
            mobileBreakpoint.matches &&
            focusInsideNavigation
        ) {

            mobileToggle.focus();

        } else if (
            !mobileBreakpoint.matches &&
            (focusOnToggle || focusInsideNavigation)
        ) {

            triggers[0].focus();

        }

    }


    mobileBreakpoint.addEventListener(
        "change",
        handleBreakpointChange
    );


/* 09. INITIAL NAVIGATION STATE
   ================================================== */

    closeMobileMenu();

}


/* 10. GLOBAL INITIALISATION
   ================================================== */

function initialiseVeloraWebsite() {

    initialiseVeloraNavigation();

}


/* Wait for shared header and footer components */

document.addEventListener(
    "velora:components-ready",
    initialiseVeloraWebsite
);


/* Support components that have already loaded */

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initialiseVeloraWebsite,
        { once: true }
    );

} else {

    initialiseVeloraWebsite();

}


/* ==================================================
   END OF GLOBAL JAVASCRIPT CONTROLLER
   VELORA AIRWAYS
   ================================================== */
