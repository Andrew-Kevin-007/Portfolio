/**
 * The home page's Featured list, newest first. Each entry is a public,
 * checkable event with one link. Wording lives in messages/*.json under
 * home.latest.<key>; an undated entry is labelled as an article.
 */
export const LATEST = [
  { key: "spelllTalk", month: "2026-12", href: "https://www.linkedin.com/feed/update/urn:li:activity:7539585981725839360/" },
  { key: "springer", month: "2026-12", href: "https://doi.org/10.1007/978-3-032-47180-2_43" },
  { key: "kaigen", month: "2026-11", href: "https://github.com/Andrew-Kevin-007/KAIGEN" },
  { key: "bestPaper", month: "2026-09", href: "https://www.linkedin.com/feed/update/urn:li:activity:7518330652027457536/" },
  {
    key: "ragArticle",
    month: null,
    href: "https://beyondaphelion.hashnode.dev/the-biggest-misconception-about-rag-it-s-not-just-chatgpt-pdfs",
  },
] as const;
