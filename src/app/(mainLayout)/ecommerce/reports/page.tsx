import ReportsPage from "@/src/components/ecommerce/ReportsPage";

export const metadata = {
  title: "Ecommerce Reports",
  description: "What cart recovery captured, sent, recovered and cost.",
};

const EcommerceReportsRoute = () => {
  return (
    <div className="p-4 pt-0! sm:p-8 bg-(--page-body-bg) dark:bg-(--dark-body)">
      <ReportsPage />
    </div>
  );
};

export default EcommerceReportsRoute;
