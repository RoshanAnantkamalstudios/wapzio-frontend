import type { Metadata } from "next";
import { breadcrumbSchema } from "@/src/lib/structured-data";
import JsonLd from "@/src/components/seo/JsonLd";
import Header from "@/src/components/landing/Header";
import LandingFooter from "@/src/components/landing/LandingFooter";
import { buildMarketingMetadata } from "@/src/lib/seo";
import {
  MessageSquare,
  Bot,
  Users,
  Zap,
  Phone,
  ShoppingCart,
  BarChart2,
  Globe,
  Mail,
  MapPin,
} from "lucide-react";

// This page establishes the canonical first-party entity record for Wapzio.
// All content is sourced only from information already published elsewhere on
// the site (product pages, delete-account, legal pages). No facts are invented.
export async function generateMetadata(): Promise<Metadata> {
  return buildMarketingMetadata({
    path: "/about",
    fallbackTitle: "About Wapzio – Omnichannel Business Messaging & AI Automation",
    fallbackDescription:
      "Wapzio is an omnichannel business messaging and AI automation platform by Anantkamal Software Labs, based in Nashik, India. Automate WhatsApp, Instagram, Facebook, and Telegram conversations with shared team inboxes, AI agents, and broadcast campaigns.",
  });
}

const capabilities = [
  {
    icon: MessageSquare,
    color: "text-emerald-500",
    title: "Shared Team Inbox",
    description:
      "Manage WhatsApp, Instagram, Facebook, and Telegram conversations across your entire support team from one unified workspace.",
  },
  {
    icon: Zap,
    color: "text-emerald-500",
    title: "Visual Chat Automation",
    description:
      "Build no-code chatbot flows with a drag-and-drop builder. Automate welcome sequences, menus, drip campaigns, and webhook integrations.",
  },
  {
    icon: Bot,
    color: "text-emerald-500",
    title: "AI WhatsApp & Voice Agents",
    description:
      "Deploy RAG-powered AI agents that answer customer queries on WhatsApp and AI voice agents that handle inbound and outbound calls autonomously.",
  },
  {
    icon: BarChart2,
    color: "text-emerald-500",
    title: "Broadcast Campaigns",
    description:
      "Send targeted broadcast messages and drip sequences to segmented contact lists across WhatsApp, Instagram, Telegram, and Facebook.",
  },
  {
    icon: Users,
    color: "text-emerald-500",
    title: "Visual CRM Pipeline",
    description:
      "Manage leads and deals through a visual Kanban pipeline board, with contact attributes, tags, and conversation history in one place.",
  },
  {
    icon: ShoppingCart,
    color: "text-emerald-500",
    title: "E-Commerce Automation",
    description:
      "Connect Shopify or WooCommerce stores to send automated order updates, abandoned cart recovery messages, and payment links via WhatsApp.",
  },
  {
    icon: Globe,
    color: "text-emerald-500",
    title: "Click-to-WhatsApp Ads",
    description:
      "Connect Meta ad campaigns directly into WhatsApp conversations to capture and qualify leads from Facebook and Instagram ads.",
  },
  {
    icon: Phone,
    color: "text-emerald-500",
    title: "MCP AI Agent",
    description:
      "Connect WhatsApp AI agents to external databases, APIs, and enterprise tools using Model Context Protocol for real-time tool calling.",
  },
];

const useCases = [
  "Customer support automation across WhatsApp, Instagram, Facebook, and Telegram",
  "Lead generation and qualification via Click-to-WhatsApp ad campaigns",
  "Abandoned cart recovery and e-commerce order notifications on WhatsApp",
  "Appointment booking and reminders via AI-powered WhatsApp bots",
  "Product catalog browsing and purchase flows inside WhatsApp",
  "DPDP-compliant consent management for Indian businesses",
  "Broadcast campaigns for promotions, announcements, and re-engagement",
  "Enterprise CRM integration and data sync via webhooks and REST APIs",
];

export default function AboutPage() {
  const breadcrumbs = breadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "About", path: "/about" },
  ]);

  return (
    <>
      <JsonLd data={breadcrumbs} />
      <main className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-900">
        <Header />

        <div className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-24">
          {/* Page header */}
          <div className="mb-12 border-b border-slate-200 dark:border-slate-800 pb-8">
            <h1 className="text-4xl md:text-5xl font-black mb-4 text-slate-900 dark:text-white tracking-tight">
              About Wapzio
            </h1>
            <p className="text-lg text-slate-600 dark:text-slate-300 max-w-3xl leading-relaxed">
              An omnichannel business messaging and AI automation platform for
              WhatsApp, Instagram, Facebook, and Telegram.
            </p>
          </div>

          <div className="prose prose-slate dark:prose-invert max-w-none prose-headings:font-bold prose-h2:text-3xl prose-h2:mt-14 prose-h3:text-xl prose-h3:mt-8 prose-p:leading-relaxed prose-p:text-slate-600 dark:prose-p:text-slate-300">

            {/* 1 — What Is Wapzio */}
            <h2 id="what-is-wapzio">What Is Wapzio?</h2>
            <p>
              Wapzio is an omnichannel business messaging and AI automation
              platform that enables businesses to manage and automate customer
              conversations across WhatsApp, Instagram, Facebook Messenger, and
              Telegram from a single workspace.
            </p>
            <p>
              The platform connects to the official Meta Cloud API for WhatsApp
              and Facebook, the Meta Instagram Graph API for Instagram, and the
              Telegram Bot API for Telegram — providing businesses with a
              compliant, multi-channel communication infrastructure without
              requiring custom API development.
            </p>
            <p>
              Wapzio covers the full lifecycle of business messaging: shared
              team inboxes for customer support, visual automation builders for
              chatbots and drip campaigns, AI agents powered by large language
              models, broadcast messaging, a visual CRM pipeline, product
              catalog management, and e-commerce integrations for Shopify and
              WooCommerce stores.
            </p>

            <hr className="my-10 border-slate-200 dark:border-slate-800" />

            {/* 2 — Anantkamal Software Labs */}
            <h2 id="about-anantkamal">About Anantkamal Software Labs</h2>
            <p>
              Wapzio is developed and operated by{" "}
              <strong>Anantkamal Software Labs</strong>, a software company
              based in Nashik, Maharashtra, India. Anantkamal Software Labs
              builds the Wapzio platform and is responsible for its
              infrastructure, product development, and support operations.
            </p>
            <p>
              For data protection purposes, Anantkamal Software Labs is the
              data controller for Wapzio accounts as described in the{" "}
              <a href="/privacy-policy">Privacy Policy</a> and the{" "}
              <a href="/terms-and-conditions">Terms and Conditions</a>.
              Businesses using Wapzio to communicate with their own customers
              act as data controllers for those conversations; Wapzio processes
              that data on their instructions as a data processor.
            </p>

            <hr className="my-10 border-slate-200 dark:border-slate-800" />

            {/* 3 — Capabilities */}
            <h2 id="what-wapzio-provides">What Wapzio Provides</h2>
            <p>
              Wapzio provides a unified set of messaging, automation, and AI
              capabilities across the channels its business customers use most:
            </p>
          </div>

          {/* Capability grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 my-8">
            {capabilities.map((cap, i) => {
              const Icon = cap.icon;
              return (
                <div
                  key={i}
                  className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-5 shadow-sm"
                >
                  <div className="flex items-start gap-3">
                    <Icon className={`w-5 h-5 mt-0.5 shrink-0 ${cap.color}`} />
                    <div>
                      <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-1">
                        {cap.title}
                      </h3>
                      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        {cap.description}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="prose prose-slate dark:prose-invert max-w-none prose-headings:font-bold prose-h2:text-3xl prose-h2:mt-14 prose-p:leading-relaxed prose-p:text-slate-600 dark:prose-p:text-slate-300">

            {/* Supported channels */}
            <h3 id="supported-channels">Supported Channels</h3>
            <ul>
              <li>
                <strong>WhatsApp</strong> — via the official Meta WhatsApp Cloud
                API, supporting messages, templates, interactive buttons, lists,
                forms, and product catalogs.
              </li>
              <li>
                <strong>Instagram</strong> — via the Meta Instagram Graph API,
                supporting DM automation, comment-to-DM flows, and story mention
                responses.
              </li>
              <li>
                <strong>Facebook Messenger</strong> — via the Meta Messenger
                Platform, supporting automated DM conversations and lead capture
                from Facebook pages.
              </li>
              <li>
                <strong>Telegram</strong> — via the Telegram Bot API, supporting
                automated bot conversations and broadcast messaging.
              </li>
            </ul>

            <hr className="my-10 border-slate-200 dark:border-slate-800" />

            {/* 4 — Use Cases */}
            <h2 id="use-cases">Supported Business Use Cases</h2>
            <p>
              Wapzio is designed for businesses that communicate with customers
              at scale through messaging apps. Common use cases include:
            </p>
            <ul>
              {useCases.map((uc, i) => (
                <li key={i}>{uc}</li>
              ))}
            </ul>

            <hr className="my-10 border-slate-200 dark:border-slate-800" />

            {/* 5 — Contact */}
            <h2 id="contact">Contact &amp; Support</h2>
            <p>
              For product support, billing inquiries, or account questions,
              contact the Wapzio support team:
            </p>
          </div>

          {/* Contact card */}
          <div className="bg-indigo-50 dark:bg-indigo-950/30 p-8 rounded-2xl border border-indigo-100 dark:border-indigo-900/50 my-6">
            <h3 className="text-lg font-bold text-indigo-900 dark:text-indigo-200 mt-0 mb-4">
              Anantkamal Software Labs
            </h3>
            <div className="space-y-2 text-indigo-800 dark:text-indigo-300 text-sm leading-relaxed">
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 shrink-0" />
                <a
                  href="https://wapzio.com"
                  className="text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  https://wapzio.com
                </a>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 shrink-0" />
                <a
                  href="mailto:support@wapzio.com"
                  className="text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  support@wapzio.com
                </a>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 shrink-0" />
                <span>Nashik, Maharashtra, India</span>
              </div>
            </div>
          </div>

          <div className="text-center mt-20 mb-8 text-sm text-slate-500 border-t border-slate-200 dark:border-slate-800 pt-8">
            Wapzio is a WhatsApp Business Platform product by Anantkamal Software Labs.
            <br />
            See our{" "}
            <a href="/privacy-policy" className="text-primary hover:underline">
              Privacy Policy
            </a>
            ,{" "}
            <a href="/terms-and-conditions" className="text-primary hover:underline">
              Terms of Service
            </a>
            , and{" "}
            <a href="/services" className="text-primary hover:underline">
              Professional Services
            </a>
            .
          </div>
        </div>

        <LandingFooter />
      </main>
      {/* growthos-related */}
      <nav aria-label="Related pages">
        <h2>{"Related pages"}</h2>
        <ul>
          <li><a href="/product/ai_support_agent">{"Let AI resolve your customer support chats 24/7"}</a></li>
          <li><a href="/services">{"WhatsApp CRM & Automation Development Services"}</a></li>
          <li><a href="/abandoned-cart-recovery">{"Recover 45%+ of Lost Carts on WhatsApp Automatically"}</a></li>
        </ul>
      </nav>
      {/* /growthos-related */}
    </>
  );
}
