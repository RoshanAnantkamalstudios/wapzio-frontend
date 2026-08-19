import { AvailableCatalogue, Catalogue, CatalogueConnection, Pagination, Product } from "@/src/types/components/catalogue";
import { baseApi } from "./baseApi";

export const catalogueApi = baseApi.enhanceEndpoints({ addTagTypes: ["Catalogue", "Product", "CatalogueConnection"] }).injectEndpoints({
  endpoints: (builder) => ({
    getWABACatalogs: builder.query<{ success: boolean; data: { data: AvailableCatalogue[]; paging?: { cursors: { before: string; after: string } } } }, { waba_id: string }>({
      query: ({ waba_id }) => `/catalogue/waba/${waba_id}/catalogs`,
      providesTags: ["Catalogue"],
    }),
    // The stored outcome of the last sync. Polled while one runs, so the page can show
    // a spinner and then explain itself without calling Meta at render time.
    getCatalogueConnection: builder.query<{ success: boolean; data: CatalogueConnection }, { waba_id: string }>({
      query: ({ waba_id }) => `/catalogue/waba/${waba_id}/connection`,
      providesTags: ["CatalogueConnection"],
    }),
    syncCatalogs: builder.mutation<
      { success: boolean; message: string; data?: { synced_count?: number; source_errors?: string[]; product_count_errors?: string[]; status?: string; sync_in_progress?: boolean; queued?: boolean } },
      { waba_id: string }
    >({
      query: ({ waba_id }) => ({
        url: `/catalogue/waba/${waba_id}/sync-catalogs`,
        method: "POST",
      }),
      invalidatesTags: ["Catalogue", "CatalogueConnection"],
    }),
    // Local removal: clears the catalogue and its products from Wapzio without
    // touching Commerce Manager. The echoed id is the backend's confirmation guard.
    deleteCatalog: builder.mutation<{ success: boolean; message: string }, { catalog_db_id: string }>({
      query: ({ catalog_db_id }) => ({
        url: `/catalogue/catalog/${catalog_db_id}`,
        method: "DELETE",
        body: { confirm_local_removal: catalog_db_id },
      }),
      invalidatesTags: ["Catalogue", "Product"],
    }),
    linkCatalogToWABA: builder.mutation<{ success: boolean; message: string; data: Catalogue }, { waba_id: string; catalog_id: string }>({
      query: (data) => ({
        url: "/catalogue/link-catalog",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Catalogue"],
    }),
    getLinkedCatalogs: builder.query<{ success: boolean; data: { catalogs: Catalogue[]; pagination: Pagination } }, { waba_id: string; search?: string; page?: number; limit?: number }>({
      query: ({ waba_id, ...params }) => ({
        url: `/catalogue/waba/${waba_id}/linked-catalogs`,
        params,
      }),
      providesTags: ["Catalogue"],
    }),
    getProductsFromCatalog: builder.query<{ success: boolean; data: { products: Product[]; pagination: Pagination; refresh_error?: string | null } }, { catalog_id: string; search?: string; page?: number; limit?: number }>({
      query: ({ catalog_id, ...params }) => ({
        url: `/catalogue/catalog/${catalog_id}/products`,
        params,
      }),
      providesTags: ["Product"],
    }),
    createProductInCatalog: builder.mutation<{ success: boolean; message: string; data: Product }, { catalog_id: string; data: Partial<Product> }>({
      query: ({ catalog_id, data }) => ({
        url: `/catalogue/catalog/${catalog_id}/products`,
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Product"],
    }),
    updateProductInCatalog: builder.mutation<{ success: boolean; message: string; data: Product }, { catalog_id: string; product_id: string; data: Partial<Product> }>({
      query: ({ catalog_id, product_id, data }) => ({
        url: `/catalogue/catalog/${catalog_id}/products/${product_id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Product"],
    }),
    deleteProductFromCatalog: builder.mutation<{ success: boolean; message: string; data: { id: string } }, { catalog_id: string; product_id: string }>({
      query: ({ catalog_id, product_id }) => ({
        url: `/catalogue/catalog/${catalog_id}/products/${product_id}`,
        method: "DELETE",
        // The backend deletes the product at Meta and demands this echo as explicit
        // confirmation. Sent only after the user passes the ConfirmModal in ManageProducts.
        body: { confirm_meta_deletion: product_id },
      }),
      invalidatesTags: ["Product"],
    }),
    getUserProducts: builder.query<{ success: boolean; data: { products: Product[]; pagination: Pagination } }, { type?: string; search?: string; page?: number; limit?: number }>({
      query: (params) => ({
        // Goes through the Next proxy at src/app/api/catalogue/user/products,
        // which is what forwards to the backend's /ecommerce-catalog route.
        // Calling /ecommerce-catalog directly 404s — no proxy is mounted there.
        url: "/catalogue/user/products",
        params,
      }),
      providesTags: ["Product"],
    }),
  }),
});

export const { useGetWABACatalogsQuery, useGetCatalogueConnectionQuery, useSyncCatalogsMutation, useDeleteCatalogMutation, useLinkCatalogToWABAMutation, useGetLinkedCatalogsQuery, useGetProductsFromCatalogQuery, useCreateProductInCatalogMutation, useUpdateProductInCatalogMutation, useDeleteProductFromCatalogMutation, useGetUserProductsQuery } = catalogueApi;
