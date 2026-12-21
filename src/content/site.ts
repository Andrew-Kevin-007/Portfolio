/**
 * Single source of truth for identity + config.
 * Domain-agnostic by design: change SITE_URL once when the domain is final.
 */

// Primary host is www: Vercel serves the site at www.kevinandrew.tech and
// 308-redirects the bare apex (kevinandrew.tech) to it. Canonical/hreflang/OG
// must therefore use www so they are self-referential and don't point at a
// redirecting URL (which Lighthouse flags as an invalid canonical).
export const SITE_URL = "https://www.kevinandrew.tech";
export const NAME = "Kevin Andrew";
export const EMAIL = "kevinandrew2559@gmail.com";

/**
 * The two CV editions. Europe is a placeholder (the general CV) until its
 * PDF is in public/; then only that path changes. The old
 * /kevin-andrew-cv.pdf mirrors the international one: it is in sent mail.
 */
const CV = {
  cvEurope: "/kevin-andrew-cv.pdf",
  cvIntl: "/kevin-andrew-cv-international.pdf",
} as const;

/** Both editions, the likelier one for the reader's locale first. */
export function cvLinks(locale: string) {
  const keys =
    locale === "de"
      ? (["cvEurope", "cvIntl"] as const)
      : (["cvIntl", "cvEurope"] as const);
  return keys.map((key) => ({ key, href: CV[key] }));
}

export const SOCIAL = {
  github: "https://github.com/Andrew-Kevin-007",
  linkedin: "https://www.linkedin.com/in/kevinandrewa/",
  x: "https://x.com/beyondaphelion7",
  dailydev: "https://daily.dev/beyondaphelion",
  wellfound: "https://wellfound.com/u/kevin-andrew-arockia-arasu-1",
} as const;

/**
 * Scholarly identifiers — the authoritative, machine-readable nodes that
 * separate this Kevin Andrew from the namesakes (an artist, a novelist, an
 * Amazon author) who already occupy the name on the open web. Consumer
 * social links cannot do that job; an ORCID iD can.
 *
 * Each stays "" until the profile actually exists. The schema builder drops
 * falsy entries, so an unset id is simply absent rather than a dead sameAs —
 * same honesty rule the content registries live by.
 */
export const SCHOLAR = {
  orcid: "https://orcid.org/0009-0007-0631-5563",
  googleScholar: "",
  semanticScholar: "",
  dblp: "",
} as const;

/**
 * Identity facts asserted in structured data. Kept here, beside the URLs, so
 * there is exactly one place to correct them.
 */
export const JOB_TITLE = "Software Engineer";
export const DESCRIPTION =
  "Kevin Andrew builds cloud infrastructure, protocols, and applied AI — designed from first principles and shipped end to end.";
/**
 * One person, two public spellings, and NO family name — the whole name is
 * the given name, with "A" carried as an initial the way Tamil naming works.
 * The site brand is "Kevin Andrew"; both paper bylines read "Kevin Andrew A".
 * ORCID matches: given-names "KEVIN ANDREW", family-name deliberately blank,
 * credit-name "Kevin Andrew A".
 *
 * Neither string can be changed to suit the other, so both are DECLARED.
 * alternateName is what stops the site and the DOIs resolving to two weakly
 * connected people — which matters here because the name is already held on
 * the open web by a namesake artist and a novelist.
 *
 * No familyName is emitted: asserting one would contradict ORCID and the
 * documents. The full legal name is deliberately left off the public site.
 */
export const GIVEN_NAME = "Kevin Andrew";
/** The byline on both papers — the string the DOIs will carry. */
export const PUBLISHED_NAME = "Kevin Andrew A";
export const NAME_VARIANTS = [PUBLISHED_NAME];

/** Confirmed from the camera-ready byline, not inferred. */
export const INSTITUTION = "Loyola-ICAM College of Engineering and Technology";
export const DEPARTMENT = "Department of Information Technology";
export const NATIONALITY = "India";
export const LOCALITY = "Chennai";
export const REGION = "Tamil Nadu";

export const EDITH_URL = "https://edith-plum.vercel.app";
