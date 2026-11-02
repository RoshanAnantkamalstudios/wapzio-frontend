/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import MediaSelectionModal from "@/src/components/chat/MediaSelectionModal";
import { ROUTES } from "@/src/constants";
import { CREATIVE_TYPES, WELCOME_TYPES, resolveDeliveryForForm } from "@/src/data/facebook";
import { SaveToLibraryDialog, UseFromLibraryDialog } from "./CreativeLibraryDialogs";
import { Button } from "@/src/elements/ui/button";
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
import { useGetAutomationFlowsQuery } from "@/src/redux/api/automationApi";
import { useCreateInstantFormMutation, useGetConnectedFacebookLeadFormsQuery, useGetFacebookPagesQuery } from "@/src/redux/api/facebookApi";
import PlanFeature from "@/src/shared/PlanFeature";
import { FieldArray, useFormikContext } from "formik";
import {
  BookImage,
  Eye,
  FilePlus2,
  Image as ImageIcon,
  Loader2,
  PlayCircle,
  Plus,
  Save,
  Sparkles,
  Trash2,
} from "lucide-react";
import React from "react";
import { useTranslation } from "react-i18next";
import { AdPreview } from "../preview/AdPreview";
import { MetaPreviewModal } from "../preview/MetaPreviewModal";
import { AiCopyDialog } from "./AiCopyDialog";
import { AiImageDialog } from "./AiImageDialog";
import BuildWithAiButton from "@/src/components/shared/BuildWithAiButton";
import CreateInstantFormModal from "@/src/components/facebook-leads/CreateInstantFormModal";
import { toast } from "sonner";

/**
 * `adAccountId` is the account the wizard was opened for. The draft preview
 * asks Meta through that account — the image goes into its library, as the
 * publish would put it there.
 */
const Step3Ad: React.FC<{ adAccountId?: string }> = ({ adAccountId }) => {
  const { t } = useTranslation();
  const { values, errors, touched, setFieldValue, handleBlur } =
    useFormikContext<any>();
  const [metaPreviewOpen, setMetaPreviewOpen] = React.useState(false);
  const [aiCopyOpen, setAiCopyOpen] = React.useState(false);
  const [aiImageOpen, setAiImageOpen] = React.useState(false);
  // The Creative Library's two doors: save this ad's creative, or take one.
  const [libraryOpen, setLibraryOpen] = React.useState<null | "save" | "pick">(null);

  const [isMediaModalOpen, setIsMediaModalOpen] = React.useState(false);
  const [activeCardIndex, setActiveCardIndex] = React.useState<number | null>(
    null,
  );
  const [mediaTarget, setMediaTarget] = React.useState<
    "video_url" | "image_url" | null
  >(null);

  const { data: flowsData, isLoading: isLoadingFlows } =
    useGetAutomationFlowsQuery({ limit: 100 });
  const { data: leadFormsData, isLoading: isLoadingLeadForms } =
    useGetConnectedFacebookLeadFormsQuery();

  /*
   * Building the instant form without leaving the wizard.
   *
   * A Leads campaign cannot be published without a form, and the only way to
   * get one used to be to open Lead Generation Forms in another tab, build it
   * there, come back and hope the list had refreshed. Ads Manager asks for the
   * form in the same place it asks for everything else, so this does too: the
   * same dialog the lead page uses, with the same Build with AI brief behind
   * it, and the new form is selected the moment Meta confirms it.
   */
  const [createFormOpen, setCreateFormOpen] = React.useState(false);
  const [formAiOpen, setFormAiOpen] = React.useState(false);
  const [createInstantForm, { isLoading: isCreatingForm }] =
    useCreateInstantFormMutation();

  // The page chosen on step 1, so the preview is headed by the real page
  // and not a placeholder. Same query as step 1, so it is already cached.
  const { data: pagesResult } = useGetFacebookPagesQuery({ page: 1, limit: 100 });
  const selectedPage = React.useMemo(() => {
    const pages = Array.isArray(pagesResult?.data) ? pagesResult.data : [];
    return pages.find((p: any) => p._id === values?.fb_page_id) || null;
  }, [pagesResult, values?.fb_page_id]);

  const ad = values?.ad_sets?.[0]?.ads?.[0];
  const adPath = "ad_sets[0].ads[0]";

  // Whether this ad goes to an instant form is the ad set's conversion
  // location, not the objective alone: a Leads campaign can send people to
  // WhatsApp. Resolved the way the backend resolves it, so the form picker
  // appears exactly when the publish will need a form.
  const delivery = resolveDeliveryForForm(values?.objective, values?.ad_sets?.[0] || {});

  // What stops Meta rendering the draft right now, in the client's words.
  const accountForPreview = adAccountId || values?.ad_account_id;
  const metaPreviewBlocked = !ad
    ? null
    : !values?.fb_page_id || !accountForPreview
      ? t("meta_preview_choose_page", "Choose a Facebook Page on step 1 first.")
      : ad.creative_type === "VIDEO"
        ? t("meta_preview_video_after_publish", "Meta renders a video ad only after it is published — use Preview on the Ads list then.")
        : ad.creative_type !== "CAROUSEL" && !ad.local_file && !ad.ad_creative?.image_url
          ? t("meta_preview_add_image", "Add an image first.")
          : null;

  // The draft, packed the way the publish packs it: files alongside the
  // JSON, carousel cards marked for which file is theirs. A plain function:
  // the dialog reads it through a ref, so it need not be stable.
  const buildMetaPreviewDraft = (): FormData | null => {
    if (!ad || metaPreviewBlocked) return null;
    const body = new FormData();
    body.append("ad_account_id", String(accountForPreview));
    body.append("fb_page_id", String(values.fb_page_id));
    body.append("name", ad.name || "Preview");
    body.append("creative_type", ad.creative_type || "IMAGE");
    if (values.objective) body.append("objective", values.objective);
    if (delivery.conversion_location) body.append("conversion_location", delivery.conversion_location);
    if (delivery.destination_type) body.append("destination_type", delivery.destination_type);

    if (ad.local_file && ad.creative_type !== "CAROUSEL") {
      body.append("image", ad.local_file);
    }
    const creative = { ...(ad.ad_creative || {}) };
    if (ad.creative_type === "CAROUSEL") {
      (creative.carousel_cards || []).forEach((card: any) => {
        if (card.local_file) body.append("carousel_images", card.local_file);
      });
      creative.carousel_cards = (creative.carousel_cards || []).map((card: any) => {
        const { local_file, ...rest } = card;
        return { ...rest, _has_local_file: !!local_file };
      });
    }
    body.append("ad_creative", JSON.stringify(creative));
    body.append("welcome_experience", JSON.stringify(ad.welcome_experience || {}));
    if (ad.lead_gen_form_id) body.append("lead_gen_form_id", ad.lead_gen_form_id);
    return body;
  };

  if (!ad) return null;

  const openFormDialog = (withAi: boolean) => {
    // The form is created on a page, and step 1 is where the page is chosen.
    if (!selectedPage?.page_id) {
      toast.error(
        t("lead_form_needs_page", "Choose a Facebook Page on step 1 first."),
      );
      return;
    }
    setFormAiOpen(withAi);
    setCreateFormOpen(true);
  };

  /**
   * Creating the form on Meta, then picking it.
   *
   * The backend creates it, subscribes the page to lead webhooks and reads the
   * questions back, so the form arrives connected and ready to map — the same
   * call the Lead Generation Forms page makes. The mutation invalidates the
   * form list, so the picker below has it by the time this returns; selecting
   * it here saves the client finding it again.
   */
  const handleCreateLeadForm = async (payload: any) => {
    if (!selectedPage?.page_id) return;
    try {
      const res: any = await createInstantForm({
        ...payload,
        page_id: selectedPage.page_id,
      }).unwrap();
      if (res?.success) {
        toast.success(res.message || t("form_created", "Form created on Meta"));
        setCreateFormOpen(false);
        setFormAiOpen(false);
        const formId = res?.data?.form_id;
        if (formId) setFieldValue(`${adPath}.lead_gen_form_id`, String(formId));
      } else {
        toast.error(
          res?.error || res?.message || t("form_create_failed", "Could not create the form"),
        );
      }
    } catch (err: any) {
      // The backend translates what Meta's codes mean and leaves Meta's own
      // wording in `details`, so a client reads the real gate rather than
      // "(#3) Application does not have the capability to make this API call".
      const data = err?.data || {};
      toast.error(
        data.error || data.message || t("form_create_failed", "Could not create the form"),
        {
          description:
            data.hint || (data.error && data.details !== data.error ? data.details : undefined),
          duration: 10000,
        },
      );
    }
  };

  const handleMediaSelect = (selectedMedia: any[]) => {
    if (selectedMedia.length > 0) {
      const media = selectedMedia[0];

      if (activeCardIndex !== null) {
        setFieldValue(
          `${adPath}.ad_creative.carousel_cards[${activeCardIndex}].image_url`,
          media.fileUrl,
        );
        if (media.localFile) {
          setFieldValue(
            `${adPath}.ad_creative.carousel_cards[${activeCardIndex}].local_file`,
            media.localFile,
          );
        } else {
          setFieldValue(
            `${adPath}.ad_creative.carousel_cards[${activeCardIndex}].local_file`,
            null,
          );
        }
      } else {
        const field =
          ad.creative_type === "VIDEO"
            ? mediaTarget || "video_url"
            : "image_url";
        setFieldValue(`${adPath}.ad_creative.${field}`, media.fileUrl);

        if (media.localFile) {
          if (field === "video_url") {
            setFieldValue(`${adPath}.local_file`, media.localFile);
          } else if (field === "image_url" && ad.creative_type === "VIDEO") {
            setFieldValue(`${adPath}.thumbnail_local_file`, media.localFile);
          } else {
            setFieldValue(`${adPath}.local_file`, media.localFile);
          }
        } else {
          if (field === "video_url") {
            setFieldValue(`${adPath}.local_file`, null);
          } else if (field === "image_url" && ad.creative_type === "VIDEO") {
            setFieldValue(`${adPath}.thumbnail_local_file`, null);
          } else {
            setFieldValue(`${adPath}.local_file`, null);
          }
        }
      }
    }
    setActiveCardIndex(null);
    setMediaTarget(null);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-10 gap-6 sm:gap-10 items-start animate-in fade-in slide-in-from-right-4 duration-500">
      <div className="space-y-6 sm:space-y-8 lg:col-span-6">
        <div className="flex flex-col gap-1 mb-4 sm:mb-6">
          <div className="flex items-center gap-2 text-primary dark:text-primary">
            <PlayCircle size={18} className="sm:w-5 sm:h-5" />
            <h2 className="text-lg sm:text-xl font-bold">{t("ad_info")}</h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            {t("ad_info_desc")}
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8">
          <div
            className="space-y-2.5 sm:col-span-2"
            data-field="ad_sets[0].ads[0].name"
          >
            <Label className="text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-300">
              {t("ad_name")} <span className="text-red-500">*</span>
            </Label>
            <Input
              name={`${adPath}.name`}
              placeholder={t("enter_ad_name")}
              value={ad.name || ""}
              onChange={(e) => setFieldValue(`${adPath}.name`, e.target.value)}
              onBlur={handleBlur}
              className={cn(
                "h-10 sm:h-11 bg-slate-50/50 dark:bg-(--page-body-bg) border-slate-200 dark:border-slate-800 focus:ring-2 focus:ring-blue-600/20 transition-all text-sm sm:text-base",
                (touched.ad_sets as any)?.[0]?.ads?.[0]?.name &&
                  (errors.ad_sets as any)?.[0]?.ads?.[0]?.name
                  ? "border-red-500 bg-red-50/10"
                  : "",
              )}
            />
            {(touched.ad_sets as any)?.[0]?.ads?.[0]?.name &&
              (errors.ad_sets as any)?.[0]?.ads?.[0]?.name && (
                <p className="text-[10px] sm:text-xs text-red-500 mt-1 font-medium">
                  {(errors.ad_sets as any)?.[0]?.ads?.[0]?.name}
                </p>
              )}
          </div>

          <div className="space-y-2.5">
            <Label className="text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-300">
              {t("creative_type")}
            </Label>
            <Select
              value={ad.creative_type || "IMAGE"}
              onValueChange={(val) =>
                setFieldValue(`${adPath}.creative_type`, val)
              }
            >
              <SelectTrigger className="h-10 sm:h-11 py-5 sm:py-5.5 mb-0! bg-slate-50/50 dark:bg-(--page-body-bg) border-slate-200 dark:border-(--card-border-color) text-sm sm:text-base">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-slate-50/50 dark:bg-(--page-body-bg) border-slate-200 dark:border-(--card-border-color)">
                {CREATIVE_TYPES.map((type) => (
                  <SelectItem
                    className="dark:hover:bg-(--table-hover) text-sm"
                    key={type.value}
                    value={type.value}
                  >
                    {t(type.label)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {delivery.needs_lead_form && (
          <div
            className="space-y-2.5 animate-in fade-in slide-in-from-top-2 duration-300"
            data-field={`${adPath}.lead_gen_form_id`}
          >
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <Label className="text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-300">
                {t("lead_gen_form", "Lead Generation Form")}{" "}
                <span className="text-red-500">*</span>
              </Label>
              {/* Built here rather than in another tab. Beside the picker,
                  never instead of it — a form the client already has in Meta
                  is still chosen from the list. */}
              <div className="flex items-center gap-1.5 shrink-0">
                <BuildWithAiButton
                  onClick={() => openFormDialog(true)}
                  purpose="lead_forms:build_with_ai"
                  what={t("ai_form_manual", "you can fill this form in yourself")}
                  className="h-8 px-3 rounded-lg gap-1.5 text-[11px] font-bold border-primary/40 text-primary hover:bg-primary/10 hover:text-primary"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => openFormDialog(false)}
                  className="h-8 gap-1.5 rounded-lg font-bold text-[11px] border-slate-200 dark:border-(--card-border-color)"
                >
                  <FilePlus2 size={13} />
                  {t("create_lead_form", "Create a form")}
                </Button>
              </div>
            </div>
            <Select
              value={ad.lead_gen_form_id || ""}
              onValueChange={(val) =>
                setFieldValue(`${adPath}.lead_gen_form_id`, val)
              }
            >
              <SelectTrigger className="py-6 h-10 sm:h-11 bg-slate-50/50 dark:bg-(--page-body-bg) border-slate-200 dark:border-slate-800 focus:ring-2 focus:ring-blue-600/20 transition-all text-sm sm:text-base">
                <SelectValue
                  placeholder={t("select_lead_form", "Select Lead Form")}
                />
              </SelectTrigger>
              <SelectContent className="bg-white dark:bg-(--page-body-bg) border-slate-200 dark:border-slate-800">
                {isLoadingLeadForms ? (
                  <div className="flex items-center justify-center p-4">
                    <Loader2 className="w-4 h-4 animate-spin text-primary" />
                  </div>
                ) : (
                  leadFormsData?.data?.map((form: any) => (
                    <SelectItem
                      className="dark:hover:bg-(--table-hover) text-sm"
                      key={form.form_id}
                      value={form.form_id}
                    >
                      <div className="flex flex-col text-start">
                        <span className="font-medium">{form.form_name}</span>
                        <span className="text-[10px] text-slate-500">
                          {form.form_id}
                        </span>
                      </div>
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
            {!isLoadingLeadForms && !(leadFormsData?.data?.length) ? (
              <p className="text-[11px] sm:text-xs text-amber-600 dark:text-amber-400 mt-1">
                {t(
                  "lead_forms_none_connected_create_hint",
                  "No connected forms yet. Press Create a form to build one here, or link a form you already built in Meta.",
                )}{" "}
                <a
                  href={ROUTES.FacebookLead}
                  target="_blank"
                  rel="noreferrer"
                  className="font-bold underline"
                >
                  {t("open_lead_generation_forms", "Open Lead Generation Forms")}
                </a>
              </p>
            ) : (
              <p className="text-[10px] sm:text-xs text-slate-400 mt-1">
                {t(
                  "lead_form_help",
                  "Select a form to collect lead information from this ad.",
                )}
              </p>
            )}
          </div>
        )}

        <div className="sm:p-6 p-4 rounded-lg border border-slate-200/60 dark:border-(--card-border-color) bg-blue-50/5 dark:bg-(--card-color) space-y-6 sm:space-y-8">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-1 h-5 sm:w-1.5 sm:h-6 bg-blue-600 rounded-full"></div>
              <h3 className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200 ">
                {t("ad_creative")}
              </h3>
            </div>
            <div className="flex flex-wrap items-center justify-end gap-1.5 shrink-0">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setLibraryOpen("pick")}
                title={t("use_from_library_hint", "Replaces this ad's headline, text, description and picture. Its name and welcome message stay.")}
                className="h-8 gap-1.5 rounded-lg font-bold text-[11px] sm:text-xs border-slate-200 dark:border-(--card-border-color) text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-(--table-hover)"
              >
                <BookImage size={13} />
                {t("use_from_library", "Use from library")}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setLibraryOpen("save")}
                title={t("save_to_library_hint", "The headline, text, description and picture of this ad are kept in the Creative Library, ready for the next campaign.")}
                className="h-8 gap-1.5 rounded-lg font-bold text-[11px] sm:text-xs border-slate-200 dark:border-(--card-border-color) text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-(--table-hover)"
              >
                <Save size={13} />
                {t("save_to_library", "Save to library")}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setAiCopyOpen(true)}
                className="h-8 gap-1.5 rounded-lg font-bold text-[11px] sm:text-xs border-primary/30 text-primary hover:bg-primary/5"
              >
                <Sparkles size={13} />
                {t("write_with_ai", "Write with AI")}
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
            <div className="space-y-4 sm:space-y-6">
              <div className="space-y-2.5">
                <Label className="text-xs sm:text-sm font-medium text-slate-500 ">
                  {t("ad_title")}
                </Label>
                <Input
                  value={ad.ad_creative?.title || ""}
                  onChange={(e) =>
                    setFieldValue(`${adPath}.ad_creative.title`, e.target.value)
                  }
                  placeholder={t("enter_ad_title")}
                  className="h-10 sm:h-11 bg-(--input-color) dark:bg-(--page-body-bg) border-slate-200 dark:border-slate-800 text-sm sm:text-base"
                />
              </div>
              <div className="space-y-2.5">
                <Label className="text-xs sm:text-sm font-medium text-slate-500 ">
                  {t("ad_body")}
                </Label>
                <Textarea
                  value={ad.ad_creative?.body || ""}
                  onChange={(e) =>
                    setFieldValue(`${adPath}.ad_creative.body`, e.target.value)
                  }
                  placeholder={t("enter_ad_body")}
                  rows={5}
                  className="bg-(--input-color) dark:bg-(--page-body-bg) border-slate-200 dark:border-slate-800 resize-none text-sm sm:text-base"
                />
              </div>
            </div>

            <div className="space-y-4 sm:space-y-6">
              {ad.creative_type !== "CAROUSEL" ? (
                <>
                  {ad.creative_type === "VIDEO" ? (
                    <>
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2 overflow-hidden">
                          <Label className="text-xs sm:text-sm font-medium text-slate-500 truncate">
                            {t("video_url", "Video URL")}
                          </Label>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="h-7 sm:h-8 text-[10px] sm:text-xs font-bold gap-1 sm:gap-2 text-primary hover:text-primary-dark hover:bg-light-primary shrink-0"
                            onClick={() => {
                              setActiveCardIndex(null);
                              setMediaTarget("video_url");
                              setIsMediaModalOpen(true);
                            }}
                          >
                            <ImageIcon size={14} />{" "}
                            <span className="hidden sm:inline">
                              {t("open_media_library", "Media Library")}
                            </span>
                            <span className="sm:hidden">
                              {t("library", "Library")}
                            </span>
                          </Button>
                        </div>
                        <Input
                          value={ad.ad_creative?.video_url || ""}
                          onChange={(e) => {
                            setFieldValue(
                              `${adPath}.ad_creative.video_url`,
                              e.target.value,
                            );
                            setFieldValue(`${adPath}.local_file`, null);
                          }}
                          placeholder="https://.../video.mp4"
                          className="h-10 sm:h-11 bg-(--input-color) dark:bg-(--page-body-bg) border-(--input-border-color) dark:border-(--card-border-color) text-sm sm:text-base"
                        />
                      </div>
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2 overflow-hidden">
                          <Label className="text-xs sm:text-sm font-medium text-slate-500 truncate">
                            {t("thumbnail_url", "Thumbnail URL")}
                          </Label>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="h-7 sm:h-8 text-[10px] sm:text-xs font-bold gap-1 sm:gap-2 text-primary hover:text-primary-dark hover:bg-light-primary shrink-0"
                            onClick={() => {
                              setActiveCardIndex(null);
                              setMediaTarget("image_url");
                              setIsMediaModalOpen(true);
                            }}
                          >
                            <ImageIcon size={14} />{" "}
                            <span className="hidden sm:inline">
                              {t("open_media_library", "Media Library")}
                            </span>
                            <span className="sm:hidden">
                              {t("library", "Library")}
                            </span>
                          </Button>
                        </div>
                        <Input
                          value={ad.ad_creative?.image_url || ""}
                          onChange={(e) => {
                            setFieldValue(
                              `${adPath}.ad_creative.image_url`,
                              e.target.value,
                            );
                            setFieldValue(
                              `${adPath}.thumbnail_local_file`,
                              null,
                            );
                          }}
                          placeholder="https://.../thumbnail.jpg"
                          className="h-10 sm:h-11 bg-(--input-color) dark:bg-(--page-body-bg) border-(--input-border-color) dark:border-(--card-border-color) text-sm sm:text-base"
                        />
                      </div>
                    </>
                  ) : (
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2 overflow-hidden">
                        <Label className="text-xs sm:text-sm font-medium text-slate-500 truncate">
                          {t("media_url")}
                        </Label>
                        <div className="flex items-center gap-1 shrink-0">
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="h-7 sm:h-8 text-[10px] sm:text-xs font-bold gap-1 sm:gap-2 text-primary hover:text-primary-dark hover:bg-light-primary shrink-0"
                            onClick={() => setAiImageOpen(true)}
                          >
                            <Sparkles size={14} />{" "}
                            <span className="hidden sm:inline">
                              {t("generate_image_with_ai", "Generate image")}
                            </span>
                            <span className="sm:hidden">AI</span>
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="h-7 sm:h-8 text-[10px] sm:text-xs font-bold gap-1 sm:gap-2 text-primary hover:text-primary-dark hover:bg-light-primary shrink-0"
                            onClick={() => {
                              setActiveCardIndex(null);
                              setMediaTarget("image_url");
                              setIsMediaModalOpen(true);
                            }}
                          >
                            <ImageIcon size={14} />{" "}
                            <span className="hidden sm:inline">
                              {t("open_media_library", "Media Library")}
                            </span>
                            <span className="sm:hidden">
                              {t("library", "Library")}
                            </span>
                          </Button>
                        </div>
                      </div>
                      <Input
                        value={ad.ad_creative?.image_url || ""}
                        onChange={(e) => {
                          setFieldValue(
                            `${adPath}.ad_creative.image_url`,
                            e.target.value,
                          );
                          setFieldValue(`${adPath}.local_file`, null);
                        }}
                        placeholder="https://..."
                        className="h-10 sm:h-11 bg-(--input-color) dark:bg-(--page-body-bg) border-(--input-border-color) dark:border-(--card-border-color) text-sm sm:text-base"
                      />
                    </div>
                  )}
                </>
              ) : (
                <FieldArray
                  name={`${adPath}.ad_creative.carousel_cards`}
                  render={(arrayHelpers) => (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between gap-2">
                        <Label className="text-xs sm:text-sm font-medium text-slate-500">
                          {t("carousel_cards")}
                        </Label>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="h-7 sm:h-8 text-[10px] sm:text-xs font-bold gap-1 sm:gap-2 border-blue-200 dark:border-blue-800 text-blue-600 hover:bg-blue-50"
                          onClick={() =>
                            arrayHelpers.push({
                              image_url: "",
                              headline: "",
                              description: "",
                            })
                          }
                        >
                          <Plus size={14} /> {t("add_card")}
                        </Button>
                      </div>
                      <div className="space-y-3 max-h-75 overflow-y-auto pr-1 sm:pr-2 custom-scrollbar ">
                        {(ad.ad_creative?.carousel_cards || []).map(
                          (card: any, index: number) => (
                            <div
                              key={index}
                              className="p-3 sm:p-4 rounded-lg border border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--dark-body) space-y-3 relative group"
                            >
                              <div className="flex items-center justify-between pr-8">
                                <Label className="text-[10px] sm:text-xs font-bold text-slate-400">
                                  {t("card")} #{index + 1}
                                </Label>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  className="h-7 sm:h-8 text-[10px] sm:text-xs font-bold gap-1 text-primary hover:bg-light-primary"
                                  onClick={() => {
                                    setActiveCardIndex(index);
                                    setIsMediaModalOpen(true);
                                  }}
                                >
                                  <ImageIcon size={14} />{" "}
                                  {t("library", "Library")}
                                </Button>
                              </div>
                              <Input
                                placeholder={t("image_url")}
                                value={card.image_url}
                                onChange={(e) => {
                                  setFieldValue(
                                    `${adPath}.ad_creative.carousel_cards[${index}].image_url`,
                                    e.target.value,
                                  );
                                  setFieldValue(
                                    `${adPath}.ad_creative.carousel_cards[${index}].local_file`,
                                    null,
                                  );
                                }}
                                className="h-9 sm:h-10 text-xs sm:text-sm border-slate-100 dark:border-slate-800"
                              />
                              <Input
                                placeholder={t("headline")}
                                value={card.headline}
                                onChange={(e) =>
                                  setFieldValue(
                                    `${adPath}.ad_creative.carousel_cards[${index}].headline`,
                                    e.target.value,
                                  )
                                }
                                className="h-9 sm:h-10 text-xs sm:text-sm border-slate-100 dark:border-slate-800"
                              />
                              <Input
                                placeholder={t("description")}
                                value={card.description}
                                onChange={(e) =>
                                  setFieldValue(
                                    `${adPath}.ad_creative.carousel_cards[${index}].description`,
                                    e.target.value,
                                  )
                                }
                                className="h-9 sm:h-10 text-xs sm:text-sm border-slate-100 dark:border-slate-800"
                              />
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="absolute top-2 right-2 h-7 w-7 rounded-full bg-red-50 text-red-600 sm:opacity-0 group-hover:opacity-100 transition-all hover:bg-red-100 dark:hover:bg-red-900/20 dark:bg-red-900/20"
                                onClick={() => arrayHelpers.remove(index)}
                              >
                                <Trash2 size={14} />
                              </Button>
                            </div>
                          ),
                        )}
                      </div>
                    </div>
                  )}
                />
              )}
            </div>
          </div>

          <MediaSelectionModal
            isOpen={isMediaModalOpen}
            onClose={() => {
              setIsMediaModalOpen(false);
              setActiveCardIndex(null);
            }}
            onSelect={handleMediaSelect}
          />
        </div>

        <div className="sm:p-6 p-4 rounded-lg border border-slate-200/60 dark:border-(--card-border-color) bg-amber-50/5 dark:bg-(--card-color) space-y-6 sm:space-y-8">
          <div className="flex items-center gap-3">
            <div className="w-1 h-5 sm:w-1.5 sm:h-6 bg-amber-500 rounded-full"></div>
            <h3 className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200 ">
              {t("welcome_experience")}
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
            <div className="space-y-4 sm:space-y-6">
              <div className="space-y-2.5">
                <Label className="text-xs sm:text-sm font-medium text-slate-500">
                  {t("greeting_text")}
                </Label>
                <Input
                  value={ad.welcome_experience?.text || ""}
                  onChange={(e) =>
                    setFieldValue(
                      `${adPath}.welcome_experience.text`,
                      e.target.value,
                    )
                  }
                  placeholder={t("welcome_greeting_placeholder")}
                  className="h-10 sm:h-11 bg-white dark:bg-(--page-body-bg) border-slate-200 dark:border-(--card-border-color) text-sm sm:text-base"
                />
              </div>

              <div className="space-y-2.5">
                <Label className="text-xs sm:text-sm font-medium text-slate-500">
                  {t("experience_type")}
                </Label>
                <Select
                  value={ad.welcome_experience?.type || "prefilled"}
                  onValueChange={(val) =>
                    setFieldValue(`${adPath}.welcome_experience.type`, val)
                  }
                >
                  <SelectTrigger className="h-10 sm:h-11 bg-(--input-color) dark:bg-(--page-body-bg) border-(--input-border-color) dark:border-(--card-border-color) text-sm sm:text-base">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="dark:bg-(--card-color) dark:border-(--card-border-color)">
                    {WELCOME_TYPES.map((type) => (
                      <SelectItem
                        className="dark:hover:bg-(--table-hover) text-sm"
                        key={type.value}
                        value={type.value}
                      >
                        {t(type.label)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-4 sm:space-y-6">
              <PlanFeature feature="bot_flow">
                <div className="space-y-2.5">
                  <Label className="text-xs sm:text-sm font-medium text-slate-500">
                    {t("automation_trigger")}
                  </Label>
                  <Select
                    value={ad.automation_trigger?.id || "none"}
                    onValueChange={(val) => {
                      if (val === "none") {
                        setFieldValue(`${adPath}.automation_trigger`, {
                          type_name: "none",
                          id: null,
                        });
                      } else {
                        setFieldValue(`${adPath}.automation_trigger`, {
                          type_name: "workflow",
                          id: val,
                        });
                      }
                    }}
                  >
                    <SelectTrigger className="h-10 sm:h-11 bg-(--input-color) dark:bg-(--page-body-bg) border-(--input-border-color) dark:border-(--card-border-color) text-sm sm:text-base">
                      <SelectValue
                        placeholder={t(
                          "select_automation_flow",
                          "Select Automation Flow",
                        )}
                      />
                    </SelectTrigger>
                    <SelectContent className="bg-white dark:bg-(--page-body-bg) border-slate-200 dark:border-(--card-border-color)">
                      <SelectItem
                        className="dark:hover:bg-(--table-hover) text-sm"
                        value="none"
                      >
                        {t("none", "None")}
                      </SelectItem>
                      {isLoadingFlows ? (
                        <div className="flex items-center justify-center p-4">
                          <Loader2 className="w-4 h-4 animate-spin text-primary" />
                        </div>
                      ) : (
                        flowsData?.data?.map((flow: any) => (
                          <SelectItem
                            className="dark:hover:bg-(--table-hover) text-sm"
                            key={flow._id}
                            value={flow._id}
                          >
                            {flow.name}
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                </div>
              </PlanFeature>

              {ad.welcome_experience?.type === "prefilled" && (
                <div className="space-y-2.5 animate-in fade-in duration-300">
                  <Label className="text-xs sm:text-sm font-medium text-slate-500 ">
                    {t("prefilled_text")}
                  </Label>
                  <Input
                    value={ad.welcome_experience?.prefilled_text || ""}
                    onChange={(e) =>
                      setFieldValue(
                        `${adPath}.welcome_experience.prefilled_text`,
                        e.target.value,
                      )
                    }
                    placeholder={t("prefilled_text_placeholder")}
                    className="h-10 sm:h-11 bg-(--input-color) dark:bg-(--page-body-bg) border-(--input-border-color) dark:border-(--card-border-color) text-sm sm:text-base"
                  />
                </div>
              )}

              {ad.welcome_experience?.type === "faq" && (
                <FieldArray
                  name={`${adPath}.welcome_experience.questions`}
                  render={(arrayHelpers) => (
                    <div className="space-y-4 animate-in fade-in duration-300">
                      <div className="flex items-center justify-between gap-2">
                        <Label className="text-xs sm:text-sm font-medium text-slate-500 ">
                          {t("questions")}
                        </Label>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="h-7 sm:h-8 text-[10px] sm:text-xs font-bold gap-1 sm:gap-2 border-amber-200 dark:border-amber-800 text-amber-600 hover:bg-amber-50"
                          onClick={() =>
                            arrayHelpers.push({
                              question: "",
                              automated_response: "",
                            })
                          }
                        >
                          <Plus size={14} /> {t("add_question")}
                        </Button>
                      </div>
                      <div className="space-y-3 max-h-75 overflow-y-auto pr-1 sm:pr-2 custom-scrollbar ">
                        {(ad.welcome_experience?.questions || []).map(
                          (q: any, index: number) => (
                            <div
                              key={index}
                              className="p-3 sm:p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3 relative group"
                            >
                              <Input
                                placeholder={t("question_placeholder")}
                                value={q.question}
                                onChange={(e) =>
                                  setFieldValue(
                                    `${adPath}.welcome_experience.questions[${index}].question`,
                                    e.target.value,
                                  )
                                }
                                className="h-9 sm:h-10 text-xs sm:text-sm border-slate-100 dark:border-slate-800"
                              />
                              <Input
                                placeholder={t("response_placeholder")}
                                value={q.automated_response}
                                onChange={(e) =>
                                  setFieldValue(
                                    `${adPath}.welcome_experience.questions[${index}].automated_response`,
                                    e.target.value,
                                  )
                                }
                                className="h-9 sm:h-10 text-xs sm:text-sm border-slate-100 dark:border-slate-800"
                              />
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="absolute top-2 right-2 h-7 w-7 rounded-full bg-red-50 text-red-600 sm:opacity-0 group-hover:opacity-100 transition-all hover:bg-red-100"
                                onClick={() => arrayHelpers.remove(index)}
                              >
                                <Trash2 size={14} />
                              </Button>
                            </div>
                          ),
                        )}
                      </div>
                    </div>
                  )}
                />
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="lg:col-span-4 sticky top-4 sm:top-8">
        <div className="flex items-center gap-3 mb-4 sm:mb-6 lg:hidden">
          <div className="w-1 h-5 sm:w-1.5 sm:h-6 bg-slate-800 rounded-full"></div>
          <h3 className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200 ">
            {t("live_preview", "Live Preview")}
          </h3>
        </div>
        <div className="flex items-center justify-between gap-3 mb-3">
          <span className="text-[11px] text-slate-400">
            {t("local_preview_hint", "Wapzio's drawing — instant, approximate.")}
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={!!metaPreviewBlocked}
            title={metaPreviewBlocked || undefined}
            onClick={() => setMetaPreviewOpen(true)}
            className="h-9 gap-2 rounded-lg font-bold text-xs border-slate-200 dark:border-(--card-border-color) shrink-0"
          >
            <Eye size={14} />
            {t("meta_preview_button", "Preview from Meta")}
          </Button>
        </div>
        {metaPreviewBlocked && (
          <p className="text-[11px] text-amber-600 dark:text-amber-400 mb-3 text-right">{metaPreviewBlocked}</p>
        )}
        <AdPreview
          ad={ad}
          platform={["facebook", "instagram"]}
          pageName={selectedPage?.page_name}
          pagePicture={selectedPage?.picture_url}
          igUsername={selectedPage?.instagram_username}
        />
        <MetaPreviewModal
          open={metaPreviewOpen}
          onClose={() => setMetaPreviewOpen(false)}
          buildDraft={buildMetaPreviewDraft}
          title={ad.name}
        />
        {aiCopyOpen && (
          <AiCopyDialog
            open
            onClose={() => setAiCopyOpen(false)}
            defaults={{ product: ad.name, page_name: selectedPage?.page_name, objective: values?.objective }}
            onApply={(v) => {
              setFieldValue(`${adPath}.ad_creative.title`, v.headline);
              setFieldValue(`${adPath}.ad_creative.body`, v.primary_text);
              setFieldValue(`${adPath}.ad_creative.description`, v.description);
            }}
          />
        )}
        {aiImageOpen && (
          <AiImageDialog
            open
            onClose={() => setAiImageOpen(false)}
            defaults={{ product: ad.ad_creative?.title || ad.name }}
            onApply={(url) => {
              setFieldValue(`${adPath}.ad_creative.image_url`, url);
              setFieldValue(`${adPath}.local_file`, null);
            }}
          />
        )}
        {libraryOpen === "save" && (
          <SaveToLibraryDialog open ad={ad} onClose={() => setLibraryOpen(null)} />
        )}
        {createFormOpen && (
          <CreateInstantFormModal
            isOpen
            onClose={() => {
              setCreateFormOpen(false);
              setFormAiOpen(false);
            }}
            onCreate={handleCreateLeadForm}
            isLoading={isCreatingForm}
            pageName={selectedPage?.page_name}
            pageId={selectedPage?.page_id}
            aiOpen={formAiOpen}
            onAiOpenChange={setFormAiOpen}
          />
        )}
        {libraryOpen === "pick" && (
          <UseFromLibraryDialog
            open
            onClose={() => setLibraryOpen(null)}
            onPick={(fields) => {
              setFieldValue(`${adPath}.creative_type`, fields.creative_type);
              setFieldValue(`${adPath}.ad_creative`, fields.ad_creative);
              setFieldValue(`${adPath}.local_file`, null);
              setFieldValue(`${adPath}.library_creative_id`, fields.library_creative_id);
            }}
          />
        )}
      </div>
    </div>
  );
};

export default Step3Ad;
