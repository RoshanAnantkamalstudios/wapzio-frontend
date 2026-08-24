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

/**
 * Google decides when the API is ready, and the only signal it gives is the
 * `callback` it invokes itself.
 *
 * `script.onload` is NOT that signal: under `loading=async` the tag downloads a
 * small stub that then fetches the real API, so onload fires against a window
 * where `google.maps` is empty or missing entirely. Reading google.maps.Map
 * there produced "e.Map is not a constructor", and reading importLibrary there
 * produced "bootstrap did not initialise" - two symptoms of the same race.
 */
const CALLBACK_NAME = "__wapzioGoogleMapsReady";
const LOAD_TIMEOUT_MS = 20000;

const injectScript = (key: string, language: string): Promise<void> =>
  new Promise<void>((resolve, reject) => {
    if ((window as any).google?.maps?.Map) {
      resolve();
      return;
    }

    // Google refuses to load twice and warns on the console; the id keeps a
    // second mount from adding another tag while the first is still in flight.
    if (document.getElementById("wapzio-google-maps")) {
      const started = Date.now();
      const poll = window.setInterval(() => {
        if ((window as any).google?.maps?.Map) {
          window.clearInterval(poll);
          resolve();
        } else if (Date.now() - started > LOAD_TIMEOUT_MS) {
          window.clearInterval(poll);
          reject(new Error("Google Maps did not finish loading"));
        }
      }, 100);
      return;
    }

    const timeout = window.setTimeout(() => {
      // A key Google rejects never calls back: it logs its own named error and
      // stops. Without this the UI would sit on the spinner forever.
      reject(
        new Error(
          "Google Maps did not call back within 20s - check the browser console for a Google Maps JavaScript API error naming the key restriction",
        ),
      );
    }, LOAD_TIMEOUT_MS);

    (window as any)[CALLBACK_NAME] = () => {
      window.clearTimeout(timeout);
      resolve();
    };

    const script = document.createElement("script");
    script.id = "wapzio-google-maps";
    // `libraries=marker` provides AdvancedMarkerElement, used only where a Map
    // ID is configured. `callback` is mandatory alongside `loading=async`.
    script.src =
      `https://maps.googleapis.com/maps/api/js` +
      `?key=${encodeURIComponent(key)}` +
      `&language=${encodeURIComponent(language)}` +
      `&libraries=marker` +
      `&loading=async` +
      `&callback=${CALLBACK_NAME}`;
    script.async = true;
    script.onerror = () => {
      window.clearTimeout(timeout);
      reject(new Error("Google Maps script failed to load"));
    };
    document.head.appendChild(script);
  });

const loadScript = (key: string, language: string): Promise<void> => {
  if (typeof window === "undefined") return Promise.resolve();

  if ((window as any).google?.maps?.Map) return Promise.resolve();

  if (!scriptPromise) {
    scriptPromise = (async () => {
      await injectScript(key, language);

      const maps = (window as any).google?.maps;
      if (typeof maps?.Map !== "function") {
        throw new Error("Google Maps loaded without the maps library");
      }

      // Belt and braces for the marker library: `libraries=marker` in the URL
      // normally covers it, and importLibrary is a no-op when it is already
      // there. Failure is not fatal - markers fall back to the classic class.
      if (typeof maps.importLibrary === "function" && !maps.marker) {
        try {
          await maps.importLibrary("marker");
        } catch (err) {
          console.warn("[Maps] marker library unavailable:", err);
        }
      }
    })().catch((err) => {
      // A rejected promise cached forever would make every later mount fail
      // even after the key is fixed. The tag is dropped too, so the retry is
      // not blocked by the id guard above.
      scriptPromise = null;
      document.getElementById("wapzio-google-maps")?.remove();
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
