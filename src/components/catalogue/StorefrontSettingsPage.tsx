/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { Button } from "@/src/elements/ui/button";
import { Input } from "@/src/elements/ui/input";
import { Label } from "@/src/elements/ui/label";
import { Switch } from "@/src/elements/ui/switch";
import { Textarea } from "@/src/elements/ui/textarea";
import { useGetUserProductsQuery } from "@/src/redux/api/catalogueApi";
import { useGetCatalogueSettingsQuery, useUpdateCatalogueSettingsMutation } from "@/src/redux/api/catalogueSettingsApi";
import CommonHeader from "@/src/shared/CommonHeader";
import type { CatalogueSettings } from "@/src/types/catalogue";
import { AlertTriangle, Image as ImageIcon, Loader2, MessagesSquare, Percent, Save, Store, Truck } from "lucide-react";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

type FormState = Partial<CatalogueSettings>;

const resolveMediaUrl = (url?: string) => {
  if (!url) return "";
  if (url.startsWith("http") || url.startsWith("data:")) return url;
  const base = (process.env.NEXT_PUBLIC_STORAGE_URL ?? "").replace(/\/$/, "");
  return `${base}${url.startsWith("/") ? url : `/${url}`}`;
};

const SectionCard = ({
  icon,
  title,
  description,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  children: React.ReactNode;
}) => (
  <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-(--card-border-color) dark:bg-(--card-color)">
    <div className="mb-5 flex items-start gap-3 border-b border-slate-100 pb-4 dark:border-(--card-border-color)">
      <div className="rounded-lg bg-primary/10 p-2 text-primary">{icon}</div>
      <div>
        <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">{title}</h3>
        <p className="text-xs text-slate-500 dark:text-slate-400">{description}</p>
      </div>
    </div>
    <div className="space-y-4">{children}</div>
  </div>
);

const Field = ({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) => (
  <div className="space-y-2">
    <Label className="text-sm font-semibold text-slate-700 dark:text-slate-300">{label}</Label>
    {children}
    {hint && <p className="text-[11px] text-slate-400">{hint}</p>}
  </div>
);

const ToggleRow = ({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) => (
  <div className="flex items-center justify-between gap-4 rounded-lg border border-slate-200 px-4 py-3 dark:border-(--card-border-color)">
    <div className="min-w-0">
      <Label className="text-sm font-semibold text-slate-700 dark:text-slate-300">{label}</Label>
      <p className="text-xs text-slate-500 dark:text-slate-400">{hint}</p>
    </div>
    <Switch checked={checked} onCheckedChange={onChange} />
  </div>
);

const StorefrontSettingsPage = () => {
  const { t } = useTranslation();

  const { data, isLoading } = useGetCatalogueSettingsQuery();
  const [updateSettings, { isLoading: isSaving }] = useUpdateCatalogueSettingsMutation();
  const { data: productsResult } = useGetUserProductsQuery({ limit: 100 });

  const [form, setForm] = useState<FormState>({});
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string>("");

  const settings = data?.data?.settings;
  const utilityTemplates = useMemo(() => data?.data?.utility_templates || [], [data]);
  const products = useMemo(() => productsResult?.data?.products || [], [productsResult]);

  useEffect(() => {
    if (settings) {
      setForm(settings);
      setLogoPreview(resolveMediaUrl(settings.logo_url));
    }
  }, [settings]);

  const set = <K extends keyof CatalogueSettings>(key: K, value: CatalogueSettings[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const noFulfilmentEnabled = !form.enable_delivery && !form.enable_self_pickup && !form.enable_in_store;

  const handleLogoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setLogoFile(file);
    setLogoPreview(URL.createObjectURL(file));
  };

  const handleSave = async () => {
    // Mirrors the server's 422: these toggles are the shipping buttons the
    // customer is offered, so blocking the save here explains the rule at the
    // point the operator can act on it.
    if (noFulfilmentEnabled) {
      toast.error(
        t("fulfilment_required_error", "Keep at least one fulfilment method on — they are the buttons customers choose from."),
      );
      return;
    }

    const body = new FormData();
    Object.entries(form).forEach(([key, value]) => {
      if (["_id", "user_id", "created_at", "updated_at", "logo_url", "__v"].includes(key)) return;
      // Clearing the out-of-window template has to be sent, not skipped —
      // omitting the field leaves the previous template in place.
      if (value === null || value === undefined) {
        if (key === "default_template_id") body.append(key, "");
        return;
      }
      body.append(key, String(value));
    });

    if (logoFile) body.append("logo", logoFile);
    if (!logoFile && !form.logo_url) body.append("logo_url", "");

    try {
      await updateSettings(body).unwrap();
      setLogoFile(null);
      toast.success(t("storefront_settings_saved", "Storefront settings saved"));
    } catch (error: any) {
      toast.error(error?.data?.error || error?.data?.message || t("storefront_settings_failed", "Failed to save settings"));
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-24">
        <Loader2 className="animate-spin text-primary" size={36} />
        <p className="text-slate-500">{t("loading", "Loading...")}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 bg-(--page-body-bg) p-4 pt-0! sm:p-8 dark:bg-(--dark-body)">
      <CommonHeader
        title={t("storefront_settings_title", "Storefront Settings")}
        description={t(
          "storefront_settings_desc",
          "Your business identity, shipping and discount rules, and the copy customers see while ordering.",
        )}
        isLoading={isSaving}
        rightContent={
          <Button
            onClick={handleSave}
            disabled={isSaving}
            className="ml-auto flex h-12 items-center gap-2 rounded-lg bg-primary px-6 font-bold text-white transition-all active:scale-95 rtl:mr-auto rtl:ml-0"
          >
            {isSaving ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
            {t("save_settings", "Save Settings")}
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <SectionCard
          icon={<Store size={20} />}
          title={t("storefront_identity_title", "Business Identity")}
          description={t("storefront_identity_desc", "Used on invoices, receipts and order messages.")}
        >
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50 dark:border-(--card-border-color) dark:bg-(--dark-body)">
              {logoPreview ? (
                <Image src={logoPreview} alt="Logo" width={64} height={64} className="h-full w-full object-cover" unoptimized />
              ) : (
                <ImageIcon size={20} className="text-slate-300" />
              )}
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-semibold text-slate-700 dark:text-slate-300">{t("logo", "Logo")}</Label>
              <input
                type="file"
                accept="image/*"
                onChange={handleLogoChange}
                className="block w-full text-xs text-slate-500 file:mr-3 file:rounded-md file:border-0 file:bg-primary/10 file:px-3 file:py-2 file:text-xs file:font-bold file:text-primary"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label={t("business_name", "Business name")}>
              <Input
                value={form.business_name || ""}
                onChange={(e) => set("business_name", e.target.value)}
                className="h-11 dark:bg-(--page-body-bg) dark:border-(--card-border-color)"
              />
            </Field>
            <Field label={t("business_email", "Business email")}>
              <Input
                type="email"
                value={form.business_email || ""}
                onChange={(e) => set("business_email", e.target.value)}
                className="h-11 dark:bg-(--page-body-bg) dark:border-(--card-border-color)"
              />
            </Field>
            <Field label={t("business_phone", "Business phone")}>
              <Input
                value={form.business_phone || ""}
                onChange={(e) => set("business_phone", e.target.value)}
                className="h-11 dark:bg-(--page-body-bg) dark:border-(--card-border-color)"
              />
            </Field>
            <Field label={t("business_whatsapp", "Business WhatsApp")}>
              <Input
                value={form.business_whatsapp || ""}
                onChange={(e) => set("business_whatsapp", e.target.value)}
                className="h-11 dark:bg-(--page-body-bg) dark:border-(--card-border-color)"
              />
            </Field>
            <Field label={t("gstin_vat", "GSTIN / VAT")}>
              <Input
                value={form.gstin_vat || ""}
                onChange={(e) => set("gstin_vat", e.target.value)}
                className="h-11 dark:bg-(--page-body-bg) dark:border-(--card-border-color)"
              />
            </Field>
            <Field
              label={t("address_country", "Address country")}
              hint={t("address_country_hint", "Two-letter code used by WhatsApp's address form, e.g. IN.")}
            >
              <Input
                value={form.address_country || ""}
                onChange={(e) => set("address_country", e.target.value.toUpperCase().slice(0, 2))}
                maxLength={2}
                className="h-11 dark:bg-(--page-body-bg) dark:border-(--card-border-color)"
              />
            </Field>
            <Field label={t("currency_code", "Currency code")}>
              <Input
                value={form.currency_code || ""}
                onChange={(e) => set("currency_code", e.target.value.toUpperCase().slice(0, 3))}
                maxLength={3}
                className="h-11 dark:bg-(--page-body-bg) dark:border-(--card-border-color)"
              />
            </Field>
            <Field label={t("currency_symbol", "Currency symbol")}>
              <Input
                value={form.currency_symbol || ""}
                onChange={(e) => set("currency_symbol", e.target.value.slice(0, 3))}
                className="h-11 dark:bg-(--page-body-bg) dark:border-(--card-border-color)"
              />
            </Field>
          </div>

          <Field label={t("business_address", "Business address")}>
            <Textarea
              value={form.business_address || ""}
              onChange={(e) => set("business_address", e.target.value)}
              className="min-h-20 dark:bg-(--page-body-bg) dark:border-(--card-border-color)"
            />
          </Field>
        </SectionCard>

        <SectionCard
          icon={<MessagesSquare size={20} />}
          title={t("auto_conversation_title", "Automatic Order Conversation")}
          description={t("auto_conversation_desc", "Let WhatsApp confirm the order and collect the delivery details on its own.")}
        >
          <ToggleRow
            label={t("auto_conversation_enabled", "Run the order conversation automatically")}
            hint={t(
              "auto_conversation_enabled_hint",
              "When a cart arrives the customer gets the itemised order with Confirm and Cancel buttons, then chooses how to receive it. The order status moves on its own up to Ready to Ship.",
            )}
            checked={!!form.auto_conversation_enabled}
            onChange={(value) => set("auto_conversation_enabled", value)}
          />

          {form.auto_conversation_enabled ? (
            <div className="space-y-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
              <p className="font-bold">{t("auto_conversation_on", "Customers now go through:")}</p>
              <p className="font-mono leading-relaxed">
                cart → confirm/cancel → self&nbsp;pickup · in&nbsp;store · delivery → address → ready to ship
              </p>
              <p>
                {t(
                  "auto_conversation_edit_hint",
                  "Wording for every step lives under Orders → Automated Messages → Order Conversation.",
                )}
              </p>
            </div>
          ) : (
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600 dark:border-(--card-border-color) dark:bg-(--page-body-bg) dark:text-slate-400">
              {t(
                "auto_conversation_off",
                "Off: a new order just gets the single acknowledgement set under Automated Messages, and staff move the status by hand on the order desk.",
              )}
            </div>
          )}

          <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
            <p className="font-bold">{t("auto_conversation_limit_title", "On the way and Shipped stay manual")}</p>
            <p className="mt-1">
              {t(
                "auto_conversation_limit",
                "Nothing WhatsApp sends can tell you a parcel physically moved, so those two are set from the order desk or by your courier integration.",
              )}
            </p>
          </div>
        </SectionCard>

        <SectionCard
          icon={<Truck size={20} />}
          title={t("fulfilment_shipping_title", "Fulfilment & Shipping")}
          description={t("fulfilment_shipping_desc", "How customers receive their order, and what shipping costs.")}
        >
          <div className="space-y-3">
            <ToggleRow
              label={t("enable_delivery", "Delivery")}
              hint={t("enable_delivery_hint", "Customer is asked for a delivery address.")}
              checked={!!form.enable_delivery}
              onChange={(value) => set("enable_delivery", value)}
            />
            <ToggleRow
              label={t("enable_self_pickup", "Self Pickup")}
              hint={t("enable_self_pickup_hint", "Customer collects the order themselves.")}
              checked={!!form.enable_self_pickup}
              onChange={(value) => set("enable_self_pickup", value)}
            />
            <ToggleRow
              label={t("enable_in_store", "In Store")}
              hint={t("enable_in_store_hint", "Order is fulfilled at your counter.")}
              checked={!!form.enable_in_store}
              onChange={(value) => set("enable_in_store", value)}
            />

            {noFulfilmentEnabled && (
              <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs font-semibold text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-400">
                <AlertTriangle size={15} className="mt-px shrink-0" />
                {t(
                  "fulfilment_required_warning",
                  "At least one must stay on — with all three off the customer is offered no way to receive the order.",
                )}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label={t("shipping_amount", "Shipping amount")}>
              <Input
                type="number"
                min={0}
                value={form.shipping_amount ?? 0}
                onChange={(e) => set("shipping_amount", Number(e.target.value))}
                className="h-11 dark:bg-(--page-body-bg) dark:border-(--card-border-color)"
              />
            </Field>
            <Field label={t("shipping_description", "Shipping description")}>
              <Input
                value={form.shipping_description || ""}
                onChange={(e) => set("shipping_description", e.target.value)}
                className="h-11 dark:bg-(--page-body-bg) dark:border-(--card-border-color)"
              />
            </Field>
          </div>

          <ToggleRow
            label={t("is_shipping_free", "Free shipping above an amount")}
            hint={t("is_shipping_free_hint", "Waives the shipping charge once the cart reaches the threshold.")}
            checked={!!form.is_shipping_free}
            onChange={(value) => set("is_shipping_free", value)}
          />

          {form.is_shipping_free && (
            <Field label={t("shipping_free_from_amount", "Free shipping from")}>
              <Input
                type="number"
                min={0}
                value={form.shipping_free_from_amount ?? 0}
                onChange={(e) => set("shipping_free_from_amount", Number(e.target.value))}
                className="h-11 dark:bg-(--page-body-bg) dark:border-(--card-border-color)"
              />
            </Field>
          )}
        </SectionCard>

        <SectionCard
          icon={<Percent size={20} />}
          title={t("auto_discount_title", "Automatic Discount")}
          description={t("auto_discount_desc", "Applied to an incoming cart before the customer confirms it.")}
        >
          <ToggleRow
            label={t("is_discount_auto_apply", "Apply automatically")}
            hint={t("is_discount_auto_apply_hint", "Discounts qualifying carts without anyone touching the order.")}
            checked={!!form.is_discount_auto_apply}
            onChange={(value) => set("is_discount_auto_apply", value)}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Field label={t("discount_type", "Type")}>
              <select
                value={form.discount_type || "percentage"}
                onChange={(e) => set("discount_type", e.target.value as CatalogueSettings["discount_type"])}
                className="h-11 w-full rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-700 dark:border-(--card-border-color) dark:bg-(--page-body-bg) dark:text-slate-200"
              >
                <option value="percentage">{t("discount_percentage", "Percentage")}</option>
                <option value="fixed">{t("discount_fixed", "Fixed amount")}</option>
              </select>
            </Field>
            <Field label={t("discount_value", "Value")}>
              <Input
                type="number"
                min={0}
                max={form.discount_type === "percentage" ? 100 : undefined}
                value={form.discount_value ?? 0}
                onChange={(e) => set("discount_value", Number(e.target.value))}
                className="h-11 dark:bg-(--page-body-bg) dark:border-(--card-border-color)"
              />
            </Field>
            <Field label={t("discount_from_amount", "Apply above")}>
              <Input
                type="number"
                min={0}
                value={form.discount_from_amount ?? 0}
                onChange={(e) => set("discount_from_amount", Number(e.target.value))}
                className="h-11 dark:bg-(--page-body-bg) dark:border-(--card-border-color)"
              />
            </Field>
          </div>
        </SectionCard>

        <SectionCard
          icon={<Store size={20} />}
          title={t("catalogue_messaging_title", "Catalogue Messaging")}
          description={t("catalogue_messaging_desc", "The featured product, the copy, and the out-of-window fallback.")}
        >
          <Field
            label={t("thumbnail_retailer_id", "Featured product")}
            hint={t(
              "thumbnail_retailer_id_hint",
              "Shown as the thumbnail on catalogue messages. WhatsApp rejects the message if this product no longer exists.",
            )}
          >
            <select
              value={form.thumbnail_retailer_id || ""}
              onChange={(e) => set("thumbnail_retailer_id", e.target.value)}
              className="h-11 w-full rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-700 dark:border-(--card-border-color) dark:bg-(--page-body-bg) dark:text-slate-200"
            >
              <option value="">{t("no_featured_product", "None — send without a thumbnail")}</option>
              {products.map((product: any) => (
                <option key={product._id} value={product.retailer_id}>
                  {product.name} ({product.retailer_id})
                </option>
              ))}
            </select>
          </Field>

          <Field
            label={t("default_template", "Out-of-window template")}
            hint={t(
              "default_template_hint",
              "Sent when the 24-hour customer service window has closed. Only approved utility templates can be used.",
            )}
          >
            <select
              value={form.default_template_id || ""}
              onChange={(e) => set("default_template_id", e.target.value || null)}
              className="h-11 w-full rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-700 dark:border-(--card-border-color) dark:bg-(--page-body-bg) dark:text-slate-200"
            >
              <option value="">{t("no_default_template", "None")}</option>
              {utilityTemplates.map((template) => (
                <option key={template._id} value={template._id}>
                  {template.template_name} ({template.language})
                </option>
              ))}
            </select>
            {utilityTemplates.length === 0 && (
              <p className="text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                {t(
                  "no_utility_templates_hint",
                  "No approved utility templates yet. Create one under Message Templates and wait for approval.",
                )}
              </p>
            )}
          </Field>

          <Field label={t("cart_review_body", "Cart review message")}>
            <Textarea
              value={form.cart_review_body || ""}
              onChange={(e) => set("cart_review_body", e.target.value)}
              placeholder={t("cart_review_body_placeholder", "Please review your order and confirm.")}
              className="min-h-20 dark:bg-(--page-body-bg) dark:border-(--card-border-color)"
            />
          </Field>

          <Field
            label={t("cart_review_footer", "Message footer")}
            hint={t("cart_review_footer_hint", "Leave empty to send no footer — WhatsApp rejects a blank one.")}
          >
            <Input
              value={form.cart_review_footer || ""}
              onChange={(e) => set("cart_review_footer", e.target.value)}
              className="h-11 dark:bg-(--page-body-bg) dark:border-(--card-border-color)"
            />
          </Field>

          <ToggleRow
            label={t("address_message_enabled", "Ask for a delivery address")}
            hint={t("address_message_enabled_hint", "Sends WhatsApp's native address form after a delivery order.")}
            checked={!!form.address_message_enabled}
            onChange={(value) => set("address_message_enabled", value)}
          />
        </SectionCard>
      </div>
    </div>
  );
};

export default StorefrontSettingsPage;
