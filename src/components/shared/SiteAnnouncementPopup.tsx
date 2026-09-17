"use client";

import { X } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import { getUrlWithBasePath } from "@/src/utils";

// Shown once per browser session, shortly after the site loads, and stays
// up until the visitor closes it themselves. Session-scoped (not
// localStorage) so it resurfaces on a fresh visit/tab but doesn't
// re-interrupt every route change in the SPA.
const SEEN_KEY = "site_announcement_seen";
const SHOW_DELAY_MS = 1000;

export default function SiteAnnouncementPopup() {
  const [visible, setVisible] = useState(false);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem(SEEN_KEY)) return;

    const showTimer = setTimeout(() => {
      sessionStorage.setItem(SEEN_KEY, "1");
      setVisible(true);
    }, SHOW_DELAY_MS);

    return () => clearTimeout(showTimer);
  }, []);

  const handleClose = () => {
    setClosing(true);
    setTimeout(() => {
      setVisible(false);
      setClosing(false);
    }, 300);
  };

  if (!visible) return null;

  return (
    <div
      className={`fixed top-4 right-4 sm:top-6 sm:right-6 z-[99999] w-[calc(100vw-32px)] max-w-90 duration-300 ${
        closing ? "animate-out fade-out slide-out-to-top-4" : "animate-in fade-in slide-in-from-top-4"
      }`}
      role="status"
    >
      <div className="relative rounded-2xl shadow-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden bg-white dark:bg-zinc-950">
        <button
          type="button"
          onClick={handleClose}
          aria-label="Dismiss notification"
          className="absolute top-2 right-2 z-10 w-6 h-6 rounded-full bg-black/50 hover:bg-black/70 text-white flex items-center justify-center transition-colors"
        >
          <X size={14} />
        </button>
        <Image
          src={getUrlWithBasePath("/assets/images/service-message-notice.png")}
          alt="WhatsApp Service Messages will be chargeable from October 1, 2026"
          width={800}
          height={450}
          className="w-full h-auto object-cover"
          priority
        />
      </div>
    </div>
  );
}
