/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { Button } from "@/src/elements/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/src/elements/ui/dialog";
import { Input } from "@/src/elements/ui/input";
import { Label } from "@/src/elements/ui/label";
import { Textarea } from "@/src/elements/ui/textarea";
import { useCreateManualCatalogMutation, useCreateManualProductsMutation } from "@/src/redux/api/catalogueApi";
import { Loader2, PlusCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

interface ManualCatalogueModalProps {
  isOpen: boolean;
  onClose: () => void;
  wabaId: string;
  onSaved: () => void;
}

/** One product per line: content id, name, price. Commas or pipes both work, so a
 *  row copied straight out of Commerce Manager pastes in without reformatting. */
const parseProductLines = (raw: string) =>
  raw
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [retailer_id, name, price] = line.split(/\s*[|,]\s*/);
      return { retailer_id: (retailer_id || "").trim(), name: (name || "").trim(), price: (price || "0").trim() };
    });

const ManualCatalogueModal = ({ isOpen, onClose, wabaId, onSaved }: ManualCatalogueModalProps) => {
  const { t } = useTranslation();

  const [catalogueId, setCatalogueId] = useState("");
  const [name, setName] = useState("");
  const [productLines, setProductLines] = useState("");

  const [createCatalogue, { isLoading: isSavingCatalogue }] = useCreateManualCatalogMutation();
  const [createProducts, { isLoading: isSavingProducts }] = useCreateManualProductsMutation();

  useEffect(() => {
    if (!isOpen) return;
    setCatalogueId("");
    setName("");
    setProductLines("");
  }, [isOpen]);

  const handleSave = async () => {
    const trimmedId = catalogueId.trim();

    if (!/^\d{5,}$/.test(trimmedId)) {
      toast.error(t("manual_catalogue_id_invalid", "Enter the numeric catalogue ID from Commerce Manager"));
      return;
    }

    if (!name.trim()) {
      toast.error(t("manual_catalogue_name_required", "Give the catalogue a name"));
      return;
    }

    try {
      const created = await createCatalogue({ waba_id: wabaId, catalog_id: trimmedId, name: name.trim() }).unwrap();

      const products = parseProductLines(productLines).filter((p) => p.retailer_id && p.name);

      // Products are optional here, but a catalogue with none cannot be sent — the
      // send path filters a collection's retailer ids against these rows — so say so
      // rather than reporting a bare success the operator would have to debug later.
      if (products.length === 0) {
        toast.success(t("manual_catalogue_saved_no_products", "Catalogue saved. Add its products to be able to send it."));
      } else {
        const productRes = await createProducts({ catalog_db_id: (created as any)?.data?._id, products }).unwrap();
        toast.success(productRes.message || t("manual_catalogue_saved", "Catalogue and products saved"));
      }

      onSaved();
      onClose();
    } catch (error: any) {
      toast.error(error?.data?.error || error?.data?.message || t("manual_catalogue_failed", "Could not save the catalogue"));
    }
  };

  const isSaving = isSavingCatalogue || isSavingProducts;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg! max-w-[calc(100%-2rem)]! dark:bg-(--card-color)! border-none bg-white shadow-2xl">
        <DialogHeader>
          <DialogTitle className="sm:text-2xl text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <PlusCircle className="text-primary" size={22} />
            {t("manual_catalogue_title", "Add Catalogue Manually")}
          </DialogTitle>
          <DialogDescription className="text-slate-500 dark:text-slate-400">
            {t(
              "manual_catalogue_desc",
              "Use this when Meta will not list your catalogues. Copy the IDs from Commerce Manager — sending works from the IDs alone.",
            )}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 py-4">
          <div className="space-y-2">
            <Label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              {t("manual_catalogue_id_label", "Catalogue ID")}
            </Label>
            <Input
              value={catalogueId}
              onChange={(e) => setCatalogueId(e.target.value)}
              placeholder="1373601367599386"
              className="h-11 dark:bg-(--page-body-bg) dark:border-(--card-border-color)"
            />
            <p className="text-[11px] text-slate-400">
              {t("manual_catalogue_id_hint", "Commerce Manager address bar: /commerce/catalogs/<this number>/products")}
            </p>
          </div>

          <div className="space-y-2">
            <Label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              {t("manual_catalogue_name_label", "Catalogue name")}
            </Label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Catalogue_Products"
              className="h-11 dark:bg-(--page-body-bg) dark:border-(--card-border-color)"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              {t("manual_catalogue_products_label", "Products")}
            </Label>
            <Textarea
              value={productLines}
              onChange={(e) => setProductLines(e.target.value)}
              placeholder={"7u8iag8y2g | plot for sale | 4000000\nxrq71xpntl | two bhk flat for sale | 200000"}
              className="min-h-32 font-mono text-xs dark:bg-(--page-body-bg) dark:border-(--card-border-color)"
            />
            <p className="text-[11px] text-slate-400">
              {t("manual_catalogue_products_hint", "One product per line: content ID, name, price. The content ID is shown under each product in Commerce Manager.")}
            </p>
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
            onClick={handleSave}
            disabled={isSaving}
            className="flex items-center h-12 justify-center gap-2 px-8 rounded-lg bg-primary text-white font-bold disabled:opacity-50 transition-all"
          >
            {isSaving ? <Loader2 className="animate-spin" size={18} /> : <PlusCircle size={17} />}
            {t("save", "Save")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ManualCatalogueModal;
