"use client";

import React, { useMemo } from "react";
import {
  CalendarClock,
  CheckCircle2,
  Clock,
  Globe2,
  Info,
  TriangleAlert,
  Zap
} from "lucide-react";
import {
  addHours,
  addMinutes,
  format,
  formatDistanceToNowStrict,
  isBefore,
  isSameDay,
  nextMonday,
  setHours,
  setMinutes,
  startOfDay
} from "date-fns";
import { Label } from "@/src/elements/ui/label";
import { Switch } from "@/src/elements/ui/switch";
import { Calendar } from "@/src/elements/ui/calendar";
import { cn } from "@/src/lib/utils";

interface StepPublishingProps {
  isScheduled: boolean;
  setIsScheduled: (val: boolean) => void;
  scheduledAt: string;
  setScheduledAt: (val: string) => void;
}

// SocialComposer reads this value back with `new Date(scheduledAt)` and only then
// converts to ISO, so the string has to stay a LOCAL datetime-local value
// ("2026-10-02T09:00"). Writing an ISO string here would shift every scheduled
// post by the UTC offset.
const toInputValue = (date: Date) => format(date, "yyyy-MM-dd'T'HH:mm");

const SLOT_MINUTES = 15;

/** Next clean 15-minute mark at or after `date`. */
const ceilToSlot = (date: Date) => {
  const rounded = new Date(date);
  rounded.setSeconds(0, 0);
  const remainder = rounded.getMinutes() % SLOT_MINUTES;
  return remainder === 0 ? rounded : addMinutes(rounded, SLOT_MINUTES - remainder);
};

const atTime = (date: Date, hour: number, minute = 0) =>
  setMinutes(setHours(startOfDay(date), hour), minute);

export function StepPublishing({
  isScheduled,
  setIsScheduled,
  scheduledAt,
  setScheduledAt
}: StepPublishingProps) {
  const localTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";

  // Recomputed on every render rather than memoised: a picker that still thinks
  // it is 10:00 half an hour later would offer slots that are already in the past.
  const now = new Date();

  const selected = useMemo(() => {
    if (!scheduledAt) return null;
    const parsed = new Date(scheduledAt);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }, [scheduledAt]);

  const isPast = selected ? isBefore(selected, now) : false;
  const activeDay = selected ?? now;

  const presets = useMemo(() => {
    const base = new Date();
    const tomorrow = addMinutes(startOfDay(base), 24 * 60);
    return [
      { label: "In 1 hour", value: ceilToSlot(addHours(base, 1)) },
      { label: "Tomorrow, 9:00 AM", value: atTime(tomorrow, 9) },
      { label: "Tomorrow, 6:00 PM", value: atTime(tomorrow, 18) },
      { label: "Next Monday, 9:00 AM", value: atTime(nextMonday(base), 9) }
    ];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scheduledAt]);

  // 96 quarter-hour slots. Rendered as a scrolling grid so picking a time is one
  // click instead of the three the old hour/minute selects needed.
  const slots = useMemo(() => {
    const day = startOfDay(activeDay);
    return Array.from(
      { length: (24 * 60) / SLOT_MINUTES },
      (_, i) => addMinutes(day, i * SLOT_MINUTES)
    );
  }, [activeDay]);

  const handleToggle = (next: boolean) => {
    setIsScheduled(next);
    // Hand them a valid starting point instead of an empty field they discover is
    // required only when the publish button rejects it.
    if (next && !scheduledAt) {
      setScheduledAt(toInputValue(ceilToSlot(addHours(new Date(), 1))));
    }
  };

  const handleDaySelect = (day?: Date) => {
    if (!day) return;
    const keepTime = selected ?? ceilToSlot(addHours(now, 1));
    let next = setMinutes(setHours(startOfDay(day), keepTime.getHours()), keepTime.getMinutes());
    // Moving back to today can drag the kept time into the past — snap forward.
    if (isBefore(next, now)) next = ceilToSlot(now);
    setScheduledAt(toInputValue(next));
  };

  return (
    <div className="space-y-5">
      <div>
        <Label className="text-md font-semibold text-slate-800 dark:text-gray-200">
          Publishing Options
        </Label>
        <p className="text-sm text-slate-400 dark:text-slate-500 mt-0.5">
          Configure post release schedules and settings.
        </p>
      </div>

      <div className="space-y-4">
        {/* Toggle container */}
        <div className="flex justify-between items-center p-4 bg-slate-50/50 dark:bg-(--page-body-bg) border border-slate-200/80 dark:border-(--card-border-color) rounded-lg">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
              <CalendarClock size={18} />
            </div>
            <div className="space-y-0.5">
              <Label className="text-sm font-semibold text-gray-900 dark:text-gray-200 cursor-pointer" htmlFor="schedule-toggle">
                Schedule this post
              </Label>
              <p className="text-sm text-slate-400 dark:text-slate-400">
                Choose a future date and time to publish this post.
              </p>
            </div>
          </div>
          <Switch
            id="schedule-toggle"
            checked={isScheduled}
            onCheckedChange={handleToggle}
          />
        </div>

        {!isScheduled ? (
          <div className="p-4 bg-emerald-500/5 dark:bg-emerald-500/10 border border-emerald-500/25 rounded-lg flex gap-3.5 text-emerald-700 dark:text-emerald-400">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 dark:bg-emerald-500/20 flex items-center justify-center shrink-0">
              <CheckCircle2 size={16} className="text-emerald-500" />
            </div>
            <div className="space-y-0.5">
              <p className="text-xs font-semibold">Publish Immediately Selected</p>
              <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                Your post content will be published instantly across all selected networks once you click the &quot;Publish Post&quot; button at the bottom.
              </p>
            </div>
          </div>
        ) : (
          <div className="rounded-lg border border-slate-200/80 dark:border-(--card-border-color) bg-slate-50/20 dark:bg-slate-950/10 animate-in fade-in duration-300 overflow-hidden">
            {/* Quick picks — covers the great majority of scheduling in one click. */}
            <div className="p-4 border-b border-slate-200/80 dark:border-(--card-border-color)">
              <div className="flex items-center gap-1.5 mb-2.5">
                <Zap size={13} className="text-primary" />
                <Label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Quick picks
                </Label>
              </div>
              <div className="flex flex-wrap gap-2">
                {presets.map((preset) => {
                  const active = selected ? toInputValue(selected) === toInputValue(preset.value) : false;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setScheduledAt(toInputValue(preset.value))}
                      className={cn(
                        "px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all",
                        active
                          ? "bg-primary text-white border-primary shadow-sm"
                          : "bg-white dark:bg-(--page-body-bg) text-slate-600 dark:text-slate-300 border-slate-200 dark:border-(--card-border-color) hover:border-primary hover:text-primary"
                      )}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-[auto_1fr] gap-4 p-4">
              {/* Date */}
              <div className="flex justify-center md:justify-start">
                <Calendar
                  mode="single"
                  selected={selected ?? undefined}
                  onSelect={handleDaySelect}
                  disabled={{ before: startOfDay(now) }}
                  showOutsideDays={false}
                  className="p-3 shadow-none border-slate-200/80 dark:border-(--card-border-color) bg-white dark:bg-(--page-body-bg)"
                />
              </div>

              {/* Time */}
              <div className="flex flex-col min-w-0">
                <div className="flex items-center gap-1.5 mb-2">
                  <Clock size={13} className="text-primary" />
                  <Label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Time on {format(activeDay, "EEE, d MMM")}
                  </Label>
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-1.5 max-h-61 overflow-y-auto pr-1 rounded-lg">
                  {slots.map((slot) => {
                    const disabled = isBefore(slot, now);
                    const active =
                      !!selected &&
                      isSameDay(selected, slot) &&
                      selected.getHours() === slot.getHours() &&
                      selected.getMinutes() === slot.getMinutes();
                    return (
                      <button
                        key={slot.toISOString()}
                        type="button"
                        disabled={disabled}
                        onClick={() => setScheduledAt(toInputValue(slot))}
                        className={cn(
                          "h-8 rounded-lg text-[11px] font-bold border transition-all",
                          disabled && "opacity-30 cursor-not-allowed border-transparent text-slate-400",
                          !disabled && active && "bg-primary text-white border-primary shadow-sm",
                          !disabled && !active &&
                            "bg-white dark:bg-(--page-body-bg) text-slate-600 dark:text-slate-300 border-slate-200 dark:border-(--card-border-color) hover:border-primary hover:text-primary"
                        )}
                      >
                        {format(slot, "h:mm a")}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Resolved result. The composer refuses a past time on submit, so say it here first. */}
            <div
              className={cn(
                "px-4 py-3 border-t flex items-start gap-2.5",
                isPast
                  ? "bg-red-500/5 border-red-500/20 text-red-600 dark:text-red-400"
                  : "bg-primary/5 border-slate-200/80 dark:border-(--card-border-color) text-slate-700 dark:text-slate-200"
              )}
            >
              {isPast ? (
                <TriangleAlert size={15} className="shrink-0 mt-0.5" />
              ) : (
                <CalendarClock size={15} className="shrink-0 mt-0.5 text-primary" />
              )}
              <div className="space-y-0.5 min-w-0">
                {selected ? (
                  isPast ? (
                    <>
                      <p className="text-xs font-semibold">That time has already passed</p>
                      <p className="text-[11px] text-red-500/80 dark:text-red-400/80">
                        Pick a slot in the future — publishing will be refused otherwise.
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="text-xs font-semibold">
                        Publishes {format(selected, "EEEE, d MMM yyyy")} at {format(selected, "h:mm a")}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5 flex-wrap">
                        <span>in {formatDistanceToNowStrict(selected)}</span>
                        <span className="text-slate-300 dark:text-slate-600">•</span>
                        <Globe2 size={11} className="shrink-0" />
                        <span>{localTimezone}</span>
                      </p>
                    </>
                  )
                ) : (
                  <>
                    <p className="text-xs font-semibold">No time selected yet</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Use a quick pick above, or choose a date and a slot.
                    </p>
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        {isScheduled && (
          <div className="p-3.5 bg-amber-500/5 border border-amber-500/10 rounded-lg flex gap-2.5 text-amber-700 dark:text-amber-400">
            <Info size={15} className="shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <p className="text-sm font-semibold">Timezone Matching</p>
              <p className="text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                Post timings are set in your local system timezone: <strong className="text-slate-700 dark:text-slate-350">{localTimezone}</strong>.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
