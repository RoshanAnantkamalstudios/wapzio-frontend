"use client";

import React from "react";
import { useTranslation } from "react-i18next";
import { Checkbox } from "@/src/elements/ui/checkbox";
import { Label } from "@/src/elements/ui/label";
import { PLACEMENT_OPTIONS } from "@/src/data/facebook";
import { LayoutGrid } from "lucide-react";

/**
 * Placements inside each selected platform — Feed, Stories, Reels — instead
 * of just "Facebook" or "Instagram".
 *
 * Only platforms ticked under Platforms are shown, because a placement on an
 * unselected platform is a rejection, not a no-op. Nothing ticked for a
 * platform means all of its placements, which is Meta's default and what
 * every existing ad set does.
 */

interface PlacementSelectorProps {
  platforms: string[];
  value: Record<string, string[] | undefined>;
  onChange: (field: string, next: string[]) => void;
}

export const PlacementSelector: React.FC<PlacementSelectorProps> = ({ platforms, value, onChange }) => {
  const { t } = useTranslation();
  const active = Object.entries(PLACEMENT_OPTIONS).filter(([platform]) => platforms.includes(platform));

  if (!active.length) return null;

  return (
    <div className="space-y-4">
      <Label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
        <LayoutGrid size={14} className="text-primary" />
        {t("placements", "Placements")}
        <span className="normal-case font-medium text-[10px] text-slate-400 tracking-normal">{t("optional", "optional")}</span>
      </Label>
      <p className="text-[11px] text-slate-400 -mt-2">
        {t("placements_hint_all_on", "Every placement starts ticked. Untick the ones you do not want — clearing a platform entirely lets Meta choose its own placements there, which often performs best.")}
      </p>

      {active.map(([platform, def]) => {
        const chosen = value?.[def.field] || [];
        return (
          <div key={platform} className="space-y-2">
            <p className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
              {def.label}
              {chosen.length === 0 && (
                <span className="ml-2 font-medium text-slate-400">{t("all_placements", "all placements")}</span>
              )}
            </p>
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-3 sm:gap-5">
              {def.options.map((opt) => {
                const id = `${def.field}-${opt.value}`;
                const on = chosen.includes(opt.value);
                return (
                  <div key={opt.value} className="flex items-center gap-2 group cursor-pointer">
                    <Checkbox
                      id={id}
                      checked={on}
                      onCheckedChange={(checked) =>
                        onChange(def.field, checked ? [...chosen, opt.value] : chosen.filter((v) => v !== opt.value))
                      }
                      className="w-4 h-4 border-slate-300 dark:border-(--card-border-color) data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                    />
                    <Label htmlFor={id} className="text-xs font-medium text-slate-600 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-slate-200 cursor-pointer">
                      {opt.label}
                    </Label>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default PlacementSelector;
