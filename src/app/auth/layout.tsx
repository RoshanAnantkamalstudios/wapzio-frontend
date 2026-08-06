import { ReactNode } from "react";
import LegalLinks from "@/src/components/shared/LegalLinks";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <div className="flex-1">{children}</div>

      {/* Every auth screen is a min-h-screen centred card, so this is sticky rather than a plain
          footer: the links stay visible at the bottom of the viewport instead of sitting a full
          screen below the fold, and settle into place at the end of the document on scroll. */}
      <div className="sticky bottom-0 z-40 border-t border-slate-200/70 dark:border-(--card-border-color) bg-white/85 dark:bg-(--card-color)/90 backdrop-blur-sm">
        <LegalLinks
          tone="light"
          className="mx-auto max-w-5xl justify-center gap-x-3 gap-y-1 px-4 py-3"
        />
      </div>
    </div>
  );
}
