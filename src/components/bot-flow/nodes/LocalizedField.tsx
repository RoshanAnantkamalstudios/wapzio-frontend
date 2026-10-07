"use client";

import { Input } from "@/src/elements/ui/input";
import { Textarea } from "@/src/elements/ui/textarea";
import { cn } from "@/src/lib/utils";
import {
  CONTENT_LANGUAGE_MAP,
  defaultValueOf,
  isLocalized,
  languageDirection,
  rawValueFor,
  setLocalized,
  type MaybeLocalized,
} from "@/src/lib/contentLanguages";
import { useFlowLanguage } from "../FlowLanguageContext";

/**
 * The text inputs every contact-facing field in the builder uses.
 *
 * Drop-in for Input/Textarea: same `value` and `onChange` shape, except the
 * value may be a plain string or a localised object and the change handler gets
 * back whichever of those is now correct.
 *
 * Three behaviours here are not cosmetic:
 *
 *  - An empty Marathi tab shows the English text GREYED OUT as a placeholder,
 *    never as the field's value. Prefilling it would look translated, and one
 *    keystroke would then save the whole English sentence as Marathi.
 *
 *  - The character counter is per language and counts against the real WhatsApp
 *    limit. "Book appointment" is 16 characters and fits a button; the Marathi
 *    for it is 22 and Meta rejects the message. Without this, a tenant finds out
 *    at send time.
 *
 *  - A field is only promoted to a localised object when a second language is
 *    actually typed into it. Single-language tenants never see a wrapper in
 *    their saved flows.
 */

interface LocalizedFieldProps {
  value: MaybeLocalized;
  onChange: (value: string | object) => void;
  placeholder?: string;
  className?: string;
  /** The WhatsApp cap for this slot, from WHATSAPP_LIMITS. Omit where there is none. */
  maxLength?: number;
  disabled?: boolean;
  onFocus?: () => void;
  rows?: number;
}

const useLocalizedBinding = (value: MaybeLocalized, onChange: (v: string | object) => void) => {
  const { activeLanguage, defaultLanguage, isMultilingual } = useFlowLanguage();

  const current = rawValueFor(value, activeLanguage, defaultLanguage);
  const sourceText = defaultValueOf(value, defaultLanguage);
  const isTranslationTab = isMultilingual && activeLanguage !== defaultLanguage;
  const isUntranslated = isTranslationTab && current.trim() === "" && sourceText.trim() !== "";

  const handleChange = (text: string) => {
    // A single-language tenant keeps plain strings end to end.
    if (!isMultilingual) {
      onChange(isLocalized(value) ? setLocalized(value, activeLanguage, text, defaultLanguage) : text);
      return;
    }
    onChange(setLocalized(value, activeLanguage, text, defaultLanguage));
  };

  return {
    current,
    sourceText,
    handleChange,
    isTranslationTab,
    isUntranslated,
    activeLanguage,
    defaultLanguage,
    direction: languageDirection(activeLanguage),
  };
};

/** Counter + "not translated yet" marker. Hidden entirely for one-language tenants. */
function FieldFooter({
  length,
  maxLength,
  isTranslationTab,
  isUntranslated,
  activeLanguage,
}: {
  length: number;
  maxLength?: number;
  isTranslationTab: boolean;
  isUntranslated: boolean;
  activeLanguage: string;
}) {
  const over = maxLength !== undefined && length > maxLength;
  // Warn before the limit, not at it — a tenant who is already over has usually
  // finished typing and has to start again.
  const near = maxLength !== undefined && !over && length > maxLength * 0.85;

  if (!isTranslationTab && maxLength === undefined) return null;

  return (
    <div className="flex items-center justify-between gap-2 pt-0.5">
      {isUntranslated ? (
        <span className="text-[10px] font-medium text-amber-600 dark:text-amber-500">
          Not translated — sends in the default language
        </span>
      ) : (
        <span />
      )}
      {maxLength !== undefined && (
        <span
          className={cn(
            "text-[10px] tabular-nums shrink-0",
            over
              ? "font-semibold text-red-500"
              : near
                ? "text-amber-600 dark:text-amber-500"
                : "text-gray-400",
          )}
          title={
            over
              ? `WhatsApp rejects this slot over ${maxLength} characters. ${CONTENT_LANGUAGE_MAP[activeLanguage]?.label || activeLanguage} needs to be shorter.`
              : undefined
          }
        >
          {length}/{maxLength}
        </span>
      )}
    </div>
  );
}

export function LocalizedTextarea({
  value,
  onChange,
  placeholder,
  className,
  maxLength,
  disabled,
  onFocus,
}: LocalizedFieldProps) {
  const binding = useLocalizedBinding(value, onChange);

  return (
    <div className="space-y-0">
      <Textarea
        value={binding.current}
        onChange={(e) => binding.handleChange(e.target.value)}
        onFocus={onFocus}
        disabled={disabled}
        dir={binding.direction}
        placeholder={binding.isUntranslated ? binding.sourceText : placeholder}
        className={cn(
          binding.isUntranslated && "placeholder:italic placeholder:text-gray-400",
          maxLength !== undefined && binding.current.length > maxLength && "border-red-400 focus-visible:border-red-400",
          className,
        )}
      />
      <FieldFooter
        length={binding.current.length}
        maxLength={maxLength}
        isTranslationTab={binding.isTranslationTab}
        isUntranslated={binding.isUntranslated}
        activeLanguage={binding.activeLanguage}
      />
    </div>
  );
}

export function LocalizedInput({
  value,
  onChange,
  placeholder,
  className,
  maxLength,
  disabled,
  onFocus,
}: LocalizedFieldProps) {
  const binding = useLocalizedBinding(value, onChange);

  return (
    <div className="space-y-0">
      <Input
        value={binding.current}
        onChange={(e) => binding.handleChange(e.target.value)}
        onFocus={onFocus}
        disabled={disabled}
        dir={binding.direction}
        placeholder={binding.isUntranslated ? binding.sourceText : placeholder}
        className={cn(
          binding.isUntranslated && "placeholder:italic placeholder:text-gray-400",
          maxLength !== undefined && binding.current.length > maxLength && "border-red-400 focus-visible:border-red-400",
          className,
        )}
      />
      <FieldFooter
        length={binding.current.length}
        maxLength={maxLength}
        isTranslationTab={binding.isTranslationTab}
        isUntranslated={binding.isUntranslated}
        activeLanguage={binding.activeLanguage}
      />
    </div>
  );
}
