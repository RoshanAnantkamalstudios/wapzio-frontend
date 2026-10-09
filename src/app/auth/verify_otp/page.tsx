"use client";
import { OTPVerificationPage } from "@/src/components/auth/OTPVerification";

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


const Page = () => {
  return <OTPVerificationPage type="forgot_password" />;
};

export default Page;
