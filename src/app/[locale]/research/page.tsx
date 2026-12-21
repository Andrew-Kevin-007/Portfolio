import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { localeAlternates } from "@/lib/seo";
import { Link } from "@/i18n/navigation";
import { Reveal } from "@/components/motion/Reveal";
import { LanguageNote } from "@/components/sections/LanguageNote";
import { papers } from "@/content/research";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "nav" });
  const tm = await getTranslations({ locale, namespace: "pageMeta" });
  return {
    title: t("research"),
    description: tm("research"),
    alternates: localeAlternates(locale, "/research"),
  };
}

const TALKS: { title: string; where: string; when: string }[] = [
  {
    title: "Decomposing the Low-Resource Penalty in Indic Knowledge Graph Population",
    where: "SPELLL 2026 · oral",
    when: "18 Dec 2026",
  },
  {
    title: "Quantifying the Cost of Content-Blindness in LLM Inference Scheduling",
    where: "ICCCIoT-2026 · best paper award",
    when: "24 Sep 2026",
  },
];

const OPEN_QUESTIONS: { q: string; a: string }[] = [
  {
    q: "who owns a refactor?",
    a: "Git credits the last hand to touch a line — so a refactorer quietly inherits authorship of code they never designed. Any provenance system that can't tell restructuring from authorship is measuring the wrong thing.",
  },
  {
    q: "does content-blind scheduling survive prefix caching?",
    a: "Multi-turn conversation traffic serves repeated prefixes from cache, and the traces used to measure content-blind scheduling record context length but not cache residency. Model a 90% hit rate and the measured improvement over first-come-first-serve falls hard. This is the open problem that work leaves standing, not a footnote to it.",
  },
  {
    q: "how do you name an entity you have only seen in another script?",
    a: "Translating the input repairs relation extraction and does nothing for entity grounding, because understanding a sentence and canonicalizing the things in it are different skills. A model that reads a Tamil sentence perfectly can still fail to produce the right Wikidata identifier. Canonicalization across scripts is the half of the problem no amount of translation reaches.",
  },
  {
    q: "what does provenance mean when the author is a pipeline?",
    a: "When a model writes the code and a human approves it, neither is cleanly the author. Provenance may have to record a chain of custody — who signed off, under what key — rather than a single name.",
  },
  {
    q: "how much of infrastructure is secretly a pricing problem?",
    a: "More than anyone admits. Rate limits, quotas, priority classes, retry budgets — each is a price refusing to call itself one. See contention as a market and half of infrastructure design turns out to be economics in a trench coat.",
  },
  {
    q: "when two models agree, should you believe them?",
    a: "Agreement is cheap evidence. Models trained on overlapping data can fail the same way, so two matching answers may share one mistake. QUORUM treats a contradiction as a reason to look closer rather than a vote to count, and only a corroborated contradiction costs an agent its stake. The open part is independence: how different do two models have to be before their agreement means anything?",
  },
  {
    q: "when does more context make a model less accurate?",
    a: "QUORUM was built on a bet that more context is not more accuracy: it splits a task into small batches, runs each in a fresh context and cross-checks the results, instead of handing everything to one long prompt. The bet held up in a demo, which proves very little. What is still missing is a rule for where the split should fall before the batches lose the context they actually needed.",
  },
];

export default async function ResearchPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("nav");

  return (
    <div lang="en" className="container-column pt-36 pb-8">
      <header>
        <h1 lang={locale} className="text-display">
          {t("research")}
          <span className="text-text-3">.</span>
        </h1>
        <LanguageNote locale={locale} section="research" />
        <p className="mt-5 max-w-[56ch] text-lede text-text-2">
          Formal work moves slowly and becomes visible only at the end. This
          page keeps score honestly: <strong>what's accepted, what's done,
          and the questions that stay open longer than any paper.</strong>
        </p>
      </header>

      {/* Published and accepted */}
      <section className="mt-20">
        <Reveal>
          <p className="mb-4 text-monosm uppercase text-text-3">Published &amp; accepted</p>
        </Reveal>
        <Reveal>
          <div className="rounded-2xl border border-hairline p-6 sm:p-8">
            <p className="max-w-[58ch] text-bodylg text-text-2">
              <strong>Two papers in 2026.</strong> One accepted at IEEE, on
              scheduling LLM inference without ever reading the prompt. One
              published by Springer, a pre-registered study of what translation does and does
              not fix when populating Wikidata from eight Indic languages.
            </p>
            <p className="mt-4 text-monosm text-text-3">
              read → <Link href="/research/indic-kg-population" className="underline decoration-hairline-strong underline-offset-4 transition-colors duration-300 hover:text-text-1">the Springer paper</Link> · <Link href="/research/content-blind-scheduling" className="underline decoration-hairline-strong underline-offset-4 transition-colors duration-300 hover:text-text-1">the IEEE paper</Link>
            </p>
          </div>
        </Reveal>
      </section>

      {/* Recent work — each paper opens its own detail page */}
      <section className="mt-20">
        <Reveal>
          <p className="mb-4 text-monosm uppercase text-text-3">Recent work</p>
        </Reveal>
        <div>
          {papers.map((p, i) => (
            <Reveal key={p.slug} delay={i * 0.06}>
              <Link
                href={`/research/${p.slug}`}
                className="group block border-t border-hairline py-6 transition-colors duration-300 hover:border-hairline-strong"
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
                  <h2 className="text-title text-text-1 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1.5">
                    {p.title}
                  </h2>
                  <span className="shrink-0 text-monosm text-text-3">
                    {p.domain} · {p.status}
                  </span>
                </div>
                <div className="mt-2 flex items-start justify-between gap-6">
                  <p className="max-w-[60ch] text-body text-text-2">
                    {p.oneLiner}
                  </p>
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 12 12"
                    fill="none"
                    aria-hidden
                    className="mt-1 shrink-0 text-text-3 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-text-1"
                  >
                    <path
                      d="M2.5 9.5L9.5 2.5M9.5 2.5H4M9.5 2.5V8"
                      stroke="currentColor"
                      strokeWidth="1.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </Link>
            </Reveal>
          ))}
          <div className="border-t border-hairline" />
        </div>
      </section>

      {/* Talks — where the papers were, or will be, presented */}
      <section className="mt-20">
        <Reveal>
          <p className="mb-4 text-monosm uppercase text-text-3">Talks</p>
        </Reveal>
        <div>
          {TALKS.map((talk, i) => (
            <Reveal key={talk.title} delay={i * 0.06}>
              <div className="flex flex-col gap-2 border-t border-hairline py-6 sm:flex-row sm:items-baseline sm:justify-between">
                <p className="text-bodylg text-text-1">{talk.title}</p>
                <span className="shrink-0 text-monosm text-text-3">
                  {talk.where} · {talk.when}
                </span>
              </div>
            </Reveal>
          ))}
          <div className="border-t border-hairline" />
        </div>
      </section>

      {/* Open questions — the part that matters */}
      <section className="mt-20">
        <Reveal>
          <p className="mb-4 text-monosm uppercase text-text-3">
            Open questions
          </p>
        </Reveal>
        <div>
          {OPEN_QUESTIONS.map((item, i) => (
            <Reveal key={item.q} delay={i * 0.05}>
              <div
                tabIndex={0}
                className="group flex cursor-help items-baseline gap-5 border-t border-hairline py-5 outline-none"
              >
                <span className="text-monosm text-text-3 transition-colors duration-300 group-hover:text-text-2 group-focus-within:text-text-2">
                  q{String(i + 1).padStart(2, "0")}
                </span>
                <div className="flex-1">
                  <p className="text-bodylg text-text-1">{item.q}</p>
                  <div className="grid grid-rows-[0fr] transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:grid-rows-[1fr] group-focus-within:grid-rows-[1fr]">
                    <div className="overflow-hidden">
                      <p className="max-w-[62ch] pt-3 text-body text-text-2 opacity-0 transition-opacity duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:opacity-100 group-focus-within:opacity-100">
                        {item.a}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
          <div className="border-t border-hairline" />
        </div>
        <Reveal>
          <p className="mt-4 max-w-[58ch] text-monosm text-text-3">
            linger on a question for where the thinking stands — they outlive any
            answer, though; a good question is a research program wearing modest
            clothes
          </p>
        </Reveal>
      </section>
    </div>
  );
}
