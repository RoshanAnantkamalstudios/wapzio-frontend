import CreativeLibrary from "@/src/components/facebook/creatives/CreativeLibrary";
import ChannelRestriction from "@/src/shared/ChannelRestriction";

const MetaAdsCreativesPage = () => {
  return (
    <div className="p-4 pt-0! sm:p-8">
      <ChannelRestriction platform="facebook">
        <CreativeLibrary />
      </ChannelRestriction>
    </div>
  );
};

export default MetaAdsCreativesPage;
