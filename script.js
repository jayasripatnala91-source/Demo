"use strict";

/* =========================
   Theme toggle
========================= */

const root = document.documentElement;
const themeToggle = document.getElementById("theme-toggle");
const themeStorageKey = "portfolio-theme";

function updateThemeButton() {
    if (!themeToggle) {
        return;
    }

    const isDark = root.getAttribute("data-theme") === "dark";

    themeToggle.textContent = isDark ? "Light mode" : "Dark mode";

    themeToggle.setAttribute(
        "aria-label",
        isDark ? "Switch to light mode" : "Switch to dark mode"
    );

    themeToggle.setAttribute(
        "aria-pressed",
        String(isDark)
    );
}

function setTheme(theme, remember = true) {
    if (theme !== "light" && theme !== "dark") {
        return;
    }

    root.setAttribute("data-theme", theme);

    if (remember) {
        try {
            localStorage.setItem(themeStorageKey, theme);
        } catch (error) {
            // The theme still works if browser storage is unavailable.
        }
    }

    updateThemeButton();
}

if (themeToggle) {
    themeToggle.addEventListener("click", function () {
        const currentTheme = root.getAttribute("data-theme");
        const nextTheme = currentTheme === "dark" ? "light" : "dark";

        setTheme(nextTheme);
    });
}

updateThemeButton();

/* =========================
   System theme preference
========================= */

const systemThemeQuery = window.matchMedia(
    "(prefers-color-scheme: dark)"
);

function handleSystemThemeChange(event) {
    let savedTheme = null;

    try {
        savedTheme = localStorage.getItem(themeStorageKey);
    } catch (error) {
        savedTheme = null;
    }

    if (savedTheme !== "light" && savedTheme !== "dark") {
        setTheme(event.matches ? "dark" : "light", false);
    }
}

if (typeof systemThemeQuery.addEventListener === "function") {
    systemThemeQuery.addEventListener(
        "change",
        handleSystemThemeChange
    );
}

/* =========================
   Scroll fade-in
========================= */

const motionPreference = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
);

const revealElements = document.querySelectorAll(".reveal");

let revealObserver = null;

function showAllRevealElements() {
    revealElements.forEach(function (element) {
        element.classList.remove("is-pending");
        element.classList.add("is-visible");
    });

    if (revealObserver) {
        revealObserver.disconnect();
        revealObserver = null;
    }
}

function initializeScrollFade() {
    if (
        motionPreference.matches ||
        !("IntersectionObserver" in window)
    ) {
        showAllRevealElements();
        return;
    }

    revealObserver = new IntersectionObserver(
        function (entries, observer) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.remove("is-pending");
                    entry.target.classList.add("is-visible");

                    observer.unobserve(entry.target);
                }
            });
        },
        {
            root: null,
            rootMargin: "0px 0px -30px 0px",
            threshold: 0.08
        }
    );

    revealElements.forEach(function (element) {
        const bounds = element.getBoundingClientRect();

        if (bounds.top < window.innerHeight) {
            element.classList.add("is-visible");
            return;
        }

        element.classList.add("is-pending");
        revealObserver.observe(element);
    });
}

initializeScrollFade();

/* =========================
   Reduced motion changes
========================= */

function handleMotionPreferenceChange(event) {
    if (event.matches) {
        showAllRevealElements();
    }
}

if (typeof motionPreference.addEventListener === "function") {
    motionPreference.addEventListener(
        "change",
        handleMotionPreferenceChange
    );
}

/* =========================
   Keyboard accessibility
========================= */

document.addEventListener("focusin", function (event) {
    const focusedElement = event.target;

    if (!(focusedElement instanceof Element)) {
        return;
    }

    const hiddenReveal = focusedElement.closest(".is-pending");

    if (hiddenReveal) {
        hiddenReveal.classList.remove("is-pending");
        hiddenReveal.classList.add("is-visible");

        if (revealObserver) {
            revealObserver.unobserve(hiddenReveal);
        }
    }
});