"use client";

import { Button } from "@/src/elements/ui/button";
import { Input } from "@/src/elements/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/src/elements/ui/select";
import { ContactImportModalProps } from "@/src/types/components";
import { CONSENT_SOURCE_OPTIONS } from "@/src/data/contact";
import { AlertTriangle, CheckCircle2, Download, FileSpreadsheet, Loader2, Upload, X } from "lucide-react";
import { useCallback, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { getUrlWithBasePath } from "@/src/utils";

const ContactImportModal = ({ isOpen, onClose, onImport, isLoading }: ContactImportModalProps) => {
  const { t } = useTranslation();
  const [dragOver, setDragOver] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  // No default (04 §4). Unset on every open — an unset value means the platform
  // is not answering this question on the client's behalf.
  const [consentSourceType, setConsentSourceType] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const selectedSource = CONSENT_SOURCE_OPTIONS.find((o) => o.value === consentSourceType);

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file && (file.name.endsWith(".xlsx") || file.name.endsWith(".csv") || file.name.endsWith(".xls"))) {
      setSelectedFile(file);
    } else {
      toast.error(t("valid_import_file_error"));
    }
  }, [t]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setSelectedFile(file);
  };

  const handleSubmit = async () => {
    if (!selectedFile) return;
    if (!consentSourceType) {
      toast.error("Please select where these contacts' consent came from before importing.");
      return;
    }
    await onImport(selectedFile, consentSourceType);
    setSelectedFile(null);
    setConsentSourceType("");
  };

  const handleClose = () => {
    if (isLoading) return;
    setSelectedFile(null);
    setConsentSourceType("");
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-150 flex items-center justify-center">
      <div className="absolute inset-0 bg-[var(--black-opacity-80)]" onClick={handleClose} />

      <div className="relative z-151 w-full max-w-lg mx-4 bg-white dark:bg-(--dark-body) rounded-2xl shadow-2xl border border-slate-100 dark:border-(--card-border-color) overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between sm:p-6 p-4 border-b border-slate-100 dark:border-(--card-border-color)">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-primary/10 rounded-xl">
              <Upload size={20} className="text-primary" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">{t("import_contacts")}</h2>
              <p className="text-xs text-slate-400 font-medium">{t("import_contacts_desc")}</p>
            </div>
          </div>
          <Button onClick={handleClose} disabled={isLoading} className="p-2 rounded-lg bg-slate-50 dark:bg-(--dark-body) hover:bg-slate-100 dark:hover:bg-(--table-hover) text-slate-400 hover:text-slate-600 transition-colors">
            <X size={18} />
          </Button>
        </div>

        <div className="sm:p-6 p-4 space-y-5">
          <div className="bg-primary/5 border border-primary/20  rounded-lg p-4 space-y-3">
            <div className="flex items-start gap-3">
              <FileSpreadsheet size={18} className="text-primary shrink-0 mt-0.5" />
              <div className="space-y-1 text-sm">
                <p className="font-bold text-primary dark:text-primary">{t("before_import_note")}</p>
                <ul className="text-primary dark:text-primary space-y-0.5 text-xs font-medium">
                  <li>
                    • {t("file_format_note")}
                  </li>
                  <li>
                    • {t("required_columns_note")}
                  </li>
                  <li>• {t("optional_columns_note")}</li>
                  <li>
                    • <span>{t("background_processing_note")}</span>
                  </li>
                </ul>
              </div>
            </div>
            <a href={getUrlWithBasePath("/assets/files/Demo_contacts.xlsx")} download="contacts_template.xlsx" target="_blank" rel="noreferrer" className="flex items-center gap-2 w-full justify-center py-2 px-4 rounded-lg bg-primary/10 dark:bg-(--dark-body) border border-primary/30  text-primary  hover:bg-primary/5  transition-colors text-xs font-bold">
              <Download size={14} />
              {t("download_sample_template")}
            </a>
          </div>

          {/*
            04 §4 / 07 TASK 2.2: mandatory, no default. Every contact in this file
            is stamped with whatever is picked here — it applies to the whole
            import, not row by row, matching a single upload representing one
            declared source. Rejected server-side if this is missing; the required
            attribute here is a convenience, not the actual enforcement.
          */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-600 dark:text-slate-300">
              Where did these contacts' consent to be messaged come from?
              <span className="text-red-500"> *</span>
            </label>
            <Select value={consentSourceType} onValueChange={setConsentSourceType}>
              <SelectTrigger className="bg-(--input-color) dark:bg-(--page-body-bg) border-(--input-border-color) dark:hover:bg-(--page-body-bg) dark:border-none h-11">
                <SelectValue placeholder="Select a source — required" />
              </SelectTrigger>
              <SelectContent className="bg-white dark:bg-(--page-body-bg) border-(--input-border-color) dark:border-(--card-border-color)">
                {CONSENT_SOURCE_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value} className="py-2.5 dark:hover:bg-(--table-hover)">
                    {opt.label}
                    {opt.quarantine ? " (will be quarantined)" : ""}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {selectedSource?.quarantine && (
              <div className="flex items-start gap-2 text-xs font-semibold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40 rounded-lg px-3 py-2">
                <AlertTriangle size={14} className="shrink-0 mt-0.5" />
                <span>
                  This source cannot support a lawful consent claim. The import will
                  still complete, but these contacts will be quarantined and will
                  not receive messages until their consent is re-declared from a
                  valid source.
                </span>
              </div>
            )}
          </div>

          <div
            onDrop={handleDrop}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onClick={() => !isLoading && fileInputRef.current?.click()}
            className={`relative flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed p-8 cursor-pointer transition-all duration-200
              ${dragOver ? "border-primary bg-primary/5 scale-[1.01]" : "border-slate-200 dark:border-(--card-border-color) hover:border-primary/50 hover:bg-slate-50 dark:hover:bg-(--table-hover)"}
              ${selectedFile ? "border-emerald-400 bg-emerald-50 dark:bg-emerald-950/20" : ""}
            `}
          >
            {selectedFile ? (
              <>
                <CheckCircle2 size={36} className="text-emerald-500" />
                <div className="text-center">
                  <p className="text-sm font-bold text-emerald-700 dark:text-emerald-400">{selectedFile.name}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{(selectedFile.size / 1024).toFixed(1)} {t("click_to_change")}</p>
                </div>
              </>
            ) : (
              <>
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors ${dragOver ? "bg-primary/20" : "bg-slate-100 dark:bg-(--table-hover)"}`}>
                  <Upload size={22} className={dragOver ? "text-primary" : "text-slate-400"} />
                </div>
                <div className="text-center">
                  <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{dragOver ? t("drop_file_here") : t("drag_drop_click_upload")}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{t("supports_formats")}</p>
                </div>
              </>
            )}
            <Input ref={fileInputRef} type="file" accept=".xlsx,.xls,.csv" className="hidden" onChange={handleFileChange} />
          </div>
        </div>

        <div className="flex items-center gap-3 px-6 pb-6 flex-wrap">
          <Button variant="outline" onClick={handleClose} disabled={isLoading} className="flex-1 h-11 rounded-lg font-bold dark:border-none dark:bg-(--page-body-bg)">
            {t("cancel")}
          </Button>
          <Button onClick={handleSubmit} disabled={!selectedFile || !consentSourceType || isLoading} className="flex-1 h-11 rounded-lg font-bold bg-primary text-white gap-2">
            {isLoading ? (
              <>
                <Loader2 size={16} className="animate-spin" /> {t("importing")}
              </>
            ) : (
              <>
                <Upload size={16} /> {t("import_contacts")}
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ContactImportModal;
