/**
 * Pages that cover the same subject from two sides (a project and its
 * research strand). Each side links to the other so
 * crawlers and readers can follow the connection.
 */
export type Related = { href: string; label: string };

export const relatedForStudy: Record<string, Related> = {
  etch: {
    href: "/research/provenance-for-code",
    label: "The research strand: Provenance for code",
  },
};

export const relatedForPaper: Record<string, Related> = {
  "provenance-for-code": {
    href: "/work/etch",
    label: "The project it belongs to: Etch",
  },
};
