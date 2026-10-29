"use client";

import ProductLayout from "@/src/components/product/ProductLayout";
import ChatbotPreview from "@/src/components/widgets/ChatbotPreview";
import WidgetInfoBox from "@/src/components/widgets/WidgetInfoBox";
import { DEFAULTS } from "@/src/components/widgets/constants";
import PublicWidgetWizardForm from "@/src/components/tools/public-widget/PublicWidgetWizardForm";
import CommonHeader from "@/src/shared/CommonHeader";
import { WidgetData } from "@/src/types/widget";
import { useCallback, useState } from "react";

const WhatsAppButtonPage = () => {
  const [widgetData, setWidgetData] = useState<Partial<WidgetData>>(DEFAULTS);
  const [bodyBgImagePreview, setBodyBgImagePreview] = useState<string | null>(null);

  const handleChange = useCallback((field: keyof WidgetData, value: unknown) => {
    setWidgetData((prev) => ({ ...prev, [field]: value }));
  }, []);

  return (
    <>
      <ProductLayout>
      <div className="sm:p-8 p-4 space-y-6 max-w-6xl mx-auto">
        {/* This read "Chatbot Widget Configuration" — a dashboard panel heading on
            a public tool page. CommonHeader renders `title` as the h1, so that
            phrase was simultaneously the h1, the <title>, the meta description and
            the og:title, and nobody searches it. The URL, the sitemap and every
            internal link call this a WhatsApp Button, and so does the page's own
            body copy below (WidgetInfoBox); only the heading disagreed. Keep this
            wording and the sibling layout's metadata in step. */}
        <CommonHeader
          title="Free WhatsApp Button Generator"
          description="Build a WhatsApp chat button for your website and copy the embed code — free, no signup required"
        />

        <div className="flex flex-col xl:flex-row gap-6">
          <div className="flex-1 min-w-0">
            <PublicWidgetWizardForm
              data={widgetData}
              onChange={handleChange}
              // eslint-disable-next-line @typescript-eslint/no-unused-vars
              onBodyBgImageChange={(url, _file) => setBodyBgImagePreview(url)}
            />
          </div>

          <div className="w-full xl:w-85 xl:flex-none">
            <div className="hidden xl:flex xl:flex-col xl:items-center xl:sticky xl:top-24 justify-end">
              <ChatbotPreview data={widgetData} bodyBgImagePreview={bodyBgImagePreview} />
            </div>
          </div>
        </div>

        <WidgetInfoBox />
      </div>
    </ProductLayout>
      {/* growthos-related */}
      <nav aria-label="Related pages">
        <h2>{"Related pages"}</h2>
        <ul>
          <li><a href="/free-tools/whatsapp-link-generator">{"Free WhatsApp Link Generator"}</a></li>
          <li><a href="/free-tools/whatsapp-pricing-calculator">{"FREE WhatsApp Business Pricing Calculator"}</a></li>
          <li><a href="/services">{"WhatsApp CRM & Automation Development Services"}</a></li>
        </ul>
      </nav>
      {/* /growthos-related */}
    </>
  );
};

export default WhatsAppButtonPage;
