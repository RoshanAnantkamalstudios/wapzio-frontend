"use client";

import { ROUTES } from "@/src/constants";
import { Badge } from "@/src/elements/ui/badge";
import { Button } from "@/src/elements/ui/button";
import { useDeleteProductFromCatalogMutation, useGetProductsFromCatalogQuery } from "@/src/redux/api/catalogueApi";
import { useAppDispatch } from "@/src/redux/hooks";
import { setEditingProduct } from "@/src/redux/reducers/catalogueSlice";
import CommonHeader from "@/src/shared/CommonHeader";
import ConfirmModal from "@/src/shared/ConfirmModal";
import { DataTable } from "@/src/shared/DataTable";
import { Product } from "@/src/types/components/catalogue";
import { Column } from "@/src/types/shared";
import useDebounce from "@/src/utils/hooks/useDebounce";
import { AlertTriangle, Edit2, EyeOff, Package, Trash2 } from "lucide-react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

const ManageProducts = () => {
  const { t } = useTranslation();
  const router = useRouter();
  const searchParams = useSearchParams();
  const catalogId = searchParams.get("catalog_id");

  const [searchTerm, setSearchTerm] = useState("");
  const debouncedSearchTerm = useDebounce(searchTerm, 500);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [deleteProductInfo, setDeleteProductInfo] = useState<{ id: string; name: string } | null>(null);

  const {
    data: productsResult,
    isLoading,
    refetch,
    isFetching,
    error: queryError,
  } = useGetProductsFromCatalogQuery(
    {
      catalog_id: catalogId!,
      page,
      limit,
      search: debouncedSearchTerm,
    },
    { skip: !catalogId }
  );

  const dispatch = useAppDispatch();

  // Handle query error
  useEffect(() => {
    if (queryError) {
      const err = queryError as { data?: { message?: string }; message?: string };
      toast.error(err?.data?.message || err?.message || t("fetch_failed"));
    }
  }, [queryError, t]);

  const [deleteProduct, { isLoading: isDeleting }] = useDeleteProductFromCatalogMutation();

  const products: Product[] = productsResult?.data?.products || [];
  // The backend sends `totalItems`; reading `total` made this 0 on every response, so
  // the table footer rendered "Showing to of results" with the numbers missing and the
  // pager never offered a second page.
  const totalCount = productsResult?.data?.pagination?.totalItems || 0;
  const refreshError = productsResult?.data?.refresh_error || null;

  // Counted over the current page only, which is what the table shows — claiming a
  // catalogue-wide number from one page of rows would be a guess.
  const hiddenOnWhatsapp = products.filter((product) => product.shows_on_whatsapp === false);

  const columns: Column<Product>[] = [
    {
      header: t("product_details"),
      accessorKey: "name",
      cell: (row) => (
        <div className="flex items-center gap-4 py-1">
          <div className="relative group/img h-12 w-12 min-w-12 rounded-lg overflow-hidden border border-slate-100 bg-slate-50 dark:border-(--card-border-color) flex items-center justify-center transition-transform hover:scale-105">
            {row.image_urls?.[0] ? <Image src={row.image_urls[0]} alt={row.name} className="h-full w-full object-cover" width={100} height={100} unoptimized /> : <Package size={22} className="text-slate-300" />}
            <div className="absolute inset-0 bg-black/5 group-hover/img:bg-transparent transition-colors" />
          </div>
          <div className="flex flex-col gap-0.5 max-w-50 sm:max-w-75">
            <span className="font-bold text-slate-900 dark:text-slate-100 truncate">{row.name}</span>
            <span className="text-[11px] text-slate-500 line-clamp-1">{row.description || t("no_description_provided")}</span>
          </div>
        </div>
      ),
    },
    {
      header: t("pricing"),
      accessorKey: "price",
      cell: (row) => (
        <div className="flex flex-col">
          <span className="font-bold text-slate-900 dark:text-emerald-400">{typeof row.price === "string" ? row.price : `${row.currency} ${(row.price / 100).toLocaleString(undefined, { minimumFractionDigits: 2 })}`}</span>
          {row.sale_price && Number(row.sale_price) < Number(row.price) && <span className="text-[10px] text-slate-400 line-through">{typeof row.sale_price === "string" ? row.sale_price : `${row.currency} ${(row.sale_price / 100).toLocaleString()}`}</span>}
        </div>
      ),
    },
    {
      header: t("status"),
      accessorKey: "availability",
      cell: (row) => (
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <div className={`h-1.5 w-1.5 rounded-full ${row.availability === "in stock" ? "bg-emerald-500 animate-pulse" : "bg-slate-300"}`} />
            <Badge variant="outline" className={`capitalize text-[10px] font-bold border-none px-2 py-0 h-5 ${row.availability === "in stock" ? "bg-emerald-50 text-primary dark:bg-emerald-900/20 dark:text-emerald-400" : "bg-slate-100 text-slate-600 dark:bg-(--dark-body) dark:text-gray-500"}`}>
              {row.availability}
            </Badge>
          </div>

          {/* "In stock" says nothing about whether WhatsApp will show the item. Without
              this the page claimed five sellable products while the phone showed one. */}
          {row.shows_on_whatsapp === false && (
            <div className="flex items-start gap-1 max-w-45" title={row.whatsapp_visibility_reason || undefined}>
              <EyeOff size={11} className="mt-0.5 min-w-3 text-amber-500" />
              <span className="text-[10px] font-semibold text-amber-600 dark:text-amber-400 leading-tight line-clamp-2">{row.whatsapp_visibility_reason || t("not_visible_on_whatsapp")}</span>
            </div>
          )}
        </div>
      ),
    },
    {
      header: t("retailer_id_label"),
      accessorKey: "retailer_id",
      cell: (row) => <code className="text-[10px] font-mono bg-slate-100 dark:bg-(--dark-body) px-2 py-1 rounded text-slate-500 dark:text-gray-500 uppercase tracking-tighter">{row.retailer_id}</code>,
    },
    {
      header: t("actions"),
      cell: (row) => (
        <div className="flex justify-end gap-2 pr-2">
          <Button
            variant="ghost"
            size="sm"
            className="h-9 w-9 p-0 rounded-lg bg-slate-50 hover:bg-primary/10 text-slate-400 dark:bg-(--table-hover) dark:border-none hover:text-primary transition-all duration-300 border border-slate-100/50"
            onClick={() => {
              dispatch(setEditingProduct(row));
              router.push(`${ROUTES.CataloguesManageEdit}/${row.product_external_id}?catalog_id=${catalogId}`);
            }}
            title={t("edit_product")}
          >
            <Edit2 size={16} />
          </Button>
          <Button variant="ghost" size="sm" className="h-9 w-9 p-0 rounded-lg bg-red-50/50 hover:bg-red-500 text-red-400 hover:text-white transition-all duration-300 border border-red-100/30 dark:hover:bg-red-900/20 dark:bg-red-900/10 dark:border-none" onClick={() => setDeleteProductInfo({ id: row.product_external_id, name: row.name })} title={t("delete_product")}>
            <Trash2 size={16} />
          </Button>
        </div>
      ),
    },
  ];

  const handleDelete = async () => {
    if (deleteProductInfo && catalogId) {
      try {
        await deleteProduct({
          catalog_id: catalogId,
          product_id: deleteProductInfo.id,
        }).unwrap();
        toast.success(t("product_deleted_success"));
        setDeleteProductInfo(null);
      } catch (error: unknown) {
        const fetchError = error as { data?: { message?: string } };
        toast.error(fetchError?.data?.message || t("product_delete_failed"));
      }
    }
  };

  const handleSearch = (value: string) => {
    setSearchTerm(value);
    setPage(1);
  };

  const handleRefresh = () => {
    refetch();
    toast.success(t("products_refreshed"));
  };

  if (!catalogId) {
    return (
      <div className="p-8 text-center py-20">
        <h3 className="text-lg font-semibold">{t("no_catalogue_selected")}</h3>
        <p className="text-gray-500">{t("no_catalogue_selected_desc")}</p>
        <Button onClick={() => router.push(ROUTES.Catalogues)} className="mt-4">
          {t("back_to_catalogue")}
        </Button>
      </div>
    );
  }

  return (
    <div className="sm:p-8 p-4 space-y-8">
      <CommonHeader
        title={t("manage_products")}
        description={t("manage_products_desc")}
        onSearch={handleSearch}
        searchTerm={searchTerm}
        searchPlaceholder={t("search_products_placeholder")}
        onRefresh={handleRefresh}
        onAddClick={() => {
          router.push(`${ROUTES.CataloguesManageAdd}?catalog_id=${catalogId}`);
        }}
        addLabel={t("add_product")}
        isLoading={isLoading}
        backBtn
      />

      {/* A refused refresh used to take the whole page down with a 500. It is now
          best-effort, but showing the saved rows silently would let a dead sync
          masquerade as live data — so say it, without blocking the table. */}
      {refreshError && (
        <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 dark:border-amber-900/40 dark:bg-amber-900/10">
          <AlertTriangle size={16} className="mt-0.5 min-w-4 text-amber-500" />
          <div className="flex flex-col gap-0.5">
            <span className="text-xs font-bold text-amber-800 dark:text-amber-300">{t("showing_saved_products")}</span>
            <span className="text-[11px] text-amber-700 dark:text-amber-400/80">{refreshError}</span>
          </div>
        </div>
      )}

      {hiddenOnWhatsapp.length > 0 && (
        <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 dark:border-amber-900/40 dark:bg-amber-900/10">
          <EyeOff size={16} className="mt-0.5 min-w-4 text-amber-500" />
          <div className="flex flex-col gap-0.5">
            <span className="text-xs font-bold text-amber-800 dark:text-amber-300">{t("products_hidden_on_whatsapp", { count: hiddenOnWhatsapp.length })}</span>
            <span className="text-[11px] text-amber-700 dark:text-amber-400/80">{t("products_hidden_on_whatsapp_desc")}</span>
          </div>
        </div>
      )}

      <div className="bg-white rounded-lg border border-gray-100 shadow-sm overflow-hidden dark:bg-(--card-color) dark:border-(--card-border-color)">
        <DataTable data={products} columns={columns} isLoading={isLoading} isFetching={isFetching} totalCount={totalCount} page={page} limit={limit} onPageChange={setPage} onLimitChange={setLimit} getRowId={(item) => item._id} emptyMessage={searchTerm ? t("no_products_found_matching", { searchTerm }) : t("no_products_desc")} className="border-none shadow-none rounded-none" />
      </div>

      <ConfirmModal isOpen={!!deleteProductInfo} onClose={() => setDeleteProductInfo(null)} onConfirm={handleDelete} isLoading={isDeleting} title={t("delete_product")} subtitle={t("delete_product_desc", { name: deleteProductInfo?.name })} confirmText={t("delete")} variant="danger" />
    </div>
  );
};

export default ManageProducts;
