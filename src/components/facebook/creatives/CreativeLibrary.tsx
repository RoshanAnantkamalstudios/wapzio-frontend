/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/src/elements/ui/button";
import { Card } from "@/src/elements/ui/card";
import { Input } from "@/src/elements/ui/input";
import { Label } from "@/src/elements/ui/label";
import { Textarea } from "@/src/elements/ui/textarea";
import { Skeleton } from "@/src/elements/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/src/elements/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/src/elements/ui/select";
import { ROUTES } from "@/src/constants";
import { Pagination } from "@/src/shared/Pagination";
import Can from "@/src/components/shared/Can";
import {
  useDeleteFbCreativeMutation,
  useGetFbCreativesQuery,
  useUpdateFbCreativeMutation,
} from "@/src/redux/api/facebookApi";
import { CreativeCard, SavedCreative } from "./CreativeCard";
import { AlertTriangle, BookImage, Pencil, Plus, RefreshCcw, Search, Trash2 } from "lucide-react";

/**
 * Creative Library — every saved ad creative, with search and filters, a
 * card per creative, and three things to do with one: start a new ad with
 * it (the wizard opens with the creative filled in), edit its name, status,
 * tags or texts, or remove it. Creatives are saved from step 3 of the
 * wizard; this page does not create them from nothing, because a creative
 * without an ad around it is just a picture and three lines of text.
 */

const TYPE_OPTIONS = ["all", "IMAGE", "VIDEO", "CAROUSEL"] as const;
const STATUS_OPTIONS = ["all", "ready", "draft", "archived"] as const;

export const CreativeLibrary: React.FC = () => {
  const { t } = useTranslation();
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [type, setType] = useState<(typeof TYPE_OPTIONS)[number]>("all");
  const [status, setStatus] = useState<(typeof STATUS_OPTIONS)[number]>("all");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(24);
  const [editing, setEditing] = useState<SavedCreative | null>(null);
  const [removing, setRemoving] = useState<SavedCreative | null>(null);

  const { data, isLoading, isFetching, isError, error, refetch } = useGetFbCreativesQuery({
    page,
    limit,
    ...(query ? { search: query } : {}),
    ...(type !== "all" ? { creative_type: type } : {}),
    ...(status !== "all" ? { status } : {}),
  });
  const items: SavedCreative[] = useMemo(() => (Array.isArray(data?.data) ? (data!.data as SavedCreative[]) : []), [data]);
  const total = (data as any)?.pagination?.totalItems ?? items.length;
  const [updateCreative, { isLoading: isSaving }] = useUpdateFbCreativeMutation();
  const [deleteCreative, { isLoading: isDeleting }] = useDeleteFbCreativeMutation();

  const openInNewAd = (c: SavedCreative) => router.push(`${ROUTES.FacebookAccount}/wizard?creative=${c._id}`);

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setQuery(search.trim());
    setPage(1);
  };

  const typeLabel = (v: string) =>
    v === "all" ? t("all_types", "All types") : v === "VIDEO" ? t("video", "Video") : v === "CAROUSEL" ? t("carousel", "Carousel") : t("image", "Image");
  const statusLabel = (v: string) =>
    v === "all"
      ? t("all_statuses", "All statuses")
      : v === "ready"
        ? t("creative_ready", "Ready")
        : v === "draft"
          ? t("creative_draft", "Draft")
          : t("creative_archived", "Archived");

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col xl:flex-row xl:items-start xl:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{t("meta_ads_creatives", "Creative Library")}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {t("creative_library_subtitle", "Headlines, text and pictures you have saved — reuse them in the next ad instead of starting over.")}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => refetch()}
            disabled={isFetching}
            className="font-bold h-12 px-5 rounded-lg border-slate-200 dark:border-(--card-border-color) hover:bg-slate-50 dark:hover:bg-(--table-hover) transition-all active:scale-95 flex items-center gap-2 shadow-sm"
          >
            <RefreshCcw size={18} className={isFetching ? "animate-spin" : ""} />
            {t("refresh", "Refresh")}
          </Button>
          <Can permission="create.facebook_ads">
            <Button
              type="button"
              onClick={() => router.push(`${ROUTES.FacebookAccount}/wizard`)}
              className="bg-primary text-white font-bold h-12 px-6 rounded-lg shadow-md transition-all active:scale-95 flex items-center gap-2"
            >
              <Plus size={18} />
              {t("create_campaign", "Create Campaign")}
            </Button>
          </Can>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <form onSubmit={submitSearch} className="relative w-full sm:w-[300px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("search_creatives", "Search name, headline, text or tag")}
            className="h-12 pl-9 bg-white dark:bg-(--page-body-bg) border-slate-200 dark:border-(--card-border-color)"
          />
        </form>
        <div className="w-full sm:w-[170px]">
          <Select value={type} onValueChange={(v) => { setType(v as any); setPage(1); }}>
            <SelectTrigger className="h-12 bg-white dark:bg-(--page-body-bg) border-slate-200 dark:border-(--card-border-color) font-semibold">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="dark:bg-(--page-body-bg) border-slate-200 dark:border-(--card-border-color)">
              {TYPE_OPTIONS.map((v) => (
                <SelectItem key={v} value={v} className="dark:hover:bg-(--table-hover) text-sm">{typeLabel(v)}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="w-full sm:w-[170px]">
          <Select value={status} onValueChange={(v) => { setStatus(v as any); setPage(1); }}>
            <SelectTrigger className="h-12 bg-white dark:bg-(--page-body-bg) border-slate-200 dark:border-(--card-border-color) font-semibold">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="dark:bg-(--page-body-bg) border-slate-200 dark:border-(--card-border-color)">
              {STATUS_OPTIONS.map((v) => (
                <SelectItem key={v} value={v} className="dark:hover:bg-(--table-hover) text-sm">{statusLabel(v)}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {isError && (
        <div className="flex items-start gap-2 p-4 rounded-lg bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/40 text-sm text-red-700 dark:text-red-300">
          <AlertTriangle size={16} className="shrink-0 mt-0.5" />
          <span>{(error as any)?.data?.error || t("creatives_failed", "Could not list the creative library.")}</span>
        </div>
      )}

      {/* Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-72 w-full rounded-xl" />)}
        </div>
      ) : items.length === 0 ? (
        <Card className="px-5 py-14 text-center space-y-4 border-slate-100 dark:bg-(--card-color) dark:border-(--card-border-color) shadow-sm">
          <div className="mx-auto w-14 h-14 rounded-full bg-slate-100 dark:bg-(--page-body-bg) flex items-center justify-center text-slate-400">
            <BookImage size={26} />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
              {query || type !== "all" || status !== "all"
                ? t("no_creatives_match", "No creatives match these filters.")
                : t("no_creatives_yet", "Nothing saved yet.")}
            </p>
            <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
              {t("no_creatives_hint", "On step 3 of the campaign wizard, write the ad (or let the AI write it) and press Save to library. It will be here for the next campaign.")}
            </p>
          </div>
          <Can permission="create.facebook_ads">
            <Button type="button" onClick={() => router.push(`${ROUTES.FacebookAccount}/wizard`)} className="bg-primary text-white font-bold h-11 px-6 rounded-lg gap-2">
              <Plus size={16} /> {t("create_campaign", "Create Campaign")}
            </Button>
          </Can>
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {items.map((c) => (
              <CreativeCard
                key={c._id}
                creative={c}
                actions={
                  <div className="flex items-center gap-0.5">
                    <Can permission="update.facebook_ads">
                      <button
                        type="button"
                        title={t("edit", "Edit")}
                        onClick={() => setEditing(c)}
                        className="h-8 w-8 rounded-lg inline-flex items-center justify-center text-slate-500 hover:text-primary hover:bg-primary/10"
                      >
                        <Pencil size={14} />
                      </button>
                    </Can>
                    <Can permission="delete.facebook_ads">
                      <button
                        type="button"
                        title={t("delete", "Delete")}
                        onClick={() => setRemoving(c)}
                        className="h-8 w-8 rounded-lg inline-flex items-center justify-center text-slate-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10"
                      >
                        <Trash2 size={14} />
                      </button>
                    </Can>
                  </div>
                }
                footer={
                  <Can permission="create.facebook_ads">
                    <Button
                      type="button"
                      onClick={() => openInNewAd(c)}
                      disabled={c.status === "archived"}
                      className="mt-2 w-full h-9 rounded-lg bg-primary/10 text-primary hover:bg-primary hover:text-white font-bold text-xs gap-1.5 shadow-none"
                    >
                      <Plus size={14} /> {t("use_in_new_ad", "Use in a new ad")}
                    </Button>
                  </Can>
                }
              />
            ))}
          </div>
          <Pagination
            totalCount={total}
            page={page}
            limit={limit}
            onPageChange={setPage}
            onLimitChange={(l: number) => {
              setLimit(l);
              setPage(1);
            }}
            isLoading={isFetching}
          />
        </>
      )}

      {/* Edit */}
      <Dialog open={!!editing} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent className="sm:max-w-lg!">
          <DialogHeader>
            <DialogTitle>{t("edit_creative", "Edit creative")}</DialogTitle>
          </DialogHeader>
          {editing && (
            <EditCreativeForm
              creative={editing}
              saving={isSaving}
              onCancel={() => setEditing(null)}
              onSave={async (body) => {
                try {
                  await updateCreative({ id: editing._id, body }).unwrap();
                  toast.success(t("creative_updated", "Creative updated."));
                  setEditing(null);
                } catch (e: any) {
                  toast.error(e?.data?.error || t("creative_update_failed", "Could not update the creative."));
                }
              }}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Delete */}
      <Dialog open={!!removing} onOpenChange={(open) => !open && setRemoving(null)}>
        <DialogContent className="sm:max-w-md!">
          <DialogHeader>
            <DialogTitle>{t("remove_creative", "Remove this creative?")}</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {t("remove_creative_hint", "“{{name}}” leaves the library. Ads already published with it are not affected.", { name: removing?.name || "" })}
          </p>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setRemoving(null)} className="h-10 rounded-lg font-semibold">
              {t("cancel", "Cancel")}
            </Button>
            <Button
              type="button"
              disabled={isDeleting}
              onClick={async () => {
                if (!removing) return;
                try {
                  await deleteCreative(removing._id).unwrap();
                  toast.success(t("creative_removed", "Creative removed."));
                  setRemoving(null);
                } catch (e: any) {
                  toast.error(e?.data?.error || t("creative_remove_failed", "Could not remove the creative."));
                }
              }}
              className="h-10 rounded-lg font-semibold bg-red-600 hover:bg-red-700 text-white"
            >
              <Trash2 size={14} /> {t("remove", "Remove")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

const EditCreativeForm: React.FC<{
  creative: SavedCreative;
  saving: boolean;
  onCancel: () => void;
  onSave: (body: any) => void;
}> = ({ creative, saving, onCancel, onSave }) => {
  const { t } = useTranslation();
  const [name, setName] = useState(creative.name);
  const [status, setStatus] = useState<string>(creative.status);
  const [tags, setTags] = useState((creative.tags || []).join(", "));
  const [title, setTitle] = useState(creative.ad_creative?.title || "");
  const [body, setBody] = useState(creative.ad_creative?.body || "");
  const [description, setDescription] = useState(creative.ad_creative?.description || "");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSave({ name, status, tags, ad_creative: { title, body, description } });
      }}
      className="space-y-4"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">{t("name", "Name")}</Label>
          <Input value={name} onChange={(e) => setName(e.target.value)} required className="h-10 bg-slate-50/50 dark:bg-(--page-body-bg)" />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">{t("status", "Status")}</Label>
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="h-10 bg-slate-50/50 dark:bg-(--page-body-bg)"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="ready">{t("creative_ready", "Ready")}</SelectItem>
              <SelectItem value="draft">{t("creative_draft", "Draft")}</SelectItem>
              <SelectItem value="archived">{t("creative_archived", "Archived")}</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">{t("tags", "Tags")}</Label>
        <Input value={tags} onChange={(e) => setTags(e.target.value)} placeholder="diwali, offer" className="h-10 bg-slate-50/50 dark:bg-(--page-body-bg)" />
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">{t("headline", "Headline")}</Label>
        <Input value={title} onChange={(e) => setTitle(e.target.value)} className="h-10 bg-slate-50/50 dark:bg-(--page-body-bg)" />
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">{t("primary_text", "Primary text")}</Label>
        <Textarea value={body} onChange={(e) => setBody(e.target.value)} rows={3} className="bg-slate-50/50 dark:bg-(--page-body-bg)" />
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">{t("description", "Description")}</Label>
        <Input value={description} onChange={(e) => setDescription(e.target.value)} className="h-10 bg-slate-50/50 dark:bg-(--page-body-bg)" />
      </div>
      <div className="flex justify-end gap-2 pt-1">
        <Button type="button" variant="outline" onClick={onCancel} className="h-10 rounded-lg font-semibold">{t("cancel", "Cancel")}</Button>
        <Button type="submit" disabled={saving || !name.trim()} className="h-10 rounded-lg font-semibold bg-primary text-white">{t("save", "Save")}</Button>
      </div>
    </form>
  );
};

export default CreativeLibrary;
