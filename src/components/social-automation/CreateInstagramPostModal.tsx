/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { Button } from "@/src/elements/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/src/elements/ui/dialog";
import { Label } from "@/src/elements/ui/label";
import { Textarea } from "@/src/elements/ui/textarea";
import { useCreateAttachmentMutation } from "@/src/redux/api/mediaApi";
import {
  useLazyGetInstagramPublishEligibilityQuery,
  usePublishInstagramImageMutation,
} from "@/src/redux/api/instagramPublishApi";
import { AlertCircle, ImagePlus, Loader2, Send, X } from "lucide-react";
import Image from "next/image";
import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

// Instagram rejects anything else on a single image feed post, so the file is
// screened here rather than after an upload and a container round trip.
const ACCEPTED_TYPES = ["image/jpeg", "image/jpg"];
const MAX_BYTES = 8 * 1024 * 1024;
const MAX_CAPTION = 2200;

interface CreateInstagramPostModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  workspaceId?: string;
  onPublished?: () => void;
}

const CreateInstagramPostModal: React.FC<CreateInstagramPostModalProps> = ({
  open,
  onOpenChange,
  workspaceId,
  onPublished,
}) => {
  const { t } = useTranslation();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // File and preview URL are one unit: the URL is created when the file is picked
  // rather than in an effect, so there is no render where one exists without the
  // other and no synchronous setState during an effect.
  const [image, setImage] = useState<{ file: File; url: string } | null>(null);
  const [caption, setCaption] = useState("");
  const [eligibility, setEligibility] = useState<any>(null);
  const [isPublishing, setIsPublishing] = useState(false);

  const [fetchEligibility, { isFetching: isCheckingEligibility }] = useLazyGetInstagramPublishEligibilityQuery();
  const [uploadAttachment] = useCreateAttachmentMutation();
  const [publishImage] = usePublishInstagramImageMutation();

  // Object URLs leak until revoked; this releases the previous one whenever the
  // selection changes and the last one when the modal unmounts.
  useEffect(() => {
    if (!image) return;
    return () => URL.revokeObjectURL(image.url);
  }, [image]);

  // The parent mounts this component only while it is open, so state starts clean
  // on every open and no reset is needed here.
  useEffect(() => {
    if (!workspaceId) return;

    fetchEligibility({ workspace_id: workspaceId })
      .unwrap()
      .then((res) => setEligibility(res))
      .catch((err: any) => {
        // Middlewares reject with `message` while controllers reject with `error`;
        // reading only one of them turns a precise reason ("Role permission
        // missing") into a misleading "reconnect your account".
        const reason = err?.data?.error || err?.data?.message;
        const status = err?.status ? ` (HTTP ${err.status})` : "";

        setEligibility({
          can_publish: false,
          error: reason
            ? `${reason}${status}`
            : `${t("Could not reach the publishing service.")}${status}`,
        });
      });
  }, [workspaceId, fetchEligibility, t]);

  const handleFilePick = (picked: File | undefined) => {
    if (!picked) return;

    if (!ACCEPTED_TYPES.includes(picked.type)) {
      toast.error(t("Instagram only accepts JPEG images for feed posts."));
      return;
    }
    if (picked.size > MAX_BYTES) {
      toast.error(t("Image must be smaller than 8MB."));
      return;
    }

    setImage({ file: picked, url: URL.createObjectURL(picked) });
  };

  const handlePublish = async () => {
    if (!image || !workspaceId) return;

    setIsPublishing(true);
    try {
      // Instagram never receives bytes from us — it fetches image_url from its own
      // servers. So the file has to land in our media storage and become a public
      // URL before the container can be created.
      // The field name must be "attachments": the route is registered as
      // uploadFiles('attachments', 'attachments'), so multer rejects any other
      // field as LIMIT_UNEXPECTED_FILE, which surfaces as "Too many files".
      const formData = new FormData();
      formData.append("attachments", image.file);

      const uploaded: any = await uploadAttachment(formData).unwrap();
      const imageUrl = uploaded?.data?.[0]?.fileUrl;

      if (!imageUrl) {
        toast.error(t("Upload succeeded but no public URL was returned."));
        return;
      }

      const res: any = await publishImage({
        workspace_id: workspaceId,
        image_url: imageUrl,
        caption: caption.trim() || undefined,
      }).unwrap();

      if (res?.success) {
        toast.success(t("Posted to Instagram."));
        onOpenChange(false);
        onPublished?.();
      } else {
        toast.error(res?.error || t("Failed to publish."));
      }
    } catch (err: any) {
      // The backend already resolves Meta's error into something readable; showing
      // err.message here would replace it with "Request failed".
      const data = err?.data;
      const detail = data?.meta_error?.code ? ` (Meta code ${data.meta_error.code})` : "";
      const reason = data?.error || data?.message || t("Failed to publish to Instagram.");
      toast.error(`${reason}${detail}`);
    } finally {
      setIsPublishing(false);
    }
  };

  const blocked = eligibility && eligibility.can_publish === false;
  const quota = eligibility?.quota;
  const canSubmit = !!image && !!workspaceId && !blocked && !isPublishing;

  return (
    <Dialog open={open} onOpenChange={(next) => !isPublishing && onOpenChange(next)}>
      <DialogContent className="sm:max-w-lg bg-white dark:bg-(--card-color) border-slate-200 dark:border-(--card-border-color)">
        <DialogHeader>
          <DialogTitle className="text-slate-800 dark:text-gray-100">{t("Create Instagram Post")}</DialogTitle>
          <DialogDescription className="text-slate-500 dark:text-gray-400">
            {t("Publish a single image to the connected Instagram Business account.")}
          </DialogDescription>
        </DialogHeader>

        {isCheckingEligibility && (
          <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-gray-400 py-2">
            <Loader2 className="w-4 h-4 animate-spin" />
            {t("Checking account…")}
          </div>
        )}

        {blocked && (
          <div className="flex gap-2 rounded-lg border border-amber-200 bg-amber-50 dark:bg-amber-950/30 dark:border-amber-900 p-3">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <p className="text-sm text-amber-800 dark:text-amber-200">{eligibility.error}</p>
          </div>
        )}

        {!blocked && quota?.remaining !== null && quota?.remaining !== undefined && (
          <p className="text-xs text-slate-500 dark:text-gray-400">
            {t("Remaining posts today")}: <span className="font-semibold">{quota.remaining}</span>
            {quota.total ? ` / ${quota.total}` : ""}
          </p>
        )}

        <div className="space-y-4">
          <div className="space-y-2">
            <Label className="text-slate-700 dark:text-gray-300">{t("Image")}</Label>

            {image ? (
              <div className="relative rounded-lg overflow-hidden border border-slate-200 dark:border-(--card-border-color)">
                <Image
                  src={image.url}
                  alt={t("Selected image preview")}
                  width={512}
                  height={512}
                  unoptimized
                  className="w-full max-h-64 object-contain bg-slate-50 dark:bg-(--page-body-bg)"
                />
                <button
                  type="button"
                  onClick={() => setImage(null)}
                  disabled={isPublishing}
                  aria-label={t("Remove image")}
                  className="absolute top-2 right-2 rounded-full bg-black/60 p-1.5 text-white hover:bg-black/80 transition-colors disabled:opacity-50"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={blocked || isPublishing}
                className="w-full flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-slate-200 dark:border-(--card-border-color) py-8 text-slate-500 dark:text-gray-400 hover:border-primary hover:text-primary transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                <ImagePlus className="w-6 h-6" />
                <span className="text-sm font-medium">{t("Choose a JPEG image")}</span>
                <span className="text-xs">{t("Max 8MB")}</span>
              </button>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg"
              hidden
              onChange={(e) => {
                handleFilePick(e.target.files?.[0]);
                // Lets the same file be re-picked after being removed.
                e.target.value = "";
              }}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="ig-caption" className="text-slate-700 dark:text-gray-300">
              {t("Caption")}
            </Label>
            <Textarea
              id="ig-caption"
              value={caption}
              onChange={(e) => setCaption(e.target.value.slice(0, MAX_CAPTION))}
              placeholder={t("Write a caption…")}
              rows={4}
              disabled={blocked || isPublishing}
              className="resize-none bg-(--input-color) dark:bg-(--page-body-bg) border-slate-200 dark:border-(--card-border-color)"
            />
            <p className="text-xs text-slate-400 text-right">
              {caption.length}/{MAX_CAPTION}
            </p>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isPublishing}
            className="h-11 rounded-lg cursor-pointer"
          >
            {t("Cancel")}
          </Button>
          <Button
            onClick={handlePublish}
            disabled={!canSubmit}
            className="h-11 rounded-lg bg-primary text-white font-medium cursor-pointer gap-2"
          >
            {isPublishing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            {isPublishing ? t("Publishing…") : t("Publish")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default CreateInstagramPostModal;
