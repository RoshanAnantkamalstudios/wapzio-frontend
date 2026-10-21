"use client";

import { useGetUserSettingsQuery } from "@/src/redux/api/settingsApi";

/**
 * Has this account set up AI yet?
 *
 * Wapzio runs every AI feature on the tenant's own model and their own key,
 * chosen under AI settings. There is no platform key. A client without one is
 * not missing anything they need: every screen that offers Build with AI keeps
 * its full manual path, and the AI button is an extra beside it — never a
 * replacement for it, and never a gate in front of it.
 *
 * So this hook decides one thing only: whether the Build with AI button should
 * run, or should first tell the client where the key goes. It never hides the
 * button. A client who cannot see the feature cannot decide they want it.
 */
export const useAiReady = () => {
  const { data, isLoading, isFetching } = useGetUserSettingsQuery();

  const settings = data?.data;
  const hasModel = !!settings?.ai_model;
  const hasKey = !!settings?.api_key;

  return {
    /** Both a model and a key are stored, so an AI call can be attempted. */
    ready: hasModel && hasKey,
    hasModel,
    hasKey,
    /** True until the first answer — the button waits rather than guessing. */
    isLoading: isLoading || isFetching,
  };
};

export default useAiReady;
