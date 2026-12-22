"use client";

import type { MouseEvent } from "react";
import { useTranslations } from "next-intl";

type Theme = "light" | "dark";

/** The latest change of light, so an interrupted one does not clean up after its successor. */
let current: ViewTransition | undefined;

/**
 * Daylight comes from the button: turning light, it spreads out of the sun
 * over the dark page; turning dark, it draws back in and the night is already
 * there underneath. Browsers without view transitions, and readers who prefer
 * reduced motion, get the plain change.
 */
function changeLight(next: Theme, button: HTMLElement) {
  const root = document.documentElement;
  const apply = () => {
    root.dataset.theme = next;
  };
  if (
    !document.startViewTransition ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    return apply();

  const box = button.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  // To the farthest corner, and past it by the soft edge (the outer 8%, globals.css).
  const reach =
    Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    ) / 0.9;
  root.style.setProperty("--sun", `${x}px ${y}px`);

  // Both themes must be at full strength at once: hold the pages' own colour fades (globals.css).
  root.toggleAttribute("data-theme-shift", true);
  const transition = document.startViewTransition(apply);
  current = transition;
  let spread: Animation | undefined;
  transition.ready
    .then(() => {
      spread = root.animate(
        { "--daylight": next === "light" ? ["0px", `${reach}px`] : [`${reach}px`, "0px"] },
        {
          duration: 850,
          easing: "cubic-bezier(0.5, 0, 0.2, 1)",
          fill: "both",
          pseudoElement: "::view-transition-new(root)",
        }
      );
    })
    .catch(() => {
      // skipped (a hidden tab, or a second click): the theme itself has still changed
    });
  void transition.finished.finally(() => {
    // it outlives the snapshots it was drawn on, and would clip the next change
    spread?.cancel();
    if (current !== transition) return;
    root.toggleAttribute("data-theme-shift", false);
    root.style.removeProperty("--sun");
  });
}

/**
 * The theme lives in one place, <html data-theme>, which the head script sets
 * before paint. The icon is drawn from that attribute in CSS (.theme-icon in
 * globals.css), so it is right on the first frame and every toggle on the page
 * stays in step without state.
 */
export function ThemeToggle() {
  const t = useTranslations("nav");

  const toggle = (e: MouseEvent<HTMLButtonElement>) => {
    const next: Theme =
      document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    changeLight(next, e.currentTarget);
    try {
      localStorage.setItem("theme", next);
    } catch {}
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={t("theme")}
      className="flex h-6 w-6 items-center justify-center text-text-3 transition-colors duration-300 hover:text-text-1"
    >
      <svg
        className="theme-icon"
        width="15"
        height="15"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        <circle className="theme-icon__disc" cx="12" cy="12" r="4.5" />
        <path
          className="theme-icon__rays"
          d="M12 2.5v2.4M12 19.1v2.4M21.5 12h-2.4M4.9 12H2.5M18.4 5.6l-1.7 1.7M7.3 16.7l-1.7 1.7M18.4 18.4l-1.7-1.7M7.3 7.3 5.6 5.6"
        />
        <path
          className="theme-icon__moon"
          d="M20.5 14.7A8.5 8.5 0 1 1 9.3 3.5a7 7 0 0 0 11.2 11.2Z"
        />
      </svg>
    </button>
  );
}
