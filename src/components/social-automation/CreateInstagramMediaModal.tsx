/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { Button } from "@/src/elements/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/src/elements/ui/dialog";
import { Label } from "@/src/elements/ui/label";
import { Textarea } from "@/src/elements/ui/textarea";
import { useCreateAttachmentMutation } from "@/src/redux/api/mediaApi";
import {
  useLazyGetInstagramPublishEligibilityQuery,
  usePublishInstagramImageMutation,
  useStartInstagramReelMutation,
  useLazyGetInstagramContainerStatusQuery,
  usePublishInstagramContainerMutation,
} from "@/src/redux/api/instagramPublishApi";
import {
  AlertCircle,
  Bookmark,
  Heart,
  ImagePlus,
  Instagram,
  Loader2,
  MessageCircle,
  Send,
  Video,
  X,
} from "lucide-react";
import Image from "next/image";
import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

export type InstagramPublishMode = "post" | "reel";

// Instagram rejects anything else, so the file is screened before an upload and
// a container round trip rather than after.
const IMAGE_TYPES = ["image/jpeg", "image/jpg"];
const VIDEO_TYPES = ["video/mp4", "video/quicktime"];
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const MAX_CAPTION = 2200;

// Instagram re-encodes a reel before it can be published. Five seconds between
// reads is frequent enough to feel responsive without hammering the Graph API,
// and the ceiling matches the container's own processing window.
const REEL_POLL_INTERVAL_MS = 5000;
const REEL_POLL_TIMEOUT_MS = 5 * 60_000;

interface CreateInstagramMediaModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: InstagramPublishMode;
  workspaceId?: string;
  onPublished?: () => void;
}

type Media = { file: File; url: string; isVideo: boolean };

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const CreateInstagramMediaModal: React.FC<CreateInstagramMediaModalProps> = ({
  open,
  onOpenChange,
  mode,
  workspaceId,
  onPublished,
}) => {
  const { t } = useTranslation();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isReel = mode === "reel";

  const [media, setMedia] = useState<Media | null>(null);
  const [caption, setCaption] = useState("");
  const [eligibility, setEligibility] = useState<any>(null);
  const [isPublishing, setIsPublishing] = useState(false);
  const [stage, setStage] = useState<string>("");

  const [fetchEligibility, { isFetching: isCheckingEligibility }] = useLazyGetInstagramPublishEligibilityQuery();
  const [uploadAttachment] = useCreateAttachmentMutation();
  const [publishImage] = usePublishInstagramImageMutation();
  const [startReel] = useStartInstagramReelMutation();
  const [fetchContainerStatus] = useLazyGetInstagramContainerStatusQuery();
  const [publishContainer] = usePublishInstagramContainerMutation();

  // Object URLs leak until revoked; this releases the previous one whenever the
  // selection changes and the last one when the modal unmounts.
  useEffect(() => {
    if (!media) return;
    return () => URL.revokeObjectURL(media.url);
  }, [media]);

  // The parent mounts this only while open, so state starts clean on every open.
  useEffect(() => {
    if (!workspaceId) return;

    fetchEligibility({ workspace_id: workspaceId })
      .unwrap()
      .then((res) => setEligibility(res))
      .catch((err: any) => {
        // Middlewares reject with `message` while controllers reject with `error`.
        const reason = err?.data?.error || err?.data?.message;
        const status = err?.status ? ` (HTTP ${err.status})` : "";
        setEligibility({
          can_publish: false,
          error: reason ? `${reason}${status}` : `${t("Could not reach the publishing service.")}${status}`,
        });
      });
  }, [workspaceId, fetchEligibility, t]);

  const handleFilePick = (picked: File | undefined) => {
    if (!picked) return;

    const accepted = isReel ? VIDEO_TYPES : IMAGE_TYPES;
    if (!accepted.includes(picked.type)) {
      toast.error(
        isReel
          ? t("Reels accept MP4 or MOV video only.")
          : t("Instagram only accepts JPEG images for feed posts.")
      );
      return;
    }

    if (!isReel && picked.size > MAX_IMAGE_BYTES) {
      toast.error(t("Image must be smaller than 8MB."));
      return;
    }

    setMedia({ file: picked, url: URL.createObjectURL(picked), isVideo: isReel });
  };

  /** Uploads to our own storage and returns the public URL Instagram will fetch. */
  const uploadMedia = async (file: File): Promise<string> => {
    // The field name must be "attachments": the route is registered as
    // uploadFiles('attachments', 'attachments'), and multer rejects any other.
    const formData = new FormData();
    formData.append("attachments", file);

    const uploaded: any = await uploadAttachment(formData).unwrap();
    const url = uploaded?.data?.[0]?.fileUrl;

    if (!url) throw new Error(t("Upload succeeded but no public URL was returned."));
    return url;
  };

  /** Polls until Instagram finishes encoding, or explains why it never will. */
  const waitForContainer = async (containerId: string): Promise<void> => {
    const startedAt = Date.now();

    while (Date.now() - startedAt < REEL_POLL_TIMEOUT_MS) {
      await sleep(REEL_POLL_INTERVAL_MS);

      const res: any = await fetchContainerStatus({
        workspace_id: workspaceId,
        container_id: containerId,
      }).unwrap();

      const code = res?.status_code;
      if (code === "FINISHED" || code === "PUBLISHED") return;

      if (code === "ERROR") throw new Error(res?.status || t("Instagram could not process this video."));
      if (code === "EXPIRED") throw new Error(t("The upload expired before it could be published."));

      const elapsed = Math.round((Date.now() - startedAt) / 1000);
      setStage(`${t("Instagram is processing your video…")} (${elapsed}s)`);
    }

    throw new Error(t("Instagram did not finish processing the video within 5 minutes."));
  };

  const handlePublish = async () => {
    if (!media || !workspaceId) return;

    setIsPublishing(true);
    try {
      setStage(t("Uploading media…"));
      const mediaUrl = await uploadMedia(media.file);
      const trimmedCaption = caption.trim() || undefined;

      if (isReel) {
        setStage(t("Sending to Instagram…"));
        const started: any = await startReel({
          workspace_id: workspaceId,
          video_url: mediaUrl,
          caption: trimmedCaption,
        }).unwrap();

        const containerId = started?.container_id;
        if (!containerId) throw new Error(t("Instagram did not return an upload id."));

        setStage(t("Instagram is processing your video…"));
        await waitForContainer(containerId);

        setStage(t("Publishing…"));
        await publishContainer({ workspace_id: workspaceId, container_id: containerId }).unwrap();
      } else {
        setStage(t("Publishing…"));
        await publishImage({
          workspace_id: workspaceId,
          image_url: mediaUrl,
          caption: trimmedCaption,
        }).unwrap();
      }

      toast.success(isReel ? t("Reel published to Instagram.") : t("Posted to Instagram."));
      onOpenChange(false);
      onPublished?.();
    } catch (err: any) {
      // The backend already resolves Meta's error into something readable; using
      // err.message here would replace it with "Request failed".
      const data = err?.data;
      const detail = data?.meta_error?.code ? ` (Meta code ${data.meta_error.code})` : "";
      const reason = data?.error || data?.message || err?.message || t("Failed to publish to Instagram.");
      toast.error(`${reason}${detail}`);
    } finally {
      setIsPublishing(false);
      setStage("");
    }
  };

  const blocked = eligibility && eligibility.can_publish === false;
  const quota = eligibility?.quota;
  const username = eligibility?.username || t("Instagram Business account");
  const canSubmit = !!media && !!workspaceId && !blocked && !isPublishing;

  const cardClass =
    "rounded-xl border border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) p-4";

  return (
    <Dialog open={open} onOpenChange={(next) => !isPublishing && onOpenChange(next)}>
      <DialogContent className="max-w-5xl w-[95vw] p-0 gap-0 bg-(--page-body-bg) dark:bg-(--dark-body) border-slate-200 dark:border-(--card-border-color) overflow-hidden">
        <DialogHeader className="px-6 py-4 border-b border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--card-color)">
          <DialogTitle className="text-lg font-semibold text-slate-800 dark:text-gray-100">
            {isReel ? t("Create reel") : t("Create post")}
          </DialogTitle>
          <DialogDescription className="sr-only">
            {isReel
              ? t("Publish a reel to the connected Instagram Business account.")
              : t("Publish a single image to the connected Instagram Business account.")}
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_380px] max-h-[70vh] overflow-y-auto lg:overflow-hidden">
          {/* Left: the form, as a stack of cards like Business Suite */}
          <div className="p-5 space-y-4 lg:overflow-y-auto lg:max-h-[70vh]">
            {isCheckingEligibility && (
              <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-gray-400">
                <Loader2 className="w-4 h-4 animate-spin" />
                {t("Checking account…")}
              </div>
            )}

            {blocked && (
              <div className="flex gap-2 rounded-xl border border-amber-200 bg-amber-50 dark:bg-amber-950/30 dark:border-amber-900 p-3">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <p className="text-sm text-amber-800 dark:text-amber-200">{eligibility.error}</p>
              </div>
            )}

            <div className={cardClass}>
              <h3 className="text-sm font-semibold text-slate-800 dark:text-gray-100 mb-3">{t("Post to")}</h3>
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-full bg-linear-to-tr from-amber-500 via-pink-600 to-purple-600 flex items-center justify-center shrink-0">
                  <Instagram className="w-4.5 h-4.5 text-white" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-800 dark:text-gray-100 truncate">{username}</p>
                  <p className="text-xs text-slate-500 dark:text-gray-400">{t("Instagram")}</p>
                </div>
              </div>
            </div>

            <div className={cardClass}>
              <h3 className="text-sm font-semibold text-slate-800 dark:text-gray-100">{t("Media")}</h3>
              <p className="text-xs text-slate-500 dark:text-gray-400 mt-1 mb-3">
                {isReel
                  ? t("Upload a video to create a reel. MP4 or MOV.")
                  : t("Share a photo. JPEG, up to 8MB.")}
              </p>

              {media ? (
                <div className="flex items-start gap-3">
                  <div className="relative w-24 h-24 rounded-lg overflow-hidden border border-slate-200 dark:border-(--card-border-color) shrink-0 bg-slate-50 dark:bg-(--page-body-bg)">
                    {media.isVideo ? (
                      <video src={media.url} className="w-full h-full object-cover" muted playsInline />
                    ) : (
                      <Image
                        src={media.url}
                        alt={t("Selected media preview")}
                        width={192}
                        height={192}
                        unoptimized
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-slate-700 dark:text-gray-200 truncate">{media.file.name}</p>
                    <p className="text-xs text-slate-500 dark:text-gray-400 mt-0.5">
                      {(media.file.size / (1024 * 1024)).toFixed(1)} MB
                    </p>
                    <button
                      type="button"
                      onClick={() => setMedia(null)}
                      disabled={isPublishing}
                      className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-red-600 hover:text-red-700 disabled:opacity-50 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                      {t("Remove")}
                    </button>
                  </div>
                </div>
              ) : (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={blocked || isPublishing}
                  className="h-10 gap-2 rounded-lg border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--page-body-bg) text-slate-700 dark:text-gray-300 font-medium cursor-pointer"
                >
                  {isReel ? <Video className="w-4 h-4" /> : <ImagePlus className="w-4 h-4" />}
                  {isReel ? t("Add video") : t("Add photo")}
                </Button>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept={isReel ? "video/mp4,video/quicktime" : "image/jpeg"}
                hidden
                onChange={(e) => {
                  handleFilePick(e.target.files?.[0]);
                  // Lets the same file be re-picked after being removed.
                  e.target.value = "";
                }}
              />
            </div>

            <div className={cardClass}>
              <h3 className="text-sm font-semibold text-slate-800 dark:text-gray-100 mb-3">
                {isReel ? t("Reel details") : t("Post details")}
              </h3>
              <Label htmlFor="ig-caption" className="text-xs text-slate-600 dark:text-gray-400">
                {t("Caption")}
              </Label>
              <Textarea
                id="ig-caption"
                value={caption}
                onChange={(e) => setCaption(e.target.value.slice(0, MAX_CAPTION))}
                placeholder={
                  isReel ? t("Let viewers know what your reel is about") : t("Write a caption…")
                }
                rows={5}
                disabled={blocked || isPublishing}
                className="mt-1.5 resize-none bg-(--input-color) dark:bg-(--page-body-bg) border-slate-200 dark:border-(--card-border-color)"
              />
              <p className="text-xs text-slate-400 text-right mt-1">
                {caption.length}/{MAX_CAPTION}
              </p>
            </div>
          </div>

          {/* Right: live preview, as Business Suite shows alongside the form */}
          <div className="border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-(--card-border-color) bg-slate-50 dark:bg-(--page-body-bg) p-5 lg:overflow-y-auto lg:max-h-[70vh]">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-gray-400 mb-3">
              {isReel ? t("Reel preview") : t("Instagram feed preview")}
            </p>

            <div className="rounded-xl border border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) overflow-hidden">
              <div className="flex items-center gap-2.5 p-3">
                <span className="w-8 h-8 rounded-full bg-linear-to-tr from-amber-500 via-pink-600 to-purple-600 flex items-center justify-center shrink-0">
                  <Instagram className="w-4 h-4 text-white" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-800 dark:text-gray-100 truncate">{username}</p>
                  <p className="text-[11px] text-slate-400">{t("Just now")}</p>
                </div>
              </div>

              <div
                className={`w-full bg-slate-100 dark:bg-(--page-body-bg) flex items-center justify-center ${
                  isReel ? "aspect-9/16 max-h-72" : "aspect-square"
                }`}
              >
                {media ? (
                  media.isVideo ? (
                    <video src={media.url} className="w-full h-full object-contain" controls muted playsInline />
                  ) : (
                    <Image
                      src={media.url}
                      alt={t("Post preview")}
                      width={640}
                      height={640}
                      unoptimized
                      className="w-full h-full object-contain"
                    />
                  )
                ) : (
                  <div className="flex flex-col items-center gap-2 text-slate-300 dark:text-slate-600">
                    {isReel ? <Video className="w-9 h-9" /> : <ImagePlus className="w-9 h-9" />}
                    <span className="text-xs">{t("Your media appears here")}</span>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-4 px-3 pt-3 text-slate-500 dark:text-gray-400">
                <Heart className="w-5 h-5" />
                <MessageCircle className="w-5 h-5" />
                <Send className="w-5 h-5" />
                <Bookmark className="w-5 h-5 ml-auto" />
              </div>

              <p className="px-3 py-3 text-sm text-slate-700 dark:text-gray-300 whitespace-pre-wrap break-words">
                {caption || (
                  <span className="text-slate-400">{t("Your caption appears here")}</span>
                )}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 px-6 py-4 border-t border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--card-color)">
          <div className="text-xs text-slate-500 dark:text-gray-400 min-w-0">
            {isPublishing && stage ? (
              <span className="flex items-center gap-2 text-slate-700 dark:text-gray-200">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                {stage}
              </span>
            ) : quota?.remaining !== null && quota?.remaining !== undefined ? (
              <>
                {t("Remaining posts today")}: <span className="font-semibold">{quota.remaining}</span>
                {quota.total ? ` / ${quota.total}` : ""}
              </>
            ) : null}
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isPublishing}
              className="h-10 rounded-lg cursor-pointer"
            >
              {t("Cancel")}
            </Button>
            <Button
              onClick={handlePublish}
              disabled={!canSubmit}
              className="h-10 rounded-lg bg-primary text-white font-medium cursor-pointer gap-2 px-6"
            >
              {isPublishing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              {isPublishing ? t("Publishing…") : t("Publish")}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CreateInstagramMediaModal;
