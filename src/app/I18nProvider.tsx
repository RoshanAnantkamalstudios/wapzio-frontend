"use client";

import "@/src/lib/i18n";
import { ReactNode, useEffect } from "react";
import { useAppSelector } from "../redux/hooks";
import { useLanguageInitializer } from "../hooks/useLanguageInitializer";

import { usePathname } from "next/navigation";

const I18nProvider = ({ children }: { children: ReactNode }) => {
  const { isRTL } = useAppSelector((state) => state.layout);
  const isLanguageReady = useLanguageInitializer();
  const pathname = usePathname();

  useEffect(() => {
    const isAuthPage = pathname?.startsWith("/auth");
    const isLandingPage = pathname === "/" || pathname === "/landing";
    const isIntegrationToolsPage = pathname?.startsWith("/integration_tools");

    if (isAuthPage || isLandingPage || isIntegrationToolsPage) {
      document.documentElement.dir = "ltr";
      document.documentElement.classList.remove("rtl");
    } else {
      document.documentElement.dir = isRTL ? "rtl" : "ltr";
      if (isRTL) {
        document.documentElement.classList.add("rtl");
      } else {
        document.documentElement.classList.remove("rtl");
      }
    }
  }, [isRTL, pathname]);

  // Deliberately NOT gated on isLanguageReady. src/lib/i18n.ts initialises
  // i18next synchronously with the bundled English bundle and fallbackLng "en",
  // so t() already returns real strings on the server; isLanguageReady only
  // tracks the *remote* translation override, which cannot resolve during SSR.
  // Blocking on it rendered every route in the app — marketing pages included —
  // as an empty loading shell in the server HTML, so crawlers saw no content at
  // all. A non-English visitor now gets English HTML and their own locale swaps
  // in on hydration, which is the same thing useLanguageInitializer already does
  // when a locale's translations fail to load.
  void isLanguageReady;

  return <>{children}</>;
};

export default I18nProvider;
