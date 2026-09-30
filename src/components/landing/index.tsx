"use client";

import Connect from "./Connect";
import Faq from "./Faq";
import Features from "./Features";
import Footer from "./Footer";
import Header from "./Header";
import Home from "./Home";
import HowItWorks from "./HowItWorks";
import PricingPlan from "./PricingPlan";
import ScrollReveal from "./ScrollReveal";
import TapTop from "./TapTop";
import Testimonial from "./Testimonial";
import { useGetLandingPageQuery } from "../../redux/api/landingPageApi";
import { useEffect } from "react";
import { useTheme } from "next-themes";
import Loading from "@/src/components/shared/Loading";
import { useAppSelector } from "../../redux/hooks";
import { useRouter } from "next/navigation";
import { ROUTES } from "@/src/constants";

// initialData is the landing document fetched on the server by app/page.tsx, so the
// homepage's copy, headings and — the point of Phase 6 — its links to every product
// and channel page are in the server-rendered HTML. The client query still runs and
// takes over once it resolves, keeping the content fresh.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const Landing = ({ initialData }: { initialData?: any }) => {
  const { data: landingData, isLoading, error } = useGetLandingPageQuery();
  const { theme, setTheme } = useTheme();
  const router = useRouter();
  const { landing_page_enabled, isSettingsLoaded } = useAppSelector((state) => state.setting);

  const data = landingData?.data ?? initialData ?? null;

  useEffect(() => {
    if (isSettingsLoaded && landing_page_enabled === false) {
      router.replace(ROUTES.Login);
    }
  }, [landing_page_enabled, isSettingsLoaded, router]);

  useEffect(() => {
    const previousTheme = theme;
    setTheme("light");
    return () => {
      if (previousTheme) {
        setTheme(previousTheme);
      }
    };
  }, [setTheme, theme]);

  useEffect(() => {
    if (!isLoading && isSettingsLoaded && landingData?.data) {
      const handleScrollToHash = () => {
        const hash = window.location.hash;
        if (hash) {
          const id = hash.replace("#", "");
          const element = document.getElementById(id);
          if (element) {
            element.scrollIntoView({ behavior: "smooth", block: "start" });
          }
        }
      };

      // Run after a short delay to ensure DOM layout has completed
      const timer = setTimeout(handleScrollToHash, 300);

      window.addEventListener("hashchange", handleScrollToHash);
      return () => {
        clearTimeout(timer);
        window.removeEventListener("hashchange", handleScrollToHash);
      };
    }
  }, [isLoading, isSettingsLoaded, landingData]);

  // Only the spinner when there is genuinely nothing to show. This used to also
  // wait on isLoading and isSettingsLoaded, neither of which can ever be resolved
  // on the server, so the server always rendered the spinner and the homepage
  // shipped as an empty shell.
  if (!data) {
    if (isLoading) return <Loading />;

    if (error) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-landing-card-dark text-white">
          <h2 className="text-2xl font-bold mb-4">Oops! Something went wrong.</h2>
          <p className="text-gray-400">Failed to load the landing page. Please try again later.</p>
        </div>
      );
    }

    return <Loading />;
  }

  // Treat "settings not loaded yet" as enabled rather than disabled — the reverse
  // would blank the server HTML again. The effect above still redirects once
  // settings arrive and say the landing page is off.
  if (isSettingsLoaded && landing_page_enabled === false) {
    return null;
  }

  return (
    <div className="overflow-x-hidden">
      <Header />
      <ScrollReveal direction="fade" duration={600}>
        <Home data={data.hero_section} />
      </ScrollReveal>
      <ScrollReveal direction="up" duration={800}>
        <Features data={data.features_section} />
      </ScrollReveal>
      <ScrollReveal direction="up" duration={800}>
        <HowItWorks data={data.platform_section} />
      </ScrollReveal>
      <ScrollReveal direction="up" duration={800}>
        <PricingPlan data={data.pricing_section} />
      </ScrollReveal>
      <ScrollReveal direction="up" duration={800}>
        <Testimonial data={data.testimonials_section} />
      </ScrollReveal>
      <ScrollReveal direction="up" duration={800}>
        <Faq data={data.faq_section} />
      </ScrollReveal>
      <ScrollReveal direction="up" duration={800}>
        <Connect data={data.contact_section} />
      </ScrollReveal>
      <Footer data={data.footer_section} contactPhone={data.contact_section?.phone_no} />
      <TapTop />
    </div>
  );
};

export default Landing;
