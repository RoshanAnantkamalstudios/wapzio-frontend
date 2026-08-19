/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { Button } from "@/src/elements/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/src/elements/ui/dialog";
import { Popover, PopoverContent, PopoverTrigger } from "@/src/elements/ui/popover";
import { Switch } from "@/src/elements/ui/switch";
import { Textarea } from "@/src/elements/ui/textarea";
import { useCreateAttachmentMutation } from "@/src/redux/api/mediaApi";
import {
  useLazyGetInstagramPublishEligibilityQuery,
  usePublishInstagramImageMutation,
  useStartInstagramCarouselMutation,
  useFinalizeInstagramCarouselMutation,
  useStartInstagramStoryMutation,
  useStartInstagramReelMutation,
  useLazyGetInstagramContainerStatusQuery,
  usePublishInstagramContainerMutation,
} from "@/src/redux/api/instagramPublishApi";
import EmojiPickerReact, { Theme } from "emoji-picker-react";
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Hash,
  Images,
  Info,
  Loader2,
  Megaphone,
  Play,
  Send,
  Smile,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useTheme } from "next-themes";
import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import InstagramComposerPreview, { type ComposerMode } from "./InstagramComposerPreview";

export type InstagramPublishMode = ComposerMode;

// Instagram rejects anything else, so files are screened before an upload and a
// container round trip rather than after.
const IMAGE_TYPES = ["image/jpeg", "image/jpg"];
const VIDEO_TYPES = ["video/mp4", "video/quicktime"];
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const MAX_CAPTION = 2200;

// A carousel is Instagram's own limit, and reels and stories are single-media by
// definition — the picker enforces it so the API never has to reject the extra file.
const MAX_ITEMS_BY_MODE: Record<InstagramPublishMode, number> = { post: 10, reel: 1, story: 1 };

// Instagram re-encodes video before it can be published. Five seconds between reads
// is responsive without hammering the Graph API, and the ceiling matches the
// container's own processing window.
const POLL_INTERVAL_MS = 5000;
const POLL_TIMEOUT_MS = 5 * 60_000;

interface CreateInstagramMediaModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: InstagramPublishMode;
  workspaceId?: string;
  onPublished?: () => void;
}

type Media = { id: string; file: File; url: string; isVideo: boolean };

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const CreateInstagramMediaModal: React.FC<CreateInstagramMediaModalProps> = ({
  open,
  onOpenChange,
  mode,
  workspaceId,
  onPublished,
}) => {
  const { t } = useTranslation();
  const { resolvedTheme } = useTheme();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const captionRef = useRef<HTMLTextAreaElement>(null);
  const dragFrom = useRef<number | null>(null);
  // Picking the same file twice is legitimate, so identity cannot come from the file
  // itself — two entries sharing a React key render as one.
  const nextItemId = useRef(0);

  const isReel = mode === "reel";
  const isStory = mode === "story";
  const maxItems = MAX_ITEMS_BY_MODE[mode];

  const [media, setMedia] = useState<Media[]>([]);
  const [caption, setCaption] = useState("");
  const [shareToFeed, setShareToFeed] = useState(true);
  const [eligibility, setEligibility] = useState<any>(null);
  const [isPublishing, setIsPublishing] = useState(false);
  const [stage, setStage] = useState("");
  const [showPromoTip, setShowPromoTip] = useState(true);

  const [fetchEligibility, { isFetching: isCheckingEligibility }] = useLazyGetInstagramPublishEligibilityQuery();
  const [uploadAttachment] = useCreateAttachmentMutation();
  const [publishImage] = usePublishInstagramImageMutation();
  const [startCarousel] = useStartInstagramCarouselMutation();
  const [finalizeCarousel] = useFinalizeInstagramCarouselMutation();
  const [startStory] = useStartInstagramStoryMutation();
  const [startReel] = useStartInstagramReelMutation();
  const [fetchContainerStatus] = useLazyGetInstagramContainerStatusQuery();
  const [publishContainer] = usePublishInstagramContainerMutation();

  // Object URLs leak until revoked. Removal revokes immediately; this mirror lets
  // unmount release whatever is still selected without tearing down the URLs of a
  // list that merely changed.
  const mediaRef = useRef<Media[]>([]);
  useEffect(() => {
    mediaRef.current = media;
  }, [media]);
  useEffect(() => () => mediaRef.current.forEach((item) => URL.revokeObjectURL(item.url)), []);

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

  const acceptAttr = isReel
    ? VIDEO_TYPES.join(",")
    : [...IMAGE_TYPES, ...VIDEO_TYPES].join(",");

  const addFiles = (picked: FileList | null) => {
    if (!picked?.length) return;

    const room = maxItems - media.length;
    if (room <= 0) {
      toast.error(
        maxItems === 1
          ? isReel
            ? t("A reel is a single video.")
            : t("A story is a single photo or video.")
          : t("Instagram posts cannot exceed 10 items.")
      );
      return;
    }

    const accepted: Media[] = [];
    let rejected = false;

    for (const file of Array.from(picked).slice(0, room)) {
      const isVideo = VIDEO_TYPES.includes(file.type);
      const isImage = IMAGE_TYPES.includes(file.type);

      if (isReel && !isVideo) {
        toast.error(t("Reels accept MP4 or MOV video only."));
        rejected = true;
        continue;
      }

      if (!isVideo && !isImage) {
        toast.error(t("Instagram accepts JPEG photos and MP4 or MOV video."));
        rejected = true;
        continue;
      }

      if (isImage && file.size > MAX_IMAGE_BYTES) {
        toast.error(`${file.name}: ${t("Photos must be smaller than 8MB.")}`);
        rejected = true;
        continue;
      }

      accepted.push({
        id: `ig-media-${nextItemId.current++}`,
        file,
        url: URL.createObjectURL(file),
        isVideo,
      });
    }

    if (Array.from(picked).length > room && !rejected) {
      toast.error(
        maxItems === 1
          ? t("Only one file can be published here.")
          : `${t("Only 10 items can be published in one post.")}`
      );
    }

    if (accepted.length) setMedia((prev) => [...prev, ...accepted]);
  };

  const removeAt = (index: number) => {
    setMedia((prev) => {
      const removed = prev[index];
      if (removed) URL.revokeObjectURL(removed.url);
      return prev.filter((_, i) => i !== index);
    });
  };

  /** Carousel order is the order Instagram swipes through, so it is user controlled. */
  const moveItem = (from: number, to: number) => {
    if (from === to || to < 0 || to >= media.length) return;

    setMedia((prev) => {
      const next = [...prev];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });
  };

  const insertAtCursor = (text: string) => {
    const field = captionRef.current;
    const start = field?.selectionStart ?? caption.length;
    const end = field?.selectionEnd ?? caption.length;
    const next = `${caption.slice(0, start)}${text}${caption.slice(end)}`.slice(0, MAX_CAPTION);

    setCaption(next);

    // Radix returns focus to the trigger when the popover closes, so the caret is
    // restored on the next frame rather than immediately.
    requestAnimationFrame(() => {
      field?.focus();
      const caret = Math.min(start + text.length, next.length);
      field?.setSelectionRange(caret, caret);
    });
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

  /** Polls one container until Instagram finishes processing, or explains why it never will. */
  const waitForContainer = async (containerId: string, label: string): Promise<void> => {
    const startedAt = Date.now();
    let firstCheck = true;

    while (Date.now() - startedAt < POLL_TIMEOUT_MS) {
      // Photos are usually already FINISHED by the time the container id comes back,
      // so the first read happens immediately — waiting out the interval per item
      // added twenty seconds to a four photo carousel that was ready on arrival.
      if (firstCheck) firstCheck = false;
      else await sleep(POLL_INTERVAL_MS);

      const res: any = await fetchContainerStatus({
        workspace_id: workspaceId,
        container_id: containerId,
      }).unwrap();

      const code = res?.status_code;
      if (code === "FINISHED" || code === "PUBLISHED") return;

      if (code === "ERROR") throw new Error(res?.status || t("Instagram could not process this media."));
      if (code === "EXPIRED") throw new Error(t("The upload expired before it could be published."));

      const elapsed = Math.round((Date.now() - startedAt) / 1000);
      setStage(`${label} (${elapsed}s)`);
    }

    throw new Error(t("Instagram did not finish processing the media within 5 minutes."));
  };

  const uploadAll = async (): Promise<{ url: string; type: "image" | "video" }[]> => {
    const uploaded: { url: string; type: "image" | "video" }[] = [];

    for (const [i, item] of media.entries()) {
      setStage(
        media.length > 1
          ? `${t("Uploading media")} ${i + 1}/${media.length}…`
          : t("Uploading media…")
      );

      uploaded.push({ url: await uploadMedia(item.file), type: item.isVideo ? "video" : "image" });
    }

    return uploaded;
  };

  const handlePublish = async () => {
    if (!media.length || !workspaceId) return;

    setIsPublishing(true);
    try {
      const uploaded = await uploadAll();
      const trimmedCaption = caption.trim() || undefined;
      const single = uploaded[0];

      if (isStory) {
        setStage(t("Sending to Instagram…"));
        const started: any = await startStory({
          workspace_id: workspaceId,
          ...(single.type === "video" ? { video_url: single.url } : { image_url: single.url }),
        }).unwrap();

        if (!started?.container_id) throw new Error(t("Instagram did not return an upload id."));
        await waitForContainer(started.container_id, t("Instagram is processing your story…"));

        setStage(t("Publishing…"));
        await publishContainer({ workspace_id: workspaceId, container_id: started.container_id }).unwrap();
      } else if (uploaded.length > 1) {
        setStage(t("Sending to Instagram…"));
        const started: any = await startCarousel({ workspace_id: workspaceId, items: uploaded }).unwrap();

        const children: string[] = started?.children || [];
        if (children.length !== uploaded.length) throw new Error(t("Instagram did not accept every item."));

        for (const [i, child] of children.entries()) {
          await waitForContainer(child, `${t("Instagram is processing item")} ${i + 1}/${children.length}…`);
        }

        setStage(t("Assembling your carousel…"));
        const parent: any = await finalizeCarousel({
          workspace_id: workspaceId,
          children,
          caption: trimmedCaption,
        }).unwrap();

        if (!parent?.container_id) throw new Error(t("Instagram did not return an upload id."));
        await waitForContainer(parent.container_id, t("Instagram is finishing your post…"));

        setStage(t("Publishing…"));
        await publishContainer({ workspace_id: workspaceId, container_id: parent.container_id }).unwrap();
      } else if (single.type === "video") {
        // Instagram has no separate feed video: a standalone video is a reel, and on
        // the Posts page it is shared to the feed so it lands where the user expects.
        setStage(t("Sending to Instagram…"));
        const started: any = await startReel({
          workspace_id: workspaceId,
          video_url: single.url,
          caption: trimmedCaption,
          share_to_feed: isReel ? shareToFeed : true,
        }).unwrap();

        if (!started?.container_id) throw new Error(t("Instagram did not return an upload id."));
        await waitForContainer(started.container_id, t("Instagram is processing your video…"));

        setStage(t("Publishing…"));
        await publishContainer({ workspace_id: workspaceId, container_id: started.container_id }).unwrap();
      } else {
        setStage(t("Publishing…"));
        await publishImage({
          workspace_id: workspaceId,
          image_url: single.url,
          caption: trimmedCaption,
        }).unwrap();
      }

      toast.success(
        isStory
          ? t("Story published to Instagram.")
          : isReel
            ? t("Reel published to Instagram.")
            : t("Posted to Instagram.")
      );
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
  const avatarUrl = eligibility?.profile_picture_url || null;
  const singleVideoInPost = mode === "post" && media.length === 1 && media[0]?.isVideo;
  const canSubmit = media.length > 0 && !!workspaceId && !blocked && !isPublishing;

  const title = isReel ? t("Create reel") : isStory ? t("Create story") : t("Create post");
  const cardClass =
    "rounded-xl border border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) p-4";

  return (
    <Dialog open={open} onOpenChange={(next) => !isPublishing && onOpenChange(next)}>
      <DialogContent
        // Radix focuses the first control on open, which put a focus ring on the tip's
        // dismiss button before the user had touched anything. The focus trap stays.
        onOpenAutoFocus={(event) => event.preventDefault()}
        className="w-[97vw] max-w-[1180px]! h-[92vh] p-0! gap-0 flex flex-col overflow-hidden bg-(--page-body-bg) dark:bg-(--dark-body) border-slate-200 dark:border-(--card-border-color)"
      >
        <DialogHeader className="shrink-0 px-6 py-4 border-b border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--card-color)">
          <DialogTitle className="text-xl font-bold text-slate-800 dark:text-gray-100">{title}</DialogTitle>
          <DialogDescription className="sr-only">
            {isReel
              ? t("Publish a reel to the connected Instagram Business account.")
              : isStory
                ? t("Publish a story to the connected Instagram Business account.")
                : t("Publish a photo, video or carousel to the connected Instagram Business account.")}
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[420px_minmax(0,1fr)] overflow-y-auto lg:overflow-hidden">
          {/* Left: the composer, as a stack of cards like Business Suite */}
          <div className="lg:h-full lg:overflow-y-auto custom-scrollbar p-4 space-y-3 bg-slate-50 dark:bg-(--page-body-bg) lg:border-e border-slate-200 dark:border-(--card-border-color)">
            {isCheckingEligibility && !eligibility && (
              <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-gray-400 px-1">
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

            {showPromoTip && !blocked && (
              <div className={`${cardClass} flex gap-2.5`}>
                <Megaphone className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-slate-800 dark:text-gray-100">
                    {t("Want to promote this post?")}
                  </p>
                  <Link
                    href="/instagram_campaigns"
                    className="text-xs font-medium text-primary hover:underline"
                  >
                    {t("Create an Instagram campaign")}
                  </Link>
                </div>
                <button
                  type="button"
                  onClick={() => setShowPromoTip(false)}
                  aria-label={t("Dismiss")}
                  className="text-slate-400 hover:text-slate-600 dark:hover:text-gray-200 shrink-0 self-start cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            <div className={cardClass}>
              <h3 className="text-sm font-semibold text-slate-800 dark:text-gray-100 mb-2.5">{t("Post to")}</h3>
              <div className="flex items-center gap-3 h-11 px-3 rounded-lg border border-slate-200 dark:border-(--card-border-color) bg-slate-50 dark:bg-(--page-body-bg)">
                <span className="w-7 h-7 rounded-full p-[2px] bg-linear-to-tr from-amber-500 via-pink-600 to-purple-600 shrink-0">
                  {avatarUrl ? (
                    <Image
                      src={avatarUrl}
                      alt={username}
                      width={56}
                      height={56}
                      unoptimized
                      className="w-full h-full rounded-full object-cover border border-white dark:border-(--card-color)"
                    />
                  ) : (
                    <span className="w-full h-full rounded-full bg-white dark:bg-(--card-color) flex items-center justify-center text-[11px] font-bold text-slate-700 dark:text-gray-200">
                      {username.charAt(0).toUpperCase()}
                    </span>
                  )}
                </span>
                <span className="text-sm font-medium text-slate-800 dark:text-gray-100 truncate">{username}</span>
              </div>
            </div>

            <div className={cardClass}>
              <h3 className="text-sm font-semibold text-slate-800 dark:text-gray-100">{t("Media")}</h3>
              <p className="text-xs text-slate-500 dark:text-gray-400 mt-1 mb-3">
                {isReel
                  ? t("Share a video. MP4 or MOV.")
                  : isStory
                    ? t("Share a photo or video. It disappears after 24 hours.")
                    : t("Share photos and videos. Instagram posts can't exceed 10 items.")}
              </p>

              {media.length > 0 && (
                <div className="grid grid-cols-4 gap-2 mb-3">
                  {media.map((item, index) => (
                    <div
                      key={item.id}
                      draggable={media.length > 1 && !isPublishing}
                      onDragStart={() => (dragFrom.current = index)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={() => {
                        if (dragFrom.current !== null) moveItem(dragFrom.current, index);
                        dragFrom.current = null;
                      }}
                      title={media.length > 1 ? t("Drag to reorder") : undefined}
                      className="group relative aspect-square rounded-lg overflow-hidden border border-slate-200 dark:border-(--card-border-color) bg-slate-100 dark:bg-(--page-body-bg)"
                    >
                      {item.isVideo ? (
                        <>
                          <video src={item.url} className="w-full h-full object-cover" muted playsInline />
                          <Play className="absolute inset-0 m-auto w-5 h-5 text-white fill-white/80 drop-shadow pointer-events-none" />
                        </>
                      ) : (
                        <Image
                          src={item.url}
                          alt={item.file.name}
                          width={200}
                          height={200}
                          unoptimized
                          className="w-full h-full object-cover"
                        />
                      )}

                      {media.length > 1 && (
                        <span className="absolute top-1 left-1 w-4.5 h-4.5 rounded-full bg-black/60 text-white text-[10px] font-semibold flex items-center justify-center">
                          {index + 1}
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() => removeAt(index)}
                        disabled={isPublishing}
                        aria-label={t("Remove")}
                        className="absolute top-1 right-1 w-4.5 h-4.5 rounded-full bg-black/60 hover:bg-red-600 text-white flex items-center justify-center disabled:opacity-50 cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>

                      {media.length > 1 && (
                        <div className="absolute inset-x-0 bottom-0 hidden group-hover:flex justify-between bg-black/45 px-0.5 py-0.5">
                          <button
                            type="button"
                            onClick={() => moveItem(index, index - 1)}
                            disabled={index === 0 || isPublishing}
                            aria-label={t("Move left")}
                            className="text-white disabled:opacity-30 cursor-pointer"
                          >
                            <ChevronLeft className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveItem(index, index + 1)}
                            disabled={index === media.length - 1 || isPublishing}
                            aria-label={t("Move right")}
                            className="text-white disabled:opacity-30 cursor-pointer"
                          >
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              <div className="flex items-center gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={blocked || isPublishing || media.length >= maxItems}
                  className="h-10 gap-2 rounded-lg border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--page-body-bg) text-slate-700 dark:text-gray-300 font-medium cursor-pointer"
                >
                  <Images className="w-4 h-4" />
                  {media.length ? t("Add more") : isReel ? t("Add video") : t("Add photo/video")}
                </Button>

                {maxItems > 1 && (
                  <span className="text-xs text-slate-400">
                    {media.length}/{maxItems}
                  </span>
                )}
              </div>

              {media.length > 1 && (
                <p className="flex items-start gap-1.5 text-xs text-slate-500 dark:text-gray-400 mt-2.5">
                  <Info className="w-3.5 h-3.5 shrink-0 mt-px" />
                  {t("Published as a carousel. Drag to change the order they are swiped through.")}
                </p>
              )}

              {singleVideoInPost && (
                <p className="flex items-start gap-1.5 text-xs text-slate-500 dark:text-gray-400 mt-2.5">
                  <Info className="w-3.5 h-3.5 shrink-0 mt-px" />
                  {t("A single video is published as a reel and shared to your feed — that is how Instagram handles feed video.")}
                </p>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept={acceptAttr}
                multiple={maxItems > 1}
                hidden
                onChange={(e) => {
                  addFiles(e.target.files);
                  // Lets the same file be re-picked after being removed.
                  e.target.value = "";
                }}
              />
            </div>

            {/* A story carries no caption: Instagram's STORIES container ignores one. */}
            {!isStory && (
              <div className={cardClass}>
                <h3 className="text-sm font-semibold text-slate-800 dark:text-gray-100 mb-2.5">
                  {isReel ? t("Reel details") : t("Post details")}
                </h3>

                {/* The shared Textarea caps itself at max-h-25, which would crush a
                    2200 character caption into four visible lines. */}
                <Textarea
                  id="ig-caption"
                  ref={captionRef}
                  value={caption}
                  onChange={(e) => setCaption(e.target.value.slice(0, MAX_CAPTION))}
                  placeholder={
                    isReel ? t("Let viewers know what your reel is about") : t("Write a caption…")
                  }
                  rows={6}
                  disabled={blocked || isPublishing}
                  className="resize-none min-h-36 max-h-none bg-(--input-color) dark:bg-(--page-body-bg) border-slate-200 dark:border-(--card-border-color)"
                />

                <div className="flex items-center gap-1 mt-2">
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        disabled={blocked || isPublishing}
                        aria-label={t("Add emoji")}
                        className="h-8 w-8 rounded-lg text-slate-500 dark:text-gray-400 hover:bg-slate-100 dark:hover:bg-(--table-hover) cursor-pointer"
                      >
                        <Smile className="w-4.5 h-4.5" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent
                      side="top"
                      align="start"
                      className="w-75 p-0 rounded-lg border border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) shadow-2xl"
                    >
                      <EmojiPickerReact
                        theme={(resolvedTheme === "dark" ? "dark" : "light") as Theme}
                        onEmojiClick={(emojiData) => insertAtCursor(emojiData.emoji)}
                        autoFocusSearch={false}
                        lazyLoadEmojis
                        previewConfig={{ showPreview: false }}
                        skinTonesDisabled
                        searchPlaceHolder={t("Search emoji...")}
                        width="100%"
                        height={360}
                      />
                    </PopoverContent>
                  </Popover>

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => insertAtCursor("#")}
                    disabled={blocked || isPublishing}
                    aria-label={t("Add hashtag")}
                    className="h-8 w-8 rounded-lg text-slate-500 dark:text-gray-400 hover:bg-slate-100 dark:hover:bg-(--table-hover) cursor-pointer"
                  >
                    <Hash className="w-4.5 h-4.5" />
                  </Button>

                  <span className="ms-auto text-xs text-slate-400">
                    {caption.length}/{MAX_CAPTION}
                  </span>
                </div>
              </div>
            )}

            {isReel && (
              <div className={`${cardClass} flex items-center gap-3`}>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-slate-800 dark:text-gray-100">{t("Share to feed")}</p>
                  <p className="text-xs text-slate-500 dark:text-gray-400 mt-0.5">
                    {t("Also show this reel on your profile grid.")}
                  </p>
                </div>
                <Switch
                  checked={shareToFeed}
                  onCheckedChange={setShareToFeed}
                  disabled={blocked || isPublishing}
                  aria-label={t("Share to feed")}
                />
              </div>
            )}

            {isStory && (
              <div className={`${cardClass} flex gap-2.5`}>
                <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <p className="text-xs text-slate-500 dark:text-gray-400">
                  {t("Stories have no caption and disappear after 24 hours. Replies arrive in WA Chat if story automation is set up.")}
                </p>
              </div>
            )}
          </div>

          {/* Right: live preview, as Business Suite shows alongside the composer */}
          <div className="min-h-100 lg:min-h-0 lg:h-full">
            <InstagramComposerPreview
              mode={mode}
              media={media.map(({ id, url, isVideo }) => ({ id, url, isVideo }))}
              caption={caption}
              username={username}
              avatarUrl={avatarUrl}
            />
          </div>
        </div>

        <div className="shrink-0 flex items-center gap-3 px-6 py-3.5 border-t border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--card-color)">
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

          <div className="flex items-center gap-2 ms-auto">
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
