/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { Button } from "@/src/elements/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/src/elements/ui/dialog";
import { Input } from "@/src/elements/ui/input";
import { Label } from "@/src/elements/ui/label";
import { Switch } from "@/src/elements/ui/switch";
import { Textarea } from "@/src/elements/ui/textarea";
import { useGetLinkedCatalogsQuery, useGetUserProductsQuery } from "@/src/redux/api/catalogueApi";
import { useCreateCatalogueCollectionMutation, useUpdateCatalogueCollectionMutation } from "@/src/redux/api/catalogueSettingsApi";
import { useAppSelector } from "@/src/redux/hooks";
import type { CatalogueCollection } from "@/src/types/catalogue";
import type { Product } from "@/src/types/components/catalogue";
import useDebounce from "@/src/utils/hooks/useDebounce";
import { Check, Layers, Loader2, Package, Search } from "lucide-react";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

interface CollectionFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  collection?: CatalogueCollection | null;
}

const PRODUCT_PICKER_LIMIT = 50;

const CollectionFormModal = ({ isOpen, onClose, collection }: CollectionFormModalProps) => {
  const { t } = useTranslation();
  const isEdit = !!collection;

  const { selectedWorkspace } = useAppSelector((state) => state.workspace);
  const wabaId = selectedWorkspace?.waba_id || "";

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [catalogId, setCatalogId] = useState<string>("");
  const [retailerIds, setRetailerIds] = useState<string[]>([]);
  const [isActive, setIsActive] = useState(true);
  const [productSearch, setProductSearch] = useState("");
  const debouncedProductSearch = useDebounce(productSearch, 400);

  const [createCollection, { isLoading: isCreating }] = useCreateCatalogueCollectionMutation();
  const [updateCollection, { isLoading: isUpdating }] = useUpdateCatalogueCollectionMutation();
  const isSaving = isCreating || isUpdating;

  const { data: linkedCatalogsResult } = useGetLinkedCatalogsQuery({ waba_id: wabaId }, { skip: !wabaId || !isOpen });
  const linkedCatalogs = useMemo(() => linkedCatalogsResult?.data?.catalogs || [], [linkedCatalogsResult]);

  const { data: productsResult, isFetching: isLoadingProducts } = useGetUserProductsQuery(
    { search: debouncedProductSearch || undefined, limit: PRODUCT_PICKER_LIMIT },
    { skip: !isOpen },
  );
  const products: Product[] = useMemo(() => productsResult?.data?.products || [], [productsResult]);

  useEffect(() => {
    if (!isOpen) return;

    if (collection) {
      const linkedCatalogueId =
        typeof collection.catalog_id === "string" ? collection.catalog_id : collection.catalog_id?._id || "";

      setName(collection.name || "");
      setDescription(collection.description || "");
      setCatalogId(linkedCatalogueId);
      setRetailerIds(collection.retailer_ids || []);
      setIsActive(collection.is_active !== false);
    } else {
      setName("");
      setDescription("");
      setCatalogId(linkedCatalogs.length === 1 ? linkedCatalogs[0]._id : "");
      setRetailerIds([]);
      setIsActive(true);
    }
    setProductSearch("");
  }, [isOpen, collection, linkedCatalogs]);

  const toggleProduct = (retailerId: string) => {
    setRetailerIds((prev) => (prev.includes(retailerId) ? prev.filter((id) => id !== retailerId) : [...prev, retailerId]));
  };

  const handleSubmit = async () => {
    if (!name.trim()) {
      toast.error(t("collection_name_required", "Give the collection a name"));
      return;
    }

    if (retailerIds.length === 0) {
      toast.error(t("collection_products_required", "Pick at least one product — an empty collection cannot be sent"));
      return;
    }

    const payload = {
      name: name.trim(),
      description: description.trim(),
      catalog_id: catalogId || null,
      retailer_ids: retailerIds,
      is_active: isActive,
    };

    try {
      if (isEdit && collection) {
        await updateCollection({ id: collection._id, data: payload }).unwrap();
        toast.success(t("collection_updated_success", "Collection updated"));
      } else {
        await createCollection(payload).unwrap();
        toast.success(t("collection_created_success", "Collection created"));
      }
      onClose();
    } catch (error: any) {
      toast.error(error?.data?.error || error?.data?.message || t("collection_save_failed", "Failed to save collection"));
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl! max-w-[calc(100%-2rem)]! max-h-[90vh] overflow-y-auto dark:bg-(--card-color)! border-none bg-white shadow-2xl">
        <DialogHeader>
          <DialogTitle className="sm:text-2xl text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <Layers className="text-primary" size={24} />
            {isEdit ? t("edit_collection_title", "Edit Collection") : t("create_collection_title", "New Collection")}
          </DialogTitle>
          <DialogDescription className="text-slate-500 dark:text-slate-400">
            {t(
              "collection_form_desc",
              "A collection groups catalogue products so WhatsApp can show them as one browsable section.",
            )}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 py-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                {t("collection_name_label", "Collection name")}
              </Label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t("collection_name_placeholder", "e.g. Summer Menu")}
                className="h-11 dark:bg-(--page-body-bg) dark:border-(--card-border-color)"
                maxLength={24}
              />
              {/* Meta truncates a product_list section title at 24 characters,
                  so the limit is enforced here rather than silently at send. */}
              <p className="text-[11px] text-slate-400">
                {t("collection_name_hint", "Shown as the section title in WhatsApp. Max 24 characters.")}
              </p>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                {t("collection_catalogue_label", "Catalogue")}
              </Label>
              <select
                value={catalogId}
                onChange={(e) => setCatalogId(e.target.value)}
                className="w-full h-11 rounded-md border border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--page-body-bg) px-3 text-sm text-slate-700 dark:text-slate-200"
              >
                <option value="">{t("collection_catalogue_auto", "Use the linked catalogue")}</option>
                {linkedCatalogs.map((catalogue) => (
                  <option key={catalogue._id} value={catalogue._id}>
                    {catalogue.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              {t("collection_description_label", "Description")}
            </Label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t("collection_description_placeholder", "Internal note — not shown to customers")}
              className="min-h-20 dark:bg-(--page-body-bg) dark:border-(--card-border-color)"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                {t("collection_products_label", "Products")}
              </Label>
              <span className="text-xs font-bold text-primary">
                {t("collection_selected_count", "{{count}} selected", { count: retailerIds.length })}
              </span>
            </div>

            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <Input
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                placeholder={t("search_products_placeholder", "Search products...")}
                className="h-11 pl-9 dark:bg-(--page-body-bg) dark:border-(--card-border-color)"
              />
            </div>

            <div className="max-h-64 overflow-y-auto rounded-lg border border-slate-200 dark:border-(--card-border-color) divide-y divide-slate-100 dark:divide-(--card-border-color)">
              {isLoadingProducts ? (
                <div className="flex items-center justify-center gap-2 py-10 text-slate-400">
                  <Loader2 className="animate-spin" size={18} />
                  {t("loading", "Loading...")}
                </div>
              ) : products.length === 0 ? (
                <div className="py-10 text-center text-sm text-slate-400 px-4">
                  {t(
                    "collection_no_products",
                    "No synced products. Open Catalogue > Products and sync your catalogue first.",
                  )}
                </div>
              ) : (
                products.map((product) => {
                  const selected = retailerIds.includes(product.retailer_id);
                  return (
                    <button
                      type="button"
                      key={product._id}
                      onClick={() => toggleProduct(product.retailer_id)}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 text-left transition-colors ${selected ? "bg-primary/5" : "hover:bg-slate-50 dark:hover:bg-(--table-hover)"}`}
                    >
                      <div className={`h-5 w-5 shrink-0 rounded-md border flex items-center justify-center ${selected ? "bg-primary border-primary text-white" : "border-slate-300 dark:border-(--card-border-color)"}`}>
                        {selected && <Check size={13} strokeWidth={3} />}
                      </div>
                      <div className="h-9 w-9 shrink-0 rounded-md overflow-hidden bg-slate-100 dark:bg-(--dark-body) flex items-center justify-center">
                        {product.image_urls?.[0] ? (
                          <Image src={product.image_urls[0]} alt={product.name} width={36} height={36} className="h-full w-full object-cover" unoptimized />
                        ) : (
                          <Package size={16} className="text-slate-300" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-slate-700 dark:text-slate-200">{product.name}</p>
                        <p className="truncate text-[11px] font-mono text-slate-400">{product.retailer_id}</p>
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            {products.length >= PRODUCT_PICKER_LIMIT && (
              <p className="text-[11px] text-amber-600 dark:text-amber-400">
                {t("collection_product_limit_hint", "Showing the first {{count}} products — search to narrow the list.", {
                  count: PRODUCT_PICKER_LIMIT,
                })}
              </p>
            )}
          </div>

          <div className="flex items-center justify-between rounded-lg border border-slate-200 dark:border-(--card-border-color) px-4 py-3">
            <div>
              <Label className="text-sm font-semibold text-slate-700 dark:text-slate-300">{t("active", "Active")}</Label>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t("collection_active_hint", "Inactive collections stay saved but are not offered to customers.")}
              </p>
            </div>
            <Switch checked={isActive} onCheckedChange={setIsActive} />
          </div>
        </div>

        <DialogFooter className="gap-3 sm:gap-2">
          <Button
            onClick={onClose}
            className="px-6 h-12 rounded-lg font-bold text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-(--page-body-bg) dark:hover:bg-(--table-hover)! hover:text-white transition-all"
          >
            {t("cancel", "Cancel")}
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={isSaving}
            className="flex items-center h-12 justify-center gap-2 px-8 rounded-lg bg-primary text-white font-bold disabled:opacity-50 transition-all"
          >
            {isSaving ? <Loader2 className="animate-spin" size={18} /> : <Check size={18} />}
            {isEdit ? t("save_changes", "Save Changes") : t("create_collection", "Create Collection")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default CollectionFormModal;
