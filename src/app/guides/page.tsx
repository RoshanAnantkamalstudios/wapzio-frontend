"use client";

import { useEffect } from "react";
import { useTheme } from "next-themes";
import Header from "@/src/components/landing/Header";
import GuideContainer from "@/src/components/guide/GuideContainer";
import Loading from "@/src/app/loading";
import { useGetLandingPageQuery } from "@/src/redux/api/landingPageApi";
import { useAppSelector } from "@/src/redux/hooks";

const PublicGuidesPage = () => {
  const { isLoading } = useGetLandingPageQuery();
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

  if (isLoading || !isSettingsLoaded) return <Loading />;

  if (landing_page_enabled === false) return null;

  return (
    <div className="h-screen flex flex-col bg-[var(--soft-white)] text-slate-900">
      <Header isColor />
      <main className="flex-1 pt-20 min-h-0 [&_>_div]:h-full">
        <GuideContainer />
      </main>
    </div>
  );
};

export default PublicGuidesPage;
