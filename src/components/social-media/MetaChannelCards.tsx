/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React from "react";
import Link from "next/link";
import { useTranslation } from "react-i18next";
import { ArrowRight, ArrowUpRight, Facebook, Instagram, Loader2 } from "lucide-react";
import { Badge } from "@/src/elements/ui/badge";
import { Button } from "@/src/elements/ui/button";
import { Card, CardContent } from "@/src/elements/ui/card";
import { ROUTES } from "@/src/constants";
import { useGetConnectedChannelsQuery } from "@/src/redux/api/channelsApi";
import { useAppSelector } from "@/src/redux/hooks";
import { useFacebookLogin } from "@/src/utils/hooks/useFacebookLogin";
import { useInstagramLogin } from "@/src/utils/hooks/useInstagramLogin";

/**
 * Facebook and Instagram are connected through Meta's own login rather than the
 * OAuth popup the publishing platforms share, and each keeps its own screen for
 * pages, webhooks and tokens. They are listed here anyway because this is the page
 * a tenant opens to answer "what is connected?" — connecting works from here, and
 * everything else is one click away on the channel's own screen.
 */
const META_CHANNELS = [
  {
    platform: "facebook" as const,
    name: "Facebook Pages",
    href: ROUTES.FacebookConnect,
    description:
      "Connect your Facebook Pages to publish posts, reels and stories, reply to comments and run Page automations.",
    Icon: Facebook,
    iconClass: "text-[#1877F2]",
    iconBgClass: "bg-[#1877F2]/10",
    cardBgGradient:
      "from-[#1877F2]/5 via-white/5 to-[#1877F2]/2 dark:from-[#1877F2]/8 dark:via-[#1877F2]/2 dark:to-(--card-color)",
    borderHoverClass: "hover:border-[#1877F2]/30",
    btnGradient: "from-[#1877F2] via-[#2d88ff] to-[#4293ff] shadow-blue-500/20",
  },
  {
    platform: "instagram" as const,
    name: "Instagram Accounts",
    href: ROUTES.InstagramConnect,
    description:
      "Connect your Instagram professional accounts to publish, reply to DMs and automate comment responses.",
    Icon: Instagram,
    iconClass: "text-[#E1306C]",
    iconBgClass: "bg-[#E1306C]/10",
    cardBgGradient:
      "from-[#E1306C]/5 via-white/5 to-[#E1306C]/2 dark:from-[#E1306C]/8 dark:via-[#E1306C]/2 dark:to-(--card-color)",
    borderHoverClass: "hover:border-[#E1306C]/30",
    btnGradient: "from-[#833AB4] via-[#FD1D1D] to-[#F56040] shadow-pink-500/20",
  },
];

const MetaChannelCards: React.FC = () => {
  const { t } = useTranslation();
  const { selectedWorkspace } = useAppSelector((state: any) => state.workspace);
  const workspaceId = selectedWorkspace?._id;

  const { data: channelsData, refetch } = useGetConnectedChannelsQuery(
    { workspace_id: workspaceId },
    { skip: !workspaceId }
  );

  const { startLogin: startFacebookLogin, isConnecting: isConnectingFacebook, fbReady } = useFacebookLogin(() =>
    refetch()
  );
  const { startLogin: startInstagramLogin, isConnecting: isConnectingInstagram } = useInstagramLogin(() => refetch());

  // `connections` is the flat list of what each connection can actually reach —
  // one row per Page or Instagram account — which is what a tenant counts.
  const targets = (channelsData?.connections || []) as { id: string; name: string; platform: string }[];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {META_CHANNELS.map((channel) => {
        const connection = channelsData?.data?.find((c: any) => c.platform === channel.platform);
        const isConnected = !!connection;
        const names = targets.filter((item) => item.platform === channel.platform).map((item) => item.name);
        const isConnecting = channel.platform === "facebook" ? isConnectingFacebook : isConnectingInstagram;
        const startLogin = channel.platform === "facebook" ? startFacebookLogin : startInstagramLogin;
        const Icon = channel.Icon;

        return (
          <Card
            key={channel.platform}
            className={`relative overflow-hidden border transition-all duration-300 rounded-xl flex flex-col justify-between h-full group shadow-sm border-slate-200/60 dark:border-(--card-border-color) bg-gradient-to-br ${channel.cardBgGradient} ${channel.borderHoverClass}`}
          >
            <CardContent className="sm:p-6 p-4 flex flex-col h-full justify-between gap-6 sm:pt-6 pt-4">
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <div className="relative flex items-center justify-center w-14 h-14 rounded-2xl transition-transform duration-300 hover:scale-105">
                    <div className={`absolute inset-0 ${channel.iconBgClass} blur-md rounded-2xl opacity-70`} />
                    <div
                      className={`relative flex items-center justify-center w-14 h-14 rounded-lg ${channel.iconBgClass}`}
                    >
                      <Icon size={24} className={channel.iconClass} />
                    </div>
                  </div>

                  {isConnected ? (
                    <Badge className="px-3.5 py-1.5 capitalize flex items-center gap-1.5 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400 border border-emerald-200/50 dark:border-emerald-900/30 font-bold text-xs tracking-wider rounded-full shadow-xs">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      connected
                    </Badge>
                  ) : (
                    <Badge className="px-3.5 py-1.5 capitalize flex items-center text-[11px] font-bold tracking-wider rounded-full bg-slate-50 text-slate-500 dark:bg-slate-900/40 dark:text-slate-400 border border-slate-200/50 dark:border-slate-800/80">
                      not connected
                    </Badge>
                  )}
                </div>

                <div className="space-y-2">
                  <h3 className="text-lg font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
                    {t(channel.name)}
                  </h3>
                  <p className="text-sm leading-relaxed text-slate-500 dark:text-slate-400">{t(channel.description)}</p>
                </div>

                {isConnected && (
                  <div className="p-3.5 rounded-lg border border-slate-300 dark:border-(--card-border-color) bg-slate-50/50 dark:bg-(--card-color) shadow-xs">
                    <p className="text-sm font-bold text-slate-800 dark:text-slate-50 truncate">
                      {names.length ? names.slice(0, 2).join(", ") : t("Connected")}
                      {names.length > 2 ? ` +${names.length - 2}` : ""}
                    </p>
                    <p className="text-xs text-slate-400 dark:text-slate-600 mt-0.5">
                      {names.length === 1
                        ? channel.platform === "facebook"
                          ? t("1 Page available")
                          : t("1 account available")
                        : `${names.length} ${
                            channel.platform === "facebook" ? t("Pages available") : t("accounts available")
                          }`}
                    </p>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-3 mt-auto pt-2">
                <Link href={channel.href} className="shrink-0">
                  <Button
                    variant="outline"
                    className="h-11 px-4 rounded-lg font-semibold border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-all active:scale-95 shadow-sm flex items-center gap-1.5 cursor-pointer"
                  >
                    {isConnected ? t("Manage") : t("Details")}
                    <ArrowUpRight size={15} />
                  </Button>
                </Link>

                {isConnected ? (
                  <Button
                    disabled
                    className="h-11 px-4.5 py-5 font-bold shadow-lg transition-all rounded-lg text-white opacity-85 shadow-emerald-500/10 bg-emerald-600/90 cursor-default flex items-center gap-2"
                  >
                    {t("Connected")}
                  </Button>
                ) : (
                  <Button
                    onClick={startLogin}
                    // The Facebook SDK is what opens Meta's login dialog and it
                    // loads after the page does; Instagram's flow is a redirect
                    // and needs nothing loaded first.
                    disabled={isConnecting || (channel.platform === "facebook" && !fbReady)}
                    className={`h-11 px-4.5 py-5 font-bold shadow-lg transition-all rounded-lg text-white active:scale-95 flex items-center gap-2 bg-gradient-to-r ${channel.btnGradient} hover:opacity-90 cursor-pointer`}
                  >
                    {isConnecting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" /> {t("Connecting...")}
                      </>
                    ) : (
                      <>
                        {t("Connect")} <ArrowRight size={15} />
                      </>
                    )}
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};

export default MetaChannelCards;
