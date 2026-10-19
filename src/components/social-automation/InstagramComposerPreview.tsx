"use client";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/src/elements/ui/select";
import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Copy,
  Heart,
  ImageIcon,
  MessageCircle,
  Monitor,
  MoreHorizontal,
  Music2,
  Play,
  Send,
  Share2,
  Smartphone,
  ThumbsUp,
} from "lucide-react";
import Image from "next/image";
import React, { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

export type ComposerMedia = { id: string; url: string; isVideo: boolean };
export type ComposerMode = "post" | "reel" | "story";

/** Which surface the preview imitates — Instagram's own, or the Facebook Page feed
 * when the composer is also cross-posting there. */
type Surface = "feed" | "grid" | "reel" | "story" | "facebook-feed" | "facebook-reel" | "facebook-story";

interface InstagramComposerPreviewProps {
  mode: ComposerMode;
  media: ComposerMedia[];
  caption: string;
  username: string;
  avatarUrl?: string | null;
  locationName?: string;
  collaborators?: string[];
  isPaidPartnership?: boolean;
  /** Present only while the composer is also posting to a connected Facebook Page. */
  facebook?: { pageName: string; pageAvatarUrl?: string | null };
  /** False on the Facebook composer, where Instagram is not a target and its own
      surfaces would be previewing a post that is never made. */
  showInstagram?: boolean;
}

const Avatar: React.FC<{ url?: string | null; username: string; size: number }> = ({ url, username, size }) => {
  const [failed, setFailed] = useState(false);

  // A Business account always has a picture, but the URL is a signed CDN link that
  // expires — falling back to the initial keeps the row from collapsing when it does.
  if (!url || failed) {
    return (
      <span
        style={{ width: size, height: size }}
        className="rounded-full bg-linear-to-tr from-amber-500 via-pink-600 to-purple-600 flex items-center justify-center shrink-0 text-white font-semibold"
      >
        <span style={{ fontSize: size * 0.42 }}>{(username || "?").charAt(0).toUpperCase()}</span>
      </span>
    );
  }

  return (
    <span
      style={{ width: size, height: size }}
      className="rounded-full p-[2px] bg-linear-to-tr from-amber-500 via-pink-600 to-purple-600 shrink-0 block"
    >
      <Image
        src={url}
        alt={username}
        width={size * 2}
        height={size * 2}
        unoptimized
        onError={() => setFailed(true)}
        className="w-full h-full rounded-full object-cover border-2 border-white dark:border-(--card-color)"
      />
    </span>
  );
};

/** One media slot with the carousel controls Instagram itself shows when there is more than one. */
const MediaStage: React.FC<{
  media: ComposerMedia[];
  index: number;
  onIndexChange: (next: number) => void;
  aspect: string;
  contain?: boolean;
}> = ({ media, index, onIndexChange, aspect, contain }) => {
  const { t } = useTranslation();
  const current = media[index];

  return (
    <div className={`relative w-full ${aspect} bg-slate-100 dark:bg-(--page-body-bg) overflow-hidden`}>
      {current ? (
        current.isVideo ? (
          <video
            key={current.id}
            src={current.url}
            className={`w-full h-full ${contain ? "object-contain" : "object-cover"}`}
            muted
            playsInline
            loop
            autoPlay
          />
        ) : (
          <Image
            key={current.id}
            src={current.url}
            alt={t("Post preview")}
            width={1080}
            height={1080}
            unoptimized
            className={`w-full h-full ${contain ? "object-contain" : "object-cover"}`}
          />
        )
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-slate-300 dark:text-slate-600">
          <ImageIcon className="w-10 h-10" strokeWidth={1.5} />
          <span className="text-xs">{t("Your media appears here")}</span>
        </div>
      )}

      {media.length > 1 && (
        <>
          <span className="absolute top-2.5 right-2.5 text-[11px] font-medium text-white bg-black/60 rounded-full px-2 py-0.5">
            {index + 1}/{media.length}
          </span>

          <button
            type="button"
            aria-label={t("Previous")}
            onClick={() => onIndexChange((index - 1 + media.length) % media.length)}
            className="absolute left-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white/85 hover:bg-white text-slate-700 flex items-center justify-center shadow-sm cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            aria-label={t("Next")}
            onClick={() => onIndexChange((index + 1) % media.length)}
            className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white/85 hover:bg-white text-slate-700 flex items-center justify-center shadow-sm cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </>
      )}
    </div>
  );
};

const CaptionText: React.FC<{ caption: string; username: string }> = ({ caption, username }) => {
  const { t } = useTranslation();

  // Instagram renders hashtags and mentions as links; showing them plain would make
  // the preview read differently from the published post.
  const parts = useMemo(() => caption.split(/(\s+)/), [caption]);

  if (!caption.trim()) {
    return <span className="text-slate-400">{t("Your caption appears here")}</span>;
  }

  return (
    <span className="whitespace-pre-wrap break-words">
      <span className="font-semibold text-slate-800 dark:text-gray-100 me-1.5">{username}</span>
      {parts.map((part, i) =>
        /^[#@][\w.]+$/.test(part) ? (
          <span key={i} className="text-sky-600 dark:text-sky-400">
            {part}
          </span>
        ) : (
          <React.Fragment key={i}>{part}</React.Fragment>
        )
      )}
    </span>
  );
};

const InstagramComposerPreview: React.FC<InstagramComposerPreviewProps> = ({
  mode,
  media,
  caption,
  username,
  avatarUrl,
  locationName,
  collaborators = [],
  isPaidPartnership,
  facebook,
  showInstagram = true,
}) => {
  const { t } = useTranslation();

  // Hiding Instagram leaves nothing to show until the Page is known, so the
  // Instagram surfaces stand in until `facebook` arrives rather than rendering a
  // preview pane with no options at all.
  const withInstagram = showInstagram || !facebook;

  const surfaces: { value: Surface; label: string }[] =
    mode === "story"
      ? [
          ...(facebook ? [{ value: "facebook-story" as const, label: t("Facebook Story preview") }] : []),
          ...(withInstagram ? [{ value: "story" as const, label: t("Instagram Story preview") }] : []),
        ]
      : mode === "reel"
        ? [
            ...(facebook ? [{ value: "facebook-reel" as const, label: t("Facebook Reel preview") }] : []),
            ...(withInstagram
              ? [
                  { value: "reel" as const, label: t("Instagram Reel preview") },
                  { value: "grid" as const, label: t("Profile grid preview") },
                ]
              : []),
          ]
        : [
            ...(facebook ? [{ value: "facebook-feed" as const, label: t("Facebook Feed preview") }] : []),
            ...(withInstagram
              ? [
                  { value: "feed" as const, label: t("Instagram Feed preview") },
                  { value: "grid" as const, label: t("Profile grid preview") },
                ]
              : []),
          ];

  const [chosenSurface, setChosenSurface] = useState<Surface | null>(null);
  const [device, setDevice] = useState<"mobile" | "desktop">("mobile");
  const [index, setIndex] = useState(0);

  // The Reels, Stories and Posts pages mount the same component, so a surface that
  // the current mode does not offer falls back to that mode's first one instead of
  // being corrected after the fact by an effect.
  const surface = surfaces.some((item) => item.value === chosenSurface)
    ? (chosenSurface as Surface)
    : surfaces[0].value;

  // Removing the item being shown would otherwise leave the stage blank until the
  // next click.
  const safeIndex = Math.min(index, Math.max(0, media.length - 1));

  const isVertical =
    surface === "reel" || surface === "facebook-reel" || surface === "story" || surface === "facebook-story";
  const frameWidth = isVertical ? (device === "mobile" ? 300 : 340) : device === "mobile" ? 360 : 460;

  const feed = (
    <div className="bg-white dark:bg-(--card-color) border border-slate-200 dark:border-(--card-border-color) rounded-xl overflow-hidden shadow-sm">
      <div className="flex items-center gap-2.5 px-3 py-2.5">
        <Avatar url={avatarUrl} username={username} size={34} />
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-semibold text-slate-800 dark:text-gray-100 truncate">
            {username}
            {/* Instagram credits a collaborator in the byline itself, not below it. */}
            {collaborators.length > 0 && (
              <span className="font-normal text-slate-500 dark:text-gray-400">
                {" "}
                {t("and")} {collaborators.map((handle) => `@${handle}`).join(", ")}
              </span>
            )}
          </p>
          <p className="text-[11px] text-slate-400 truncate">
            {locationName || t("Just now")}
          </p>
          {isPaidPartnership && (
            <p className="text-[10px] font-medium text-slate-500 dark:text-gray-400">
              {t("Paid partnership")}
            </p>
          )}
        </div>
        <MoreHorizontal className="w-4 h-4 text-slate-400 shrink-0" />
      </div>

      <MediaStage media={media} index={safeIndex} onIndexChange={setIndex} aspect="aspect-square" />

      {media.length > 1 && (
        <div className="flex items-center justify-center gap-1.5 pt-2.5">
          {media.map((item, i) => (
            <span
              key={item.id}
              className={`w-1.5 h-1.5 rounded-full transition-colors ${
                i === safeIndex ? "bg-sky-500" : "bg-slate-300 dark:bg-slate-600"
              }`}
            />
          ))}
        </div>
      )}

      <div className="flex items-center gap-4 px-3 pt-2.5 text-slate-700 dark:text-gray-300">
        <Heart className="w-5.5 h-5.5" strokeWidth={1.6} />
        <MessageCircle className="w-5.5 h-5.5" strokeWidth={1.6} />
        <Send className="w-5.5 h-5.5" strokeWidth={1.6} />
        <Bookmark className="w-5.5 h-5.5 ms-auto" strokeWidth={1.6} />
      </div>

      <p className="px-3 pt-2 pb-3 text-[13px] leading-relaxed text-slate-700 dark:text-gray-300">
        <CaptionText caption={caption} username={username} />
      </p>
    </div>
  );

  const facebookFeed = facebook ? (
    <div className="bg-white dark:bg-(--card-color) border border-slate-200 dark:border-(--card-border-color) rounded-xl overflow-hidden shadow-sm">
      <div className="flex items-center gap-2.5 px-3 py-2.5">
        <span className="w-9 h-9 rounded-full bg-[#1877F2] flex items-center justify-center shrink-0 overflow-hidden">
          {facebook.pageAvatarUrl ? (
            <Image
              src={facebook.pageAvatarUrl}
              alt={facebook.pageName}
              width={72}
              height={72}
              unoptimized
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="text-white text-sm font-bold">{facebook.pageName.charAt(0).toUpperCase()}</span>
          )}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-semibold text-slate-800 dark:text-gray-100 truncate">{facebook.pageName}</p>
          <p className="text-[11px] text-slate-400 truncate">{locationName || t("Just now")}</p>
        </div>
        <MoreHorizontal className="w-4 h-4 text-slate-400 shrink-0" />
      </div>

      {caption.trim() && (
        <p className="px-3 pb-2.5 text-[13px] leading-relaxed text-slate-700 dark:text-gray-300 whitespace-pre-wrap break-words">
          {caption}
        </p>
      )}

      <MediaStage media={media} index={safeIndex} onIndexChange={setIndex} aspect="aspect-square" />

      <div className="flex items-center justify-around px-2 py-1.5 border-t border-slate-100 dark:border-(--card-border-color) text-slate-500 dark:text-gray-400">
        <span className="flex items-center gap-1.5 text-[12px] font-medium px-3 py-1.5">
          <ThumbsUp className="w-4 h-4" strokeWidth={1.8} />
          {t("Like")}
        </span>
        <span className="flex items-center gap-1.5 text-[12px] font-medium px-3 py-1.5">
          <MessageCircle className="w-4 h-4" strokeWidth={1.8} />
          {t("Comment")}
        </span>
        <span className="flex items-center gap-1.5 text-[12px] font-medium px-3 py-1.5">
          <Share2 className="w-4 h-4" strokeWidth={1.8} />
          {t("Share")}
        </span>
      </div>
    </div>
  ) : null;

  const grid = (
    <div className="bg-white dark:bg-(--card-color) border border-slate-200 dark:border-(--card-border-color) rounded-xl overflow-hidden shadow-sm">
      <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-100 dark:border-(--card-border-color)">
        <Avatar url={avatarUrl} username={username} size={44} />
        <div className="min-w-0">
          <p className="text-sm font-semibold text-slate-800 dark:text-gray-100 truncate">{username}</p>
          <p className="text-[11px] text-slate-400">{t("How the post lands on your profile")}</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-0.5 p-0.5">
        <div className="relative aspect-square bg-slate-100 dark:bg-(--page-body-bg) overflow-hidden">
          {media[0] ? (
            media[0].isVideo ? (
              <video src={media[0].url} className="w-full h-full object-cover" muted playsInline />
            ) : (
              <Image
                src={media[0].url}
                alt={t("Post preview")}
                width={480}
                height={480}
                unoptimized
                className="w-full h-full object-cover"
              />
            )
          ) : (
            <div className="w-full h-full flex items-center justify-center text-slate-300 dark:text-slate-600">
              <ImageIcon className="w-6 h-6" strokeWidth={1.5} />
            </div>
          )}

          {media.length > 1 && <Copy className="absolute top-1.5 right-1.5 w-3.5 h-3.5 text-white drop-shadow" />}
          {media.length === 1 && media[0]?.isVideo && (
            <Play className="absolute top-1.5 right-1.5 w-3.5 h-3.5 text-white fill-white drop-shadow" />
          )}
        </div>

        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="aspect-square bg-slate-100 dark:bg-(--page-body-bg)" />
        ))}
      </div>
    </div>
  );

  const reel = (
    <div className="relative rounded-2xl overflow-hidden bg-black border border-slate-800 shadow-lg">
      <MediaStage media={media} index={safeIndex} onIndexChange={setIndex} aspect="aspect-9/16" contain />

      <div className="absolute inset-x-0 bottom-0 p-3 bg-linear-to-t from-black/80 to-transparent">
        <div className="flex items-center gap-2 mb-1.5">
          <Avatar url={avatarUrl} username={username} size={26} />
          <span className="text-xs font-semibold text-white truncate">{username}</span>
        </div>
        <p className="text-[11px] text-white/90 line-clamp-2 whitespace-pre-wrap break-words">
          {caption || t("Your caption appears here")}
        </p>
        <p className="flex items-center gap-1.5 text-[10px] text-white/70 mt-1.5">
          <Music2 className="w-3 h-3" />
          {t("Original audio")}
        </p>
      </div>

      <div className="absolute right-2.5 bottom-20 flex flex-col items-center gap-4 text-white">
        <Heart className="w-5 h-5" strokeWidth={1.8} />
        <MessageCircle className="w-5 h-5" strokeWidth={1.8} />
        <Send className="w-5 h-5" strokeWidth={1.8} />
      </div>
    </div>
  );

  const facebookReel = facebook ? (
    <div className="relative rounded-2xl overflow-hidden bg-black border border-slate-800 shadow-lg">
      <MediaStage media={media} index={safeIndex} onIndexChange={setIndex} aspect="aspect-9/16" contain />

      <div className="absolute inset-x-0 bottom-0 p-3 bg-linear-to-t from-black/80 to-transparent">
        <div className="flex items-center gap-2 mb-1.5">
          <span className="w-6.5 h-6.5 rounded-full bg-[#1877F2] flex items-center justify-center shrink-0 overflow-hidden">
            {facebook.pageAvatarUrl ? (
              <Image
                src={facebook.pageAvatarUrl}
                alt={facebook.pageName}
                width={52}
                height={52}
                unoptimized
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-white text-[10px] font-bold">{facebook.pageName.charAt(0).toUpperCase()}</span>
            )}
          </span>
          <span className="text-xs font-semibold text-white truncate">{facebook.pageName}</span>
        </div>
        <p className="text-[11px] text-white/90 line-clamp-2 whitespace-pre-wrap break-words">
          {caption || t("Your caption appears here")}
        </p>
      </div>

      <div className="absolute right-2.5 bottom-20 flex flex-col items-center gap-4 text-white">
        <ThumbsUp className="w-5 h-5" strokeWidth={1.8} />
        <MessageCircle className="w-5 h-5" strokeWidth={1.8} />
        <Share2 className="w-5 h-5" strokeWidth={1.8} />
      </div>
    </div>
  ) : null;

  const story = (
    <div className="relative rounded-2xl overflow-hidden bg-black border border-slate-800 shadow-lg">
      <MediaStage media={media} index={safeIndex} onIndexChange={setIndex} aspect="aspect-9/16" contain />

      <div className="absolute inset-x-0 top-0 p-2.5">
        <div className="h-0.5 rounded-full bg-white/35 overflow-hidden mb-2.5">
          <div className="h-full w-1/3 bg-white rounded-full" />
        </div>
        <div className="flex items-center gap-2">
          <Avatar url={avatarUrl} username={username} size={26} />
          <span className="text-xs font-semibold text-white truncate">{username}</span>
          <span className="text-[10px] text-white/70">{t("Just now")}</span>
        </div>
      </div>

      <p className="absolute inset-x-0 bottom-0 p-2.5 text-[10px] text-white/70 text-center bg-linear-to-t from-black/70 to-transparent">
        {t("Stories disappear after 24 hours")}
      </p>
    </div>
  );

  const facebookStory = facebook ? (
    <div className="relative rounded-2xl overflow-hidden bg-black border border-slate-800 shadow-lg">
      <MediaStage media={media} index={safeIndex} onIndexChange={setIndex} aspect="aspect-9/16" contain />

      <div className="absolute inset-x-0 top-0 p-2.5">
        <div className="h-0.5 rounded-full bg-white/35 overflow-hidden mb-2.5">
          <div className="h-full w-1/3 bg-white rounded-full" />
        </div>
        <div className="flex items-center gap-2">
          <span className="w-6.5 h-6.5 rounded-full bg-[#1877F2] flex items-center justify-center shrink-0 overflow-hidden">
            {facebook.pageAvatarUrl ? (
              <Image
                src={facebook.pageAvatarUrl}
                alt={facebook.pageName}
                width={52}
                height={52}
                unoptimized
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-white text-[10px] font-bold">{facebook.pageName.charAt(0).toUpperCase()}</span>
            )}
          </span>
          <span className="text-xs font-semibold text-white truncate">{facebook.pageName}</span>
          <span className="text-[10px] text-white/70">{t("Just now")}</span>
        </div>
      </div>

      <p className="absolute inset-x-0 bottom-0 p-2.5 text-[10px] text-white/70 text-center bg-linear-to-t from-black/70 to-transparent">
        {t("Stories disappear after 24 hours")}
      </p>
    </div>
  ) : null;

  const body =
    surface === "facebook-feed"
      ? facebookFeed
      : surface === "facebook-reel"
        ? facebookReel
        : surface === "facebook-story"
          ? facebookStory
          : surface === "grid"
            ? grid
            : surface === "reel"
              ? reel
              : surface === "story"
                ? story
                : feed;

  return (
    <div className="h-full flex flex-col bg-linear-to-br from-rose-50 via-slate-50 to-sky-50 dark:from-(--dark-body) dark:via-(--page-body-bg) dark:to-(--dark-body)">
      <div className="flex items-center gap-2 px-5 py-3.5 shrink-0">
        <Select value={surface} onValueChange={(value) => setChosenSurface(value as Surface)}>
          <SelectTrigger
            disabled={surfaces.length < 2}
            className="h-9 w-fit gap-2 bg-white dark:bg-(--card-color) border-slate-200 dark:border-(--card-border-color) rounded-lg text-sm font-medium shadow-sm disabled:opacity-100 cursor-pointer"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="bg-white dark:bg-(--card-color) border-slate-200 dark:border-(--card-border-color)">
            {surfaces.map((item) => (
              <SelectItem key={item.value} value={item.value} className="cursor-pointer text-sm">
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <div className="ms-auto flex items-center gap-1 p-1 rounded-lg bg-white dark:bg-(--card-color) border border-slate-200 dark:border-(--card-border-color) shadow-sm">
          {([
            { value: "desktop" as const, Icon: Monitor, label: t("Desktop") },
            { value: "mobile" as const, Icon: Smartphone, label: t("Mobile") },
          ]).map(({ value, Icon, label }) => (
            <button
              key={value}
              type="button"
              title={label}
              aria-label={label}
              aria-pressed={device === value}
              onClick={() => setDevice(value)}
              className={`w-8 h-7 rounded-md flex items-center justify-center transition-colors cursor-pointer ${
                device === value
                  ? "bg-slate-800 text-white dark:bg-primary"
                  : "text-slate-400 hover:text-slate-600 dark:hover:text-gray-200"
              }`}
            >
              <Icon className="w-4 h-4" />
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar px-5 pb-6">
        <div style={{ width: frameWidth }} className="mx-auto max-w-full transition-[width] duration-200">
          {body}
        </div>
      </div>
    </div>
  );
};

export default InstagramComposerPreview;
