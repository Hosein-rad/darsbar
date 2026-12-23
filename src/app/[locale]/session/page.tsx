import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { currentIdentity } from "@/features/auth/service";

export default async function Session({
  params,
}: PageProps<"/[locale]/session">) {
  const { locale } = await params;
  const identity = await currentIdentity(
    new Headers({ cookie: (await headers()).get("cookie") ?? "" }),
  );
  if (!identity) redirect(`/${locale}/login`);
  const t = await getTranslations({ locale });
  return (
    <main className="grid min-h-dvh place-items-center px-5">
      <form
        className="auth-panel text-center"
        method="post"
        action={`/api/${locale}/logout`}
      >
        <h1 className="text-2xl font-bold">{t("signedIn")}</h1>
        <bdi dir="ltr">{identity.username}</bdi>
        <button type="submit">{t("logout")}</button>
      </form>
    </main>
  );
}
