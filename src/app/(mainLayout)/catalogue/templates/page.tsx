"use client";

import MessageTemplates from "@/src/components/templates/MessageTemplates";
import { ROUTES } from "@/src/constants";
import { useAppSelector } from "@/src/redux/hooks";
import WabaRequired from "@/src/shared/WabaRequired";
import { useTranslation } from "react-i18next";

// The catalogue view of the template library: only templates whose button
// component carries a catalogue CTA, which are the ones that can open the
// storefront from a broadcast.
const CATALOGUE_TEMPLATE_TYPES = "catalog,carousel_product";

export default function Page() {
  const { t } = useTranslation();
  const { selectedWorkspace } = useAppSelector((state) => state.workspace);
  const wabaId = selectedWorkspace?.waba_id;

  if (!wabaId) {
    return <WabaRequired title={t("waba_required_title")} description={t("waba_required_desc")} />;
  }

  return (
    <MessageTemplates
      wabaId={wabaId}
      templateType={CATALOGUE_TEMPLATE_TYPES}
      title={t("catalogue_templates_title", "Catalogue Templates")}
      description={t(
        "catalogue_templates_desc",
        "Approved templates that open your WhatsApp catalogue — a catalogue CTA button or a product carousel.",
      )}
      backHref={ROUTES.Catalogues}
    />
  );
}
