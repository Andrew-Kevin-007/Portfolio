import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Reveal } from "@/components/motion/Reveal";
import { LATEST } from "@/content/latest";

const rowClassName =
  "group flex flex-col gap-2 border-t border-hairline py-6 transition-colors duration-300 hover:border-hairline-strong sm:flex-row sm:items-baseline sm:gap-10";

/** Featured — what is new, as a short dated list: one line, one link each. */
export async function Featured() {
  const t = await getTranslations("home");
  const monthLabel = new Intl.DateTimeFormat(await getLocale(), {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });

  return (
    <section>
      <div className="container-column py-28 sm:py-36">
        <Reveal>
          <h2 className="text-heading text-text-1">
            {t("featuredTitle")}
            <span className="text-text-3">.</span>
          </h2>
        </Reveal>

        <div className="mt-10">
          {LATEST.map(({ key, month, href }, i) => {
            const content = (
              <>
                <span className="shrink-0 text-monosm text-text-3 sm:w-24">
                  {month ? monthLabel.format(new Date(`${month}-01`)) : t("latest.article")}
                </span>
                <span className="text-bodylg text-text-1 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1.5">
                  {t(`latest.${key}`)}
                </span>
              </>
            );
            return (
              <Reveal key={key} delay={i * 0.05}>
                {href.startsWith("/") ? (
                  <Link href={href} className={rowClassName}>
                    {content}
                  </Link>
                ) : (
                  <a href={href} target="_blank" rel="noopener noreferrer" className={rowClassName}>
                    {content}
                  </a>
                )}
              </Reveal>
            );
          })}
          <div className="border-t border-hairline" />
        </div>

        <Reveal>
          <Link
            href="/work"
            className="mt-8 inline-block text-monosm text-text-3 transition-colors duration-300 hover:text-text-1"
          >
            {t("moreWork")}
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
