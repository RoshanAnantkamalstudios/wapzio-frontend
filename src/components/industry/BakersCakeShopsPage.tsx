"use client";

import React from "react";
import { INDUSTRIES_DATA } from "@/src/data/industries";
import IndustryTemplatePage from "./IndustryTemplatePage";

export default function BakersCakeShopsPage() {
  const data = INDUSTRIES_DATA["bakers-cake-shops"];
  return <IndustryTemplatePage data={data} />;
}
