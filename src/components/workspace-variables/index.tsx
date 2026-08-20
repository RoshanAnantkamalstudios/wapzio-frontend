/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { Badge } from "@/src/elements/ui/badge";
import { Button } from "@/src/elements/ui/button";
import {
  useCreateWorkspaceVariableMutation,
  useDeleteWorkspaceVariableMutation,
  useGetWorkspaceVariablesQuery,
  useUpdateWorkspaceVariableMutation,
  WorkspaceVariable,
} from "@/src/redux/api/workspaceVariableApi";
import { useAppSelector } from "@/src/redux/hooks";
import CommonHeader from "@/src/shared/CommonHeader";
import ConfirmModal from "@/src/shared/ConfirmModal";
import { DataTable } from "@/src/shared/DataTable";
import { Column } from "@/src/types/shared";
import useDebounce from "@/src/utils/hooks/useDebounce";
import { Copy, Edit2, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import Can from "../shared/Can";
import WorkspaceVariableModal from "./WorkspaceVariableModal";

const WorkspaceVariables = () => {
  const [inputValue, setInputValue] = useState("");
  const searchTerm = useDebounce(inputValue, 500);
  const { selectedWorkspace } = useAppSelector((state) => state.workspace);

  const { data: result, isLoading, isFetching, refetch } = useGetWorkspaceVariablesQuery({ search: searchTerm });
  const [createVariable, { isLoading: isCreating }] = useCreateWorkspaceVariableMutation();
  const [updateVariable, { isLoading: isUpdating }] = useUpdateWorkspaceVariableMutation();
  const [deleteVariable, { isLoading: isDeleting }] = useDeleteWorkspaceVariableMutation();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<WorkspaceVariable | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  // Bumped on every open so the modal remounts with fresh fields rather than
  // syncing props into state after the fact.
  const [modalInstance, setModalInstance] = useState(0);

  const openModal = (target: WorkspaceVariable | null) => {
    setEditing(target);
    setModalInstance((current) => current + 1);
    setModalOpen(true);
  };

  const variables: WorkspaceVariable[] = result?.data || [];

  const copyPlaceholder = async (key: string) => {
    const placeholder = `{{ws.${key}}}`;
    try {
      await navigator.clipboard.writeText(placeholder);
      toast.success(`${placeholder} copied`);
    } catch {
      toast.error("Could not copy to the clipboard");
    }
  };

  const columns: Column<WorkspaceVariable>[] = [
    {
      header: "Name",
      cell: (variable) => (
        <div className="space-y-0.5">
          <button
            type="button"
            onClick={() => copyPlaceholder(variable.key)}
            className="group flex items-center gap-1.5 text-slate-700 dark:text-white"
            title="Copy the placeholder"
          >
            <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs font-semibold dark:bg-(--page-body-bg)">
              {`{{ws.${variable.key}}}`}
            </code>
            <Copy size={11} className="text-slate-400 opacity-0 transition-opacity group-hover:opacity-100" />
          </button>
          {variable.description ? <p className="text-[11px] text-slate-500">{variable.description}</p> : null}
        </div>
      ),
    },
    {
      header: "Value",
      cell: (variable) =>
        variable.is_secret ? (
          <span className="text-xs font-semibold tracking-widest text-slate-400">
            {variable.has_value ? "••••••••" : "not set"}
          </span>
        ) : (
          <span className="block max-w-75 truncate text-xs text-slate-600 dark:text-gray-400" title={variable.value || ""}>
            {variable.value || "-"}
          </span>
        ),
    },
    {
      header: "Scope",
      cell: (variable) => (
        <Badge
          variant="outline"
          className="rounded-md border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] text-slate-600 dark:border-(--card-border-color) dark:bg-(--card-color) dark:text-gray-400"
        >
          {variable.scope === "workspace" ? "This workspace" : "All workspaces"}
        </Badge>
      ),
    },
    {
      header: "Type",
      cell: (variable) => (
        <span className={`text-xs font-bold ${variable.is_secret ? "text-amber-600" : "text-slate-500"}`}>
          {variable.is_secret ? "SECRET" : "PLAIN"}
        </span>
      ),
    },
    {
      header: "Action",
      className: "text-center w-[100px]",
      cell: (variable) => (
        <div className="flex items-center justify-center gap-1.5">
          <Can permission="update.workspace_variables">
            <Button
              variant="outline"
              size="icon"
              className="h-10 w-10 rounded-lg border-none text-primary shadow-xs transition-all hover:bg-primary/10 hover:text-primary dark:hover:bg-primary/20"
              onClick={() => openModal(variable)}
            >
              <Edit2 size={13} />
            </Button>
          </Can>
          <Can permission="delete.workspace_variables">
            <Button
              variant="outline"
              size="icon"
              className="h-10 w-10 rounded-lg border-none text-red-600 shadow-xs transition-all hover:bg-red-50 hover:text-red-600 dark:text-red-500 dark:hover:bg-red-900/20"
              onClick={() => setDeleteId(variable._id)}
            >
              <Trash2 size={13} />
            </Button>
          </Can>
        </div>
      ),
    },
  ];

  const handleSave = async (payload: { key: string; value: string; is_secret: boolean; description: string }) => {
    try {
      if (editing) {
        await updateVariable({ id: editing._id, ...payload }).unwrap();
        toast.success("Variable updated");
      } else {
        await createVariable(payload).unwrap();
        toast.success("Variable created");
      }
      setModalOpen(false);
      setEditing(null);
    } catch (error: any) {
      const data = error?.data || {};
      toast.error(data.errors?.[0] || data.message || "Could not save the variable");
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteVariable(deleteId).unwrap();
      toast.success("Variable deleted");
    } catch (error: any) {
      toast.error(error?.data?.message || "Could not delete the variable");
    } finally {
      setDeleteId(null);
    }
  };

  return (
    <div className="space-y-8 bg-(--page-body-bg) p-4 pt-0! sm:p-8 dark:bg-(--dark-body)">
      <CommonHeader
        title="Workspace Variables"
        description={
          selectedWorkspace?.name
            ? `Endpoints and keys that every flow in ${selectedWorkspace.name} can reuse.`
            : "Endpoints and keys that every flow can reuse."
        }
        onSearch={(value: string) => setInputValue(value)}
        searchTerm={inputValue}
        searchPlaceholder="Search variables..."
        onRefresh={() => {
          refetch();
          toast.success("Variables refreshed.");
        }}
        onAddClick={() => openModal(null)}
        addLabel="Add Variable"
        addPermission="create.workspace_variables"
        isLoading={isLoading}
      />

      <div className="mt-8 overflow-hidden rounded-lg border border-slate-200/60 bg-white shadow-sm dark:border-(--card-border-color) dark:bg-(--card-color)">
        <DataTable
          data={variables}
          columns={columns}
          isLoading={isLoading}
          isFetching={isFetching || isDeleting}
          totalCount={variables.length}
          getRowId={(item) => item._id}
          emptyMessage={
            searchTerm
              ? `No variables match "${searchTerm}"`
              : "No variables yet. Add your server address and API key once, then use them in every flow."
          }
          className="rounded-none border-none shadow-none"
        />
      </div>

      <WorkspaceVariableModal
        key={modalInstance}
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditing(null);
        }}
        onSave={handleSave}
        variable={editing}
        isLoading={isCreating || isUpdating}
      />

      <ConfirmModal
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        isLoading={isDeleting}
        title="Delete Variable"
        subtitle="Any flow still using this placeholder will send it unresolved. This cannot be undone."
        confirmText="Delete"
        variant="danger"
      />
    </div>
  );
};

export default WorkspaceVariables;
