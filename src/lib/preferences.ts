import { defaultLocale, isLocale, type Locale } from "~/lib/locales";

export const LOCALE_COOKIE = "pdf-opt-locale";
export const THEME_COOKIE = "pdf-opt-theme";

export type Theme = "light" | "dark";

export function isTheme(value: string): value is Theme {
  return value === "light" || value === "dark";
}

export function localeFromPathname(pathname: string): Locale {
  const segment = pathname.split("/")[1] ?? "";
  return isLocale(segment) ? segment : defaultLocale;
}

export function readCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const prefix = `${name}=`;
  for (const part of document.cookie.split("; ")) {
    if (part.startsWith(prefix)) {
      return decodeURIComponent(part.slice(prefix.length));
    }
  }
  return null;
}

export function writeCookie(name: string, value: string) {
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;
}

export function storedTheme(): Theme | null {
  const value = readCookie(THEME_COOKIE);
  return value && isTheme(value) ? value : null;
}

const themeListeners = new Set<() => void>();

export function applyTheme(theme: Theme) {
  document.documentElement.classList.toggle("dark", theme === "dark");
  for (const listener of themeListeners) listener();
}

export function subscribeTheme(listener: () => void) {
  themeListeners.add(listener);
  return () => {
    themeListeners.delete(listener);
  };
}

export function currentTheme(): Theme {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

export function storedLocale(): Locale | null {
  const value = readCookie(LOCALE_COOKIE);
  return value && isLocale(value) ? value : null;
}

export function preferredLocale(): Locale {
  const stored = storedLocale();
  if (stored) return stored;
  const languages =
    typeof navigator === "undefined"
      ? []
      : (navigator.languages?.length
          ? navigator.languages
          : [navigator.language]
        ).map((value) => value.toLowerCase());
  return languages.some((value) => value === "pt" || value.startsWith("pt-"))
    ? "pt"
    : defaultLocale;
}

export const BOOTSTRAP_SCRIPT = `(function(){try{var c=document.cookie,t=c.match(/(?:^|; )pdf-opt-theme=(dark|light)/),d=t?t[1]==="dark":window.matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.classList.toggle("dark",d);var p=location.pathname,s=p.split("/")[1];if(s!=="en"&&s!=="pt"){var m=c.match(/(?:^|; )pdf-opt-locale=(en|pt)/),l=m?m[1]:((navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||""]).some(function(v){return /^pt(?:-|$)/i.test(v)})?"pt":"en");location.replace("/"+l+(p==="/"?"":p)+location.search+location.hash)}}catch(e){}})();`;
