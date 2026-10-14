import MetaAdsOverview from "@/src/components/facebook/overview/MetaAdsOverview";
import ChannelRestriction from "@/src/shared/ChannelRestriction";

const MetaAdsOverviewPage = () => {
  return (
    <div className="p-4 pt-0! sm:p-8">
      <ChannelRestriction platform="facebook">
        <MetaAdsOverview />
      </ChannelRestriction>
    </div>
  );
};

export default MetaAdsOverviewPage;
