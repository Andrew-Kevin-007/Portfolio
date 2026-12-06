import { getTranslations } from "next-intl/server";

export async function LanguageNote({
  locale,
  section,
}: {
  locale: string;
  section: "research" | "writing";
}) {
  if (locale === "en") return null;
  const t = await getTranslations({ locale, namespace: "languageNotes" });
  return (
    <p lang={locale} className="mt-3 text-monosm text-text-3">
      {t(section)}
    </p>
  );
}
