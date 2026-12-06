"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { EMAIL } from "@/content/site";
import { Link } from "@/i18n/navigation";

function maskEmail(email: string): string {
  const [local, domain] = email.split("@");
  return `${local.slice(0, 4)}${"*".repeat(6)}@${domain}`;
}

export function EmailCopy() {
  const t = useTranslations("aboutPage");
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  const copied = status === "copied";

  useEffect(() => {
    if (!copied) return;
    const timeout = window.setTimeout(() => setStatus("idle"), 1800);
    return () => window.clearTimeout(timeout);
  }, [copied]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-4">
      <span className="text-bodylg text-text-1">{maskEmail(EMAIL)}</span>
      <button type="button" onClick={handleCopy} className="pill shrink-0">
        {copied ? (
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
            <path
              d="M2.5 7.3L5.4 10.2L11.5 3.8"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        ) : (
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
            <rect
              x="4.5"
              y="4.5"
              width="7"
              height="8"
              rx="1"
              stroke="currentColor"
              strokeWidth="1.1"
            />
            <path
              d="M2.5 9.5V2.5a1 1 0 0 1 1-1H9"
              stroke="currentColor"
              strokeWidth="1.1"
              strokeLinecap="round"
            />
          </svg>
        )}
        {copied ? t("copied") : t("copyToClipboard")}
      </button>
      <p role="status" className={status === "failed" ? "basis-full text-meta text-text-2" : "sr-only"}>
        {status === "failed" ? t.rich("copyFailed", {
          contact: (label) => (
            <Link href="/contact" className="underline underline-offset-4">{label}</Link>
          ),
        }) : copied && t("copied")}
      </p>
    </div>
  );
}
