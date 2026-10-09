import type { Metadata } from "next";
import { Suspense } from "react";
import LoginRoute from "@/src/components/auth/LoginRoute";
import { buildMarketingMetadata } from "@/src/lib/seo";

/*
 * Never cache this page.
 *
 * Next prerendered it and served it back with `s-maxage=31536000` — a year —
 * so the route cache kept answering with a build-old document that survived
 * every deploy and every pm2 restart. The symptom was a sign-up form that would
 * not change no matter how many times it was correctly rebuilt and shipped;
 * only a query string, which makes a different cache key, showed the new page.
 *
 * An auth form is the last thing that should be a year-cached static document:
 * it carries CSRF-adjacent state, reCAPTCHA, and whatever the admin last
 * configured on the auth-page setup screen.
 */
export const dynamic = "force-dynamic";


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
      "Sign in to manage campaigns, automation, templates, and chats across WhatsApp, Instagram and Facebook.",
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
