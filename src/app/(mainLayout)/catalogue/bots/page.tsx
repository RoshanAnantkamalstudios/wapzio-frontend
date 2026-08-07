"use client";

import KeywordActionPage from "@/src/components/keyword-action/KeywordActionPage";
import { ROUTES } from "@/src/constants";
import { useTranslation } from "react-i18next";

// Catalogue bots are ordinary keyword bots whose reply is the storefront, so
// this is the shared bot engine filtered to reply_type=catalog rather than a
// second, parallel bot system.
export default function Page() {
  const { t } = useTranslation();

  return (
    <KeywordActionPage
      replyTypeFilter="catalog"
      title={t("catalogue_bots_title", "Catalogue Bots")}
      description={t(
        "catalogue_bots_desc",
        "Keywords that answer with your WhatsApp catalogue. A customer types the word, WhatsApp opens the storefront.",
      )}
      addLabel={t("add_catalogue_bot", "Add Catalogue Bot")}
      addHref={`${ROUTES.KeywordActionCreate}?reply_type=catalog`}
      emptyMessage={t(
        "no_catalogue_bots_empty",
        "No catalogue bots yet. Create one so a keyword like \"catalogue\" opens your storefront in WhatsApp.",
      )}
    />
  );
}
