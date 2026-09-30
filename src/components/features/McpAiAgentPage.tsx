"use client";

import React, { useState } from "react";
import ProductLayout from "@/src/components/product/ProductLayout";
import { ROUTES } from "@/src/constants";
import { Button } from "@/src/elements/ui/button";
import {
  Cpu,
  Terminal,
  Database,
  Layers,
  Sparkles,
  Zap,
  ArrowRight,
  CheckCircle2,
  Lock,
  Code2,
  Workflow,
  Server,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function McpAiAgentPage() {
  const router = useRouter();
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  const stats = [
    { value: "Open MCP", label: "Model Context Protocol Standard", desc: "Native support for Anthropic & OpenAI MCP servers" },
    { value: "50+ Tools", label: "Pre-Built MCP Connectors", desc: "Postgres, GitHub, Stripe, Linear, Notion & custom APIs" },
    { value: "Real-Time", label: "Dynamic Tool Execution", desc: "Autonomous multi-step reasoning and function calling" },
    { value: "Enterprise", label: "Secure Sandboxed Execution", desc: "Role-scoped API keys and zero-retention privacy" },
  ];

  const features = [
    {
      icon: <Cpu className="w-6 h-6 text-emerald-500" />,
      title: "Model Context Protocol (MCP) Standard",
      description: "Connect your AI agent to any external tool, database, or API using the open Model Context Protocol architecture without custom integration code.",
      highlights: ["Universal MCP Client & Server protocol", "Dynamic runtime tool discovery", "Works with Gemini, Claude, OpenAI & DeepSeek models"],
    },
    {
      icon: <Database className="w-6 h-6 text-teal-500" />,
      title: "Direct Database & Tool Querying",
      description: "Let your WhatsApp bot query internal SQL databases, fetch order tracking data from ERPs, or generate invoices via Stripe on the fly.",
      highlights: ["Secure read/write parameter controls", "Automated SQL generation & execution", "Real-time schema introspection"],
    },
    {
      icon: <Workflow className="w-6 h-6 text-cyan-500" />,
      title: "Autonomous Multi-Step Action Plans",
      description: "When a customer asks a complex question, the MCP Agent plans the steps, calls multiple APIs sequentially, and synthesizes the exact result.",
      highlights: ["Chained tool executions (Fetch -> Verify -> Update)", "Loop avoidance & self-correcting logic", "Live execution status indicators in chat"],
    },
    {
      icon: <Lock className="w-6 h-6 text-emerald-600" />,
      title: "Enterprise Permission & Sandbox Gates",
      description: "Require human confirmation before high-risk actions (like processing refunds, deleting records, or updating customer emails).",
      highlights: ["Human-in-the-loop (HITL) approval triggers", "Fine-grained per-tool token scoping", "Comprehensive tool execution audit logs"],
    },
  ];

  const faqs = [
    {
      q: "What is Model Context Protocol (MCP)?",
      a: "Model Context Protocol (MCP) is the open industry standard introduced by Anthropic that allows AI applications to connect seamlessly to data sources, tools, and local/remote environments through standard interfaces.",
    },
    {
      q: "How does Wapzio implement MCP on WhatsApp?",
      a: "Wapzio embeds an MCP client into your WhatsApp AI bot runtime. Your bot can now discover tools from your configured MCP servers (e.g. Postgres, Google Drive, Shopify, Stripe, custom internal APIs) and call them to answer user requests directly in WhatsApp.",
    },
    {
      q: "Can I connect my private internal company APIs via MCP?",
      a: "Yes! You can host your own private MCP server behind your VPN or proxy and provide the endpoint URL and auth token to Wapzio. All traffic is encrypted in transit.",
    },
    {
      q: "Is tool execution safe?",
      a: "Yes. Wapzio allows you to set read-only tool permissions, enforce rate limits, and mandate human approval gates for critical state-changing actions.",
    },
    {
      q: "Which LLMs can be used with Wapzio's MCP AI Agent?",
      a: "Wapzio supports cutting-edge tool-calling models including Claude 3.5 Sonnet, GPT-4o, Gemini 1.5 Pro, and open-source fine-tuned models via vLLM/Ollama endpoints.",
    },
    {
      q: "How do MCP Agents handle latency and long-running database queries?",
      a: "Wapzio uses asynchronous streaming tool calls with instant in-chat progress updates (e.g. 'Querying inventory database...') so users always experience responsive interactions.",
    },
  ];

  return (
    <ProductLayout>
      <div className="relative overflow-x-hidden bg-white text-slate-800 font-sans selection:bg-emerald-500 selection:text-white">
        {/* HERO */}
        <section className="relative pt-6 sm:pt-10 lg:pt-14 pb-16 sm:pb-24 overflow-hidden bg-gradient-to-b from-emerald-50/50 via-white to-slate-50/40 border-b border-slate-100">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              
              <div className="lg:col-span-7 text-center lg:text-left">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-100/70 border border-emerald-200/80 text-emerald-800 text-xs sm:text-sm font-semibold mb-6">
                  <Cpu className="w-4 h-4 text-emerald-600" />
                  Model Context Protocol (MCP) Architecture
                </div>
                
                <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.12] mb-6">
                  Next-Gen <span className="bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 bg-clip-text text-transparent">MCP AI Agents</span> for WhatsApp & Omnichannel
                </h1>
                
                <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mb-8">
                  Supercharge your conversational AI with open Model Context Protocol tools. Connect databases, enterprise APIs, and internal systems for real-time autonomous execution.
                </p>

                <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 mb-8">
                  <Button
                    onClick={() => router.push(ROUTES.SignUp)}
                    className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-8 py-6 rounded-xl shadow-lg shadow-emerald-600/20 transition-all hover:scale-[1.02]"
                  >
                    Build MCP Agent Free <ArrowRight className="w-5 h-5 ml-2" />
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => router.push("/#pricing")}
                    className="w-full sm:w-auto border-slate-300 hover:bg-slate-50 text-slate-700 font-bold px-7 py-6 rounded-xl"
                  >
                    Explore Enterprise Plans
                  </Button>
                </div>

                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-6 text-xs sm:text-sm text-slate-500 font-medium">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Open MCP Standard Ready
                  </span>
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Dynamic Tool Calling
                  </span>
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Sandboxed Execution & Audit
                  </span>
                </div>
              </div>

              {/* MCP Tool Execution Mockup */}
              <div className="lg:col-span-5 flex items-center justify-center">
                <div className="relative w-full max-w-[560px] rounded-3xl p-4 sm:p-6 bg-gradient-to-br from-[#059669] via-[#047857] to-[#022c22] border border-emerald-500/30 shadow-2xl shadow-emerald-950/25 overflow-hidden group">
                  {/* Grid pattern */}
                  <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff0f_1px,transparent_1px),linear-gradient(to_bottom,#ffffff0f_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none" />
                  
                  {/* Ambient Glow */}
                  <div className="absolute -top-12 -right-12 w-64 h-64 bg-emerald-400/20 rounded-full blur-3xl pointer-events-none" />
                  <div className="absolute -bottom-12 -left-12 w-64 h-64 bg-teal-400/20 rounded-full blur-3xl pointer-events-none" />

                  {/* Top Status Pill */}
                  <div className="relative z-10 w-full flex items-center justify-between mb-4 px-1">
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/35 border border-white/20 shadow-sm backdrop-blur-md text-[11px] font-bold text-white font-sans">
                      <Terminal className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Model Context Protocol Runtime</span>
                    </div>
                    <span className="text-[10px] bg-emerald-500/25 text-emerald-300 px-2 py-0.5 rounded border border-emerald-500/30 font-bold font-mono">
                      ACTIVE MCP
                    </span>
                  </div>

                  {/* Inner MCP Terminal Card */}
                  <div className="relative z-10 bg-slate-950/90 backdrop-blur-xl rounded-2xl p-4 sm:p-5 border border-white/10 text-white shadow-xl font-mono">
                    <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-800 font-sans">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 font-mono">
                          <Terminal className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-slate-200">Tool Execution Sandbox</div>
                          <div className="text-[10px] text-emerald-400 font-mono">postgres://db.corp • stripe://api</div>
                        </div>
                      </div>
                      <span className="text-[10px] bg-emerald-950 border border-emerald-500/30 text-emerald-300 px-2 py-0.5 rounded font-mono">
                        Zero Retention
                      </span>
                    </div>

                    {/* Terminal Code Log */}
                    <div className="bg-slate-900/90 rounded-xl p-3.5 border border-slate-800 text-[11px] leading-relaxed text-slate-300 space-y-2">
                      <div className="text-emerald-400 font-bold font-sans">
                        &gt; User: "Check if order #8291 is refunded &amp; email invoice"
                      </div>
                      <div className="text-slate-400 text-[10.5px]">
                        [MCP Router] Calling: <span className="text-cyan-300">db_query()</span>, <span className="text-cyan-300">stripe_refund()</span>
                      </div>
                      <div className="bg-slate-950/80 p-2 rounded border border-slate-800 text-slate-300 text-[10.5px]">
                        ⚡ <span className="text-emerald-400">Step 1:</span> db_query_orders(#8291) -&gt; Status: Completed ($240.00)
                      </div>
                      <div className="bg-slate-950/80 p-2 rounded border border-slate-800 text-slate-300 text-[10.5px]">
                        ⚡ <span className="text-emerald-400">Step 2:</span> stripe_refund_status(ch_8291) -&gt; Refunded: True
                      </div>
                      <div className="text-emerald-300 font-sans text-[11px] pt-0.5">
                        ✓ "Order #8291 was refunded. Receipt re-sent to alex@example.com."
                      </div>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* STATS */}
        <section className="py-12 bg-slate-900 text-white border-y border-slate-800">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
              {stats.map((stat, i) => (
                <div key={i} className="text-center sm:text-left">
                  <div className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-emerald-400 tracking-tight mb-1">
                    {stat.value}
                  </div>
                  <div className="text-sm font-bold text-slate-200 mb-1">{stat.label}</div>
                  <div className="text-xs text-slate-400">{stat.desc}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FEATURES GRID */}
        <section className="py-20 bg-white">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 px-3.5 py-1.5 rounded-full border border-emerald-100 mb-3 inline-block">
                MCP Protocol
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                Enterprise AI Reasoning Powered by Real Tools & Data
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {features.map((f, i) => (
                <div
                  key={i}
                  className="bg-slate-50/70 hover:bg-slate-50 rounded-2xl p-8 border border-slate-200/80 hover:border-emerald-500/40 hover:shadow-xl transition-all duration-300"
                >
                  <div className="w-12 h-12 rounded-xl bg-white shadow-sm border border-slate-200 flex items-center justify-center mb-5">
                    {f.icon}
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mb-3">{f.title}</h3>
                  <p className="text-slate-600 text-sm leading-relaxed mb-6">{f.description}</p>
                  <ul className="space-y-2.5">
                    {f.highlights.map((h, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 font-medium">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* PRE-BUILT CONNECTORS & TOOL ECOSYSTEM (SEO CONTENT) */}
        <section className="py-20 bg-slate-50 border-b border-slate-200">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 bg-emerald-100/80 px-3.5 py-1.5 rounded-full mb-3 inline-block">
                Ecosystem Support
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                Connect MCP Servers from Anywhere in Seconds
              </h2>
              <p className="text-slate-600 mt-3 text-base sm:text-lg">
                Leverage standard Anthropic & OpenAI MCP tool definitions without re-architecting your backend stack.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm">
                <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 font-bold mb-5">
                  <Database className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">Database & Storage MCPs</h3>
                <p className="text-slate-600 text-sm leading-relaxed mb-4">
                  Query structured data in PostgreSQL, MySQL, Supabase, BigQuery, and MongoDB safely with parameter sanitized queries.
                </p>
                <div className="text-xs font-semibold text-emerald-700 bg-emerald-50 p-2.5 rounded-lg">
                  ✓ Read-Only & Parameter Scoped Modes
                </div>
              </div>

              <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm">
                <div className="w-12 h-12 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-600 font-bold mb-5">
                  <Workflow className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">SaaS & Payments MCPs</h3>
                <p className="text-slate-600 text-sm leading-relaxed mb-4">
                  Direct tool calling with Stripe, Linear, GitHub, HubSpot, Shopify, and Slack to perform verified actions on behalf of authenticated users.
                </p>
                <div className="text-xs font-semibold text-teal-700 bg-teal-50 p-2.5 rounded-lg">
                  ✓ Native 2-Way REST & GraphQL Tool Sync
                </div>
              </div>

              <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm">
                <div className="w-12 h-12 rounded-xl bg-cyan-50 border border-cyan-200 flex items-center justify-center text-cyan-600 font-bold mb-5">
                  <Lock className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">Custom Enterprise MCPs</h3>
                <p className="text-slate-600 text-sm leading-relaxed mb-4">
                  Host your own proprietary internal server behind your corporate firewall and expose internal tools with zero data leakage.
                </p>
                <div className="text-xs font-semibold text-cyan-700 bg-cyan-50 p-2.5 rounded-lg">
                  ✓ Enterprise VPN & mTLS Authentication
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECURITY & GOVERNANCE ARCHITECTURE */}
        <section className="py-20 bg-white">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 px-3.5 py-1.5 rounded-full border border-emerald-100 mb-3 inline-block">
                Enterprise Trust
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                Military-Grade Sandboxing & Execution Safeguards
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-slate-50/80 rounded-2xl p-6 border border-slate-200">
                <h4 className="text-lg font-bold text-slate-900 mb-2">Human-in-the-Loop (HITL)</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  High-risk state modifications (refunds, cancellations, privilege escalation) trigger real-time approval prompts before execution.
                </p>
              </div>

              <div className="bg-slate-50/80 rounded-2xl p-6 border border-slate-200">
                <h4 className="text-lg font-bold text-slate-900 mb-2">Zero Data Retention</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Ephemeral tool execution memory ensures customer parameters and payloads are discarded immediately after processing.
                </p>
              </div>

              <div className="bg-slate-50/80 rounded-2xl p-6 border border-slate-200">
                <h4 className="text-lg font-bold text-slate-900 mb-2">Full Audit Trail Logging</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Every tool call, input parameter, latency metric, and return status is recorded in an immutable compliance ledger.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ════════════════ AEO SECTION: MCP AI AGENT VS AI WHATSAPP AGENT ════════════════ */}
        <section className="py-16 sm:py-20 bg-slate-50 border-t border-slate-200">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
            <div className="max-w-4xl mx-auto">
              {/* Main Differentiation H2 & Direct Answer */}
              <div className="mb-10">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-100/80 px-3.5 py-1.5 rounded-full mb-3.5 inline-block">
                  Architecture &amp; Intelligence
                </span>
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-950 tracking-tight leading-tight mb-4">
                  AI WhatsApp Agent vs MCP AI Agent
                </h2>
                <p className="text-base sm:text-lg text-slate-700 leading-relaxed">
                  An{" "}
                  <Link
                    href="/ai-whatsapp-agent"
                    className="text-emerald-700 font-semibold underline underline-offset-2 decoration-emerald-500/40 hover:decoration-emerald-700 transition-colors"
                  >
                    AI WhatsApp Agent
                  </Link>{" "}
                  is primarily designed to understand and respond to customer conversations using business knowledge. An MCP AI Agent is designed to connect AI to external tools, APIs, databases, and other systems so the AI can retrieve information or perform supported actions.
                </p>
              </div>

              {/* Accessible HTML Comparison Table */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden mb-12">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-900 text-white text-xs sm:text-sm">
                        <th scope="col" className="p-4 font-bold text-emerald-400 w-1/2 border-r border-slate-800">
                          AI WhatsApp Agent
                        </th>
                        <th scope="col" className="p-4 font-bold text-slate-200 w-1/2">
                          MCP AI Agent
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs sm:text-sm text-slate-700">
                      <tr>
                        <td className="p-4 font-medium text-slate-900 border-r border-slate-100">
                          Customer conversations
                        </td>
                        <td className="p-4">
                          AI connected to external tools
                        </td>
                      </tr>
                      <tr className="bg-slate-50/50">
                        <td className="p-4 font-medium text-slate-900 border-r border-slate-100">
                          Knowledge-based answers
                        </td>
                        <td className="p-4">
                          Tool/API interaction
                        </td>
                      </tr>
                      <tr>
                        <td className="p-4 font-medium text-slate-900 border-r border-slate-100">
                          Website/document knowledge
                        </td>
                        <td className="p-4">
                          External system data
                        </td>
                      </tr>
                      <tr className="bg-slate-50/50">
                        <td className="p-4 font-medium text-slate-900 border-r border-slate-100">
                          FAQ and support automation
                        </td>
                        <td className="p-4">
                          Supported business actions
                        </td>
                      </tr>
                      <tr>
                        <td className="p-4 font-medium text-slate-900 border-r border-slate-100">
                          Lead qualification
                        </td>
                        <td className="p-4">
                          Tool-assisted workflows
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* When Should You Use Sections */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
                <div className="bg-white p-6 sm:p-7 rounded-2xl border border-slate-200 h-full shadow-2xs">
                  <h2 className="text-xl font-bold text-slate-950 tracking-tight mb-3">
                    When Should You Use an AI WhatsApp Agent?
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    An{" "}
                    <Link
                      href="/ai-whatsapp-agent"
                      className="text-emerald-700 font-semibold underline underline-offset-2 decoration-emerald-500/40 hover:decoration-emerald-700 transition-colors"
                    >
                      AI WhatsApp Agent
                    </Link>{" "}
                    is appropriate for customer-facing Q&amp;A, support, FAQs, knowledge-based conversations, and lead qualification. It grounds customer responses directly in your business documents, FAQs, and web pages.
                  </p>
                </div>

                <div className="bg-white p-6 sm:p-7 rounded-2xl border border-slate-200 h-full shadow-2xs">
                  <h2 className="text-xl font-bold text-slate-950 tracking-tight mb-3">
                    When Should You Use an MCP AI Agent?
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    An MCP AI Agent is appropriate when an AI workflow needs to interact with connected external tools, APIs, databases, or business systems. It allows the agent to execute real-time queries and trigger supported backend actions on behalf of the user.
                  </p>
                </div>
              </div>

              {/* RAG vs MCP Architecture Clarification */}
              <div className="bg-emerald-50/60 border border-emerald-200/80 rounded-2xl p-6 sm:p-8">
                <h3 className="text-lg font-bold text-emerald-950 tracking-tight mb-2">
                  How RAG and MCP Work Together
                </h3>
                <p className="text-sm text-emerald-900/90 leading-relaxed">
                  RAG retrieves relevant information from a connected knowledge source to help generate an answer. MCP provides a standardized way for an AI system to interact with connected tools and services.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ ACCORDION */}
        <section className="py-20 bg-slate-50 border-t border-slate-200">
          <div className="max-w-3xl mx-auto px-4 sm:px-6">
            <div className="text-center mb-14">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 bg-emerald-100/80 px-3.5 py-1.5 rounded-full mb-3 inline-block">
                FAQ
              </span>
              <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                Model Context Protocol Questions
              </h2>
            </div>

            <div className="space-y-4">
              {faqs.map((faq, i) => {
                const isOpen = activeFaq === i;
                return (
                  <div
                    key={i}
                    className="border border-slate-200 rounded-xl overflow-hidden transition-all bg-white"
                  >
                    <button
                      onClick={() => setActiveFaq(isOpen ? null : i)}
                      className="w-full flex items-center justify-between p-5 text-left font-bold text-slate-900 hover:text-emerald-600 cursor-pointer"
                    >
                      <span className="text-sm sm:text-base">{faq.q}</span>
                      {isOpen ? <ChevronUp className="w-5 h-5 text-emerald-600 shrink-0" /> : <ChevronDown className="w-5 h-5 text-slate-400 shrink-0" />}
                    </button>
                    {isOpen && (
                      <div className="p-5 pt-0 text-slate-600 text-sm leading-relaxed border-t border-slate-100 bg-slate-50/50">
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* BOTTOM CTA */}
        <section className="py-16 bg-gradient-to-br from-[#061e16] via-slate-900 to-[#041710] text-white">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center">
            <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight mb-5">
              Build Autonomous MCP AI Agents on WhatsApp
            </h2>
            <p className="text-slate-300 text-base sm:text-lg max-w-2xl mx-auto mb-8">
              Connect your tools, databases, and APIs in minutes with enterprise-grade security.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button
                onClick={() => router.push(ROUTES.SignUp)}
                className="w-full sm:w-auto bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-8 py-6 rounded-xl shadow-xl shadow-emerald-500/20 text-base"
              >
                Get Started with MCP Agents
              </Button>
              <Button
                variant="unstyled"
                onClick={() => router.push("/#pricing")}
                className="w-full sm:w-auto inline-flex items-center justify-center border border-white/20 hover:border-white/40 bg-white/5 hover:bg-white/10 text-white font-bold px-8 py-4 rounded-xl text-base transition-all"
              >
                View Plans
              </Button>
            </div>
          </div>
        </section>
      </div>
    </ProductLayout>
  );
}
