import { AvailableCatalogue, Catalogue, Pagination, Product } from "@/src/types/components/catalogue";
import { baseApi } from "./baseApi";

export const catalogueApi = baseApi.enhanceEndpoints({ addTagTypes: ["Catalogue", "Product"] }).injectEndpoints({
  endpoints: (builder) => ({
    getWABACatalogs: builder.query<{ success: boolean; data: { data: AvailableCatalogue[]; paging?: { cursors: { before: string; after: string } } } }, { waba_id: string }>({
      query: ({ waba_id }) => `/catalogue/waba/${waba_id}/catalogs`,
      providesTags: ["Catalogue"],
    }),
    syncCatalogs: builder.mutation<
      { success: boolean; message: string; data?: { synced_count: number; source_errors?: string[]; product_count_errors?: string[] } },
      { waba_id: string }
    >({
      query: ({ waba_id }) => ({
        url: `/catalogue/waba/${waba_id}/sync-catalogs`,
        method: "POST",
      }),
      invalidatesTags: ["Catalogue"],
    }),
    // Manual registration path: Meta refuses catalogue discovery unless the app holds
    // catalog_management over that business, but sending a product list needs only the
    // ids — so they can be entered by hand and the feature still works.
    createManualCatalog: builder.mutation<
      { success: boolean; message: string; data: Catalogue },
      { waba_id: string; catalog_id: string; name: string; currency?: string; country?: string }
    >({
      query: ({ waba_id, ...body }) => ({
        url: `/catalogue/waba/${waba_id}/manual-catalog`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["Catalogue"],
    }),
    createManualProducts: builder.mutation<
      { success: boolean; message: string; data: { created: number; updated: number; rejected: string[] } },
      { catalog_db_id: string; products: { retailer_id: string; name: string; price?: string; image_url?: string }[] }
    >({
      query: ({ catalog_db_id, products }) => ({
        url: `/catalogue/catalog/${catalog_db_id}/manual-products`,
        method: "POST",
        body: { products },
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
    getProductsFromCatalog: builder.query<{ success: boolean; data: { products: Product[]; pagination: Pagination } }, { catalog_id: string; search?: string; page?: number; limit?: number }>({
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

export const { useGetWABACatalogsQuery, useSyncCatalogsMutation, useCreateManualCatalogMutation, useCreateManualProductsMutation, useLinkCatalogToWABAMutation, useGetLinkedCatalogsQuery, useGetProductsFromCatalogQuery, useCreateProductInCatalogMutation, useUpdateProductInCatalogMutation, useDeleteProductFromCatalogMutation, useGetUserProductsQuery } = catalogueApi;
