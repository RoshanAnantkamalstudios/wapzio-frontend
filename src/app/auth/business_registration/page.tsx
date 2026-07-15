"use client";
import { BusinessRegistrationPage } from "@/src/components/auth/BusinessRegistrationForm";
import { Suspense } from "react";

const Page = () => {
  return (
    <Suspense fallback={null}>
      <BusinessRegistrationPage />
    </Suspense>
  );
};

export default Page;
