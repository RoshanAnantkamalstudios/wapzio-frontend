import { ReactNode } from "react";
import LayoutClient from "./LayoutClient";

/**
 * Server wrapper around the dashboard's client layout, and the only reason it
 * exists: route segment config cannot be declared in a "use client" file.
 *
 * Removing getServerSession() from the root layout let the whole app prerender
 * again — right for the marketing routes, wrong for these. Every page in here is
 * a client screen that reads search params and auth state, several without a
 * Suspense boundary, and none of them gain anything from a prerendered shell.
 * They render per request exactly as they did before, while /product, /channel,
 * /help_center and the landing page go back to being static.
 */
export const dynamic = "force-dynamic";

export default function MainLayout({ children }: { children: ReactNode }) {
  return <LayoutClient>{children}</LayoutClient>;
}
