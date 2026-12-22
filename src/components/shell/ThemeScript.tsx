"use client";

import { useLayoutEffect } from "react";

// The reader's own choice, else the system's. Runs before paint, so the right theme is there on the first frame.
const THEME_INIT = `(function(){try{var t=localStorage.getItem('theme');if(t!=='light'&&t!=='dark'){t=window.matchMedia('(prefers-color-scheme: light)').matches?'light':'dark';}document.documentElement.setAttribute('data-theme',t);}catch(e){}})();`;

/** The last theme on screen: a language change rebuilds <html> with its default one. */
let shown: string | undefined;

/**
 * Sets the theme while the HTML is being parsed. Only that first copy may run:
 * when React draws the layout again in the browser (a language change) the
 * script is plain text, and the theme is carried over here instead.
 */
export function ThemeScript() {
  useLayoutEffect(() => {
    const root = document.documentElement;
    if (shown) root.dataset.theme = shown;
    return () => {
      shown = root.dataset.theme;
    };
  }, []);

  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: THEME_INIT }}
    />
  );
}
