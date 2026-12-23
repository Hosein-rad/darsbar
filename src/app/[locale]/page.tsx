import { LanguageSwitch } from "../../i18n/switch";
import { getTranslations } from "next-intl/server";

export default async function Home({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  const t = await getTranslations({ locale });
  const target = locale === "fa" ? "en" : "fa";
  return (
    <main className="grid min-h-dvh place-items-center px-6 py-20 text-center">
      <LanguageSwitch target={target} label={t("switchLanguage")} />
      <div>
        <svg
          aria-hidden="true"
          viewBox="0 0 64 64"
          className="mx-auto mb-6 size-16 text-violet-600 dark:text-violet-300"
          fill="currentColor"
        >
          <path d="M5 13q13-2 25 6v36q-12-8-25-6zM59 13q-13-2-25 6v36q12-8 25-6z" />
          <path
            fill="#2dd4bf"
            d="M42 12Q50 10 52 2q2 8 10 10-8 2-10 10-2-8-10-10"
          />
        </svg>
        <h1 className="text-5xl font-bold leading-relaxed">{t("name")}</h1>
        <p className="mt-3 text-lg leading-9">{t("description")}</p>
        <p className="mt-2 text-sm text-violet-800 dark:text-teal-200">
          {t("status")}
        </p>
        <a
          className="mt-6 inline-block rounded-full bg-violet-700 px-7 py-3 font-semibold text-white hover:bg-violet-800 dark:bg-violet-300 dark:text-indigo-950"
          href={`/${locale}/login`}
        >
          {t("login")}
        </a>
      </div>
    </main>
  );
}
