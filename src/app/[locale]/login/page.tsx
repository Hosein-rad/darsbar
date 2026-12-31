import { cookies } from "next/headers";
import { feedback, fingerprint } from "@/features/auth/service";
import { LoginFields } from "./fields";
import { failureLimit } from "@/features/auth/policy";
import { getTranslations } from "next-intl/server";
import { LanguageSwitch } from "@/i18n/switch";

export default async function Login({
  params,
  searchParams,
}: PageProps<"/[locale]/login">) {
  const { locale } = await params;
  const t = await getTranslations({ locale });
  const query = await searchParams;
  const pending = query.replace && (await cookies()).get("replacement")?.value;
  const token = query.error && (await cookies()).get("feedback")?.value;
  const state = token
    ? await feedback(token).catch(() => undefined)
    : undefined;
  const locked = state?.count === failureLimit;
  return (
    <main className="grid min-h-dvh place-items-center px-5 py-20">
      <LanguageSwitch
        target={locale === "fa" ? "en" : "fa"}
        path={
          pending ? "/login?replace=1" : state ? "/login?error=1" : "/login"
        }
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
        {pending ? (
          <>
            <h1 className="text-2xl font-bold">{t("replaceTitle")}</h1>
            <p>{t("warning")}</p>
            <input
              type="hidden"
              name="challenge"
              value={fingerprint(pending)}
            />
            <label className="block">
              {t("repeatPin")}
              <input
                className="field"
                type="password"
                name="password"
                inputMode="numeric"
                autoComplete="current-password"
                dir="ltr"
                maxLength={6}
                required
              />
            </label>
            <button name="decision" value="replace">
              {t("replace")}
            </button>
            <button name="decision" value="cancel" formNoValidate>
              {t("cancel")}
            </button>
          </>
        ) : (
          <>
            <h1 className="text-3xl font-bold">{t("login")}</h1>
            <LoginFields
              state={state}
              locale={locale}
              submit={t("login")}
              message={
                state
                  ? t("attempts", {
                      count: state.count,
                      remaining: failureLimit - state.count,
                    })
                  : query.error
                    ? t("error")
                    : ""
              }
              timerLabel={t(locked ? "locked" : "resets")}
            >
              <label className="block">
                {t("username")}
                <input
                  className="field"
                  name="username"
                  defaultValue={state?.name}
                  dir="auto"
                  autoComplete="username"
                  autoCapitalize="none"
                  spellCheck={false}
                  maxLength={64}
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
            </LoginFields>
          </>
        )}
      </form>
    </main>
  );
}
