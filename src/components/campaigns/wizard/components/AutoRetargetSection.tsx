"use client";

import { CONTACT_SYSTEM_FIELDS } from "@/src/data/campaign";
import { Input } from "@/src/elements/ui/input";
import { Label } from "@/src/elements/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/src/elements/ui/select";
import { Switch } from "@/src/elements/ui/switch";
import { useGetCustomFieldsQuery } from "@/src/redux/api/customFieldApi";
import {
  useGetTemplateQuery,
  useGetTemplatesQuery,
} from "@/src/redux/api/templateApi";
import {
  CampaignFormValues,
  CustomField,
  RetargetCondition,
  RetargetRule,
  Template,
} from "@/src/types/components";
import { getTemplateVariables } from "@/src/utils/template";
import { FormikProps } from "formik";
import { AlertTriangle, Repeat2 } from "lucide-react";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { RETARGET_FAILED_MIN_DELAY_HOURS } from "../utils/validation";
import { VariableRow } from "../VariableMappingComponents";

interface AutoRetargetSectionProps {
  formik: FormikProps<CampaignFormValues>;
}

type MappingOption = { label: string; value: string };

const CONDITIONS: {
  value: RetargetCondition;
  labelKey: string;
  descKey: string;
  defaultDelay: number;
}[] = [
  {
    value: "sent_not_delivered",
    labelKey: "campaign_retarget_condition_sent_not_delivered",
    descKey: "campaign_retarget_condition_sent_not_delivered_desc",
    defaultDelay: 12,
  },
  {
    value: "delivered_not_read",
    labelKey: "campaign_retarget_condition_delivered_not_read",
    descKey: "campaign_retarget_condition_delivered_not_read_desc",
    defaultDelay: 24,
  },
  {
    value: "read_no_reply",
    labelKey: "campaign_retarget_condition_read_no_reply",
    descKey: "campaign_retarget_condition_read_no_reply_desc",
    defaultDelay: 48,
  },
  {
    value: "failed_soft",
    labelKey: "campaign_retarget_condition_failed_soft",
    descKey: "campaign_retarget_condition_failed_soft_desc",
    defaultDelay: RETARGET_FAILED_MIN_DELAY_HOURS,
  },
];

/**
 * Follow-ups are sent by a background job, so nothing that needs an upload or
 * a per-send choice (media header, location, carousel) can be used here.
 */
const isSupportedFollowUpTemplate = (tpl: Template) => {
  const headerFormat = (tpl.header?.format || "").toLowerCase();
  if (["media", "image", "video", "document", "location", "product"].includes(headerFormat)) {
    return false;
  }
  const type = (tpl.template_type || "").toLowerCase();
  return !type.startsWith("carousel");
};

const RetargetRuleCard = ({
  condition,
  labelKey,
  descKey,
  defaultDelay,
  rule,
  templates,
  mappingOptions,
  onToggle,
  onPatch,
}: {
  condition: RetargetCondition;
  labelKey: string;
  descKey: string;
  defaultDelay: number;
  rule?: RetargetRule;
  templates: Template[];
  mappingOptions: MappingOption[];
  onToggle: (condition: RetargetCondition, defaultDelay: number, on: boolean) => void;
  onPatch: (condition: RetargetCondition, patch: Partial<RetargetRule>) => void;
}) => {
  const { t } = useTranslation();
  const isOn = !!rule;
  const minDelay = condition === "failed_soft" ? RETARGET_FAILED_MIN_DELAY_HOURS : 1;

  const { data: templateResult } = useGetTemplateQuery(rule?.template_id || "", {
    skip: !rule?.template_id,
  });

  const followUpTemplate = templateResult?.data;
  const variables = useMemo(
    () => getTemplateVariables(followUpTemplate),
    [followUpTemplate],
  );

  const handleMappingChange = (key: string, value: string) =>
    onPatch(condition, {
      variables_mapping: { ...(rule?.variables_mapping || {}), [key]: value },
    });

  return (
    <div
      className={`rounded-lg border p-4 transition-colors ${
        isOn
          ? "border-[var(--primary-opacity-30)] bg-white dark:bg-(--card-color)"
          : "border-slate-200 dark:border-(--card-border-color)"
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="font-bold text-sm text-slate-800 dark:text-slate-200">
            {t(labelKey)}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-1">
            {t(descKey)}
          </p>
        </div>
        <Switch
          checked={isOn}
          onCheckedChange={(checked) => onToggle(condition, defaultDelay, checked)}
        />
      </div>

      {isOn && rule && (
        <div className="space-y-4 mt-4 pt-4 border-t border-slate-100 dark:border-(--card-border-color) animate-in fade-in slide-in-from-top-1 duration-200">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-xs font-medium">
                {t("campaign_retarget_wait_hours")}
              </Label>
              <Input
                type="number"
                min={minDelay}
                max={720}
                value={rule.delay_hours}
                onChange={(e) =>
                  onPatch(condition, { delay_hours: Number(e.target.value) })
                }
                className="h-11 font-bold text-sm border-[var(--primary-opacity-30)] bg-white dark:bg-(--page-body-bg)"
              />
              {minDelay > 1 && (
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                  {t("campaign_retarget_failed_min_wait", { hours: minDelay })}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label className="text-xs font-medium">
                {t("campaign_retarget_follow_up_template")}
              </Label>
              <Select
                value={rule.template_id || ""}
                onValueChange={(val) =>
                  onPatch(condition, { template_id: val, variables_mapping: {} })
                }
              >
                <SelectTrigger className="h-11 py-5 font-semibold text-sm border-[var(--primary-opacity-30)] bg-white dark:bg-(--page-body-bg)">
                  <SelectValue
                    placeholder={t("campaign_retarget_select_template")}
                  />
                </SelectTrigger>
                <SelectContent className="dark:bg-(--page-body-bg)">
                  {templates.map((tpl: Template) => (
                    <SelectItem key={tpl._id} value={tpl._id}>
                      {tpl.template_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {variables.length > 0 && (
            <div className="space-y-3">
              <p className="text-xs font-bold text-slate-400">
                {t("campaign_retarget_variables_title")}
              </p>
              {variables.map((v: string) => (
                <VariableRow
                  key={v}
                  varKey={v}
                  example=""
                  value={rule.variables_mapping?.[v] || ""}
                  onChange={(val) => handleMappingChange(v, val)}
                  mappingOptions={mappingOptions}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export const AutoRetargetSection = ({ formik }: AutoRetargetSectionProps) => {
  const { t } = useTranslation();
  const rules = formik.values.retarget_rules || [];
  const isWhatsApp = (formik.values.platform || "whatsapp") === "whatsapp";

  const { data: templatesResult } = useGetTemplatesQuery(
    { waba_id: formik.values.waba_id, platform: "whatsapp" },
    { skip: !isWhatsApp || !formik.values.waba_id },
  );
  const { data: customFieldsResult } = useGetCustomFieldsQuery({});

  const followUpTemplates = useMemo(
    () =>
      (templatesResult?.data || []).filter(
        (tpl: Template) =>
          tpl.status === "approved" && isSupportedFollowUpTemplate(tpl),
      ),
    [templatesResult],
  );

  const mappingOptions: MappingOption[] = useMemo(() => {
    const customFields: CustomField[] = customFieldsResult?.data?.fields || [];
    return [
      ...CONTACT_SYSTEM_FIELDS,
      ...customFields.map((f: CustomField) => ({
        label: `CF: ${f.label}`,
        value: `cf_${f.name}`,
      })),
    ];
  }, [customFieldsResult]);

  if (!isWhatsApp) return null;

  const setRules = (next: RetargetRule[]) =>
    formik.setFieldValue("retarget_rules", next);

  const toggleCondition = (
    condition: RetargetCondition,
    defaultDelay: number,
    enabled: boolean,
  ) => {
    if (enabled) {
      setRules([
        ...rules,
        {
          condition,
          delay_hours: defaultDelay,
          template_id: "",
          variables_mapping: {},
          is_enabled: true,
        },
      ]);
    } else {
      setRules(rules.filter((r) => r.condition !== condition));
    }
  };

  const patchRule = (
    condition: RetargetCondition,
    patch: Partial<RetargetRule>,
  ) =>
    setRules(
      rules.map((r) => (r.condition === condition ? { ...r, ...patch } : r)),
    );

  return (
    <div className="p-4 sm:p-6 rounded-lg border border-slate-200 dark:border-(--card-border-color) bg-slate-50/50 dark:bg-(--page-body-bg) space-y-6">
      <div className="flex items-start gap-2">
        <Repeat2 size={18} className="text-primary mt-0.5 shrink-0" />
        <div>
          <h4 className="font-bold text-md text-primary">
            {t("campaign_retarget_title")}
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-1">
            {t("campaign_retarget_desc")}
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {CONDITIONS.map((condition) => (
          <RetargetRuleCard
            key={condition.value}
            condition={condition.value}
            labelKey={condition.labelKey}
            descKey={condition.descKey}
            defaultDelay={condition.defaultDelay}
            rule={rules.find((r) => r.condition === condition.value)}
            templates={followUpTemplates}
            mappingOptions={mappingOptions}
            onToggle={toggleCondition}
            onPatch={patchRule}
          />
        ))}
      </div>

      {rules.length > 0 && (
        <div className="flex items-start gap-3 rounded-lg border border-amber-500/30 bg-amber-500/5 p-4">
          <AlertTriangle size={16} className="text-amber-500 mt-0.5 shrink-0" />
          <p className="text-xs text-slate-600 dark:text-slate-300 font-medium leading-relaxed">
            {t("campaign_retarget_cost_warning")}
          </p>
        </div>
      )}
    </div>
  );
};

export default AutoRetargetSection;
