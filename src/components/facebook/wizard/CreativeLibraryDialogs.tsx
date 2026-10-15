/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Button } from "@/src/elements/ui/button";
import { Input } from "@/src/elements/ui/input";
import { Label } from "@/src/elements/ui/label";
import { Skeleton } from "@/src/elements/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/src/elements/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/src/elements/ui/select";
import { creativeToAdFields } from "@/src/data/facebook";
import {
  useCreateFbCreativeMutation,
  useGetFbCreativesQuery,
  useMarkFbCreativeUsedMutation,
} from "@/src/redux/api/facebookApi";
import { CreativeCard, SavedCreative } from "@/src/components/facebook/creatives/CreativeCard";
import { BookImage, Check, Loader2, Save, Search } from "lucide-react";

/**
 * Step 3's two doors to the Creative Library.
 *
 * Save: the ad as it stands — headline, text, description, picture or
 * video, the carousel's cards — goes into the library under a name, with a
 * file the wizard has not uploaded anywhere yet sent along. An AI-made
 * image is a stored path already, so it saves like any other.
 *
 * Use: pick a saved creative and its fields replace the ad's. The ad's name
 * and welcome message are left alone; a creative is the ad's face, not its
 * settings.
 */

const stripBlob = (url: unknown) => (typeof url === "string" && url && !url.startsWith("blob:") && !url.startsWith("data:") ? url : "");

/** The wizard's ad, packed the way the save endpoint reads it. */
const packAdForLibrary = (ad: any, meta: { name: string; status: string; tags: string }) => {
  const body = new FormData();
  const type = ad.creative_type || "IMAGE";
  const creative = ad.ad_creative || {};
  body.append("name", meta.name);
  body.append("status", meta.status);
  body.append("tags", meta.tags);
  body.append("creative_type", type);
  // An AI-made image lands under the same folder as uploaded ad images with
  // a fixed stem; that is the one signal the wizard has for where it came from.
  body.append("source", typeof creative.image_url === "string" && /ai-image/.test(creative.image_url) ? "ai" : "wizard");

  const packed: any = {
    title: creative.title || "",
    body: creative.body || "",
    description: creative.description || "",
    image_url: stripBlob(creative.image_url),
    video_url: stripBlob(creative.video_url),
  };

  if (type === "CAROUSEL") {
    packed.carousel_cards = (creative.carousel_cards || []).map((card: any) => {
      const { local_file, ...rest } = card || {};
      if (local_file) body.append("carousel_images", local_file);
      return { ...rest, image_url: stripBlob(rest.image_url), _has_local_file: !!local_file };
    });
  } else if (ad.local_file) {
    body.append(type === "VIDEO" ? "video" : "image", ad.local_file);
  }

  body.append("ad_creative", JSON.stringify(packed));
  return body;
};

const hasMedia = (ad: any) => {
  const type = ad?.creative_type || "IMAGE";
  const creative = ad?.ad_creative || {};
  if (type === "CAROUSEL") return (creative.carousel_cards || []).filter((c: any) => c && (c.local_file || stripBlob(c.image_url))).length >= 2;
  if (type === "VIDEO") return !!(ad.local_file || stripBlob(creative.video_url));
  return !!(ad.local_file || stripBlob(creative.image_url));
};

// --- Save --------------------------------------------------------------------

interface SaveToLibraryDialogProps {
  open: boolean;
  onClose: () => void;
  ad: any;
}

export const SaveToLibraryDialog: React.FC<SaveToLibraryDialogProps> = ({ open, onClose, ad }) => {
  const { t } = useTranslation();
  const [name, setName] = useState<string>(() => ad?.ad_creative?.title || ad?.name || "");
  const [status, setStatus] = useState("ready");
  const [tags, setTags] = useState("");
  const [createCreative, { isLoading }] = useCreateFbCreativeMutation();

  const mediaMissing = !hasMedia(ad);
  const type = ad?.creative_type || "IMAGE";

  const save = async () => {
    if (!name.trim()) return;
    try {
      await createCreative(packAdForLibrary(ad, { name: name.trim(), status, tags })).unwrap();
      toast.success(t("saved_to_library", "Saved to the creative library."));
      onClose();
    } catch (e: any) {
      toast.error(e?.data?.error || t("save_to_library_failed", "Could not save the creative."));
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md!">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Save size={16} className="text-primary" /> {t("save_to_library", "Save to library")}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t("save_to_library_hint", "The headline, text, description and picture of this ad are kept in the Creative Library, ready for the next campaign.")}
          </p>
          {mediaMissing && (
            <p className="text-xs font-medium text-amber-600 dark:text-amber-400">
              {type === "CAROUSEL"
                ? t("library_needs_cards", "Add at least two cards with an image before saving.")
                : type === "VIDEO"
                  ? t("library_needs_video", "Add the video before saving.")
                  : t("library_needs_image", "Add an image before saving.")}
            </p>
          )}
          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">{t("name", "Name")}</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder={t("creative_name_placeholder", "e.g. Diwali hero image")} className="h-10 bg-slate-50/50 dark:bg-(--page-body-bg)" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">{t("status", "Status")}</Label>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger className="h-10 bg-slate-50/50 dark:bg-(--page-body-bg)"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="ready">{t("creative_ready", "Ready")}</SelectItem>
                  <SelectItem value="draft">{t("creative_draft", "Draft")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">{t("tags", "Tags")}</Label>
              <Input value={tags} onChange={(e) => setTags(e.target.value)} placeholder="diwali, offer" className="h-10 bg-slate-50/50 dark:bg-(--page-body-bg)" />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <Button type="button" variant="outline" onClick={onClose} className="h-10 rounded-lg font-semibold">{t("cancel", "Cancel")}</Button>
            <Button type="button" onClick={save} disabled={isLoading || mediaMissing || !name.trim()} className="h-10 rounded-lg font-semibold bg-primary text-white gap-2">
              {isLoading ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
              {t("save", "Save")}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

// --- Use ---------------------------------------------------------------------

interface UseFromLibraryDialogProps {
  open: boolean;
  onClose: () => void;
  onPick: (fields: ReturnType<typeof creativeToAdFields>) => void;
}

export const UseFromLibraryDialog: React.FC<UseFromLibraryDialogProps> = ({ open, onClose, onPick }) => {
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [type, setType] = useState("all");
  const [selected, setSelected] = useState<SavedCreative | null>(null);
  const { data, isLoading, isFetching } = useGetFbCreativesQuery({
    page: 1,
    limit: 100,
    ...(query ? { search: query } : {}),
    ...(type !== "all" ? { creative_type: type } : {}),
  });
  const [markUsed] = useMarkFbCreativeUsedMutation();

  // Archived creatives are kept for the record, not offered.
  const items: SavedCreative[] = useMemo(
    () => (Array.isArray(data?.data) ? (data!.data as SavedCreative[]).filter((c) => c.status !== "archived") : []),
    [data],
  );

  const pick = () => {
    if (!selected) return;
    onPick(creativeToAdFields(selected));
    // Counting the use is bookkeeping; a failure must not stop the pick.
    markUsed(selected._id).unwrap().catch(() => undefined);
    toast.success(t("creative_applied", "Creative applied to the ad."));
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-3xl! max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <BookImage size={16} className="text-primary" /> {t("use_from_library", "Use from library")}
          </DialogTitle>
        </DialogHeader>
        <div className="flex flex-wrap items-center gap-2">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setQuery(search.trim());
            }}
            className="relative flex-1 min-w-[200px]"
          >
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t("search_creatives", "Search name, headline, text or tag")} className="h-10 pl-8 bg-slate-50/50 dark:bg-(--page-body-bg)" />
          </form>
          <Select value={type} onValueChange={setType}>
            <SelectTrigger className="h-10 w-[150px] bg-slate-50/50 dark:bg-(--page-body-bg)"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("all_types", "All types")}</SelectItem>
              <SelectItem value="IMAGE">{t("image", "Image")}</SelectItem>
              <SelectItem value="VIDEO">{t("video", "Video")}</SelectItem>
              <SelectItem value="CAROUSEL">{t("carousel", "Carousel")}</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex-1 overflow-y-auto pr-1 -mr-1 min-h-[200px]">
          {isLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[1, 2, 3].map((i) => <Skeleton key={i} className="h-56 w-full rounded-xl" />)}
            </div>
          ) : items.length === 0 ? (
            <div className="py-12 text-center">
              <BookImage size={28} className="mx-auto text-slate-300 dark:text-slate-600" />
              <p className="mt-2 text-sm text-slate-500">
                {query || type !== "all"
                  ? t("no_creatives_match", "No creatives match these filters.")
                  : t("library_empty_pick", "Nothing in the library yet. Press Save to library on an ad to start it.")}
              </p>
            </div>
          ) : (
            <div className={isFetching ? "opacity-60 transition-opacity" : ""}>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {items.map((c) => (
                  <CreativeCard key={c._id} creative={c} selected={selected?._id === c._id} onClick={() => setSelected(c)} />
                ))}
              </div>
            </div>
          )}
        </div>
        <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-(--card-border-color)">
          <p className="text-[11px] text-slate-400">
            {t("use_from_library_hint", "Replaces this ad's headline, text, description and picture. Its name and welcome message stay.")}
          </p>
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={onClose} className="h-10 rounded-lg font-semibold">{t("cancel", "Cancel")}</Button>
            <Button type="button" onClick={pick} disabled={!selected} className="h-10 rounded-lg font-semibold bg-primary text-white gap-2">
              <Check size={14} /> {t("use_this_creative", "Use this creative")}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default SaveToLibraryDialog;
