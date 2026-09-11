import RecoveryFlowPage from "@/src/components/ecommerce/RecoveryFlowPage";

export const metadata = {
  title: "Cart Recovery Flows",
  description: "Decide what WhatsApp sends after a cart is abandoned, and when.",
};

const EcommerceRecoveryRoute = () => {
  return (
    <div className="p-4 pt-0! sm:p-8 bg-(--page-body-bg) dark:bg-(--dark-body)">
      <RecoveryFlowPage />
    </div>
  );
};

export default EcommerceRecoveryRoute;
