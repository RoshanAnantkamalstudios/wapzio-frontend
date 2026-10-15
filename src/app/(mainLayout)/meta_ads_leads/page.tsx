import { Suspense } from "react";
import MetaAdsLeads from "@/src/components/facebook/leads/MetaAdsLeads";
import ChannelRestriction from "@/src/shared/ChannelRestriction";

const MetaAdsLeadsPage = () => {
  return (
    <div className="p-4 sm:p-8 sm:pt-6">
      <ChannelRestriction platform="facebook">
        {/* The screen reads ?campaign_id= from the URL, which needs a boundary. */}
        <Suspense fallback={null}>
          <MetaAdsLeads />
        </Suspense>
      </ChannelRestriction>
    </div>
  );
};

export default MetaAdsLeadsPage;
