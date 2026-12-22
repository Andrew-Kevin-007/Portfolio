"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { Magnetic } from "@/components/motion/Magnetic";
import { LocaleSwitch } from "./LocaleSwitch";
import { ThemeToggle } from "./ThemeToggle";
import { NAME } from "@/content/site";

const LINKS = [
  { href: "/work", key: "work" },
  { href: "/research", key: "research" },
  { href: "/writing", key: "writing" },
  { href: "/about", key: "about" },
  { href: "/contact", key: "contact" },
] as const;

const [FIRST_NAME, LAST_NAME] = NAME.split(" ");

/** How far the last name glides to take the first one's place, in whole device pixels so it lands sharp. */
function measureGlide(firstName: HTMLElement | null) {
  if (!firstName) return;
  const width = firstName.getBoundingClientRect().width;
  const glide = Math.round(width * devicePixelRatio) / devicePixelRatio;
  firstName.parentElement?.style.setProperty("--glide", `${-glide}px`);
}

export function Nav() {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const [hidden, setHidden] = useState(false);
  const [away, setAway] = useState(false);
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const firstName = useRef<HTMLSpanElement>(null);
  const lastY = useRef(0);

  // A language change draws the bar partway down the page: the name is short from its first frame.
  useLayoutEffect(() => setAway(window.scrollY > 140), []);

  // The links leave on scroll down and return on scroll up; the name stays. It
  // shortens as they first leave and is full again only at the top of the page.
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      if (y > lastY.current && y > 140) setHidden(true);
      else setHidden(false);
      setAway((was) => y > 140 || (was && y > 24));
      lastY.current = y;
    };
    lastY.current = window.scrollY;
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const measure = () => measureGlide(firstName.current);
    measure();
    void document.fonts.ready.then(measure);
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  // Close the overlay on navigation + lock scroll while open
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;

    const desktop = window.matchMedia("(min-width: 48rem)");
    const closeOnDesktop = () => {
      if (desktop.matches) setOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        menuButton.current?.focus();
      }
    };
    const behind = [
      document.getElementById("main"),
      document.querySelector("footer"),
    ];
    window.__lenis?.stop();
    document.documentElement.style.overflow = "hidden";
    behind.forEach((el) => el && (el.inert = true));
    document.addEventListener("keydown", closeOnEscape);
    desktop.addEventListener("change", closeOnDesktop);
    closeOnDesktop();
    return () => {
      document.removeEventListener("keydown", closeOnEscape);
      desktop.removeEventListener("change", closeOnDesktop);
      window.__lenis?.start();
      document.documentElement.style.overflow = "";
      behind.forEach((el) => el && (el.inert = false));
    };
  }, [open]);

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(href + "/");

  return (
    <>
      <header
        onFocusCapture={() => setHidden(false)}
        data-hidden={(hidden && !open) || undefined}
        data-away={away || undefined}
        className="site-bar pointer-events-none fixed inset-x-0 top-0 z-40"
      >
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-6 lg:px-10">
          <Link
            href="/"
            onNavigate={() => setOpen(false)}
            className="pointer-events-auto text-body text-text-1 transition-opacity duration-300 hover:opacity-70"
            aria-label={t("home")}
          >
            <span ref={firstName} className="site-bar__first-name">
              {FIRST_NAME}{" "}
            </span>
            <span className="site-bar__last-name">
              {LAST_NAME}
              <span className="text-text-3">.</span>
            </span>
          </Link>

          {/* Desktop */}
          <nav className="site-bar__links pointer-events-auto hidden items-center gap-7 md:flex" aria-label="Primary">
            {LINKS.map(({ href, key }) => (
              <Magnetic key={key}>
                <Link
                  href={href}
                  aria-current={isActive(href) ? "page" : undefined}
                  className={`text-[0.95rem] leading-normal transition-colors duration-300 ${
                    isActive(href)
                      ? "text-text-1"
                      : "text-text-3 hover:text-text-1"
                  }`}
                >
                  {t(key)}
                </Link>
              </Magnetic>
            ))}
            <span className="mx-1 h-3.5 w-px bg-hairline-strong" aria-hidden />
            <LocaleSwitch />
            <ThemeToggle />
          </nav>

          {/* Mobile trigger */}
          <div className="site-bar__links pointer-events-auto flex items-center gap-3 md:hidden">
            <button
              ref={menuButton}
              onClick={() => setOpen((v) => !v)}
              aria-controls="mobile-menu"
              aria-expanded={open}
              aria-label={open ? t("close") : t("menu")}
              className="flex h-9 w-9 flex-col items-center justify-center gap-[5px]"
            >
              <span
                className="block h-px w-5 bg-text-1 transition-transform duration-[400ms] ease-[cubic-bezier(0.16,1,0.3,1)]"
                style={{
                  transform: open ? "translateY(3px) rotate(45deg)" : "none",
                }}
              />
              <span
                className="block h-px w-5 bg-text-1 transition-transform duration-[400ms] ease-[cubic-bezier(0.16,1,0.3,1)]"
                style={{
                  transform: open ? "translateY(-3px) rotate(-45deg)" : "none",
                }}
              />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile overlay */}
      <div
        id="mobile-menu"
        inert={!open}
        className="fixed inset-0 z-30 flex flex-col justify-center bg-bg px-8 transition-opacity duration-[400ms] md:hidden"
        style={{
          opacity: open ? 1 : 0,
          pointerEvents: open ? "auto" : "none",
        }}
        aria-hidden={!open}
      >
        <nav className="flex flex-col gap-5" aria-label="Mobile">
          {LINKS.map(({ href, key }, i) => (
            <span key={key} className="line-mask">
              <span
                style={{
                  animationPlayState: open ? "running" : "paused",
                  ["--line-delay" as string]: `${80 + i * 55}ms`,
                }}
              >
                <Link
                  href={href}
                  onNavigate={() => setOpen(false)}
                  aria-current={isActive(href) ? "page" : undefined}
                  className={`text-heading ${
                    isActive(href) ? "text-text-1" : "text-text-2"
                  }`}
                >
                  {t(key)}
                </Link>
              </span>
            </span>
          ))}
        </nav>
        <div className="mt-12 flex items-center gap-6">
          <LocaleSwitch />
          <ThemeToggle />
        </div>
      </div>
    </>
  );
}
