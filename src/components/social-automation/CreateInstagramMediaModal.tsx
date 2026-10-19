/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { Button } from "@/src/elements/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/src/elements/ui/dialog";
import { Input } from "@/src/elements/ui/input";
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
  useScheduleInstagramPostMutation,
  useLazyGetInstagramContainerStatusQuery,
  usePublishInstagramContainerMutation,
} from "@/src/redux/api/instagramPublishApi";
import {
  useLazyGetFacebookPublishEligibilityQuery,
  usePublishFacebookPostMutation,
  useStartFacebookReelMutation,
  useLazyGetFacebookReelStatusQuery,
  useFinishFacebookReelMutation,
  useStartFacebookStoryMutation,
  useLazyGetFacebookStoryStatusQuery,
  useFinishFacebookStoryMutation,
  useScheduleFacebookPostMutation,
} from "@/src/redux/api/facebookPublishApi";
import EmojiPickerReact, { Theme } from "emoji-picker-react";
import {
  AlertCircle,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  Hash,
  Images,
  Info,
  Loader2,
  Megaphone,
  Pencil,
  Play,
  Send,
  Smile,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useTheme } from "next-themes";
import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import InstagramComposerPreview, { type ComposerMode } from "./InstagramComposerPreview";
import InstagramLocationPicker, { type ComposerLocation } from "./InstagramLocationPicker";
import InstagramMediaItemEditor, { type PeopleTag } from "./InstagramMediaItemEditor";

export type InstagramPublishMode = ComposerMode;

// Instagram rejects anything else, so files are screened before an upload and a
// container round trip rather than after.
const IMAGE_TYPES = ["image/jpeg", "image/jpg"];
// A Page accepts PNG as well, so the Facebook composer screens against a wider
// list than Instagram's — narrowing it there would reject files Meta would take.
const FACEBOOK_IMAGE_TYPES = ["image/jpeg", "image/jpg", "image/png"];
const VIDEO_TYPES = ["video/mp4", "video/quicktime"];
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const MAX_CAPTION = 2200;
const MAX_COLLABORATORS = 3;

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
  /** Offers a Facebook Page checkbox alongside Instagram. Posts only for now. */
  allowFacebook?: boolean;
  /** Which network owns this composer. "facebook" makes the Page the only target
      and drops every Instagram-only field — collaborators, tagged people, alt
      text, location, labels and covers have nowhere to go on the Pages API. */
  platform?: "instagram" | "facebook";
  /** Renders the composer as an always-visible pane instead of a modal dialog.
      `onOpenChange(false)` then means "composer finished" — the parent remounts
      it for a clean slate rather than closing anything. */
  inline?: boolean;
}

type Media = {
  id: string;
  file: File;
  url: string;
  isVideo: boolean;
  altText: string;
  tags: PeopleTag[];
};

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** `datetime-local` wants a local-time string with no zone, trimmed to minutes. */
const toLocalInputValue = (date: Date) => {
  const offset = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
};

const CreateInstagramMediaModal: React.FC<CreateInstagramMediaModalProps> = ({
  open,
  onOpenChange,
  mode,
  workspaceId,
  onPublished,
  allowFacebook = false,
  platform = "instagram",
  inline = false,
}) => {
  const { t } = useTranslation();
  const { resolvedTheme } = useTheme();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);
  const captionRef = useRef<HTMLTextAreaElement>(null);
  const dragFrom = useRef<number | null>(null);
  // Picking the same file twice is legitimate, so identity cannot come from the file
  // itself — two entries sharing a React key render as one.
  const nextItemId = useRef(0);

  const isReel = mode === "reel";
  const isStory = mode === "story";
  const isFacebookOnly = platform === "facebook";
  const maxItems = MAX_ITEMS_BY_MODE[mode];

  const [media, setMedia] = useState<Media[]>([]);
  const [activeItemId, setActiveItemId] = useState<string | null>(null);
  const [caption, setCaption] = useState("");
  const [collaborators, setCollaborators] = useState<string[]>([]);
  const [collaboratorDraft, setCollaboratorDraft] = useState("");
  const [location, setLocation] = useState<ComposerLocation | null>(null);
  const [isPaidPartnership, setIsPaidPartnership] = useState(false);
  const [isAiGenerated, setIsAiGenerated] = useState(false);
  const [shareToFeed, setShareToFeed] = useState(true);
  const [cover, setCover] = useState<{ file: File; url: string } | null>(null);
  const [thumbSeconds, setThumbSeconds] = useState("");
  const [scheduleOn, setScheduleOn] = useState(false);
  const [scheduleAt, setScheduleAt] = useState("");
  const [eligibility, setEligibility] = useState<any>(null);
  const [isPublishing, setIsPublishing] = useState(false);
  const [stage, setStage] = useState("");
  const [showPromoTip, setShowPromoTip] = useState(true);

  // Cross-posting is offered from the combined Publish Center for every mode.
  // Both accounts default to checked, matching how Business Suite's own "Post to"
  // posts everywhere by default.
  const canOfferFacebook = allowFacebook || isFacebookOnly;
  const [postToInstagram, setPostToInstagram] = useState(!isFacebookOnly);
  const [postToFacebook, setPostToFacebook] = useState(isFacebookOnly);
  const [fbEligibility, setFbEligibility] = useState<any>(null);
  // Which Page of the connection to publish to. Empty means "the one eligibility
  // resolved", which is the only Page for all but a handful of tenants.
  const [chosenPageId, setChosenPageId] = useState("");

  const [fetchEligibility, { isFetching: isCheckingEligibility }] = useLazyGetInstagramPublishEligibilityQuery();
  const [uploadAttachment] = useCreateAttachmentMutation();
  const [publishImage] = usePublishInstagramImageMutation();
  const [startCarousel] = useStartInstagramCarouselMutation();
  const [finalizeCarousel] = useFinalizeInstagramCarouselMutation();
  const [startStory] = useStartInstagramStoryMutation();
  const [startReel] = useStartInstagramReelMutation();
  const [schedulePost] = useScheduleInstagramPostMutation();
  const [fetchContainerStatus] = useLazyGetInstagramContainerStatusQuery();
  const [publishContainer] = usePublishInstagramContainerMutation();
  const [fetchFbEligibility, { isFetching: isCheckingFbEligibility }] = useLazyGetFacebookPublishEligibilityQuery();
  const [publishFacebookPostMutation] = usePublishFacebookPostMutation();
  const [startFacebookReelMutation] = useStartFacebookReelMutation();
  const [fetchFacebookReelStatus] = useLazyGetFacebookReelStatusQuery();
  const [finishFacebookReelMutation] = useFinishFacebookReelMutation();
  const [startFacebookStoryMutation] = useStartFacebookStoryMutation();
  const [fetchFacebookStoryStatus] = useLazyGetFacebookStoryStatusQuery();
  const [finishFacebookStoryMutation] = useFinishFacebookStoryMutation();
  const [scheduleFacebookPostMutation] = useScheduleFacebookPostMutation();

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
    // Nothing on the Facebook composer is gated by an Instagram account, and the
    // tenant may not have one at all — asking would surface a failure for free.
    if (!workspaceId || isFacebookOnly) return;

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
  }, [workspaceId, isFacebookOnly, fetchEligibility, t]);

  useEffect(() => {
    if (!workspaceId || !canOfferFacebook) return;

    fetchFbEligibility({ workspace_id: workspaceId })
      .unwrap()
      .then((res) => {
        setFbEligibility(res);
        // Business Suite posts everywhere by default; only opt the tenant out when
        // there is genuinely nothing connected to post to.
        if (res?.can_publish) setPostToFacebook(true);
      })
      .catch(() => setFbEligibility({ can_publish: false }));
  }, [workspaceId, canOfferFacebook, fetchFbEligibility]);

  const facebookPages: { page_id: string; page_name?: string }[] = fbEligibility?.pages || [];
  const facebookPageId = chosenPageId || fbEligibility?.page_id;
  const facebookPageName =
    facebookPages.find((page) => page.page_id === facebookPageId)?.page_name ||
    fbEligibility?.page_name ||
    t("Facebook Page");
  // Eligibility only ever fetched the avatar of the Page it resolved; another Page
  // from the picker falls back to no avatar rather than showing the wrong face.
  const facebookPageAvatar =
    facebookPageId && facebookPageId === fbEligibility?.page_id ? fbEligibility?.page_picture_url : null;

  const imageTypes = isFacebookOnly ? FACEBOOK_IMAGE_TYPES : IMAGE_TYPES;
  const acceptAttr = isReel ? VIDEO_TYPES.join(",") : [...imageTypes, ...VIDEO_TYPES].join(",");

  const addFiles = (picked: FileList | null) => {
    if (!picked?.length) return;

    const room = maxItems - media.length;
    if (room <= 0) {
      toast.error(
        maxItems === 1
          ? isReel
            ? t("A reel is a single video.")
            : t("A story is a single photo or video.")
          : isFacebookOnly
            ? t("Facebook posts cannot exceed 10 items.")
            : t("Instagram posts cannot exceed 10 items.")
      );
      return;
    }

    const accepted: Media[] = [];
    let rejected = false;

    for (const file of Array.from(picked).slice(0, room)) {
      const isVideo = VIDEO_TYPES.includes(file.type);
      const isImage = imageTypes.includes(file.type);

      if (isReel && !isVideo) {
        toast.error(t("Reels accept MP4 or MOV video only."));
        rejected = true;
        continue;
      }

      if (!isVideo && !isImage) {
        toast.error(
          isFacebookOnly
            ? t("Facebook accepts JPEG or PNG photos and MP4 or MOV video.")
            : t("Instagram accepts JPEG photos and MP4 or MOV video.")
        );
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
        altText: "",
        tags: [],
      });
    }

    if (Array.from(picked).length > room && !rejected) {
      toast.error(
        maxItems === 1 ? t("Only one file can be published here.") : t("Only 10 items can be published in one post.")
      );
    }

    if (accepted.length) setMedia((prev) => [...prev, ...accepted]);
  };

  const removeAt = (index: number) => {
    setMedia((prev) => {
      const removed = prev[index];
      if (removed) {
        URL.revokeObjectURL(removed.url);
        if (removed.id === activeItemId) setActiveItemId(null);
      }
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

  const updateItem = (id: string, patch: Partial<Media>) =>
    setMedia((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)));

  const addCollaborator = () => {
    const handle = collaboratorDraft.replace(/^@/, "").trim();
    if (!handle) return;

    if (collaborators.length >= MAX_COLLABORATORS) {
      toast.error(t("Instagram allows up to 3 collaborators."));
      return;
    }

    if (collaborators.includes(handle)) {
      setCollaboratorDraft("");
      return;
    }

    setCollaborators((prev) => [...prev, handle]);
    setCollaboratorDraft("");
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

  /** Same shape as waitForContainer, against Facebook's reel upload status instead. */
  const waitForFacebookReel = async (videoId: string): Promise<void> => {
    const startedAt = Date.now();

    while (Date.now() - startedAt < POLL_TIMEOUT_MS) {
      const res: any = await fetchFacebookReelStatus({
        workspace_id: workspaceId,
        video_id: videoId,
      }).unwrap();

      const status = res?.video_status;
      if (status === "ready") return;
      if (status === "error") throw new Error(t("Facebook could not process this video."));

      const elapsed = Math.round((Date.now() - startedAt) / 1000);
      setStage(`${t("Facebook is processing your video…")} (${elapsed}s)`);
      await sleep(POLL_INTERVAL_MS);
    }

    throw new Error(t("Facebook did not finish processing this reel within 5 minutes."));
  };

  /**
   * Same shape again, against the story container instead. A photo story reports
   * ready on the first read; only a video story actually waits.
   */
  const waitForFacebookStory = async (containerId: string, mediaType: "image" | "video"): Promise<void> => {
    const startedAt = Date.now();

    while (Date.now() - startedAt < POLL_TIMEOUT_MS) {
      const res: any = await fetchFacebookStoryStatus({
        workspace_id: workspaceId,
        container_id: containerId,
        media_type: mediaType === "video" ? "video" : "photo",
      }).unwrap();

      const status = res?.video_status;
      if (status === "ready") return;
      if (status === "error") throw new Error(t("Facebook could not process this media."));

      const elapsed = Math.round((Date.now() - startedAt) / 1000);
      setStage(`${t("Facebook is processing your story…")} (${elapsed}s)`);
      await sleep(POLL_INTERVAL_MS);
    }

    throw new Error(t("Facebook did not finish processing this story within 5 minutes."));
  };

  type UploadedItem = { url: string; type: "image" | "video"; alt_text?: string; user_tags?: PeopleTag[] };

  const uploadAll = async (): Promise<UploadedItem[]> => {
    const uploaded: UploadedItem[] = [];

    for (const [i, item] of media.entries()) {
      setStage(media.length > 1 ? `${t("Uploading media")} ${i + 1}/${media.length}…` : t("Uploading media…"));

      uploaded.push({
        url: await uploadMedia(item.file),
        type: item.isVideo ? "video" : "image",
        alt_text: item.altText.trim() || undefined,
        user_tags: item.tags.length ? item.tags : undefined,
      });
    }

    return uploaded;
  };

  /** The fields that describe the post rather than one photo, shared by every path. */
  const postFields = () => ({
    collaborators: collaborators.length ? collaborators : undefined,
    location_id: location?.id,
    is_paid_partnership: isPaidPartnership || undefined,
    is_ai_generated: isAiGenerated || undefined,
  });

  const thumbOffsetMs = () => {
    const seconds = Number(thumbSeconds);
    return Number.isFinite(seconds) && seconds > 0 ? Math.round(seconds * 1000) : undefined;
  };

  const publishToInstagram = async (uploaded: UploadedItem[], trimmedCaption?: string) => {
    const single = uploaded[0];

    let coverUrl: string | undefined;
    if (cover && (isReel || single.type === "video")) {
      setStage(t("Uploading cover…"));
      coverUrl = await uploadMedia(cover.file);
    }

    if (scheduleOn) {
      setStage(t("Scheduling to Instagram…"));
      await schedulePost({
        workspace_id: workspaceId,
        mode,
        items: uploaded,
        caption: trimmedCaption,
        scheduled_at: new Date(scheduleAt).toISOString(),
        share_to_feed: isReel ? shareToFeed : true,
        cover_url: coverUrl,
        thumb_offset: coverUrl ? undefined : thumbOffsetMs(),
        location_name: location?.name,
        ...postFields(),
      }).unwrap();
      return;
    }

    if (isStory) {
      setStage(t("Sending to Instagram…"));
      const started: any = await startStory({
        workspace_id: workspaceId,
        ...(single.type === "video" ? { video_url: single.url } : { image_url: single.url }),
        user_tags: single.user_tags,
      }).unwrap();

      if (!started?.container_id) throw new Error(t("Instagram did not return an upload id."));
      await waitForContainer(started.container_id, t("Instagram is processing your story…"));

      setStage(t("Publishing to Instagram…"));
      await publishContainer({ workspace_id: workspaceId, container_id: started.container_id }).unwrap();
    } else if (uploaded.length > 1) {
      setStage(t("Sending to Instagram…"));
      const started: any = await startCarousel({ workspace_id: workspaceId, items: uploaded }).unwrap();

      const children: string[] = started?.children || [];
      if (children.length !== uploaded.length) throw new Error(t("Instagram did not accept every item."));

      for (const [i, child] of children.entries()) {
        await waitForContainer(child, `${t("Instagram is processing item")} ${i + 1}/${children.length}…`);
      }

      setStage(t("Assembling your Instagram carousel…"));
      const parent: any = await finalizeCarousel({
        workspace_id: workspaceId,
        children,
        caption: trimmedCaption,
        ...postFields(),
      }).unwrap();

      if (!parent?.container_id) throw new Error(t("Instagram did not return an upload id."));
      await waitForContainer(parent.container_id, t("Instagram is finishing your post…"));

      setStage(t("Publishing to Instagram…"));
      await publishContainer({ workspace_id: workspaceId, container_id: parent.container_id }).unwrap();
    } else if (single.type === "video") {
      // Instagram has no separate feed video: a standalone video is a reel, and on
      // the Posts page it is shared to the feed so it lands where the user expects.
      setStage(t("Sending to Instagram…"));
      const started: any = await startReel({
        workspace_id: workspaceId,
        video_url: single.url,
        caption: trimmedCaption,
        cover_url: coverUrl,
        thumb_offset: coverUrl ? undefined : thumbOffsetMs(),
        share_to_feed: isReel ? shareToFeed : true,
        user_tags: single.user_tags,
        ...postFields(),
      }).unwrap();

      if (!started?.container_id) throw new Error(t("Instagram did not return an upload id."));
      await waitForContainer(started.container_id, t("Instagram is processing your video…"));

      setStage(t("Publishing to Instagram…"));
      await publishContainer({ workspace_id: workspaceId, container_id: started.container_id }).unwrap();
    } else {
      setStage(t("Publishing to Instagram…"));
      await publishImage({
        workspace_id: workspaceId,
        image_url: single.url,
        caption: trimmedCaption,
        alt_text: single.alt_text,
        user_tags: single.user_tags,
        ...postFields(),
      }).unwrap();
    }
  };

  /**
   * A post publishes in one call — Facebook has no container to poll. A reel or
   * a story is three calls, the same shape as Instagram's, because Facebook
   * re-encodes a video and that can outlive how long this request should stay
   * open; a photo story still goes through the same shape so the two share code,
   * even though its own "poll" resolves on the first read.
   */
  const publishToFacebook = async (uploaded: UploadedItem[], trimmedCaption?: string) => {
    const items = uploaded.map((item) => ({ url: item.url, type: item.type }));

    if (scheduleOn) {
      setStage(t("Scheduling to Facebook…"));
      await scheduleFacebookPostMutation({
        workspace_id: workspaceId,
        page_id: facebookPageId,
        mode,
        items,
        caption: trimmedCaption,
        scheduled_at: new Date(scheduleAt).toISOString(),
      }).unwrap();
      return;
    }

    if (mode === "reel") {
      setStage(t("Sending to Facebook…"));
      const started: any = await startFacebookReelMutation({
        workspace_id: workspaceId,
        page_id: facebookPageId,
        video_url: items[0]?.url,
      }).unwrap();

      if (!started?.video_id) throw new Error(t("Facebook did not return an upload id."));
      await waitForFacebookReel(started.video_id);

      setStage(t("Publishing to Facebook…"));
      await finishFacebookReelMutation({
        workspace_id: workspaceId,
        page_id: facebookPageId,
        video_id: started.video_id,
        caption: trimmedCaption,
      }).unwrap();
      return;
    }

    if (mode === "story") {
      const single = items[0];
      setStage(t("Sending to Facebook…"));
      const started: any = await startFacebookStoryMutation({
        workspace_id: workspaceId,
        page_id: facebookPageId,
        ...(single?.type === "video" ? { video_url: single.url } : { image_url: single?.url }),
      }).unwrap();

      if (!started?.container_id) throw new Error(t("Facebook did not return an upload id."));
      await waitForFacebookStory(started.container_id, started.media_type === "video" ? "video" : "image");

      setStage(t("Publishing to Facebook…"));
      await finishFacebookStoryMutation({
        workspace_id: workspaceId,
        page_id: facebookPageId,
        container_id: started.container_id,
        media_type: started.media_type,
      }).unwrap();
      return;
    }

    setStage(t("Publishing to Facebook…"));
    await publishFacebookPostMutation({
      workspace_id: workspaceId,
      page_id: facebookPageId,
      items,
      caption: trimmedCaption,
    }).unwrap();
  };

  const describePublishError = (err: any, fallback: string) => {
    // The backend already resolves Meta's error into something readable; using
    // err.message here would replace it with "Request failed".
    const data = err?.data;
    const detail = data?.meta_error?.code ? ` (Meta code ${data.meta_error.code})` : "";
    const reason = data?.error || data?.message || err?.message || fallback;
    return `${reason}${detail}`;
  };

  const handleSubmit = async () => {
    if (!hasContent || !workspaceId) return;

    if (!hasTarget) {
      toast.error(t("Choose at least one place to post to."));
      return;
    }

    if (fbRejectsSelection) {
      toast.error(t("Facebook posts with more than one item can only contain photos."));
      return;
    }

    if (scheduleOn && !scheduleAt) {
      toast.error(t("Pick the date and time to publish."));
      return;
    }

    const wantInstagram = !canOfferFacebook || postToInstagram;
    const wantFacebook = canOfferFacebook && postToFacebook;

    setIsPublishing(true);
    const results: { platform: "Instagram" | "Facebook"; ok: boolean; error?: string }[] = [];

    try {
      const uploaded = await uploadAll();
      const trimmedCaption = caption.trim() || undefined;

      if (wantInstagram) {
        try {
          await publishToInstagram(uploaded, trimmedCaption);
          results.push({ platform: "Instagram", ok: true });
        } catch (err: any) {
          results.push({
            platform: "Instagram",
            ok: false,
            error: describePublishError(err, t("Failed to publish to Instagram.")),
          });
        }
      }

      if (wantFacebook) {
        try {
          await publishToFacebook(uploaded, trimmedCaption);
          results.push({ platform: "Facebook", ok: true });
        } catch (err: any) {
          results.push({
            platform: "Facebook",
            ok: false,
            error: describePublishError(err, t("Failed to publish to Facebook.")),
          });
        }
      }

      const succeeded = results.filter((r) => r.ok).map((r) => r.platform);
      const failed = results.filter((r) => !r.ok);

      if (succeeded.length === 1 && succeeded[0] === "Facebook" && !wantInstagram) {
        toast.success(
          scheduleOn
            ? `${t("Scheduled for")} ${new Date(scheduleAt).toLocaleString()}`
            : isStory
              ? t("Story published to Facebook.")
              : isReel
                ? t("Reel published to Facebook.")
                : t("Posted to Facebook.")
        );
      } else if (succeeded.length === 1 && succeeded[0] === "Instagram" && !wantFacebook) {
        // Every existing single-platform page only ever reaches this branch, so the
        // wording stays exactly what it always was.
        toast.success(
          scheduleOn
            ? `${t("Scheduled for")} ${new Date(scheduleAt).toLocaleString()}`
            : isStory
              ? t("Story published to Instagram.")
              : isReel
                ? t("Reel published to Instagram.")
                : t("Posted to Instagram.")
        );
      } else if (succeeded.length) {
        const verb = scheduleOn ? t("Scheduled for") : t("Posted to");
        const suffix = scheduleOn ? ` ${new Date(scheduleAt).toLocaleString()}` : "";
        toast.success(`${verb} ${succeeded.join(` ${t("and")} `)}${suffix}.`);
      }

      failed.forEach((r) => toast.error(`${r.platform}: ${r.error}`));

      if (succeeded.length) {
        onOpenChange(false);
        onPublished?.();
      }
    } catch (err: any) {
      // Nothing platform-specific ran yet — this is an upload failure.
      toast.error(err?.data?.error || err?.message || t("Failed to publish."));
    } finally {
      setIsPublishing(false);
      setStage("");
    }
  };

  const igBlocked = eligibility && eligibility.can_publish === false;
  const fbBlocked = canOfferFacebook && fbEligibility && fbEligibility.can_publish === false;
  // Instagram's own gating only matters while Instagram is actually a target —
  // unchecking it (Facebook-only) must not keep the composer disabled. On the
  // Facebook composer the Page is the only target, so its own gating is the gate.
  const blocked = isFacebookOnly ? !!fbBlocked : (!canOfferFacebook || postToInstagram) && igBlocked;
  // Eligibility answers 200 with a reason rather than an error, so the composer
  // says what to do about it instead of repeating "not connected".
  const blockedReason = isFacebookOnly
    ? fbEligibility?.reason === "NO_ACTIVE_PAGE"
      ? t("This Facebook connection has no active Page. Reconnect Facebook and choose a Page to publish to.")
      : fbEligibility?.error || t("Connect a Facebook Page before publishing.")
    : eligibility?.error;
  const quota = eligibility?.quota;
  const username = eligibility?.username || t("Instagram Business account");
  const avatarUrl = eligibility?.profile_picture_url || null;
  const canTagLocation = eligibility?.features?.location_search === true;
  const singleVideoInPost = mode === "post" && media.length === 1 && media[0]?.isVideo;
  const hasVideo = media.some((item) => item.isVideo);
  const activeIndex = media.findIndex((item) => item.id === activeItemId);
  const activeItem = activeIndex >= 0 ? media[activeIndex] : null;
  // Facebook rejects a multi-item post that mixes in video — photos only past one item.
  const fbRejectsSelection = postToFacebook && media.length > 1 && hasVideo;
  const hasTarget = !canOfferFacebook || postToInstagram || postToFacebook;
  // A Page post can be words alone — Instagram has no such thing, and a reel or a
  // story is media by definition on both.
  const allowsTextOnly = isFacebookOnly && mode === "post";
  const hasContent = media.length > 0 || (allowsTextOnly && caption.trim().length > 0);
  const canSubmit =
    hasContent && !!workspaceId && hasTarget && !blocked && !fbRejectsSelection && !isPublishing;

  const title = isReel ? t("Create reel") : isStory ? t("Create story") : t("Create post");
  const cardClass =
    "rounded-xl border border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) p-4";
  const headingClass = "text-sm font-semibold text-slate-800 dark:text-gray-100";
  const hintClass = "text-xs text-slate-500 dark:text-gray-400";

  // Radix's DialogHeader/DialogTitle throw outside a Dialog root, so the inline
  // pane renders a plain heading in their place.
  const composerContent = (
    <>
        {inline ? (
          <div className="shrink-0 px-6 py-4 border-b border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--card-color)">
            <h2 className="text-xl font-bold text-slate-800 dark:text-gray-100">{title}</h2>
          </div>
        ) : (
          <DialogHeader className="shrink-0 px-6 py-4 border-b border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--card-color)">
            <DialogTitle className="text-xl font-bold text-slate-800 dark:text-gray-100">{title}</DialogTitle>
            <DialogDescription className="sr-only">
              {isFacebookOnly
                ? isReel
                  ? t("Publish a reel to the connected Facebook Page.")
                  : isStory
                    ? t("Publish a story to the connected Facebook Page.")
                    : t("Publish a photo, video or album to the connected Facebook Page.")
                : isReel
                  ? t("Publish a reel to the connected Instagram Business account.")
                  : isStory
                    ? t("Publish a story to the connected Instagram Business account.")
                    : t("Publish a photo, video or carousel to the connected Instagram Business account.")}
            </DialogDescription>
          </DialogHeader>
        )}

        <div className={`flex-1 min-h-0 grid grid-cols-1 overflow-y-auto lg:overflow-hidden ${inline ? "lg:grid-cols-[minmax(420px,480px)_minmax(0,1fr)]" : "lg:grid-cols-[420px_minmax(0,1fr)]"}`}>
          {/* Left: the composer, as a stack of cards like Business Suite */}
          <div className="lg:h-full lg:overflow-y-auto custom-scrollbar p-4 space-y-3 bg-slate-50 dark:bg-(--page-body-bg) lg:border-e border-slate-200 dark:border-(--card-border-color)">
            {(isFacebookOnly ? isCheckingFbEligibility && !fbEligibility : isCheckingEligibility && !eligibility) && (
              <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-gray-400 px-1">
                <Loader2 className="w-4 h-4 animate-spin" />
                {t("Checking account…")}
              </div>
            )}

            {blocked && (
              <div className="flex gap-2 rounded-xl border border-amber-200 bg-amber-50 dark:bg-amber-950/30 dark:border-amber-900 p-3">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <p className="text-sm text-amber-800 dark:text-amber-200">{blockedReason}</p>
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
                    href={isFacebookOnly ? "/facebook_campaigns" : "/instagram_campaigns"}
                    className="text-xs font-medium text-primary hover:underline"
                  >
                    {isFacebookOnly ? t("Create a Facebook campaign") : t("Create an Instagram campaign")}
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
              <h3 className={`${headingClass} mb-2.5`}>{t("Post to")}</h3>
              {!isFacebookOnly && (
                <div className="flex items-center gap-3 h-11 px-3 rounded-lg border border-slate-200 dark:border-(--card-border-color) bg-slate-50 dark:bg-(--page-body-bg)">
                  {canOfferFacebook && (
                    <input
                      type="checkbox"
                      checked={postToInstagram}
                      onChange={(e) => setPostToInstagram(e.target.checked)}
                      disabled={isPublishing}
                      aria-label={t("Post to Instagram")}
                      className="w-4 h-4 rounded border-slate-300 text-primary focus:ring-primary cursor-pointer shrink-0"
                    />
                  )}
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
                  {canOfferFacebook && (
                    <span className="ms-auto text-[10px] font-semibold uppercase tracking-wide text-slate-400 shrink-0">
                      {t("Instagram")}
                    </span>
                  )}
                </div>
              )}

              {canOfferFacebook && fbEligibility?.can_publish && (
                <div
                  className={`flex items-center gap-3 h-11 px-3 rounded-lg border border-slate-200 dark:border-(--card-border-color) bg-slate-50 dark:bg-(--page-body-bg) ${
                    isFacebookOnly ? "" : "mt-2"
                  }`}
                >
                  {/* On the Facebook composer the Page is the only target, so there
                      is nothing to tick — the row states where this is going. */}
                  {!isFacebookOnly && (
                    <input
                      type="checkbox"
                      checked={postToFacebook}
                      onChange={(e) => setPostToFacebook(e.target.checked)}
                      disabled={isPublishing}
                      aria-label={t("Post to Facebook")}
                      className="w-4 h-4 rounded border-slate-300 text-primary focus:ring-primary cursor-pointer shrink-0"
                    />
                  )}
                  <span className="w-7 h-7 rounded-full bg-[#1877F2] flex items-center justify-center shrink-0 overflow-hidden">
                    {facebookPageAvatar ? (
                      <Image
                        src={facebookPageAvatar}
                        alt={facebookPageName}
                        width={56}
                        height={56}
                        unoptimized
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-white text-[11px] font-bold">
                        {facebookPageName.charAt(0).toUpperCase()}
                      </span>
                    )}
                  </span>
                  <span className="text-sm font-medium text-slate-800 dark:text-gray-100 truncate">
                    {facebookPageName}
                  </span>
                  <span className="ms-auto text-[10px] font-semibold uppercase tracking-wide text-slate-400 shrink-0">
                    {t("Facebook")}
                  </span>
                </div>
              )}

              {/* One Page needs no choosing; several do, and the Pages API takes the
                  id on every call, so the pick travels with the publish itself. */}
              {canOfferFacebook && fbEligibility?.can_publish && facebookPages.length > 1 && (
                <select
                  value={facebookPageId || ""}
                  onChange={(event) => setChosenPageId(event.target.value)}
                  disabled={isPublishing}
                  aria-label={t("Facebook Page")}
                  className="w-full h-10 mt-2 px-3 rounded-lg text-sm border border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--page-body-bg) text-slate-800 dark:text-gray-100 cursor-pointer"
                >
                  {facebookPages.map((page) => (
                    <option key={page.page_id} value={page.page_id}>
                      {page.page_name || page.page_id}
                    </option>
                  ))}
                </select>
              )}

              {canOfferFacebook && isCheckingFbEligibility && !fbEligibility && (
                <p className="text-xs text-slate-500 dark:text-gray-400 mt-2 flex items-center gap-1.5">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  {t("Checking Facebook Page…")}
                </p>
              )}

              {postToFacebook && media.length > 1 && hasVideo && (
                <p className="flex items-start gap-1.5 text-xs text-amber-700 dark:text-amber-400 mt-2">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-px" />
                  {isFacebookOnly
                    ? t("A Facebook post with more than one item can only contain photos — remove the video to continue.")
                    : t("Facebook posts with more than one item can only contain photos — uncheck Facebook or remove the video to continue.")}
                </p>
              )}
            </div>

            <div className={cardClass}>
              <h3 className={headingClass}>{t("Media")}</h3>
              <p className={`${hintClass} mt-1 mb-3`}>
                {isReel
                  ? t("Share a video. MP4 or MOV.")
                  : isStory
                    ? t("Share a photo or video. It disappears after 24 hours.")
                    : isFacebookOnly
                      ? t("Share photos and videos. Facebook posts can't exceed 10 items.")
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
                      className={`group relative aspect-square rounded-lg overflow-hidden border bg-slate-100 dark:bg-(--page-body-bg) ${
                        item.id === activeItemId
                          ? "border-primary ring-2 ring-primary/30"
                          : "border-slate-200 dark:border-(--card-border-color)"
                      }`}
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

                      <div className="absolute inset-x-0 bottom-0 hidden group-hover:flex items-center justify-between bg-black/45 px-0.5 py-0.5">
                        {media.length > 1 ? (
                          <button
                            type="button"
                            onClick={() => moveItem(index, index - 1)}
                            disabled={index === 0 || isPublishing}
                            aria-label={t("Move left")}
                            className="text-white disabled:opacity-30 cursor-pointer"
                          >
                            <ChevronLeft className="w-3.5 h-3.5" />
                          </button>
                        ) : (
                          <span />
                        )}

                        {isFacebookOnly ? (
                          <span />
                        ) : (
                          <button
                            type="button"
                            onClick={() => setActiveItemId(item.id === activeItemId ? null : item.id)}
                            disabled={isPublishing}
                            aria-label={t("Edit details")}
                            title={t("Alt text and tagged people")}
                            className="text-white disabled:opacity-30 cursor-pointer"
                          >
                            <Pencil className="w-3 h-3" />
                          </button>
                        )}

                        {media.length > 1 ? (
                          <button
                            type="button"
                            onClick={() => moveItem(index, index + 1)}
                            disabled={index === media.length - 1 || isPublishing}
                            aria-label={t("Move right")}
                            className="text-white disabled:opacity-30 cursor-pointer"
                          >
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        ) : (
                          <span />
                        )}
                      </div>

                      {(item.altText || item.tags.length > 0) && (
                        <span className="absolute bottom-1 left-1 text-[9px] font-medium text-white bg-black/60 rounded px-1">
                          {item.tags.length ? `@${item.tags.length}` : t("ALT")}
                        </span>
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
                <p className={`flex items-start gap-1.5 ${hintClass} mt-2.5`}>
                  <Info className="w-3.5 h-3.5 shrink-0 mt-px" />
                  {isFacebookOnly
                    ? t("Published as one post with several photos. Drag to change the order they appear in.")
                    : t("Published as a carousel. Drag to change the order they are swiped through.")}
                </p>
              )}

              {singleVideoInPost && !isFacebookOnly && (
                <p className={`flex items-start gap-1.5 ${hintClass} mt-2.5`}>
                  <Info className="w-3.5 h-3.5 shrink-0 mt-px" />
                  {t("A single video is published as a reel and shared to your feed — that is how Instagram handles feed video.")}
                </p>
              )}

              {activeItem && !isFacebookOnly && (
                <InstagramMediaItemEditor
                  url={activeItem.url}
                  isVideo={activeItem.isVideo}
                  index={activeIndex}
                  total={media.length}
                  altText={activeItem.altText}
                  tags={activeItem.tags}
                  disabled={isPublishing}
                  onAltTextChange={(next) => updateItem(activeItem.id, { altText: next })}
                  onTagsChange={(next) => updateItem(activeItem.id, { tags: next })}
                  onClose={() => setActiveItemId(null)}
                />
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
                <h3 className={`${headingClass} mb-2.5`}>{isReel ? t("Reel details") : t("Post details")}</h3>

                {/* The shared Textarea caps itself at max-h-25, which would crush a
                    2200 character caption into four visible lines. */}
                <Textarea
                  id="ig-caption"
                  ref={captionRef}
                  value={caption}
                  onChange={(e) => setCaption(e.target.value.slice(0, MAX_CAPTION))}
                  placeholder={isReel ? t("Let viewers know what your reel is about") : t("Write a caption…")}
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

            {/* Collaborators appear as co-authors on the post; Instagram rejects them
                on a story, so the card is hidden there, and the Pages API has no
                equivalent at all. */}
            {!isStory && !isFacebookOnly && (
              <div className={cardClass}>
                <h3 className={headingClass}>{t("Invite collaborators")}</h3>
                <p className={`${hintClass} mt-1 mb-3`}>
                  {t("Up to 3 accounts. They appear as co-authors once they accept.")}
                </p>

                {collaborators.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mb-2.5">
                    {collaborators.map((handle) => (
                      <span
                        key={handle}
                        className="inline-flex items-center gap-1 text-xs font-medium text-slate-700 dark:text-gray-200 bg-slate-100 dark:bg-(--page-body-bg) rounded-full ps-2.5 pe-1.5 py-1"
                      >
                        @{handle}
                        <button
                          type="button"
                          onClick={() => setCollaborators((prev) => prev.filter((item) => item !== handle))}
                          disabled={isPublishing}
                          aria-label={t("Remove")}
                          className="text-slate-400 hover:text-red-600 cursor-pointer disabled:opacity-50"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <Users className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                    <Input
                      value={collaboratorDraft}
                      onChange={(event) => setCollaboratorDraft(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter") {
                          event.preventDefault();
                          addCollaborator();
                        }
                      }}
                      placeholder={t("username")}
                      disabled={blocked || isPublishing || collaborators.length >= MAX_COLLABORATORS}
                      className="h-10 ps-9 bg-(--input-color) dark:bg-(--page-body-bg) border-slate-200 dark:border-(--card-border-color)"
                    />
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={addCollaborator}
                    disabled={!collaboratorDraft.trim() || isPublishing || collaborators.length >= MAX_COLLABORATORS}
                    className="h-10 rounded-lg cursor-pointer"
                  >
                    {t("Add")}
                  </Button>
                </div>
              </div>
            )}

            {/* Tagging a place needs Pages Search, which an Instagram Login token
                cannot reach — eligibility says so and the card stays hidden. */}
            {canTagLocation && !isStory && !isFacebookOnly && (
              <div className={cardClass}>
                <h3 className={`${headingClass} mb-2.5`}>{t("Add location")}</h3>
                <InstagramLocationPicker
                  workspaceId={workspaceId}
                  value={location}
                  disabled={blocked || isPublishing}
                  onChange={setLocation}
                />
              </div>
            )}

            {(isReel || (mode === "post" && hasVideo)) && !isFacebookOnly && (
              <div className={cardClass}>
                <h3 className={headingClass}>{t("Cover")}</h3>
                <p className={`${hintClass} mt-1 mb-3`}>{t("The still shown before the video plays. JPEG.")}</p>

                <div className="flex items-center gap-3">
                  {cover ? (
                    <div className="relative w-16 h-24 rounded-lg overflow-hidden border border-slate-200 dark:border-(--card-border-color)">
                      <Image
                        src={cover.url}
                        alt={t("Cover")}
                        width={160}
                        height={240}
                        unoptimized
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          URL.revokeObjectURL(cover.url);
                          setCover(null);
                        }}
                        disabled={isPublishing}
                        aria-label={t("Remove")}
                        className="absolute top-1 right-1 w-4.5 h-4.5 rounded-full bg-black/60 hover:bg-red-600 text-white flex items-center justify-center cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ) : null}

                  <div className="min-w-0 flex-1 space-y-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => coverInputRef.current?.click()}
                      disabled={blocked || isPublishing}
                      className="h-10 rounded-lg cursor-pointer"
                    >
                      {cover ? t("Replace cover") : t("Upload cover")}
                    </Button>

                    {/* cover_url wins over thumb_offset at Meta's end, so the frame
                        picker is only useful while no cover image is chosen. */}
                    {!cover && (
                      <div className="flex items-center gap-2">
                        <Input
                          type="number"
                          min={0}
                          step={0.5}
                          value={thumbSeconds}
                          onChange={(event) => setThumbSeconds(event.target.value)}
                          placeholder="0"
                          disabled={blocked || isPublishing}
                          className="h-9 w-24 bg-(--input-color) dark:bg-(--page-body-bg) border-slate-200 dark:border-(--card-border-color)"
                        />
                        <span className={hintClass}>{t("or use the frame at this second")}</span>
                      </div>
                    )}
                  </div>
                </div>

                <input
                  ref={coverInputRef}
                  type="file"
                  accept="image/jpeg"
                  hidden
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    event.target.value = "";
                    if (!file) return;

                    if (!IMAGE_TYPES.includes(file.type)) {
                      toast.error(t("The cover must be a JPEG image."));
                      return;
                    }

                    if (cover) URL.revokeObjectURL(cover.url);
                    setCover({ file, url: URL.createObjectURL(file) });
                  }}
                />
              </div>
            )}

            {isReel && !isFacebookOnly && (
              <div className={`${cardClass} flex items-center gap-3`}>
                <div className="min-w-0 flex-1">
                  <p className={headingClass}>{t("Share to feed")}</p>
                  <p className={`${hintClass} mt-0.5`}>{t("Also show this reel on your profile grid.")}</p>
                </div>
                <Switch
                  checked={shareToFeed}
                  onCheckedChange={setShareToFeed}
                  disabled={blocked || isPublishing}
                  aria-label={t("Share to feed")}
                />
              </div>
            )}

            {!isStory && !isFacebookOnly && (
              <div className={`${cardClass} space-y-3`}>
                <h3 className={headingClass}>{t("Labels")}</h3>

                <div className="flex items-center gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-slate-800 dark:text-gray-100">{t("Paid partnership")}</p>
                    <p className={`${hintClass} mt-0.5`}>{t("Shows the paid partnership label on the post.")}</p>
                  </div>
                  <Switch
                    checked={isPaidPartnership}
                    onCheckedChange={setIsPaidPartnership}
                    disabled={blocked || isPublishing}
                    aria-label={t("Paid partnership")}
                  />
                </div>

                <div className="flex items-center gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-1.5 text-sm text-slate-800 dark:text-gray-100">
                      <Sparkles className="w-3.5 h-3.5 text-slate-400" />
                      {t("AI generated content")}
                    </p>
                    <p className={`${hintClass} mt-0.5`}>{t("Declares that this media was made with AI.")}</p>
                  </div>
                  <Switch
                    checked={isAiGenerated}
                    onCheckedChange={setIsAiGenerated}
                    disabled={blocked || isPublishing}
                    aria-label={t("AI generated content")}
                  />
                </div>
              </div>
            )}

            <div className={cardClass}>
              <div className="flex items-center gap-3">
                <div className="min-w-0 flex-1">
                  <h3 className={`flex items-center gap-1.5 ${headingClass}`}>
                    <CalendarClock className="w-4 h-4 text-slate-400" />
                    {t("Schedule")}
                  </h3>
                  <p className={`${hintClass} mt-0.5`}>{t("Set date and time")}</p>
                </div>
                <Switch
                  checked={scheduleOn}
                  onCheckedChange={(next) => {
                    setScheduleOn(next);
                    // An hour out is the default that needs one edit rather than four.
                    if (next && !scheduleAt) setScheduleAt(toLocalInputValue(new Date(Date.now() + 60 * 60_000)));
                  }}
                  disabled={blocked || isPublishing}
                  aria-label={t("Schedule")}
                />
              </div>

              {scheduleOn && (
                <>
                  <Input
                    type="datetime-local"
                    value={scheduleAt}
                    min={toLocalInputValue(new Date())}
                    onChange={(event) => setScheduleAt(event.target.value)}
                    disabled={blocked || isPublishing}
                    className="mt-3 h-11 bg-(--input-color) dark:bg-(--page-body-bg) border-slate-200 dark:border-(--card-border-color)"
                  />
                  <p className={`flex items-start gap-1.5 ${hintClass} mt-2`}>
                    <Info className="w-3.5 h-3.5 shrink-0 mt-px" />
                    {isFacebookOnly
                      ? t("Uses your device's time zone. Wapzio publishes it at that moment.")
                      : t("Uses your device's time zone. Wapzio publishes it — Instagram's API cannot schedule.")}
                  </p>
                </>
              )}
            </div>
          </div>

          {/* Right: live preview, as Business Suite shows alongside the composer */}
          <div className="min-h-100 lg:min-h-0 lg:h-full">
            <InstagramComposerPreview
              mode={mode}
              media={media.map(({ id, url, isVideo }) => ({ id, url, isVideo }))}
              caption={caption}
              username={username}
              avatarUrl={avatarUrl}
              locationName={location?.name}
              collaborators={collaborators}
              isPaidPartnership={isPaidPartnership}
              showInstagram={!isFacebookOnly}
              facebook={
                isFacebookOnly || (postToFacebook && fbEligibility?.can_publish)
                  ? { pageName: facebookPageName, pageAvatarUrl: facebookPageAvatar }
                  : undefined
              }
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
            {!inline && (
              <Button
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isPublishing}
                className="h-10 rounded-lg cursor-pointer"
              >
                {t("Cancel")}
              </Button>
            )}
            <Button
              onClick={handleSubmit}
              disabled={!canSubmit}
              className="h-10 rounded-lg bg-primary text-white font-medium cursor-pointer gap-2 px-6"
            >
              {isPublishing ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : scheduleOn ? (
                <CalendarClock className="w-4 h-4" />
              ) : (
                <Send className="w-4 h-4" />
              )}
              {isPublishing
                ? scheduleOn
                  ? t("Scheduling…")
                  : t("Publishing…")
                : scheduleOn
                  ? t("Schedule")
                  : t("Publish")}
            </Button>
          </div>
        </div>
    </>
  );

  if (inline) {
    return (
      <div className="h-full min-h-[560px] flex flex-col overflow-hidden rounded-xl border border-slate-200 dark:border-(--card-border-color) shadow-xs bg-(--page-body-bg) dark:bg-(--dark-body)">
        {composerContent}
      </div>
    );
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !isPublishing && onOpenChange(next)}>
      <DialogContent
        // Radix focuses the first control on open, which put a focus ring on the tip's
        // dismiss button before the user had touched anything. The focus trap stays.
        onOpenAutoFocus={(event) => event.preventDefault()}
        className="w-[97vw] max-w-[1180px]! h-[92vh] p-0! gap-0 flex flex-col overflow-hidden bg-(--page-body-bg) dark:bg-(--dark-body) border-slate-200 dark:border-(--card-border-color)"
      >
        {composerContent}
      </DialogContent>
    </Dialog>
  );
};

export default CreateInstagramMediaModal;
