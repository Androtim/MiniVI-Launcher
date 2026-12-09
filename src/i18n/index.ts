import { createElement, Fragment, useSyncExternalStore, type ReactNode } from "react";
import ptBR from "./locales/pt-BR";

/**
 * Minimal, dependency-free i18n.
 *
 * The English source string is the translation key: `t("Play")`. Each
 * locale dictionary maps English -> translated text; anything missing falls
 * back to English, so untranslated strings never break the UI.
 *
 * Interpolation uses `{name}` placeholders: `t("{count} online", { count })`.
 */

export type Locale = "en" | "pt-BR";

export const LOCALES: { id: Locale; label: string }[] = [
  { id: "en", label: "English" },
  { id: "pt-BR", label: "Português (Brasil)" },
];

const dictionaries: Record<Locale, Record<string, string>> = {
  en: {},
  "pt-BR": ptBR,
};

const STORAGE_KEY = "minixs-launcher.locale";

function isLocale(value: unknown): value is Locale {
  return value === "en" || value === "pt-BR";
}

function detectLocale(): Locale {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (isLocale(stored)) return stored;
  } catch {
    // localStorage unavailable: fall through to navigator detection
  }
  const nav = typeof navigator !== "undefined" ? navigator.language : "";
  return nav.toLowerCase().startsWith("pt") ? "pt-BR" : "en";
}

let current: Locale = detectLocale();
const listeners = new Set<() => void>();

if (typeof document !== "undefined") {
  document.documentElement.lang = current;
}

export function getLocale(): Locale {
  return current;
}

export function setLocale(locale: Locale): void {
  if (locale === current) return;
  current = locale;
  try {
    window.localStorage.setItem(STORAGE_KEY, locale);
  } catch {
    // ignore persistence errors
  }
  if (typeof document !== "undefined") {
    document.documentElement.lang = locale;
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/**
 * Subscribe a component to locale changes. Call it once near the root
 * (App / updater window): the whole tree re-renders on change.
 */
export function useLocale(): Locale {
  return useSyncExternalStore(subscribe, getLocale, getLocale);
}

export type TranslateVars = Record<string, string | number>;

export function t(key: string, vars?: TranslateVars): string {
  const text = dictionaries[current][key] ?? key;
  if (!vars) return text;
  return text.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in vars ? String(vars[name]) : match
  );
}

/**
 * Like `t`, but placeholders may be React nodes, so a whole sentence with
 * inline markup stays one translatable unit:
 *   tn("Click {btn} on the Setup tab.", { btn: <strong>{t("Repair")}</strong> })
 */
export function tn(key: string, vars: Record<string, ReactNode>): ReactNode[] {
  const text = dictionaries[current][key] ?? key;
  const parts = text.split(/\{(\w+)\}/);
  return parts.map((part, i) => {
    if (i % 2 === 0) return part;
    const node = part in vars ? vars[part] : `{${part}}`;
    return createElement(Fragment, { key: i }, node);
  });
}

/**
 * Marks a string as translatable without translating it yet, for module-level
 * constants that are evaluated before the locale can change. Translate at
 * render time with `t(value)`.
 */
export function tk(key: string): string {
  return key;
}

/** Locale tag for Intl / toLocaleString calls. */
export function intlLocale(): string {
  return current === "pt-BR" ? "pt-BR" : "en-US";
}
