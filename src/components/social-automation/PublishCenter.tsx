/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { Button } from "@/src/elements/ui/button";
import { useAppSelector } from "@/src/redux/hooks";
import CommonHeader from "@/src/shared/CommonHeader";
import { CalendarClock, Image as ImageIcon, Sparkles, Video } from "lucide-react";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import CreateInstagramMediaModal, { type InstagramPublishMode } from "./CreateInstagramMediaModal";
import InstagramScheduledPostsDialog from "./InstagramScheduledPostsDialog";

const MODES: { mode: InstagramPublishMode; labelKey: string; Icon: React.ElementType }[] = [
  { mode: "post", labelKey: "Publish Post", Icon: ImageIcon },
  { mode: "reel", labelKey: "Publish Reel", Icon: Video },
  { mode: "story", labelKey: "Publish Story", Icon: Sparkles },
];

interface PublishCenterProps {
  /** Which network this screen publishes to. Instagram also offers the connected
      Page as a second target; Facebook publishes to the Page alone, because the
      Instagram composer already covers posting to both at once. */
  platform: "instagram" | "facebook";
}

/** Business-Suite-style publish screen: the mode switcher on one side and the
    composer itself on the other, always open. The published queue is not shown
    here — posts and reels already live on the Posts/Reels Automation pages;
    this page only gets content out. */
const PublishCenter: React.FC<PublishCenterProps> = ({ platform }) => {
  const { t } = useTranslation();
  const { selectedWorkspace } = useAppSelector((state: any) => state.workspace);
  const workspaceId = selectedWorkspace?._id;

  const isFacebook = platform === "facebook";

  const [mode, setMode] = useState<InstagramPublishMode>("post");
  const [isScheduledOpen, setIsScheduledOpen] = useState(false);
  // Bumped after a successful publish so the composer remounts with clean
  // state — the same contract the modal gets from being mounted only while open.
  const [composerKey, setComposerKey] = useState(0);

  return (
    <div className="p-4 sm:p-8 space-y-6 pt-0! bg-(--page-body-bg) dark:bg-(--dark-body)">
      <CommonHeader
        title={t(isFacebook ? "facebook_publish_center_title" : "instagram_publish_center_title")}
        description={t(isFacebook ? "facebook_publish_center_desc" : "instagram_publish_center_desc")}
        rightContent={
          /* Scheduled posts live on our side rather than Meta's, so this list is
             the only place a tenant can see or stop one. */
          <Button
            onClick={() => setIsScheduledOpen(true)}
            variant="outline"
            className="h-11 px-4 gap-2 bg-white cursor-pointer dark:bg-(--page-body-bg) border-slate-200 dark:border-none text-slate-600 dark:text-gray-400 rounded-lg font-semibold transition-all shadow-sm"
          >
            <CalendarClock className="w-4 h-4 text-slate-400 dark:text-amber-50" />
            <span className="inline text-sm">{t("Scheduled")}</span>
          </Button>
        }
      />

      <div className="flex flex-col lg:flex-row gap-4 items-stretch">
        {/* Mode switcher: which surface the composer publishes to. */}
        <aside className="flex lg:flex-col gap-2 lg:w-52 shrink-0">
          {MODES.map(({ mode: m, labelKey, Icon }) => {
            const active = m === mode;
            return (
              <Button
                key={m}
                onClick={() => setMode(m)}
                variant={active ? "default" : "outline"}
                className={
                  active
                    ? "h-11 flex-1 lg:flex-none justify-start px-4 gap-2.5 rounded-lg font-semibold shadow-md shadow-primary/25 cursor-default transition-all"
                    : "h-11 flex-1 lg:flex-none justify-start px-4 gap-2.5 rounded-lg font-semibold bg-white dark:bg-(--card-color) border-slate-200 dark:border-(--card-border-color) text-slate-600 dark:text-gray-300 hover:text-primary hover:border-primary/40 cursor-pointer transition-all shadow-sm"
                }
              >
                <Icon className={active ? "w-4 h-4" : "w-4 h-4 text-slate-400 dark:text-amber-50"} />
                <span className="text-sm">{t(labelKey)}</span>
              </Button>
            );
          })}
        </aside>

        {/* The same composer the modal uses, rendered as an always-open pane.
            Keyed by mode so switching surfaces starts from a clean slate. */}
        <div className="flex-1 min-w-0 h-[calc(100vh-12rem)] min-h-[560px]">
          <CreateInstagramMediaModal
            key={`${mode}-${composerKey}`}
            inline
            open
            mode={mode}
            onOpenChange={(next) => {
              if (!next) setComposerKey((k) => k + 1);
            }}
            workspaceId={workspaceId}
            platform={platform}
            allowFacebook={!isFacebook}
          />
        </div>
      </div>

      <InstagramScheduledPostsDialog
        open={isScheduledOpen}
        onOpenChange={setIsScheduledOpen}
        workspaceId={workspaceId}
      />
    </div>
  );
};

export default PublishCenter;
