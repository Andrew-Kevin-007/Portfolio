import { getLocale, getTranslations } from "next-intl/server";
import { Parallax } from "@/components/studio/Parallax";
import { SocialIcons } from "@/components/shell/SocialIcons";
import { cvLinks } from "@/content/site";

const enter = (delay: number) => ({
  animation: "page-in 0.9s cubic-bezier(0.16,1,0.3,1) both",
  animationDelay: `${delay}ms`,
});

/**
 * Hero — the statement stands alone. No eyebrow line, no CTAs competing
 * with the headline; the only action offered is "go look at my work
 * elsewhere" via the social row, since Featured and Rooms carry the CTAs
 * further down the page.
 */
export async function Hero() {
  const t = await getTranslations("home");
  const tf = await getTranslations("footer");
  const locale = await getLocale();

  return (
    <section className="relative flex min-h-[92svh] items-center overflow-hidden">
      {/* counter-drift on exit — the room stays, the words leave first */}
      <Parallax speed={-0.07} className="relative w-full">
        <div className="container-column pt-32 pb-24">
          <h1 className="text-display md:text-[clamp(3rem,5.8vw,4.3rem)] md:leading-[1.05] md:tracking-[-0.025em]">
            <span className="line-mask">
              <span style={{ ["--line-delay" as string]: "100ms" }}>
                {t("heroL1")}
              </span>
            </span>
            <span className="line-mask">
              <span style={{ ["--line-delay" as string]: "220ms" }}>
                {t("heroL2")}
              </span>
            </span>
          </h1>

          <p
            className="mt-9 max-w-[58ch] text-lede text-text-2"
            style={enter(450)}
          >
            {t.rich("lede", {
              b: (chunks) => <strong>{chunks}</strong>,
            })}
          </p>

          {/* CVs sit in the social row as plain text, not buttons: present
              for a reader who looks, quiet for one who doesn't */}
          <div className="mt-11 flex flex-wrap items-center gap-x-4 gap-y-2" style={enter(620)}>
            <SocialIcons className="-ml-2.5" hoverEffect={false} />
            {/* caps sit high in their line box, hence the 1px optical nudge */}
            <p className="flex translate-y-px items-center gap-3 text-meta leading-none">
              <span className="text-text-3">{tf("cv")}</span>
              {cvLinks(locale).map(({ key, href }) => (
                <a
                  key={key}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${tf("cv")}: ${tf(key)}`}
                  className="py-3 text-text-2 transition-colors duration-300 hover:text-text-1"
                >
                  {tf(key)}
                </a>
              ))}
            </p>
          </div>
        </div>
      </Parallax>
    </section>
  );
}
