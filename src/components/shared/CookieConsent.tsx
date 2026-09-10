"use client";

import { Button } from "@/src/elements/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/src/elements/ui/dialog";
import { Switch } from "@/src/elements/ui/switch";
import { useAppSelector } from "@/src/redux/hooks";
import { CookieIcon, SettingsIcon, ShieldAlertIcon } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { COOKIE_CONSENT_KEY, COOKIE_PREFERENCES_EVENT } from "@/src/data/shared";
import { useLogCookieConsentMutation } from "@/src/redux/api/settingsApi";
import { CookiePreferences } from "@/src/types/shared";

// 07 TASK 4.3 — the banner's wording/choices are hardcoded here, not
// CMS-sourced, so this is the only version of record for what a consent was
// actually given against. Bump this whenever the banner text or the cookie
// categories offered below change — a consent whose exact wording cannot be
// reproduced later proves nothing.
const COOKIE_BANNER_VERSION = "1.0";

export default function CookieConsent() {
  const pathname = usePathname();
  const cookieEnabled = useAppSelector((state) => state.setting.cookie_enabled);
  const [logCookieConsent] = useLogCookieConsentMutation();
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [showPreferences, setShowPreferences] = useState(false);
  const [preferences, setPreferences] = useState<CookiePreferences>({
    essential: true,
    analytical: true,
    marketing: true,
  });

  useEffect(() => {
    setMounted(true);
    const storedConsent = localStorage.getItem(COOKIE_CONSENT_KEY);
    if (!storedConsent) {
      setVisible(true);
      return;
    }
    // Reopening from the footer should show what was actually chosen, not the
    // all-on defaults — otherwise "adjust preferences" silently resets them.
    try {
      const parsed = JSON.parse(storedConsent);
      setPreferences({
        essential: true,
        analytical: !!parsed.analytical,
        marketing: !!parsed.marketing,
      });
    } catch {
      // Malformed stored value — fall back to the banner defaults already set.
    }
  }, []);

  // Global reopen trigger — the footer's "Cookie Preferences" link fires this
  // so a visitor can change their mind after the banner is long gone.
  useEffect(() => {
    const openPreferences = () => setShowPreferences(true);
    window.addEventListener(COOKIE_PREFERENCES_EVENT, openPreferences);
    return () => window.removeEventListener(COOKIE_PREFERENCES_EVENT, openPreferences);
  }, []);

  const isLandingRoute =
    pathname === "/" ||
    pathname === "/landing" ||
    pathname.startsWith("/page/") ||
    pathname.startsWith("/product/") ||
    pathname.startsWith("/channel/") ||
    pathname.startsWith("/auth/") ||
    pathname === "/pricing" ||
    pathname === "/features" ||
    pathname === "/contact" ||
    pathname === "/privacy-policy" ||
    pathname === "/terms";

  // Only the first-visit banner is route-gated. The preferences dialog itself
  // must stay available everywhere — it is global (mounted in layout.tsx) so
  // the footer link can reopen it on any page, long after the banner is gone.
  if (!mounted || !cookieEnabled) return null;
  const showBanner = isLandingRoute && visible;

  const setCookie = (name: string, value: string, days: number) => {
    const expires = new Date();
    expires.setTime(expires.getTime() + days * 24 * 60 * 60 * 1000);
    document.cookie = `${name}=${encodeURIComponent(value)};expires=${expires.toUTCString()};path=/;SameSite=Lax;Secure`;
  };

  const handleConsent = async (
    type: "accept" | "decline" | "preferences",
    customPrefs?: CookiePreferences,
  ) => {
    const consentId = `consent_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
    const finalPrefs = customPrefs || {
      essential: true,
      analytical: type === "accept",
      marketing: type === "accept",
    };

    const consentData = {
      consentId,
      ...finalPrefs,
    };

    // Save locally
    localStorage.setItem(COOKIE_CONSENT_KEY, JSON.stringify(consentData));
    setCookie(COOKIE_CONSENT_KEY, JSON.stringify(consentData), 365);

    // Send log to backend
    try {
      await logCookieConsent({
        consent_id: consentId,
        consent_type: type,
        preferences: finalPrefs,
        banner_version: COOKIE_BANNER_VERSION,
        user_agent: typeof window !== "undefined" ? navigator.userAgent : "",
      }).unwrap();
    } catch (error) {
      console.error("Failed to log cookie consent:", error);
    }

    setVisible(false);
    setShowPreferences(false);

    // Dispatch global event for custom scripts listening to consent updates
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("cookie-consent-updated", { detail: finalPrefs }),
      );
    }
  };

  return (
    <>
      {/* Banner — first-visit only, landing routes only */}
      {showBanner && (
        <div className="cookie-consent-banner animate-in slide-in-from-bottom-5 duration-300">
          <div className="bg-white/95 dark:bg-zinc-950/95 backdrop-blur-xl border border-zinc-200/80 dark:border-zinc-800 shadow-2xl rounded-2xl p-4 sm:p-5 flex flex-col gap-3 sm:gap-4">
            <div className="flex gap-3 items-start">
              <div className="p-2 bg-emerald-500/10 dark:bg-emerald-500/20 rounded-xl text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5">
                <CookieIcon className="size-5" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-sm text-zinc-900 dark:text-zinc-50">
                  Cookie Preferences
                </h3>
                <p className="text-[11.5px] sm:text-xs text-zinc-600 dark:text-zinc-400 mt-1 leading-relaxed">
                  We use cookies to enhance your browsing experience, serve personalized content, and analyze our traffic. By clicking &quot;Accept All&quot;, you consent to our use of cookies.
                </p>
              </div>
            </div>
            
            {/* Actions: Responsive layout with Manage Settings + Reject/Accept actions */}
            <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-zinc-100 dark:border-zinc-800/60 sm:items-center sm:justify-between">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowPreferences(true)}
                className="w-full sm:w-auto h-8.5 text-xs font-semibold px-3 flex items-center justify-center gap-1.5 bg-transparent hover:bg-zinc-100 dark:hover:bg-zinc-800 border-zinc-200 dark:border-zinc-800"
              >
                <SettingsIcon className="size-3.5 shrink-0" />
                <span>Manage Settings</span>
              </Button>
              <div className="grid grid-cols-2 gap-2 w-full sm:w-auto sm:flex sm:items-center">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleConsent("decline")}
                  className="h-8.5 text-xs font-semibold px-3 hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-zinc-200/60 dark:border-zinc-800"
                >
                  Reject All
                </Button>
                <Button
                  variant="default"
                  size="sm"
                  onClick={() => handleConsent("accept")}
                  className="h-8.5 text-xs font-bold px-3.5 bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm"
                >
                  Accept All
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Settings Modal — always available, reopenable from the footer */}
      <Dialog open={showPreferences} onOpenChange={setShowPreferences}>
        <DialogContent className="max-w-md bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-2xl p-6">
          <DialogHeader className="gap-1">
            <DialogTitle className="text-lg font-bold flex items-center gap-2 text-zinc-900 dark:text-zinc-50">
              <ShieldAlertIcon className="size-5 text-primary" />
              Customize Consent Preferences
            </DialogTitle>
            <DialogDescription className="text-xs text-zinc-500 dark:text-zinc-400">
              You can choose which categories of cookies you want to accept or
              decline. Essential cookies cannot be disabled.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-4 my-4">
            {/* Essential */}
            <div className="flex items-center justify-between p-3 rounded-lg bg-zinc-50 dark:bg-zinc-900/40 border border-zinc-100 dark:border-zinc-800/40">
              <div className="flex flex-col gap-1 pr-4">
                <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                  Strictly Necessary Cookies (Always Active)
                </span>
                <span className="text-[10px] text-zinc-400 dark:text-zinc-500">
                  These cookies are essential for website security, user
                  authentication, and basic functions.
                </span>
              </div>
              <Switch checked disabled size="sm" />
            </div>

            {/* Analytics */}
            <div className="flex items-center justify-between p-3 rounded-lg bg-zinc-50 dark:bg-zinc-900/40 border border-zinc-100 dark:border-zinc-800/40">
              <div className="flex flex-col gap-1 pr-4">
                <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                  Analytical/Performance Cookies
                </span>
                <span className="text-[10px] text-zinc-400 dark:text-zinc-500">
                  These allow us to count visits, analyze traffic sources, and
                  monitor platform performance to improve user experience.
                </span>
              </div>
              <Switch
                checked={preferences.analytical}
                onCheckedChange={(val) =>
                  setPreferences((prev) => ({ ...prev, analytical: val }))
                }
                size="sm"
              />
            </div>

            {/* Marketing */}
            <div className="flex items-center justify-between p-3 rounded-lg bg-zinc-50 dark:bg-zinc-900/40 border border-zinc-100 dark:border-zinc-800/40">
              <div className="flex flex-col gap-1 pr-4">
                <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                  Marketing/Advertising Cookies
                </span>
                <span className="text-[10px] text-zinc-400 dark:text-zinc-500">
                  These track users across websites to enable display of
                  relevant ads, campaigns, and audience segmentation.
                </span>
              </div>
              <Switch
                checked={preferences.marketing}
                onCheckedChange={(val) =>
                  setPreferences((prev) => ({ ...prev, marketing: val }))
                }
                size="sm"
              />
            </div>
          </div>

          <DialogFooter className="flex sm:flex-row gap-2 justify-end">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowPreferences(false)}
              className="text-xs border-zinc-200 dark:border-zinc-800 bg-transparent hover:bg-zinc-50 dark:hover:bg-zinc-900"
            >
              Cancel
            </Button>
            <Button
              variant="default"
              size="sm"
              onClick={() => handleConsent("preferences", preferences)}
              className="text-xs"
            >
              Save Preferences
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
