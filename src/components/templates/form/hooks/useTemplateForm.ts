/* eslint-disable @typescript-eslint/no-explicit-any */
import { useCreateTemplateMutation, useGetTemplateQuery, useUpdateTemplateMutation } from "@/src/redux/api/templateApi";
import { useGetAdminTemplateByIdQuery } from "@/src/redux/api/adminTemplateApi";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useMemo } from "react";
import { toast } from "sonner";
import { htmlToWhatsApp, whatsAppToHtml } from "@/src/utils/templateFormatter";
import { TEMPLATE_AI_DRAFT_STORAGE_KEY, TEMPLATE_AI_FIX_STORAGE_KEY } from "@/src/data/AiTemplates";
import { AuthFormData, ButtonTemplate, CarouselButtonType, CarouselMediaType, CardButtonValue, MarketingType, MediaCard, ProductCard, UseTemplateFormProps } from "@/src/types/components/template";
import { ROUTES } from "@/src/constants";
import { CAROUSEL_LIMITS, extractCardVariables, validateCarouselMedia } from "../carouselMedia";
import { bodyEdgeVariableError } from "../bodyRules";

export const makeId = () => Math.random().toString(36).substr(2, 9);

export const defaultProductCard = (): ProductCard => ({ id: makeId(), button_text: "View" });

const defaultButtonValue = (tmpl: ButtonTemplate): CardButtonValue => ({
  templateId: tmpl.id,
  text: "",
  url: tmpl.type === "url" ? "" : undefined,
  phone_number: tmpl.type === "phone_number" ? "" : undefined,
});

export const defaultMediaCard = (buttonTemplates: ButtonTemplate[]): MediaCard => ({
  id: makeId(),
  body_text: "",
  file: null,
  media_url: "",
  media_handle: "",
  variables: [],
  buttonValues: buttonTemplates.map(defaultButtonValue),
});

const normalizeCarouselButtonType = (type: string): CarouselButtonType => {
  const t = (type || "").toLowerCase();
  if (t === "url" || t === "website") return "url";
  if (t === "phone_number" || t === "phone_call") return "phone_number";
  return "quick_reply";
};

/**
 * Rebuilds the editor state from a stored template. Card media lives on the header
 * component (media_url for the preview, header_handle so an edit that doesn't touch
 * the image keeps the one Meta already approved).
 */
const mapCarouselMediaCards = (template: any): { buttons: ButtonTemplate[]; cards: MediaCard[]; mediaType: CarouselMediaType } => {
  const storedCards = Array.isArray(template.carousel_cards) ? template.carousel_cards : [];
  const findComp = (card: any, type: string) => (card?.components || []).find((c: any) => (c.type || "").toLowerCase() === type);

  const firstHeader = findComp(storedCards[0], "header");
  const mediaType: CarouselMediaType = (firstHeader?.format || "").toLowerCase() === "video" ? "video" : "image";

  const buttons: ButtonTemplate[] = ((findComp(storedCards[0], "buttons")?.buttons) || []).map((btn: any) => ({
    id: makeId(),
    type: normalizeCarouselButtonType(btn.type),
  }));

  const cards: MediaCard[] = storedCards.map((card: any) => {
    const bodyComp = findComp(card, "body");
    const headerComp = findComp(card, "header");
    const cardButtons = findComp(card, "buttons")?.buttons || [];
    const storedExamples: string[] = bodyComp?.example?.body_text?.[0] || [];

    return {
      id: makeId(),
      body_text: bodyComp?.text || "",
      file: null,
      media_url: headerComp?.media_url || "",
      media_handle: headerComp?.example?.header_handle?.[0] || "",
      variables: extractCardVariables(bodyComp?.text || "").map((key, idx) => ({ key, example: storedExamples[idx] || "" })),
      buttonValues: buttons.map((tmpl, idx) => {
        const btnVal = cardButtons[idx] || {};
        return {
          templateId: tmpl.id,
          text: btnVal.text || "",
          url: tmpl.type === "url" ? btnVal.url || "" : undefined,
          url_example: tmpl.type === "url" ? (Array.isArray(btnVal.example) ? btnVal.example[0] : "") || "" : undefined,
          phone_number: tmpl.type === "phone_number" ? btnVal.phone_number || "" : undefined,
        };
      }),
    };
  });

  return { buttons, cards, mediaType };
};

export const useTemplateForm = ({ wabaId, templateId, adminTemplateId }: UseTemplateFormProps) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const platform = searchParams.get("platform") || "whatsapp";

  /*
   * An AI rewrite of a rejected template, handed over by the rejection dialog.
   * Read once and cleared immediately, so a reload cannot drop an old rewrite
   * on top of edits made since. It is laid over the template as loaded, and
   * every field stays editable — nothing is submitted to Meta until the client
   * presses submit, exactly as when the template is edited by hand.
   */
  const [aiFix] = useState<Record<string, string> | null>(() => {
    if (!searchParams.get("ai_fix") || typeof window === "undefined") return null;
    try {
      const raw = sessionStorage.getItem(TEMPLATE_AI_FIX_STORAGE_KEY);
      sessionStorage.removeItem(TEMPLATE_AI_FIX_STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  /*
   * A template drafted somewhere else and carried here to be created — today
   * from Build with AI on a campaign, when none of the approved templates
   * fitted the brief. Read once and cleared, like the fix above.
   *
   * It only ever prefills a NEW template. It cannot touch an existing one, and
   * everything it writes is an ordinary form value the client edits and submits
   * themselves; nothing reaches Meta until they press submit.
   */
  const [aiDraft] = useState<Record<string, any> | null>(() => {
    if (!searchParams.get("ai_draft") || typeof window === "undefined") return null;
    try {
      const raw = sessionStorage.getItem(TEMPLATE_AI_DRAFT_STORAGE_KEY);
      sessionStorage.removeItem(TEMPLATE_AI_DRAFT_STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const [createTemplate, { isLoading: isCreating }] = useCreateTemplateMutation();
  const [updateTemplate, { isLoading: isEditing }] = useUpdateTemplateMutation();
  const { data: templateResponse } = useGetTemplateQuery(templateId!, { skip: !templateId });
  const { data: adminTemplateResponse } = useGetAdminTemplateByIdQuery(adminTemplateId!, { skip: !adminTemplateId });

  const [isInitialized, setIsInitialized] = useState(false);
  const [isAIModalOpen, setIsAIModalOpen] = useState(false);
  const [editor, setEditor] = useState<any>(null);
  const [headerFile, setHeaderFile] = useState<File | null>(null);

  const [formData, setFormData] = useState<any>({
    language: "en_US",
    category: "UTILITY",
    template_name: "",
    template_type: "none",
    header_text: "",
    message_body: "",
    footer_text: "",
    interactive_type: "none",
    buttons: undefined,
    variables_example: [],
    marketing_type: "none" as MarketingType,
    offer_text: "",
  });

  // Carousel card states
  const [productCards, setProductCards] = useState<ProductCard[]>([defaultProductCard(), defaultProductCard()]);
  const defaultMediaButton: ButtonTemplate = useMemo(() => ({ id: makeId(), type: "url" }), []);
  const [mediaButtonTemplates, setMediaButtonTemplates] = useState<ButtonTemplate[]>([defaultMediaButton]);
  const [mediaCards, setMediaCards] = useState<MediaCard[]>([defaultMediaCard([defaultMediaButton]), defaultMediaCard([defaultMediaButton])]);
  const [carouselMediaType, setCarouselMediaType] = useState<CarouselMediaType>("image");
  // Errors stay hidden until the first save attempt so a fresh form isn't red all over.
  const [showCarouselErrors, setShowCarouselErrors] = useState(false);

  // Authentication form state
  const [authData, setAuthData] = useState<AuthFormData>({
    message_body: "{{code}} is your verification code. For your security, do not share this code.",
    footer_text: "",
    add_security_recommendation: true,
    code_expiration_minutes: 10,
    otp_code_length: 6,
    otp_buttons: [{ otp_type: "COPY_CODE", copy_button_text: "Copy Code" }],
    variables_example: [
      { key: "code", example: "" },
      { key: "expires time", example: "" },
    ],
  });

  // Derived states
  const isMarketingCarousel = useMemo(() => ["carousel_product", "carousel_media"].includes(formData.marketing_type), [formData.marketing_type]);
  const isLimitedTimeOffer = useMemo(() => formData.marketing_type === "limited_time_offer", [formData.marketing_type]);
  const isCouponCode = useMemo(() => formData.marketing_type === "coupon_code", [formData.marketing_type]);
  const isCatalog = useMemo(() => formData.marketing_type === "catalog", [formData.marketing_type]);
  const isCallPermission = useMemo(() => formData.marketing_type === "call_permission", [formData.marketing_type]);
  const isSpecialMarketing = useMemo(() => formData.marketing_type !== "none" && formData.category === "MARKETING", [formData.marketing_type, formData.category]);
  const hideHeaderFooter = isSpecialMarketing;

  // Helper to map a template object (user or admin) into formData
  const mapTemplateToFormData = (template: any) => {
    let marketing_type: MarketingType = "none";

    // Normalize types for comparison
    const tType = template.template_type?.toLowerCase();
    const mType = template.marketing_type?.toLowerCase();

    // Check for explicit markers or type strings
    if (template.is_limited_time_offer || mType === "limited_time_offer") {
      marketing_type = "limited_time_offer";
    } else if (template.call_permission || mType === "call_permission" || tType === "call_permission") {
      marketing_type = "call_permission";
    } else if (tType === "carousel_media" || mType === "carousel_media") {
      marketing_type = "carousel_media";
    } else if (tType === "carousel_product" || mType === "carousel_product") {
      marketing_type = "carousel_product";
    } else if (tType === "catalog" || mType === "catalog" || template.buttons?.some((b: any) => b.type === "catalog")) {
      marketing_type = "catalog";
    } else if (tType === "coupon_code" || mType === "coupon_code" || template.buttons?.some((b: any) => b.type === "copy_code")) {
      marketing_type = "coupon_code";
    }

    return {
      language: template.language || "en_US",
      category: template.category || "MARKETING",
      template_name: template.template_name || "",
      template_type: template.header?.format === "media" ? (template.header.media_type?.toLowerCase() || "none") : (template.header?.format?.toLowerCase() || (tType === "carousel_media" ? "image" : "none")),
      header_text: template.header?.text || "",
      message_body: whatsAppToHtml(template.message_body || ""),
      footer_text: template.footer_text || "",
      interactive_type: template.buttons?.length
        ? (template.buttons.some((b: any) => b.type === "quick_reply" || b.type === "catalog")
            ? (template.buttons.some((b: any) => b.type === "url" || b.type === "website" || b.type === "phone_call" || b.type === "copy_code")
                ? "all"
                : "quick_reply")
            : "cta")
        : "none",
      buttons: (template.buttons || []).map((btn: any) => ({ ...btn, id: makeId() })),
      variables_example: template.body_variables || template.variables_example || template.variables || [],
      marketing_type,
      header_url: template.header?.media_url || "",
      offer_text: template.offer_text || "",
    };
  };

  useEffect(() => {
    if (templateResponse?.data && !isInitialized) {
      const template = templateResponse.data as any;
      const mapped = mapTemplateToFormData(template);

      // The AI rewrite, over the template as it stands. Only the four fields it
      // is allowed to change: the name is never touched, because Meta locks a
      // used name and a rename would create a second template instead of
      // fixing this one.
      if (aiFix?.message_body) {
        const fixedBody = whatsAppToHtml(aiFix.message_body);
        mapped.message_body = fixedBody;
        if (aiFix.category) mapped.category = aiFix.category;
        if (aiFix.header_text) {
          mapped.header_text = aiFix.header_text;
          if (mapped.template_type === "none") mapped.template_type = "text";
        }
        if (aiFix.footer_text) mapped.footer_text = aiFix.footer_text;
      }

      // eslint-disable-next-line react-hooks/set-state-in-effect
      setFormData(mapped);

      // Handle Carousels
      if (mapped.marketing_type === "carousel_product" && template.carousel_cards) {
        setProductCards(
          template.carousel_cards.map((c: any) => {
            const button = c.components?.find((comp: any) => comp.type === "buttons")?.buttons?.[0];
            return {
              id: makeId(),
              button_text: button?.text || "View",
            };
          })
        );
      }

      if (mapped.marketing_type === "carousel_media" && template.carousel_cards?.length) {
        const { buttons, cards, mediaType } = mapCarouselMediaCards(template);
        setMediaButtonTemplates(buttons);
        if (cards.length) setMediaCards(cards);
        setCarouselMediaType(mediaType);
      }

      // Populate auth data if editing an AUTHENTICATION template
      if (template.category === "AUTHENTICATION") {
        setAuthData({
          message_body: "{{code}} is your verification code. For your security, do not share this code.",
          footer_text: template.footer_text || "",
          add_security_recommendation: (template as any).add_security_recommendation ?? true,
          code_expiration_minutes: (template as any).code_expiration_minutes ?? 10,
          otp_code_length: (template as any).otp_code_length ?? 6,
          otp_buttons: (template as any).otp_buttons ?? [{ otp_type: "COPY_CODE", copy_button_text: "Copy Code" }],
          variables_example: [
            { key: "code", example: "" },
            { key: "expires time", example: "" },
          ],
        });
      }

      setIsInitialized(true);
    }
  }, [templateResponse, isInitialized, aiFix]);

  // Pre-fill from a carried AI draft (create mode only). Runs before the admin
  // template effect can claim isInitialized, and both guard on it, so only one
  // source ever fills the form.
  useEffect(() => {
    if (!aiDraft?.message_body || isInitialized || templateId || adminTemplateId) return;

    const body = whatsAppToHtml(aiDraft.message_body);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFormData((prev: any) => ({
      ...prev,
      template_name: aiDraft.template_name || prev.template_name,
      category: aiDraft.category || prev.category,
      language: aiDraft.language || prev.language,
      message_body: body,
      // Already derived from the body on the backend, one row per variable, so
      // there is nothing for handleBodyChange to work out here.
      variables_example: Array.isArray(aiDraft.variables_example)
        ? aiDraft.variables_example
        : prev.variables_example,
    }));
    setIsInitialized(true);
  }, [aiDraft, isInitialized, templateId, adminTemplateId]);

  // Pre-fill from admin template (create mode only — no templateId)
  useEffect(() => {
    if (adminTemplateResponse?.data && !isInitialized && !templateId) {
      const template = adminTemplateResponse.data;
      const mappedFormData = mapTemplateToFormData(template);

      // eslint-disable-next-line react-hooks/set-state-in-effect
      setFormData((prev: any) => ({
        ...mappedFormData,
        // Keep name as is but user can change it (WA names must be unique)
        template_name: template.template_name || "",
        // Preserve user's current waba context
        waba_id: prev.waba_id,
      }));

      // Handle Carousels
      if (mappedFormData.marketing_type === "carousel_product" && template.carousel_cards) {
        const cards = template.carousel_cards.map((c: any) => {
          const button = c.components?.find((comp: any) => comp.type === "buttons")?.buttons?.[0];
          return {
            id: makeId(),
            button_text: button?.text || "View",
          };
        });
        if (cards.length > 0) setProductCards(cards);
      }

      if (mappedFormData.marketing_type === "carousel_media" && template.carousel_cards?.length) {
        const { buttons, cards, mediaType } = mapCarouselMediaCards(template);
        setMediaButtonTemplates(buttons);
        if (cards.length > 0) setMediaCards(cards);
        setCarouselMediaType(mediaType);
      }

      if (template.category === "AUTHENTICATION") {
        setAuthData({
          message_body: "{{code}} is your verification code. For your security, do not share this code.",
          footer_text: template.footer_text || "",
          add_security_recommendation: (template as any).add_security_recommendation ?? true,
          code_expiration_minutes: (template as any).code_expiration_minutes ?? 10,
          otp_code_length: (template as any).otp_code_length ?? 6,
          otp_buttons: (template as any).otp_buttons ?? [{ otp_type: "COPY_CODE", copy_button_text: "Copy Code" }],
          variables_example: [
            { key: "code", example: "" },
            { key: "expires time", example: "" },
          ],
        });
      }

      setIsInitialized(true);
    }
  }, [adminTemplateResponse, isInitialized, templateId]);

  // Handle Authentication Mode specific defaults/restrictions
  useEffect(() => {
    if (formData.category === "AUTHENTICATION") {
      const currentBtnText = authData.otp_buttons?.[0]?.copy_button_text;
      if (currentBtnText !== "Copy Code") {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setAuthData((prev) => ({
          ...prev,
          otp_buttons: [{ ...prev.otp_buttons?.[0], otp_type: prev.otp_buttons?.[0]?.otp_type || "COPY_CODE", copy_button_text: "Copy Code" }],
        }));
      }
    }
  }, [formData.category, authData.otp_buttons]);

  const handleBodyChange = (data: string) => {
    const isAuth = formData.category === "AUTHENTICATION";
    const stripped = data.replace(/<[^>]*>/g, "");

    if (isAuth) {
      if (stripped.length > 1600 && stripped.length > (authData.message_body || "").replace(/<[^>]*>/g, "").length) {
        return;
      }
      const variableMatches = data.match(/{{([^}]+)}}/g);
      const uniqueKeys = variableMatches ? Array.from(new Set(variableMatches.map((m) => m.replace(/{{|}}/g, "")))) : [];
      const existingVars = authData.variables_example || [];
      const newVars = uniqueKeys.map((key) => existingVars.find((v) => v.key === key) || { key, example: "" });
      setAuthData((prev) => ({ ...prev, message_body: data, variables_example: newVars }));
      return;
    }

    const variableMatches = data.match(/{{([^}]+)}}/g);
    const uniqueKeys = variableMatches ? Array.from(new Set(variableMatches.map((m) => m.replace(/{{|}}/g, "")))) : [];
    setFormData((prev: any) => {
      const existingVars = prev.variables_example || [];
      const newVars = uniqueKeys.map((key) => existingVars.find((v: any) => v.key === key) || { key, example: "" });
      return { ...prev, message_body: data, variables_example: newVars };
    });
  };

  const addVariable = () => {
    const nextKey = (formData.variables_example?.length || 0) + 1;
    if (editor) {
      editor.model.change((writer: any) => {
        writer.insertText(`{{${nextKey}}}`, editor.model.document.selection.getFirstPosition());
      });
      handleBodyChange(editor.getData());
    } else {
      handleBodyChange(formData.message_body + ` {{${nextKey}}}`);
    }
  };

  const updateVariable = (index: number, value: string) => {
    const newVars = [...formData.variables_example];
    newVars[index] = { ...newVars[index], example: value };
    setFormData((prev: any) => ({ ...prev, variables_example: newVars }));
  };

  // Button (regular template)
  const addButton = (type: "quick_reply" | "website" | "phone_call" | "copy_code") => {
    const existingButtons = formData.buttons || [];
    const normalizedType = type === "website" ? "url" : type;
    const count = existingButtons.filter((b: any) => b.type === normalizedType).length;

    const limits: Record<string, number> = {
      quick_reply: 10,
      url: 2,
      phone_call: 1,
      copy_code: 1,
    };

    if (count >= (limits[normalizedType] || 0)) {
      return toast.error(`You can only add up to ${limits[normalizedType]} ${normalizedType.replace("_", " ")} buttons.`);
    }

    const newBtn = {
      id: makeId(),
      type: normalizedType,
      text: "",
      url: type === "website" ? "" : undefined,
      phone_number: type === "phone_call" ? "" : undefined,
      // On by default: a link tapped in WhatsApp opens in its in-app browser,
      // which is signed in to nothing. See the note in ButtonSection.
      open_externally: type === "website" ? true : undefined,
    };
    setFormData((prev: any) => ({ ...prev, buttons: [...(prev.buttons || []), newBtn] }));
  };

  const removeButton = (id: string) => {
    setFormData((prev: any) => ({ ...prev, buttons: prev.buttons.filter((b: any) => b.id !== id) }));
  };

  const updateButton = (id: string, updates: any) => {
    setFormData((prev: any) => ({
      ...prev,
      buttons: prev.buttons.map((b: any) => (b.id === id ? { ...b, ...updates } : b)),
    }));
  };

  // Product card
  const addProductCard = () => setProductCards((p) => [...p, defaultProductCard()]);
  const removeProductCard = (id: string) => setProductCards((p) => p.filter((c) => c.id !== id));
  const updateProductCard = (id: string, updates: Partial<ProductCard>) => setProductCards((p) => p.map((c) => (c.id === id ? { ...c, ...updates } : c)));

  // Media card / button template
  const addMediaCard = () => {
    if (mediaCards.length >= CAROUSEL_LIMITS.maxCards) return toast.error(`A carousel can hold at most ${CAROUSEL_LIMITS.maxCards} cards.`);
    setMediaCards((p) => [...p, defaultMediaCard(mediaButtonTemplates)]);
  };

  const removeMediaCard = (id: string) => {
    if (mediaCards.length <= CAROUSEL_LIMITS.minCards) return toast.error(`A carousel needs at least ${CAROUSEL_LIMITS.minCards} cards.`);
    setMediaCards((p) => p.filter((c) => c.id !== id));
  };

  const updateMediaCard = (id: string, updates: Partial<MediaCard>) => setMediaCards((p) => p.map((c) => (c.id === id ? { ...c, ...updates } : c)));

  /** Body edits re-sync the card's variable list so every {{n}} keeps an example slot. */
  const updateMediaCardBody = (id: string, text: string) => {
    setMediaCards((p) =>
      p.map((c) => {
        if (c.id !== id) return c;
        const keys = extractCardVariables(text);
        return { ...c, body_text: text, variables: keys.map((key) => (c.variables || []).find((v) => v.key === key) || { key, example: "" }) };
      })
    );
  };

  const updateMediaCardVariable = (cardId: string, key: string, example: string) => {
    setMediaCards((p) => p.map((c) => (c.id === cardId ? { ...c, variables: (c.variables || []).map((v) => (v.key === key ? { ...v, example } : v)) } : c)));
  };

  const addMediaCardVariable = (cardId: string) => {
    const card = mediaCards.find((c) => c.id === cardId);
    if (!card) return;
    const nextKey = String(extractCardVariables(card.body_text).length + 1);
    const nextBody = `${card.body_text || ""}{{${nextKey}}}`;
    if (nextBody.length > CAROUSEL_LIMITS.cardBodyChars) return toast.error(`Card body must stay within ${CAROUSEL_LIMITS.cardBodyChars} characters.`);
    updateMediaCardBody(cardId, nextBody);
  };

  const duplicateMediaCard = (id: string) => {
    if (mediaCards.length >= CAROUSEL_LIMITS.maxCards) return toast.error(`A carousel can hold at most ${CAROUSEL_LIMITS.maxCards} cards.`);
    setMediaCards((p) => {
      const idx = p.findIndex((c) => c.id === id);
      if (idx === -1) return p;
      const source = p[idx];
      // The media handle is tied to the original card at Meta — a copy re-uploads its own.
      const copy: MediaCard = {
        ...source,
        id: makeId(),
        media_handle: "",
        variables: (source.variables || []).map((v) => ({ ...v })),
        buttonValues: source.buttonValues.map((v) => ({ ...v })),
      };
      return [...p.slice(0, idx + 1), copy, ...p.slice(idx + 1)];
    });
  };

  const moveInList = <T,>(list: T[], index: number, direction: "up" | "down") => {
    const target = direction === "up" ? index - 1 : index + 1;
    if (index === -1 || target < 0 || target >= list.length) return list;
    const next = [...list];
    [next[index], next[target]] = [next[target], next[index]];
    return next;
  };

  const moveMediaCard = (id: string, direction: "up" | "down") => setMediaCards((p) => moveInList(p, p.findIndex((c) => c.id === id), direction));

  const moveMediaButtonTemplate = (id: string, direction: "up" | "down") => setMediaButtonTemplates((p) => moveInList(p, p.findIndex((t) => t.id === id), direction));

  const addMediaButtonTemplate = (type: CarouselButtonType) => {
    if (mediaButtonTemplates.length >= CAROUSEL_LIMITS.maxButtons) return toast.error(`Meta allows a maximum of ${CAROUSEL_LIMITS.maxButtons} buttons per carousel card.`);
    if (type === "phone_number" && mediaButtonTemplates.some((t) => t.type === "phone_number")) return toast.error("Only one phone number button is allowed per card.");
    const newTmpl: ButtonTemplate = { id: makeId(), type };
    setMediaButtonTemplates((p) => [...p, newTmpl]);
    setMediaCards((p) => p.map((c) => ({ ...c, buttonValues: [...c.buttonValues, defaultButtonValue(newTmpl)] })));
  };

  const removeMediaButtonTemplate = (tmplId: string) => {
    if (mediaButtonTemplates.length <= CAROUSEL_LIMITS.minButtons) return toast.error("Every carousel card must keep at least one button.");
    setMediaButtonTemplates((p) => p.filter((t) => t.id !== tmplId));
    setMediaCards((p) => p.map((c) => ({ ...c, buttonValues: c.buttonValues.filter((v) => v.templateId !== tmplId) })));
  };

  /**
   * Swaps a button's type in place. The card values are type-specific — a URL button
   * carries a link, a phone button a number — so the label is kept and the fields that
   * no longer apply are dropped rather than sent to Meta alongside the wrong type.
   */
  const changeMediaButtonTemplateType = (tmplId: string, type: CarouselButtonType) => {
    const current = mediaButtonTemplates.find((t) => t.id === tmplId);
    if (!current || current.type === type) return;
    if (type === "phone_number" && mediaButtonTemplates.some((t) => t.id !== tmplId && t.type === "phone_number")) return toast.error("Only one phone number button is allowed per card.");

    setMediaButtonTemplates((p) => p.map((t) => (t.id === tmplId ? { ...t, type } : t)));
    setMediaCards((p) =>
      p.map((c) => ({
        ...c,
        buttonValues: c.buttonValues.map((v) =>
          v.templateId === tmplId
            ? {
                templateId: v.templateId,
                text: v.text,
                url: type === "url" ? v.url || "" : undefined,
                url_example: type === "url" ? v.url_example : undefined,
                phone_number: type === "phone_number" ? v.phone_number || "" : undefined,
              }
            : v
        ),
      }))
    );
  };

  const updateMediaCardButtonValue = (cardId: string, tmplId: string, updates: Partial<CardButtonValue>) => {
    setMediaCards((p) => p.map((c) => (c.id === cardId ? { ...c, buttonValues: c.buttonValues.map((v) => (v.templateId === tmplId ? { ...v, ...updates } : v)) } : c)));
  };

  const carouselErrors = useMemo(
    () => validateCarouselMedia(mediaCards, mediaButtonTemplates, carouselMediaType),
    [mediaCards, mediaButtonTemplates, carouselMediaType]
  );

  /*
   * AI success handler — applies a suggested template to the form.
   *
   * It fills in the parts a non-technical client otherwise has to assemble by
   * hand from Meta's rules: the variable example values (a variable with no
   * example is the commonest rejection) and the quick-reply buttons. Everything
   * it writes is an ordinary form value and stays editable; the client still
   * submits the template themselves.
   *
   * A website button arrives with an empty URL on purpose — the model is not
   * allowed to invent a link to somewhere the business does not control, so the
   * client pastes their own. toast says so rather than letting it fail at Meta.
   */
  const handleAISuccess = (aiData: any) => {
    const formattedBody = aiData.message_body ? whatsAppToHtml(aiData.message_body) : "";

    const suggestedButtons = Array.isArray(aiData.buttons)
      ? aiData.buttons
          .filter((b: any) => b?.type === "quick_reply" || b?.type === "website")
          .map((b: any) => ({
            id: makeId(),
            type: b.type,
            text: String(b.text || ""),
            ...(b.type === "website" ? { url: "" } : {}),
          }))
      : [];

    const hasQuickReply = suggestedButtons.some((b: any) => b.type === "quick_reply");
    const hasCta = suggestedButtons.some((b: any) => b.type === "website");

    setFormData((prev: any) => ({
      ...prev,
      template_name: aiData.template_name || prev.template_name,
      category: aiData.category || prev.category,
      language: aiData.language || prev.language,
      header_text: aiData.header_text || prev.header_text,
      message_body: formattedBody || prev.message_body,
      footer_text: aiData.footer_text || prev.footer_text,
      template_type: aiData.header_text ? "text" : "none",
      ...(Array.isArray(aiData.variables_example) && aiData.variables_example.length
        ? { variables_example: aiData.variables_example }
        : {}),
      ...(suggestedButtons.length
        ? {
            buttons: suggestedButtons,
            interactive_type: hasQuickReply && hasCta ? "all" : hasQuickReply ? "quick_reply" : "cta",
          }
        : {}),
    }));

    if (formattedBody) handleBodyChange(formattedBody);

    if (aiData.needs_button_urls) {
      toast.info("Add your own link to the website button before submitting — the AI leaves it blank on purpose.");
    }
  };

  // Submit
  const onSubmit = async (e?: React.FormEvent, isDraft = false) => {
    if (e) e.preventDefault();
    if (!formData.language) return toast.error("Language is required");
    if (!formData.category) return toast.error("Category is required");
    if (!formData.template_name) return toast.error("Template name is required");
    // For authentication templates, message body lives in authData
    if (formData.category !== "AUTHENTICATION" && !formData.message_body) return toast.error("Message body is required");
    if (formData.category === "AUTHENTICATION" && !authData.message_body) return toast.error("Message body is required");
    if (isLimitedTimeOffer && !formData.offer_text) return toast.error("Offer text is required");
    if (formData.marketing_type === "carousel_product" && productCards.length < 2) return toast.error("At least 2 product cards required");

    if (formData.marketing_type === "carousel_media") {
      if (mediaCards.length < CAROUSEL_LIMITS.minCards || mediaCards.length > CAROUSEL_LIMITS.maxCards) {
        setShowCarouselErrors(true);
        return toast.error(`A carousel needs between ${CAROUSEL_LIMITS.minCards} and ${CAROUSEL_LIMITS.maxCards} cards`);
      }
      // Drafts are allowed to be incomplete; Meta only sees the template on publish.
      if (!isDraft) {
        const plainBody = (formData.message_body || "").replace(/<[^>]*>/g, "").trim();
        if (plainBody.length > CAROUSEL_LIMITS.bubbleBodyChars) {
          return toast.error(`Message body must stay within ${CAROUSEL_LIMITS.bubbleBodyChars} characters for carousel templates`);
        }
        if (carouselErrors.count > 0) {
          setShowCarouselErrors(true);
          return toast.error(carouselErrors.general[0] || `Fix ${carouselErrors.count} carousel ${carouselErrors.count === 1 ? "issue" : "issues"} before publishing`);
        }
      }
      setShowCarouselErrors(false);
    }

    const messageBody = htmlToWhatsApp(formData.message_body);

    // Same rule the backend enforces before Meta; drafts may still be half-written.
    if (!isDraft && formData.category !== "AUTHENTICATION") {
      const edgeError = bodyEdgeVariableError(messageBody);
      if (edgeError) return toast.error(edgeError);
    }

    // Authentication template
    if (formData.category === "AUTHENTICATION") {
      const payload: any = {
        waba_id: platform === "whatsapp" ? wabaId : undefined,
        platform: platform,
        template_name: formData.template_name,
        language: formData.language,
        category: "AUTHENTICATION",
        message_body: authData.message_body,
        footer_text: authData.footer_text || undefined,
        add_security_recommendation: authData.add_security_recommendation,
        code_expiration_minutes: authData.code_expiration_minutes !== "" ? authData.code_expiration_minutes : undefined,
        otp_code_length: authData.otp_code_length !== "" ? authData.otp_code_length : undefined,
        otp_buttons: authData.otp_buttons,
        variable_examples: authData.variables_example,
        save_as_draft: isDraft,
        should_update_on_meta: !isDraft,
      };
      try {
        if (templateId) await updateTemplate({ id: templateId, data: payload }).unwrap();
        else await createTemplate(payload).unwrap();
        toast.success("Template saved successfully");
        router.push(`${ROUTES.MessageTemplates}?platform=${platform}`);
      } catch (err: any) {
        toast.error(err?.data?.message || "Failed to save template");
      }
      return;
    }

    if (formData.marketing_type === "catalog") {
      const payload = {
        waba_id: platform === "whatsapp" ? wabaId : undefined,
        platform: platform,
        template_name: formData.template_name,
        language: formData.language,
        category: formData.category,
        message_body: messageBody,
        header_text: "",
        footer_text: "",
        variable_examples: formData.variables_example,
        template_type: "catalog",
        buttons: [{ type: "catalog", text: formData.catalog_button_text || "View catalog" }],
        save_as_draft: isDraft,
        should_update_on_meta: !isDraft,
      };
      try {
        if (templateId) await updateTemplate({ id: templateId, data: payload }).unwrap();
        else await createTemplate(payload).unwrap();
        toast.success("Template saved successfully");
        router.push(`${ROUTES.MessageTemplates}?platform=${platform}`);
      } catch (err: any) {
        toast.error(err?.data?.message || "Failed to save template");
      }
      return;
    }

    // Call Permission template — body + call_permission flag
    if (formData.marketing_type === "call_permission") {
      const payload = {
        waba_id: platform === "whatsapp" ? wabaId : undefined,
        platform: platform,
        template_name: formData.template_name,
        language: formData.language,
        category: formData.category,
        message_body: messageBody,
        header_text: "",
        footer_text: "",
        variable_examples: formData.variables_example,
        template_type: "call_permission",
        call_permission: true,
        save_as_draft: isDraft,
        should_update_on_meta: !isDraft,
      };
      try {
        if (templateId) await updateTemplate({ id: templateId, data: payload }).unwrap();
        else await createTemplate(payload).unwrap();
        toast.success("Template saved successfully");
        router.push(`${ROUTES.MessageTemplates}?platform=${platform}`);
      } catch (err: any) {
        toast.error(err?.data?.message || "Failed to save template");
      }
      return;
    }

    //  Carousel Product (JSON)
    if (formData.marketing_type === "carousel_product") {
      const payload = {
        waba_id: platform === "whatsapp" ? wabaId : undefined,
        platform: platform,
        template_name: formData.template_name,
        language: formData.language,
        category: "MARKETING",
        template_type: "carousel_product",
        message_body: messageBody,
        variable_examples: formData.variables_example?.length ? formData.variables_example : undefined,
        carousel_cards: productCards.map((card) => ({
          components: [
            { type: "header", format: "product" },
            { type: "buttons", buttons: [{ type: "spm", text: card.button_text || "View" }] },
          ],
        })),
        save_as_draft: isDraft,
        should_update_on_meta: !isDraft,
      };
      try {
        if (templateId) await updateTemplate({ id: templateId, data: payload }).unwrap();
        else await createTemplate(payload).unwrap();
        toast.success("Template saved successfully");
        router.push(`${ROUTES.MessageTemplates}?platform=${platform}`);
      } catch (err: any) {
        toast.error(err?.data?.message || "Failed to save template");
      }
      return;
    }

    // Carousel Media (FormData)
    if (formData.marketing_type === "carousel_media") {
      const payload = new FormData();
      if (platform === "whatsapp") payload.append("waba_id", wabaId);
      payload.append("platform", platform);
      payload.append("template_name", formData.template_name);
      payload.append("language", formData.language);
      payload.append("category", "MARKETING");
      payload.append("template_type", "carousel_media");
      payload.append("message_body", messageBody);
      payload.append("save_as_draft", String(isDraft));
      payload.append("should_update_on_meta", String(!isDraft));
      if (formData.variables_example?.length) payload.append("variable_examples", JSON.stringify(formData.variables_example));

      const cardsPayload = mediaCards.map((card) => {
        const header: any = { type: "header", format: carouselMediaType };
        // No new upload for this card: carry the stored media so an edit doesn't blank it.
        // Nothing at all means the tenant removed it on purpose — say so, or the server
        // would helpfully put the old media back.
        if (!card.file) {
          if (card.media_handle) header.example = { header_handle: [card.media_handle] };
          if (card.media_url) header.media_url = card.media_url;
          if (!card.media_handle && !card.media_url) header.media_cleared = true;
        }

        const variables = (card.variables || []).filter((v) => extractCardVariables(card.body_text).includes(v.key));
        const body: any = { type: "body", text: card.body_text || "" };
        if (variables.length) body.example = { body_text: [variables.map((v) => v.example || "example")] };

        return {
          components: [
            header,
            ...(card.body_text ? [body] : []),
            {
              type: "buttons",
              buttons: mediaButtonTemplates.map((tmpl) => {
                const val = card.buttonValues.find((v) => v.templateId === tmpl.id);
                if (tmpl.type === "url") {
                  const url = (val?.url || "").trim();
                  const btn: any = { type: "url", text: val?.text || "", url };
                  if (url.includes("{{") && val?.url_example) btn.example = [val.url_example];
                  return btn;
                }
                if (tmpl.type === "phone_number") return { type: "phone_number", text: val?.text || "", phone_number: (val?.phone_number || "").trim() };
                return { type: "quick_reply", text: val?.text || "" };
              }),
            },
          ],
        };
      });
      payload.append("carousel_cards", JSON.stringify(cardsPayload));

      // Files are only appended for cards the user touched, so the card each file belongs
      // to travels with it — positional matching would attach card 3's image to card 1.
      const cardMediaIndexes: number[] = [];
      mediaCards.forEach((card, idx) => {
        if (card.file) {
          payload.append("card_media", card.file);
          cardMediaIndexes.push(idx);
        }
      });
      payload.append("card_media_indexes", JSON.stringify(cardMediaIndexes));
      try {
        if (templateId) await updateTemplate({ id: templateId, data: payload }).unwrap();
        else await createTemplate(payload).unwrap();
        toast.success("Template saved successfully");
        router.push(`${ROUTES.MessageTemplates}?platform=${platform}`);
      } catch (err: any) {
        toast.error(err?.data?.message || "Failed to save template");
      }
      return;
    }

    // Standard / LTO / Coupon Code
    const cleanButtons = formData?.buttons
      ? formData.buttons.map((btn: any) => {
          const { ...rest } = btn;
          if (rest.type === "url" || rest.type === "website") {
            const url = rest.url || rest.website_url;
            const hasVariable = /\{\{\s*\d+\s*\}\}/.test(url || "");

            // A static link needs no example at all. A dynamic one needs the URL
            // with the placeholder FILLED IN — sending it back with `{{1}}` still
            // in it is not an example of anything, and Meta rejects the template.
            // open_externally rides along: the backend bridges the link through
            // its handoff page at submit time so it opens in the phone's own
            // browser instead of WhatsApp's sessionless one.
            const openExternally = rest.open_externally !== false;

            if (!hasVariable) return { type: "url", text: rest.text, url, open_externally: openExternally };

            const example = rest.url_example?.trim()
              || String(url).replace(/\{\{\s*\d+\s*\}\}/, "ABCD234FGH");

            return { type: "url", text: rest.text, url, example: [example], open_externally: openExternally };
          }
          if (rest.type === "copy_code") return { type: "copy_code", text: rest.text };
          return rest;
        })
      : undefined;

    const hasFile = headerFile && formData.template_type !== "none" && formData.template_type !== "text";
    let payload: any;

    if (hasFile) {
      payload = new FormData();
      if (platform === "whatsapp") payload.append("waba_id", wabaId);
      payload.append("platform", platform);
      payload.append("template_name", formData.template_name);
      payload.append("category", formData.category);
      payload.append("language", formData.language);
      payload.append("message_body", messageBody);
      // A media header and a text header are mutually exclusive — with a file in the
      // payload the backend uses the media, so never send stale text alongside it.
      payload.append("header_text", "");
      payload.append("footer_text", formData.footer_text || "");
      if (cleanButtons) payload.append("buttons", JSON.stringify(cleanButtons));
      payload.append("variables_example", JSON.stringify(formData.variables_example));
      payload.append("is_limited_time_offer", isLimitedTimeOffer);
      if (isLimitedTimeOffer) {
        payload.append("offer_text", formData.offer_text);
        payload.append("has_expiration", "true");
      }
      payload.append("save_as_draft", String(isDraft));
      payload.append("should_update_on_meta", String(!isDraft));
      payload.append("file", headerFile);
    } else {
      payload = {
        waba_id: platform === "whatsapp" ? wabaId : undefined,
        platform: platform,
        template_name: formData.template_name,
        category: formData.category,
        language: formData.language,
        template_type: ["none", "text"].includes(formData.template_type) ? "standard" : formData.template_type,
        message_body: messageBody,
        header_text: formData.header_text || "",
        footer_text: formData.footer_text || "",
        buttons: cleanButtons,
        variables_example: formData.variables_example,
        is_limited_time_offer: isLimitedTimeOffer,
        offer_text: isLimitedTimeOffer ? formData.offer_text : undefined,
        has_expiration: isLimitedTimeOffer ? true : undefined,
        save_as_draft: isDraft,
        should_update_on_meta: !isDraft,
      };
    }

    try {
      if (templateId) await updateTemplate({ id: templateId, data: payload }).unwrap();
      else await createTemplate(payload).unwrap();
      toast.success("Template saved successfully");
      router.push(`${ROUTES.MessageTemplates}?platform=${platform}`);
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to save template");
    }
  };

  return {
    router,
    isCreating,
    isEditing,
    isAIModalOpen,
    setIsAIModalOpen,
    formData,
    setFormData,
    authData,
    setAuthData,
    productCards,
    mediaCards,
    mediaButtonTemplates,
    isMarketingCarousel,
    isLimitedTimeOffer,
    isCouponCode,
    isCatalog,
    isCallPermission,
    hideHeaderFooter,
    headerFile,
    setHeaderFile,
    handleBodyChange,
    addVariable,
    updateVariable,
    addButton,
    removeButton,
    updateButton,
    addProductCard,
    removeProductCard,
    updateProductCard,
    addMediaCard,
    removeMediaCard,
    updateMediaCard,
    updateMediaCardBody,
    updateMediaCardVariable,
    addMediaCardVariable,
    duplicateMediaCard,
    moveMediaCard,
    moveMediaButtonTemplate,
    addMediaButtonTemplate,
    removeMediaButtonTemplate,
    changeMediaButtonTemplateType,
    updateMediaCardButtonValue,
    carouselMediaType,
    setCarouselMediaType,
    carouselErrors,
    showCarouselErrors,
    handleAISuccess,
    /** Truthy when this editor opened on an AI rewrite of a rejected template. */
    aiFixApplied: !!aiFix?.message_body,
    /** Truthy when this editor opened on a template drafted by AI elsewhere. */
    aiDraftApplied: !!aiDraft?.message_body,
    onSubmit,
    setEditor,
    platform,
  };
};
