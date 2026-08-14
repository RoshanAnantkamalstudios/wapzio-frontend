import React from "react";
import Header from "@/src/components/landing/Header";
import LandingFooter from "@/src/components/landing/LandingFooter";
import { Info, Shield, ShieldAlert, CheckCircle2, XCircle, Clock, AlertTriangle } from "lucide-react";
import type { Metadata } from "next";
import { buildMarketingMetadata } from "@/src/lib/seo";

/** See privacy-policy/page.tsx — same reason, same rule: h1 and opening paragraph. */
export async function generateMetadata(): Promise<Metadata> {
  return buildMarketingMetadata({
    path: "/refund-policy",
    fallbackTitle: "Refund Policy",
    fallbackDescription:
      "Wapzio offers a comprehensive 21-Day Money-Back Guarantee for eligible subscriptions purchased directly through the Wapzio platform.",
  });
}

export default function RefundPolicyPage() {
  return (
    <main className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-900">
      <Header />
      
      <div className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-24">
        {/* Header Section */}
        <div className="mb-12 border-b border-slate-200 dark:border-slate-800 pb-8">
          <h1 className="text-4xl md:text-5xl font-black mb-6 text-slate-900 dark:text-white tracking-tight">
            Refund Policy
          </h1>
          <div className="flex flex-wrap gap-4 text-sm text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Version: 1.0</span>
            <span className="flex items-center gap-2"><Info className="w-4 h-4 text-blue-500" /> Effective Date: August 4, 2026</span>
            <span className="flex items-center gap-2"><Clock className="w-4 h-4 text-indigo-500" /> Last Updated: August 4, 2026</span>
          </div>
        </div>

        <div className="prose prose-slate dark:prose-invert max-w-none prose-headings:font-bold prose-h2:text-3xl prose-h2:mt-12 prose-h3:text-2xl prose-h3:mt-8 prose-p:leading-relaxed prose-p:text-slate-600 dark:prose-p:text-slate-300">
          
          <p className="text-lg lead">
            At Anantkamal Software Labs, customer satisfaction is a core value. We understand that choosing the right software for your business is a significant decision. To provide you with peace of mind, Wapzio offers a comprehensive 21-Day Money-Back Guarantee for eligible subscriptions purchased directly through the Wapzio platform.
          </p>

          <hr className="my-12 border-slate-200 dark:border-slate-800" />

          {/* SECTION 1 */}
          <h2 id="section-1">1. 21-Day Money-Back Guarantee</h2>
          <div className="bg-emerald-50 dark:bg-emerald-950/30 border-l-4 border-emerald-500 p-6 rounded-r-xl my-8 flex gap-4">
            <Shield className="w-6 h-6 text-emerald-500 shrink-0 mt-1" />
            <div>
              <h4 className="text-emerald-900 dark:text-emerald-200 font-semibold m-0 mb-2">Our Commitment</h4>
              <p className="text-emerald-800 dark:text-emerald-300 text-sm m-0">
                Customers may request a full refund within <strong>21 calendar days</strong> from the date of their initial subscription purchase. If approved, the refund will be issued promptly using the original payment method.
              </p>
            </div>
          </div>

          <hr className="my-12 border-slate-200 dark:border-slate-800" />

          {/* SECTION 2 & 3: Eligibility */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 my-12">
            <div className="bg-white dark:bg-slate-800 p-8 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-emerald-500"></div>
              <h3 className="text-xl mt-0 mb-6 flex items-center gap-3">
                <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                2. Who is Eligible?
              </h3>
              <p className="text-sm mb-4">Refunds apply exclusively to the following scenarios:</p>
              <ul className="space-y-3 m-0 list-none pl-0">
                <li className="flex items-start gap-3 text-sm">
                  <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                  <span>First-time subscriptions on the Wapzio platform.</span>
                </li>
                <li className="flex items-start gap-3 text-sm">
                  <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                  <span>Paid subscription plans purchased directly from Wapzio.</span>
                </li>
                <li className="flex items-start gap-3 text-sm">
                  <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                  <span>Refund requests submitted strictly within 21 days of the purchase date.</span>
                </li>
              </ul>
            </div>

            <div className="bg-white dark:bg-slate-800 p-8 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-rose-500"></div>
              <h3 className="text-xl mt-0 mb-6 flex items-center gap-3">
                <XCircle className="w-6 h-6 text-rose-500" />
                3. Who is NOT Eligible?
              </h3>
              <p className="text-sm mb-4">Refunds may not apply to the following:</p>
              <ul className="space-y-3 m-0 list-none pl-0">
                <li className="flex items-start gap-3 text-sm">
                  <XCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                  <span>Renewed subscriptions or ongoing billing cycles.</span>
                </li>
                <li className="flex items-start gap-3 text-sm">
                  <XCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                  <span>Enterprise custom contracts.</span>
                </li>
                <li className="flex items-start gap-3 text-sm">
                  <XCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                  <span>Custom development, setup, or professional onboarding services.</span>
                </li>
                <li className="flex items-start gap-3 text-sm">
                  <XCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                  <span>Third-party charges, including Meta-related WhatsApp charges.</span>
                </li>
                <li className="flex items-start gap-3 text-sm">
                  <XCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                  <span>Domain registration, hosting charges, SMS, or API usage charges.</span>
                </li>
                <li className="flex items-start gap-3 text-sm">
                  <XCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                  <span>Any services already fully delivered where applicable.</span>
                </li>
              </ul>
            </div>
          </div>

          <hr className="my-12 border-slate-200 dark:border-slate-800" />

          {/* SECTION 4 */}
          <h2 id="section-4">4. How to Request a Refund</h2>
          <p>
            If you meet the eligibility requirements and wish to request a refund, please contact our support team. To ensure a smooth and expedited process, please provide the following details in your request:
          </p>
          <div className="bg-slate-100 dark:bg-slate-800/50 rounded-xl p-6 my-6 border border-slate-200 dark:border-slate-700">
            <ul className="list-disc pl-6 space-y-2 m-0 text-sm">
              <li><strong>Registered Email Address:</strong> The email associated with your Wapzio account.</li>
              <li><strong>Workspace Name:</strong> The name of your active workspace.</li>
              <li><strong>Invoice Number:</strong> Found on your billing receipt.</li>
              <li><strong>Payment Date:</strong> The exact date of the transaction.</li>
              <li><strong>Reason for Refund:</strong> A brief explanation of why you are requesting a refund.</li>
            </ul>
          </div>
          <p className="text-sm text-slate-500">
            <em>Note: The support team may request additional information or documentation if necessary to process your request.</em>
          </p>

          <hr className="my-12 border-slate-200 dark:border-slate-800" />

          {/* SECTION 5 & 6 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 my-12">
            <div>
              <h2 id="section-5" className="mt-0">5. Refund Review Process</h2>
              <p>
                Every refund request is reviewed individually to ensure fairness and adherence to this policy. Refund requests are generally reviewed within <strong>3–5 business days</strong> of submission. 
              </p>
              <p>
                Customers will receive an email confirmation containing the outcome of their request once a decision has been made by our billing department.
              </p>
            </div>
            <div>
              <h2 id="section-6" className="mt-0">6. Refund Processing Time</h2>
              <p>
                If your refund request is approved, the refund will be processed and returned to the <strong>original payment method</strong> used during the purchase.
              </p>
              <div className="bg-blue-50 dark:bg-blue-950/30 p-4 rounded-lg border-l-4 border-blue-500 mt-4">
                <p className="text-blue-900 dark:text-blue-200 text-sm m-0">
                  Depending on your payment provider, bank, or credit card company, it may take approximately <strong>5–10 business days</strong> for the refunded amount to appear on your statement.
                </p>
              </div>
            </div>
          </div>

          <hr className="my-12 border-slate-200 dark:border-slate-800" />

          {/* SECTION 7 */}
          <h2 id="section-7">7. Subscription Cancellation</h2>
          <p>
            You have full control over your Wapzio subscription and may choose to cancel it at any time from your billing dashboard. 
          </p>
          <p>
            Please note that cancelling your subscription immediately prevents any future automated renewals and charges. However, <strong>cancellation does not automatically generate a refund</strong> for any active billing cycles, nor does it override the 21-day eligibility window outlined in Section 1.
          </p>

          <hr className="my-12 border-slate-200 dark:border-slate-800" />

          {/* SECTION 8 */}
          <h2 id="section-8">8. Abuse Prevention</h2>
          <div className="bg-amber-50 dark:bg-amber-950/30 border-l-4 border-amber-500 p-6 rounded-r-xl my-8 flex gap-4">
            <AlertTriangle className="w-6 h-6 text-amber-500 shrink-0 mt-1" />
            <div>
              <h4 className="text-amber-900 dark:text-amber-200 font-semibold m-0 mb-2">Fair Usage Policy</h4>
              <p className="text-amber-800 dark:text-amber-300 text-sm m-0">
                To protect our platform and community, Anantkamal Software Labs reserves the right to refuse refund requests in cases involving:
              </p>
              <ul className="list-disc pl-6 space-y-1 mt-3 mb-0 text-amber-800 dark:text-amber-300 text-sm">
                <li>Suspected fraud or payment manipulation.</li>
                <li>System abuse or exploitation of the 21-day guarantee.</li>
                <li>Repeated refund requests from the same user or business entity.</li>
                <li>Violation of the Wapzio Terms of Service.</li>
                <li>Illegal, unethical, or unauthorized platform usage.</li>
              </ul>
            </div>
          </div>

          <hr className="my-12 border-slate-200 dark:border-slate-800" />

          {/* SECTION 9 */}
          <h2 id="section-9">9. Changes to this Refund Policy</h2>
          <p>
            Anantkamal Software Labs may update this Refund Policy from time to time to reflect operational, legal, or regulatory changes. The latest, most current version of this policy will always be available on the Wapzio website. We encourage you to review this page periodically.
          </p>

          <hr className="my-12 border-slate-200 dark:border-slate-800" />

          {/* SECTION 10 */}
          <h2 id="section-10">10. Contact Us</h2>
          <div className="bg-indigo-50 dark:bg-indigo-950/30 p-8 rounded-2xl border border-indigo-100 dark:border-indigo-900/50 my-8">
            <h3 className="mt-0 mb-4 text-indigo-900 dark:text-indigo-200">Anantkamal Software Labs</h3>
            <p className="m-0 text-indigo-800 dark:text-indigo-300">
              <strong>Support Team</strong><br/>
              Email: support@[website_placeholder].com<br/>
              Website: www.[website_placeholder].com<br/>
              Business Address: [Business Address Placeholder]
            </p>
          </div>

          <div className="bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-8 rounded-2xl text-center my-12">
            <ShieldAlert className="w-12 h-12 mx-auto text-slate-400 mb-4" />
            <p className="text-lg font-medium text-slate-900 dark:text-white m-0">
              By purchasing a Wapzio subscription, you acknowledge that you have read, understood, and agree to this Refund Policy.
            </p>
          </div>

          <div className="text-center mt-24 mb-8 text-sm text-slate-500">
            &copy; 2026 Anantkamal Software Labs. All Rights Reserved.
          </div>

        </div>
      </div>

      <LandingFooter />
    </main>
  );
}
