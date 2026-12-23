export function LanguageSwitch({
  target,
  path = "",
  label,
}: {
  target: string;
  path?: string;
  label: string;
}) {
  return (
    <a
      href={`/${target}${path}`}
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
      <bdi dir={target === "fa" ? "rtl" : "ltr"}>{label}</bdi>
    </a>
  );
}
