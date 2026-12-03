
/* ==================================================
   VELORA AIRWAYS
   Every Journey, Elevated.
   Homepage JavaScript
   ================================================== */

"use strict";

document.addEventListener("DOMContentLoaded", function () {

    initialiseHeroSlideshow();
    initialiseBookingTabs();

});


/* 01. HERO SLIDESHOW
   ================================================== */

function initialiseHeroSlideshow() {

    const hero = document.getElementById("home-hero");

    if (!hero) return;

    const slides = Array.from(
        hero.querySelectorAll(".hero-slide")
    );

    const indicators = Array.from(
        hero.querySelectorAll(".hero-indicator")
    );

    const previousButton =
        document.getElementById("hero-previous");

    const nextButton =
        document.getElementById("hero-next");

    const pauseButton =
        document.getElementById("hero-pause");

    const controls =
        hero.querySelector(".hero-controls");

    if (slides.length === 0) return;


    /* Slideshow configuration */

    const slideInterval = 7000;

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    let currentSlide = 0;
    let slideshowTimer = null;
    let isPaused = reducedMotion.matches;
    let isHovered = false;
    let hasFocus = false;


    /* Display selected slide */

    function showSlide(index) {

        currentSlide =
            (index + slides.length) % slides.length;

        slides.forEach(function (slide, slideIndex) {

            const isActive =
                slideIndex === currentSlide;

            slide.classList.toggle(
                "is-active",
                isActive
            );

            slide.hidden = !isActive;

            slide.setAttribute(
                "aria-hidden",
                String(!isActive)
            );

            if (
                isActive &&
                !reducedMotion.matches &&
                typeof slide.animate === "function"
            ) {

                slide.animate(
                    [
                        { opacity: 0 },
                        { opacity: 1 }
                    ],
                    {
                        duration: 700,
                        easing: "ease"
                    }
                );

            }

        });

        indicators.forEach(function (indicator, index) {

            const isActive =
                index === currentSlide;

            indicator.classList.toggle(
                "is-active",
                isActive
            );

            indicator.setAttribute(
                "aria-current",
                String(isActive)
            );

        });

    }


    /* Previous slide */

    function previousSlide() {

        showSlide(currentSlide - 1);

    }


    /* Next slide */

    function nextSlide() {

        showSlide(currentSlide + 1);

    }


    /* Stop automatic slideshow */

    function stopSlideshow() {

        if (slideshowTimer !== null) {

            window.clearInterval(slideshowTimer);

            slideshowTimer = null;

        }

    }


    /* Start automatic slideshow */

    function startSlideshow() {

        stopSlideshow();

        if (
            isPaused ||
            isHovered ||
            hasFocus ||
            document.hidden ||
            slides.length < 2
        ) {

            return;

        }

        slideshowTimer = window.setInterval(
            nextSlide,
            slideInterval
        );

    }


    /* Update pause/play button */

    function updatePauseButton() {

        if (!pauseButton) return;

        if (isPaused) {

            pauseButton.setAttribute(
                "aria-label",
                "Play slideshow"
            );

            pauseButton.title = "Play slideshow";

            pauseButton.innerHTML = `
                <svg viewBox="0 0 24 24"
                     class="icon"
                     fill="none"
                     stroke="currentColor"
                     stroke-width="2"
                     stroke-linecap="round"
                     stroke-linejoin="round"
                     aria-hidden="true">

                    <path d="m8 5 12 7-12 7z"/>

                </svg>
            `;

        } else {

            pauseButton.setAttribute(
                "aria-label",
                "Pause slideshow"
            );

            pauseButton.title = "Pause slideshow";

            pauseButton.innerHTML = `
                <svg viewBox="0 0 24 24"
                     class="icon"
                     fill="none"
                     stroke="currentColor"
                     stroke-width="2"
                     stroke-linecap="round"
                     aria-hidden="true">

                    <path d="M9 5v14M15 5v14"/>

                </svg>
            `;

        }

    }


    /* Manual previous button */

    if (previousButton) {

        previousButton.addEventListener(
            "click",
            function () {

                previousSlide();
                startSlideshow();

            }
        );

    }


    /* Manual next button */

    if (nextButton) {

        nextButton.addEventListener(
            "click",
            function () {

                nextSlide();
                startSlideshow();

            }
        );

    }


    /* Slide indicators */

    indicators.forEach(function (indicator, index) {

        indicator.addEventListener(
            "click",
            function () {

                showSlide(index);
                startSlideshow();

            }
        );

    });


    /* Pause and play */

    if (pauseButton) {

        pauseButton.addEventListener(
            "click",
            function () {

                isPaused = !isPaused;

                updatePauseButton();

                if (isPaused) {

                    stopSlideshow();

                } else {

                    startSlideshow();

                }

            }
        );

    }


    /* Pause when mouse enters slideshow */

    hero.addEventListener(
        "mouseenter",
        function () {

            isHovered = true;
            stopSlideshow();

        }
    );


    /* Resume when mouse leaves slideshow */

    hero.addEventListener(
        "mouseleave",
        function () {

            isHovered = false;
            startSlideshow();

        }
    );


    /* Pause while keyboard focus is inside hero */

    hero.addEventListener(
        "focusin",
        function () {

            hasFocus = true;
            stopSlideshow();

        }
    );

    hero.addEventListener(
        "focusout",
        function (event) {

            if (!hero.contains(event.relatedTarget)) {

                hasFocus = false;
                startSlideshow();

            }

        }
    );


    /* Keyboard slide navigation */

    if (controls) {

        controls.addEventListener(
            "keydown",
            function (event) {

                switch (event.key) {

                    case "ArrowLeft":

                        event.preventDefault();
                        previousSlide();
                        startSlideshow();

                        break;

                    case "ArrowRight":

                        event.preventDefault();
                        nextSlide();
                        startSlideshow();

                        break;

                    case "Home":

                        event.preventDefault();
                        showSlide(0);
                        startSlideshow();

                        break;

                    case "End":

                        event.preventDefault();
                        showSlide(slides.length - 1);
                        startSlideshow();

                        break;

                }

            }
        );

    }


    /* Pause when browser tab is inactive */

    document.addEventListener(
        "visibilitychange",
        function () {

            if (document.hidden) {

                stopSlideshow();

            } else {

                startSlideshow();

            }

        }
    );


    /* Respond to reduced motion preferences */

    reducedMotion.addEventListener(
        "change",
        function (event) {

            if (event.matches) {

                isPaused = true;
                stopSlideshow();

            }

            updatePauseButton();

        }
    );


    /* Initialise slideshow */

    showSlide(0);
    updatePauseButton();
    startSlideshow();

}


/* 02. BOOKING TABS
   ================================================== */

function initialiseBookingTabs() {

    const widgets = document.querySelectorAll(
        ".booking-widget"
    );

    widgets.forEach(function (widget) {

        const tabs = Array.from(
            widget.querySelectorAll(".booking-tab")
        );

        const panels = Array.from(
            widget.querySelectorAll(".booking-panel")
        );

        if (tabs.length === 0) return;


        /* Activate selected tab */

        function activateTab(tab, moveFocus = false) {

            const targetPanelId =
                tab.getAttribute("aria-controls");

            tabs.forEach(function (item) {

                const isActive = item === tab;

                item.classList.toggle(
                    "is-active",
                    isActive
                );

                item.setAttribute(
                    "aria-selected",
                    String(isActive)
                );

                item.tabIndex =
                    isActive ? 0 : -1;

            });

            panels.forEach(function (panel) {

                const isActive =
                    panel.id === targetPanelId;

                panel.hidden = !isActive;

            });

            if (moveFocus) {

                tab.focus();

            }

        }


        /* Mouse and touch interaction */

        tabs.forEach(function (tab) {

            tab.addEventListener(
                "click",
                function () {

                    activateTab(tab);

                }
            );

        });


        /* Accessible keyboard navigation */

        tabs.forEach(function (tab, index) {

            tab.addEventListener(
                "keydown",
                function (event) {

                    let nextIndex = index;

                    switch (event.key) {

                        case "ArrowRight":

                            nextIndex =
                                (index + 1) % tabs.length;

                            break;

                        case "ArrowLeft":

                            nextIndex =
                                (index - 1 + tabs.length)
                                % tabs.length;

                            break;

                        case "Home":

                            nextIndex = 0;

                            break;

                        case "End":

                            nextIndex = tabs.length - 1;

                            break;

                        default:

                            return;

                    }

                    event.preventDefault();

                    activateTab(
                        tabs[nextIndex],
                        true
                    );

                }
            );

        });


        /* Initialise active booking tab */

        const initialTab =
            tabs.find(function (tab) {

                return tab.getAttribute(
                    "aria-selected"
                ) === "true";

            }) || tabs[0];

        activateTab(initialTab);

    });

}


/* ==================================================
   END OF HOMEPAGE JAVASCRIPT
   VELORA AIRWAYS
   ================================================== */
