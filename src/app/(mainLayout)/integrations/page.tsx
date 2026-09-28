import Integrations from "@/src/components/integrations";
import { Suspense } from "react";

// Suspense because the page reads the ?integration=&status= the vendor
// callback sends it back with (useSearchParams).
const page = () => (
  <Suspense fallback={null}>
    <Integrations />
  </Suspense>
);

export default page;
