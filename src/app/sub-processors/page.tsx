import React from "react";
import Header from "@/src/components/landing/Header";
import LandingFooter from "@/src/components/landing/LandingFooter";
import type { Metadata } from "next";
import { buildMarketingMetadata } from "@/src/lib/seo";
import SubProcessorRegister from "@/src/components/compliance/SubProcessorRegister";

export async function generateMetadata(): Promise<Metadata> {
  return buildMarketingMetadata({
    path: "/sub-processors",
    fallbackTitle: "Sub-processors",
    fallbackDescription: "The third parties that process personal data on our behalf, what they do, and where they hold it.",
  });
}

export default function SubProcessorsPage() {
  return (
    <main className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-900">
      <Header />

      <div className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-24">
        <div className="mb-10 border-b border-slate-200 dark:border-slate-800 pb-8">
          <h1 className="text-4xl md:text-5xl font-black mb-4 text-slate-900 dark:text-white tracking-tight">
            Sub-processors
          </h1>
          <p className="text-slate-600 dark:text-slate-400 max-w-2xl">
            This register lists every third party that processes personal data on our behalf as part of delivering the service. It is maintained under clause 2.6 of our Data Processing Agreement.
          </p>
        </div>

        <SubProcessorRegister />
      </div>

      <LandingFooter />
    </main>
  );
}
