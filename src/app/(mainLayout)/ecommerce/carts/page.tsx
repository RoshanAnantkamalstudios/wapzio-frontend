import EcommercePlaceholder from "@/src/components/ecommerce/EcommercePlaceholder";

export const metadata = {
  title: "Abandoned Carts",
  description: "Every cart left behind on your store, and what Wapzio did about it.",
};

const EcommerceCartsRoute = () => {
  return (
    <div className="p-4 pt-0! sm:p-8 bg-(--page-body-bg) dark:bg-(--dark-body)">
      <EcommercePlaceholder
        title="Abandoned Carts"
        description="Every cart left behind on your store, and what Wapzio did about it."
        phase="Phase 2"
        bullets={[
          "Live list of abandoned carts with customer, items, value, store and age.",
          "Carts captured without a phone number are still listed, so you can see what your checkout is losing.",
          "Open a cart to see its line items, its checkout link, the messages sent and the raw payload your store posted.",
          "A cart flips to Recovered on its own when the matching order arrives.",
        ]}
      />
    </div>
  );
};

export default EcommerceCartsRoute;
