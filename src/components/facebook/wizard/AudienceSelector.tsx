/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Input } from "@/src/elements/ui/input";
import { Label } from "@/src/elements/ui/label";
import { Badge } from "@/src/elements/ui/badge";
import { Button } from "@/src/elements/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/src/elements/ui/select";
import { cn } from "@/src/lib/utils";
import { AUDIENCE_SUBTYPE_LABELS, LOOKALIKE_RATIO_OPTIONS } from "@/src/data/facebook";
import { useCreateFbLookalikeMutation, useGetFbAudiencesQuery } from "@/src/redux/api/facebookApi";
import { AlertTriangle, ExternalLink, Loader2, Lock, Minus, Plus, RefreshCw, Search, Sparkles, Users, X } from "lucide-react";

/**
 * Custom, lookalike and saved audiences — people Meta already knows for the
 * ad account: customer lists, website visitors, people who engaged, and
 * lookalikes built from them. Listed from Meta; an audience is included or
 * excluded by its Meta id, as everything else on this step is.
 *
 * Two things here act on Meta: building a lookalike (a new audience on the
 * account, which Meta then fills in) and applying a saved audience, which
 * replaces the targeting fields above with the saved ones.
 */

export interface MetaAudienceRef {
  id: string;
  name: string;
  subtype?: string | null;
}

interface AudienceSelectorProps {
  adAccountId?: string;
  included: MetaAudienceRef[];
  excluded: MetaAudienceRef[];
  onChange: (included: MetaAudienceRef[], excluded: MetaAudienceRef[]) => void;
  /** A Special Ad Category is declared: Meta allows no lookalike on those ads. */
  restricted?: boolean;
  /** The first country the ad set targets — the default for a lookalike. */
  defaultCountry?: string;
  onApplySaved?: (targetingForm: any, name: string) => void;
}

const compact = new Intl.NumberFormat(undefined, { notation: "compact", maximumFractionDigits: 1 });

const sizeLabel = (a: { size_lower?: number | null; size_upper?: number | null }) => {
  const lo = a.size_lower;
  const hi = a.size_upper;
  if (!lo && !hi) return null;
  if (lo && hi && lo !== hi) return `${compact.format(lo)} – ${compact.format(hi)}`;
  return compact.format((hi || lo) as number);
};

export const AudienceSelector: React.FC<AudienceSelectorProps> = ({
  adAccountId,
  included,
  excluded,
  onChange,
  restricted,
  defaultCountry,
  onApplySaved,
}) => {
  const { t } = useTranslation();
  const inc = useMemo(() => (Array.isArray(included) ? included : []), [included]);
  const exc = useMemo(() => (Array.isArray(excluded) ? excluded : []), [excluded]);

  const { data, isFetching, isError, refetch } = useGetFbAudiencesQuery(
    { ad_account_id: adAccountId as string },
    { skip: !adAccountId },
  );
  const custom: any[] = useMemo(() => data?.data?.custom || [], [data]);
  const saved: any[] = useMemo(() => data?.data?.saved || [], [data]);
  const terms = data?.data?.terms;
  const termsMissing = !!terms && terms.custom_audience_tos === false;

  const [query, setQuery] = useState("");
  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    return custom.filter((a) => !term || String(a.name).toLowerCase().includes(term)).slice(0, 60);
  }, [custom, query]);

  const chosen = (id: string) => inc.some((a) => a.id === id) || exc.some((a) => a.id === id);
  const add = (a: any, where: "include" | "exclude") => {
    if (chosen(a.id)) {
      toast.info(`${a.name} ${t("already_selected", "is already selected")}`);
      return;
    }
    const ref: MetaAudienceRef = { id: String(a.id), name: a.name, subtype: a.subtype || null };
    if (where === "include") onChange([...inc, ref], exc);
    else onChange(inc, [...exc, ref]);
  };
  const removeIncluded = (id: string) => onChange(inc.filter((a) => a.id !== id), exc);
  const removeExcluded = (id: string) => onChange(inc, exc.filter((a) => a.id !== id));

  // --- lookalike -----------------------------------------------------------
  const [lookalikeOpen, setLookalikeOpen] = useState(false);
  const [source, setSource] = useState("");
  const [country, setCountry] = useState((defaultCountry || "IN").toUpperCase());
  const [ratio, setRatio] = useState<number>(LOOKALIKE_RATIO_OPTIONS[0].value);
  const [lookalikeName, setLookalikeName] = useState("");
  const [createLookalike, { isLoading: isCreating }] = useCreateFbLookalikeMutation();
  const sources = custom.filter((a) => a.subtype !== "LOOKALIKE");

  const buildLookalike = async () => {
    if (!source) {
      toast.error(t("lookalike_needs_source", "Choose an audience to base it on."));
      return;
    }
    try {
      const result = await createLookalike({
        ad_account_id: adAccountId as string,
        origin_audience_id: source,
        country: country.trim().toUpperCase(),
        ratio,
        name: lookalikeName.trim() || undefined,
      }).unwrap();
      const created = result?.data;
      if (created?.id) {
        onChange([...inc, { id: String(created.id), name: created.name, subtype: "LOOKALIKE" }], exc);
      }
      toast.success(t("lookalike_created", "Lookalike created. Meta fills it in over the next hours; the ad set can use it now."));
      setLookalikeOpen(false);
      setSource("");
      setLookalikeName("");
    } catch (err: any) {
      const message = err?.data?.error || t("lookalike_failed", "Meta could not create the lookalike.");
      toast.error(message);
    }
  };

  const subtypeLabel = (s?: string | null) => (s ? AUDIENCE_SUBTYPE_LABELS[s] || s : "");

  return (
    <div className="space-y-3">
      <Label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
        <Users size={14} className="text-primary" />
        {t("audiences", "Audiences")}
        <span className="normal-case font-medium text-[10px] text-slate-400 tracking-normal">{t("optional", "optional")}</span>
      </Label>
      <p className="text-[11px] text-slate-400 -mt-1">
        {t("audiences_hint", "People Meta already knows for you: customer lists, website visitors, people who engaged, and lookalikes built from them.")}
      </p>

      {!adAccountId ? (
        <p className="text-[11px] text-amber-600">{t("audiences_need_account", "Choose an ad account first.")}</p>
      ) : isError ? (
        <div className="flex items-center gap-2 text-xs text-red-600">
          <AlertTriangle size={14} />
          {t("audiences_load_failed", "Could not read the audiences from Meta.")}
          <button type="button" onClick={() => refetch()} className="underline font-bold">
            {t("try_again", "Try again")}
          </button>
        </div>
      ) : (
        <>
          {termsMissing && (
            <div className="flex gap-2.5 p-3 rounded-lg bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/50">
              <AlertTriangle size={14} className="shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
              <div className="text-[11px] sm:text-xs text-slate-700 dark:text-slate-300 space-y-1.5">
                <p className="font-bold">{t("audience_terms_title", "Meta's Custom Audience terms are not accepted for this ad account")}</p>
                <p>{t("audience_terms_body", "Meta needs the ad account owner to accept them once before lookalikes can be built. Accept them in Meta, then press Check again.")}</p>
                <div className="flex flex-wrap gap-3 pt-0.5">
                  <a href={terms.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-bold text-blue-600">
                    {t("accept_audience_terms", "Accept the terms in Meta")} <ExternalLink size={12} />
                  </a>
                  <button type="button" onClick={() => refetch()} className="inline-flex items-center gap-1 font-bold text-slate-600 dark:text-slate-300">
                    <RefreshCw size={12} className={cn(isFetching && "animate-spin")} /> {t("check_again", "Check again")}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Existing audiences */}
          <div className="rounded-lg border border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--page-body-bg)">
            <div className="relative border-b border-slate-100 dark:border-(--card-border-color)">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t("search_audiences", "Search your audiences")}
                className="h-11 pl-9 pr-9 border-none bg-transparent focus-visible:ring-0"
              />
              {isFetching && <Loader2 className="w-4 h-4 animate-spin text-emerald-500 absolute right-3 top-1/2 -translate-y-1/2" />}
            </div>
            <div className="max-h-60 overflow-y-auto table-custom-scrollbar">
              {!isFetching && custom.length === 0 && (
                <p className="px-3 py-3 text-xs text-slate-500">
                  {t("no_audiences_yet", "No custom audiences on this ad account yet. Create one in Meta Ads Manager under Audiences, or build a lookalike below from one you have.")}
                </p>
              )}
              {custom.length > 0 && visible.length === 0 && (
                <p className="px-3 py-3 text-xs text-slate-500">{t("no_audiences_found", "No audience matches that.")}</p>
              )}
              {visible.map((a) => {
                const taken = chosen(a.id);
                const size = sizeLabel(a);
                return (
                  <div key={a.id} className={cn("flex items-center gap-3 px-3 py-2 border-b last:border-b-0 border-slate-50 dark:border-(--card-border-color)", taken && "opacity-50")}>
                    <span className="flex-1 min-w-0">
                      <span className="block text-sm text-slate-700 dark:text-slate-200 truncate">{a.name}</span>
                      <span className="block text-[10px] text-slate-400 truncate">
                        {subtypeLabel(a.subtype)}
                        {a.lookalike?.country ? ` · ${a.lookalike.country} ${Math.round((a.lookalike.ratio || 0) * 100)}%` : ""}
                        {size ? ` · ${size}` : ""}
                        {!a.ready && a.status ? ` · ${a.status}` : ""}
                      </span>
                    </span>
                    <Button type="button" variant="outline" size="sm" disabled={taken} onClick={() => add(a, "include")} className="h-7 px-2 text-[11px] font-bold gap-1 rounded-md">
                      <Plus size={12} /> {t("include_audience", "Include")}
                    </Button>
                    <Button type="button" variant="outline" size="sm" disabled={taken} onClick={() => add(a, "exclude")} className="h-7 px-2 text-[11px] font-bold gap-1 rounded-md text-rose-600">
                      <Minus size={12} /> {t("exclude_audience", "Exclude")}
                    </Button>
                  </div>
                );
              })}
            </div>
          </div>

          {inc.length === 0 && exc.length === 0 ? (
            <p className="text-[11px] text-slate-400">
              {t("no_audience_selected_hint", "None chosen — targeting is by location, age, interests and the options above.")}
            </p>
          ) : (
            <div className="space-y-2">
              {inc.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{t("included_audiences", "Included")}</span>
                  {inc.map((a) => (
                    <Badge key={a.id} variant="outline" className="gap-1.5 py-1.5 pl-2 pr-1.5 text-emerald-700 border-emerald-200 bg-emerald-50/60 dark:text-emerald-300 dark:border-emerald-900/50 dark:bg-emerald-950/20">
                      {a.name}
                      {a.subtype && <span className="text-[9px] uppercase tracking-wider opacity-70">{subtypeLabel(a.subtype)}</span>}
                      <button type="button" onClick={() => removeIncluded(a.id)} aria-label={`Remove ${a.name}`}>
                        <X size={12} className="opacity-60 hover:opacity-100" />
                      </button>
                    </Badge>
                  ))}
                </div>
              )}
              {exc.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{t("excluded_audiences", "Excluded")}</span>
                  {exc.map((a) => (
                    <Badge key={a.id} variant="outline" className="gap-1.5 py-1.5 pl-2 pr-1.5 text-rose-700 border-rose-200 bg-rose-50/60 dark:text-rose-300 dark:border-rose-900/50 dark:bg-rose-950/20">
                      {a.name}
                      {a.subtype && <span className="text-[9px] uppercase tracking-wider opacity-70">{subtypeLabel(a.subtype)}</span>}
                      <button type="button" onClick={() => removeExcluded(a.id)} aria-label={`Remove ${a.name}`}>
                        <X size={12} className="opacity-60 hover:opacity-100" />
                      </button>
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Saved audiences: a whole targeting spec, applied wholesale */}
          {saved.length > 0 && onApplySaved && (
            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
              <span className="text-[11px] text-slate-500 shrink-0">{t("saved_audiences", "Saved audiences")}</span>
              <Select onValueChange={(id) => {
                const s = saved.find((x) => String(x.id) === id);
                if (s) onApplySaved(s.targeting_form, s.name);
              }}>
                <SelectTrigger className="h-10 bg-white dark:bg-(--page-body-bg) border-slate-200 dark:border-(--card-border-color) sm:max-w-md">
                  <SelectValue placeholder={t("use_saved_audience", "Use a saved audience…")} />
                </SelectTrigger>
                <SelectContent className="dark:bg-(--page-body-bg) border-slate-200 dark:border-(--card-border-color) max-h-72">
                  {saved.map((s) => (
                    <SelectItem key={s.id} value={String(s.id)} className="dark:hover:bg-(--table-hover) text-sm">
                      {s.name}
                      {sizeLabel(s) ? ` · ${sizeLabel(s)}` : ""}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Lookalike */}
          <div className="rounded-lg border border-dashed border-slate-200 dark:border-(--card-border-color) p-3 space-y-3">
            {restricted ? (
              <div className="flex gap-2.5">
                <Lock size={14} className="shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                <p className="text-[11px] sm:text-xs text-slate-700 dark:text-slate-300">
                  {t("lookalike_locked", "A special ad category is declared on step 1. Meta does not allow lookalike audiences on those ads.")}
                </p>
              </div>
            ) : !lookalikeOpen ? (
              <button type="button" onClick={() => setLookalikeOpen(true)} disabled={sources.length === 0} className="inline-flex items-center gap-2 text-xs font-bold text-primary disabled:opacity-50">
                <Sparkles size={14} />
                {t("create_lookalike", "Create a lookalike")}
                {sources.length === 0 && <span className="font-medium text-slate-400">— {t("lookalike_needs_any_source", "needs an audience to start from")}</span>}
              </button>
            ) : (
              <>
                <p className="text-[11px] text-slate-500">
                  {t("lookalike_hint", "Meta finds people who resemble an audience you already have. 1% is the closest match; 10% reaches more people, less alike.")}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5 sm:col-span-2">
                    <Label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{t("lookalike_source", "Based on")}</Label>
                    <Select value={source} onValueChange={setSource}>
                      <SelectTrigger className="h-10 bg-white dark:bg-(--page-body-bg) border-slate-200 dark:border-(--card-border-color)">
                        <SelectValue placeholder={t("lookalike_pick_source", "Choose an audience")} />
                      </SelectTrigger>
                      <SelectContent className="dark:bg-(--page-body-bg) border-slate-200 dark:border-(--card-border-color) max-h-72">
                        {sources.map((a) => (
                          <SelectItem key={a.id} value={String(a.id)} className="dark:hover:bg-(--table-hover) text-sm">
                            {a.name} · {subtypeLabel(a.subtype)}
                            {sizeLabel(a) ? ` · ${sizeLabel(a)}` : ""}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{t("lookalike_country", "Country")}</Label>
                    <Input value={country} onChange={(e) => setCountry(e.target.value.toUpperCase().slice(0, 2))} maxLength={2} className="h-10 bg-white dark:bg-(--page-body-bg) border-slate-200 dark:border-(--card-border-color) uppercase" />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{t("lookalike_size", "Size")}</Label>
                    <Select value={String(ratio)} onValueChange={(v) => setRatio(Number(v))}>
                      <SelectTrigger className="h-10 bg-white dark:bg-(--page-body-bg) border-slate-200 dark:border-(--card-border-color)">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="dark:bg-(--page-body-bg) border-slate-200 dark:border-(--card-border-color)">
                        {LOOKALIKE_RATIO_OPTIONS.map((o) => (
                          <SelectItem key={o.value} value={String(o.value)} className="dark:hover:bg-(--table-hover) text-sm">{o.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5 sm:col-span-2">
                    <Label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{t("lookalike_name", "Name (optional)")}</Label>
                    <Input value={lookalikeName} onChange={(e) => setLookalikeName(e.target.value)} placeholder={t("lookalike_name_placeholder", "e.g. Lookalike of website visitors, India 1%")} className="h-10 bg-white dark:bg-(--page-body-bg) border-slate-200 dark:border-(--card-border-color)" />
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button type="button" onClick={buildLookalike} disabled={isCreating || termsMissing} className="h-9 rounded-lg font-bold text-xs gap-2 bg-primary text-white hover:bg-primary/90">
                    {isCreating ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                    {t("build_lookalike", "Build it on Meta")}
                  </Button>
                  <Button type="button" variant="ghost" onClick={() => setLookalikeOpen(false)} className="h-9 rounded-lg font-bold text-xs">
                    {t("cancel", "Cancel")}
                  </Button>
                  {termsMissing && <span className="text-[11px] text-amber-600">{t("lookalike_needs_terms", "Accept the terms above first.")}</span>}
                </div>
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default AudienceSelector;
