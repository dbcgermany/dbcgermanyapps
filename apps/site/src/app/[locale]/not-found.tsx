import { NotFoundHero } from "@dbc/ui";
import { getLocale, getTranslations } from "next-intl/server";

export default async function NotFound() {
  const locale = await getLocale();
  const t = await getTranslations({ locale, namespace: "site.notFound" });

  return (
    <NotFoundHero
      eyebrow={t("eyebrow")}
      title={t("title")}
      description={t("description")}
      actions={[
        { label: t("home"), href: `/${locale}`, variant: "primary" },
        { label: t("services"), href: `/${locale}/services`, variant: "secondary" },
        { label: t("contact"), href: `/${locale}/contact`, variant: "ghost" },
      ]}
    />
  );
}
