import CreativeLibrary from "@/src/components/facebook/creatives/CreativeLibrary";
import ChannelRestriction from "@/src/shared/ChannelRestriction";

const MetaAdsCreativesPage = () => {
  return (
    <div className="p-4 sm:p-8 sm:pt-6">
      <ChannelRestriction platform="facebook">
        <CreativeLibrary />
      </ChannelRestriction>
    </div>
  );
};

export default MetaAdsCreativesPage;
