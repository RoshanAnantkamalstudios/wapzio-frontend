/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { Badge } from "@/src/elements/ui/badge";
import { Button } from "@/src/elements/ui/button";
import {
  useBulkDeleteCatalogueCollectionsMutation,
  useDeleteCatalogueCollectionMutation,
  useGetCatalogueCollectionsQuery,
} from "@/src/redux/api/catalogueSettingsApi";
import CommonHeader from "@/src/shared/CommonHeader";
import ConfirmModal from "@/src/shared/ConfirmModal";
import { DataTable } from "@/src/shared/DataTable";
import type { CatalogueCollection } from "@/src/types/catalogue";
import type { Column } from "@/src/types/shared";
import useDebounce from "@/src/utils/hooks/useDebounce";
import { AlertTriangle, Edit2, Package, Send, Trash2 } from "lucide-react";
import Image from "next/image";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import CollectionFormModal from "./CollectionFormModal";
import SendCollectionModal from "./SendCollectionModal";

const CollectionsPage = () => {
  const { t } = useTranslation();

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 500);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const [formCollection, setFormCollection] = useState<CatalogueCollection | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [sendCollection, setSendCollection] = useState<CatalogueCollection | null>(null);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);

  const { data, isLoading, isFetching } = useGetCatalogueCollectionsQuery({
    page,
    limit,
    search: debouncedSearch || undefined,
  });

  const [deleteCollection, { isLoading: isDeleting }] = useDeleteCatalogueCollectionMutation();
  const [bulkDelete, { isLoading: isBulkDeleting }] = useBulkDeleteCatalogueCollectionsMutation();

  const collections = data?.data?.collections || [];
  const pagination = data?.data?.pagination;

  const openCreate = () => {
    setFormCollection(null);
    setIsFormOpen(true);
  };

  const openEdit = (collection: CatalogueCollection) => {
    setFormCollection(collection);
    setIsFormOpen(true);
  };

  const handleDelete = async () => {
    if (!itemToDelete) return;
    try {
      if (itemToDelete === "bulk") {
        await bulkDelete({ ids: selectedIds }).unwrap();
        setSelectedIds([]);
      } else {
        await deleteCollection(itemToDelete).unwrap();
      }
      toast.success(t("collection_deleted_success", "Collection deleted"));
      setItemToDelete(null);
    } catch (error: any) {
      toast.error(error?.data?.error || t("collection_delete_failed", "Failed to delete collection"));
    }
  };

  const columns: Column<CatalogueCollection>[] = useMemo(
    () => [
      {
        header: t("collection_column_name", "Collection"),
        accessorKey: "name",
        sortable: true,
        sortKey: "name",
        cell: (row) => (
          <div className="flex flex-col gap-0.5 max-w-64">
            <span className="font-bold text-slate-900 dark:text-slate-100 truncate">{row.name}</span>
            {row.description && <span className="text-[11px] text-slate-500 line-clamp-1">{row.description}</span>}
          </div>
        ),
      },
      {
        header: t("collection_column_products", "Products"),
        cell: (row) => {
          const preview = (row.products || []).slice(0, 4);
          const total = row.product_count ?? row.retailer_ids?.length ?? 0;
          const missing = row.missing_retailer_ids?.length || 0;

          return (
            <div className="flex items-center gap-3">
              <div className="flex -space-x-2">
                {preview.length === 0 ? (
                  <div className="h-8 w-8 rounded-lg bg-slate-100 dark:bg-(--dark-body) flex items-center justify-center">
                    <Package size={14} className="text-slate-300" />
                  </div>
                ) : (
                  preview.map((product) => (
                    <div
                      key={product._id}
                      className="h-8 w-8 rounded-lg overflow-hidden border-2 border-white dark:border-(--card-color) bg-slate-100 dark:bg-(--dark-body) flex items-center justify-center"
                      title={product.name}
                    >
                      {product.image_urls?.[0] ? (
                        <Image src={product.image_urls[0]} alt={product.name} width={32} height={32} className="h-full w-full object-cover" unoptimized />
                      ) : (
                        <Package size={13} className="text-slate-300" />
                      )}
                    </div>
                  ))
                )}
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-bold text-slate-700 dark:text-slate-200">
                  {t("collection_product_count", "{{count}} products", { count: total })}
                </span>
                {missing > 0 && (
                  <span className="flex items-center gap-1 text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                    <AlertTriangle size={11} />
                    {t("collection_missing_products", "{{count}} not in catalogue", { count: missing })}
                  </span>
                )}
              </div>
            </div>
          );
        },
      },
      {
        header: t("column_header_status", "Status"),
        accessorKey: "is_active",
        cell: (row) => (
          <Badge
            variant="outline"
            className={`border-none px-2.5 py-1 text-[11px] font-bold ${row.is_active ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400" : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"}`}
          >
            {row.is_active ? t("active", "Active") : t("inactive", "Inactive")}
          </Badge>
        ),
      },
      {
        header: t("column_header_actions", "Actions"),
        cell: (row) => (
          <div className="flex items-center justify-end gap-1 pr-2">
            <Button
              size="icon"
              variant="ghost"
              title={t("send_collection", "Send to a contact")}
              onClick={() => setSendCollection(row)}
              className="w-10 h-10 border-none text-primary hover:bg-primary/10 dark:bg-(--page-body-bg) rounded-lg transition-all shadow-xs"
            >
              <Send size={14} />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              title={t("edit", "Edit")}
              onClick={() => openEdit(row)}
              className="w-10 h-10 border-none text-primary hover:bg-primary/10 dark:bg-(--page-body-bg) rounded-lg transition-all shadow-xs"
            >
              <Edit2 size={14} />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              title={t("delete", "Delete")}
              onClick={() => setItemToDelete(row._id)}
              className="w-10 h-10 border-none text-red-600 dark:text-red-500 hover:bg-red-50 dark:bg-(--page-body-bg) dark:hover:bg-red-900/20 rounded-lg transition-all shadow-xs"
            >
              <Trash2 size={14} />
            </Button>
          </div>
        ),
        className: "w-36",
      },
    ],
    [t],
  );

  return (
    <div className="p-4 sm:p-8 space-y-6 pt-0! bg-(--page-body-bg) dark:bg-(--dark-body)">
      <CommonHeader
        title={t("collections_page_title", "Collections")}
        description={t(
          "collections_page_description",
          "Group catalogue products into sections customers can browse inside WhatsApp.",
        )}
        searchTerm={search}
        onSearch={(value: string) => {
          setSearch(value);
          setPage(1);
        }}
        searchPlaceholder={t("search_collections_placeholder", "Search collections...")}
        onAddClick={openCreate}
        addLabel={t("add_collection", "New Collection")}
        addPermission="create.catalogue_collections"
        isLoading={isLoading || isFetching}
        onBulkDelete={selectedIds.length > 0 ? () => setItemToDelete("bulk") : undefined}
        selectedCount={selectedIds.length}
      />

      <DataTable<CatalogueCollection>
        data={collections}
        columns={columns}
        isLoading={isLoading}
        isFetching={isFetching}
        emptyMessage={t(
          "no_collections_empty",
          "No collections yet. Create one to send a browsable group of products in WhatsApp.",
        )}
        enableSelection
        selectedIds={selectedIds}
        onSelectionChange={setSelectedIds}
        getRowId={(item) => item._id}
        totalCount={pagination?.totalItems}
        page={page}
        limit={limit}
        onPageChange={setPage}
        onLimitChange={(value) => {
          setLimit(value);
          setPage(1);
        }}
        actionPermission={["update.catalogue_collections"]}
      />

      <CollectionFormModal isOpen={isFormOpen} onClose={() => setIsFormOpen(false)} collection={formCollection} />

      <SendCollectionModal
        isOpen={!!sendCollection}
        onClose={() => setSendCollection(null)}
        collection={sendCollection}
      />

      <ConfirmModal
        isOpen={!!itemToDelete}
        onClose={() => setItemToDelete(null)}
        onConfirm={handleDelete}
        isLoading={isDeleting || isBulkDeleting}
        title={
          itemToDelete === "bulk"
            ? t("bulk_delete_collections_title", "Delete selected collections?")
            : t("delete_collection_title", "Delete this collection?")
        }
        subtitle={t(
          "delete_collection_subtitle",
          "The products stay in your catalogue — only the grouping is removed. This cannot be undone.",
        )}
      />
    </div>
  );
};

export default CollectionsPage;
