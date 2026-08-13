"use client";

import { useEffect, useState } from "react";

/**
 * False during SSR and on the first client render, true from the first effect on.
 *
 * Use it to guard markup whose *structure* depends on settings that arrive
 * asynchronously (redux `state.setting`, RTK Query results). Those values start
 * out unloaded on the server, but DynamicSettingsProvider's effects can commit
 * before an inner subtree finishes hydrating, so the client re-renders that
 * subtree with loaded values and React reports a hydration mismatch against the
 * server HTML.
 *
 * This was latent until the public routes started server-rendering for real:
 * the root layout previously returned <Loading /> for every route, so the server
 * HTML and the first client render trivially agreed and every settings-driven
 * mismatch was masked.
 *
 * Only needed where the loaded/unloaded states produce *different DOM*. Where a
 * skeleton is swapped for text in the same element (the usual pattern in
 * LoginForm) React reconciles it without complaint.
 */
export const useHydrated = (): boolean => {
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
  }, []);

  return hydrated;
};

export default useHydrated;
