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
    </>
  );
};

export default WhatsAppPricingCalculatorPage;
