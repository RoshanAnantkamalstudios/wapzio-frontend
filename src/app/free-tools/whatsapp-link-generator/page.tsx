"use client";

import ProductLayout from "@/src/components/product/ProductLayout";
import PublicShortLinkForm from "@/src/components/tools/short-links/PublicShortLinkForm";
import ShortLinkSuccess from "@/src/components/tools/short-links/ShortLinkSuccess";
import { ShortLinkData } from "@/src/types/shortLink";
import { useState } from "react";

const WhatsAppLinkGeneratorPage = () => {
  const [result, setResult] = useState<ShortLinkData | null>(null);

  return (
    <>
      <ProductLayout>
      <div className="max-w-5xl mx-auto sm:px-6 px-4 py-12">
        <div className="text-center space-y-3 mb-10">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900">Free WhatsApp Link Generator</h1>
          <p className="text-slate-500 max-w-xl mx-auto">Create a click-to-chat WhatsApp link and QR code for your business number — free, no signup required.</p>
        </div>

        {result ? <ShortLinkSuccess data={result} onReset={() => setResult(null)} showViewAll={false} /> : <PublicShortLinkForm onSuccess={setResult} />}
      </div>
    </ProductLayout>
      {/* growthos-related */}
      <nav aria-label="Related pages">
        <h2>{"Related pages"}</h2>
        <ul>
          <li><a href="/free-tools/whatsapp-button">{"Free WhatsApp Button Generator"}</a></li>
          <li><a href="/free-tools/whatsapp-pricing-calculator">{"FREE WhatsApp Business Pricing Calculator"}</a></li>
          <li><a href="/services">{"WhatsApp CRM & Automation Development Services"}</a></li>
        </ul>
      </nav>
      {/* /growthos-related */}
    </>
  );
};

export default WhatsAppLinkGeneratorPage;
