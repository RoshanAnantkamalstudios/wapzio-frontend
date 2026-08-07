/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { Button } from "@/src/elements/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/src/elements/ui/dialog";
import { Input } from "@/src/elements/ui/input";
import { Label } from "@/src/elements/ui/label";
import { useCreateAttachmentMutation, useGetAttachmentsQuery } from "@/src/redux/api/mediaApi";
import useDebounce from "@/src/utils/hooks/useDebounce";
import { Check, Image as ImageIcon, Library, Link2, Loader2, Search, Upload } from "lucide-react";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

interface ImagePickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** Receives the final public URL. Meta fetches this itself, so it must be reachable. */
  onSelect: (url: string) => void;
  currentUrl?: string;
}

type Tab = "upload" | "library" | "url";

const TABS: { key: Tab; label: string; icon: React.ReactNode }[] = [
  { key: "upload", label: "Upload", icon: <Upload size={15} /> },
  { key: "library", label: "Media Library", icon: <Library size={15} /> },
  { key: "url", label: "Paste URL", icon: <Link2 size={15} /> },
];

const ACCEPTED = "image/jpeg,image/png,image/webp,image/gif";
const MAX_MB = 8;

const ImagePickerModal = ({ isOpen, onClose, onSelect, currentUrl }: ImagePickerModalProps) => {
  const { t } = useTranslation();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [tab, setTab] = useState<Tab>("upload");
  const [urlValue, setUrlValue] = useState("");
  const [librarySearch, setLibrarySearch] = useState("");
  const debouncedLibrarySearch = useDebounce(librarySearch, 400);
  const [pickedLibraryUrl, setPickedLibraryUrl] = useState("");

  const [createAttachment, { isLoading: isUploading }] = useCreateAttachmentMutation();

  const { data: libraryData, isFetching: isLoadingLibrary } = useGetAttachmentsQuery(
    { page: 1, limit: 40, search: debouncedLibrarySearch || undefined },
    { skip: !isOpen || tab !== "library" },
  );

  // The library holds documents and audio too; only images belong in a catalogue.
  const images = useMemo(() => {
    const items: any[] = libraryData?.data || [];
    return items.filter((item) => item?.fileType === "image" || String(item?.mimeType || "").startsWith("image/"));
  }, [libraryData]);

  useEffect(() => {
    if (!isOpen) return;
    setTab("upload");
    setUrlValue(currentUrl || "");
    setLibrarySearch("");
    setPickedLibraryUrl("");
  }, [isOpen, currentUrl]);

  const commit = (url: string) => {
    const trimmed = url.trim();
    if (!trimmed) return;
    onSelect(trimmed);
    onClose();
  };

  const handleFiles = async (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;

    if (!ACCEPTED.split(",").includes(file.type)) {
      toast.error(t("image_picker_bad_type", "Pick a JPG, PNG, WEBP or GIF image"));
      return;
    }

    if (file.size > MAX_MB * 1024 * 1024) {
      toast.error(t("image_picker_too_big", "That image is over {{max}} MB", { max: MAX_MB }));
      return;
    }

    const body = new FormData();
    body.append("attachments", file);

    try {
      // Uploading through the attachments endpoint puts the file on S3 and files
      // it into the Media Library in one step, so an image uploaded here is
      // reusable for the next product without uploading it again.
      const res: any = await createAttachment(body).unwrap();
      const uploaded = res?.data?.[0];
      const url = uploaded?.fileUrl;

      if (!url) {
        toast.error(t("image_picker_no_url", "Upload finished but no URL came back"));
        return;
      }

      toast.success(t("image_picker_uploaded", "Image uploaded to your Media Library"));
      commit(url);
    } catch (error: any) {
      toast.error(error?.data?.message || t("image_picker_upload_failed", "Upload failed"));
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl! max-w-[calc(100%-2rem)]! max-h-[90vh] overflow-y-auto border-none bg-white shadow-2xl dark:bg-(--card-color)!">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg font-bold text-slate-800 sm:text-2xl dark:text-slate-100">
            <ImageIcon className="text-primary" size={22} />
            {t("image_picker_title", "Choose an image")}
          </DialogTitle>
          <DialogDescription className="text-slate-500 dark:text-slate-400">
            {t(
              "image_picker_desc",
              "Upload a new image, reuse one from your Media Library, or paste a public URL. WhatsApp fetches the image itself, so the link has to be publicly reachable.",
            )}
          </DialogDescription>
        </DialogHeader>

        <div className="mt-2 flex gap-1 rounded-lg bg-slate-100 p-1 dark:bg-(--page-body-bg)">
          {TABS.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`flex flex-1 items-center justify-center gap-2 rounded-md px-3 py-2 text-sm font-bold transition-all ${
                tab === item.key
                  ? "bg-white text-primary shadow-sm dark:bg-(--card-color)"
                  : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
              }`}
            >
              {item.icon}
              <span className="hidden sm:inline">{t(`image_picker_tab_${item.key}`, item.label)}</span>
            </button>
          ))}
        </div>

        <div className="py-4">
          {tab === "upload" && (
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleFiles(e.dataTransfer.files);
              }}
              className="flex flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed border-slate-200 bg-slate-50/50 px-6 py-12 text-center dark:border-(--card-border-color) dark:bg-(--page-body-bg)"
            >
              {isUploading ? (
                <>
                  <Loader2 className="animate-spin text-primary" size={32} />
                  <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                    {t("image_picker_uploading", "Uploading...")}
                  </p>
                </>
              ) : (
                <>
                  <div className="rounded-full bg-primary/10 p-3 text-primary">
                    <Upload size={24} />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                      {t("image_picker_drop", "Drop an image here")}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {t("image_picker_formats", "JPG, PNG, WEBP or GIF · up to {{max}} MB", { max: MAX_MB })}
                    </p>
                  </div>
                  <Button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="mt-2 h-11 rounded-lg bg-primary px-6 font-bold text-white"
                  >
                    {t("image_picker_browse", "Browse files")}
                  </Button>
                  <p className="mt-1 text-[11px] text-slate-400">
                    {t("image_picker_also_saved", "Also saved to your Media Library for reuse.")}
                  </p>
                </>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept={ACCEPTED}
                className="hidden"
                onChange={(e) => handleFiles(e.target.files)}
              />
            </div>
          )}

          {tab === "library" && (
            <div className="space-y-3">
              <div className="relative">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <Input
                  value={librarySearch}
                  onChange={(e) => setLibrarySearch(e.target.value)}
                  placeholder={t("image_picker_search_library", "Search your Media Library...")}
                  className="h-11 pl-9 dark:border-(--card-border-color) dark:bg-(--page-body-bg)"
                />
              </div>

              {isLoadingLibrary ? (
                <div className="flex items-center justify-center gap-2 py-16 text-slate-400">
                  <Loader2 className="animate-spin" size={20} />
                  {t("loading", "Loading...")}
                </div>
              ) : images.length === 0 ? (
                <div className="py-16 text-center text-sm text-slate-400">
                  {t("image_picker_library_empty", "No images in your Media Library yet. Upload one from the Upload tab.")}
                </div>
              ) : (
                <div className="grid max-h-72 grid-cols-3 gap-3 overflow-y-auto sm:grid-cols-4">
                  {images.map((item) => {
                    const selected = pickedLibraryUrl === item.fileUrl;
                    return (
                      <button
                        type="button"
                        key={item._id}
                        onClick={() => setPickedLibraryUrl(item.fileUrl)}
                        onDoubleClick={() => commit(item.fileUrl)}
                        title={item.fileName}
                        className={`group relative aspect-square overflow-hidden rounded-lg border-2 transition-all ${
                          selected ? "border-primary ring-2 ring-primary/20" : "border-transparent hover:border-primary/40"
                        }`}
                      >
                        <Image
                          src={item.fileUrl}
                          alt={item.fileName}
                          width={160}
                          height={160}
                          className="h-full w-full object-cover"
                          unoptimized
                        />
                        {selected && (
                          <span className="absolute right-1.5 top-1.5 rounded-full bg-primary p-1 text-white">
                            <Check size={11} strokeWidth={3} />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

              <Button
                type="button"
                onClick={() => commit(pickedLibraryUrl)}
                disabled={!pickedLibraryUrl}
                className="h-11 w-full rounded-lg bg-primary font-bold text-white disabled:opacity-50"
              >
                {t("image_picker_use_selected", "Use selected image")}
              </Button>
            </div>
          )}

          {tab === "url" && (
            <div className="space-y-3">
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                  {t("image_picker_url_label", "Image URL")}
                </Label>
                <Input
                  value={urlValue}
                  onChange={(e) => setUrlValue(e.target.value)}
                  placeholder="https://..."
                  className="h-11 dark:border-(--card-border-color) dark:bg-(--page-body-bg)"
                />
              </div>

              {urlValue.trim() && (
                <div className="flex items-center gap-3 rounded-lg border border-slate-200 p-3 dark:border-(--card-border-color)">
                  <div className="h-16 w-16 shrink-0 overflow-hidden rounded-md bg-slate-100 dark:bg-(--dark-body)">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={urlValue} alt="Preview" className="h-full w-full object-cover" />
                  </div>
                  <p className="text-xs text-slate-500">
                    {t("image_picker_url_preview", "If this preview stays blank the link is not public, and WhatsApp will reject it.")}
                  </p>
                </div>
              )}

              <Button
                type="button"
                onClick={() => commit(urlValue)}
                disabled={!urlValue.trim()}
                className="h-11 w-full rounded-lg bg-primary font-bold text-white disabled:opacity-50"
              >
                {t("image_picker_use_url", "Use this URL")}
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ImagePickerModal;
