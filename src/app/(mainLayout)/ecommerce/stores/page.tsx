import EcommercePlaceholder from "@/src/components/ecommerce/EcommercePlaceholder";

export const metadata = {
  title: "Ecommerce Stores",
  description: "Connect your Shopify, WooCommerce or custom store to Wapzio.",
};

const EcommerceStoresRoute = () => {
  return (
    <div className="p-4 pt-0! sm:p-8 bg-(--page-body-bg) dark:bg-(--dark-body)">
      <EcommercePlaceholder
        title="Stores"
        description="Connect the online stores whose carts and orders should reach WhatsApp."
        phase="Phase 1"
        bullets={[
          "Connect Shopify with an Admin API token, and register the cart and order webhooks automatically.",
          "Connect WooCommerce with a consumer key and secret.",
          "Connect a custom store: Wapzio issues an ingest URL and token, with a ready-to-paste request sample.",
          "Test a connection, re-sync webhooks, rotate the ingest token, or disconnect.",
          "Run several stores under one account, each sending from its own WhatsApp number.",
        ]}
      />
    </div>
  );
};

export default EcommerceStoresRoute;
