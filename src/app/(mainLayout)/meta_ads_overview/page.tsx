import MetaAdsOverview from "@/src/components/facebook/overview/MetaAdsOverview";
import ChannelRestriction from "@/src/shared/ChannelRestriction";

const MetaAdsOverviewPage = () => {
  return (
    <div className="p-4 sm:p-8 sm:pt-6">
      <ChannelRestriction platform="facebook">
        <MetaAdsOverview />
      </ChannelRestriction>
    </div>
  );
};

export default MetaAdsOverviewPage;
