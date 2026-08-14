import React from "react";
import Header from "@/src/components/landing/Header";
import LandingFooter from "@/src/components/landing/LandingFooter";
import { Info, Shield, ShieldAlert, CheckCircle2, FileText, AlertTriangle, Settings, Lock, Eye, CheckCircle, Cookie } from "lucide-react";
import type { Metadata } from "next";
import { buildMarketingMetadata } from "@/src/lib/seo";

/** See privacy-policy/page.tsx — same reason, same rule: h1 and opening paragraph. */
export async function generateMetadata(): Promise<Metadata> {
  return buildMarketingMetadata({
    path: "/cookie-policy",
    fallbackTitle: "Cookie Policy",
    fallbackDescription:
      "This Cookie Policy explains what cookies are, why Wapzio uses them, and your rights to control our use of them.",
  });
}

export default function CookiePolicyPage() {
  return (
    <main className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-900">
      <Header />
      
      <div className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-24">
        {/* Header Section */}
        <div className="mb-12 border-b border-slate-200 dark:border-slate-800 pb-8">
          <h1 className="text-4xl md:text-5xl font-black mb-6 text-slate-900 dark:text-white tracking-tight">
            Cookie Policy
          </h1>
          <div className="flex flex-wrap gap-4 text-sm text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Version: 1.0</span>
            <span className="flex items-center gap-2"><Info className="w-4 h-4 text-blue-500" /> Effective Date: August 4, 2026</span>
            <span className="flex items-center gap-2"><FileText className="w-4 h-4 text-indigo-500" /> Last Updated: August 4, 2026</span>
          </div>
        </div>

        <div className="prose prose-slate dark:prose-invert max-w-none prose-headings:font-bold prose-h2:text-3xl prose-h2:mt-12 prose-h3:text-2xl prose-h3:mt-8 prose-p:leading-relaxed prose-p:text-slate-600 dark:prose-p:text-slate-300">
          
          <p className="text-lg lead">
            Anantkamal Software Labs uses cookies and similar tracking technologies to ensure that we give you the best possible experience on our enterprise SaaS platform. This Cookie Policy explains what cookies are, why Wapzio uses them, and your rights to control our use of them.
          </p>

          <div className="bg-amber-50 dark:bg-amber-950/30 border-l-4 border-amber-500 p-6 rounded-r-xl my-8">
            <h4 className="text-amber-900 dark:text-amber-200 font-semibold m-0 mb-2">Scope of This Policy</h4>
            <p className="text-amber-800 dark:text-amber-300 text-sm m-0">
              This Cookie Policy applies to the Wapzio Website, Wapzio Dashboard, Customer Portal, APIs (where applicable), and our Mobile Responsive Web Application. By continuing to use Wapzio, you consent to the use of cookies as described in this policy, subject to your browser or cookie preferences.
            </p>
          </div>

          <hr className="my-12 border-slate-200 dark:border-slate-800" />

          {/* SECTION 1 */}
          <h2 id="section-1">1. What Are Cookies?</h2>
          <p>Cookies are small text files that are stored on your computer or mobile device when you visit a website or use an application. They are widely used by online service providers to facilitate and help make the interaction between users and websites faster and easier, as well as to provide reporting information.</p>
          <ul className="list-disc pl-6 space-y-2">
            <li><strong>Browser Cookies:</strong> Small pieces of data sent from a website and stored in a user's web browser while the user is browsing that website.</li>
            <li><strong>First-Party Cookies:</strong> Cookies set by the website you are currently visiting (in this case, Wapzio).</li>
            <li><strong>Third-Party Cookies:</strong> Cookies set by a domain other than the one you are visiting, usually by a third-party service provider integrated into the platform.</li>
            <li><strong>Session Cookies:</strong> Temporary cookies that remain in your browser until you leave the website. They are deleted automatically when you close your browser.</li>
            <li><strong>Persistent Cookies:</strong> Cookies that remain in your browser for a set period of time or until you manually delete them. They help the platform remember you upon your return.</li>
          </ul>

          <hr className="my-12 border-slate-200 dark:border-slate-800" />

          {/* SECTION 2 */}
          <h2 id="section-2">2. Why We Use Cookies</h2>
          <p>Wapzio utilizes cookies for a variety of essential and performance-enhancing reasons. Specifically, cookies help us to:</p>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 my-8 text-sm">
            <div className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" /> Keep users logged in</div>
            <div className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" /> Remember preferences</div>
            <div className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" /> Improve website performance</div>
            <div className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" /> Protect accounts</div>
            <div className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" /> Prevent fraud</div>
            <div className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" /> Improve security</div>
            <div className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" /> Measure website traffic</div>
            <div className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" /> Improve user experience</div>
            <div className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" /> Remember language and region</div>
          </div>

          <hr className="my-12 border-slate-200 dark:border-slate-800" />

          {/* SECTION 3 */}
          <h2 id="section-3">3. Types of Cookies We Use</h2>
          <p>We classify the cookies we use into the following categories to help you understand their specific purposes:</p>
          
          <div className="overflow-x-auto my-8">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
                <tr>
                  <th className="px-6 py-4 rounded-tl-xl font-bold">Cookie Category</th>
                  <th className="px-6 py-4 rounded-tr-xl font-bold">Purpose</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-700 border-x border-b border-slate-200 dark:border-slate-700 rounded-b-xl">
                <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                  <td className="px-6 py-4 font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                    <Shield className="w-4 h-4 text-blue-500" /> Essential Cookies
                  </td>
                  <td className="px-6 py-4 text-slate-600 dark:text-slate-300">
                    Authentication, Session Management, Security, Necessary for platform functionality.
                  </td>
                </tr>
                <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                  <td className="px-6 py-4 font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                    <Cookie className="w-4 h-4 text-amber-500" /> Performance Cookies
                  </td>
                  <td className="px-6 py-4 text-slate-600 dark:text-slate-300">
                    Analytics, Performance Monitoring, Error Reporting.
                  </td>
                </tr>
                <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                  <td className="px-6 py-4 font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                    <Settings className="w-4 h-4 text-indigo-500" /> Functional Cookies
                  </td>
                  <td className="px-6 py-4 text-slate-600 dark:text-slate-300">
                    Theme, Language, Dashboard Preferences, Remember Settings.
                  </td>
                </tr>
                <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                  <td className="px-6 py-4 font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                    <Eye className="w-4 h-4 text-emerald-500" /> Analytics Cookies
                  </td>
                  <td className="px-6 py-4 text-slate-600 dark:text-slate-300">
                    Usage Statistics, Feature Improvements, Performance Metrics.
                  </td>
                </tr>
                <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                  <td className="px-6 py-4 font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                    <Lock className="w-4 h-4 text-rose-500" /> Security Cookies
                  </td>
                  <td className="px-6 py-4 text-slate-600 dark:text-slate-300">
                    Authentication, Fraud Detection, Suspicious Login Detection, Session Protection.
                  </td>
                </tr>
                <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                  <td className="px-6 py-4 font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                    <FileText className="w-4 h-4 text-purple-500" /> Preference Cookies
                  </td>
                  <td className="px-6 py-4 text-slate-600 dark:text-slate-300 rounded-br-xl">
                    Timezone, Notifications, User Interface Preferences.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <hr className="my-12 border-slate-200 dark:border-slate-800" />

          {/* SECTION 4 */}
          <h2 id="section-4">4. Third-Party Cookies</h2>
          <p>
            In addition to our own cookies, Wapzio may use trusted third-party services to help us analyze performance, deliver essential infrastructure, and process secure transactions.
          </p>
          <div className="bg-slate-100 dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 my-6">
            <h3 className="mt-0 mb-4 text-lg">Trusted Partners</h3>
            <ul className="list-disc pl-6 space-y-1 m-0">
              <li>Meta (for WhatsApp Business API integration and authentication)</li>
              <li>Google (for analytics and infrastructure)</li>
              <li>Cloud Providers (for hosting and data delivery)</li>
              <li>Payment Providers (for secure subscription processing)</li>
              <li>Analytics Providers (for measuring platform usage)</li>
            </ul>
          </div>
          <p className="text-sm">
            <em>Please note that these third-party services operate under their own distinct cookie and privacy policies.</em>
          </p>

          <hr className="my-12 border-slate-200 dark:border-slate-800" />

          {/* SECTION 5 */}
          <h2 id="section-5">5. Managing Cookies</h2>
          <p>
            You have the right to decide whether to accept or reject cookies. You can manage your cookie preferences through your web browser settings. Depending on your browser, you can configure it to:
          </p>
          <ul className="list-disc pl-6 space-y-2">
            <li><strong>Accept cookies:</strong> Allow all cookies to be stored.</li>
            <li><strong>Reject cookies:</strong> Block all cookies from being stored.</li>
            <li><strong>Delete cookies:</strong> Remove specific cookies that have already been stored.</li>
            <li><strong>Disable cookies:</strong> Turn off cookie functionality entirely.</li>
            <li><strong>Clear browser cookies:</strong> Wipe all cookies upon closing your browser.</li>
          </ul>
          <div className="bg-blue-50 dark:bg-blue-950/30 p-4 rounded-xl border-l-4 border-blue-500 my-6">
            <p className="text-blue-900 dark:text-blue-200 text-sm m-0 flex items-center gap-2">
              <Info className="w-5 h-5 shrink-0" />
              <strong>Important:</strong> Please note that if you choose to reject or disable essential cookies, your access to some functionality and areas of our platform (such as logging in to your dashboard) may be severely restricted or broken entirely.
            </p>
          </div>

          <hr className="my-12 border-slate-200 dark:border-slate-800" />

          {/* SECTION 6 & 7 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 my-12">
            <div>
              <h2 id="section-6" className="mt-0">6. Cookie Retention</h2>
              <p className="text-sm">
                The lifespan of a cookie depends on its type. Some cookies (session cookies) expire and are deleted as soon as you close your browser session. Other cookies (persistent cookies) remain on your device until they reach their set expiration date or until you manually delete them from your browser cache.
              </p>
            </div>
            <div>
              <h2 id="section-7" className="mt-0">7. Privacy Integration</h2>
              <p className="text-sm">
                While cookies may collect limited technical information (such as IP addresses, device identifiers, and browsing activity), all collected data is handled strictly in accordance with the <a href="/privacy-policy" className="text-primary hover:underline">Wapzio Privacy Policy</a>. We do not sell your personal data.
              </p>
            </div>
          </div>

          <hr className="my-12 border-slate-200 dark:border-slate-800" />

          {/* SECTION 8 & 9 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 my-12">
            <div>
              <h2 id="section-8" className="mt-0">8. Data Protection</h2>
              <p className="text-sm">
                Cookie-related information is protected using industry-standard security practices. To ensure your data remains secure, we employ robust <strong>Encryption</strong>, strict <strong>Access Controls</strong>, run entirely on <strong>Secure Infrastructure</strong>, and perform continuous <strong>Monitoring</strong>.
              </p>
            </div>
            <div>
              <h2 id="section-9" className="mt-0">9. Policy Updates</h2>
              <p className="text-sm">
                We may update this Cookie Policy periodically to reflect changes in technology, regulation, or our business practices. The latest version will always be available on the official Wapzio website, and the "Effective Date" at the top will be updated accordingly.
              </p>
            </div>
          </div>

          <hr className="my-12 border-slate-200 dark:border-slate-800" />

          {/* SECTION 10 */}
          <h2 id="section-10">10. Contact Us</h2>
          <div className="bg-indigo-50 dark:bg-indigo-950/30 p-8 rounded-2xl border border-indigo-100 dark:border-indigo-900/50 my-8">
            <h3 className="mt-0 mb-4 text-indigo-900 dark:text-indigo-200">Anantkamal Software Labs</h3>
            <p className="m-0 text-indigo-800 dark:text-indigo-300 leading-relaxed">
              <strong>Privacy Team:</strong> privacy@[website_placeholder].com<br/>
              <strong>Support Team:</strong> support@[website_placeholder].com<br/>
              <strong>Website:</strong> www.[website_placeholder].com<br/>
              <strong>Business Address:</strong> [Business Address Placeholder]
            </p>
          </div>

          {/* SECTION 11 */}
          <div className="bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-8 rounded-2xl text-center my-12">
            <ShieldAlert className="w-12 h-12 mx-auto text-emerald-500 mb-4" />
            <h2 id="section-11" className="mt-0 mb-4 border-none pb-0 text-2xl">11. Your Consent</h2>
            <p className="text-lg font-medium text-slate-900 dark:text-white m-0">
              By continuing to use Wapzio, you acknowledge that you have read and understood this Cookie Policy and consent to the use of cookies as described herein, subject to your browser and cookie preferences.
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
