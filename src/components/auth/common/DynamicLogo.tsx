"use client";

import { Skeleton } from "@/src/elements/ui/skeleton";
import { useAppSelector } from "@/src/redux/hooks";
import { DynamicLogoProps } from "@/src/types/auth";
import Image from "next/image";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

import { getUrlWithBasePath } from "@/src/utils";

const API_URL = process.env.NEXT_PUBLIC_STORAGE_URL ?? "";

// The known-good asset every auth screen showed before this component read
// live settings — kept as the fallback so a workspace that hasn't uploaded a
// "Logo (Dark Mode)" yet (admin's Branding > Logos & Icons) doesn't regress to
// a blank or wrongly-colored image on this always-dark-green side panel.
const DEFAULT_LOGO = "/assets/logos/wapzio_white.png";

const resolveUrl = (url?: string): string => {
  if (!url || url.length <= 0) return getUrlWithBasePath(DEFAULT_LOGO);
  if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("data:")) {
    return getUrlWithBasePath(url);
  }
  const cleanUrl = url.replace(/\\/g, "/").startsWith("/") ? url.replace(/\\/g, "/") : `/${url.replace(/\\/g, "/")}`;
  const baseUrl = API_URL.endsWith("/") ? API_URL.slice(0, -1) : API_URL;
  return getUrlWithBasePath(`${baseUrl}${cleanUrl}`);
};

export const DynamicLogo = ({ width = 200, height = 56, className = "h-14 w-auto object-contain", skeletonClassName = "h-14 w-48 animate-pulse bg-transparent" }: DynamicLogoProps) => {
  // Every auth screen shows this on a fixed dark-green panel (or an equivalent
  // dark card in the mobile-collapsed layout), never a light one — the same
  // reason the landing page Header always uses logo_dark_url regardless of the
  // viewer's own theme. logo_dark_url comes from admin's System Preferences >
  // Branding > "Logo (Dark Mode)", via DynamicSettingsProvider's app-wide
  // settings fetch (the same source Header/Sidebar/Footer already use) —
  // this previously ignored that entirely and hardcoded a static asset, so
  // uploading a new logo in the admin never reached these screens.
  const { logo_dark_url, isSettingsLoaded } = useAppSelector((state) => state.setting);

  if (!isSettingsLoaded) {
    return <Skeleton className={skeletonClassName} />;
  }

  const logoUrl = resolveUrl(logo_dark_url);

  return <Image src={logoUrl} alt="App Logo" width={width} height={height} className={className} unoptimized priority />;
};
