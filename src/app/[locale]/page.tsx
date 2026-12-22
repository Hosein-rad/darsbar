import { getTranslations } from "next-intl/server";

export default async function Home({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  const t = await getTranslations({ locale });
  const target = locale === "fa" ? "en" : "fa";
  return (
    <main className="grid min-h-dvh place-items-center px-6 py-20 text-center">
      <a
        href={`/${target}`}
        hrefLang={target}
        lang={target}
        className="absolute end-5 top-5 inline-flex min-h-11 items-center gap-2 rounded-full border border-violet-300 bg-white/60 px-4 font-medium text-violet-800 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 dark:border-violet-400/40 dark:bg-violet-950/60 dark:text-teal-200 dark:hover:bg-violet-900"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          className="size-5"
        >
          <circle cx="12" cy="12" r="10" />
          <ellipse cx="12" cy="12" rx="4.5" ry="10" />
          <path d="M2 12h20" />
        </svg>
        <bdi dir={target === "fa" ? "rtl" : "ltr"}>{t("switchLanguage")}</bdi>
      </a>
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
      </div>
    </main>
  );
}
