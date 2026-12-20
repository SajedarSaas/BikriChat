"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { DICTIONARIES, Dictionary, getLocaleConfig, LOCALES, LocaleConfig } from "@/lib/i18n";
import { LocaleCode } from "@/lib/types";

interface LocaleContextValue {
  locale: LocaleCode;
  config: LocaleConfig;
  dict: Dictionary;
  setLocale: (code: LocaleCode) => void;
}

const LocaleContext = createContext<LocaleContextValue>({
  locale: "en",
  config: LOCALES[0],
  dict: DICTIONARIES.en,
  setLocale: () => {},
});

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<LocaleCode>("en");

  useEffect(() => {
    const saved = window.localStorage.getItem("bikrichat_locale") as LocaleCode | null;
    if (saved && DICTIONARIES[saved]) {
      setLocaleState(saved);
    }
  }, []);

  const config = getLocaleConfig(locale);

  useEffect(() => {
    document.documentElement.lang = config.code;
    document.documentElement.dir = config.dir;
  }, [config]);

  const setLocale = (code: LocaleCode) => {
    setLocaleState(code);
    window.localStorage.setItem("bikrichat_locale", code);
  };

  return (
    <LocaleContext.Provider
      value={{
        locale,
        config,
        dict: DICTIONARIES[locale] ?? DICTIONARIES.en,
        setLocale,
      }}
    >
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale() {
  return useContext(LocaleContext);
}
