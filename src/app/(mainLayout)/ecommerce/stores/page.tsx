import StoresPage from "@/src/components/ecommerce/StoresPage";

export const metadata = {
  title: "Ecommerce Stores",
  description: "Connect your Shopify, WooCommerce or custom store to Wapzio.",
};

const EcommerceStoresRoute = () => {
  return (
    <div className="p-4 pt-0! sm:p-8 bg-(--page-body-bg) dark:bg-(--dark-body)">
      <StoresPage />
    </div>
  );
};

export default EcommerceStoresRoute;
