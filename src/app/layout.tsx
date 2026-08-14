import "@xyflow/react/dist/style.css";
import type { Metadata } from "next";
import { getServerSession } from "next-auth";
import { Mona_Sans } from "next/font/google";
import NextTopLoader from "nextjs-toploader";
import { ReactNode } from "react";
import { Toaster } from "sonner";
import InternetConnectionWrapper from "../components/layouts/InternetConnectionWrapper";
import DynamicSettingsProvider from "../components/providers/DynamicSettingsProvider";
import MaintenanceGuard from "../components/providers/MaintenanceGuard";
import { ToastManager } from "../components/providers/ToastManager";
import ImagePreviewModal from "../components/shared/ImagePreviewModal";
import CookieConsent from "../components/shared/CookieConsent";
import FloatingWidget from "../components/shared/FloatingWidget";
import { TooltipProvider } from "../elements/ui/tooltip";
import SessionWrapper from "../shared/SessionWrapper";
import { authoption } from "./api/auth/[...nextauth]/authOption";
import "./globals.css";
import I18nProvider from "./I18nProvider";
import ReduxProvider from "./ReduxProvider";
import { ThemeProvider } from "./ThemeProvider";
import JsonLd from "../components/seo/JsonLd";
import { organizationSchema, websiteSchema } from "../lib/structured-data";

const geistSans = Mona_Sans({
  variable: "--font-mona-sans",
  subsets: ["latin"],
});

// const geistMono = Geist_Mono({
//   variable: "--font-geist-mono",
//   subsets: ["latin"],
// });

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

export const metadata: Metadata = {
  description: "All-in-One WhatsApp Marketing & Automation Platform with CRM, Campaigns, Live Chat, Lead Generation, Business API SaaS Platform",
  // Declared here rather than left to app/favicon.ico, so every icon a crawler,
  // browser or phone can ask for comes from the one brand set in /public.
  // favicon.svg is deliberately not listed: it is a 1.9 MB embedded raster, and a
  // browser that prefers SVG would download that instead of the 32px .ico.
  icons: {
    icon: [
      { url: `${BASE_PATH}/favicon.ico`, sizes: "32x32", type: "image/x-icon" },
      { url: `${BASE_PATH}/favicon-96x96.png`, sizes: "96x96", type: "image/png" },
    ],
    shortcut: [{ url: `${BASE_PATH}/favicon.ico` }],
    apple: [{ url: `${BASE_PATH}/apple-touch-icon.png`, sizes: "180x180", type: "image/png" }],
  },
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const session = await getServerSession(authoption);

  return (
    <html lang="en" className="h-full" suppressHydrationWarning>
      <head>
        <link rel="manifest" href={`${BASE_PATH}/manifest.json`} />
      </head>
      <body className={`${geistSans.variable} antialiased h-full custom-scrollbar`} suppressHydrationWarning>
        {/* Site-wide identity. Page-specific schema (BreadcrumbList, FAQPage,
            SoftwareApplication) is emitted by the pages themselves. */}
        <JsonLd data={organizationSchema()} />
        <JsonLd data={websiteSchema()} />
        {/*
          Only providers that render their children on the very first pass live
          here, because this layout wraps every route including the public
          marketing pages. SubscriptionGuard, RoleGuard and FeatureGuard all
          return <Loading /> until client-side auth/permission state resolves,
          which meant the server-rendered HTML for the whole site was an empty
          shell. They are dashboard concerns, so they now wrap
          (mainLayout)/layout.tsx instead — unchanged internally. SocketProvider,
          FacebookSDKProvider and AntdRegistry moved with them: none of them are
          used by any marketing route (antd has exactly one consumer, a
          working-hours input in the dashboard) and the socket client has no
          business loading for anonymous visitors.
        */}
        <ThemeProvider>
          <TooltipProvider>
            <ReduxProvider>
              <SessionWrapper session={session}>
                <I18nProvider>
                  <DynamicSettingsProvider>
                    <MaintenanceGuard>
                      <InternetConnectionWrapper>{children}</InternetConnectionWrapper>
                    </MaintenanceGuard>
                  </DynamicSettingsProvider>
                </I18nProvider>
              </SessionWrapper>
               <ImagePreviewModal />
              <CookieConsent />
              <FloatingWidget />
            </ReduxProvider>
            <Toaster position="top-center" theme="dark" richColors closeButton />
            <ToastManager />
            <NextTopLoader color="primary" showSpinner={false}/>
            {/* <div data-id="69aa78266d6db6e00a12ed3a" id="vf_root_" />
            <Script src="http://localhost:5000/uploads/widget.js" strategy="afterInteractive" /> */}
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
