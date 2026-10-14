/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { CITY_RADIUS_KM } from "@/src/data/facebook";
import { Badge } from "@/src/elements/ui/badge";
import { Input } from "@/src/elements/ui/input";
import { Label } from "@/src/elements/ui/label";
import useGoogleMaps from "@/src/hooks/useGoogleMaps";
import { cn } from "@/src/lib/utils";
import {
  GeoLocationSelectorProps,
  MetaGeoCity,
  MetaGeoLocations,
  MetaGeoRegion,
  MetaGeoSearchResult,
} from "@/src/types/facebook";
import {
  AlertTriangle,
  Building2,
  Globe,
  Loader2,
  MapPin,
  Search,
  X,
} from "lucide-react";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

/**
 * Location targeting for a Facebook ad set.
 *
 * Division of labour, which is not obvious and matters:
 *   - Meta owns the choice. An ad set can only be targeted with Meta's own
 *     `adgeolocation` keys, so the search box queries Meta, never Google.
 *   - Google owns the picture. It turns a chosen place into coordinates for a
 *     marker, and turns a map click back into a place name that is then looked
 *     up in Meta's index.
 *
 * Anything picked on the map is therefore still resolved through Meta before it
 * can be added, and a place Google knows but Meta does not cannot be targeted.
 */

const MIN_RADIUS_KM = CITY_RADIUS_KM.min;
const MAX_RADIUS_KM = CITY_RADIUS_KM.max;
const DEFAULT_RADIUS_KM = CITY_RADIUS_KM.default;

type MarkerPoint = {
  id: string;
  name: string;
  lat: number;
  lng: number;
  radiusKm?: number;
};

const typeMeta: Record<string, { icon: React.ElementType; className: string; label: string }> = {
  country: { icon: Globe, className: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20", label: "Country" },
  region: { icon: Building2, className: "bg-blue-500/10 text-blue-600 border-blue-500/20", label: "Region" },
  city: { icon: MapPin, className: "bg-amber-500/10 text-amber-600 border-amber-500/20", label: "City" },
};

const GeoLocationSelector: React.FC<GeoLocationSelectorProps> = ({ value, onChange }) => {
  const { t } = useTranslation();
  const { config, ready, loading: configLoading, error: mapsError } = useGoogleMaps();

  const mapDivRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<any>(null);
  const overlaysRef = useRef<any[]>([]);
  const searchBoxRef = useRef<HTMLDivElement | null>(null);

  const [query, setQuery] = useState("");
  const [results, setResults] = useState<MetaGeoSearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [openResults, setOpenResults] = useState(false);
  const [locating, setLocating] = useState(false);
  const [points, setPoints] = useState<MarkerPoint[]>([]);
  // Set when Google loads but the map still cannot be constructed, so the
  // fallback panel is shown instead of an empty div that looks like a bug.
  const [mapFailed, setMapFailed] = useState(false);
  // Google's own wording, surfaced in the panel. Every realistic cause here is
  // a key restriction, and "check the key" without saying which restriction
  // Google objected to sends people back to the console to guess.
  const [mapErrorDetail, setMapErrorDetail] = useState<string | null>(null);

  const countries = useMemo(() => value?.countries || [], [value]);
  const regions = useMemo(() => value?.regions || [], [value]);
  const cities = useMemo(() => value?.cities || [], [value]);
  const totalSelected = countries.length + regions.length + cities.length;

  const emit = useCallback(
    (patch: Partial<MetaGeoLocations>) => {
      onChange({
        countries: patch.countries ?? countries,
        regions: patch.regions ?? regions,
        cities: patch.cities ?? cities,
      });
    },
    [onChange, countries, regions, cities],
  );

  // Meta rejects an ad set with no location, and the old default was a
  // hard-coded "US" that nobody in this market wants. The platform default
  // (India unless the superadmin changed it) is filled in once per mount and
  // only while nothing at all is selected, so clearing the list stays cleared.
  const prefilledRef = useRef(false);
  useEffect(() => {
    if (prefilledRef.current || configLoading) return;
    if (totalSelected > 0) {
      prefilledRef.current = true;
      return;
    }
    if (!config.default_country) return;
    prefilledRef.current = true;
    emit({ countries: [config.default_country] });
  }, [configLoading, config.default_country, totalSelected, emit]);

  /* ----------------------------------------------------------------------- */
  /* Search - Meta's index, debounced                                         */
  /* ----------------------------------------------------------------------- */

  useEffect(() => {
    const term = query.trim();
    const controller = new AbortController();

    // Every state change happens inside the debounce callback, never in the
    // effect body - a synchronous setState here would re-render on each
    // keystroke before the request is even scheduled.
    const timer = setTimeout(async () => {
      if (term.length < 2) {
        setResults([]);
        setSearching(false);
        return;
      }

      setSearching(true);
      try {
        const res = await fetch(
          `/api/facebook-ads/geo-search?q=${encodeURIComponent(term)}&types=country,region,city&limit=25`,
          { signal: controller.signal },
        );
        const json = await res.json();
        setResults(Array.isArray(json?.data) ? json.data : []);
        setOpenResults(true);
      } catch (err: any) {
        if (err?.name !== "AbortError") setResults([]);
      } finally {
        setSearching(false);
      }
    }, 350);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  // Clicking anywhere else closes the result list.
  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setOpenResults(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const isSelected = useCallback(
    (item: MetaGeoSearchResult) => {
      if (item.type === "country") return countries.includes(item.key);
      if (item.type === "region") return regions.some((r) => r.key === item.key);
      if (item.type === "city") return cities.some((c) => c.key === item.key);
      return false;
    },
    [countries, regions, cities],
  );

  const addResult = useCallback(
    (item: MetaGeoSearchResult) => {
      if (isSelected(item)) {
        toast.info(`${item.name} ${t("already_selected", "is already selected")}`);
        return;
      }

      if (item.type === "country") {
        emit({ countries: [...countries, item.key] });
      } else if (item.type === "region") {
        const region: MetaGeoRegion = {
          key: item.key,
          name: item.name,
          country_code: item.country_code,
        };
        emit({ regions: [...regions, region] });
      } else if (item.type === "city") {
        const city: MetaGeoCity = {
          key: item.key,
          name: item.name,
          country_code: item.country_code,
          region: item.region,
          radius: DEFAULT_RADIUS_KM,
          distance_unit: "kilometer",
        };
        emit({ cities: [...cities, city] });
      } else {
        toast.error(t("location_type_unsupported", "This location type cannot be targeted"));
        return;
      }

      setQuery("");
      setResults([]);
      setOpenResults(false);
    },
    [isSelected, emit, countries, regions, cities, t],
  );

  const removeCountry = (code: string) => emit({ countries: countries.filter((c) => c !== code) });
  const removeRegion = (key: string) => emit({ regions: regions.filter((r) => r.key !== key) });
  const removeCity = (key: string) => emit({ cities: cities.filter((c) => c.key !== key) });

  const setCityRadius = (key: string, radius: number) => {
    const clamped = Math.min(MAX_RADIUS_KM, Math.max(MIN_RADIUS_KM, Math.round(radius || DEFAULT_RADIUS_KM)));
    emit({ cities: cities.map((c) => (c.key === key ? { ...c, radius: clamped } : c)) });
  };

  /* ----------------------------------------------------------------------- */
  /* Coordinates - Google, only to draw what Meta already accepted            */
  /* ----------------------------------------------------------------------- */

  useEffect(() => {
    let active = true;

    const resolve = async () => {
      const wanted: { id: string; query: string; country: string | null; radiusKm?: number; name: string }[] = [
        ...countries.map((code) => ({ id: `country:${code}`, query: code, country: code, name: code })),
        ...regions.map((r) => ({
          id: `region:${r.key}`,
          query: [r.name, r.country_code].filter(Boolean).join(", "),
          country: r.country_code || null,
          name: r.name,
        })),
        ...cities.map((c) => ({
          id: `city:${c.key}`,
          query: [c.name, c.region, c.country_code].filter(Boolean).join(", "),
          country: c.country_code || null,
          radiusKm: c.radius || DEFAULT_RADIUS_KM,
          name: c.name,
        })),
      ];

      const wantedIds = new Set(wanted.map((w) => w.id));
      // Radius edits change nothing about position, so keep known coordinates
      // and only geocode ids we have never seen.
      const kept = points.filter((p) => wantedIds.has(p.id));
      const known = new Map(kept.map((p) => [p.id, p]));
      const missing = wanted.filter((w) => !known.has(w.id));

      const next: MarkerPoint[] = wanted
        .map((w) => {
          const hit = known.get(w.id);
          return hit ? { ...hit, radiusKm: w.radiusKm, name: w.name } : null;
        })
        .filter(Boolean) as MarkerPoint[];

      if (missing.length === 0) {
        // Only publish when something actually moved, or this effect re-runs
        // forever off its own setState.
        const changed =
          next.length !== points.length ||
          next.some((p, i) => p.id !== points[i]?.id || p.radiusKm !== points[i]?.radiusKm);
        if (changed && active) setPoints(next);
        return;
      }

      const resolved = await Promise.all(
        missing.map(async (w) => {
          try {
            const res = await fetch(
              `/api/maps/geocode/forward?q=${encodeURIComponent(w.query)}${w.country ? `&country=${encodeURIComponent(w.country)}` : ""}`,
            );
            const json = await res.json();
            if (!json?.data) return null;
            return {
              id: w.id,
              name: w.name,
              lat: json.data.lat,
              lng: json.data.lng,
              radiusKm: w.radiusKm,
            } as MarkerPoint;
          } catch {
            return null;
          }
        }),
      );

      if (!active) return;
      setPoints([...next, ...(resolved.filter(Boolean) as MarkerPoint[])]);
    };

    resolve();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [countries, regions, cities]);

  /* ----------------------------------------------------------------------- */
  /* Map                                                                      */
  /* ----------------------------------------------------------------------- */

  const handleMapClick = useCallback(
    async (lat: number, lng: number) => {
      setLocating(true);
      try {
        const geoRes = await fetch(`/api/maps/geocode/reverse?lat=${lat}&lng=${lng}`);
        const geoJson = await geoRes.json();

        if (!geoRes.ok || !geoJson?.data) {
          toast.error(geoJson?.message || t("error_identifying_location", "Error identifying location"));
          return;
        }

        const { city, state, country, country_code: countryCode } = geoJson.data;
        // Most specific first: a click on a city should target that city, not
        // the whole country it happens to sit in.
        const attempts = [city, state, country].filter(Boolean) as string[];

        for (const term of attempts) {
          const res = await fetch(
            `/api/facebook-ads/geo-search?q=${encodeURIComponent(term)}&types=country,region,city&limit=10${countryCode ? `&country_code=${countryCode}` : ""}`,
          );
          const json = await res.json();
          const list: MetaGeoSearchResult[] = Array.isArray(json?.data) ? json.data : [];

          const match =
            list.find(
              (r) =>
                r.name.toLowerCase() === term.toLowerCase() &&
                (!countryCode || !r.country_code || r.country_code === countryCode),
            ) || list[0];

          if (match) {
            addResult(match);
            toast.success(`${t("added", "Added")} ${match.label || match.name}`);
            return;
          }
        }

        toast.error(
          t("location_not_targetable", "Facebook has no targetable location here"),
        );
      } catch {
        toast.error(t("error_identifying_location", "Error identifying location"));
      } finally {
        setLocating(false);
      }
    },
    [addResult, t],
  );

  // Keeps the click handler fresh without tearing the map down on every render.
  const clickHandlerRef = useRef(handleMapClick);
  useEffect(() => {
    clickHandlerRef.current = handleMapClick;
  }, [handleMapClick]);

  useEffect(() => {
    if (!ready || !mapDivRef.current || mapRef.current) return;

    let cancelled = false;

    // Deferred so no state is set synchronously from the effect body, and the
    // container is laid out before Google measures it.
    const init = () => {
      if (cancelled || !mapDivRef.current || mapRef.current) return;

      const maps = (window as any).google?.maps;
      const options: any = {
        center: config.default_center,
        zoom: config.default_zoom,
        disableDefaultUI: true,
        zoomControl: true,
        gestureHandling: "cooperative",
        clickableIcons: false,
      };
      // A Map ID is what enables vector rendering and Advanced Markers.
      // Passing an empty one is an error, so it is only set when configured.
      if (config.map_id) options.mapId = config.map_id;

      // Contained on purpose: location targeting works without a map, so a
      // Google failure must degrade to the fallback panel rather than throw
      // through render and take the whole campaign wizard down with it.
      try {
        if (typeof maps?.Map !== "function") {
          throw new Error("google.maps.Map is unavailable");
        }

        const map = new maps.Map(mapDivRef.current, options);
        map.addListener("click", (e: any) => {
          if (!e?.latLng) return;
          clickHandlerRef.current(e.latLng.lat(), e.latLng.lng());
        });
        mapRef.current = map;
        setMapFailed(false);
        setMapErrorDetail(null);
      } catch (err) {
        console.error("[Maps] failed to initialise:", err);
        setMapFailed(true);
        setMapErrorDetail((err as Error)?.message || String(err));
      }
    };

    queueMicrotask(init);
    return () => {
      cancelled = true;
    };
  }, [ready, config.default_center, config.default_zoom, config.map_id]);

  // Redraw markers and radius circles whenever the selection changes.
  useEffect(() => {
    if (!ready || !mapRef.current) return;

    const maps = (window as any).google?.maps;
    if (!maps) return;
    const map = mapRef.current;

    overlaysRef.current.forEach((o) => {
      if (typeof o.setMap === "function") o.setMap(null);
      else o.map = null;
    });
    overlaysRef.current = [];

    const useAdvanced = !!config.map_id && !!maps.marker?.AdvancedMarkerElement;

    // Contained for the same reason the map creation is: a drawing failure
    // must not throw through render.
    try {
      points.forEach((p) => {
        const position = { lat: p.lat, lng: p.lng };

        const marker = useAdvanced
          ? new maps.marker.AdvancedMarkerElement({ map, position, title: p.name })
          : new maps.Marker({ map, position, title: p.name });
        overlaysRef.current.push(marker);

        if (p.radiusKm) {
          const circle = new maps.Circle({
            map,
            center: position,
            radius: p.radiusKm * 1000,
            strokeColor: "#059669",
            strokeOpacity: 0.8,
            strokeWeight: 1.5,
            fillColor: "#059669",
            fillOpacity: 0.12,
            clickable: false,
          });
          overlaysRef.current.push(circle);
        }
      });

      if (points.length === 0) {
        map.setCenter(config.default_center);
        map.setZoom(config.default_zoom);
        return;
      }

      if (points.length === 1) {
        map.setCenter({ lat: points[0].lat, lng: points[0].lng });
        map.setZoom(points[0].radiusKm ? 9 : 5);
        return;
      }

      const bounds = new maps.LatLngBounds();
      points.forEach((p) => bounds.extend({ lat: p.lat, lng: p.lng }));
      map.fitBounds(bounds, 48);
    } catch (err) {
      console.error("[Maps] failed to draw locations:", err);
    }
  }, [ready, points, config.default_center, config.default_zoom, config.map_id]);

  useEffect(
    () => () => {
      overlaysRef.current.forEach((o) => {
        if (typeof o.setMap === "function") o.setMap(null);
        else o.map = null;
      });
      overlaysRef.current = [];
      mapRef.current = null;
    },
    [],
  );

  /* ----------------------------------------------------------------------- */
  /* Render                                                                   */
  /* ----------------------------------------------------------------------- */

  const mapUnavailableMessage = () => {
    if (mapsError || mapFailed)
      return t("map_load_failed", "Map could not be loaded. Check the Google Maps key.");
    if (config.reason === "MAPS_NOT_CONFIGURED")
      return t("map_not_configured", "Google Maps is not configured. Ask your administrator to add a Maps key.");
    if (config.reason === "MAPS_DISABLED")
      return t("map_disabled", "Google Maps is switched off for this platform.");
    if (config.reason === "MAPS_PROVIDER_DISABLED")
      return t("map_provider_disabled", "Map preview is disabled.");
    return t("map_unavailable", "Map preview unavailable.");
  };

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <Label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
          <Globe size={14} className="text-primary" />
          {t("location_targeting")}
        </Label>

        <div className="relative" ref={searchBoxRef}>
          <div className="relative">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => results.length > 0 && setOpenResults(true)}
              placeholder={t("search_countries_regions_cities", "Search countries, regions or cities")}
              className="h-12 pl-9 pr-9 bg-white dark:bg-(--page-body-bg) border-slate-200 dark:border-(--card-border-color)"
            />
            {searching && (
              <Loader2 className="w-4 h-4 animate-spin text-emerald-500 absolute right-3 top-1/2 -translate-y-1/2" />
            )}
          </div>

          {openResults && (
            <div className="absolute z-50 mt-1 w-full max-h-72 overflow-y-auto rounded-lg border border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) shadow-lg">
              {results.length === 0 && !searching && (
                <div className="px-3 py-3 text-xs text-slate-500">
                  {t("no_locations_found", "No locations found")}
                </div>
              )}
              {results.map((item) => {
                const meta = typeMeta[item.type] || typeMeta.city;
                const Icon = meta.icon;
                const already = isSelected(item);
                return (
                  <button
                    type="button"
                    key={`${item.type}:${item.key}`}
                    onClick={() => addResult(item)}
                    disabled={already}
                    className={cn(
                      "w-full flex items-center gap-3 px-3 py-2.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors",
                      already && "opacity-50 cursor-not-allowed",
                    )}
                  >
                    <Icon size={14} className="text-slate-400 shrink-0" />
                    <span className="flex-1 text-sm text-slate-700 dark:text-slate-200 truncate">
                      {item.label || item.name}
                    </span>
                    <Badge variant="outline" className={cn("text-[10px] shrink-0", meta.className)}>
                      {meta.label}
                    </Badge>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {totalSelected === 0 && (
          <p className="text-[11px] text-slate-400">
            {t("no_location_selected_hint", "Pick at least one location, or click the map.")}
          </p>
        )}

        {totalSelected > 0 && (
          <div className="flex flex-wrap gap-2">
            {countries.map((code) => (
              <Badge
                key={`c-${code}`}
                variant="outline"
                className={cn("gap-1.5 py-1.5 pl-2 pr-1.5", typeMeta.country.className)}
              >
                <Globe size={12} />
                {code}
                <button type="button" onClick={() => removeCountry(code)} aria-label={`Remove ${code}`}>
                  <X size={12} className="opacity-60 hover:opacity-100" />
                </button>
              </Badge>
            ))}
            {regions.map((r) => (
              <Badge
                key={`r-${r.key}`}
                variant="outline"
                className={cn("gap-1.5 py-1.5 pl-2 pr-1.5", typeMeta.region.className)}
              >
                <Building2 size={12} />
                {r.name}
                <button type="button" onClick={() => removeRegion(r.key)} aria-label={`Remove ${r.name}`}>
                  <X size={12} className="opacity-60 hover:opacity-100" />
                </button>
              </Badge>
            ))}
          </div>
        )}

        {cities.length > 0 && (
          <div className="space-y-2 pt-1">
            <Label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              {t("cities_and_radius", "Cities & radius")}
            </Label>
            {cities.map((c) => (
              <div
                key={`city-${c.key}`}
                className="flex items-center gap-3 rounded-lg border border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--page-body-bg) px-3 py-2"
              >
                <MapPin size={14} className="text-amber-500 shrink-0" />
                <span className="text-sm text-slate-700 dark:text-slate-200 flex-1 truncate">
                  {[c.name, c.region].filter(Boolean).join(", ") || c.key}
                </span>
                <input
                  type="range"
                  min={MIN_RADIUS_KM}
                  max={MAX_RADIUS_KM}
                  value={c.radius || DEFAULT_RADIUS_KM}
                  onChange={(e) => setCityRadius(c.key, Number(e.target.value))}
                  className="w-28 sm:w-40 accent-emerald-600"
                  aria-label={`${c.name} radius`}
                />
                <span className="text-xs font-semibold text-slate-500 w-14 text-right tabular-nums">
                  {c.radius || DEFAULT_RADIUS_KM} km
                </span>
                <button type="button" onClick={() => removeCity(c.key)} aria-label={`Remove ${c.name}`}>
                  <X size={14} className="text-slate-400 hover:text-red-500" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="relative h-75 sm:h-100 w-full rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-inner">
        {ready && !mapFailed ? (
          <div ref={mapDivRef} className="h-full w-full" />
        ) : (
          <div className="h-full w-full flex flex-col items-center justify-center gap-2 bg-slate-50 dark:bg-(--page-body-bg) px-6 text-center">
            {configLoading && !mapFailed ? (
              <Loader2 className="w-5 h-5 animate-spin text-emerald-500" />
            ) : (
              <>
                <AlertTriangle size={18} className="text-amber-500" />
                <p className="text-xs text-slate-500 max-w-xs">{mapUnavailableMessage()}</p>
                {(mapsError || mapErrorDetail) && (
                  <p className="text-[10px] text-slate-400 max-w-md break-words">
                    {mapErrorDetail || mapsError}
                  </p>
                )}
                <p className="text-[10px] text-slate-400">
                  {t("map_optional_hint", "Location targeting still works without the map.")}
                </p>
              </>
            )}
          </div>
        )}

        {ready && !mapFailed && (
          <>
            <div className="absolute top-4 right-4 z-10 bg-white/90 dark:bg-(--dark-body) backdrop-blur-sm px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-2">
              {locating ? (
                <>
                  <Loader2 size={12} className="animate-spin text-emerald-500" />
                  <span className="text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                    {t("identifying_country")}
                  </span>
                </>
              ) : (
                <>
                  <MapPin size={14} className="text-emerald-500" />
                  <span className="text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                    {totalSelected} {t("locations_selected")}
                  </span>
                </>
              )}
            </div>

            <div className="absolute bottom-4 left-4 z-10 bg-white/70 dark:bg-slate-900/70 backdrop-blur-[2px] px-2 py-1 rounded text-[10px] text-slate-500 border border-slate-200/40">
              {t("click_map_to_add_location", "Click the map to add a location")}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default GeoLocationSelector;
