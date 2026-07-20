"use client";

import ProductLayout from "@/src/components/product/ProductLayout";
import HelpCategoryPage from "@/src/components/help_center/HelpCategoryPage";
import { getHelpCategoryBySlug } from "@/src/data/HelpCenterData";
import { useParams } from "next/navigation";
import { notFound } from "next/navigation";

export default function HelpCenterCategoryRoute() {
  const params = useParams<{ category: string }>();
  const category = getHelpCategoryBySlug(params.category);

  if (!category) {
    notFound();
  }

  return (
    <ProductLayout>
      <HelpCategoryPage category={category} />
    </ProductLayout>
  );
}
