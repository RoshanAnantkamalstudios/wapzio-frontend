import type { Metadata } from "next";
import React from "react";
import { buildMarketingMetadata } from "@/src/lib/seo";
import Header from "@/src/components/landing/Header";
import LandingFooter from "@/src/components/landing/LandingFooter";
import { Info, Shield, ShieldAlert, CheckCircle2, FileText, AlertTriangle, Settings, Lock, Eye, CheckCircle, Trash2, UserMinus } from "lucide-react";

// robots.txt allows this route and Google has crawled it, but it emitted no
// canonical — one of two indexable pages on the site still missing one. Title and
// description are the page's own h1 and lead paragraph, not new claims.
export async function generateMetadata(): Promise<Metadata> {
  return buildMarketingMetadata({
    path: "/delete-account",
    fallbackTitle: "Delete Account",
    fallbackDescription:
      "How to permanently delete your Wapzio account and the data associated with it.",
  });
}

export default function DeleteAccountPage() {
  return (
    <main className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-900">
      <Header />
      
      <div className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-24">
        {/* Header Section */}
        <div className="mb-12 border-b border-slate-200 dark:border-slate-800 pb-8">
          <h1 className="text-4xl md:text-5xl font-black mb-6 text-slate-900 dark:text-white tracking-tight">
            Delete Account
          </h1>
          <div className="flex flex-wrap gap-4 text-sm text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-2"><FileText className="w-4 h-4 text-indigo-500" /> Last Updated: 4 August 2026</span>
          </div>
        </div>

        <div className="prose prose-slate dark:prose-invert max-w-none prose-headings:font-bold prose-h2:text-3xl prose-h2:mt-12 prose-h3:text-2xl prose-h3:mt-8 prose-p:leading-relaxed prose-p:text-slate-600 dark:prose-p:text-slate-300">
          
          <p className="text-lg lead">
            How to permanently delete your Wapzio account and the data associated with it.
          </p>

          <hr className="my-12 border-slate-200 dark:border-slate-800" />

          {/* SECTION 1 */}
          <h2 id="section-1">1. Request to delete your account</h2>
          <p>You can request permanent deletion of your Wapzio account at any time. There are two ways to do it.</p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 my-8">
            <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
              <h3 className="text-xl mt-0 mb-4 flex items-center gap-2"><Settings className="w-5 h-5 text-indigo-500" /> Option A — From inside Wapzio</h3>
              <p className="text-sm m-0">
                Sign in and go to <strong>Settings → Account → Delete account</strong>. Confirm the prompt, and your request is registered immediately. This is the fastest route because your identity is already verified by your active session.
              </p>
            </div>
            
            <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
              <h3 className="text-xl mt-0 mb-4 flex items-center gap-2"><FileText className="w-5 h-5 text-emerald-500" /> Option B — By email</h3>
              <p className="text-sm m-0 mb-4">Compose an email from the registered email address linked to your Wapzio account.</p>
              <ul className="list-disc pl-4 space-y-2 text-sm m-0">
                <li>Send it to <strong>support@wapzio.com</strong></li>
                <li>Use the subject line: <strong>Delete User Account Request</strong></li>
                <li>In the body, state that you want your Wapzio account deleted, and include your registered mobile number and your workspace name so we can locate the correct account.</li>
              </ul>
            </div>
          </div>
          
          <div className="bg-amber-50 dark:bg-amber-950/30 border-l-4 border-amber-500 p-6 rounded-r-xl my-8">
            <p className="text-amber-900 dark:text-amber-200 text-sm m-0 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <strong>Note:</strong> Requests sent from an address other than the registered one cannot be processed, as we have no way to confirm they came from the account holder.
            </p>
          </div>

          <hr className="my-12 border-slate-200 dark:border-slate-800" />

          {/* SECTION 2 */}
          <h2 id="section-2">2. Who can request deletion</h2>
          <p>Wapzio accounts sit inside a workspace, and what gets deleted depends on your role.</p>
          
          <div className="overflow-x-auto my-8">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
                <tr>
                  <th className="px-6 py-4 rounded-tl-xl font-bold w-1/3">Your role</th>
                  <th className="px-6 py-4 rounded-tr-xl font-bold w-2/3">What deletion removes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-700 border-x border-b border-slate-200 dark:border-slate-700 rounded-b-xl">
                <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                  <td className="px-6 py-4 font-semibold text-slate-900 dark:text-white align-top">
                    Workspace owner
                  </td>
                  <td className="px-6 py-4 text-slate-600 dark:text-slate-300">
                    The entire workspace, including all connected WhatsApp numbers, contacts, campaigns, chatbot flows, templates and every team member's access. Team members are not asked to approve this.
                  </td>
                </tr>
                <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                  <td className="px-6 py-4 font-semibold text-slate-900 dark:text-white align-top">
                    Team member / agent
                  </td>
                  <td className="px-6 py-4 text-slate-600 dark:text-slate-300 rounded-br-xl">
                    Only your own user account and personal profile. The workspace and its business data remain with the owner. Chats you handled stay in the workspace's conversation history as business records.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          
          <p className="text-sm italic">
            If you are a team member and want the whole workspace removed, ask the workspace owner to submit the request.
          </p>

          <hr className="my-12 border-slate-200 dark:border-slate-800" />

          {/* SECTION 3 */}
          <h2 id="section-3">3. Verification</h2>
          <p>
            Once we receive your request, our support team verifies that it came from the registered email address linked to the account. For security, we may ask for additional confirmation before proceeding — typically a one-time code sent to your registered mobile number, or confirmation of recent account details such as your connected WhatsApp Business phone number.
          </p>
          <p>
            We do this because deletion is permanent and a Wapzio workspace usually holds a business's live customer communication. We would rather add a step than act on an unverified request.
          </p>

          <hr className="my-12 border-slate-200 dark:border-slate-800" />

          {/* SECTION 4 */}
          <h2 id="section-4">4. What happens next</h2>
          <p>
            After verification, your account enters a <strong>7-day cancellation window</strong>. During this period your account is deactivated and no messages are sent or received, but the data still exists and you can cancel the request by replying to our confirmation email.
          </p>
          <p>
            Once the window closes, deletion is carried out and is finished within 30 days of your original request, including removal from routine backups.
          </p>

          <h3 className="flex items-center gap-2"><Trash2 className="w-6 h-6 text-rose-500" /> What is permanently deleted</h3>
          <ul className="list-disc pl-6 space-y-2">
            <li>Your profile, login credentials and personal information</li>
            <li>Contacts, contact attributes, tags and imported lists</li>
            <li>Conversation history, chat transcripts and media stored in Wapzio</li>
            <li>Chatbot flows, automations, canned replies and saved template drafts</li>
            <li>Campaign and broadcast history, delivery reports and analytics</li>
            <li>API keys, webhook endpoints and integration credentials</li>
            <li>Your stored Meta credentials — App ID, WABA ID, Phone Number ID and access tokens</li>
          </ul>

          <h3 className="flex items-center gap-2"><Shield className="w-6 h-6 text-emerald-500" /> What happens to your WhatsApp Business Account</h3>
          <p>
            Your WhatsApp Business Account is not deleted. Wapzio disconnects from it and revokes the access tokens you granted us. Your WABA, your phone number, your approved message templates and your quality rating all continue to exist in your own Meta Business Manager, under your control. To delete those, you must do it directly with Meta.
          </p>
          <p>
            Messages already delivered to your customers on WhatsApp also remain on Meta's systems and on your customers' devices. Deleting your Wapzio account does not and cannot remove them.
          </p>

          <h3 className="flex items-center gap-2"><Lock className="w-6 h-6 text-indigo-500" /> What we retain, and why</h3>
          <p>We keep a limited set of records after deletion where the law requires it:</p>
          <ul className="list-disc pl-6 space-y-2">
            <li>Invoices, payment records and tax documents, retained for the period required under Indian tax and company law.</li>
            <li>Minimal transaction logs needed to resolve billing disputes, prevent fraud or meet a legal obligation.</li>
          </ul>
          <p className="text-sm italic">These records are not used for any other purpose and are not linked back to an active profile.</p>

          <hr className="my-12 border-slate-200 dark:border-slate-800" />

          {/* SECTION 5 */}
          <h2 id="section-5">5. Before you delete — please note</h2>
          <div className="bg-rose-50 dark:bg-rose-950/30 p-6 rounded-xl border border-rose-200 dark:border-rose-900/50 my-6">
            <ul className="list-none pl-0 space-y-4 m-0">
              <li className="flex gap-3">
                <ShieldAlert className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                <span className="text-rose-900 dark:text-rose-200"><strong>Deletion is irreversible.</strong> Once the 7-day window has passed, data cannot be recovered by you or by us.</span>
              </li>
              <li className="flex gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                <span className="text-rose-900 dark:text-rose-200">Unused message credits and prepaid balance are forfeited and are not refunded.</span>
              </li>
              <li className="flex gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                <span className="text-rose-900 dark:text-rose-200">Active subscriptions are cancelled at the point of deletion. Fees already paid for the current billing period are not refunded on a pro-rata basis.</span>
              </li>
              <li className="flex gap-3">
                <FileText className="w-5 h-5 text-indigo-500 shrink-0 mt-0.5" />
                <span className="text-rose-900 dark:text-rose-200"><strong>Export your data first.</strong> Go to Settings → Data export to download contacts, conversation history and campaign reports while your account is still active.</span>
              </li>
              <li className="flex gap-3">
                <Info className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
                <span className="text-rose-900 dark:text-rose-200">Running campaigns stop immediately on deactivation, including scheduled broadcasts and automated follow-ups.</span>
              </li>
            </ul>
          </div>
          <p>
            You will receive an email confirmation once deletion is complete. After that, you will no longer be able to sign in to Wapzio with this account, and creating a new account will not restore anything.
          </p>

          <hr className="my-12 border-slate-200 dark:border-slate-800" />

          {/* SECTION 6 */}
          <h2 id="section-6">6. Your rights</h2>
          <p>
            Under the Digital Personal Data Protection Act, 2023, you have the right to request erasure of your personal data. This page describes how to exercise that right for Wapzio. If your request concerns data we process on behalf of a business customer — for example, if you are that business's customer rather than a Wapzio account holder — contact that business directly, as they control that data and we process it only on their instructions.
          </p>

          <hr className="my-12 border-slate-200 dark:border-slate-800" />

          {/* SECTION 7 */}
          <h2 id="section-7">7. Contact us</h2>
          <div className="bg-indigo-50 dark:bg-indigo-950/30 p-8 rounded-2xl border border-indigo-100 dark:border-indigo-900/50 my-8">
            <h3 className="mt-0 mb-4 text-indigo-900 dark:text-indigo-200">Anantkamal Software Labs</h3>
            <p className="m-0 text-indigo-800 dark:text-indigo-300 leading-relaxed">
              <strong>🌐</strong> <a href="https://wapzio.com" className="text-indigo-600 dark:text-indigo-400 hover:underline">https://wapzio.com</a><br/>
              <strong>📧</strong> <a href="mailto:support@wapzio.com" className="text-indigo-600 dark:text-indigo-400 hover:underline">support@wapzio.com</a><br/>
              <strong>📍</strong> Nashik, Maharashtra, India
            </p>
          </div>
          <p className="text-sm">
            If you have questions about account deletion, or your request has not been actioned within 30 days, write to us at the address above and we will respond.
          </p>
          
          <div className="text-center mt-24 mb-8 text-sm text-slate-500 border-t border-slate-200 dark:border-slate-800 pt-8">
            Wapzio is a WhatsApp Business Platform product by Anantkamal Software Labs.<br />
            See also our <a href="/privacy-policy" className="text-primary hover:underline">Privacy Policy</a> and <a href="/terms-and-conditions" className="text-primary hover:underline">Terms of Service</a>.
          </div>

        </div>
      </div>

      <LandingFooter />
    </main>
  );
}
