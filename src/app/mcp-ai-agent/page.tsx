import JsonLd from "@/src/components/seo/JsonLd";
import { breadcrumbSchema } from "@/src/lib/structured-data";
import type { Metadata } from "next";
import { buildMarketingMetadata } from "@/src/lib/seo";
import React from "react";
import McpAiAgentPage from "@/src/components/features/McpAiAgentPage";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return buildMarketingMetadata({
    path: "/mcp-ai-agent",
    slug: "mcp-ai-agent",
    fallbackTitle: "MCP AI Agent – Model Context Protocol Tools & Enterprise Integration",
    fallbackDescription: "Connect your WhatsApp AI agents to Model Context Protocol (MCP) servers, databases, and enterprise APIs for real-time tool calling and reasoning.",
  });
}

export default async function McpAiAgentContainer() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      {
        "@type": "Question",
        "name": "What is Model Context Protocol (MCP)?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Model Context Protocol (MCP) is the open industry standard introduced by Anthropic that allows AI applications to connect seamlessly to data sources, tools, and local/remote environments through standard interfaces."
        }
      },
      {
        "@type": "Question",
        "name": "How does Wapzio implement MCP on WhatsApp?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Wapzio embeds an MCP client into your WhatsApp AI bot runtime. Your bot can now discover tools from your configured MCP servers (e.g. Postgres, Google Drive, Shopify, Stripe, custom internal APIs) and call them to answer user requests directly in WhatsApp."
        }
      },
      {
        "@type": "Question",
        "name": "Can I connect my private internal company APIs via MCP?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes! You can host your own private MCP server behind your VPN or proxy and provide the endpoint URL and auth token to Wapzio. All traffic is encrypted in transit."
        }
      },
      {
        "@type": "Question",
        "name": "Is tool execution safe?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes. Wapzio allows you to set read-only tool permissions, enforce rate limits, and mandate human approval gates for critical state-changing actions."
        }
      },
      {
        "@type": "Question",
        "name": "Which LLMs can be used with Wapzio's MCP AI Agent?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Wapzio supports cutting-edge tool-calling models including Claude 3.5 Sonnet, GPT-4o, Gemini 1.5 Pro, and open-source fine-tuned models via vLLM/Ollama endpoints."
        }
      },
      {
        "@type": "Question",
        "name": "How do MCP Agents handle latency and long-running database queries?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Wapzio uses asynchronous streaming tool calls with instant in-chat progress updates (e.g. 'Querying inventory database...') so users always experience responsive interactions."
        }
      }
    ]
  };

  const softwareSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "name": "Wapzio MCP AI Agent Framework",
    "operatingSystem": "All",
    "applicationCategory": "DeveloperApplication",
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "USD"
    },
    "aggregateRating": {
      "@type": "AggregateRating",
      "ratingValue": "4.9",
      "reviewCount": "180"
    }
  };

  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "MCP AI Agent", path: "/mcp-ai-agent" },
        ])}
      />
      <JsonLd data={faqSchema} />
      <JsonLd data={softwareSchema} />
      <McpAiAgentPage />
    </>
  );
}
