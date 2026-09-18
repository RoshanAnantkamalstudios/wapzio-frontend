import JsonLd from "@/src/components/seo/JsonLd";
import { breadcrumbSchema, faqSchema } from "@/src/lib/structured-data";
import { ROUTE_LABELS } from "@/src/constants/cms-canonical";
import type { Metadata } from "next";
import { buildMarketingMetadata } from "@/src/lib/seo";
import SharedInboxPage from "@/src/components/product/shared_team_inbox/SharedInboxPage";
import ProductLayout from "@/src/components/product/ProductLayout";
import { getCmsPageBySlug } from "@/src/lib/cms.server";

// CMS-backed: rendered per request rather than served from the build-time
// prerender. These pages were frozen at whatever the last deploy built - an
// image swapped in the admin panel never reached the public site - because the
// route stayed a static prerender and nothing invalidated it. Freshness is now
// handled by the 60s memo in cms.server.ts, not by Next's route cache.
export const dynamic = "force-dynamic";


// Server component: CMS content is fetched during render so the copy ships in the
// initial HTML. The presentational tree stays a client component — it still needs
// hooks for its CTA and animations — but receives the data as props instead of
// fetching it in the browser, which is what left crawlers looking at a spinner.
export async function generateMetadata(): Promise<Metadata> {
  return buildMarketingMetadata({
    path: "/product/shared_team_inbox",
    slug: "shared_team_inbox",
    fallbackTitle: "One Unified Shared Inbox for Collaboration",
    fallbackDescription: "Bring all your WhatsApp, Instagram, and Facebook conversations into a single desktop viewport.",
  });
}

const defaultInboxFaqs = [
  {
    question: "Do agents need their own separate mobile devices?",
    answer: "No. The entire workspace runs on a single official WhatsApp Business API profile or social page. Support agents login through their own dashboard accounts and share access dynamically.",
  },
  {
    question: "How does the contact masking / privacy control feature work?",
    answer: "Admins can enable contact masking in settings. Once activated, phone numbers are masked on the screen (e.g. +1 •••• ••-9922). Agents can send and receive texts, but cannot view or export complete contact numbers.",
  },
  {
    question: "Can we write notes to other team members during a chat?",
    answer: "Yes. Private Internal Notes can be written directly on the chat flow. They are highlighted with a distinct yellow theme and are completely invisible to customers.",
  },
  {
    question: "How do AI suggestions and text transformation work?",
    answer: "Our integrated LLM evaluates the client question and context to draft a reply instantly. Agents can hit the \"Suggest Reply\" button to insert it or use the rewrite panel to adjust tone guidelines.",
  },
  {
    question: "Can we track agent response times and SLA metrics?",
    answer: "Yes, the Shared Inbox provides real-time analytics for First Response Time (FRT), resolution speed, daily conversation volume, and agent performance leaderboards.",
  },
];

export default async function SharedTeamInboxContainer() {
  const pageData = await getCmsPageBySlug("shared_team_inbox");

  const rawFaqs = pageData?.data?.dynamic_content?.faqs?.items;
  const faqList = Array.isArray(rawFaqs) && rawFaqs.length > 0 ? rawFaqs : defaultInboxFaqs;

  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: ROUTE_LABELS["shared_team_inbox"], path: "/product/shared_team_inbox" },
        ])}
      />
      {Array.isArray(faqList) && faqList.length > 0 && (
        <JsonLd data={faqSchema(faqList)} />
      )}
      <ProductLayout>
        <SharedInboxPage pageData={pageData} />
      </ProductLayout>
    </>
  );
}
