/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { Button } from "@/src/elements/ui/button";
import { useDownloadPostmanCollectionMutation } from "@/src/redux/api/apiKeyApi";
import { CheckCircle2, Download, FolderOpen, Server, ShieldAlert } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import CodeBlock from "./CodeBlock";

// The base URL shown to integrators. NEXT_PUBLIC_API_BASE_URL is a relative "/api" in the
// browser build, so fall back to the production host rather than printing something a
// customer cannot paste into their own CRM.
const PUBLIC_API_BASE_URL = (() => {
  const configured = process.env.NEXT_PUBLIC_API_BASE_URL;
  if (configured && /^https?:\/\//i.test(configured)) return configured.replace(/\/+$/, "");
  return "https://api.wapzio.com";
})();

const SAMPLE_CURL = `curl -X POST ${PUBLIC_API_BASE_URL}/api/wapzio/sendtemplatemessage \\
  -H 'Content-Type: application/json' \\
  -d '{
    "token": "YOUR_API_KEY",
    "phone": "919876543210",
    "template_name": "hello_world",
    "template_language": "en_US",
    "components": []
  }'`;

const PostmanCollection = () => {
  const { t } = useTranslation();
  const [downloadPostman] = useDownloadPostmanCollectionMutation();
  const [busy, setBusy] = useState<string | null>(null);

  const handleDownload = async (type: "collection" | "environment") => {
    setBusy(type);
    try {
      const blob = await downloadPostman({ type }).unwrap();
      const filename =
        type === "environment"
          ? "Wapzio-CRM-API.postman_environment.json"
          : "Wapzio-CRM-Integration-API.postman_collection.json";

      const href = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = href;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(href);

      toast.success(`${filename} ${t("downloaded", "downloaded")}`);
    } catch (error: any) {
      toast.error(error?.data?.message || t("download_failed", "Download failed"));
    } finally {
      setBusy(null);
    }
  };

  const steps = [
    {
      title: t("postman_step_1_title", "Download both files"),
      body: t(
        "postman_step_1_body",
        "The collection holds every request. The environment holds your settings. Import both into Postman."
      ),
    },
    {
      title: t("postman_step_2_title", "Generate an API key"),
      body: t(
        "postman_step_2_body",
        "Open the API Credentials tab, click Generate API Key, and paste the key into the environment's api_key field."
      ),
    },
    {
      title: t("postman_step_3_title", "Set your test number"),
      body: t(
        "postman_step_3_body",
        "Put a WhatsApp number you can check into test_phone — digits only, with country code, no plus sign. Example: 919876543210."
      ),
    },
    {
      title: t("postman_step_4_title", "Send your first message"),
      body: t(
        "postman_step_4_body",
        "Run 00 · Start Here → Auth check, then 01 · Send Template Messages → Send Template — No Variables."
      ),
    },
  ];

  const folders = [
    { name: "00 · Start Here", desc: t("postman_folder_0", "Auth checks in all three token styles"), count: 3 },
    { name: "01 · Send Template Messages", desc: t("postman_folder_1", "Variables, media headers, buttons, OTP"), count: 8 },
    { name: "02 · Send Session Messages", desc: t("postman_folder_2", "Free text, media and reply buttons"), count: 4 },
    { name: "03 · Templates", desc: t("postman_folder_3", "List what you are allowed to send"), count: 3 },
    { name: "04 · Contacts", desc: t("postman_folder_4", "Read, create and update contacts"), count: 6 },
    { name: "05 · Error Handling", desc: t("postman_folder_5", "Every failure case, with assertions"), count: 10 },
    { name: "06 · Dashboard Endpoints", desc: t("postman_folder_6", "Campaigns, template creation, connections"), count: 10 },
  ];

  return (
    <div className="p-4 md:p-8 pb-20 overflow-y-auto h-full space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 custom-scrollbar">
      <div>
        <h1 className="text-2xl font-bold text-primary">{t("postman_title", "Postman Collection")}</h1>
        <p className="text-sm text-slate-500 dark:text-gray-400 mt-1">
          {t(
            "postman_subtitle",
            "A ready-to-run collection of every CRM API request. Hand it to your developer and they can send a WhatsApp message in minutes."
          )}
        </p>
      </div>

      {/* Base URL — the single most important thing a new integrator needs */}
      <div className="rounded-lg border border-emerald-100 dark:border-emerald-500/20 bg-emerald-50/60 dark:bg-emerald-500/10 p-5">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 shrink-0 rounded-lg bg-white dark:bg-emerald-500/20 text-primary flex items-center justify-center">
            <Server size={18} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-slate-900 dark:text-white">
              {t("postman_base_url_title", "Your API base URL")}
            </p>
            <p className="text-sm text-slate-600 dark:text-gray-400 mt-0.5">
              {t(
                "postman_base_url_desc",
                "Every request in the collection is already pointed here. Nothing to configure."
              )}
            </p>
            <code className="inline-block mt-3 text-sm font-mono bg-white dark:bg-(--dark-body) border border-emerald-100 dark:border-emerald-500/20 text-primary px-3 py-1.5 rounded-lg break-all">
              {PUBLIC_API_BASE_URL}
            </code>
          </div>
        </div>
      </div>

      {/* Downloads */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-lg border border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) p-5 flex flex-col">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 text-primary flex items-center justify-center">
              <FolderOpen size={18} />
            </div>
            <div>
              <p className="font-semibold text-slate-900 dark:text-white">
                {t("postman_collection_file", "Collection")}
              </p>
              <p className="text-xs text-slate-500 dark:text-gray-500">44 {t("requests", "requests")} · 7 {t("folders", "folders")}</p>
            </div>
          </div>
          <p className="text-sm text-slate-600 dark:text-gray-400 mt-3 flex-1">
            {t(
              "postman_collection_file_desc",
              "Every endpoint with a working example body, field documentation and a test that checks the response."
            )}
          </p>
          <Button
            onClick={() => handleDownload("collection")}
            disabled={busy === "collection"}
            className="mt-4 w-full h-11 rounded-lg bg-primary text-white font-semibold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
          >
            <Download size={16} />
            {busy === "collection" ? t("downloading", "Downloading…") : t("download_collection", "Download Collection")}
          </Button>
        </div>

        <div className="rounded-lg border border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) p-5 flex flex-col">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-(--dark-body) text-slate-500 dark:text-gray-400 flex items-center justify-center">
              <Server size={18} />
            </div>
            <div>
              <p className="font-semibold text-slate-900 dark:text-white">
                {t("postman_environment_file", "Environment")}
              </p>
              <p className="text-xs text-slate-500 dark:text-gray-500">
                {t("postman_environment_file_meta", "12 variables · no secrets included")}
              </p>
            </div>
          </div>
          <p className="text-sm text-slate-600 dark:text-gray-400 mt-3 flex-1">
            {t(
              "postman_environment_file_desc",
              "Holds your base URL, API key and test number. The downloaded file contains no key — you paste your own after importing."
            )}
          </p>
          <Button
            onClick={() => handleDownload("environment")}
            disabled={busy === "environment"}
            className="mt-4 w-full h-11 rounded-lg border border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--dark-body) text-slate-700 dark:text-gray-200 font-semibold flex items-center justify-center gap-2 hover:bg-slate-50 dark:hover:bg-(--table-hover) transition-colors"
          >
            <Download size={16} />
            {busy === "environment" ? t("downloading", "Downloading…") : t("download_environment", "Download Environment")}
          </Button>
        </div>
      </div>

      {/* Quick start */}
      <div className="rounded-lg border border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) p-6">
        <p className="font-semibold text-slate-900 dark:text-white mb-4">
          {t("postman_quick_start", "Quick start")}
        </p>
        <ol className="space-y-4">
          {steps.map((step, i) => (
            <li key={step.title} className="flex gap-4">
              <span className="w-7 h-7 shrink-0 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 text-primary text-sm font-bold flex items-center justify-center">
                {i + 1}
              </span>
              <div className="min-w-0">
                <p className="font-semibold text-sm text-slate-900 dark:text-white">{step.title}</p>
                <p className="text-sm text-slate-600 dark:text-gray-400 mt-0.5">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>

      {/* What is inside */}
      <div className="rounded-lg border border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) p-6">
        <p className="font-semibold text-slate-900 dark:text-white mb-4">
          {t("postman_whats_inside", "What is inside")}
        </p>
        <div className="grid gap-2 sm:grid-cols-2">
          {folders.map((f) => (
            <div
              key={f.name}
              className="flex items-start gap-3 rounded-lg border border-slate-100 dark:border-(--card-border-color) bg-slate-50/60 dark:bg-(--dark-body) px-3 py-2.5"
            >
              <CheckCircle2 size={16} className="text-primary shrink-0 mt-0.5" />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{f.name}</p>
                <p className="text-xs text-slate-500 dark:text-gray-500">
                  {f.desc} · {f.count} {t("requests", "requests")}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Without Postman */}
      <div className="rounded-lg border border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) p-6 space-y-3">
        <p className="font-semibold text-slate-900 dark:text-white">
          {t("postman_no_postman", "No Postman? Paste this in a terminal")}
        </p>
        <p className="text-sm text-slate-600 dark:text-gray-400">
          {t(
            "postman_no_postman_desc",
            "Replace YOUR_API_KEY and the phone number. This is the same call the collection makes."
          )}
        </p>
        <CodeBlock code={SAMPLE_CURL} language="bash" />
      </div>

      {/* Security */}
      <div className="rounded-lg border border-amber-200 dark:border-amber-500/20 bg-amber-50/60 dark:bg-amber-500/10 p-5">
        <div className="flex items-start gap-3">
          <ShieldAlert size={18} className="text-amber-600 dark:text-amber-500 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-slate-900 dark:text-white text-sm">
              {t("postman_security_title", "Before you share this with a developer")}
            </p>
            <ul className="text-sm text-slate-600 dark:text-gray-400 mt-2 space-y-1.5 list-disc pl-4">
              <li>
                {t(
                  "postman_security_1",
                  "Generate a separate API key per integration, so you can revoke one without breaking the others."
                )}
              </li>
              <li>
                {t(
                  "postman_security_2",
                  "The key acts on behalf of your account. Keep it server-side — never in a website's JavaScript or a mobile app."
                )}
              </li>
              <li>
                {t(
                  "postman_security_3",
                  "The downloaded files contain no key. Send the key separately from the collection."
                )}
              </li>
              <li>
                {t(
                  "postman_security_4",
                  "API access stops the moment your subscription ends or the key is deleted."
                )}
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PostmanCollection;
