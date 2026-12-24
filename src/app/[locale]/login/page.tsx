import { getTranslations } from "next-intl/server";
import { LanguageSwitch } from "@/i18n/switch";

export default async function Login({
  params,
  searchParams,
}: PageProps<"/[locale]/login">) {
  const { locale } = await params;
  const t = await getTranslations({ locale });
  return (
    <main className="grid min-h-dvh place-items-center px-5 py-20">
      <LanguageSwitch
        target={locale === "fa" ? "en" : "fa"}
        path="/login"
        label={t("switchLanguage")}
      />
      <form
        method="post"
        action={`/api/${locale}/login`}
        className="auth-panel"
      >
        <a
          href={`/${locale}`}
          className="font-bold text-violet-700 dark:text-teal-200"
        >
          {t("name")}
        </a>
        <h1 className="text-3xl font-bold">{t("login")}</h1>
        <label className="block">
          {t("username")}
          <input
            className="field"
            name="username"
            dir="ltr"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={30}
            required
          />
        </label>
        <label className="block">
          {t("password")}
          <input
            className="field"
            name="password"
            dir="ltr"
            type="password"
            autoComplete="current-password"
            inputMode="text"
            maxLength={128}
            required
          />
        </label>
        {(await searchParams).error && (
          <p role="alert" className="text-red-800 dark:text-red-200">
            {t("error")}
          </p>
        )}
        <button type="submit">{t("login")}</button>
      </form>
    </main>
  );
}
