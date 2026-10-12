"use client";

import { useCallback, useMemo } from "react";
import { useAppSelector } from "@/src/redux/hooks";
import { useGetUserSubscriptionQuery } from "@/src/redux/api/subscriptionApi";
import { MENUITEMS } from "@/src/data/SidebarList";
import { LOCKED_MODULE_KEYS, ModuleKey, moduleForSidebarItem } from "@/src/data/ModuleRegistry";
import { ROUTES, TELEGRAM_UI_ENABLED } from "@/src/constants";

export const useFeatureAccess = () => {
  const { isAuthenticated, user } = useAppSelector((state) => state.auth);
  const { setting } = useAppSelector((state) => state.setting);
  const { data: subscriptionRes, isLoading: subLoading } = useGetUserSubscriptionQuery(undefined, {
    skip: !isAuthenticated,
  });

  const enabledFeatures = useMemo(() => {
    if (!subscriptionRes?.success) return null;
    const sub = subscriptionRes.data;
    if (sub?.enabled_features && Object.keys(sub.enabled_features).length > 0) {
      return { ...sub.enabled_features };
    }
    return {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ...((sub?.plan_id as any)?.enabled_features || {}),
    };
  }, [subscriptionRes]);

  const planFeatures = useMemo(() => {
    if (!subscriptionRes?.success) return null;
    const sub = subscriptionRes.data;
    if (sub?.features && Object.keys(sub.features).length > 0) {
      return { ...sub.features };
    }
    return {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ...((sub?.plan_id as any)?.features || {}),
    };
  }, [subscriptionRes]);

  /**
   * Module scoping — the custom-plan gate.
   *
   * Only plans a super admin marked module-scoped carry this; everything else
   * reports false here and none of the module logic below does anything.
   */
  const moduleScoped = useMemo(() => {
    if (!subscriptionRes?.success) return false;
    const sub = subscriptionRes.data;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return (sub as any)?.module_scoped === true;
  }, [subscriptionRes]);

  const grantedModules = useMemo(() => {
    if (!subscriptionRes?.success) return null;
    const sub = subscriptionRes.data;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return ((sub as any)?.modules || {}) as Record<string, boolean>;
  }, [subscriptionRes]);

  const isModuleAllowed = useCallback(
    (moduleKey?: ModuleKey | null) => {
      if (user?.isSelfTenant) return true;
      // Until the subscription lands we cannot tell a restricted plan from an
      // unrestricted one. Answering "allowed" here would flash the full sidebar
      // and then collapse it; the Sidebar renders its skeleton while isLoading.
      if (subLoading) return true;
      if (!moduleScoped) return true;
      if (!moduleKey) return false;
      if (LOCKED_MODULE_KEYS.includes(moduleKey)) return true;
      return grantedModules?.[moduleKey] === true;
    },
    [moduleScoped, grantedModules, subLoading, user?.isSelfTenant]
  );

  const isFeatureEnabled = useCallback(
    (featureKey?: string) => {
      if (user?.isSelfTenant) return true;
      if (!featureKey) return true;
      if (subLoading) return true;

      // Facebook specific sub-features check (requires omnichannel_facebook)
      if (
        (featureKey === "facebookAds_campaign" || featureKey === "facebook_lead") &&
        planFeatures &&
        planFeatures["omnichannel_facebook"] === false
      ) {
        return false;
      }
      
      // Check merged enabled_features map first
      if (enabledFeatures && enabledFeatures[featureKey] === false) return false;
      
      // Check features map next (handling boolean plan toggles)
      if (planFeatures && planFeatures[featureKey] === false) return false;
      if (planFeatures && planFeatures[featureKey] === true) return true;
      if (planFeatures && typeof planFeatures[featureKey] === 'number') return true;
      
      if (enabledFeatures && enabledFeatures[featureKey] === true) return true;
      
      // Feature is undefined in the user's snapshot
      return false;
    },
    [enabledFeatures, planFeatures, subLoading, user?.isSelfTenant]
  );

  const isPlatformAllowed = useCallback(
    (platform: string) => {
      // Telegram is hidden from the client UI regardless of plan or platform
      // settings — see constants/featureFlags.ts. The backend still serves it.
      if (platform === "telegram" && !TELEGRAM_UI_ENABLED) return false;
      if (!setting || !setting.omnichannel_platforms) return true;
      return setting.omnichannel_platforms.includes(platform);
    },
    [setting]
  );

  const getPlatformFromSection = useCallback((section?: string) => {
    if (section === "telegram_sidebar_title") return "telegram";
    if (section === "facebook_sidebar_title") return "facebook";
    // Meta Ads is its own sidebar group but the same connection and the same
    // channel entitlement as Facebook.
    if (section === "meta_ads_sidebar_title") return "facebook";
    if (section === "instagram_sidebar_title") return "instagram";
    if (section === "twitter_sidebar_title") return "twitter";
    return null;
  }, []);

  const getEnabledChannels = useCallback(() => {
    if (user?.isSelfTenant) {
      return {
        facebook: isPlatformAllowed("facebook"),
        instagram: isPlatformAllowed("instagram"),
        telegram: isPlatformAllowed("telegram"),
        twitter: isPlatformAllowed("twitter"),
        whatsapp: true
      };
    }
    if (subLoading) {
      return { facebook: true, instagram: true, telegram: TELEGRAM_UI_ENABLED, twitter: true, whatsapp: true };
    }

    const checkEnabled = (key: string) => {
      if (!planFeatures && !enabledFeatures) return true;
      const inPlan = planFeatures ? (planFeatures[key] === true || planFeatures[key] === "true") : false;
      const inEnabled = enabledFeatures ? (enabledFeatures[key] === true || enabledFeatures[key] === "true") : false;
      return inPlan || inEnabled;
    };

    return {
      facebook: checkEnabled("omnichannel_facebook") && isPlatformAllowed("facebook"),
      instagram: checkEnabled("omnichannel_instagram") && isPlatformAllowed("instagram"),
      telegram: checkEnabled("omnichannel_telegram") && isPlatformAllowed("telegram"),
      twitter: checkEnabled("omnichannel_twitter") && isPlatformAllowed("twitter"),
      whatsapp: true,
    };
  }, [planFeatures, enabledFeatures, subLoading, user?.isSelfTenant, isPlatformAllowed]);

  const isPathEnabled = useCallback(
    (path: string) => {
      const item = MENUITEMS.find((m) => m.path === path || path.startsWith(m.path + "/"));
      if (!item) return true;

      // On a module-scoped plan the module decides first: a screen outside the
      // plan is not "locked", it does not exist for this tenant.
      if (!isModuleAllowed(moduleForSidebarItem(item.path, item.section))) return false;

      const platform = getPlatformFromSection(item.section);
      if (platform && !isPlatformAllowed(platform)) {
        return false;
      }

      const enabled = getEnabledChannels();
      if (item.section === "telegram_sidebar_title") {
        if (!enabled.telegram) return false;
      }
      if (item.section === "facebook_sidebar_title" || item.section === "meta_ads_sidebar_title") {
        if (!enabled.facebook) return false;
        if (item.path === ROUTES.FacebookLead && !isFeatureEnabled("facebook_lead")) return false;
      }
      if (item.section === "instagram_sidebar_title") {
        if (!enabled.instagram) return false;
      }
      if (item.section === "twitter_sidebar_title") {
        if (!enabled.twitter) return false;
      }

      if (!item.featureKey) return true;
      return isFeatureEnabled(item.featureKey);
    },
    [isFeatureEnabled, getEnabledChannels, isPlatformAllowed, getPlatformFromSection, isModuleAllowed]
  );

  return {
    isFeatureEnabled,
    isPathEnabled,
    isModuleAllowed,
    moduleScoped,
    grantedModules,
    enabledFeatures,
    planFeatures,
    getEnabledChannels,
    isPlatformAllowed,
    getPlatformFromSection,
    isLoading: subLoading
  };
};
