import React from "react";
import Header from "@/src/components/landing/Header";
import LandingFooter from "@/src/components/landing/LandingFooter";
import type { Metadata } from "next";
import { buildMarketingMetadata } from "@/src/lib/seo";
import GrievanceForm from "@/src/components/compliance/GrievanceForm";

export async function generateMetadata(): Promise<Metadata> {
  return buildMarketingMetadata({
    path: "/grievance-redressal",
    fallbackTitle: "Grievance Redressal",
    fallbackDescription: "Raise a grievance about messages you received or about how your personal data was handled. Acknowledged within 24 hours, resolved within 15 days.",
  });
}

export default function GrievanceRedressalPage() {
  return (
    <main className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-900">
      <Header />

      <div className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-24">
        <div className="mb-10 border-b border-slate-200 dark:border-slate-800 pb-8">
          <h1 className="text-4xl md:text-5xl font-black mb-4 text-slate-900 dark:text-white tracking-tight">
            Grievance Redressal
          </h1>
          <p className="text-slate-600 dark:text-slate-400 max-w-2xl">
            If you received a message you did not agree to, or you are concerned about how your personal data has been handled, tell us here. We acknowledge every grievance within 24 hours and resolve it within 15 days, as required by Rule 3(2) of the IT (Intermediary Guidelines and Digital Media Ethics Code) Rules, 2021.
          </p>
        </div>

        <GrievanceForm />
      </div>

      <LandingFooter />
    </main>
  );
}
