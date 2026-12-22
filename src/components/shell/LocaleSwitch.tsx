"use client";

import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { getPathname, usePathname } from "@/i18n/navigation";
import { changeLanguage } from "@/lib/languageChange";

export function LocaleSwitch() {
  const locale = useLocale();
  const t = useTranslations("nav");
  const router = useRouter();
  const pathname = usePathname();

  // The page's own address. next-intl's router would go through /en/…, a redirect.
  const addressIn = (next: "en" | "de") =>
    getPathname({ href: pathname, locale: next });

  const switchTo = (next: "en" | "de") => {
    if (next === locale) return;
    changeLanguage(next, () =>
      router.replace(addressIn(next), { scroll: false })
    );
  };

  // Fetched as the pointer arrives, so the click has nothing to wait for.
  const prepare = (next: "en" | "de") => {
    if (next !== locale) router.prefetch(addressIn(next));
  };

  return (
    <div
      className="flex items-center gap-1 text-meta"
      role="group"
      aria-label={t("language")}
    >
      {(["en", "de"] as const).map((l, i) => (
        <span key={l} className="flex items-center gap-1">
          {i > 0 && <span className="text-text-3/50">/</span>}
          <button
            onClick={() => switchTo(l)}
            onPointerEnter={() => prepare(l)}
            onFocus={() => prepare(l)}
            aria-current={locale === l ? "true" : undefined}
            className={
              locale === l
                ? "text-text-1"
                : "text-text-3 transition-colors duration-300 hover:text-text-2"
            }
          >
            {l.toUpperCase()}
          </button>
        </span>
      ))}
    </div>
  );
}
