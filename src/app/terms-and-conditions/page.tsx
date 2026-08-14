import React from "react";
import Header from "@/src/components/landing/Header";
import LandingFooter from "@/src/components/landing/LandingFooter";
import { Info, Shield, ShieldAlert, CheckCircle2, FileText, AlertTriangle, Scale, CreditCard, Lock, XCircle } from "lucide-react";
import type { Metadata } from "next";
import { buildMarketingMetadata } from "@/src/lib/seo";

/** See privacy-policy/page.tsx — same reason, same rule: h1 and opening paragraph. */
export async function generateMetadata(): Promise<Metadata> {
  return buildMarketingMetadata({
    path: "/terms-and-conditions",
    fallbackTitle: "Terms & Conditions",
    fallbackDescription:
      "Welcome to Wapzio, an enterprise software platform developed and operated by Anantkamal Software Labs. These Terms & Conditions govern your access to and use of our services.",
  });
}

export default function TermsAndConditionsPage() {
  return (
    <main className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-900">
      <Header />
      
      <div className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-24">
        {/* Header Section */}
        <div className="mb-12 border-b border-slate-200 dark:border-slate-800 pb-8">
          <h1 className="text-4xl md:text-5xl font-black mb-6 text-slate-900 dark:text-white tracking-tight">
            Terms & Conditions
          </h1>
          <div className="flex flex-wrap gap-4 text-sm text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Version: 1.0</span>
            <span className="flex items-center gap-2"><Info className="w-4 h-4 text-blue-500" /> Effective Date: August 4, 2026</span>
            <span className="flex items-center gap-2"><FileText className="w-4 h-4 text-indigo-500" /> Last Updated: August 4, 2026</span>
          </div>
        </div>

        <div className="prose prose-slate dark:prose-invert max-w-none prose-headings:font-bold prose-h2:text-3xl prose-h2:mt-12 prose-h3:text-2xl prose-h3:mt-8 prose-p:leading-relaxed prose-p:text-slate-600 dark:prose-p:text-slate-300">
          
          <p className="text-lg lead">
            Welcome to Wapzio, an enterprise software platform developed and operated by Anantkamal Software Labs. These Terms & Conditions govern your access to and use of our suite of services, defining your rights, our obligations, and the rules of engagement.
          </p>

          <div className="bg-indigo-50 dark:bg-indigo-950/30 border-l-4 border-indigo-500 p-6 rounded-r-xl my-8">
            <h4 className="text-indigo-900 dark:text-indigo-200 font-semibold m-0 mb-2">Scope of Services</h4>
            <p className="text-indigo-800 dark:text-indigo-300 text-sm m-0">
              These Terms apply to all aspects of the platform, including the Wapzio Website, Wapzio Dashboard, APIs, WhatsApp Integrations, CRM, AI Features, and our Automation Platform.
            </p>
          </div>

          <hr className="my-12 border-slate-200 dark:border-slate-800" />

          {/* SECTION 1 */}
          <h2 id="section-1">1. Eligibility</h2>
          <p>By registering for an account or using our platform, you represent and warrant that you meet the following criteria:</p>
          <ul className="list-disc pl-6 space-y-2">
            <li><strong>Age Requirement:</strong> You must be at least 18 years of age to enter into this legally binding agreement.</li>
            <li><strong>Authority:</strong> You must possess the legal authority to bind your business, organization, or corporate entity to these Terms.</li>
            <li><strong>Accuracy:</strong> All information provided during registration and throughout your use of the platform must be accurate, current, and complete.</li>
          </ul>

          <hr className="my-12 border-slate-200 dark:border-slate-800" />

          {/* SECTION 2 */}
          <h2 id="section-2">2. Account Registration</h2>
          <p>To access the core features of Wapzio, you must register for an account and establish a workspace.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-8">
            <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
              <h3 className="text-lg mt-0 mb-3 flex items-center gap-2"><Shield className="w-5 h-5 text-emerald-500" /> Account Security</h3>
              <p className="text-sm m-0">You are entirely responsible for safeguarding your login credentials. We strongly recommend enabling multi-factor authentication (MFA) to protect your workspace against unauthorized access.</p>
            </div>
            <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
              <h3 className="text-lg mt-0 mb-3 flex items-center gap-2"><Lock className="w-5 h-5 text-emerald-500" /> Credentials & Data</h3>
              <p className="text-sm m-0">You must maintain accurate business information. We are not liable for any loss or damage arising from your failure to protect your password or account details.</p>
            </div>
          </div>

          <hr className="my-12 border-slate-200 dark:border-slate-800" />

          {/* SECTION 3 */}
          <h2 id="section-3">3. Subscription Plans</h2>
          <p>Wapzio offers a variety of subscription tiers designed to scale with your business:</p>
          <ul className="list-disc pl-6 space-y-2">
            <li><strong>Free Trial:</strong> We may offer a limited-time free trial to let you explore the platform's capabilities.</li>
            <li><strong>Paid Plans:</strong> Standard subscriptions billed on a recurring basis (monthly or annually) with predefined usage limits.</li>
            <li><strong>Enterprise Plans:</strong> Customized plans designed for high-volume users, featuring tailored agreements and dedicated support.</li>
          </ul>
          <p>
            <strong>Upgrades & Downgrades:</strong> You can change your plan at any time through the dashboard. Upgrades are prorated, while downgrades take effect at the start of your next billing cycle.
            <br /><strong>Automatic Renewals:</strong> To prevent service interruption, paid plans automatically renew unless cancelled prior to the renewal date.
          </p>

          <hr className="my-12 border-slate-200 dark:border-slate-800" />

          {/* SECTION 4 */}
          <h2 id="section-4">4. Billing & Payments</h2>
          <div className="bg-slate-100 dark:bg-slate-800 p-8 rounded-2xl border border-slate-200 dark:border-slate-700 my-8">
            <h3 className="mt-0 mb-6 flex items-center gap-2 text-xl"><CreditCard className="w-6 h-6 text-slate-500" /> Financial Terms</h3>
            <div className="space-y-4">
              <p className="m-0 text-sm"><strong>Payment Methods:</strong> We accept major credit cards and other secure payment methods via authorized third-party processors. Valid payment information must be kept on file.</p>
              <p className="m-0 text-sm"><strong>Taxes:</strong> All subscription fees are exclusive of applicable taxes, including GST, which will be calculated and applied at checkout based on your billing location.</p>
              <p className="m-0 text-sm"><strong>Invoices & Disputes:</strong> Automated invoices are generated for every transaction. If you believe there is an error in billing, you must initiate a payment dispute with our support team within 15 days.</p>
              <p className="m-0 text-sm"><strong>Failed Payments:</strong> If a charge fails, we may suspend your account access until the outstanding balance is settled.</p>
            </div>
          </div>

          <hr className="my-12 border-slate-200 dark:border-slate-800" />

          {/* SECTION 5 */}
          <h2 id="section-5">5. Acceptable Use</h2>
          <p>You agree not to misuse the Wapzio platform. The following activities are strictly prohibited and will result in immediate termination:</p>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 my-8 text-sm">
            <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400"><XCircle className="w-4 h-4 shrink-0" /> Sending Spam</div>
            <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400"><XCircle className="w-4 h-4 shrink-0" /> Fraudulent activities</div>
            <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400"><XCircle className="w-4 h-4 shrink-0" /> Phishing attempts</div>
            <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400"><XCircle className="w-4 h-4 shrink-0" /> Distributing Malware</div>
            <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400"><XCircle className="w-4 h-4 shrink-0" /> Illegal activities</div>
            <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400"><XCircle className="w-4 h-4 shrink-0" /> Fake promotions</div>
            <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400"><XCircle className="w-4 h-4 shrink-0" /> Harassment</div>
            <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400"><XCircle className="w-4 h-4 shrink-0" /> Hate speech</div>
            <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400"><XCircle className="w-4 h-4 shrink-0" /> Reverse engineering</div>
            <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400"><XCircle className="w-4 h-4 shrink-0" /> API abuse</div>
            <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400"><XCircle className="w-4 h-4 shrink-0" /> Unauthorized access</div>
            <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400"><XCircle className="w-4 h-4 shrink-0" /> Copyright violations</div>
          </div>

          <hr className="my-12 border-slate-200 dark:border-slate-800" />

          {/* SECTION 6 */}
          <h2 id="section-6">6. Meta & WhatsApp Compliance</h2>
          <div className="bg-blue-50 dark:bg-blue-950/30 p-6 rounded-xl border-l-4 border-blue-500 my-8">
            <p className="text-blue-900 dark:text-blue-200 text-sm m-0 mb-4">
              Wapzio is a software layer built on top of Meta's infrastructure. By using our platform, you agree that:
            </p>
            <ul className="list-disc pl-6 space-y-2 m-0 text-blue-800 dark:text-blue-300 text-sm">
              <li>Customers must strictly comply with all Meta policies and the WhatsApp Business Platform rules.</li>
              <li>Customers must obtain valid, explicit customer consent (opt-in) prior to sending messages.</li>
              <li>Meta independently manages Business Verification, template approvals, messaging tier limits, and account quality.</li>
              <li>Wapzio cannot influence, bypass, or overturn Meta's decisions regarding account suspensions or rejections.</li>
            </ul>
          </div>

          <hr className="my-12 border-slate-200 dark:border-slate-800" />

          {/* SECTION 7 */}
          <h2 id="section-7">7. Customer Responsibilities</h2>
          <p>As an active user of the platform, you formally agree to:</p>
          <ul className="list-disc pl-6 space-y-2">
            <li>Maintain accurate business and billing information.</li>
            <li>Protect your login credentials and immediately revoke compromised API keys.</li>
            <li>Only upload customer data for which you have obtained proper legal consent.</li>
            <li>Use the platform responsibly, without imposing an unreasonable load on our infrastructure.</li>
            <li>Comply completely with all applicable local, national, and international laws.</li>
          </ul>

          <hr className="my-12 border-slate-200 dark:border-slate-800" />

          {/* SECTION 8 & 9 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 my-12">
            <div>
              <h2 id="section-8" className="mt-0">8. Privacy & Data Protection</h2>
              <p className="text-sm">
                We take your privacy seriously. We collect, process, and secure your data in compliance with the DPDP Act. You retain full ownership of your data, contacts, and campaigns. For full details on our data handling practices, please reference our complete <a href="/privacy-policy" className="text-primary hover:underline">Privacy Policy</a>.
              </p>
            </div>
            <div>
              <h2 id="section-9" className="mt-0">9. Intellectual Property</h2>
              <p className="text-sm">
                The Wapzio software, including its codebase, UI/UX, documentation, logos, and trademarks, belongs entirely to Anantkamal Software Labs. Customers are granted a limited license to use the platform but may not copy, modify, reverse engineer, or redistribute our intellectual property.
              </p>
            </div>
          </div>

          <hr className="my-12 border-slate-200 dark:border-slate-800" />

          {/* SECTION 10 */}
          <h2 id="section-10">10. Third-Party Services</h2>
          <p>
            Our ecosystem seamlessly integrates with leading external providers to deliver functionality. This includes Meta, the WhatsApp Business Platform, Payment Providers (like Stripe), Email Delivery Providers, and Cloud Hosting Infrastructure. 
            <br/><br/>
            Please note that these third-party services operate under their own independent terms and privacy policies.
          </p>

          <hr className="my-12 border-slate-200 dark:border-slate-800" />

          {/* SECTION 11 */}
          <h2 id="section-11">11. Service Availability</h2>
          <p>
            Wapzio is engineered for enterprise-grade reliability, but we do not guarantee uninterrupted service. We perform scheduled maintenance (which is communicated in advance) and, rarely, emergency maintenance. 
            Platform updates are continuously deployed. We are not liable for downtime caused by force majeure events, ISP failures, or Meta API outages.
          </p>

          <hr className="my-12 border-slate-200 dark:border-slate-800" />

          {/* SECTION 12 & 13 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 my-12">
            <div>
              <h2 id="section-12" className="mt-0">12. Account Suspension</h2>
              <p className="text-sm">
                We reserve the right to immediately suspend access to your account if we detect spam, fraud, severe security threats, prolonged non-payment, direct violations of Meta's policies, illegal activity, or if mandated by court orders.
              </p>
            </div>
            <div>
              <h2 id="section-13" className="mt-0">13. Termination</h2>
              <p className="text-sm">
                You may initiate termination by cancelling your subscription. We may initiate termination for repeated policy violations. Upon termination, you may request a data export before your workspace undergoes permanent data deletion. Certain obligations (like payment for past usage) survive termination.
              </p>
            </div>
          </div>

          <hr className="my-12 border-slate-200 dark:border-slate-800" />

          {/* SECTION 14 */}
          <h2 id="section-14">14. Refunds</h2>
          <p>
            Wapzio offers a 21-Day Money-Back Guarantee for eligible first-time subscriptions. For specific eligibility rules, non-refundable services, and the request process, please carefully review our complete <a href="/refund-policy" className="text-primary hover:underline">Refund Policy</a>.
          </p>

          <hr className="my-12 border-slate-200 dark:border-slate-800" />

          {/* SECTION 15 & 16 */}
          <div className="bg-slate-100 dark:bg-slate-800/50 p-8 rounded-2xl border border-slate-200 dark:border-slate-700 my-12">
            <h2 id="section-15" className="mt-0 mb-6 flex items-center gap-3 text-2xl"><ShieldAlert className="w-6 h-6 text-slate-500" /> 15. Limitation of Liability</h2>
            <p className="text-sm mb-8">
              The service is provided "as available" and "as is" without warranties of any kind. We make no guarantee of entirely uninterrupted service. To the maximum extent permitted by applicable law, Anantkamal Software Labs limits its liability for damages, loss of revenue, or data loss. Exclusions apply only where permitted under applicable law.
            </p>
            
            <h2 id="section-16" className="mt-0 mb-6 flex items-center gap-3 text-2xl"><Scale className="w-6 h-6 text-slate-500" /> 16. Indemnification</h2>
            <p className="text-sm m-0">
              You agree to indemnify and hold harmless Anantkamal Software Labs from any claims, damages, or legal fees arising from your generated content, your misuse of the platform, your violations of these Terms, or your violations of applicable laws and third-party rights.
            </p>
          </div>

          <hr className="my-12 border-slate-200 dark:border-slate-800" />

          {/* SECTION 17 */}
          <h2 id="section-17">17. Changes to Terms</h2>
          <p>
            We may update these Terms & Conditions as our business and legal requirements evolve. Updated versions will be published on this page, with the effective date revised accordingly. Your continued use of the platform after updates have been published constitutes your binding acceptance of the new Terms.
          </p>

          <hr className="my-12 border-slate-200 dark:border-slate-800" />

          {/* SECTION 18 */}
          <h2 id="section-18">18. Governing Law</h2>
          <p>
            These Terms are strictly governed by and construed in accordance with the laws of India. 
          </p>
          <ul className="list-disc pl-6 space-y-2">
            <li>Digital Personal Data Protection Act, 2023</li>
            <li>Information Technology Act, 2000</li>
            <li>Indian Contract Act, 1872</li>
          </ul>
          <p>
            Any disputes arising under these Terms shall first be resolved through good-faith negotiation, followed by mediation, and subsequently by binding arbitration before pursuing formal litigation where applicable.
          </p>

          <hr className="my-12 border-slate-200 dark:border-slate-800" />

          {/* SECTION 19 */}
          <h2 id="section-19">19. Contact Us</h2>
          <div className="bg-indigo-50 dark:bg-indigo-950/30 p-8 rounded-2xl border border-indigo-100 dark:border-indigo-900/50 my-8">
            <h3 className="mt-0 mb-4 text-indigo-900 dark:text-indigo-200">Anantkamal Software Labs</h3>
            <p className="m-0 text-indigo-800 dark:text-indigo-300 leading-relaxed">
              <strong>Legal Team:</strong> legal@[website_placeholder].com<br/>
              <strong>Support Team:</strong> support@[website_placeholder].com<br/>
              <strong>Website:</strong> www.[website_placeholder].com<br/>
              <strong>Office Address:</strong> [Office Address Placeholder]
            </p>
          </div>

          {/* SECTION 20 */}
          <div className="bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-8 rounded-2xl text-center my-12">
            <CheckCircle2 className="w-12 h-12 mx-auto text-emerald-500 mb-4" />
            <h2 id="section-20" className="mt-0 mb-4 border-none pb-0 text-2xl">20. Acceptance</h2>
            <p className="text-lg font-medium text-slate-900 dark:text-white m-0">
              By creating an account, activating a trial, purchasing a subscription, or clicking "Agree & Continue", you acknowledge that you have read, understood, and agreed to these Terms & Conditions.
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
