/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import ApiKeyConfig from "@/src/components/feature/setup/ApiKeyConfig";
import ConfigurationSummary from "@/src/components/feature/setup/ConfigurationSummary";
import ModelSelection from "@/src/components/feature/setup/ModelSelection";
import { Button } from "@/src/elements/ui/button";
import { Skeleton } from "@/src/elements/ui/skeleton";
import { useGetAllModelsQuery, useUpdateUserSettingsMutation, useVerifyAiKeyMutation } from "@/src/redux/api/settingsApi";
import { useAppSelector } from "@/src/redux/hooks";
import { Form, Formik } from "formik";
import { Loader2, Save } from "lucide-react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

const SetupManager = () => {
  const { t } = useTranslation();
  const { data: modelsData, isLoading: isLoadingModels } = useGetAllModelsQuery();
  const [updateSettings, { isLoading: isUpdating }] = useUpdateUserSettingsMutation();
  const [verifyKey, { isLoading: isTesting }] = useVerifyAiKeyMutation();
  const { userSetting } = useAppSelector((state) => state.setting);

  const handleSave = async (values: { ai_model: string; api_key: string }) => {
    try {
      const result: any = await updateSettings(values).unwrap();

      /*
       * The save succeeded, which is not the same as the key working.
       *
       * The server stores a key whose shape is right but which the provider
       * refused or could not be reached about, and reports the verdict here.
       * Saying only "settings updated" is how this screen came to claim a
       * phone number was a live credential.
       */
      const verdict = result?.ai_key;
      if (verdict?.status === "invalid") {
        toast.error(verdict.message || t("ai_key_rejected", { defaultValue: "Rejected by provider" }));
      } else if (verdict?.status === "unverified") {
        toast.warning(verdict.message || t("ai_key_unverified", { defaultValue: "Not verified" }));
      } else {
        toast.success(t("setup_update_success"));
      }
    } catch (error: any) {
      toast.error(error?.data?.message || t("setup_update_failed"));
    }
  };

  // Tests whatever is in the box, saved or not, so a key can be checked
  // before it is committed.
  const handleTest = async (values: { ai_model: string; api_key: string }) => {
    try {
      const result = await verifyKey({ api_key: values.api_key, ai_model: values.ai_model }).unwrap();
      const { status, message } = result.data;
      if (status === "valid") toast.success(message || t("connected"));
      else if (status === "invalid") toast.error(message);
      // 'unknown' is neither: the provider told us nothing, and reporting it
      // as a bad key would send them off to mint a replacement for nothing.
      else toast.warning(message);
    } catch (error: any) {
      toast.error(error?.data?.message || t("setup_update_failed"));
    }
  };

  if (isLoadingModels || !userSetting) {
    return (
      <div className="space-y-8 animate-pulse max-w-4xl">
        <div className="flex justify-between items-center">
          <div className="space-y-2">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-64" />
          </div>
          <Skeleton className="h-12 w-32 rounded-lg" />
        </div>
        <div className="space-y-6">
          <div className="p-6 bg-white dark:bg-(--card-color) rounded-xl border border-slate-200/60 dark:border-(--card-border-color) space-y-4">
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-12 w-full rounded-lg" />
          </div>
          <div className="p-6 bg-white dark:bg-(--card-color) rounded-xl border border-slate-200/60 dark:border-(--card-border-color) space-y-4">
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-12 w-full rounded-lg" />
          </div>
          <div className="flex items-center justify-between p-6 bg-white dark:bg-(--card-color) rounded-xl border border-slate-200/60 dark:border-(--card-border-color)">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-6 w-12 rounded-full" />
          </div>
        </div>
      </div>
    );
  }

  const initialValues = {
    ai_model: userSetting?.data?.ai_model || "",
    api_key: userSetting?.data?.api_key || "",
  };

  return (
    <Formik initialValues={initialValues} onSubmit={handleSave} enableReinitialize>
      {({ values, setFieldValue, handleSubmit }) => {
        const currentModel = modelsData?.data?.models.find((m) => m._id === values.ai_model);
        /*
         * The stored verdict describes the stored key and the model it was
         * checked against. Change either in the form and it no longer
         * describes what is on screen, so the card stops quoting it.
         */
        const isDirty =
          values.api_key !== (userSetting?.data?.api_key || "") ||
          values.ai_model !== (userSetting?.data?.ai_model || "");

        return (
          <Form className="space-y-6 sm:space-y-8 px-4 [@media(max-width:600px)]:px-0 sm:px-6 lg:px-0" onSubmit={handleSubmit}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
              <div className="space-y-1">
                <h1 className="text-2xl font-bold tracking-tight text-primary">{t("ai_config_page_title")}</h1>
                <p className="text-slate-500 text-sm dark:text-gray-500">{t("ai_config_page_description")}</p>
              </div>
              <Button type="submit" disabled={isUpdating} className="h-11 px-8 rounded-lg bg-primary text-white font-bold shadow-lg shadow-primary/20 text-sm sm:text-base transition-all hover:scale-[1.02] active:scale-[0.98]">
                {isUpdating ? (
                  <>
                    <Loader2 size={18} className="mr-2 animate-spin" /> {t("updating")}
                  </>
                ) : (
                  <>
                    <Save size={18} className="mr-2" /> {t("save_changes")}
                  </>
                )}
              </Button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
              <div className="lg:col-span-2 space-y-4 sm:space-y-6">
                <ModelSelection models={modelsData?.data?.models || []} selectedModel={values.ai_model} onSelect={(id) => setFieldValue("ai_model", id)} />

              </div>

              <div className="space-y-6 sm:space-y-8">
                <ApiKeyConfig
                  value={values.api_key}
                  onChange={(val) => setFieldValue("api_key", val)}
                  onTest={() => handleTest(values)}
                  isTesting={isTesting}
                  canTest={!!values.ai_model}
                  isDirty={isDirty}
                />
                <ConfigurationSummary
                  currentModel={currentModel}
                  hasApiKey={!!values.api_key}
                  keyStatus={userSetting?.data?.ai_key_status || "unverified"}
                  keyError={userSetting?.data?.ai_key_error}
                  verifiedAt={userSetting?.data?.ai_key_verified_at}
                  isDirty={isDirty}
                />
              </div>
            </div>
          </Form>
        );
      }}
    </Formik>
  );
};

export default SetupManager;
