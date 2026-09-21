import type { Metadata } from "next";
import { RegisterPage } from "@/src/components/auth/RegisterForm";

// This is an auth form page — it has no indexable content worth ranking and
// when registration is disabled the page renders an <h1>Registration Disabled</h1>
// which Google overrides the <title> with and surfaces as a sitelink. noindex
// removes it from search results permanently without affecting the login page.
export const metadata: Metadata = {
  title: "Create Your Wapzio Account",
  description:
    "Sign up for Wapzio to automate WhatsApp, Instagram, Facebook and Telegram conversations with a shared team inbox, broadcast campaigns and chat automation.",
  robots: {
    index: false,
    follow: false,
  },
};

const Page = () => {
  return <RegisterPage />;
};

export default Page;
