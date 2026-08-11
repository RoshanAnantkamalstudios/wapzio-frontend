"use client";

import Footer from "./Footer";
import { useGetLandingPageQuery } from "@/src/redux/api/landingPageApi";
import { FooterSection } from "@/src/types/landingPage";

/**
 * Footer for the static marketing/legal pages, which are server components and so can't
 * query the landing API themselves. Pulls the same admin-managed footer_section the
 * landing page uses, so the bottom bar stays in sync everywhere instead of being stubbed.
 */
const LandingFooter = () => {
  const { data: landingData } = useGetLandingPageQuery();
  const footerData = landingData?.data?.footer_section;

  if (!footerData) return null;

  return <Footer data={footerData as FooterSection} contactPhone={landingData?.data?.contact_section?.phone_no} />;
};

export default LandingFooter;
