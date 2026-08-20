"use client";

import { Button } from "@/src/elements/ui/button";
import { Input } from "@/src/elements/ui/input";
import { Textarea } from "@/src/elements/ui/textarea";
import { AtSign, Info, X } from "lucide-react";
import Image from "next/image";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";

export type PeopleTag = { username: string; x: number; y: number };

// Instagram's own ceilings for what a single photo can carry.
const MAX_ALT_TEXT = 1000;
const MAX_TAGS = 20;

interface InstagramMediaItemEditorProps {
  url: string;
  isVideo: boolean;
  index: number;
  total: number;
  altText: string;
  tags: PeopleTag[];
  disabled?: boolean;
  onAltTextChange: (next: string) => void;
  onTagsChange: (next: PeopleTag[]) => void;
  onClose: () => void;
}

/**
 * The per-photo half of the composer: alt text and people tags belong to one image
 * rather than to the post, and Instagram wants each tag positioned on the photo, so
 * they are placed by clicking where they should sit.
 */
const InstagramMediaItemEditor: React.FC<InstagramMediaItemEditorProps> = ({
  url,
  isVideo,
  index,
  total,
  altText,
  tags,
  disabled,
  onAltTextChange,
  onTagsChange,
  onClose,
}) => {
  const { t } = useTranslation();

  // Where the next tag lands. Kept separate from the tag list so the marker can be
  // shown before a username has been typed.
  const [pending, setPending] = useState<{ x: number; y: number } | null>(null);
  const [username, setUsername] = useState("");

  const placeTag = (event: React.MouseEvent<HTMLDivElement>) => {
    if (disabled || tags.length >= MAX_TAGS) return;

    const rect = event.currentTarget.getBoundingClientRect();
    setPending({
      x: Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width)),
      y: Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height)),
    });
  };

  const commitTag = () => {
    const handle = username.replace(/^@/, "").trim();
    if (!handle || !pending) return;

    onTagsChange([...tags, { username: handle, x: pending.x, y: pending.y }]);
    setUsername("");
    setPending(null);
  };

  return (
    <div className="rounded-xl border border-slate-200 dark:border-(--card-border-color) bg-slate-50 dark:bg-(--page-body-bg) p-3 mt-3">
      <div className="flex items-center mb-2.5">
        <p className="text-xs font-semibold text-slate-700 dark:text-gray-200">
          {t("Photo")} {index + 1} {t("of")} {total}
        </p>
        <button
          type="button"
          onClick={onClose}
          aria-label={t("Close")}
          className="ms-auto text-slate-400 hover:text-slate-600 dark:hover:text-gray-200 cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <div
        onClick={placeTag}
        className={`relative w-full aspect-square max-h-56 rounded-lg overflow-hidden bg-slate-100 dark:bg-(--card-color) ${
          disabled || tags.length >= MAX_TAGS ? "" : "cursor-crosshair"
        }`}
      >
        {isVideo ? (
          <video src={url} className="w-full h-full object-contain" muted playsInline />
        ) : (
          <Image
            src={url}
            alt={altText || t("Selected media")}
            width={640}
            height={640}
            unoptimized
            className="w-full h-full object-contain"
          />
        )}

        {tags.map((tag, i) => (
          <span
            key={`${tag.username}-${i}`}
            style={{ left: `${tag.x * 100}%`, top: `${tag.y * 100}%` }}
            className="absolute -translate-x-1/2 -translate-y-1/2 flex items-center gap-1 text-[10px] font-medium text-white bg-black/70 rounded-full ps-2 pe-1 py-0.5"
          >
            @{tag.username}
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                onTagsChange(tags.filter((_, at) => at !== i));
              }}
              aria-label={t("Remove tag")}
              className="text-white/70 hover:text-white cursor-pointer"
            >
              <X className="w-2.5 h-2.5" />
            </button>
          </span>
        ))}

        {pending && (
          <span
            style={{ left: `${pending.x * 100}%`, top: `${pending.y * 100}%` }}
            className="absolute -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white border-2 border-sky-500"
          />
        )}
      </div>

      {pending ? (
        <div className="flex items-center gap-2 mt-2.5">
          <Input
            autoFocus
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                commitTag();
              }
              if (event.key === "Escape") setPending(null);
            }}
            placeholder={t("username")}
            className="h-9 text-sm bg-white dark:bg-(--card-color) border-slate-200 dark:border-(--card-border-color)"
          />
          <Button type="button" onClick={commitTag} disabled={!username.trim()} className="h-9 rounded-lg cursor-pointer">
            {t("Tag")}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => setPending(null)}
            className="h-9 rounded-lg cursor-pointer"
          >
            {t("Cancel")}
          </Button>
        </div>
      ) : (
        <p className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-gray-400 mt-2.5">
          <AtSign className="w-3.5 h-3.5 shrink-0" />
          {tags.length >= MAX_TAGS
            ? t("Instagram allows 20 tagged people per photo.")
            : t("Click the photo to tag someone where they appear.")}
        </p>
      )}

      {/* Instagram accepts alt text on photos only; a video carries none. */}
      {!isVideo && (
        <div className="mt-3">
          <label htmlFor={`ig-alt-${index}`} className="text-xs font-medium text-slate-700 dark:text-gray-200">
            {t("Alt text")}
          </label>
          <Textarea
            id={`ig-alt-${index}`}
            value={altText}
            onChange={(event) => onAltTextChange(event.target.value.slice(0, MAX_ALT_TEXT))}
            placeholder={t("Describe this photo for people who use screen readers")}
            rows={2}
            disabled={disabled}
            className="mt-1.5 resize-none min-h-16 max-h-none text-sm bg-white dark:bg-(--card-color) border-slate-200 dark:border-(--card-border-color)"
          />
          <p className="flex items-center gap-1.5 text-[11px] text-slate-400 mt-1">
            <Info className="w-3 h-3 shrink-0" />
            {t("Instagram writes its own description when this is left empty.")}
            <span className="ms-auto">
              {altText.length}/{MAX_ALT_TEXT}
            </span>
          </p>
        </div>
      )}
    </div>
  );
};

export default InstagramMediaItemEditor;
