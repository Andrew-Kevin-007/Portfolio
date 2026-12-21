import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { Hero } from "@/components/sections/Hero";
import { Manifesto } from "@/components/sections/Manifesto";
import { Featured } from "@/components/sections/Featured";
import { Doors } from "@/components/sections/Doors";
import { localeAlternates } from "@/lib/seo";
import { WebSiteJsonLd } from "@/components/shell/PersonJsonLd";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return { alternates: localeAlternates(locale, "/") };
}

/**
 * Home — hero → the manifesto (the operating philosophy) → the featured list
 * (what is new) → the rooms. Writing has its own page and isn't duplicated
 * here.
 */
export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <>
      <WebSiteJsonLd />
      <Hero />
      <Manifesto />
      <Featured />
      <Doors />
    </>
  );
}
