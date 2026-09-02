import React from "react";
import Header from "@/src/components/landing/Header";
import LandingFooter from "@/src/components/landing/LandingFooter";
import type { Metadata } from "next";
import { buildMarketingMetadata } from "@/src/lib/seo";
import DataRequestForm from "@/src/components/compliance/DataRequestForm";

export async function generateMetadata(): Promise<Metadata> {
  return buildMarketingMetadata({
    path: "/data-request",
    fallbackTitle: "Your Data Rights",
    fallbackDescription: "Exercise your rights under the Digital Personal Data Protection Act, 2023 — access, correction, erasure, or withdrawal of consent.",
  });
}

export default function DataRequestPage() {
  return (
    <main className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-900">
      <Header />

      <div className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-24">
        <div className="mb-10 border-b border-slate-200 dark:border-slate-800 pb-8">
          <h1 className="text-4xl md:text-5xl font-black mb-4 text-slate-900 dark:text-white tracking-tight">
            Your Data Rights
          </h1>
          <p className="text-slate-600 dark:text-slate-400 max-w-2xl">
            Under the Digital Personal Data Protection Act, 2023 you can ask to see the personal data held about you, to have it corrected or deleted, or to withdraw your consent. Use this form to make that request.
          </p>
        </div>

        <DataRequestForm />
      </div>

      <LandingFooter />
    </main>
  );
}
