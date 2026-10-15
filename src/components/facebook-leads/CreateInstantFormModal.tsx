/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { Button } from "@/src/elements/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/src/elements/ui/dialog";
import { Input } from "@/src/elements/ui/input";
import { Label } from "@/src/elements/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/src/elements/ui/select";
import { Textarea } from "@/src/elements/ui/textarea";
import { cn } from "@/src/lib/utils";
import { GripVertical, Info, Loader2, Plus, X } from "lucide-react";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

/**
 * Creating a Meta Instant Form from inside Wapzio.
 *
 * The backend for this has been complete since the lead module shipped and
 * had no screen, so every form a client used was built in Meta and merely
 * listed here. It also subscribes the page to lead webhooks and reads the
 * questions back from Meta, which is what makes a new form arrive ready to
 * map rather than needing a separate sync.
 *
 * Deliberately not every Meta option. A form is created here and refined in
 * Meta if needed; what this covers is the shape that actually gets used —
 * who you are asking, what you are asking them, and where the privacy policy
 * lives, which Meta refuses the form without.
 */

/** Meta's own standard question types, which arrive pre-filled for the user. */
const STANDARD_QUESTIONS = [
  { type: "FULL_NAME", label: "Full name" },
  { type: "EMAIL", label: "Email" },
  { type: "PHONE", label: "Phone number" },
  { type: "CITY", label: "City" },
  { type: "STREET_ADDRESS", label: "Street address" },
  { type: "POSTAL_CODE", label: "Postcode" },
  { type: "DOB", label: "Date of birth" },
  { type: "GENDER", label: "Gender" },
  { type: "COMPANY_NAME", label: "Company name" },
  { type: "JOB_TITLE", label: "Job title" },
  { type: "WORK_EMAIL", label: "Work email" },
  { type: "WORK_PHONE_NUMBER", label: "Work phone" },
];

interface CustomQuestion {
  id: string;
  label: string;
}

export interface CreateInstantFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (payload: any) => void;
  isLoading: boolean;
  pageName?: string;
}

const CreateInstantFormModal = ({
  isOpen,
  onClose,
  onCreate,
  isLoading,
  pageName,
}: CreateInstantFormModalProps) => {
  const { t } = useTranslation();

  const [name, setName] = useState("");
  const [privacyUrl, setPrivacyUrl] = useState("");
  const [formType, setFormType] = useState("MORE_VOLUME");
  // Name, email and phone are what almost every form asks, and what the
  // contact mapping already knows what to do with.
  const [standard, setStandard] = useState<string[]>(["FULL_NAME", "EMAIL", "PHONE"]);
  const [custom, setCustom] = useState<CustomQuestion[]>([]);
  const [headline, setHeadline] = useState("");
  const [overview, setOverview] = useState("");
  const [thankYouUrl, setThankYouUrl] = useState("");

  const reset = () => {
    setName("");
    setPrivacyUrl("");
    setFormType("MORE_VOLUME");
    setStandard(["FULL_NAME", "EMAIL", "PHONE"]);
    setCustom([]);
    setHeadline("");
    setOverview("");
    setThankYouUrl("");
  };

  const close = () => {
    if (isLoading) return;
    reset();
    onClose();
  };

  const toggleStandard = (type: string) => {
    setStandard((prev) =>
      prev.includes(type) ? prev.filter((s) => s !== type) : [...prev, type],
    );
  };

  const addCustom = () =>
    setCustom((prev) => [...prev, { id: `q${Date.now()}`, label: "" }]);

  const updateCustom = (id: string, label: string) =>
    setCustom((prev) => prev.map((q) => (q.id === id ? { ...q, label } : q)));

  const removeCustom = (id: string) =>
    setCustom((prev) => prev.filter((q) => q.id !== id));

  const isValidUrl = (value: string) => {
    if (!value) return false;
    try {
      const url = new URL(value);
      return url.protocol === "https:" || url.protocol === "http:";
    } catch {
      return false;
    }
  };

  const problems = useMemo(() => {
    const list: string[] = [];
    if (!name.trim()) list.push(t("form_needs_name", "Give the form a name."));
    // Meta refuses a lead form without one. It is the single most common
    // reason a form fails to create.
    if (!privacyUrl.trim()) {
      list.push(t("form_needs_privacy", "Meta requires a privacy policy link on every lead form."));
    } else if (!isValidUrl(privacyUrl)) {
      list.push(t("form_privacy_not_url", "The privacy policy link has to be a full address starting with https://"));
    }
    if (thankYouUrl && !isValidUrl(thankYouUrl)) {
      list.push(t("form_thankyou_not_url", "The thank-you link has to be a full address starting with https://"));
    }
    const named = custom.filter((q) => q.label.trim());
    if (!standard.length && !named.length) {
      list.push(t("form_needs_question", "Ask at least one question."));
    }
    if (custom.length && custom.some((q) => !q.label.trim())) {
      list.push(t("form_blank_question", "One of your own questions has no wording."));
    }
    return list;
  }, [name, privacyUrl, thankYouUrl, standard, custom, t]);

  const submit = () => {
    if (problems.length || isLoading) return;
    onCreate({
      name: name.trim(),
      privacy_policy_url: privacyUrl.trim(),
      form_type: formType,
      // Standard types go across as bare strings; Meta fills those in from the
      // person's own profile. Anything the client wrote becomes a custom
      // question with its wording.
      questions: [
        ...standard,
        ...custom
          .filter((q) => q.label.trim())
          .map((q) => ({ type: "CUSTOM", label: q.label.trim(), key: q.id })),
      ],
      ...(headline.trim() || overview.trim()
        ? {
            intro: {
              headline: headline.trim() || name.trim(),
              overview: overview.trim() || undefined,
            },
          }
        : {}),
      ...(thankYouUrl.trim() ? { follow_up_action_url: thankYouUrl.trim() } : {}),
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={close}>
      <DialogContent className="sm:max-w-3xl! max-h-[90vh] overflow-y-auto bg-white dark:bg-(--card-color)">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold">
            {t("create_instant_form", "Create a lead form")}
          </DialogTitle>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {pageName
              ? t("create_instant_form_on", "It will be created on {{page}} and appear in your Meta forms library.", { page: pageName })
              : t("create_instant_form_desc", "It will be created on Meta and appear in your forms library.")}
          </p>
        </DialogHeader>

        <div className="space-y-6 py-2">
          {/* --- the basics ------------------------------------------- */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                {t("form_name", "Form name")} <span className="text-red-500">*</span>
              </Label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t("form_name_placeholder", "e.g. Summer enquiry form")}
                className="h-11 bg-slate-50/50 dark:bg-(--page-body-bg)"
              />
              <p className="text-[11px] text-slate-400">
                {t("form_name_hint", "Only you see this. It cannot be changed after the form is created.")}
              </p>
            </div>

            <div className="space-y-2">
              <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                {t("form_goal", "What matters more")}
              </Label>
              <Select value={formType} onValueChange={setFormType}>
                <SelectTrigger className="h-11 w-full bg-slate-50/50 dark:bg-(--page-body-bg)">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="MORE_VOLUME">{t("form_more_volume", "More leads")}</SelectItem>
                  <SelectItem value="HIGHER_INTENT">{t("form_higher_intent", "Better quality leads")}</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-[11px] text-slate-400">
                {formType === "MORE_VOLUME"
                  ? t("form_more_volume_hint", "Submits in one tap. More leads, less certain about them.")
                  : t("form_higher_intent_hint", "Adds a review step before sending. Fewer leads, more serious ones.")}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">
              {t("privacy_policy_url", "Privacy policy link")} <span className="text-red-500">*</span>
            </Label>
            <Input
              value={privacyUrl}
              onChange={(e) => setPrivacyUrl(e.target.value)}
              placeholder="https://yourcompany.com/privacy"
              className="h-11 bg-slate-50/50 dark:bg-(--page-body-bg)"
            />
            <p className="text-[11px] text-slate-400">
              {t("privacy_policy_hint", "Meta refuses a lead form without one, and shows it to the person before they submit.")}
            </p>
          </div>

          {/* --- questions -------------------------------------------- */}
          <div className="space-y-3 p-4 rounded-lg border border-slate-200/60 dark:border-(--card-border-color) bg-slate-50/30 dark:bg-(--page-body-bg)">
            <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">
              {t("form_questions", "What to ask")}
            </Label>
            <p className="text-[11px] text-slate-400">
              {t("form_standard_hint", "Meta fills these in from the person's own profile, so they only have to confirm them.")}
            </p>

            <div className="flex flex-wrap gap-2 pt-1">
              {STANDARD_QUESTIONS.map((q) => {
                const on = standard.includes(q.type);
                return (
                  <button
                    key={q.type}
                    type="button"
                    onClick={() => toggleStandard(q.type)}
                    className={cn(
                      "px-3 py-1.5 rounded-full border text-xs font-medium transition-all",
                      on
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) text-slate-500 hover:border-slate-300",
                    )}
                  >
                    {q.label}
                  </button>
                );
              })}
            </div>

            {custom.length > 0 && (
              <div className="space-y-2 pt-2">
                {custom.map((q) => (
                  <div key={q.id} className="flex items-center gap-2">
                    <GripVertical size={14} className="text-slate-300 shrink-0" />
                    <Input
                      value={q.label}
                      onChange={(e) => updateCustom(q.id, e.target.value)}
                      placeholder={t("form_custom_placeholder", "e.g. Which service are you interested in?")}
                      className="h-10 bg-white dark:bg-(--card-color)"
                    />
                    <button
                      type="button"
                      onClick={() => removeCustom(q.id)}
                      aria-label="Remove question"
                      className="shrink-0 p-2 text-slate-400 hover:text-red-500"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <Button
              type="button"
              variant="outline"
              onClick={addCustom}
              className="h-9 text-xs rounded-lg gap-1.5 bg-white dark:bg-(--card-color)"
            >
              <Plus size={14} /> {t("form_add_question", "Add your own question")}
            </Button>
          </div>

          {/* --- optional --------------------------------------------- */}
          <div className="space-y-4 p-4 rounded-lg border border-slate-200/60 dark:border-(--card-border-color)">
            <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">
              {t("form_intro_optional", "Opening screen")}{" "}
              <span className="font-medium text-[10px] text-slate-400">{t("optional", "optional")}</span>
            </Label>
            <p className="text-[11px] text-slate-400 -mt-2">
              {t("form_intro_hint", "Shown before the questions. Leave both empty and the form opens straight on the questions.")}
            </p>
            <Input
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              placeholder={t("form_headline_placeholder", "Headline, e.g. Get a free quote")}
              className="h-11 bg-slate-50/50 dark:bg-(--page-body-bg)"
            />
            <Textarea
              value={overview}
              onChange={(e) => setOverview(e.target.value)}
              placeholder={t("form_overview_placeholder", "A sentence or two about what they get.")}
              className="bg-slate-50/50 dark:bg-(--page-body-bg) min-h-20"
            />

            <div className="space-y-2 pt-1">
              <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                {t("form_thankyou_url", "Thank-you page link")}{" "}
                <span className="font-medium text-[10px] text-slate-400">{t("optional", "optional")}</span>
              </Label>
              <Input
                value={thankYouUrl}
                onChange={(e) => setThankYouUrl(e.target.value)}
                placeholder="https://yourcompany.com/thank-you"
                className="h-11 bg-slate-50/50 dark:bg-(--page-body-bg)"
              />
              <p className="text-[11px] text-slate-400">
                {t("form_thankyou_hint", "Where the button after submitting sends them. Meta requires a link here — left empty, your privacy policy link is used.")}
              </p>
            </div>
          </div>

          {problems.length > 0 && (
            <div className="rounded-lg border border-amber-200 dark:border-amber-900/50 bg-amber-50/60 dark:bg-amber-950/20 p-3 space-y-1">
              {problems.map((p) => (
                <p key={p} className="text-[11px] text-slate-700 dark:text-slate-300 flex gap-2">
                  <Info size={12} className="shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                  {p}
                </p>
              ))}
            </div>
          )}

          <p className="text-[11px] text-slate-400">
            {t("form_create_note", "A form cannot be edited or deleted once Meta has created it — only archived. Check the wording before creating.")}
          </p>
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={close} disabled={isLoading} className="rounded-lg">
            {t("cancel", "Cancel")}
          </Button>
          <Button
            type="button"
            onClick={submit}
            disabled={isLoading || problems.length > 0}
            className="rounded-lg bg-primary text-white hover:bg-primary font-bold disabled:opacity-60"
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : t("create_form", "Create form")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default CreateInstantFormModal;
