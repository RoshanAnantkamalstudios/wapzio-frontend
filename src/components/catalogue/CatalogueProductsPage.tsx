"use client";

import { useSearchParams } from "next/navigation";
import Catalogue from "./index";
import ManageProducts from "./ManageProducts";

/**
 * One sidebar item, two screens. Without a catalogue selected this is the
 * catalogue picker (link/sync against the WABA); with `?catalog_id` it is that
 * catalogue's product list. The drill-down mirrors what the "Manage Products"
 * button already did, so no product screen had to be rebuilt for the move.
 */
const CatalogueProductsPage = () => {
  const searchParams = useSearchParams();
  const catalogId = searchParams.get("catalog_id");

  return catalogId ? <ManageProducts /> : <Catalogue />;
};

export default CatalogueProductsPage;
