import InstagramPage from "@/src/components/channel/instagram/InstagramPage";
import ProductLayout from "@/src/components/product/ProductLayout";
import { getCmsPageBySlug } from "@/src/lib/cms.server";

// Server component: CMS content is fetched during render so the copy ships in the
// initial HTML. The presentational tree stays a client component — it still needs
// hooks for its CTA and animations — but receives the data as props instead of
// fetching it in the browser, which is what left crawlers looking at a spinner.
export default async function InstagramChannelPage() {
  const pageData = await getCmsPageBySlug("instagram");

  return (
    <ProductLayout>
      <InstagramPage pageData={pageData} />
    </ProductLayout>
  );
}
