// Telegram is hidden from the client UI — constants/featureFlags.ts. The route
// file stays in place so flipping TELEGRAM_UI_ENABLED back to true restores the
// page; until then a direct URL hit renders the 404 page.
import { notFound } from "next/navigation";
import TelegramConnect from "@/src/components/connect-channel/TelegramConnect";
import { TELEGRAM_UI_ENABLED } from "@/src/constants";

const Page = () => {
  if (!TELEGRAM_UI_ENABLED) notFound();

  return (
    <div className="p-4 pt-0! sm:p-8">
      <TelegramConnect />
    </div>
  );
};

export default Page;
