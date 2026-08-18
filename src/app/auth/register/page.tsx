import type { Metadata } from "next";
import { RegisterPage } from "@/src/components/auth/RegisterForm";
import { buildMarketingMetadata } from "@/src/lib/seo";

// This route is submitted in the sitemap but was a client component, so it
// shipped with no <title>, no description and no canonical — the only page in
// the sitemap missing all three. The page itself still renders on the client;
// only the metadata is resolved on the server.
export async function generateMetadata(): Promise<Metadata> {
  return buildMarketingMetadata({
    path: "/auth/register",
    fallbackTitle: "Create Your Wapzio Account",
    fallbackDescription:
      "Sign up for Wapzio to automate WhatsApp, Instagram, Facebook and Telegram conversations with a shared team inbox, broadcast campaigns and chat automation.",
  });
}

const Page = () => {
  return <RegisterPage />;
};

export default Page;
