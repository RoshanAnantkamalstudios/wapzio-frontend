import EcommercePlaceholder from "@/src/components/ecommerce/EcommercePlaceholder";

export const metadata = {
  title: "Ecommerce Reports",
  description: "What cart recovery captured, sent, recovered and cost.",
};

const EcommerceReportsRoute = () => {
  return (
    <div className="p-4 pt-0! sm:p-8 bg-(--page-body-bg) dark:bg-(--dark-body)">
      <EcommercePlaceholder
        title="Reports"
        description="What cart recovery captured, sent, recovered and cost."
        phase="Phase 4"
        bullets={[
          "Carts captured, messaged, clicked and recovered, with the recovery rate.",
          "Revenue recovered set against what the messages cost you.",
          "Per-step breakdown, so you can see which of the reminders actually converts.",
          "Filter by store and date range, and export to CSV.",
        ]}
      />
    </div>
  );
};

export default EcommerceReportsRoute;
