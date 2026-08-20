import ImpersonationBanner from "@/src/components/layouts/ImpersonationBanner";
import { requireSession } from "@/src/shared/requireSession";
import React from "react";

// The workspace picker is signed-in-only but sits outside (mainLayout), so it
// needs the same gate — proxy.ts no longer bounces anonymous visitors here.
export const dynamic = "force-dynamic";

export default async function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  await requireSession();
  return (
    <div className="flex flex-col min-h-screen">
      <ImpersonationBanner />
      <div className="flex-1">{children}</div>
    </div>
  );
}
