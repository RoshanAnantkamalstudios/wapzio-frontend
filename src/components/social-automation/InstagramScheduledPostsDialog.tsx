/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { Button } from "@/src/elements/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/src/elements/ui/dialog";
import {
  useGetScheduledInstagramPostsQuery,
  useCancelScheduledInstagramPostMutation,
} from "@/src/redux/api/instagramPublishApi";
import { AlertCircle, CalendarClock, Clock, Images, Loader2, MapPin, Play, Trash2 } from "lucide-react";
import Image from "next/image";
import React from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

interface InstagramScheduledPostsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  workspaceId?: string;
  onChanged?: () => void;
}

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-sky-50 text-sky-700 dark:bg-sky-950/40 dark:text-sky-300",
  processing: "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300",
  published: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300",
  failed: "bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300",
};

/**
 * What the scheduler is holding. Publishing happens on our side rather than
 * Meta's, so this is the only place a tenant can see that a post is still coming —
 * and the only place they can stop it.
 */
const InstagramScheduledPostsDialog: React.FC<InstagramScheduledPostsDialogProps> = ({
  open,
  onOpenChange,
  workspaceId,
  onChanged,
}) => {
  const { t } = useTranslation();

  const { data, isFetching, refetch } = useGetScheduledInstagramPostsQuery(
    { workspace_id: workspaceId },
    { skip: !workspaceId || !open }
  );
  const [cancelScheduled, { isLoading: isCancelling }] = useCancelScheduledInstagramPostMutation();

  const posts: any[] = data?.scheduled_posts || [];

  const cancel = async (id: string) => {
    try {
      await cancelScheduled(id).unwrap();
      toast.success(t("Scheduled post cancelled."));
      refetch();
      onChanged?.();
    } catch (err: any) {
      toast.error(err?.data?.error || t("Could not cancel this post."));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[95vw] max-w-2xl! p-0! gap-0 overflow-hidden bg-(--page-body-bg) dark:bg-(--dark-body) border-slate-200 dark:border-(--card-border-color)">
        <DialogHeader className="px-5 py-4 border-b border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--card-color)">
          <DialogTitle className="flex items-center gap-2 text-lg font-semibold text-slate-800 dark:text-gray-100">
            <CalendarClock className="w-4.5 h-4.5 text-primary" />
            {t("Scheduled posts")}
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-500 dark:text-gray-400">
            {t("Wapzio publishes these at the time you picked, for Instagram and Facebook alike.")}
          </DialogDescription>
        </DialogHeader>

        <div className="p-4 space-y-2.5 max-h-[65vh] overflow-y-auto custom-scrollbar">
          {isFetching && !posts.length ? (
            <div className="flex items-center justify-center gap-2 py-10 text-sm text-slate-500 dark:text-gray-400">
              <Loader2 className="w-4 h-4 animate-spin" />
              {t("Loading…")}
            </div>
          ) : !posts.length ? (
            <div className="flex flex-col items-center gap-2 py-10 text-center">
              <CalendarClock className="w-8 h-8 text-slate-300 dark:text-slate-600" />
              <p className="text-sm text-slate-500 dark:text-gray-400">{t("Nothing is scheduled yet.")}</p>
            </div>
          ) : (
            posts.map((post) => {
              const first = post.items?.[0];
              const when = new Date(post.scheduled_at);

              return (
                <div
                  key={post._id}
                  className="flex gap-3 rounded-xl border border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) p-3"
                >
                  <div className="relative w-14 h-14 rounded-lg overflow-hidden bg-slate-100 dark:bg-(--page-body-bg) shrink-0">
                    {first?.type === "video" ? (
                      <>
                        <video src={first.url} className="w-full h-full object-cover" muted playsInline />
                        <Play className="absolute inset-0 m-auto w-4 h-4 text-white fill-white/80" />
                      </>
                    ) : first?.url ? (
                      <Image
                        src={first.url}
                        alt={t("Scheduled media")}
                        width={112}
                        height={112}
                        unoptimized
                        className="w-full h-full object-cover"
                      />
                    ) : null}

                    {post.items?.length > 1 && (
                      <span className="absolute bottom-0.5 right-0.5 flex items-center gap-0.5 text-[9px] text-white bg-black/60 rounded px-1">
                        <Images className="w-2.5 h-2.5" />
                        {post.items.length}
                      </span>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="flex items-center gap-1 text-xs font-medium text-slate-700 dark:text-gray-200">
                        <Clock className="w-3 h-3 text-slate-400" />
                        {when.toLocaleString()}
                      </span>
                      <span
                        className={`text-[10px] font-semibold uppercase tracking-wide rounded-full px-2 py-0.5 ${
                          STATUS_STYLES[post.status] || STATUS_STYLES.pending
                        }`}
                      >
                        {t(post.status)}
                      </span>
                      <span className="text-[10px] text-slate-400 uppercase">{t(post.mode)}</span>
                      {/* Facebook rows share this same list and cron; the platform is
                          the only thing that tells them apart at a glance. */}
                      {post.platform === "facebook" && (
                        <span className="text-[10px] font-semibold uppercase tracking-wide rounded-full px-2 py-0.5 bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300">
                          {t("Facebook")}
                        </span>
                      )}
                    </div>

                    <p className="text-sm text-slate-600 dark:text-gray-300 mt-1 line-clamp-2 break-words">
                      {post.caption || <span className="text-slate-400">{t("No caption")}</span>}
                    </p>

                    {post.location_name && (
                      <p className="flex items-center gap-1 text-[11px] text-slate-400 mt-0.5">
                        <MapPin className="w-3 h-3" />
                        {post.location_name}
                      </p>
                    )}

                    {post.last_error && (
                      <p className="flex items-start gap-1 text-[11px] text-red-600 dark:text-red-400 mt-1">
                        <AlertCircle className="w-3 h-3 shrink-0 mt-px" />
                        {post.last_error}
                      </p>
                    )}
                  </div>

                  {/* Only a post that has not been claimed by the scheduler can be
                      stopped; once it is publishing, cancelling here would not reach
                      Instagram. */}
                  {post.status === "pending" && (
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => cancel(post._id)}
                      disabled={isCancelling}
                      aria-label={t("Cancel")}
                      title={t("Cancel")}
                      className="h-9 w-9 rounded-lg shrink-0 text-red-600 hover:text-red-700 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              );
            })
          )}
        </div>

        <div className="flex justify-end px-5 py-3.5 border-t border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--card-color)">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="h-10 rounded-lg cursor-pointer">
            {t("Close")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default InstagramScheduledPostsDialog;
