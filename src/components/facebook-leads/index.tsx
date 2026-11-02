/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { ROUTES } from "@/src/constants";
import { Badge } from "@/src/elements/ui/badge";
import { Button } from "@/src/elements/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/src/elements/ui/select";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/src/elements/ui/tooltip";
import { useConnectLeadFormMutation, useCreateInstantFormMutation, useDisconnectFacebookLeadFormMutation, useGetConnectedFacebookLeadFormsQuery, useGetFacebookLeadFormsQuery, useGetFacebookPagesQuery, useSubscribePageToLeadgenMutation } from "@/src/redux/api/facebookApi";
import CommonHeader from "@/src/shared/CommonHeader";
import ConfirmModal from "@/src/shared/ConfirmModal";
import { DataTable } from "@/src/shared/DataTable";
import { ConnectedFacebookLeadForm, FacebookLeadForm, FacebookPage } from "@/src/types/facebookLead";
import { Column } from "@/src/types/shared";
import { formatDateTime } from "@/src/utils";
import { CheckCircle2, Eye, Layout, Link, Loader2, Plus, RefreshCw, Trash2, XCircle } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import ConnectFormModal from "./ConnectFormModal";
import CreateInstantFormModal from "./CreateInstantFormModal";
import BuildWithAiButton from "@/src/components/shared/BuildWithAiButton";
import LeadFormsEmptyState from "./LeadFormsEmptyState";

const FacebookLeads = () => {
  const { t } = useTranslation();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState<"instant" | "connected">("instant");
  const [selectedPageId, setSelectedPageId] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  useEffect(() => {
    const tab = searchParams.get("tab");
    if (tab === "connected") {
      setActiveTab("connected");
    } else if (tab === "instant") {
      setActiveTab("instant");
    }
  }, [searchParams]);

  // Connect Modal State
  const [isConnectModalOpen, setIsConnectModalOpen] = useState(false);
  const [selectedFormForConnect, setSelectedFormForConnect] = useState<FacebookLeadForm | null>(null);

  // Confirm Modal State
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [formIdToDelete, setFormIdToDelete] = useState<string | null>(null);

  // Unpaged, but NOT unfiltered. `all: true` here is what put another business'
  // page in this picker: the connected Facebook profile can be an agency's, and
  // every page it can reach was offered as if it were the tenant's own.
  const { data: pagesResult, isLoading: isPagesLoading } = useGetFacebookPagesQuery({ limit: 100 });
  const pages: FacebookPage[] = pagesResult?.data || [];

  useEffect(() => {
    if (pages.length > 0 && !selectedPageId) {
      setSelectedPageId(pages[0].page_id);
    }
  }, [pages, selectedPageId]);

  const { data: formsResult, isLoading: isFormsLoading, isFetching: isFormsFetching, refetch: refetchForms, error: formsError } = useGetFacebookLeadFormsQuery({ page_id: selectedPageId }, { skip: !selectedPageId || activeTab !== "instant" });

  const [connectLeadForm, { isLoading: isConnectingForm }] = useConnectLeadFormMutation();

  const { data: connectedFormsResult, isLoading: isConnectedFormsLoading, isFetching: isConnectedFormsFetching, refetch: refetchConnected, error: connectedFormsError } = useGetConnectedFacebookLeadFormsQuery(undefined, { skip: activeTab !== "connected" });

  const [disconnectForm, { isLoading: isDisconnecting }] = useDisconnectFacebookLeadFormMutation();

  /**
   * Meta replaces a page's webhook field list on every write, so connecting
   * Messenger after a lead form used to drop `leadgen` — leads then stopped
   * arriving while this badge still read "Subscribed", because the flag was
   * written once at connect time and never checked again. This re-posts the
   * subscription (keeping the messaging fields) and reports what Meta actually
   * holds now.
   */
  const [subscribePage] = useSubscribePageToLeadgenMutation();
  const [resubscribingPageId, setResubscribingPageId] = useState<string | null>(null);

  const handleResubscribe = async (pageId: string) => {
    setResubscribingPageId(pageId);
    try {
      const res: any = await subscribePage(pageId).unwrap();
      const fields: string[] = res?.subscribed_fields || [];
      toast.success(fields.length ? `Subscribed to: ${fields.join(", ")}` : "Page subscribed to lead webhooks");
      refetchConnected();
    } catch (err: any) {
      toast.error(err?.data?.message || err?.data?.error || "Could not subscribe this page to lead webhooks");
    } finally {
      setResubscribingPageId(null);
    }
  };

  const forms: FacebookLeadForm[] = formsResult?.data || [];
  const connectedForms: ConnectedFacebookLeadForm[] = connectedFormsResult?.data || [];

  const currentData = useMemo(() => {
    if (activeTab === "instant") {
      return forms.filter((f) => f.name.toLowerCase().includes(searchTerm.toLowerCase()));
    }
    return connectedForms.filter((f) => f.form_name.toLowerCase().includes(searchTerm.toLowerCase()));
  }, [activeTab, forms, connectedForms, searchTerm]);

  const paginatedData = currentData.slice((page - 1) * limit, page * limit);

  const instantColumns: Column<FacebookLeadForm>[] = [
    {
      header: "Form Name",
      accessorKey: "name",
      cell: (row) => (
        <div className="flex flex-col">
          <span className="font-semibold text-gray-900 dark:text-gray-200">{row.name}</span>
          <span className="text-xs text-gray-400">ID: {row.id}</span>
        </div>
      ),
    },
    {
      header: "Status",
      accessorKey: "status",
      cell: (row) => (
        <Badge variant="outline" className={row.status === "ACTIVE" ? "bg-light-primary dark:bg-(--table-hover) dark:border-(--card-border-color) text-primary-dark border-[var(--primary-opacity-20)]" : "bg-gray-50 dark:bg-(--card-color) dark:border-(--card-border-color) text-gray-600 border-gray-200"}>
          {row.status}
        </Badge>
      ),
    },
    {
      header: "Created At",
      accessorKey: "created_time",
      cell: (row) => <span className="text-gray-500 dark:text-gray-400 text-xs">{formatDateTime(row.created_time)}</span>,
    },
    {
      header: "Actions",
      className: "text-right",
      cell: (row) => (
        <div className="flex justify-end gap-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="w-10 h-10 border-none text-primary hover:text-primary hover:bg-primary/10 rounded-lg dark:hover:bg-primary/20 transition-all shadow-xs"
                onClick={() => {
                  setSelectedFormForConnect(row);
                  setIsConnectModalOpen(true);
                }}
              >
                <Link size={16} />
              </Button>
            </TooltipTrigger>
            <TooltipContent className="bg-primary text-white border-primary">
              <p className="font-medium text-[11px] tracking-wider uppercase">Connect Form</p>
            </TooltipContent>
          </Tooltip>
        </div>
      ),
    },
  ];

  const connectedColumns: Column<ConnectedFacebookLeadForm>[] = [
    {
      header: "Form Name",
      accessorKey: "form_name",
      cell: (row) => (
        <div className="flex flex-col text-start">
          <span className="font-semibold text-gray-900 dark:text-gray-200">{row.form_name}</span>
          <span className="text-xs text-gray-400">ID: {row.form_id}</span>
        </div>
      ),
    },
    {
      header: "Page",
      cell: (row) => (
        <div className="flex flex-col text-start">
          <span className="font-medium text-gray-700 dark:text-gray-300">{row.facebook_page_id?.page_name}</span>
          <span className="text-[10px] text-gray-500">ID: {row.page_id}</span>
        </div>
      ),
    },
    {
      header: "Webhook",
      accessorKey: "webhook_subscribed",
      cell: (row) => {
        const busy = resubscribingPageId === row.page_id;
        return (
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                disabled={busy}
                onClick={() => handleResubscribe(row.page_id)}
                className="group disabled:opacity-60"
              >
                <Badge variant="outline" className={row.webhook_subscribed ? "bg-light-primary dark:bg-(--table-hover) text-primary-dark dark:border-(--card-border-color) border-[var(--primary-opacity-20)]" : "bg-red-50 text-red-700 border-red-100"}>
                  <div className="flex items-center gap-1">
                    {busy ? <Loader2 size={12} className="animate-spin" /> : row.webhook_subscribed ? <CheckCircle2 size={12} /> : <XCircle size={12} />}
                    {busy ? "Subscribing..." : row.webhook_subscribed ? "Subscribed" : "Failed"}
                    {!busy && <RefreshCw size={10} className="opacity-0 group-hover:opacity-70 transition-opacity" />}
                  </div>
                </Badge>
              </button>
            </TooltipTrigger>
            <TooltipContent>
              Re-subscribe this page to lead webhooks. Press this if leads are not arriving — connecting Messenger can drop the lead subscription at Meta.
            </TooltipContent>
          </Tooltip>
        );
      },
    },
    {
      header: "Tags",
      cell: (row) => (
        <div className="flex flex-wrap gap-1">
          {row.tag_ids && row.tag_ids.length > 0 ? (
            row.tag_ids.map((tag) => (
              <Badge key={tag._id} style={{ backgroundColor: `${tag.color}15`, color: tag.color, borderColor: `${tag.color}30` }} className="text-[10px] border">
                {tag.label}
              </Badge>
            ))
          ) : (
            <span className="text-xs text-gray-400">-</span>
          )}
        </div>
      ),
    },
    {
      header: "Connected At",
      accessorKey: "created_at",
      cell: (row) => <span className="text-gray-500 dark:text-gray-400 text-xs">{formatDateTime(row.created_at)}</span>,
    },
    {
      header: "Actions",
      className: "text-right",
      cell: (row) => (
        <div className="flex justify-end gap-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline" size="sm" className="w-10 h-10 border-none text-primary hover:text-primary hover:bg-primary/10 rounded-lg dark:hover:bg-primary/20 transition-all shadow-xs" onClick={() => router.push(ROUTES.FacebookLeadSubmissions.replace(":id", row._id))}>
                <Eye size={16} />
              </Button>
            </TooltipTrigger>
            <TooltipContent className="bg-primary text-white border-primary">
              <p className="font-medium text-[11px] tracking-wider uppercase">View Leads</p>
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline" size="sm" className="w-10 h-10 border-none text-primary hover:text-primary hover:bg-primary/10 rounded-lg dark:hover:bg-primary/20 transition-all shadow-xs" onClick={() => router.push(ROUTES.FacebookLeadMapping.replace(":id", row._id))}>
                <Layout size={16} />
              </Button>
            </TooltipTrigger>
            <TooltipContent className="bg-primary text-white border-primary">
              <p className="font-medium text-[11px] tracking-wider uppercase">Form Mapping</p>
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline" size="sm" className="w-10 h-10 border-none text-red-500 hover:text-red-600 hover:bg-red-50 rounded-lg dark:hover:bg-red-900/20 transition-all shadow-xs" onClick={() => handleDelete(row._id)} disabled={isDisconnecting}>
                <Trash2 size={16} />
              </Button>
            </TooltipTrigger>
            <TooltipContent className="bg-red-500 text-white border-red-500">
              <p className="font-medium text-[11px] tracking-wider uppercase">Disconnect Form</p>
            </TooltipContent>
          </Tooltip>
        </div>
      ),
    },
  ];

  const handleRefresh = () => {
    if (activeTab === "instant") refetchForms();
    else refetchConnected();
    toast.success("Data refreshed");
  };

  const selectedPage = pages.find((p) => p.page_id === selectedPageId);

  // Same as the automation grids: an empty picker under a business filter needs
  // to say whose pages were held back, not just show nothing.
  const pageScope = pagesResult as (typeof pagesResult & { business_filter_applied?: boolean; business_name?: string | null; facebook_profile_name?: string | null; total_available?: number }) | undefined;
  const hiddenPages = pageScope?.business_filter_applied && pages.length === 0 ? pageScope?.total_available || 0 : 0;
  const isBusy = activeTab === "instant"
    ? isFormsLoading || isFormsFetching || isPagesLoading
    : isConnectedFormsLoading || isConnectedFormsFetching;

  const loadError: any = activeTab === "instant" ? formsError : connectedFormsError;
  const loadErrorMessage = loadError
    ? loadError?.data?.error || loadError?.data?.message || loadError?.error || "Facebook did not return the forms."
    : "";
  // The backend tags the refusals a tenant can fix themselves — a page Facebook
  // never granted, or a connection that has expired.
  const loadErrorCode: string | undefined = loadError?.data?.code;

  // Which "nothing here" this is — a request that failed, a page that was never
  // connected, a page with no forms built yet, forms that exist but are not
  // connected, or a search that matched none of them. Each one needs a different
  // next step, so the table is replaced by the matching guide rather than one
  // generic line of grey text. A failed request in particular must never read as
  // "you have no forms".
  const emptyKind = useMemo(() => {
    if (isBusy || currentData.length > 0) return null;
    if (loadError) return "load_failed" as const;
    if (searchTerm) return "no_search_match" as const;
    if (activeTab === "instant") {
      if (pages.length === 0) return "no_page" as const;
      return "no_instant_forms" as const;
    }
    return "no_connected_forms" as const;
  }, [isBusy, currentData.length, loadError, searchTerm, activeTab, pages.length]);

  const handleConnectForm = async (formData: { form_name: string; tag_ids: string[] }) => {
    if (!selectedFormForConnect || !selectedPageId) return;

    try {
      const res = await connectLeadForm({
        page_id: selectedPageId,
        form_id: selectedFormForConnect.id,
        form_name: formData.form_name,
        tag_ids: formData.tag_ids,
      }).unwrap();

      if (res.success) {
        toast.success(res.message || "Form connected successfully");
        setIsConnectModalOpen(false);
        // Switch to connected forms tab to see the new connection
        setActiveTab("connected");
        router.push(`${ROUTES.FacebookLead}?tab=connected`);
      } else {
        toast.error(res.message || "Failed to connect form");
      }
    } catch (err: any) {
      console.error("Connect form error:", err);
      toast.error(err?.data?.error || err?.data?.message || "Failed to connect form");
    }
  };

  const handleDelete = (id: string) => {
    setFormIdToDelete(id);
    setIsConfirmModalOpen(true);
  };

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  // Held here so Build with AI opens the create dialog and its brief together,
  // which is one press rather than two.
  const [isAiBriefOpen, setIsAiBriefOpen] = useState(false);
  const [createInstantForm, { isLoading: isCreatingForm }] = useCreateInstantFormMutation();

  /**
   * Creating a form on Meta.
   *
   * The backend also subscribes the page to lead webhooks and reads the
   * questions back, so a new form lands in Connected Forms ready to map
   * rather than needing a separate sync. Both tabs are refreshed because the
   * one form appears in each.
   */
  const handleCreateForm = async (payload: any) => {
    if (!selectedPageId) {
      toast.error(t("select_facebook_page", "Choose a Facebook page first"));
      return;
    }
    try {
      const res = await createInstantForm({ ...payload, page_id: selectedPageId }).unwrap();
      if (res?.success) {
        toast.success(res.message || t("form_created", "Form created on Meta"));
        setIsCreateOpen(false);
        // No explicit refetch: the mutation invalidates the FacebookLeadForm
        // tag, which refreshes whichever tab is on screen and the other when
        // it opens. Calling refetch() on the tab that is not open threw
        // ("cannot refetch a query that has not been started"), and that
        // throw landed in the catch below — a red "Could not create the
        // form" right after the green "created" toast, for a form that was
        // created.
      } else {
        toast.error((res as any)?.error || res?.message || t("form_create_failed", "Could not create the form"));
      }
    } catch (err: any) {
      // The backend translates what it recognises and leaves Meta's own
      // wording in `details` for what it does not. Preferring `error` means a
      // client reads "Meta has not approved Wapzio for this yet" rather than
      // "(#3) Application does not have the capability to make this API call",
      // which sends them hunting through their own permissions for a gate
      // that is on our app.
      const data = err?.data || {};
      toast.error(data.error || data.message || t("form_create_failed", "Could not create the form"), {
        description: data.hint || (data.error && data.details !== data.error ? data.details : undefined),
        duration: 10000,
      });
    }
  };

  const onConfirmDelete = async () => {
    if (!formIdToDelete) return;

    try {
      const res = await disconnectForm(formIdToDelete).unwrap();
      if (res.success) {
        toast.success(res.message || "Form disconnected successfully");
        setIsConfirmModalOpen(false);
        setFormIdToDelete(null);
      } else {
        toast.error(res.message || "Failed to disconnect form");
      }
    } catch (err: any) {
      toast.error(err?.data?.error || err?.data?.message || "Failed to disconnect form");
    }
  };

  const rightContent = (
    <div className="flex items-center gap-4 flex-wrap justify-end">
      <div className="flex items-center bg-slate-100 dark:bg-(--page-body-bg) p-1 rounded-lg border border-slate-200 dark:border-(--card-border-color)">
        <Button
          onClick={() => {
            setActiveTab("instant");
            setPage(1);
            router.push(`${ROUTES.FacebookLead}?tab=instant`);
          }}
          className={`px-4! py-5.5! rounded-md! text-sm! font-bold! transition-all ${activeTab === "instant" ? "bg-white! dark:bg-(--card-color)! text-primary! dark:text-primary! shadow-sm!" : "text-slate-500! hover:text-slate-700! bg-[unset]! hover:bg-[unset]! dark:hover:text-slate-300!"}`}
        >
          {t("instant_forms")}
        </Button>
        <Button
          onClick={() => {
            setActiveTab("connected");
            setPage(1);
            router.push(`${ROUTES.FacebookLead}?tab=connected`);
          }}
          className={`px-4! py-1.5! rounded-md! text-sm! font-bold! transition-all ${activeTab === "connected" ? "bg-white! dark:bg-(--card-color)! text-primary! dark:text-primary! shadow-sm!" : "text-slate-500! hover:text-slate-700! bg-[unset]! hover:bg-[unset]! dark:hover:text-slate-300!"}`}
        >
          {t("connected_forms")}
        </Button>
      </div>

      {activeTab === "instant" && hiddenPages > 0 && (
        <span className="max-w-md text-xs text-slate-500 dark:text-slate-400">
          {t("pages_none_for_business_picker", {
            business: pageScope?.business_name || t("your_business"),
          })}
        </span>
      )}

      {activeTab === "instant" && hiddenPages === 0 && (
        <div className="w-64">
          <Select
            value={selectedPageId}
            onValueChange={(val) => {
              setSelectedPageId(val);
              setPage(1);
            }}
          >
            <SelectTrigger className="w-full h-12 py-6 bg-white dark:bg-(--card-color) border-slate-200 dark:border-(--card-border-color) rounded-md shadow-sm">
              <SelectValue placeholder={t("select_facebook_page")} />
            </SelectTrigger>
            <SelectContent className="bg-white dark:bg-(--card-color) border-slate-200 dark:border-(--card-border-color) rounded-lg shadow-xl">
              {pages.map((p) => (
                <SelectItem key={p.page_id} value={p.page_id} className="cursor-pointer hover:bg-slate-50 dark:hover:bg-(--table-hover)">
                  <div className="flex flex-col text-start py-2 px-2">
                    <span className="font-medium">{p.page_name}</span>
                    <span className="text-xs text-gray-500">{p.category}</span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {/* Creating a form was backend-only until now, so every form a client
          used had to be built in Meta and merely listed here. */}
      {activeTab === "instant" && (
        <>
          {/* Beside Create form, never instead of it — the manual dialog is
              unchanged and works with no AI key at all. */}
          <BuildWithAiButton
            onClick={() => {
              setIsAiBriefOpen(true);
              setIsCreateOpen(true);
            }}
            purpose="lead_forms:build_with_ai"
            what={t("ai_form_manual", "you can fill this form in yourself")}
            disabled={!selectedPageId}
            className="h-12 px-5 rounded-lg gap-2 font-bold border-primary/40 text-primary hover:bg-primary/10 hover:text-primary disabled:opacity-50"
          />
          <Button
            onClick={() => {
              setIsAiBriefOpen(false);
              setIsCreateOpen(true);
            }}
            disabled={!selectedPageId}
            className="h-12 px-5 rounded-lg gap-2 bg-primary text-white hover:bg-primary font-bold shadow-sm disabled:opacity-60"
          >
            <Plus size={16} />
            {t("create_form", "Create form")}
          </Button>
        </>
      )}
    </div>
  );

  return (
    <div className="sm:p-8 pt-0! p-4 space-y-8 bg-(--page-body-bg) dark:bg-(--dark-body)">
      <CommonHeader
        title={t("facebook_lead_page_title")}
        description={t("facebook_lead_page_description")}
        onSearch={(val) => {
          setSearchTerm(val);
          setPage(1);
        }}
        searchTerm={searchTerm}
        searchPlaceholder={activeTab === "instant" ? "Search instant forms..." : "Search connected forms..."}
        onRefresh={handleRefresh}
        isLoading={isFormsLoading || isPagesLoading || isConnectedFormsLoading}
        rightContent={rightContent}
      />

      <div className="bg-white dark:bg-(--card-color) rounded-lg border border-slate-200/60 dark:border-(--card-border-color) overflow-hidden">
        {emptyKind && (
          <LeadFormsEmptyState
            kind={emptyKind}
            pageId={selectedPageId}
            pageName={selectedPage?.page_name}
            searchTerm={searchTerm}
            errorMessage={loadErrorMessage}
            errorCode={loadErrorCode}
            onRefresh={handleRefresh}
            onClearSearch={() => {
              setSearchTerm("");
              setPage(1);
            }}
            onConnectFacebook={() => router.push(ROUTES.FacebookConnect)}
            onGoToInstantForms={() => {
              setActiveTab("instant");
              setPage(1);
              router.push(`${ROUTES.FacebookLead}?tab=instant`);
            }}
          />
        )}

        {!emptyKind && activeTab === "instant" && (
          <DataTable
            data={paginatedData as FacebookLeadForm[]}
            columns={instantColumns}
            isLoading={isFormsLoading}
            isFetching={isFormsFetching}
            totalCount={currentData.length}
            page={page}
            limit={limit}
            onPageChange={setPage}
            onLimitChange={(newLimit) => {
              setLimit(newLimit);
              setPage(1);
            }}
            getRowId={(item) => item.id}
            emptyMessage={searchTerm ? `No forms found matching "${searchTerm}"` : "No forms found for this page."}
            className="border-none shadow-none rounded-none"
            actionPermission={["update.facebook_leads"]}
          />
        )}

        {!emptyKind && activeTab === "connected" && (
          <DataTable
            data={paginatedData as ConnectedFacebookLeadForm[]}
            columns={connectedColumns}
            isLoading={isConnectedFormsLoading}
            isFetching={isConnectedFormsFetching}
            totalCount={currentData.length}
            page={page}
            limit={limit}
            onPageChange={setPage}
            onLimitChange={(newLimit) => {
              setLimit(newLimit);
              setPage(1);
            }}
            getRowId={(item) => item._id}
            emptyMessage={searchTerm ? `No forms found matching "${searchTerm}"` : "No forms connected yet."}
            className="border-none shadow-none rounded-none"
            actionPermission={["update.facebook_leads", "delete.facebook_leads"]}
          />
        )}
      </div>

      <ConnectFormModal isOpen={isConnectModalOpen} onClose={() => setIsConnectModalOpen(false)} onConnect={handleConnectForm} form={selectedFormForConnect} isLoading={isConnectingForm} />

      <CreateInstantFormModal
        isOpen={isCreateOpen}
        onClose={() => {
          setIsCreateOpen(false);
          setIsAiBriefOpen(false);
        }}
        onCreate={handleCreateForm}
        isLoading={isCreatingForm}
        pageName={selectedPage?.page_name}
        pageId={selectedPageId}
        aiOpen={isAiBriefOpen}
        onAiOpenChange={setIsAiBriefOpen}
      />

      <ConfirmModal
        isOpen={isConfirmModalOpen}
        onClose={() => {
          setIsConfirmModalOpen(false);
          setFormIdToDelete(null);
        }}
        onConfirm={onConfirmDelete}
        isLoading={isDisconnecting}
        title="Disconnect Lead Form"
        subtitle="Are you sure you want to disconnect this form? This will stop receiving new leads from this form."
        confirmText="Disconnect"
        variant="danger"
      />

    </div>
  );
};

export default FacebookLeads;
