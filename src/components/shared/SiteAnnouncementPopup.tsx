"use client";

import { X } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/src/elements/ui/dialog";
import { getUrlWithBasePath } from "@/src/utils";

// Shown once per browser session, 1s after the site loads, as a centered
// modal — stays up until the visitor closes it. Session-scoped (not
// localStorage) so it resurfaces on a fresh visit/tab but doesn't
// re-interrupt every route change in the SPA.
const SEEN_KEY = "site_announcement_seen";
const SHOW_DELAY_MS = 1000;

export default function SiteAnnouncementPopup() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem(SEEN_KEY)) return;

    const showTimer = setTimeout(() => {
      sessionStorage.setItem(SEEN_KEY, "1");
      setOpen(true);
    }, SHOW_DELAY_MS);

    return () => clearTimeout(showTimer);
  }, []);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent
        showCloseButton={false}
        className="max-w-[min(900px,92vw)] sm:max-w-[min(900px,92vw)] p-0 border-0 bg-transparent shadow-none gap-0"
      >
        <DialogTitle className="sr-only">
          WhatsApp Service Messages will be chargeable from October 1, 2026
        </DialogTitle>
        <div className="relative rounded-2xl shadow-2xl overflow-hidden bg-white">
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close"
            className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-white hover:bg-zinc-100 text-zinc-700 flex items-center justify-center shadow-md transition-colors"
          >
            <X size={16} />
          </button>
          <Image
            src={getUrlWithBasePath("/assets/images/service-message-notice-v2.png")}
            alt="WhatsApp Service Messages will be chargeable from October 1, 2026"
            width={1536}
            height={1024}
            className="w-full h-auto object-cover"
            priority
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
