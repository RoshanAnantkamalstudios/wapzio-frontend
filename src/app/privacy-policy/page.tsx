import React from "react";
import Header from "@/src/components/landing/Header";
import LandingFooter from "@/src/components/landing/LandingFooter";
import { Info, Shield, ShieldAlert, Lock, CheckCircle2 } from "lucide-react";
import type { Metadata } from "next";
import { buildMarketingMetadata } from "@/src/lib/seo";

/**
 * The legal routes are in ownsItsMetadata(), so DynamicSettingsProvider no longer
 * writes a title for them client-side — they need their own. Title is the page h1;
 * the description is its opening paragraph.
 */
export async function generateMetadata(): Promise<Metadata> {
  return buildMarketingMetadata({
    path: "/privacy-policy",
    fallbackTitle: "Privacy Policy",
    fallbackDescription:
      "Anantkamal Software Labs values your privacy and is committed to protecting the information of our customers and users. We build Wapzio with a privacy-first mindset.",
  });
}

export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-900">
      <Header />
      
      <div className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-24">
        {/* Header Section */}
        <div className="mb-12 border-b border-slate-200 dark:border-slate-800 pb-8">
          <h1 className="text-4xl md:text-5xl font-black mb-6 text-slate-900 dark:text-white tracking-tight">
            Privacy Policy
          </h1>
          <div className="flex flex-wrap gap-4 text-sm text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Effective Date: August 4, 2026</span>
            <span className="flex items-center gap-2"><Info className="w-4 h-4 text-blue-500" /> Last Updated: August 4, 2026</span>
          </div>
        </div>

        <div className="prose prose-slate dark:prose-invert max-w-none prose-headings:font-bold prose-h2:text-3xl prose-h2:mt-12 prose-h3:text-2xl prose-h3:mt-8 prose-p:leading-relaxed prose-p:text-slate-600 dark:prose-p:text-slate-300">
          
          <p className="text-lg lead">
            Anantkamal Software Labs ("we," "our," or "us") values your privacy and is committed to protecting the information of our customers and users. We build Wapzio with a privacy-first mindset, ensuring that your data remains secure, confidential, and fully under your control at all times.
          </p>

          <div className="bg-blue-50 dark:bg-blue-950/30 border-l-4 border-blue-500 p-6 rounded-r-xl my-8 flex gap-4">
            <Info className="w-6 h-6 text-blue-500 shrink-0 mt-1" />
            <div>
              <h4 className="text-blue-900 dark:text-blue-200 font-semibold m-0 mb-2">Scope of this Privacy Policy</h4>
              <p className="text-blue-800 dark:text-blue-300 text-sm m-0">
                This Privacy Policy applies to the Wapzio Website, Wapzio Dashboard, APIs, WhatsApp Platform Integrations, CRM, AI Features, and all associated Automation Services provided by Anantkamal Software Labs.
              </p>
            </div>
          </div>

          <hr className="my-12 border-slate-200 dark:border-slate-800" />

          {/* SECTION 1 */}
          <h2 id="section-1">1. Information We Collect</h2>
          <p>
            To provide you with our enterprise services, we must collect and process certain types of information. We only collect the information necessary to deliver, secure, and improve our services.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 my-8">
            <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
              <h3 className="text-xl mt-0 mb-4 flex items-center gap-2"><Shield className="w-5 h-5 text-indigo-500" /> Account & Contact Info</h3>
              <ul className="list-disc pl-4 space-y-2 text-sm">
                <li><strong>Personal Information:</strong> First name, last name, and role.</li>
                <li><strong>Business Information:</strong> Company name, registration details, tax IDs.</li>
                <li><strong>Contact Information:</strong> Business email addresses, phone numbers, and physical addresses.</li>
                <li><strong>Login Credentials:</strong> Passwords (securely hashed), security tokens, and authentication session data.</li>
              </ul>
            </div>
            <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
              <h3 className="text-xl mt-0 mb-4 flex items-center gap-2"><Info className="w-5 h-5 text-indigo-500" /> WhatsApp & Meta Data</h3>
              <ul className="list-disc pl-4 space-y-2 text-sm">
                <li><strong>Meta Business Info:</strong> Business Manager ID, WABA ID, Phone Number ID.</li>
                <li><strong>Communication Data:</strong> Message templates, chat history, broadcast records.</li>
                <li><strong>Customer Data:</strong> Your customer contact lists uploaded to the CRM.</li>
              </ul>
            </div>
          </div>

          <h3 className="text-xl mt-8 mb-4">Operational and Technical Data</h3>
          <p>
            We also process data generated through your use of the Wapzio platform:
          </p>
          <ul className="list-disc pl-6 space-y-2 mb-8">
            <li><strong>CRM & Automation:</strong> CRM records, tags, AI configurations, prompt structures, and automation workflows (Webhooks, API events).</li>
            <li><strong>Campaign Data:</strong> Delivery rates, read receipts, engagement metrics, and analytics.</li>
            <li><strong>Billing Information:</strong> Transaction histories, subscription plans, and partial payment details (handled securely via third-party processors).</li>
            <li><strong>Technical Logs:</strong> Browser information, IP addresses, device types, cookies, session information, and usage statistics.</li>
          </ul>

          <hr className="my-12 border-slate-200 dark:border-slate-800" />

          {/* SECTION 2 */}
          <h2 id="section-2">2. How We Use Your Information</h2>
          <p>
            We strictly limit the use of your information to the purposes necessary for providing the Wapzio platform.
          </p>
          
          <div className="overflow-x-auto my-8">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-100 dark:bg-slate-800">
                  <th className="p-4 border-b border-slate-200 dark:border-slate-700 font-semibold">Purpose</th>
                  <th className="p-4 border-b border-slate-200 dark:border-slate-700 font-semibold">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-700 text-sm">
                <tr>
                  <td className="p-4 font-medium">Account & Security</td>
                  <td className="p-4">Creating accounts, authentication, connecting Meta accounts, fraud prevention, and security monitoring.</td>
                </tr>
                <tr>
                  <td className="p-4 font-medium">Service Delivery</td>
                  <td className="p-4">Providing WhatsApp services, CRM functioning, workflow automation, and powering AI features.</td>
                </tr>
                <tr>
                  <td className="p-4 font-medium">Operations</td>
                  <td className="p-4">Processing billing, sending notifications, customer support, and legal compliance.</td>
                </tr>
                <tr>
                  <td className="p-4 font-medium">Platform Improvements</td>
                  <td className="p-4">Aggregating analytics and logs to identify bugs and improve platform performance.</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="bg-emerald-50 dark:bg-emerald-950/30 border-l-4 border-emerald-500 p-6 rounded-r-xl my-8 flex gap-4">
            <CheckCircle2 className="w-6 h-6 text-emerald-500 shrink-0 mt-1" />
            <div>
              <h4 className="text-emerald-900 dark:text-emerald-200 font-semibold m-0 mb-2">Our Promise</h4>
              <p className="text-emerald-800 dark:text-emerald-300 text-sm m-0">
                We will <strong>never</strong> sell customer data. Your data is used exclusively to provide you with the Wapzio services.
              </p>
            </div>
          </div>

          <hr className="my-12 border-slate-200 dark:border-slate-800" />

          {/* SECTION 3 */}
          <h2 id="section-3">3. Legal Basis for Processing</h2>
          <p>We process your data under the following legal frameworks:</p>
          <ul className="list-disc pl-6 space-y-2">
            <li><strong>Customer Consent:</strong> For specific features where explicit consent is provided.</li>
            <li><strong>Contract Performance:</strong> To fulfill our obligations under our Terms of Service (e.g., delivering WhatsApp messages).</li>
            <li><strong>Legal Obligations:</strong> To comply with tax, regulatory, or law enforcement requirements.</li>
            <li><strong>Legitimate Business Interests:</strong> For platform security, fraud prevention, and maintaining operational integrity.</li>
          </ul>

          <hr className="my-12 border-slate-200 dark:border-slate-800" />

          {/* SECTION 4 */}
          <h2 id="section-4">4. Data Ownership</h2>
          <div className="bg-slate-100 dark:bg-slate-800 p-8 rounded-2xl my-8">
            <h3 className="mt-0 mb-6 text-xl">You Own Your Data</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="flex items-center gap-3"><CheckCircle2 className="w-5 h-5 text-emerald-500" /> Customers own their business data.</div>
              <div className="flex items-center gap-3"><CheckCircle2 className="w-5 h-5 text-emerald-500" /> Customers own uploaded contacts.</div>
              <div className="flex items-center gap-3"><CheckCircle2 className="w-5 h-5 text-emerald-500" /> Customers own CRM information.</div>
              <div className="flex items-center gap-3"><CheckCircle2 className="w-5 h-5 text-emerald-500" /> Customers own campaign data.</div>
              <div className="flex items-center gap-3"><CheckCircle2 className="w-5 h-5 text-emerald-500" /> Customers own AI configuration.</div>
            </div>
            <p className="mt-6 mb-0 text-sm text-slate-600 dark:text-slate-400">
              Wapzio acts solely as a data processor. We only process data strictly to provide services as instructed by you through the platform dashboard or API.
            </p>
          </div>

          <hr className="my-12 border-slate-200 dark:border-slate-800" />

          {/* SECTION 5 */}
          <h2 id="section-5">5. Data Security</h2>
          <p>
            Enterprise-grade security is foundational to Wapzio. We implement rigorous technical and organizational measures to protect your data.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-8">
            <div className="border border-slate-200 dark:border-slate-700 p-5 rounded-xl">
              <h4 className="font-semibold flex items-center gap-2 mb-2"><Lock className="w-4 h-4" /> Encryption</h4>
              <p className="text-sm m-0">We use AES-256 Encryption for data at rest and TLS Encryption for data in transit. Access tokens are fully encrypted.</p>
            </div>
            <div className="border border-slate-200 dark:border-slate-700 p-5 rounded-xl">
              <h4 className="font-semibold flex items-center gap-2 mb-2"><Shield className="w-4 h-4" /> Access Control</h4>
              <p className="text-sm m-0">Strict Role Based Access Control (RBAC), multi-factor authentication (MFA), and automated audit logs.</p>
            </div>
            <div className="border border-slate-200 dark:border-slate-700 p-5 rounded-xl">
              <h4 className="font-semibold flex items-center gap-2 mb-2"><Info className="w-4 h-4" /> Infrastructure</h4>
              <p className="text-sm m-0">Hosted in Secure Cloud Storage behind enterprise firewalls with continuous security monitoring.</p>
            </div>
            <div className="border border-slate-200 dark:border-slate-700 p-5 rounded-xl">
              <h4 className="font-semibold flex items-center gap-2 mb-2"><ShieldAlert className="w-4 h-4" /> Resilience</h4>
              <p className="text-sm m-0">Routine backups, automated disaster recovery plans, regular security reviews, and updates.</p>
            </div>
          </div>

          <hr className="my-12 border-slate-200 dark:border-slate-800" />

          {/* SECTION 6 */}
          <h2 id="section-6">6. Data Retention</h2>
          <p>
            We retain your data only for as long as your account is active or as needed to provide you services and comply with legal obligations.
          </p>
          <ul className="list-disc pl-6 space-y-2">
            <li><strong>Messages, Contacts, and CRM:</strong> Retained indefinitely while your workspace is active, unless manually deleted by your admins.</li>
            <li><strong>Logs and Audit Logs:</strong> Retained for a standard security period (typically 90-365 days depending on the plan) before automatic deletion.</li>
            <li><strong>Deleted Workspaces:</strong> All associated data is purged within 30 days of permanent workspace deletion.</li>
            <li><strong>Backups:</strong> Encrypted backups are maintained for disaster recovery and are automatically cycled and overwritten.</li>
          </ul>

          <hr className="my-12 border-slate-200 dark:border-slate-800" />

          {/* SECTION 7 */}
          <h2 id="section-7">7. Data Deletion</h2>
          <p>You have full control over your data lifecycle.</p>
          <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-xl border border-slate-200 dark:border-slate-700 my-8">
            <ul className="space-y-3 m-0 list-none pl-0">
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-indigo-500 shrink-0 mt-0.5" />
                <span><strong>Granular Deletion:</strong> Customers can request or execute contact deletion, message deletion, and campaign deletion via the dashboard.</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-indigo-500 shrink-0 mt-0.5" />
                <span><strong>Account Deletion:</strong> You can initiate a full workspace or account deletion at any time.</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-indigo-500 shrink-0 mt-0.5" />
                <span><strong>Data Export:</strong> You may request a complete data export before initiating the permanent deletion process.</span>
              </li>
            </ul>
          </div>

          <hr className="my-12 border-slate-200 dark:border-slate-800" />

          {/* SECTION 8 */}
          <h2 id="section-8">8. Cookies</h2>
          <p>We use cookies and similar technologies to ensure the platform functions correctly and securely.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-6">
            <div className="p-4 bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-slate-100 dark:border-slate-700">
              <strong>Essential Cookies:</strong> Required for the basic functioning of the dashboard.
            </div>
            <div className="p-4 bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-slate-100 dark:border-slate-700">
              <strong>Security Cookies:</strong> Used to authenticate users, prevent fraudulent use, and protect data.
            </div>
            <div className="p-4 bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-slate-100 dark:border-slate-700">
              <strong>Session Cookies:</strong> Maintain your login state as you navigate across the platform.
            </div>
            <div className="p-4 bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-slate-100 dark:border-slate-700">
              <strong>Preference & Analytics Cookies:</strong> Remember your settings and help us understand usage to improve the product.
            </div>
          </div>
          <p className="text-sm text-slate-500">You can control cookie preferences through your browser settings, though blocking essential or security cookies may impact your ability to use Wapzio securely.</p>

          <hr className="my-12 border-slate-200 dark:border-slate-800" />

          {/* SECTION 9 */}
          <h2 id="section-9">9. Third Party Services</h2>
          <p>To provide a comprehensive platform, Wapzio integrates with leading third-party infrastructure and service providers:</p>
          <ul className="list-disc pl-6 space-y-2">
            <li><strong>Meta & WhatsApp Business Platform:</strong> For message routing, template approvals, and business account management.</li>
            <li><strong>Cloud Hosting:</strong> Secure infrastructure providers (e.g., AWS, GCP) for application hosting and database storage.</li>
            <li><strong>Payment Providers:</strong> Secure gateways (e.g., Stripe, Razorpay) for processing subscription billing.</li>
            <li><strong>Email & Analytics Providers:</strong> For delivering system notifications and analyzing application performance.</li>
          </ul>
          <div className="bg-amber-50 dark:bg-amber-950/30 border-l-4 border-amber-500 p-4 rounded-r-lg my-6">
            <p className="text-amber-900 dark:text-amber-200 text-sm m-0">
              <strong>Note:</strong> Third-party services operate under their own respective privacy policies. We ensure all providers adhere to strict data security standards before integration.
            </p>
          </div>

          <hr className="my-12 border-slate-200 dark:border-slate-800" />

          {/* SECTION 10 */}
          <h2 id="section-10">10. DPDP Compliance</h2>
          <p>
            Wapzio is fully compliant with the <strong>Digital Personal Data Protection Act 2023</strong> (DPDPA). We act responsibly to protect personal data and uphold digital privacy rights.
          </p>
          <p>As a Data Fiduciary and Processor, we ensure that you and your customers have the right to:</p>
          <ul className="list-disc pl-6 space-y-2">
            <li><strong>Access:</strong> Request access to the personal data we hold.</li>
            <li><strong>Correction:</strong> Correct inaccurate or incomplete data.</li>
            <li><strong>Deletion:</strong> Erase personal data when it is no longer required.</li>
            <li><strong>Withdrawal of Consent:</strong> Easily withdraw consent where processing is based on consent.</li>
          </ul>
          <p>We maintain a dedicated Grievance Process. Users can raise concerns directly to our designated Grievance Officer via our contact channels.</p>

          <hr className="my-12 border-slate-200 dark:border-slate-800" />

          {/* SECTION 11, 12, 13 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <div>
              <h2 id="section-11">11. International Data Transfers</h2>
              <p>
                When processing data internationally, Wapzio ensures secure transfers complying with standard contractual clauses and international privacy frameworks, ensuring your data maintains its protection regardless of physical location.
              </p>
            </div>
            <div>
              <h2 id="section-12">12. Children's Privacy</h2>
              <p>
                Wapzio is a B2B enterprise platform intended strictly for businesses. Our services are not directed to, nor do we knowingly collect personal information from, children under the age of 18.
              </p>
            </div>
          </div>

          <hr className="my-12 border-slate-200 dark:border-slate-800" />

          {/* SECTION 13 */}
          <h2 id="section-13">13. Customer Responsibilities</h2>
          <p>As a Wapzio customer, you share in the responsibility of maintaining data privacy:</p>
          <div className="bg-slate-100 dark:bg-slate-800/50 rounded-xl p-6 my-6 border border-slate-200 dark:border-slate-700">
            <ul className="list-disc pl-4 space-y-2 m-0 text-sm">
              <li><strong>Keeping Credentials Secure:</strong> You must protect your passwords and not share access tokens.</li>
              <li><strong>Obtaining Customer Consent:</strong> You are strictly responsible for obtaining opt-ins from your contacts before sending WhatsApp messages.</li>
              <li><strong>Maintaining Accurate Information:</strong> Keep your billing and business information up to date.</li>
              <li><strong>Complying with Meta Policies:</strong> Adhering to the WhatsApp Commerce and Business Policies.</li>
              <li><strong>Following Applicable Laws:</strong> Ensuring your campaigns comply with local marketing and privacy laws.</li>
            </ul>
          </div>

          <hr className="my-12 border-slate-200 dark:border-slate-800" />

          {/* SECTION 14 */}
          <h2 id="section-14">14. Changes to Privacy Policy</h2>
          <p>
            We may update this Privacy Policy periodically. When significant changes occur, we will communicate these updates through an email notification to account admins and by displaying a prominent notice within the Wapzio dashboard prior to the changes taking effect.
          </p>

          <hr className="my-12 border-slate-200 dark:border-slate-800" />

          {/* SECTION 15 */}
          <h2 id="section-15">15. Contact Us</h2>
          <div className="bg-indigo-50 dark:bg-indigo-950/30 p-8 rounded-2xl border border-indigo-100 dark:border-indigo-900/50 my-8">
            <h3 className="mt-0 mb-4 text-indigo-900 dark:text-indigo-200">Anantkamal Software Labs</h3>
            <p className="m-0 text-indigo-800 dark:text-indigo-300">
              <strong>Privacy Team / Support Team</strong><br/>
              Email: privacy@[website_placeholder].com<br/>
              Website: www.[website_placeholder].com<br/>
              Office Address: [Office Address Placeholder]
            </p>
          </div>

          <hr className="my-12 border-slate-200 dark:border-slate-800" />

          {/* SECTION 16 */}
          <h2 id="section-16">16. Your Rights</h2>
          <p>Depending on your jurisdiction, you have comprehensive rights regarding your data:</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 my-8">
            <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-4 rounded-lg text-center font-semibold text-sm shadow-sm">Access</div>
            <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-4 rounded-lg text-center font-semibold text-sm shadow-sm">Correction</div>
            <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-4 rounded-lg text-center font-semibold text-sm shadow-sm">Deletion</div>
            <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-4 rounded-lg text-center font-semibold text-sm shadow-sm">Export</div>
            <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-4 rounded-lg text-center font-semibold text-sm shadow-sm">Restriction</div>
            <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-4 rounded-lg text-center font-semibold text-sm shadow-sm">Withdrawal of Consent</div>
          </div>

          <hr className="my-12 border-slate-200 dark:border-slate-800" />

          {/* SECTION 17 */}
          <h2 id="section-17">17. Your Acceptance</h2>
          <div className="bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-8 rounded-2xl text-center my-12">
            <Shield className="w-12 h-12 mx-auto text-slate-400 mb-4" />
            <p className="text-lg font-medium text-slate-900 dark:text-white m-0">
              By using Wapzio or clicking "Agree & Continue" during the onboarding process, you confirm that you have read, understood, and agreed to be bound by this Privacy Policy.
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
