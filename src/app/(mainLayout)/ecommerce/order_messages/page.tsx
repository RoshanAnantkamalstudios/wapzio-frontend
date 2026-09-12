import OrderMessagesPage from "@/src/components/ecommerce/OrderMessagesPage";

export const metadata = {
  title: "Order Messages",
  description: "WhatsApp updates at each step of a store order, and Cash on Delivery confirmation.",
};

const EcommerceOrderMessagesRoute = () => {
  return (
    <div className="p-4 pt-0! sm:p-8 bg-(--page-body-bg) dark:bg-(--dark-body)">
      <OrderMessagesPage />
    </div>
  );
};

export default EcommerceOrderMessagesRoute;
