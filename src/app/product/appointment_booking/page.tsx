import type { Metadata } from "next";
import { buildMarketingMetadata } from "@/src/lib/seo";
import BookingPage from "@/src/components/product/appointment_booking/BookingPage";
import { getCmsPageBySlug } from "@/src/lib/cms.server";

// Server component: CMS content is fetched during render so the copy ships in the
// initial HTML. The presentational tree stays a client component — it still needs
// hooks for its CTA and animations — but receives the data as props instead of
// fetching it in the browser, which is what left crawlers looking at a spinner.
export async function generateMetadata(): Promise<Metadata> {
  return buildMarketingMetadata({
    path: "/product/appointment_booking",
    slug: "appointment_booking",
    fallbackTitle: "Automate Appointments and Timelines on WhatsApp Flows",
    fallbackDescription: "Let clients pick dates, select practitioners, and book appointments inside WhatsApp without loading websites.",
  });
}

export default async function AppointmentBookingContainer() {
  const pageData = await getCmsPageBySlug("appointment_booking");

  return <BookingPage pageData={pageData} />;
}
