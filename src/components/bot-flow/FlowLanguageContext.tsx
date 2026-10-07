"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  DEFAULT_CONTENT_LANGUAGE,
  normalizeLanguage,
} from "@/src/lib/contentLanguages";

/**
 * Which language the builder is currently being edited in.
 *
 * One piece of state for the whole canvas rather than one per node. A tenant
 * translating a flow works language by language — they switch to Marathi once
 * and go down the canvas — not node by node, and a per-node tab would mean
 * forty clicks to do what should take one.
 */

interface FlowLanguageState {
  /** Languages this tenant authors in, default first. Always at least one. */
  languages: string[];
  /** The tenant default. Ids, conditions and routing keys are minted from it. */
  defaultLanguage: string;
  /** The tab the builder is currently editing. */
  activeLanguage: string;
  setActiveLanguage: (code: string) => void;
  /** False for a single-language tenant, which hides the tabs entirely. */
  isMultilingual: boolean;
  /** True while the tenant's languages are still being fetched. */
  isLoading: boolean;
}

const FlowLanguageContext = createContext<FlowLanguageState>({
  languages: [DEFAULT_CONTENT_LANGUAGE],
  defaultLanguage: DEFAULT_CONTENT_LANGUAGE,
  activeLanguage: DEFAULT_CONTENT_LANGUAGE,
  setActiveLanguage: () => {},
  isMultilingual: false,
  isLoading: false,
});

export const useFlowLanguage = () => useContext(FlowLanguageContext);

export function FlowLanguageProvider({ children }: { children: React.ReactNode }) {
  const [languages, setLanguages] = useState<string[]>([DEFAULT_CONTENT_LANGUAGE]);
  const [defaultLanguage, setDefaultLanguage] = useState<string>(DEFAULT_CONTENT_LANGUAGE);
  const [activeLanguage, setActive] = useState<string>(DEFAULT_CONTENT_LANGUAGE);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const response = await fetch("/api/content-languages");
        if (!response.ok) throw new Error(String(response.status));
        const payload = await response.json();
        if (cancelled) return;

        const enabled: string[] = (payload?.data?.enabled || [])
          .map(normalizeLanguage)
          .filter(Boolean);
        const base = normalizeLanguage(payload?.data?.default) || enabled[0] || DEFAULT_CONTENT_LANGUAGE;

        const ordered = enabled.length > 0 ? enabled : [DEFAULT_CONTENT_LANGUAGE];
        // Default first so the tab a tenant writes the source text in is the one
        // they land on, and so the tab order never shuffles between sessions.
        ordered.sort((a, b) => (a === base ? -1 : b === base ? 1 : 0));

        setLanguages(ordered);
        setDefaultLanguage(base);
        setActive(base);
      } catch {
        // A tenant who cannot reach the settings endpoint still gets a working
        // builder — a single-language one, which is what they had before.
        if (!cancelled) {
          setLanguages([DEFAULT_CONTENT_LANGUAGE]);
          setDefaultLanguage(DEFAULT_CONTENT_LANGUAGE);
          setActive(DEFAULT_CONTENT_LANGUAGE);
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const setActiveLanguage = useCallback(
    (code: string) => {
      const next = normalizeLanguage(code);
      if (next && languages.includes(next)) setActive(next);
    },
    [languages],
  );

  const value = useMemo<FlowLanguageState>(
    () => ({
      languages,
      defaultLanguage,
      activeLanguage,
      setActiveLanguage,
      isMultilingual: languages.length > 1,
      isLoading,
    }),
    [languages, defaultLanguage, activeLanguage, setActiveLanguage, isLoading],
  );

  return <FlowLanguageContext.Provider value={value}>{children}</FlowLanguageContext.Provider>;
}
