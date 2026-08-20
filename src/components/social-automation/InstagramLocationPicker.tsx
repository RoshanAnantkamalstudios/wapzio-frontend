/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { Input } from "@/src/elements/ui/input";
import { useLazySearchInstagramLocationsQuery } from "@/src/redux/api/instagramPublishApi";
import { Loader2, MapPin, X } from "lucide-react";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

export type ComposerLocation = { id: string; name: string; address?: string };

interface InstagramLocationPickerProps {
  workspaceId?: string;
  value: ComposerLocation | null;
  disabled?: boolean;
  onChange: (next: ComposerLocation | null) => void;
}

// Meta rate limits Pages Search, and a search per keystroke is both slower and
// noisier than one a moment after typing stops.
const DEBOUNCE_MS = 400;
const MIN_QUERY = 2;

/**
 * Instagram tags a place by the id of the Facebook Page that represents it, so the
 * only source of ids is Pages Search. The parent hides this entirely when the
 * connection cannot reach that endpoint.
 */
const InstagramLocationPicker: React.FC<InstagramLocationPickerProps> = ({
  workspaceId,
  value,
  disabled,
  onChange,
}) => {
  const { t } = useTranslation();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<ComposerLocation[]>([]);
  const [notice, setNotice] = useState<string | null>(null);
  const [search, { isFetching }] = useLazySearchInstagramLocationsQuery();

  useEffect(() => {
    const term = query.trim();
    // Nothing to search yet. The list is not cleared here — rendering is gated on
    // the same condition, so clearing would only cost an extra render.
    if (value || term.length < MIN_QUERY || !workspaceId) return;

    const timer = setTimeout(() => {
      search({ workspace_id: workspaceId, q: term })
        .unwrap()
        .then((res: any) => {
          setResults(res?.locations || []);
          // The backend answers 200 with a reason rather than an error, so a tenant
          // whose token cannot search is told why instead of seeing nothing.
          setNotice(res?.locations?.length ? null : res?.error || t("No places matched."));
        })
        .catch(() => setNotice(t("Could not search places right now.")));
    }, DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [query, workspaceId, value, search, t]);

  if (value) {
    return (
      <div className="flex items-center gap-2 h-11 px-3 rounded-lg border border-slate-200 dark:border-(--card-border-color) bg-slate-50 dark:bg-(--page-body-bg)">
        <MapPin className="w-4 h-4 text-primary shrink-0" />
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-medium text-slate-800 dark:text-gray-100 truncate">{value.name}</span>
          {value.address && <span className="block text-[11px] text-slate-400 truncate">{value.address}</span>}
        </span>
        <button
          type="button"
          onClick={() => {
            onChange(null);
            setQuery("");
          }}
          disabled={disabled}
          aria-label={t("Remove location")}
          className="text-slate-400 hover:text-slate-600 dark:hover:text-gray-200 shrink-0 cursor-pointer disabled:opacity-50"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <div>
      {/* The icons are positioned against the field alone. Anchoring them to a box
          that also contained the results list dropped the pin into the middle of it. */}
      <div className="relative">
        <MapPin className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t("Search for a place")}
          disabled={disabled}
          className="h-11 ps-9 bg-(--input-color) dark:bg-(--page-body-bg) border-slate-200 dark:border-(--card-border-color)"
        />
        {isFetching && (
          <Loader2 className="absolute end-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 animate-spin" />
        )}
      </div>

      {query.trim().length >= MIN_QUERY && (results.length > 0 || notice) && (
        <div className="mt-2 rounded-lg border border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) max-h-48 overflow-y-auto custom-scrollbar">
          {results.length ? (
            results.map((place) => (
              <button
                key={place.id}
                type="button"
                onClick={() => {
                  onChange(place);
                  setResults([]);
                  setNotice(null);
                }}
                className="w-full text-start px-3 py-2 hover:bg-slate-50 dark:hover:bg-(--table-hover) cursor-pointer"
              >
                <span className="block text-sm text-slate-800 dark:text-gray-100 truncate">{place.name}</span>
                {place.address && <span className="block text-[11px] text-slate-400 truncate">{place.address}</span>}
              </button>
            ))
          ) : (
            <p className="px-3 py-2 text-xs text-slate-500 dark:text-gray-400">{notice}</p>
          )}
        </div>
      )}
    </div>
  );
};

export default InstagramLocationPicker;
