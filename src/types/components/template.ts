import { Template } from "../components";
import { WABAConnection } from "../whatsapp";

/* eslint-disable @typescript-eslint/no-explicit-any */
export interface UseTemplateFormProps {
  wabaId: string;
  templateId?: string;
  adminTemplateId?: string;
}

export type OTPType = "COPY_CODE" | "ONE_TAP" | "ZERO_TAP";

export interface OTPButton {
  otp_type: OTPType;
  copy_button_text?: string;
}

export interface AuthFormData {
  message_body: string;
  footer_text: string;
  add_security_recommendation: boolean;
  code_expiration_minutes: number | "";
  otp_code_length: number | "";
  otp_buttons: OTPButton[];
  variables_example: { key: string; example: string }[];
}

export interface AuthenticationSectionProps {
  authData: AuthFormData;
  setAuthData: (data: AuthFormData) => void;
  isLoading?: boolean;
}

export type MarketingType = "none" | "limited_time_offer" | "coupon_code" | "catalog" | "call_permission" | "carousel_product" | "carousel_media";

export interface MarketingTypeOption {
  label: string;
  value: MarketingType;
  icon: React.ReactNode;
  description: string;
}

export interface BodySectionProps {
  messageBody: string;
  handleBodyChange: (data: string) => void;
  addVariable: () => void;
  setEditor: (editor: any) => void;
  variables_example: { key: string; example: string }[];
  updateVariable: (index: number, value: string) => void;
  /** Carousel bubbles cap at 1024 characters; everything else keeps the 1600 default. */
  maxLength?: number;
}

export interface ButtonSectionProps {
  interactiveType: string;
  setInteractiveType: (type: string) => void;
  buttons: any[];
  addButton: (type: "quick_reply" | "website" | "phone_call" | "copy_code") => void;
  removeButton: (id: string) => void;
  updateButton: (id: string, updates: any) => void;
  interactiveActions: { label: string; value: string }[];
  isLimitedTimeOffer?: boolean;
}

export type CarouselButtonType = "url" | "quick_reply" | "phone_number";

export type CarouselMediaType = "image" | "video";

export interface ButtonTemplate {
  id: string;
  type: CarouselButtonType;
}

export interface CardButtonValue {
  templateId: string;
  text: string;
  url?: string;
  /** Sample value Meta needs when the URL contains a variable. */
  url_example?: string;
  phone_number?: string;
}

export interface CardVariable {
  key: string;
  example: string;
}

export interface MediaCard {
  id: string;
  body_text: string;
  file: File | null;
  /** Image/video already stored for this card (edit mode). */
  media_url?: string;
  /** Meta upload handle kept from a previous submission so edits don't lose the media. */
  media_handle?: string;
  variables?: CardVariable[];
  buttonValues: CardButtonValue[];
}

/** Field-level problems for one card, keyed so the section can render them inline. */
export interface MediaCardErrors {
  media?: string;
  body?: string;
  variables?: Record<string, string>;
  buttons?: Record<string, string>;
}

export interface CarouselMediaErrors {
  cards: Record<string, MediaCardErrors>;
  general: string[];
  count: number;
}

export interface CarouselMediaSectionProps {
  buttonTemplates: ButtonTemplate[];
  cards: MediaCard[];
  mediaType: CarouselMediaType;
  setMediaType: (type: CarouselMediaType) => void;
  errors: CarouselMediaErrors;
  showErrors: boolean;
  onAddButtonTemplate: (type: CarouselButtonType) => void;
  onRemoveButtonTemplate: (id: string) => void;
  onChangeButtonTemplateType: (id: string, type: CarouselButtonType) => void;
  onMoveButtonTemplate?: (id: string, direction: "up" | "down") => void;
  onAddCard: () => void;
  onRemoveCard: (id: string) => void;
  onDuplicateCard?: (id: string) => void;
  onMoveCard?: (id: string, direction: "up" | "down") => void;
  onUpdateCard: (id: string, updates: Partial<MediaCard>) => void;
  onUpdateCardBody: (id: string, text: string) => void;
  onUpdateCardVariable: (cardId: string, key: string, example: string) => void;
  onAddCardVariable: (cardId: string) => void;
  onUpdateCardButtonValue: (cardId: string, templateId: string, updates: Partial<CardButtonValue>) => void;
}

export interface ProductCard {
  id: string;
  button_text: string;
}

export interface CarouselProductSectionProps {
  cards: ProductCard[];
  onAddCard: () => void;
  onRemoveCard: (id: string) => void;
  onUpdateCard: (id: string, updates: Partial<ProductCard>) => void;
}

export interface FooterSectionProps {
  footerText: string;
  setFooterText: (text: string) => void;
}

export interface HeaderSectionProps {
  templateType: string;
  setTemplateType: (type: string) => void;
  headerText: string;
  setHeaderText: (text: string) => void;
  templateTypes: { label: string; value: string; icon: React.ReactNode }[];
  setHeaderFile: (file: File | null) => void;
  headerFile: File | null;
  mediaUrl?: string;
}

export interface AITemplateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (data: any) => void;
}

export interface FormLivePreviewProps {
  templateType: string;
  headerText: string;
  messageBody: string;
  variables_example: { key: string; example: string }[];
  footerText: string;
  buttons: any[];
  headerFile: File | null;
  mediaUrl?: string;
  marketingType?: MarketingType;
  offerText?: string;
  productCards?: ProductCard[];
  mediaCards?: MediaCard[];
  mediaButtonTemplates?: ButtonTemplate[];
  authData?: {
    add_security_recommendation?: boolean;
    otp_buttons?: { otp_type: string; copy_button_text?: string }[];
    otp_code_length?: number | "";
    code_expiration_minutes?: number | "";
  };
  platform?: string;
}

export interface TemplatePreviewBubbleProps {
  templateType: string;
  headerText: string;
  bodyText: string;
  footerText?: string;
  buttons: any[];
  fileUrl: string | null;
  /** Shown on the document tile — a blob: URL carries no name of its own. */
  fileName?: string | null;
  marketingType?: string;
  offerText?: string;
  productCards?: any[];
  mediaCards?: any[];
  mediaButtonTemplates?: any[];
  authData?: {
    add_security_recommendation?: boolean;
    otp_buttons?: { otp_type: string; copy_button_text?: string }[];
    otp_code_length?: number | "";
    code_expiration_minutes?: number | "";
  };
  platform?: string;
}

export interface TemplatePreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  template: Template | null;
}

export interface MessageTemplatesProps {
  wabaId: string;
  statusFilter?: string;
  onToggleSidebar?: () => void;
  platform?: string;
  /** Comma-separated template_type filter, e.g. "catalog,carousel_product". */
  templateType?: string;
  title?: string;
  description?: string;
  backHref?: string;
}

export interface TemplateFormProps {
  wabaId: string;
  templateId?: string;
  adminTemplateId?: string;
}

export interface BasicInfoSectionProps {
  language: string;
  setLanguage: (lang: string) => void;
  category: string;
  setCategory: (cat: string) => void;
  templateName: string;
  setTemplateName: (name: string) => void;
  marketingType: MarketingType;
  setMarketingType: (type: MarketingType) => void;
  offerText: string;
  setOfferText: (val: string) => void;
  languages: { label: string; value: string }[];
  categories: { label: string; value: string; icon: React.ReactNode }[];
  isEditing?: boolean;
  platform?: string;
}

export interface SelectWabaModalProps {
  isOpen: boolean;
  onClose: () => void;
  connections: WABAConnection[];
  onConfirm: (wabaId: string) => void;
}

export interface SyncTemplateModalProps {
  isOpen: boolean;
  onClose: () => void;
  wabaId: string;
  onSuccess: () => void;
}

export interface AdminTemplateCardProps {
  template: any;
  onPreview: (template: any) => void;
  onUse: (templateId: string) => void;
  isUsing: boolean;
}

export interface TemplateSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export interface AdminTemplateLibraryProps {
  selectedSector?: string;
  selectedCategory?: string;
  wabaId?: string;
  onToggleSidebar?: () => void;
  platform?: string;
}
 
export type TemplateView = "custom" | "explore";
export interface TemplatesSidebarState {
  activeView: TemplateView;
  selectedSector: string;
  selectedCategory: string;
  selectedStatus: string;
}

export interface TemplatesSidebarProps extends TemplatesSidebarState {
  onViewChange: (view: TemplateView) => void;
  onSectorChange: (sector: string) => void;
  onCategoryChange: (category: string) => void;
  onStatusChange: (status: string) => void;
  onClose?: () => void;
  platform?: string;
}

export interface NavItemProps {
  icon: React.ReactNode;
  label: string;
  description: string;
  isActive: boolean;
  onClick: () => void;
}