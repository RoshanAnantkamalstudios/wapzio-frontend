/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import {
  CONVERSION_LOCATIONS,
  DEVICE_PLATFORMS,
  OPTIMIZATION_GOALS,
  PLATFORMS,
  resolveDeliveryForForm,
} from "@/src/data/facebook";
import { Checkbox } from "@/src/elements/ui/checkbox";
import { DatePicker } from "@/src/elements/ui/date-picker";
import { Input } from "@/src/elements/ui/input";
import { Label } from "@/src/elements/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/src/elements/ui/select";
import { cn } from "@/src/lib/utils";
import { useFormikContext } from "formik";
import {
  CalendarClock,
  Check,
  ClipboardList,
  EyeOff,
  Lock,
  MessageCircle,
  Settings,
  Target,
  Wallet,
} from "lucide-react";
import React from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import AudienceSelector from "./AudienceSelector";
import GeoLocationSelector from "./GeoLocationSelector";
import InterestSelector from "./InterestSelector";
import DetailedTargetingSelector from "./DetailedTargetingSelector";
import LanguageSelector from "./LanguageSelector";
import ExcludeLocationSelector from "./ExcludeLocationSelector";
import PlacementSelector from "./PlacementSelector";

const LOCATION_ICONS: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
  NONE: EyeOff,
  WHATSAPP: MessageCircle,
  ON_AD: ClipboardList,
};

interface Step2AdSetProps {
  /** Editing an ad set that exists on Meta: destination and goal are fixed. */
  deliveryLocked?: boolean;
}

export const Step2AdSet: React.FC<Step2AdSetProps> = ({ deliveryLocked = false }) => {
  const { t } = useTranslation();
  const { values, errors, touched, setFieldValue, handleBlur } =
    useFormikContext<any>();

  // Where the ad sends people and what Meta optimises for, as the publish
  // will send them: the objective chosen on step 1 decides what is on offer,
  // and a value left over from an earlier objective falls back to the
  // default. Shown resolved, so the step never displays a choice Meta will
  // not receive.
  const delivery = resolveDeliveryForForm(values?.objective, values.ad_sets[0]);
  const objectiveLabel = delivery.objective?.label || values?.objective || "";

  /**
   * One targeting rule's complaint, in the client's words.
   *
   * Age, gender and platform used to report themselves through a toast and
   * nothing else — the wizard now scrolls to the field, so the field has to
   * say what is wrong with it once you get there. An age range reports per
   * box, so an array is flattened to its first message.
   */
  const targetingError = (key: string): string | null => {
    const err = (errors.ad_sets as any)?.[0]?.targeting?.[key];
    if (!err) return null;
    if (Array.isArray(err)) return err.find((e: any) => typeof e === "string") || null;
    return typeof err === "string" ? err : null;
  };

  const chooseLocation = (key: string) => {
    const location = delivery.locations.find((l) => l.value === key);
    if (!location) return;
    setFieldValue("ad_sets[0].conversion_location", location.value);
    setFieldValue("ad_sets[0].destination_type", CONVERSION_LOCATIONS[location.value].destination_type);
    // A goal belongs to a location; moving location resets it to that
    // location's default rather than carrying across one it may not allow.
    setFieldValue("ad_sets[0].optimization_goal", location.default_goal);
  };

  const chooseGoal = (goal: string) => {
    // Pin the location at the same time, so the pair saved is the pair shown.
    if (delivery.location) {
      setFieldValue("ad_sets[0].conversion_location", delivery.location.value);
      setFieldValue("ad_sets[0].destination_type", CONVERSION_LOCATIONS[delivery.location.value].destination_type);
    }
    setFieldValue("ad_sets[0].optimization_goal", goal);
  };

  const handlePlatformToggle = (platform: string, checked: boolean) => {
    const currentPlatforms =
      values.ad_sets[0].targeting.publisher_platforms || [];
    let nextPlatforms;
    if (checked) {
      nextPlatforms = [...currentPlatforms, platform];
    } else {
      nextPlatforms = currentPlatforms.filter((p: string) => p !== platform);
    }
    setFieldValue("ad_sets[0].targeting.publisher_platforms", nextPlatforms);
  };

  // Absent means Meta's default, which is every device. The wizard has always
  // sent mobile and desktop, so that is what an untouched ad set shows.
  const devices = values.ad_sets[0].targeting.device_platforms || ["mobile", "desktop"];

  const handleDeviceToggle = (device: string, checked: boolean) => {
    const next = checked
      ? [...devices, device]
      : devices.filter((d: string) => d !== device);
    setFieldValue("ad_sets[0].targeting.device_platforms", next);
  };

  // Meta takes age and gender away once a Special Ad Category is declared, and
  // it rejects the ad set rather than quietly widening it. Locking the fields
  // and resetting them is kinder than letting someone narrow an audience that
  // will be refused at publish.
  const restricted = (values?.special_ad_categories || []).length > 0;

  React.useEffect(() => {
    if (!restricted) return;
    const targeting = values.ad_sets?.[0]?.targeting || {};
    const [lo, hi] = targeting.age_range || [];
    if (Number(lo) !== 18 || Number(hi) !== 65) {
      setFieldValue("ad_sets[0].targeting.age_range", [18, 65]);
    }
    if ((targeting.genders || []).length !== 2) {
      setFieldValue("ad_sets[0].targeting.genders", [1, 2]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [restricted]);

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
      <div className="flex flex-col gap-1 mb-4 sm:mb-6">
        <div className="flex items-center gap-2 text-primary dark:text-primary">
          <Settings size={18} className="sm:w-5 sm:h-5" />
          <h2 className="text-lg sm:text-xl font-bold">{t("ad_set_info")}</h2>
        </div>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          {t("ad_set_info_desc")}
        </p>
      </div>

      <div className="space-y-2.5" data-field="ad_sets[0].name">
        <Label className="text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-300">
          {t("ad_set_name")} <span className="text-red-500">*</span>
        </Label>
        <Input
          name="ad_sets[0].name"
          placeholder={t("enter_ad_set_name")}
          value={values.ad_sets[0].name}
          onChange={(e) => setFieldValue("ad_sets[0].name", e.target.value)}
          onBlur={handleBlur}
          className={cn(
            "h-10 sm:h-11 bg-slate-50/50 dark:bg-(--page-body-bg) border-slate-200 dark:border-slate-800 focus:ring-2 focus:ring-blue-600/20 transition-all text-sm sm:text-base",
            (touched.ad_sets as any)?.[0]?.name &&
              (errors.ad_sets as any)?.[0]?.name
              ? "border-red-500 bg-red-50/10"
              : "",
          )}
        />
        {(touched.ad_sets as any)?.[0]?.name &&
          (errors.ad_sets as any)?.[0]?.name && (
            <p className="text-[10px] sm:text-xs text-red-500 mt-1 font-medium">
              {(errors.ad_sets as any)?.[0]?.name}
            </p>
          )}
      </div>

      {/* Conversion — Ads Manager's first ad-set question. Where the ad sends
          people and what Meta optimises for, limited to what the objective
          from step 1 allows. The backend applies the same rule, so what is
          shown here is what is sent. */}
      <div className="p-4 sm:p-6 rounded-lg border border-slate-200/60 dark:border-(--card-border-color) bg-slate-50/30 dark:bg-(--card-color) space-y-5">
        <div className="flex items-start gap-3">
          <Target size={16} className="mt-0.5 text-primary shrink-0" />
          <div className="min-w-0">
            <h3 className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200">
              {t("conversion", "Conversion")}
            </h3>
            <p className="text-[10px] sm:text-xs text-slate-400 mt-0.5">
              {t("conversion_desc_objective", "Where this {{objective}} ad sends people and what Meta optimises for.", { objective: objectiveLabel })}
            </p>
          </div>
        </div>

        <div className="space-y-2.5">
          <Label className="text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-300">
            {t("conversion_location", "Conversion location")}
          </Label>
          {delivery.locations.length === 0 ? (
            <p className="text-[11px] sm:text-xs text-amber-600 dark:text-amber-500 font-medium">
              {t("objective_has_no_location", "This objective cannot be built in Wapzio. Go back and choose another.")}
            </p>
          ) : (
            <div role="radiogroup" className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {delivery.locations.map((loc) => {
                const meta = CONVERSION_LOCATIONS[loc.value];
                const Icon = LOCATION_ICONS[loc.value] || Target;
                const isSelected = delivery.conversion_location === loc.value;
                const single = delivery.locations.length === 1;
                return (
                  <button
                    key={loc.value}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    disabled={deliveryLocked || single}
                    onClick={() => chooseLocation(loc.value)}
                    className={cn(
                      "flex items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-all",
                      "bg-white dark:bg-(--page-body-bg) border-slate-200 dark:border-(--card-border-color)",
                      isSelected
                        ? "border-primary ring-2 ring-primary/20 bg-primary/5 dark:bg-primary/10"
                        : "hover:border-primary/50",
                      (deliveryLocked || single) && "cursor-default",
                      deliveryLocked && !isSelected && "opacity-40",
                    )}
                  >
                    <span
                      className={cn(
                        "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
                        isSelected ? "bg-primary text-white" : "bg-slate-100 dark:bg-(--card-color) text-slate-600 dark:text-slate-300",
                      )}
                    >
                      <Icon size={18} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-bold text-slate-800 dark:text-slate-100">{meta.label}</span>
                      <span className="block text-[11px] text-slate-500 dark:text-slate-400">{meta.note}</span>
                    </span>
                    {isSelected && (
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary text-white">
                        <Check size={12} strokeWidth={3} />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
          {delivery.needs_lead_form && (
            <p className="text-[10px] sm:text-xs text-slate-400">
              {t("lead_form_next_step_hint", "You choose the instant form on the next step, under the ad.")}
            </p>
          )}
        </div>

        {delivery.location && (
          <div className="space-y-2.5">
            <Label className="text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-300">
              {t("performance_goal", "Performance goal")}
            </Label>
            <Select
              value={delivery.optimization_goal}
              onValueChange={chooseGoal}
              disabled={deliveryLocked || delivery.location.goals.length <= 1}
            >
              <SelectTrigger className="h-10 sm:h-11 w-full bg-slate-50/50 dark:bg-(--page-body-bg) border-slate-200 dark:border-(--card-border-color)">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="dark:bg-(--page-body-bg) border-slate-200 dark:border-(--card-border-color)">
                {delivery.location.goals.map((goal) => (
                  <SelectItem key={goal} value={goal} className="dark:hover:bg-(--table-hover) text-sm">
                    {OPTIMIZATION_GOALS[goal]?.label || goal}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-[10px] sm:text-xs text-slate-400">
              {OPTIMIZATION_GOALS[delivery.optimization_goal]?.note}
            </p>
          </div>
        )}

        {deliveryLocked && (
          <p className="flex items-start gap-1.5 text-[10px] sm:text-xs text-slate-400">
            <Lock size={12} className="mt-0.5 shrink-0" />
            {t("delivery_locked_hint", "Meta does not allow an ad set's destination or goal to change after it is created. Create a new ad set for a different one.")}
          </p>
        )}
      </div>

      <div className="p-4 sm:p-6 rounded-lg border border-slate-200/60 dark:border-(--card-border-color) bg-slate-50/30 dark:bg-(--card-color) space-y-6 sm:space-y-10">
        <div className="flex items-center gap-3 mb-2 sm:mb-4">
          <div className="w-1 h-5 sm:w-1.5 sm:h-6 bg-primary rounded-full"></div>
          <h3 className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200">
            {t("targeting_configuration")}
          </h3>
        </div>

        {/* Geo-Targeting Section */}
        <div
          className="pb-6 sm:pb-8 border-b border-slate-200/60 dark:border-(--card-border-color)"
          data-field="ad_sets[0].targeting.geo_locations"
        >
          <GeoLocationSelector
            value={
              values.ad_sets[0].targeting.geo_locations || {
                countries: [],
                regions: [],
                cities: [],
              }
            }
            onChange={(geo) =>
              setFieldValue("ad_sets[0].targeting.geo_locations", geo)
            }
          />
          {(errors.ad_sets as any)?.[0]?.targeting?.geo_locations && (
            <p className="text-[10px] sm:text-xs text-red-500 mt-2 font-medium">
              {(errors.ad_sets as any)?.[0]?.targeting?.geo_locations}
            </p>
          )}
        </div>

        {/* Interest Targeting — narrows the audience the locations above set */}
        <div className="pb-6 sm:pb-8 border-b border-slate-200/60 dark:border-(--card-border-color)">
          <InterestSelector
            value={values.ad_sets[0].targeting.interests || []}
            onChange={(interests) =>
              setFieldValue("ad_sets[0].targeting.interests", interests)
            }
          />
        </div>

        {/* Behaviours & demographics — Meta's detailed targeting. Locked by a
            Special Ad Category, which Meta refuses it on. */}
        <div className="pb-6 sm:pb-8 border-b border-slate-200/60 dark:border-(--card-border-color)">
          <DetailedTargetingSelector
            value={values.ad_sets[0].targeting.detailed_targeting || []}
            onChange={(next) => setFieldValue("ad_sets[0].targeting.detailed_targeting", next)}
            disabled={restricted}
          />
        </div>

        {/* Languages */}
        <div className="pb-6 sm:pb-8 border-b border-slate-200/60 dark:border-(--card-border-color)">
          <LanguageSelector
            value={values.ad_sets[0].targeting.languages || []}
            onChange={(next) => setFieldValue("ad_sets[0].targeting.languages", next)}
          />
        </div>

        {/* Exclusions — "all of Maharashtra except Mumbai" */}
        <div className="pb-6 sm:pb-8 border-b border-slate-200/60 dark:border-(--card-border-color)">
          <ExcludeLocationSelector
            value={values.ad_sets[0].targeting.excluded_locations || { countries: [], regions: [], cities: [] }}
            onChange={(next) => setFieldValue("ad_sets[0].targeting.excluded_locations", next)}
          />
        </div>

        {/* Audiences Meta already holds — customer lists, website visitors,
            lookalikes. A saved audience replaces the fields above wholesale. */}
        <div className="pb-6 sm:pb-8 border-b border-slate-200/60 dark:border-(--card-border-color)">
          <AudienceSelector
            adAccountId={values.ad_account_id}
            included={values.ad_sets[0].targeting.custom_audiences || []}
            excluded={values.ad_sets[0].targeting.excluded_custom_audiences || []}
            onChange={(inc, exc) => {
              setFieldValue("ad_sets[0].targeting.custom_audiences", inc);
              setFieldValue("ad_sets[0].targeting.excluded_custom_audiences", exc);
            }}
            restricted={restricted}
            defaultCountry={values.ad_sets[0].targeting.geo_locations?.countries?.[0]}
            onApplySaved={(form, name) => {
              const current = values.ad_sets[0].targeting || {};
              setFieldValue("ad_sets[0].targeting", { ...current, ...form });
              toast.success(t("saved_audience_applied", { name, defaultValue: `Audience "${name}" applied to this ad set. Check the fields above.` }));
            }}
          />
        </div>

        {/* Budget — only lives here when the campaign is not sharing one */}
        {values?.is_cbo === false && (
          <div className="pb-6 sm:pb-8 border-b border-slate-200/60 dark:border-(--card-border-color) space-y-3">
            <Label className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
              <Wallet size={14} className="text-primary" />
              {t("ad_set_budget", "Ad Set Budget")}
            </Label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div className="space-y-2">
                <Label className="text-[10px] sm:text-[12px] font-medium text-slate-400">
                  {t("daily_budget")}
                </Label>
                <Input
                  type="number"
                  placeholder="e.g. 100"
                  className="h-10 sm:h-11 bg-white dark:bg-(--page-body-bg) border-slate-200 text-sm sm:text-base"
                  value={values.ad_sets[0].daily_budget || ""}
                  onChange={(e) => {
                    setFieldValue("ad_sets[0].daily_budget", e.target.value);
                    // Meta takes one or the other.
                    if (e.target.value) setFieldValue("ad_sets[0].lifetime_budget", "");
                  }}
                />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] sm:text-[12px] font-medium text-slate-400">
                  {t("lifetime_budget", "Lifetime budget")}
                </Label>
                <Input
                  type="number"
                  placeholder="e.g. 5000"
                  className="h-10 sm:h-11 bg-white dark:bg-(--page-body-bg) border-slate-200 text-sm sm:text-base"
                  value={values.ad_sets[0].lifetime_budget || ""}
                  onChange={(e) => {
                    setFieldValue("ad_sets[0].lifetime_budget", e.target.value);
                    if (e.target.value) setFieldValue("ad_sets[0].daily_budget", "");
                  }}
                />
              </div>
            </div>
            <p className="text-[11px] text-slate-400">
              {t(
                "ad_set_budget_hint",
                "Fill one. A lifetime budget also needs an end date below.",
              )}
            </p>
          </div>
        )}

        {/* Schedule. Meta has always accepted one; the wizard never sent it,
            so a campaign ran from the moment it was switched on until someone
            stopped it by hand. */}
        <div className="pb-6 sm:pb-8 border-b border-slate-200/60 dark:border-(--card-border-color) space-y-3">
          <Label className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
            <CalendarClock size={14} className="text-primary" />
            {t("schedule", "Schedule")}
            <span className="normal-case font-medium text-[10px] text-slate-400 tracking-normal">
              {t("optional", "optional")}
            </span>
          </Label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <div className="space-y-2">
              <Label className="text-[10px] sm:text-[12px] font-medium text-slate-400">
                {t("start_date", "Start")}
              </Label>
              <DatePicker
                showTime
                date={
                  values.ad_sets[0].start_time
                    ? new Date(values.ad_sets[0].start_time)
                    : undefined
                }
                onChange={(d) =>
                  setFieldValue(
                    "ad_sets[0].start_time",
                    d ? d.toISOString() : null,
                  )
                }
                placeholder={t("starts_immediately", "Starts immediately")}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] sm:text-[12px] font-medium text-slate-400">
                {t("end_date", "End")}
              </Label>
              <DatePicker
                showTime
                date={
                  values.ad_sets[0].end_time
                    ? new Date(values.ad_sets[0].end_time)
                    : undefined
                }
                onChange={(d) =>
                  setFieldValue(
                    "ad_sets[0].end_time",
                    d ? d.toISOString() : null,
                  )
                }
                placeholder={t("runs_until_stopped", "Runs until you stop it")}
              />
            </div>
          </div>
        </div>

        {restricted && (
          <div className="flex gap-2.5 p-3 rounded-lg bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/50">
            <Lock size={14} className="shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
            <p className="text-[11px] sm:text-xs text-slate-700 dark:text-slate-300">
              {t(
                "category_locks_targeting",
                "A special ad category is declared on step 1, so Meta does not allow age or gender targeting here. Both are set to everyone.",
              )}
            </p>
          </div>
        )}

        <div
          className={cn(
            "grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-10 border-b border-slate-200/60 dark:border-(--card-border-color) pb-6 sm:pb-10",
            restricted && "opacity-50 pointer-events-none select-none",
          )}
        >
          <div className="space-y-4" data-field="ad_sets[0].targeting.age_range">
            <Label className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider">
              {t("age_targeting")}
            </Label>
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              <div className="space-y-2">
                <Label className="text-[10px] sm:text-[12px] font-medium text-slate-400">
                  {t("min_age")}
                </Label>
                <Input
                  type="number"
                  className="h-10 sm:h-11 bg-white dark:bg-(--page-body-bg) border-slate-200 text-sm sm:text-base"
                  value={values?.ad_sets[0]?.targeting?.age_range?.[0] ?? ""}
                  onChange={(e) => {
                    const val = e.target.value;
                    setFieldValue(
                      "ad_sets[0].targeting.age_range[0]",
                      val === "" ? "" : parseInt(val),
                    );
                  }}
                />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] sm:text-[12px] font-medium text-slate-400">
                  {t("max_age")}
                </Label>
                <Input
                  type="number"
                  className="h-10 sm:h-11 bg-white dark:bg-(--page-body-bg) border-slate-200 text-sm sm:text-base"
                  value={values?.ad_sets[0]?.targeting?.age_range?.[1] ?? ""}
                  onChange={(e) => {
                    const val = e.target.value;
                    setFieldValue(
                      "ad_sets[0].targeting.age_range[1]",
                      val === "" ? "" : parseInt(val),
                    );
                  }}
                />
              </div>
            </div>
            {targetingError("age_range") && (
              <p className="text-[10px] sm:text-xs text-red-500 font-medium">
                {targetingError("age_range")}
              </p>
            )}
          </div>
          <div className="space-y-4" data-field="ad_sets[0].targeting.genders">
            <Label className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider">
              {t("gender_targeting")}
            </Label>
            <div className="flex flex-col sm:flex-row items-stretch gap-3 sm:gap-4 pt-1 sm:pt-2">
              <div
                key="gender-male"
                className="p-3 sm:p-4.5 rounded-lg flex-1 flex items-center gap-3 group cursor-pointer bg-white! dark:bg-(--page-body-bg)! border border-slate-200 dark:border-slate-800 shadow-sm"
              >
                <Checkbox
                  id="gender-male"
                  checked={values?.ad_sets[0]?.targeting?.genders?.includes(1)}
                  onCheckedChange={(checked) => {
                    const currentGenders =
                      values.ad_sets[0].targeting.genders || [];
                    const nextGenders = checked
                      ? [...currentGenders, 1]
                      : currentGenders.filter((g: number) => g !== 1);
                    setFieldValue("ad_sets[0].targeting.genders", nextGenders);
                  }}
                  className="w-4 h-4 sm:w-5 sm:h-5 border-slate-300 dark:border-(--card-border-color) data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                />
                <Label
                  htmlFor="gender-male"
                  className="text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-slate-200 transition-colors cursor-pointer"
                >
                  {t("male")}
                </Label>
              </div>
              <div
                key="gender-female"
                className="p-3 sm:p-4.5 rounded-lg flex-1 flex items-center gap-3 group cursor-pointer bg-white! dark:bg-(--page-body-bg)! border border-slate-200 dark:border-slate-800 shadow-sm"
              >
                <Checkbox
                  id="gender-female"
                  checked={values?.ad_sets[0]?.targeting?.genders?.includes(2)}
                  onCheckedChange={(checked) => {
                    const currentGenders =
                      values.ad_sets[0].targeting.genders || [];
                    const nextGenders = checked
                      ? [...currentGenders, 2]
                      : currentGenders.filter((g: number) => g !== 2);
                    setFieldValue("ad_sets[0].targeting.genders", nextGenders);
                  }}
                  className="w-4 h-4 sm:w-5 sm:h-5 border-slate-300 dark:border-(--card-border-color) data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                />
                <Label
                  htmlFor="gender-female"
                  className="text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-slate-200 transition-colors cursor-pointer"
                >
                  {t("female")}
                </Label>
              </div>
            </div>
            {targetingError("genders") && (
              <p className="text-[10px] sm:text-xs text-red-500 font-medium">
                {targetingError("genders")}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-4 sm:gap-6">
          <div className="space-y-3" data-field="ad_sets[0].targeting.publisher_platforms">
            <Label className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider">
              {t("platforms")}
            </Label>
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-4 sm:gap-6 pt-1 sm:pt-2">
              {PLATFORMS.map((platform) => (
                <div
                  key={platform.value}
                  className="flex items-center gap-3 group cursor-pointer"
                >
                  <Checkbox
                    id={`platform-${platform.value}`}
                    checked={values?.ad_sets[0]?.targeting?.publisher_platforms?.includes(
                      platform.value,
                    )}
                    onCheckedChange={(checked) =>
                      handlePlatformToggle(platform.value, !!checked)
                    }
                    className="w-4 h-4 sm:w-5 sm:h-5 border-slate-300 dark:border-(--card-border-color) data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                  />
                  <Label
                    htmlFor={`platform-${platform.value}`}
                    className="text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-slate-200 transition-colors cursor-pointer"
                  >
                    {platform.label}
                  </Label>
                </div>
              ))}
            </div>
            {targetingError("publisher_platforms") && (
              <p className="text-[10px] sm:text-xs text-red-500 font-medium">
                {targetingError("publisher_platforms")}
              </p>
            )}
          </div>

          <div className="space-y-3">
            <Label className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider">
              {t("devices", "Devices")}
            </Label>
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-4 sm:gap-6 pt-1 sm:pt-2">
              {DEVICE_PLATFORMS.map((device) => (
                <div
                  key={device.value}
                  className="flex items-center gap-3 group cursor-pointer"
                >
                  <Checkbox
                    id={`device-${device.value}`}
                    checked={devices.includes(device.value)}
                    onCheckedChange={(checked) =>
                      handleDeviceToggle(device.value, !!checked)
                    }
                    className="w-4 h-4 sm:w-5 sm:h-5 border-slate-300 dark:border-(--card-border-color) data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                  />
                  <Label
                    htmlFor={`device-${device.value}`}
                    className="text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-slate-200 transition-colors cursor-pointer"
                  >
                    {t(device.label, device.value === "mobile" ? "Mobile" : "Desktop")}
                  </Label>
                </div>
              ))}
            </div>
            <p className="text-[11px] text-slate-400">
              {t(
                "devices_hint",
                "Almost every WhatsApp click comes from a phone, so leaving both on is usually right.",
              )}
            </p>
          </div>

          {/* Placements inside each selected platform. Nothing ticked means all
              of that platform's placements, which is what every ad set did
              before this existed. */}
          <PlacementSelector
            platforms={values?.ad_sets[0]?.targeting?.publisher_platforms || []}
            value={{
              facebook_positions: values?.ad_sets[0]?.targeting?.facebook_positions,
              instagram_positions: values?.ad_sets[0]?.targeting?.instagram_positions,
              messenger_positions: values?.ad_sets[0]?.targeting?.messenger_positions,
            }}
            onChange={(field, next) => setFieldValue(`ad_sets[0].targeting.${field}`, next)}
          />
        </div>
      </div>
    </div>
  );
};

export default Step2AdSet;
