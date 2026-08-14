"use client";

import { useEffect } from "react";
import { useTheme } from "next-themes";
import { useAppSelector } from "@/src/redux/hooks";

/**
 * The two client-side behaviours the marketing pages need, without blocking SSR.
 *
 * ProductLayout does both of these for /product and /channel. Pages that bring
 * their own chrome — /guides has a full-height layout and its own Header — use
 * this instead so they keep the same semantics.
 *
 * Children render on the first pass, including on the server. The white-label
 * check waits for settings to load, because treating "not loaded yet" as
 * "disabled" would blank the server-rendered HTML, which is exactly the bug this
 * whole change set out to fix.
 */
const LightThemeShell = ({ children }: { children: React.ReactNode }) => {
  const { landing_page_enabled, isSettingsLoaded } = useAppSelector((state) => state.setting);
  const { theme, setTheme } = useTheme();

  useEffect(() => {
    const previousTheme = theme;
    setTheme("light");
    return () => {
      if (previousTheme) {
        setTheme(previousTheme);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [setTheme]);

  if (isSettingsLoaded && landing_page_enabled === false) return null;

  return <>{children}</>;
};

export default LightThemeShell;
