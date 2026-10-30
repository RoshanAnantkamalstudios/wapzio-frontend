/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { ROUTES } from "@/src/constants";
import { Button } from "@/src/elements/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/src/elements/ui/card";
import { Label } from "@/src/elements/ui/label";
import { MultiSelect } from "@/src/elements/ui/multi-select";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/src/elements/ui/select";
import { Skeleton } from "@/src/elements/ui/skeleton";
import { Switch } from "@/src/elements/ui/switch";
import { useCreateCustomFieldMutation, useGetCustomFieldsQuery } from "@/src/redux/api/customFieldApi";
import { useGetFacebookLeadFormByIdQuery, useSyncFacebookLeadFormFieldsMutation, useUpdateFacebookLeadFormMappingMutation } from "@/src/redux/api/facebookApi";
import { useGetTagsQuery } from "@/src/redux/api/tagsApi";
import { useGetTemplatesQuery } from "@/src/redux/api/templateApi";
import { useAppSelector } from "@/src/redux/hooks";
import { Template } from "@/src/types/components";
import { ConnectedFacebookLeadForm, FieldMapping } from "@/src/types/facebookLead";
import { getTemplateVariables } from "@/src/utils/template";
import { AlertTriangle, ArrowLeft, ChevronRight, FileJson, Layout, Link, Loader2, Plus, RefreshCw, Save, Sparkles, Tag } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { VariableRow } from "../campaigns/wizard/VariableMappingComponents";

/** Radix Select has no empty-string value, so "leave this field unmapped" needs a sentinel. */
const UNMAPPED = "__unmapped__";

/** Meta's standard question keys line up with our contact fields. */
const SUGGESTED_CONTACT_FIELD: Record<string, string> = {
  full_name: "name",
  first_name: "name",
  name: "name",
  email: "email",
  work_email: "email",
  phone_number: "phone_number",
  work_phone_number: "phone_number",
};

/**
 * A Data Field name from a label the AI wrote.
 *
 * The create endpoint accepts letters, digits and underscores in `name` and
 * rejects anything else, while `label` is what the tenant actually reads.
 */
const fieldNameFromLabel = (label: string) =>
  label
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 40) || "lead_field";

const prettifyKey = (key: string) =>
  key
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim();

const FormMapping = () => {
  const router = useRouter();
  const { id } = useParams() as { id: string };

  const { data: formResult, isLoading: isFormLoading, isFetching: isFormFetching } = useGetFacebookLeadFormByIdQuery(id);
  const form: ConnectedFacebookLeadForm | undefined = formResult?.data;

  const { data: customFieldsResult } = useGetCustomFieldsQuery({ page: 1, limit: 100 });
  const customFields = customFieldsResult?.data?.fields || [];

  const { data: tagsResult } = useGetTagsQuery({ page: 1, limit: 1000 });
  const tags = tagsResult?.data?.tags || [];

  const { selectedWorkspace } = useAppSelector((state) => state.workspace);
  const wabaId = selectedWorkspace?.waba_id;

  const { data: templatesResult } = useGetTemplatesQuery({ waba_id: wabaId as string }, { skip: !wabaId });

  const templates: Template[] = useMemo(() => {
    if (!templatesResult) return [];
    // Handle both { success, data: [] } and direct array response
    if (Array.isArray(templatesResult)) return templatesResult;
    if (Array.isArray((templatesResult as any)?.data)) return (templatesResult as any).data;
    return [];
  }, [templatesResult]);

  const approvedTemplates = useMemo(() => templates.filter((t) => t.status?.toLowerCase() === "approved"), [templates]);

  const [updateMapping, { isLoading: isUpdating }] = useUpdateFacebookLeadFormMappingMutation();
  const [syncFields, { isLoading: isSyncing }] = useSyncFacebookLeadFormFieldsMutation();
  const [createCustomField] = useCreateCustomFieldMutation();
  /** The question whose Data Field is being created right now, if any. */
  const [creatingField, setCreatingField] = useState<string | null>(null);

  const [fieldMapping, setFieldMapping] = useState<FieldMapping[]>([]);
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>([]);
  const [sendFirstTemplate, setSendFirstTemplate] = useState(false);
  const [selectedTemplateId, setSelectedTemplateId] = useState("");
  const [variableMappings, setVariableMappings] = useState<Record<string, string>>({});

  /**
   * The rows to render.
   *
   * form_questions comes straight from the form's definition on Meta, so it is
   * populated the moment the form is connected. sample_payload only exists once
   * a lead has arrived — it is kept as a fallback for rows connected before
   * questions were stored, and as the source of example values.
   */
  const formFields = useMemo(() => {
    const examples: Record<string, string> = {};
    form?.sample_payload?.forEach((item) => {
      examples[item.name] = item?.values?.[0] || "";
    });

    if (form?.form_questions?.length) {
      return form.form_questions.map((q) => ({
        key: q.key,
        label: q.label || prettifyKey(q.key),
        example: examples[q.key] || "",
      }));
    }

    if (form?.sample_payload?.length) {
      return form.sample_payload.map((item) => ({
        key: item.name,
        label: prettifyKey(item.name),
        example: examples[item.name] || "",
      }));
    }

    // A mapping saved earlier still tells us which field names exist.
    return (form?.field_mapping || []).map((m) => ({
      key: m.fb_field_name,
      label: prettifyKey(m.fb_field_name),
      example: "",
    }));
  }, [form]);

  useEffect(() => {
    if (!form) return;

    setSelectedTagIds(form.tag_ids?.map((t) => (typeof t === "string" ? t : t._id)) || []);
    setSendFirstTemplate(!!form.send_first_template);
    setSelectedTemplateId(form.template_id || "");

    // Initialize variable mappings with {{ }} for the UI
    if (form.template_variable_mappings) {
      const uiMappings: Record<string, string> = {};
      Object.entries(form.template_variable_mappings).forEach(([key, val]) => {
        uiMappings[key] = `{{${val}}}`;
      });
      setVariableMappings(uiMappings);
    } else {
      setVariableMappings({});
    }

    const saved = (form.field_mapping || []).map((m) => {
      // getFormById populates custom_field_id into an object; the save needs the id.
      const cf = m.custom_field_id as any;
      return {
        fb_field_name: m.fb_field_name,
        contact_field: m.contact_field,
        custom_field_id: cf && typeof cf === "object" ? cf._id : cf,
      };
    });

    if (saved.length) {
      setFieldMapping(saved);
      return;
    }

    // Nothing saved yet: pre-fill the rows Meta's standard keys make obvious, so
    // a new form does not need name/email/phone hand-mapped every time.
    const used = new Set<string>();
    const suggested: FieldMapping[] = [];
    for (const f of formFields) {
      const target = SUGGESTED_CONTACT_FIELD[f.key.toLowerCase()];
      if (!target || used.has(target)) continue;
      used.add(target);
      suggested.push({ fb_field_name: f.key, contact_field: target });
    }
    setFieldMapping(suggested);
  }, [form]);

  const contactFieldOptions = useMemo(() => {
    const options = [
      { label: "Contact Name", value: "name" },
      { label: "Phone Number", value: "phone_number" },
      { label: "Email Address", value: "email" },
    ];
    customFields.forEach((field: any) => {
      options.push({ label: `CF: ${field.label}`, value: `custom_field|${field._id}` });
    });
    return options;
  }, [customFields]);

  const facebookFieldOptions = useMemo(() => formFields.map((f) => ({ label: f.label, value: f.key })), [formFields]);

  const selectedTemplate = useMemo(() => {
    return approvedTemplates.find((t) => t._id === selectedTemplateId);
  }, [approvedTemplates, selectedTemplateId]);

  const templateVariables = useMemo(() => {
    return selectedTemplate ? getTemplateVariables(selectedTemplate) : [];
  }, [selectedTemplate]);

  /** Contact fields already claimed by a row — a contact field can only take one. */
  const takenTargets = useMemo(() => {
    const map: Record<string, string> = {};
    for (const m of fieldMapping) {
      if (!m.contact_field) continue;
      const value = m.contact_field === "custom_field" ? `custom_field|${m.custom_field_id}` : m.contact_field;
      map[value] = m.fb_field_name;
    }
    return map;
  }, [fieldMapping]);

  const mappedContactKeys = useMemo(() => fieldMapping.filter((m) => m.contact_field === "phone_number" || m.contact_field === "email").length, [fieldMapping]);

  const handleFieldMappingChange = (fbField: string, contactValue: string) => {
    setFieldMapping((prev) => {
      const without = prev.filter((m) => m.fb_field_name !== fbField);
      if (contactValue === UNMAPPED) return without;

      const parts = contactValue.split("|");
      const mapping: FieldMapping = {
        fb_field_name: fbField,
        contact_field: parts[0],
        custom_field_id: parts[1],
      };

      // A contact field can only hold one Facebook field, so claiming it here
      // releases it from whichever row held it before.
      const released = without.filter((m) => {
        if (m.contact_field !== mapping.contact_field) return true;
        if (mapping.contact_field !== "custom_field") return false;
        return m.custom_field_id !== mapping.custom_field_id;
      });

      return [...released, mapping];
    });
  };

  /**
   * The Data Fields Build with AI proposed and this account does not have yet,
   * keyed by the question they belong to.
   *
   * A proposal is only an offer. Creating a Data Field spends the account's
   * plan quota, which is the tenant's to spend — so the form arrives with the
   * answer unmapped and a one-press way to finish it, rather than with a
   * column that appeared on its own.
   */
  const aiSuggestions = useMemo(() => {
    const map: Record<string, { label: string; type: string; options?: string[] }> = {};
    for (const row of form?.ai_field_suggestions || []) {
      map[row.fb_field_name] = { label: row.label, type: row.type, options: row.options };
    }
    return map;
  }, [form]);

  /** Creates the proposed Data Field and maps this question onto it. */
  const createSuggestedField = async (fbFieldName: string) => {
    const suggestion = aiSuggestions[fbFieldName];
    if (!suggestion || creatingField) return;

    setCreatingField(fbFieldName);
    try {
      const body: Record<string, unknown> = {
        name: fieldNameFromLabel(suggestion.label),
        label: suggestion.label,
        type: suggestion.type || "text",
        // It starts receiving values from the next lead, so it is not a draft.
        is_active: true,
      };
      if (suggestion.type === "select") body.options = suggestion.options || [];

      const created: any = await createCustomField(body).unwrap();
      const newId = created?.data?._id || created?.data?.id;
      if (!newId) throw new Error("The data field was created but came back without an id.");

      handleFieldMappingChange(fbFieldName, `custom_field|${newId}`);
      toast.success(`Created “${suggestion.label}” and mapped it. Save to apply.`);
    } catch (err: any) {
      toast.error(
        err?.data?.message || err?.data?.error || err?.message || "Could not create that data field.",
      );
    } finally {
      setCreatingField(null);
    }
  };

  const handleSyncFields = async () => {
    try {
      const result = await syncFields(id).unwrap();
      toast.success(result?.message || "Fields synced from Facebook");
    } catch (err: any) {
      toast.error(err?.data?.error || "Could not sync fields from Facebook");
    }
  };

  const handleSave = async () => {
    // Rows left on "Not mapped" are already absent from fieldMapping; this guards
    // against a stale blank sneaking through, which the API rejects outright.
    const cleaned = fieldMapping.filter((m) => m.fb_field_name && m.contact_field);

    try {
      const result = await updateMapping({
        id,
        body: {
          field_mapping: cleaned,
          tag_ids: selectedTagIds,
          send_first_template: sendFirstTemplate,
          template_id: selectedTemplateId || undefined,
          template_variable_mappings: Object.entries(variableMappings).reduce((acc, [key, val]) => {
            // Strip {{ }} if present for the payload
            acc[key] = val.replace(/\{\{|\}\}/g, "");
            return acc;
          }, {} as Record<string, string>),
        },
      }).unwrap();

      if ((result as any)?.contact_key_mapped === false) {
        toast.warning(result?.message || "Mapping saved, but no field is mapped to Phone Number or Email.");
      } else {
        toast.success("Mapping updated successfully");
      }
      router.push(`${ROUTES.FacebookLead}?tab=connected`);
    } catch (err: any) {
      toast.error(err?.data?.error || "Failed to update mapping");
    }
  };

  if (isFormLoading) {
    return (
      <div className="p-8 space-y-6">
        <Skeleton className="h-12 w-1/3" />
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-8 space-y-8 bg-(--page-body-bg) dark:bg-(--dark-body) min-h-full pb-20">
      <div className="flex items-center gap-3 mb-5">
        <Button variant="ghost" size="icon" onClick={() => router.push(`${ROUTES.FacebookLead}?tab=connected`)} className="rounded-lg bg-white dark:bg-(--card-color) border border-slate-200 dark:border-(--card-border-color) shadow-sm">
          <ArrowLeft size={18} />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Form Mapping</h1>
          <p className="text-sm text-slate-500 dark:text-gray-400">Configure how leads from {form?.form_name} are mapped to your contacts</p>
          {form?.ai_generated ? (
            <p className="text-xs font-semibold text-primary flex items-center gap-1.5 mt-1">
              <Sparkles size={12} className="shrink-0" />
              Built with AI, and mapped the way it proposed. Worth a glance before you save.
            </p>
          ) : null}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* Field Mapping Section */}
          <Card className="border-none shadow-sm dark:bg-(--card-color) overflow-hidden">
            <CardHeader className="p-4.5! border-b border-slate-50 dark:border-(--card-border-color) bg-slate-50/50 dark:bg-(--card-color) flex flex-row items-center justify-between space-y-0 gap-3">
              <div className="flex items-center gap-2">
                <Link className="text-primary" size={20} />
                <CardTitle className="text-lg font-bold">
                  Field Mapping
                  {formFields.length > 0 && <span className="ml-2 text-xs font-semibold text-slate-400">{formFields.length} fields</span>}
                </CardTitle>
              </div>
              <Button variant="outline" size="sm" onClick={handleSyncFields} disabled={isSyncing || isFormFetching} className="gap-2 rounded-lg dark:border-(--card-border-color)">
                <RefreshCw size={14} className={isSyncing ? "animate-spin" : ""} />
                Sync fields
              </Button>
            </CardHeader>
            <CardContent className="p-4">
              {formFields.length === 0 ? (
                <div className="py-12 text-center bg-slate-50/30 dark:bg-slate-900/30 rounded-lg border-2 border-dashed border-slate-200 dark:border-slate-800 space-y-3">
                  <p className="text-sm text-slate-500 dark:text-slate-400">{"We could not read this form's fields from Facebook."}</p>
                  <p className="text-xs text-slate-400">Reconnect Facebook if the page permissions changed, then sync again.</p>
                  <Button variant="outline" size="sm" onClick={handleSyncFields} disabled={isSyncing} className="gap-2 rounded-lg">
                    <RefreshCw size={14} className={isSyncing ? "animate-spin" : ""} />
                    Sync fields from Facebook
                  </Button>
                </div>
              ) : (
                <div className="space-y-6">
                  {mappedContactKeys === 0 && (
                    <div className="flex items-start gap-2.5 p-3.5 rounded-lg bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20">
                      <AlertTriangle size={16} className="text-amber-500 mt-0.5 shrink-0" />
                      <p className="text-xs font-medium text-amber-700 dark:text-amber-400">Map one field to Phone Number or Email — without it a lead cannot become a contact.</p>
                    </div>
                  )}

                  {formFields.map((item) => {
                    const currentMapping = fieldMapping.find((m) => m.fb_field_name === item.key);
                    const selectedValue = currentMapping ? (currentMapping.contact_field === "custom_field" ? `custom_field|${currentMapping.custom_field_id}` : currentMapping.contact_field) : UNMAPPED;

                    return (
                      <div key={item.key} className="group sm:p-5 p-4 bg-slate-50/50 dark:bg-(--dark-body) rounded-lg border border-slate-100 dark:border-none transition-all hover:border-primary/20 hover:shadow-md hover:shadow-primary/5">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                          <div className="space-y-1.5">
                            <Label className="text-sm font-medium text-slate-500 flex items-center gap-1.5">
                              <FileJson size={14} /> Facebook Field
                            </Label>
                            <div className="px-4 py-3 bg-white dark:bg-(--card-color) rounded-lg border border-slate-200 dark:border-(--card-border-color) font-medium text-slate-700 dark:text-slate-200 shadow-sm">
                              {item.label}
                              <span className="block text-xs font-medium text-slate-400 mt-0.5">{item.example ? `Example: ${item.example}` : item.key}</span>
                            </div>
                          </div>
                          <div className="space-y-1.5">
                            <Label className="text-sm font-medium text-slate-500 flex items-center gap-1.5">
                              <ChevronRight size={14} /> Map to Contact Field
                            </Label>
                            <Select value={selectedValue} onValueChange={(val) => handleFieldMappingChange(item.key, val)}>
                              <SelectTrigger className="h-12 py-6 bg-white dark:bg-(--card-color) rounded-lg border-slate-200 dark:border-(--card-border-color) font-medium text-slate-400 shadow-sm">
                                <SelectValue placeholder="Select contact field..." />
                              </SelectTrigger>
                              <SelectContent className="rounded-lg border-slate-100 dark:bg-(--card-color) dark:border-(--card-border-color) shadow-2xl max-h-80">
                                <SelectItem value={UNMAPPED} className="rounded-lg dark:hover:bg-(--table-hover) py-3 font-medium text-slate-400">
                                  <span className="truncate max-w-62.5">Not mapped</span>
                                </SelectItem>
                                {contactFieldOptions.map((opt) => {
                                  const takenBy = takenTargets[opt.value];
                                  return (
                                    <SelectItem key={opt.value} value={opt.value} className="rounded-lg dark:hover:bg-(--table-hover) py-3 font-medium">
                                      <span className="truncate max-w-62.5">
                                        {opt.label}
                                        {takenBy && takenBy !== item.key && <span className="ml-1.5 text-xs text-slate-400">· in use</span>}
                                      </span>
                                    </SelectItem>
                                  );
                                })}
                              </SelectContent>
                            </Select>

                            {/* Build with AI knew where this answer should go
                                but could not spend the account's plan quota to
                                make the column. One press finishes it. */}
                            {aiSuggestions[item.key] && selectedValue === UNMAPPED ? (
                              <button
                                type="button"
                                onClick={() => createSuggestedField(item.key)}
                                disabled={!!creatingField}
                                className="w-full flex items-start gap-2 text-left px-3 py-2.5 rounded-lg border border-primary/30 bg-primary/5 hover:bg-primary/10 disabled:opacity-60 transition-colors"
                              >
                                {creatingField === item.key ? (
                                  <Loader2 size={14} className="text-primary mt-0.5 shrink-0 animate-spin" />
                                ) : (
                                  <Plus size={14} className="text-primary mt-0.5 shrink-0" />
                                )}
                                <span className="text-xs font-semibold text-primary">
                                  {creatingField === item.key
                                    ? "Creating…"
                                    : `Create the data field “${aiSuggestions[item.key].label}” and map it here`}
                                  <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-0.5">
                                    Suggested by AI when this form was built. It counts towards your data fields.
                                  </span>
                                </span>
                              </button>
                            ) : null}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Template Section */}
          <Card className="border-none shadow-sm dark:bg-(--card-color) overflow-hidden">
            <CardHeader className="p-4.5! border-b border-slate-50 dark:border-(--card-border-color) bg-slate-50/50 dark:bg-(--card-color) flex flex-row items-center justify-between space-y-0">
              <div className="flex items-center gap-2">
                <Sparkles className="text-primary" size={20} />
                <CardTitle className="text-lg font-bold">First Message Automation</CardTitle>
              </div>
              <Switch checked={sendFirstTemplate} onCheckedChange={setSendFirstTemplate} />
            </CardHeader>
            <CardContent className="p-4">
              {sendFirstTemplate ? (
                <div className="space-y-8 animate-in fade-in slide-in-from-top-4">
                  <div className="space-y-2">
                    <Label className="text-sm font-semibold text-slate-700 dark:text-gray-300">Select Welcome Template</Label>
                    <Select value={selectedTemplateId} onValueChange={setSelectedTemplateId}>
                      <SelectTrigger className="h-12 py-5.5 bg-slate-50/50 dark:bg-(--dark-body) rounded-lg border-slate-200 dark:border-(--card-border-color) font-bold">
                        <SelectValue placeholder="Choose an approved template..." />
                      </SelectTrigger>
                      <SelectContent className="rounded-lg border-slate-100 dark:border-(--card-border-color) dark:bg-(--card-color) shadow-2xl max-h-80 w-(--radix-select-trigger-width) min-w-62.5">
                        {approvedTemplates.map((t) => (
                          <SelectItem key={t._id} value={t._id} className="py-3 font-bold dark:hover:bg-(--table-hover)">
                            <span className="truncate break-all whitespace-normal line-clamp-2 ">{t.template_name}</span>
                            {t.category && (
                              <span className="ms-2 text-[10px] font-semibold uppercase tracking-wide text-gray-400 dark:text-gray-500">{t.category}</span>
                            )}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    {/* Marketing templates are the only ones Meta may refuse for a cold contact (131049) and never delivers to US numbers. */}
                    {selectedTemplate?.category?.toUpperCase() === "MARKETING" ? (
                      <div className="flex gap-2 rounded-lg border border-amber-200 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-500/10 px-3 py-2.5 text-xs leading-relaxed text-amber-800 dark:text-amber-300">
                        <AlertTriangle size={16} className="mt-0.5 shrink-0" />
                        <p>
                          This is a <span className="font-semibold">Marketing</span> template. WhatsApp can hold Marketing messages back from people who have not replied to you yet
                          (error 131049), and does not deliver them to US numbers at all. For a lead follow-up, a <span className="font-semibold">Utility</span> template such as
                          &ldquo;We received your enquiry&rdquo; is delivered every time.
                        </p>
                      </div>
                    ) : selectedTemplate?.category?.toUpperCase() === "UTILITY" ? (
                      <p className="text-xs text-emerald-700 dark:text-emerald-400">
                        Utility template: delivered to new leads regardless of WhatsApp&apos;s marketing limits.
                      </p>
                    ) : null}
                  </div>

                  {selectedTemplate && (
                    <div className="space-y-6">
                      <div className="flex items-center gap-2 px-1">
                        <Layout className="text-primary" size={18} />
                        <p className="text-sm font-black text-slate-800 dark:text-white">Template Variable Mapping</p>
                      </div>
                      <div className="space-y-4">
                        {templateVariables.map((vKey) => (
                          <VariableRow key={vKey} varKey={vKey} example={selectedTemplate.body_variables?.find((v: any) => v.key === vKey)?.example || "N/A"} value={variableMappings[vKey] || ""} onChange={(val) => setVariableMappings((prev) => ({ ...prev, [vKey]: val }))} mappingOptions={facebookFieldOptions} />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="py-12 text-center bg-slate-50/30 dark:bg-slate-900/30 rounded-lg border-2 border-dashed border-slate-200 dark:border-slate-800">
                  <p className="text-sm text-slate-400 italic">{'Enable "First Message Automation" to send a template automatically when a lead is received.'}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-8">
          {/* Tags Section */}
          <Card className="border-none shadow-sm dark:bg-(--card-color) overflow-hidden sticky top-8">
            <CardHeader className="p-4.5! border-b border-slate-50 dark:border-(--card-border-color) bg-slate-50/50 dark:bg-(--card-color)">
              <div className="flex items-center gap-2">
                <Tag className="text-primary" size={20} />
                <CardTitle className="text-lg font-bold">Lead Badges</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-4 space-y-6">
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-slate-700 dark:text-gray-300">Auto-assign Tags</Label>
                <MultiSelect options={tags.map((t: any) => ({ label: t.label, value: t._id, color: t.color }))} selected={selectedTagIds} onChange={setSelectedTagIds} placeholder="Select tags..." className="bg-slate-50/50 dark:bg-(--dark-body) dark:hover:bg-(--table-hover) border-slate-200 dark:border-(--card-border-color)" />
              </div>

              <div className="sm:pt-6 pt-4 border-t border-slate-100 dark:border-(--card-border-color)">
                <Button onClick={handleSave} disabled={isUpdating} className="w-full h-12 rounded-lg font-medium text-white shadow-lg shadow-primary/20 gap-2 text-base">
                  {isUpdating ? <Sparkles className="animate-spin" size={18} /> : <Save size={18} />}
                  Save Configuration
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default FormMapping;
