/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useState } from "react";

/**
 * Loads the Google Maps JS API using the key the backend hands out at runtime.
 *
 * The key is fetched rather than read from NEXT_PUBLIC_*, so a superadmin can
 * rotate or replace it from the panel and every browser picks up the new value
 * on next load - no rebuild, no redeploy, and nothing baked into the static
 * bundle. Both the config request and the script tag are shared module-wide, so
 * mounting ten maps still loads one script.
 */

export interface MapsConfig {
  enabled: boolean;
  provider: string;
  browser_key: string | null;
  map_id: string | null;
  default_country: string;
  default_center: { lat: number; lng: number };
  default_zoom: number;
  reason: string | null;
}

export const MAPS_FALLBACK_CONFIG: MapsConfig = {
  enabled: false,
  provider: "google",
  browser_key: null,
  map_id: null,
  default_country: "IN",
  default_center: { lat: 20.5937, lng: 78.9629 },
  default_zoom: 4,
  reason: "MAPS_NOT_CONFIGURED",
};

let configPromise: Promise<MapsConfig> | null = null;
let scriptPromise: Promise<void> | null = null;

const fetchConfig = (): Promise<MapsConfig> => {
  if (!configPromise) {
    configPromise = fetch("/api/maps/config")
      .then((res) => res.json())
      .then((json) => {
        const data = json?.data;
        if (!data) return MAPS_FALLBACK_CONFIG;
        return { ...MAPS_FALLBACK_CONFIG, ...data } as MapsConfig;
      })
      .catch(() => MAPS_FALLBACK_CONFIG);
  }
  return configPromise;
};

/** Lets a failed load be retried, and picks up a key changed in the panel. */
export const resetGoogleMapsCache = () => {
  configPromise = null;
  scriptPromise = null;
};

const injectScript = (key: string, language: string): Promise<void> =>
  new Promise<void>((resolve, reject) => {
    const existing = document.getElementById(
      "wapzio-google-maps",
    ) as HTMLScriptElement | null;

    if (existing) {
      existing.addEventListener("load", () => resolve());
      existing.addEventListener("error", () =>
        reject(new Error("Google Maps script failed to load")),
      );
      return;
    }

    const script = document.createElement("script");
    script.id = "wapzio-google-maps";
    // `loading=async` means this script only installs the bootstrap - it does
    // NOT define google.maps.Map. The classes arrive via importLibrary below.
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(
      key,
    )}&language=${encodeURIComponent(language)}&loading=async`;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () =>
      reject(new Error("Google Maps script failed to load"));
    document.head.appendChild(script);
  });

const loadScript = (key: string, language: string): Promise<void> => {
  if (typeof window === "undefined") return Promise.resolve();

  if ((window as any).google?.maps?.Map) return Promise.resolve();

  if (!scriptPromise) {
    scriptPromise = (async () => {
      await injectScript(key, language);

      const maps = (window as any).google?.maps;
      if (!maps?.importLibrary) {
        throw new Error("Google Maps bootstrap did not initialise");
      }

      // Required, not optional. Under `loading=async` the script's load event
      // fires while google.maps holds nothing but importLibrary - reading
      // google.maps.Map at that point yields undefined, and `new undefined()`
      // is the "e.Map is not a constructor" crash.
      //
      // `marker` is needed only for AdvancedMarkerElement (Map ID configured);
      // it is requested unconditionally because it is small and a per-config
      // branch here would leave the shared promise resolving to two different
      // states depending on which caller ran first.
      await Promise.all([
        maps.importLibrary("core"),
        maps.importLibrary("maps"),
        maps.importLibrary("marker"),
      ]);
    })().catch((err) => {
      // A rejected promise cached forever would make every later mount fail
      // even after the key is fixed.
      scriptPromise = null;
      throw err;
    });
  }

  return scriptPromise;
};

export const useGoogleMaps = (language = "en") => {
  const [config, setConfig] = useState<MapsConfig | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    fetchConfig()
      .then(async (cfg) => {
        if (!active) return;
        setConfig(cfg);

        if (!cfg.enabled || !cfg.browser_key) {
          // Not an error: maps are simply switched off or unconfigured. The
          // caller renders an explanation using cfg.reason.
          return;
        }

        try {
          await loadScript(cfg.browser_key, language);
          // Belt and braces: `ready` promises callers that `new maps.Map()`
          // works, so it is asserted rather than assumed.
          if (typeof (window as any).google?.maps?.Map !== "function") {
            throw new Error("Google Maps loaded without the maps library");
          }
          if (active) setReady(true);
        } catch (err: any) {
          // Google's own console line names the restriction that was violated
          // (RefererNotAllowedMapError, ApiNotActivatedMapError, ...); this one
          // just makes clear which subsystem gave up.
          console.error("[Maps] library load failed:", err);
          if (active) setError(err?.message || "Failed to load Google Maps");
        }
      })
      .catch(() => {
        if (active) setError("Failed to load map configuration");
      });

    return () => {
      active = false;
    };
  }, [language]);

  return {
    config: config || MAPS_FALLBACK_CONFIG,
    /** true once window.google.maps is usable */
    ready,
    loading: config === null,
    error,
    maps: ready ? ((window as any).google.maps as any) : null,
  };
};

export default useGoogleMaps;
