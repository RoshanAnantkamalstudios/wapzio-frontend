// Telegram is hidden from the client UI — constants/featureFlags.ts. The route
// file stays in place so flipping TELEGRAM_UI_ENABLED back to true restores the
// page; until then a direct URL hit renders the 404 page.
import { notFound } from "next/navigation";
import Campaigns from "@/src/components/campaigns";
import ChannelRestriction from "@/src/shared/ChannelRestriction";
import { TELEGRAM_UI_ENABLED } from "@/src/constants";

const page = () => {
  if (!TELEGRAM_UI_ENABLED) notFound();

  return (
    <ChannelRestriction platform="telegram">
      <Campaigns platform="telegram" />
    </ChannelRestriction>
  );
};

export default page;
