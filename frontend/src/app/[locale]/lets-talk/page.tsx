import { Suspense } from "react";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { LetsTalkClient } from "@/components/lets-talk/LetsTalkClient";
import { buildMetadata } from "@/lib/seo";
import { BreadcrumbJsonLd } from "@/components/seo/JsonLd";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata.letsTalk" });
  return buildMetadata({ title: t("title"), description: t("description"), path: "/lets-talk", locale });
}

export default async function LetsTalkPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", path: "/" },
          { name: "Request a Call", path: "/lets-talk" },
        ]}
      />
      <Suspense fallback={null}>
        <LetsTalkClient />
      </Suspense>
    </>
  );
}
