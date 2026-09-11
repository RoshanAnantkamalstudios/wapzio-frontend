import EcommercePlaceholder from "@/src/components/ecommerce/EcommercePlaceholder";

export const metadata = {
  title: "Cart Recovery Flows",
  description: "Decide what WhatsApp sends after a cart is abandoned, and when.",
};

const EcommerceRecoveryRoute = () => {
  return (
    <div className="p-4 pt-0! sm:p-8 bg-(--page-body-bg) dark:bg-(--dark-body)">
      <EcommercePlaceholder
        title="Recovery Flows"
        description="Decide what WhatsApp sends after a cart is abandoned, and when."
        phase="Phase 3"
        bullets={[
          "Up to five reminders per store, starting at 20 minutes, 3 hours and 24 hours.",
          "Pick an approved template per step, map its variables, and attach a discount code.",
          "Quiet hours, a daily cap per contact and a minimum cart value.",
          "Remaining reminders are cancelled the moment the customer orders.",
          "Send a test to your own number before you turn it on.",
        ]}
      />
    </div>
  );
};

export default EcommerceRecoveryRoute;
