import type { Metadata } from "next";
import { RegisterPage } from "@/src/components/auth/RegisterForm";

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


// This is an auth form page — it has no indexable content worth ranking and
// when registration is disabled the page renders an <h1>Registration Disabled</h1>
// which Google overrides the <title> with and surfaces as a sitelink. noindex
// removes it from search results permanently without affecting the login page.
export const metadata: Metadata = {
  title: "Create Your Wapzio Account",
  description:
    "Sign up for Wapzio to automate WhatsApp, Instagram and Facebook conversations with a shared team inbox, broadcast campaigns and chat automation.",
  robots: {
    index: false,
    follow: false,
  },
};

const Page = () => {
  return <RegisterPage />;
};

export default Page;
