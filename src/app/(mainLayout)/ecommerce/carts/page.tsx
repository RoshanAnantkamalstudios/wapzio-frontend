import CartsPage from "@/src/components/ecommerce/CartsPage";

export const metadata = {
  title: "Abandoned Carts",
  description: "Every cart left behind on your store, and what Wapzio did about it.",
};

const EcommerceCartsRoute = () => {
  return (
    <div className="p-4 pt-0! sm:p-8 bg-(--page-body-bg) dark:bg-(--dark-body)">
      <CartsPage />
    </div>
  );
};

export default EcommerceCartsRoute;
