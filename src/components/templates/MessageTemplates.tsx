/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { ROUTES } from "@/src/constants";
import { Badge } from "@/src/elements/ui/badge";
import { Button } from "@/src/elements/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/src/elements/ui/select";
import {
  useBulkDeleteTemplatesMutation,
  useDeleteTemplateMutation,
  useGetTemplatesQuery,
  usePublishTemplateMutation,
  useSyncTemplatesStatusMutation,
} from "@/src/redux/api/templateApi";
import { useGetConnectionsQuery } from "@/src/redux/api/whatsappApi";
import { usePermissions } from "@/src/hooks/usePermissions";
import CommonHeader from "@/src/shared/CommonHeader";
import ConfirmModal from "@/src/shared/ConfirmModal";
import { Checkbox } from "@/src/elements/ui/checkbox";
import { Template } from "@/src/types/components";
import { MessageTemplatesProps } from "@/src/types/components/template";
import { WABAConnection } from "@/src/types/whatsapp";
import { Database, Loader2, Settings2, Plus, Sparkles, Trash2, X } from "lucide-react";
import AiAgentPanel from "@/src/components/bot-flow/AiAgentPanel";
import { TemplateSettingsModal } from "./list/TemplateSettingsModal";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { DeleteTemplateModal } from "./list/DeleteTemplateModal";
import { SyncTemplateModal } from "./list/SyncTemplateModal";
import { TemplateCard } from "./list/TemplateCard";
import TemplateRejectionModal from "./list/TemplateRejectionModal";
import { TemplatePreviewModal } from "./list/TemplatePreviewModal";

const getPlatformColor = (platform?: string) => {
  switch (platform) {
    case "telegram":
      return "#229ED9";
    case "facebook":
      return "#1877F2";
    case "instagram":
      return "#E1306C";
    case "whatsapp":
      return "var(--primary)";
    default:
      return "var(--primary)";
  }
};

const MessageTemplates = ({
  wabaId,
  statusFilter: statusFilterProp,
  onToggleSidebar,
  platform = "whatsapp",
  templateType,
  title,
  description,
  backHref,
}: MessageTemplatesProps) => {
  const { t } = useTranslation();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all-categories");
  const [isSyncModalOpen, setIsSyncModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  // The conversational builder. Separate from the existing AI template
  // generator: this one checks what the account already has, drafts, and asks
  // before anything reaches Meta.
  const [isAgentOpen, setIsAgentOpen] = useState(false);

  const isWhatsApp = platform === "whatsapp";

  const { data: connectionsResponse } = useGetConnectionsQuery(
    { limit: 100 },
    { skip: !isWhatsApp },
  );
  const connections: WABAConnection[] = connectionsResponse?.data || [];

  const [syncTemplatesStatus, { isLoading: isSyncingStatus }] =
    useSyncTemplatesStatusMutation();
  const [deleteTemplate, { isLoading: isDeleting }] =
    useDeleteTemplateMutation();
  const [bulkDeleteTemplates, { isLoading: isBulkDeleting }] =
    useBulkDeleteTemplatesMutation();
  const [publishTemplate, { isLoading: isPublishing }] =
    usePublishTemplateMutation();
  const { hasPermission } = usePermissions();
  const canDelete = hasPermission("delete.template");

  const resolvedStatus =
    statusFilterProp && statusFilterProp !== "all"
      ? statusFilterProp
      : undefined;

  const {
    data: response,
    isLoading,
    refetch,
  } = useGetTemplatesQuery({
    waba_id: wabaId,
    platform: platform,
    search: searchQuery || undefined,
    category: categoryFilter === "all-categories" ? undefined : categoryFilter,
    status: resolvedStatus,
    template_type: templateType || undefined,
  });
  const [deleteTemplateId, setDeleteTemplateId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isBulkDeleteOpen, setIsBulkDeleteOpen] = useState(false);

  const templates: Template[] = response?.data || [];

  const templateToDelete = templates.find((t) => t._id === deleteTemplateId) || null;

  /*
   * The selection is intersected with what is currently on screen rather than pruned in
   * state. A search or category change swaps the visible set, and deleting ids the user
   * can no longer see is exactly the kind of surprise this screen already had enough of.
   * Ids that scroll back into view come back selected, which is what people expect.
   */
  const selectedTemplates = templates.filter((t) => selectedIds.includes(t._id));
  const visibleSelectedIds = selectedTemplates.map((t) => t._id);

  const allVisibleSelected =
    templates.length > 0 && visibleSelectedIds.length === templates.length;

  const toggleSelect = (id: string) =>
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id],
    );

  const toggleSelectAll = () =>
    setSelectedIds(allVisibleSelected ? [] : templates.map((t) => t._id));

  const handleRefresh = async () => {
    refetch();
    toast.success("Templates refresh successfully");
  };

  const handleSync = async () => {
    setIsSyncModalOpen(true);
  };

  const handleSyncStatus = async () => {
    try {
      await syncTemplatesStatus({ waba_id: wabaId }).unwrap();
      toast.success("Templates status synced successfully");
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to sync templates status");
    }
  };

  const handleConfirmDelete = async (deleteFromMeta: boolean) => {
    if (!deleteTemplateId || !templateToDelete) return;
    try {
      const response = await deleteTemplate({
        id: deleteTemplateId,
        delete_from_meta: deleteFromMeta,
        // The backend refuses a bare boolean; echoing the name is what arms the
        // irreversible Meta-side delete.
        ...(deleteFromMeta
          ? { confirm_meta_deletion: templateToDelete.template_name }
          : {}),
      }).unwrap();
      toast.success(response.message || "Template deleted successfully");
      setDeleteTemplateId(null);
      setSelectedIds((prev) => prev.filter((id) => id !== deleteTemplateId));
    } catch (error: any) {
      toast.error(
        error?.data?.message || error?.data?.error || "Failed to delete template",
      );
      setDeleteTemplateId(null);
    }
  };

  const handleConfirmBulkDelete = async (deleteFromMeta: boolean) => {
    if (visibleSelectedIds.length === 0) return;
    try {
      const response = await bulkDeleteTemplates({
        template_ids: visibleSelectedIds,
        delete_from_meta: deleteFromMeta,
        ...(deleteFromMeta ? { confirm_meta_deletion: "DELETE" } : {}),
      }).unwrap();

      // Partial failures come back 200 with a per-template breakdown — say so instead of
      // reporting a clean success the user would only disprove on the next Sync.
      const failedCount = response?.data?.failed_count ?? 0;
      if (failedCount > 0) {
        toast.warning(response.message || `${failedCount} templates could not be deleted`);
      } else {
        toast.success(response.message || "Templates deleted successfully");
      }
      setIsBulkDeleteOpen(false);
      setSelectedIds([]);
    } catch (error: any) {
      toast.error(
        error?.data?.message || error?.data?.error || "Failed to delete templates",
      );
    }
  };

  const [publishTemplateId, setPublishTemplateId] = useState<string | null>(
    null,
  );

  const handleConfirmPublish = async () => {
    if (!publishTemplateId) return;
    try {
      const response = await publishTemplate(publishTemplateId).unwrap();
      toast.success(response.message || "Template published successfully");
      setPublishTemplateId(null);
    } catch (error: any) {
      console.error("Publish error:", error);
      toast.error(
        error?.data?.message ||
          error?.data?.error ||
          error?.error ||
          "Failed to publish template",
      );
      setPublishTemplateId(null);
    }
  };

  const getStatusBadge = (status: string) => {
    const s = status?.toUpperCase();
    switch (s) {
      case "APPROVED":
        return (
          <Badge className="bg-light-primary text-primary border-[var(--primary-opacity-20)] dark:border-primary dark:bg-transparent hover:bg-light-primary px-2 py-0.5 text-[10px] font-bold">
            APPROVED
          </Badge>
        );
      case "PENDING":
        return (
          <Badge className="bg-amber-50 dark:bg-(--card-color)! dark:border-(--card-border-color) text-amber-600 border-amber-100 hover:bg-amber-50 px-2 py-0.5 text-[10px] font-bold">
            PENDING
          </Badge>
        );
      case "REJECTED":
        return (
          <Badge className="bg-rose-50 text-rose-600 border-rose-100 dark:bg-(--card-color)! dark:border-(--card-border-color) hover:bg-rose-50 px-2 py-0.5 text-[10px] font-bold">
            REJECTED
          </Badge>
        );
      default:
        return (
          <Badge className="bg-slate-50 dark:bg-(--page-body-bg) dark:border-(--card-border-color) text-slate-600 border-slate-100 hover:bg-slate-50 px-2 py-0.5 text-[10px] font-bold">
            {s || "DRAFT"}
          </Badge>
        );
    }
  };

  const [previewTemplate, setPreviewTemplate] = useState<Template | null>(null);
  // Which rejected template's reason is open. Editing by hand is untouched —
  // this dialog only explains the rejection and offers an AI rewrite.
  const [rejectedTemplate, setRejectedTemplate] = useState<Template | null>(null);

  const currentWaba = connections.find((c) => c.id === wabaId);

  const WabaDisplay = isWhatsApp ? (
    <div className="flex items-center gap-3 px-4 py-2 bg-white/50 dark:bg-(--card-color) border border-slate-200 dark:border-(--card-border-color) rounded-lg shadow-xs">
      <div className="p-1.5 bg-primary/10 rounded-md">
        <Database className="w-4 h-4 text-primary" />
      </div>
      <div className="flex flex-col">
        <span className="text-[10px] font-bold text-slate-400 dark:text-gray-500 uppercase tracking-wider leading-none mb-0.5">
          Connected WABA ID
        </span>
        <span className="text-sm font-semibold text-slate-700 dark:text-amber-50 leading-tight">
          {currentWaba?.whatsapp_business_account_id}
        </span>
      </div>
    </div>
  ) : null;

  return (
    /* No fixed height below lg — the screen grows and the dashboard's own scroll area
       takes it. h-screen here (100vh, inside a pane that is already shorter than the
       viewport) is what cut the bottom of the template list off on a phone. */
    <div className="p-4 pt-0! sm:p-6 space-y-6 sm:space-y-8 flex flex-col min-w-0 lg:h-full lg:overflow-hidden">
      <CommonHeader
        backBtn={true}
        onBack={() => router.push(backHref || ROUTES.MessageTemplates)}
        title={title || t("templates_page_title")}
        titleColor={getPlatformColor(platform)}
        description={description || t("templates_page_description")}
        featureKey="template_bots_used"
        onRefresh={handleRefresh}
        onSync={isWhatsApp ? handleSync : undefined}
        onSyncStatus={isWhatsApp ? handleSyncStatus : undefined}
        syncStatusPermission="create.template"
        isLoading={isLoading}
        isSyncingStatus={isSyncingStatus}
        onSearch={setSearchQuery}
        searchTerm={searchQuery}
        searchPlaceholder="Search templates..."
        rightContent={
          <div className="flex items-center flex-col sm:flex-row gap-3">
            {WabaDisplay}
            {/* Reachable here too: a WhatsApp-only account is redirected straight to
                this page and never sees the channel selection screen. */}
            <Button
              variant="outline"
              onClick={() => setIsAgentOpen(true)}
              title="Describe the message you want and it drafts the template"
              className="flex items-center gap-2.5 px-4.5 h-12 rounded-lg font-semibold bg-white dark:bg-(--card-color) border-[var(--primary-opacity-30)] dark:border-primary/20 text-primary transition-all shadow-xs hover:bg-light-primary dark:hover:bg-primary-darker/20 text-sm"
            >
              <Sparkles className="w-5 h-5" />
              <span>Ask the builder</span>
            </Button>
            <Button
              variant="outline"
              onClick={() => setIsSettingsModalOpen(true)}
              title="Template Settings"
              className="flex items-center gap-2.5 px-4.5 h-12 rounded-lg font-semibold bg-white dark:bg-(--card-color) border-slate-200 dark:border-(--card-border-color) text-slate-600 dark:text-gray-400 transition-all shadow-xs hover:bg-slate-50 dark:hover:bg-(--table-hover) text-sm"
            >
              <Settings2 className="w-5 h-5 text-slate-400 dark:text-amber-50" />
              <span>Template Setting</span>
            </Button>
            <Button variant="unstyled"
              onClick={() =>
                router.push(
                  `${ROUTES.MessageTemplates}/${wabaId}/create?platform=${platform}`,
                )
              }
              className="flex items-center gap-2.5 px-4.5 h-12 rounded-lg font-bold text-white cursor-pointer transition-all hover:opacity-90 active:scale-95 shadow-sm text-sm"
              style={{ backgroundColor: getPlatformColor(platform) }}
            >
              <Plus className="w-4 h-4 text-white" />
              <span>{t("create_new_template")}</span>
            </Button>
          </div>
        }
        onToggleSidebar={onToggleSidebar}
      >
        <div className="flex gap-2 flex-wrap">
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="h-11 py-5 border-slate-200 dark:border-(--card-border-color) rounded-lg w-40 bg-white/50 dark:bg-(--card-color) transition-all">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent className="rounded-lg border-slate-200/60 shadow-xl dark:bg-(--page-body-bg) dark:border-(--card-border-color)">
              <SelectItem value="all-categories">All Categories</SelectItem>
              <SelectItem value="MARKETING">Marketing</SelectItem>
              <SelectItem value="UTILITY">Utility</SelectItem>
              <SelectItem value="AUTHENTICATION">Authentication</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CommonHeader>

      <div className="px-1 pb-10 lg:flex-1 lg:min-h-0 lg:overflow-y-auto custom-scrollbar">
        {/*
          Lives inside the scroll area, not between the header and it. As a sibling in
          the outer flex column it was laid out against a flex-1 scroll pane and its
          buttons ended up painted over the first row of cards.

          Sticky only from lg up, where this div is the scrolling ancestor. Below lg the
          page scrolls as a whole and CommonHeader already owns `sticky top-0`, so a
          second sticky row at the same offset would sit on top of it.
        */}
        {canDelete && templates.length > 0 && !isLoading && (
          <div className="lg:sticky lg:top-0 z-20 -mx-1 mb-4 px-1 pb-3 bg-(--page-body-bg) flex flex-wrap items-center gap-x-3 gap-y-2">
            <label className="flex items-center gap-2.5 cursor-pointer select-none">
              <Checkbox
                checked={allVisibleSelected}
                onCheckedChange={toggleSelectAll}
                aria-label="Select all templates"
                className="w-4.5 h-4.5"
              />
              <span className="text-[12px] font-semibold text-slate-500 dark:text-gray-400 whitespace-nowrap">
                {allVisibleSelected ? "Clear selection" : `Select all (${templates.length})`}
              </span>
            </label>

            {visibleSelectedIds.length > 0 && (
              <>
                <span className="text-[12px] font-bold text-primary whitespace-nowrap">
                  {visibleSelectedIds.length} selected
                </span>
                <Button
                  variant="unstyled"
                  onClick={() => setIsBulkDeleteOpen(true)}
                  className="flex items-center gap-2 h-9 px-4 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold text-[12px] whitespace-nowrap transition-all active:scale-95 shadow-sm"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete selected
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => setSelectedIds([])}
                  className="flex items-center gap-1.5 h-9 px-3 rounded-lg text-[12px] font-semibold whitespace-nowrap text-slate-500 dark:text-gray-400"
                >
                  <X className="w-3.5 h-3.5" />
                  Cancel
                </Button>
              </>
            )}
          </div>
        )}

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-32 gap-3">
            <Loader2 className="w-10 h-10 animate-spin text-primary" />
            <p className="text-sm text-slate-500 font-medium tracking-wide">
              Fetching templates...
            </p>
          </div>
        ) : templates.length === 0 ? (
          <div className="text-center py-32 bg-white/50 dark:bg-(--card-color) rounded-lg border border-dashed border-slate-200 dark:border-(--card-border-color)">
            <p className="text-sm text-slate-500 dark:text-amber-50">
              No templates found matching your criteria
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6 pb-4">
            {templates.map((template) => (
              <TemplateCard
                key={template._id}
                template={template}
                onSelect={(t) => setPreviewTemplate(t)}
                onPreview={(t) => setPreviewTemplate(t)}
                onEdit={(id) =>
                  router.push(
                    `${ROUTES.MessageTemplates}/${wabaId}/edit/${id}?platform=${platform}`,
                  )
                }
                onDelete={(id) => setDeleteTemplateId(id)}
                onPublish={(id) => setPublishTemplateId(id)}
                onWhyRejected={(tpl) => setRejectedTemplate(tpl)}
                getStatusBadge={getStatusBadge}
                selectable={canDelete}
                selected={selectedIds.includes(template._id)}
                selectionMode={visibleSelectedIds.length > 0}
                onToggleSelect={toggleSelect}
              />
            ))}
          </div>
        )}
      </div>

      <TemplatePreviewModal
        isOpen={!!previewTemplate}
        onClose={() => setPreviewTemplate(null)}
        template={previewTemplate}
      />

      {/* Mounted only while open, so a previous AI rewrite is never shown
          against a different template. */}
      {rejectedTemplate && (
        <TemplateRejectionModal
          template={rejectedTemplate}
          wabaId={wabaId}
          platform={platform}
          onClose={() => setRejectedTemplate(null)}
        />
      )}

      {/* Mounted only while open so the Meta tick and typed confirmation start clean. */}
      {templateToDelete && (
        <DeleteTemplateModal
          isOpen
          onClose={() => setDeleteTemplateId(null)}
          onConfirm={handleConfirmDelete}
          isLoading={isDeleting}
          templates={[templateToDelete]}
        />
      )}

      {isBulkDeleteOpen && selectedTemplates.length > 0 && (
        <DeleteTemplateModal
          isOpen
          onClose={() => setIsBulkDeleteOpen(false)}
          onConfirm={handleConfirmBulkDelete}
          isLoading={isBulkDeleting}
          templates={selectedTemplates}
        />
      )}

      <ConfirmModal
        isOpen={!!publishTemplateId}
        onClose={() => setPublishTemplateId(null)}
        onConfirm={handleConfirmPublish}
        isLoading={isPublishing}
        title="Publish Template"
        subtitle="Are you sure you want to publish this draft? This will submit it for approval if required."
        confirmText="Yes, publish it"
        variant="primary"
      />

      <SyncTemplateModal
        isOpen={isSyncModalOpen}
        onClose={() => setIsSyncModalOpen(false)}
        wabaId={wabaId}
        onSuccess={() => refetch()}
      />

      <AiAgentPanel
        isOpen={isAgentOpen}
        onClose={() => setIsAgentOpen(false)}
        subject="template"
        onFlowDrafted={() => handleRefresh()}
      />
      <TemplateSettingsModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
      />
    </div>
  );
};

export default MessageTemplates;
