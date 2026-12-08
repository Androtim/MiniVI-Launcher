import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { resolveLocale, translateText, type Locale } from "./translate";

const STORAGE_KEY = "minixs-launcher.locale";
type TranslationContext = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (text: string | null | undefined, ...values: unknown[]) => string;
};
const Context = createContext<TranslationContext | null>(null);

function readLocale(): Locale {
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(STORAGE_KEY);
  } catch {
    // Language selection still works when browser storage is unavailable.
  }
  return resolveLocale(saved, navigator.languages);
}

export function TranslationProvider({ children }: { children: ReactNode }) {
  const [locale, updateLocale] = useState<Locale>(readLocale);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY || event.key === null) updateLocale(readLocale());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  function setLocale(next: Locale) {
    updateLocale(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Keep the current selection for this session if it cannot be persisted.
    }
  }

  return (
    <Context.Provider value={{ locale, setLocale, t: (text, ...values) => translateText(text ?? "", locale, ...values) }}>
      {children}
    </Context.Provider>
  );
}

export function useTranslation(): TranslationContext {
  const context = useContext(Context);
  if (!context) throw new Error("TranslationProvider is missing");
  return context;
}
