import FormLeads from "@/src/components/facebook-leads/FormLeads";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Form Leads",
  description: "Every lead submitted through this Facebook lead form.",
};

const Page = () => {
  return <FormLeads />;
};

export default Page;
