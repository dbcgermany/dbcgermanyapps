import { getTranslations } from "next-intl/server";

/** Shown instead of every page while the team has maintenance mode switched on. */
export async function MaintenanceNotice({
  locale,
  message,
}: {
  locale: string;
  message: string | null;
}) {
  const t = await getTranslations({ locale, namespace: "site.maintenance" });
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-6 py-24 text-center">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-primary">
          {t("title")}
        </p>
        <h1 className="mt-4 font-heading text-3xl font-bold sm:text-4xl">
          DBC Germany
        </h1>
        <p className="mt-6 max-w-xl text-lg text-muted-foreground">{message}</p>
      </div>
    </main>
  );
}
