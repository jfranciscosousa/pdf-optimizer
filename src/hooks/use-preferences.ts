import { useCallback } from "react";
import type { Locale } from "~/lib/locales";
import {
  LOCALE_COOKIE,
  THEME_COOKIE,
  applyTheme,
  writeCookie,
  type Theme,
} from "~/lib/preferences";

export type PreferenceUpdate = { locale?: Locale; theme?: Theme };

function localizedPathname(locale: Locale) {
  const { pathname, search, hash } = window.location;
  const rest = pathname.replace(/^\/(?:en|pt)(?=\/|$)/, "");
  return `/${locale}${rest === "/" ? "" : rest}${search}${hash}`;
}

export function usePreferences() {
  return useCallback(async (data: PreferenceUpdate) => {
    if (data.theme) {
      writeCookie(THEME_COOKIE, data.theme);
      applyTheme(data.theme);
    }
    if (data.locale) {
      writeCookie(LOCALE_COOKIE, data.locale);
      window.location.assign(localizedPathname(data.locale));
    }
  }, []);
}
