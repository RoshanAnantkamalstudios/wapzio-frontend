import type { Metadata } from "next";
import { ReactNode } from "react";
import LayoutClient from "./LayoutClient";
import { requireSession } from "@/src/shared/requireSession";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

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

export default async function MainLayout({ children }: { children: ReactNode }) {
  // Anonymous visitors are sent to the landing page from here rather than from
  // proxy.ts, so that a URL matching no route at all can reach Next's 404
  // instead of being redirected too. See src/shared/requireSession.ts.
  await requireSession();
  return <LayoutClient>{children}</LayoutClient>;
}
