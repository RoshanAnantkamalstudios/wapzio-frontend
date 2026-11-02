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
import { GripVertical, Info, List, Loader2, Plus, Sparkles, X } from "lucide-react";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import BuildWithAiButton from "@/src/components/shared/BuildWithAiButton";
import AiLeadFormDialog, { LeadFormPlanResult } from "./AiLeadFormDialog";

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

/**
 * A question the advertiser wrote, or that Build with AI wrote for them.
 *
 * The three AI fields travel with the question rather than in a list beside
 * it, so deleting a question deletes its mapping too — a hint left behind for
 * a question that no longer exists would map an answer that never arrives.
 */
interface CustomQuestion {
  id: string;
  label: string;
  /** Turns the question into a tap-one-of-these. Empty means a typed answer. */
  options?: string[];
  /** Where the answer should land: a contact field, or a new data field. */
  maps_to?: string;
  field_label?: string;
  field_type?: string;
}

export interface CreateInstantFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (payload: any) => void;
  isLoading: boolean;
  pageName?: string;
  pageId?: string;
  /**
   * The AI brief's open state, held by the page so its own Build with AI
   * button can open this dialog and the brief together — one press rather than
   * two — without this dialog reaching for an effect to notice it.
   */
  aiOpen?: boolean;
  onAiOpenChange?: (open: boolean) => void;
}

const CreateInstantFormModal = ({
  isOpen,
  onClose,
  onCreate,
  isLoading,
  pageName,
  pageId,
  aiOpen,
  onAiOpenChange,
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

  // Set once a plan has been used, so the one field AI cannot fill — the
  // privacy policy link — can be pointed at rather than left to the generic
  // validation line at the bottom.
  const [filledByAi, setFilledByAi] = useState(false);
  // Used when the dialog is rendered without the page holding the state, so
  // the button in the header works on its own.
  const [ownAiOpen, setOwnAiOpen] = useState(false);
  const briefOpen = aiOpen ?? ownAiOpen;
  const setBriefOpen = (next: boolean) => (onAiOpenChange ? onAiOpenChange(next) : setOwnAiOpen(next));

  const reset = () => {
    setName("");
    setPrivacyUrl("");
    setFormType("MORE_VOLUME");
    setStandard(["FULL_NAME", "EMAIL", "PHONE"]);
    setCustom([]);
    setHeadline("");
    setOverview("");
    setThankYouUrl("");
    setFilledByAi(false);
  };

  /**
   * The plan, poured into the fields.
   *
   * Everything stays editable and nothing is submitted — this is the same
   * dialog the client would have filled in by hand, already filled in. The
   * privacy policy link is only pre-filled when the backend found a real one
   * on the client's own previous form; it is never written by the model.
   */
  const applyPlan = ({ plan, privacy_policy }: LeadFormPlanResult) => {
    setName(plan.form_name);
    setFormType(plan.form_type);
    setStandard(plan.standard_questions);
    setCustom(
      plan.custom_questions.map((q) => ({
        id: q.key,
        label: q.label,
        options: q.options,
        maps_to: q.maps_to,
        field_label: q.field_label,
        field_type: q.field_type,
      })),
    );
    setHeadline(plan.headline);
    setOverview(plan.overview);
    if (privacy_policy?.url) setPrivacyUrl(privacy_policy.url);
    setFilledByAi(true);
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

  /**
   * A tap-one-of-these question, the way Ads Manager offers one.
   *
   * Meta turns a question with two or more options into a choice list and
   * anything else into a typed answer, which is the same rule `submit` below
   * already applied to the AI's questions. Two blank choices to start with,
   * because one choice is not a choice and the form would silently go back to
   * being a text box.
   */
  const addChoiceQuestion = () =>
    setCustom((prev) => [...prev, { id: `q${Date.now()}`, label: "", options: ["", ""] }]);

  const updateCustom = (id: string, label: string) =>
    setCustom((prev) => prev.map((q) => (q.id === id ? { ...q, label } : q)));

  const updateOption = (id: string, index: number, value: string) =>
    setCustom((prev) =>
      prev.map((q) =>
        q.id === id
          ? { ...q, options: (q.options || []).map((o, i) => (i === index ? value : o)) }
          : q,
      ),
    );

  const addOption = (id: string) =>
    setCustom((prev) =>
      prev.map((q) => (q.id === id ? { ...q, options: [...(q.options || []), ""] } : q)),
    );

  /** Meta caps a choice question's options; the same cap is applied here. */
  const MAX_OPTIONS = 20;

  const removeCustom = (id: string) =>
    setCustom((prev) => prev.filter((q) => q.id !== id));

  /**
   * Drops one choice off a multiple-choice question.
   *
   * Only AI-written questions have choices — the manual path has never
   * offered them and still does not. What it needs is a way to delete a choice
   * the client disagrees with, and a question left with fewer than two becomes
   * a typed answer rather than a list of one.
   */
  /**
   * Drops one choice.
   *
   * By index, not by value: a hand-built question starts with two blank
   * choices and matching on the text would have removed both at once. A
   * question left with fewer than two keeps them anyway while it is being
   * written — `submit` is what decides a question with under two choices is
   * a typed answer, so the client can delete down to one and add another
   * without the rest of the list vanishing underneath them.
   */
  const removeOption = (id: string, index: number) =>
    setCustom((prev) =>
      prev.map((q) =>
        q.id === id ? { ...q, options: (q.options || []).filter((_, i) => i !== index) } : q,
      ),
    );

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
    // A choice question with one usable choice is not a choice question. It
    // would go to Meta as a text box, which is not what was being built.
    if (custom.some((q) => q.options && q.options.filter((o) => o.trim()).length < 2)) {
      list.push(
        t("form_choice_needs_two", "A multiple choice question needs at least two choices."),
      );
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
          .map((q) => {
            // Blank rows are what a half-filled choice editor leaves behind;
            // Meta would show them as empty choices.
            const options = (q.options || []).map((o) => o.trim()).filter(Boolean);
            return {
              type: "CUSTOM",
              label: q.label.trim(),
              key: q.id,
              // Meta turns a question with options into a tap-one-of-these.
              ...(options.length >= 2 ? { options } : {}),
            };
          }),
      ],
      // Where each of the client's own questions should land in the contact
      // list. Only AI-written questions carry one — a hand-written question is
      // still mapped by hand afterwards, exactly as before. Questions deleted
      // above are gone from `custom`, so their hints go with them.
      ...(custom.some((q) => q.label.trim() && q.maps_to && q.maps_to !== "none")
        ? {
            ai_mapping_hints: custom
              .filter((q) => q.label.trim() && q.maps_to && q.maps_to !== "none")
              .map((q) => ({
                key: q.id,
                // Meta may hand the question back under a key of its own, so
                // the wording travels too and the backend can match on it.
                label: q.label.trim(),
                contact_field: q.maps_to === "new_field" ? null : q.maps_to,
                new_field:
                  q.maps_to === "new_field"
                    ? {
                      label: q.field_label,
                      type: q.field_type || "text",
                      options: (q.options || []).map((o) => o.trim()).filter(Boolean),
                    }
                    : null,
              })),
          }
        : {}),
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
    <>
    <Dialog open={isOpen} onOpenChange={close}>
      <DialogContent className="sm:max-w-3xl! max-h-[90vh] overflow-y-auto bg-white dark:bg-(--card-color)">
        <DialogHeader>
          <div className="flex items-start justify-between gap-3 flex-wrap pe-6">
            <div className="space-y-1">
              <DialogTitle className="text-lg font-bold">
                {t("create_instant_form", "Create a lead form")}
              </DialogTitle>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {pageName
                  ? t("create_instant_form_on", "It will be created on {{page}} and appear in your Meta forms library.", { page: pageName })
                  : t("create_instant_form_desc", "It will be created on Meta and appear in your forms library.")}
              </p>
            </div>

            {/* Beside the form, never in front of it. Every field below stays
                fillable by hand, with or without an AI key. */}
            <BuildWithAiButton
              onClick={() => setBriefOpen(true)}
              purpose="lead_forms:build_with_ai"
              what={t("ai_form_manual", "you can fill this form in yourself")}
              disabled={isLoading}
              className="h-9 px-3 gap-2 rounded-lg font-bold text-xs border-primary/40 text-primary hover:bg-primary/10 hover:text-primary disabled:opacity-50"
            />
          </div>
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
            {filledByAi && !privacyUrl.trim() ? (
              <p className="text-[11px] font-semibold text-amber-600 dark:text-amber-400 flex items-start gap-1.5">
                <Info size={12} className="shrink-0 mt-0.5" />
                {t(
                  "privacy_policy_ai_note",
                  "The only field left for you. It has to be a real page on your own site, so AI does not write it.",
                )}
              </p>
            ) : null}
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
                  <div key={q.id} className="space-y-1.5">
                    <div className="flex items-center gap-2">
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

                    {q.options ? (
                      <div className="space-y-1.5 ps-6 pe-9">
                        <p className="text-[11px] font-semibold text-slate-400">
                          {t("form_q_choices", "Choices")}
                        </p>
                        {q.options.map((option, index) => (
                          <div key={index} className="flex items-center gap-2">
                            <span className="w-4 text-[11px] text-slate-300 text-end shrink-0">
                              {index + 1}
                            </span>
                            <Input
                              value={option}
                              onChange={(e) => updateOption(q.id, index, e.target.value)}
                              placeholder={t("form_q_choice_placeholder", "e.g. Within a month")}
                              className="h-9 text-xs bg-white dark:bg-(--card-color)"
                            />
                            <button
                              type="button"
                              onClick={() => removeOption(q.id, index)}
                              aria-label={t("form_q_remove_choice", "Remove this choice")}
                              className="shrink-0 p-1.5 text-slate-300 hover:text-red-500"
                            >
                              <X size={12} />
                            </button>
                          </div>
                        ))}
                        {q.options.length < MAX_OPTIONS ? (
                          <button
                            type="button"
                            onClick={() => addOption(q.id)}
                            className="text-[11px] font-bold text-primary hover:underline ms-6"
                          >
                            + {t("form_q_add_choice", "Add a choice")}
                          </button>
                        ) : null}
                        {q.options.filter((o) => o.trim()).length < 2 ? (
                          <p className="text-[11px] text-amber-600 dark:text-amber-400 ms-6">
                            {t(
                              "form_q_needs_two_choices",
                              "Give it at least two choices, or it becomes a typed answer.",
                            )}
                          </p>
                        ) : null}
                      </div>
                    ) : null}

                    {q.maps_to && q.maps_to !== "none" ? (
                      <p className="text-[11px] text-slate-400 ps-6 flex items-center gap-1.5">
                        <Sparkles size={11} className="text-primary shrink-0" />
                        {q.maps_to === "new_field"
                          ? t("form_q_maps_new", "Answers are saved to a new data field, “{{label}}”.", { label: q.field_label })
                          : t("form_q_maps_contact", "Answers are saved to the contact's {{label}}.", {
                              label:
                                q.maps_to === "phone_number"
                                  ? t("phone_number", "phone number")
                                  : q.maps_to === "email"
                                    ? t("email", "email")
                                    : t("name", "name"),
                            })}
                      </p>
                    ) : null}
                  </div>
                ))}
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={addCustom}
                className="h-9 text-xs rounded-lg gap-1.5 bg-white dark:bg-(--card-color)"
              >
                <Plus size={14} /> {t("form_add_question", "Add your own question")}
              </Button>
              {/* Beside it, as Ads Manager has both: the same question with a
                  list to tap instead of a box to type in. */}
              <Button
                type="button"
                variant="outline"
                onClick={addChoiceQuestion}
                className="h-9 text-xs rounded-lg gap-1.5 bg-white dark:bg-(--card-color)"
              >
                <List size={14} /> {t("form_add_choice_question", "Add a multiple choice question")}
              </Button>
            </div>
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

    {/* Its own root, not a child of the dialog above: a brief that unmounted
        with the form it fills would lose what the client typed the moment the
        create dialog re-rendered. */}
    <AiLeadFormDialog
      open={briefOpen}
      onClose={() => setBriefOpen(false)}
      onApply={applyPlan}
      pageId={pageId}
      pageName={pageName}
    />
    </>
  );
};

export default CreateInstantFormModal;
