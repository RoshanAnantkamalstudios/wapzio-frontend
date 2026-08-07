import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || undefined,
  async redirects() {
    const basePath = process.env.NEXT_PUBLIC_BASE_PATH;

    // Product Catalogs and Order Management moved under the Catalogue section.
    // Kept as redirects rather than deletions so bookmarks and anything still
    // holding the old path keep resolving.
    const catalogueMoves = [
      { source: "/product_catalogs", destination: "/catalogue/products", permanent: false },
      { source: "/product_catalogs/manage", destination: "/catalogue/products", permanent: false },
      { source: "/product_catalogs/manage/add", destination: "/catalogue/products/add", permanent: false },
      { source: "/product_catalogs/manage/edit/:id", destination: "/catalogue/products/edit/:id", permanent: false },
      { source: "/order_management", destination: "/catalogue/orders", permanent: false },
      { source: "/order_management/auto_message", destination: "/catalogue/orders/auto_message", permanent: false },
    ];

    if (basePath) {
      return [
        {
          source: "/",
          destination: `${basePath}/landing`,
          basePath: false,
          permanent: false,
        },
        {
          source: "/",
          destination: "/landing",
          permanent: false,
        },
        ...catalogueMoves,
      ];
    }
    return [
      {
        source: "/",
        destination: "/landing",
        permanent: false,
      },
      ...catalogueMoves,
    ];
  },
  reactStrictMode: false,
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
    NEXT_PUBLIC_API_BASE_URL: (process.env.NEXT_PUBLIC_BASE_PATH || "") + "/api",
    NEXT_PUBLIC_STORAGE_URL: process.env.NEXT_PUBLIC_STORAGE_URL,
    NEXT_PUBLIC_ADMIN_URL: process.env.NEXT_PUBLIC_ADMIN_URL || process.env.NEXT_PUBLIC_WAPI_ADMIN_URL,
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
};

export default nextConfig;
