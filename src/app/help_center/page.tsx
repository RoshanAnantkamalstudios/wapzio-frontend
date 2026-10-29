"use client";

import ProductLayout from "@/src/components/product/ProductLayout";
import HelpCenterHome from "@/src/components/help_center/HelpCenterHome";

export default function HelpCenterPage() {
  return (
    <>
      <ProductLayout>
      <HelpCenterHome />
    </ProductLayout>
      {/* growthos-related */}
      <nav aria-label="Related pages">
        <h2>{"Related pages"}</h2>
        <ul>
          <li><a href="/about">{"About Wapzio"}</a></li>
          <li><a href="/product/ai_support_agent">{"Let AI resolve your customer support chats 24/7"}</a></li>
          <li><a href="/services">{"WhatsApp CRM & Automation Development Services"}</a></li>
        </ul>
      </nav>
      {/* /growthos-related */}
    </>
  );
}
