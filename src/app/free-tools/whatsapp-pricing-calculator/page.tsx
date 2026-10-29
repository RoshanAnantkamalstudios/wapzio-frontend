"use client";

import ProductLayout from "@/src/components/product/ProductLayout";
import WhatsAppPricingCalculator from "@/src/components/tools/pricing-calculator/WhatsAppPricingCalculator";

const WhatsAppPricingCalculatorPage = () => {
  return (
    <>
      <ProductLayout>
      <div className="bg-slate-50 min-h-screen py-12">
        <WhatsAppPricingCalculator />
      </div>
    </ProductLayout>
      {/* growthos-related */}
      <nav aria-label="Related pages">
        <h2>{"Related pages"}</h2>
        <ul>
          <li><a href="/pricing">{"Simple and transparent pricing."}</a></li>
          <li><a href="/bakers-cake-shops">{"Automate Bakers & Cake Shops 10x Faster on WhatsApp."}</a></li>
          <li><a href="/car-garages-mechanics">{"Automate Car Garages & Mechanics 10x Faster on WhatsApp."}</a></li>
        </ul>
      </nav>
      {/* /growthos-related */}
    </>
  );
};

export default WhatsAppPricingCalculatorPage;
