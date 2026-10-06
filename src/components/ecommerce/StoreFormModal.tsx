/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { Button } from "@/src/elements/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/src/elements/ui/dialog";
import { Input } from "@/src/elements/ui/input";
import { Label } from "@/src/elements/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/src/elements/ui/select";
import {
  useCreateEcommerceStoreMutation,
  useUpdateEcommerceStoreMutation,
} from "@/src/redux/api/ecommerceStoreApi";
import {
  CHECKOUT_PLATFORM_LABELS,
  type CheckoutPlatform,
  type CreateStorePayload,
  type EcommercePlatform,
  type EcommerceStore,
} from "@/src/types/ecommerce";
import { Loader2, ShoppingBag, Store as StoreIcon, Terminal } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

interface StoreFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  store?: EcommerceStore | null;
  /** Platform preselected when adding, e.g. from the empty state's platform cards. */
  defaultPlatform?: EcommercePlatform;
}

const PLATFORM_TABS: { value: EcommercePlatform; label: string; icon: React.ReactNode; blurb: string }[] = [
  {
    value: "shopify",
    label: "Shopify",
    icon: <ShoppingBag size={16} />,
    blurb: "Wapzio registers the cart and order webhooks for you.",
  },
  {
    value: "woocommerce",
    label: "WooCommerce",
    icon: <StoreIcon size={16} />,
    blurb: "Save the store, then install the Wapzio Connect plugin from its card. REST API keys are optional.",
  },
  {
    value: "custom",
    label: "Custom store",
    icon: <Terminal size={16} />,
    blurb: "Any other platform. Your store posts carts to a URL we give you.",
  },
];

const SHOPIFY_SCOPES = ["read_orders", "write_orders", "read_customers", "read_products"];

const EMPTY = {
  name: "",
  shop_domain: "",
  admin_api_access_token: "",
  api_secret: "",
  base_url: "",
  consumer_key: "",
  consumer_secret: "",
  currency: "",
  default_country_code: "",
};

const StoreFormModal = ({ isOpen, onClose, store, defaultPlatform = "shopify" }: StoreFormModalProps) => {
  const isEdit = !!store;

  const [platform, setPlatform] = useState<EcommercePlatform>("shopify");
  const [checkoutPlatform, setCheckoutPlatform] = useState<CheckoutPlatform>("native");
  const [form, setForm] = useState({ ...EMPTY });

  const [createStore, { isLoading: isCreating }] = useCreateEcommerceStoreMutation();
  const [updateStore, { isLoading: isUpdating }] = useUpdateEcommerceStoreMutation();
  const isSaving = isCreating || isUpdating;

  useEffect(() => {
    if (!isOpen) return;

    if (store) {
      setPlatform(store.platform);
      setCheckoutPlatform(store.checkout_platform);
      setForm({
        ...EMPTY,
        name: store.name,
        currency: store.currency || "",
        default_country_code: store.default_country_code || "",
        shop_domain: store.shopify?.shop_domain || "",
        base_url: store.woocommerce?.base_url || "",
        consumer_key: store.woocommerce?.consumer_key || "",
      });
    } else {
      setPlatform(defaultPlatform);
      setCheckoutPlatform("native");
      setForm({ ...EMPTY });
    }
  }, [isOpen, store, defaultPlatform]);

  const set = (key: keyof typeof EMPTY, value: string) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async () => {
    if (!form.name.trim()) {
      toast.error("Give the store a name");
      return;
    }

    const payload: CreateStorePayload = {
      name: form.name.trim(),
      platform,
      checkout_platform: checkoutPlatform,
      // Ignored by the API for Shopify and WooCommerce, which report their own.
      ...(platform === "custom"
        ? {
            currency: form.currency.trim().toUpperCase(),
            default_country_code: form.default_country_code.trim(),
          }
        : {}),
    };

    if (platform === "shopify") {
      if (!isEdit && !form.shop_domain.trim()) {
        toast.error("Shop domain is required");
        return;
      }
      if (!isEdit && !form.admin_api_access_token.trim()) {
        toast.error("Admin API access token is required");
        return;
      }
      payload.shopify = {
        shop_domain: form.shop_domain.trim(),
        admin_api_access_token: form.admin_api_access_token.trim(),
        api_secret: form.api_secret.trim(),
      };
    }

    if (platform === "woocommerce") {
      if (!isEdit && !form.base_url.trim()) {
        toast.error("Store URL is required");
        return;
      }
      // Keys are optional since the plugin, but half a pair is always a mistake.
      if (!isEdit && !!form.consumer_key.trim() !== !!form.consumer_secret.trim()) {
        toast.error("Enter both the consumer key and the consumer secret, or leave both empty");
        return;
      }
      payload.woocommerce = {
        base_url: form.base_url.trim(),
        consumer_key: form.consumer_key.trim(),
        consumer_secret: form.consumer_secret.trim(),
      };
    }

    try {
      if (isEdit && store) {
        const { platform: _ignored, ...updates } = payload;
        await updateStore({ id: store._id, body: updates }).unwrap();
        toast.success("Store updated");
      } else {
        await createStore(payload).unwrap();
        toast.success(
          platform === "custom"
            ? "Store created. Copy the ingest URL from its card."
            : platform === "woocommerce"
              ? "Store added. Download the Wapzio Connect plugin from its card."
              : "Store connected",
        );
      }
      onClose();
    } catch (error: any) {
      // The API answers 422 with the platform's own words for a bad credential;
      // showing that verbatim is the difference between a fixable error and
      // "Failed to save".
      toast.error(error?.data?.message || error?.data?.error || "Could not save the store");
    }
  };

  const activeTab = PLATFORM_TABS.find((tab) => tab.value === platform);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-2xl! max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit store" : "Add store"}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Leave a credential blank to keep the one already stored."
              : "Connect the online store whose carts and orders should reach WhatsApp."}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5">
          {!isEdit && (
            <div className="grid grid-cols-3 gap-2">
              {PLATFORM_TABS.map((tab) => (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => setPlatform(tab.value)}
                  className={`flex flex-col items-center gap-1.5 rounded-lg border p-3 text-xs font-semibold transition-all ${
                    platform === tab.value
                      ? "border-primary bg-primary/5 text-primary"
                      : "border-slate-200 dark:border-(--card-border-color) text-slate-500 hover:border-slate-300"
                  }`}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              ))}
            </div>
          )}

          {activeTab && (
            <p className="text-xs text-slate-500 dark:text-gray-400">{activeTab.blurb}</p>
          )}

          <div className="space-y-2">
            <Label htmlFor="store-name">Store name</Label>
            <Input
              id="store-name"
              value={form.name}
              onChange={(event) => set("name", event.target.value)}
              placeholder="My Shop"
            />
          </div>

          {platform === "shopify" && (
            <>
              <div className="space-y-2">
                <Label htmlFor="shop-domain">Shop domain</Label>
                <Input
                  id="shop-domain"
                  value={form.shop_domain}
                  onChange={(event) => set("shop_domain", event.target.value)}
                  placeholder="my-shop.myshopify.com"
                  disabled={isEdit}
                />
                {isEdit && (
                  <p className="text-[11px] text-slate-400">
                    The domain cannot be changed. Add a second store instead.
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="shopify-token">Admin API access token</Label>
                <Input
                  id="shopify-token"
                  type="password"
                  autoComplete="new-password"
                  value={form.admin_api_access_token}
                  onChange={(event) => set("admin_api_access_token", event.target.value)}
                  placeholder={store?.shopify?.access_token_hint || "shpat_..."}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="shopify-secret">API secret key</Label>
                <Input
                  id="shopify-secret"
                  type="password"
                  autoComplete="new-password"
                  value={form.api_secret}
                  onChange={(event) => set("api_secret", event.target.value)}
                  placeholder={store?.shopify?.api_secret_hint || "Shown once when you install the app"}
                />
                <p className="text-[11px] text-slate-400">
                  Used to verify that incoming webhooks really came from Shopify. Without it carts are still
                  accepted, but unverified.
                </p>
              </div>

              <div className="rounded-lg border border-slate-200 dark:border-(--card-border-color) bg-slate-50/60 dark:bg-(--table-hover) p-3">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Scopes the custom app needs
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {SHOPIFY_SCOPES.map((scope) => (
                    <code
                      key={scope}
                      className="rounded bg-white dark:bg-(--card-color) px-1.5 py-0.5 text-[11px] text-slate-600 dark:text-gray-300 border border-slate-200 dark:border-(--card-border-color)"
                    >
                      {scope}
                    </code>
                  ))}
                </div>
              </div>
            </>
          )}

          {platform === "woocommerce" && (
            <>
              <div className="space-y-2">
                <Label htmlFor="woo-url">Store URL</Label>
                <Input
                  id="woo-url"
                  value={form.base_url}
                  onChange={(event) => set("base_url", event.target.value)}
                  placeholder="https://myshop.com"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="woo-key">Consumer key (optional)</Label>
                  <Input
                    id="woo-key"
                    value={form.consumer_key}
                    onChange={(event) => set("consumer_key", event.target.value)}
                    placeholder="ck_..."
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="woo-secret">Consumer secret (optional)</Label>
                  <Input
                    id="woo-secret"
                    type="password"
                    autoComplete="new-password"
                    value={form.consumer_secret}
                    onChange={(event) => set("consumer_secret", event.target.value)}
                    placeholder={store?.woocommerce?.consumer_secret_hint || "cs_..."}
                  />
                </div>
              </div>

              <p className="text-[11px] text-slate-400">
                Only used by the Test connection button — the plugin sends carts and orders without them. Generate
                them in WooCommerce → Settings → Advanced → REST API, with Read access.
              </p>
            </>
          )}

          {platform === "custom" && (
            <>
              <div className="space-y-2">
                <Label htmlFor="store-currency">Currency</Label>
                <Input
                  id="store-currency"
                  value={form.currency}
                  onChange={(event) => set("currency", event.target.value.toUpperCase())}
                  placeholder="INR"
                  maxLength={3}
                />
                <p className="text-[11px] text-slate-400">
                  Used when a cart arrives without one of its own. Shopify and WooCommerce report their
                  currency themselves; a custom store has to be told.
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="store-cc">Default country code</Label>
                <Input
                  id="store-cc"
                  value={form.default_country_code}
                  onChange={(event) => set("default_country_code", event.target.value.replace(/\D/g, ""))}
                  placeholder="91"
                  maxLength={4}
                />
                <p className="text-[11px] text-slate-400">
                  Added to numbers that arrive without one. An Indian checkout usually posts
                  <code className="mx-1">7709638776</code>, and WhatsApp cannot deliver to that. Numbers that
                  already look international are left alone.
                </p>
              </div>

              <div className="rounded-lg border border-slate-200 dark:border-(--card-border-color) bg-slate-50/60 dark:bg-(--table-hover) p-4">
                <p className="text-sm font-semibold text-primary">Nothing else to enter</p>
                <p className="mt-1 text-xs text-slate-500 dark:text-gray-400">
                  Saving issues an ingest URL and token for this store. Copy them from the store card and have
                  your storefront post its carts there.
                </p>
              </div>
            </>
          )}

          <div className="space-y-2">
            <Label>Checkout used by this store</Label>
            <Select value={checkoutPlatform} onValueChange={(value) => setCheckoutPlatform(value as CheckoutPlatform)}>
              <SelectTrigger className="h-11 py-5">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.keys(CHECKOUT_PLATFORM_LABELS) as CheckoutPlatform[]).map((value) => (
                  <SelectItem key={value} value={value}>
                    {CHECKOUT_PLATFORM_LABELS[value]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-[11px] text-slate-400">
              A third-party checkout owns the cart, so the store&apos;s own cart webhooks may never fire. Recording
              this now is what explains an empty Abandoned Carts list later.
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isSaving}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={isSaving}>
            {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isEdit ? "Save changes" : "Connect store"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default StoreFormModal;
