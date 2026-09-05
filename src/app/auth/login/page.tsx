import type { Metadata } from "next";
import { Suspense } from "react";
import LoginRoute from "@/src/components/auth/LoginRoute";
import { buildMarketingMetadata } from "@/src/lib/seo";

// robots.txt allows this route, so Google crawls it, but it was a client
// component and shipped with no canonical. It is deliberately absent from the
// sitemap (dropped 08-18) — a canonical is still needed for the crawls that
// reach it from links. Title and description are the form's own copy
// ("Welcome Back" / sign_in_description), not new claims.
export async function generateMetadata(): Promise<Metadata> {
  return buildMarketingMetadata({
    path: "/auth/login",
    fallbackTitle: "Sign In to Your Account",
    fallbackDescription:
      "Sign in to manage campaigns, automation, templates, and chats across WhatsApp, Instagram, Facebook and Telegram.",
  });
}

// LoginRoute (and the LoginForm it renders) reads callbackUrl via useSearchParams(),
// which opts a client component out of prerendering unless wrapped in Suspense —
// see the same note on src/app/auth/impersonate/page.tsx.
const Page = () => {
  return (
    <Suspense fallback={null}>
      <LoginRoute />
    </Suspense>
  );
};

export default Page;
