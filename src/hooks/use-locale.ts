import { useRouterState } from "@tanstack/react-router";
import { locales, type Locale } from "~/lib/locales";
import { localeFromPathname } from "~/lib/preferences";

export function useLocale() {
  const language: Locale = useRouterState({
    select: (state) => localeFromPathname(state.location.pathname),
  });
  const t = locales[language] || locales.en;

  return {
    language,
    t,
  };
}
