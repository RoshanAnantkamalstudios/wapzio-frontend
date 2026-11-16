import type { Metadata, Viewport } from "next";
import NextTopLoader from "nextjs-toploader";
import Script from "next/script";
import { ReactNode } from "react";
import { Toaster } from "sonner";
import InternetConnectionWrapper from "../components/layouts/InternetConnectionWrapper";
import DynamicSettingsProvider from "../components/providers/DynamicSettingsProvider";
import MaintenanceGuard from "../components/providers/MaintenanceGuard";
import { ToastManager } from "../components/providers/ToastManager";
import ImagePreviewModal from "../components/shared/ImagePreviewModal";
import CookieConsent from "../components/shared/CookieConsent";
import FloatingWidget from "../components/shared/FloatingWidget";
import SiteAnnouncementPopup from "../components/shared/SiteAnnouncementPopup";
import { TooltipProvider } from "../elements/ui/tooltip";
import SessionWrapper from "../shared/SessionWrapper";
import "./globals.css";
import I18nProvider from "./I18nProvider";
import ReduxProvider from "./ReduxProvider";
import { ThemeProvider } from "./ThemeProvider";
import JsonLd from "../components/seo/JsonLd";
import { organizationSchema, websiteSchema } from "../lib/structured-data";

import { globalSans } from "./fonts";

// const geistMono = Geist_Mono({
//   variable: "--font-geist-mono",
//   subsets: ["latin"],
// });

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

// Analytics container IDs. Overridable per-environment so a staging deploy can
// point at a different container (or none) without a code change.
const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID || "GTM-5HK2PQ4P";
const GA_ID = process.env.NEXT_PUBLIC_GA_ID || "G-GPL1VK30QW";
const CLARITY_ID = process.env.NEXT_PUBLIC_CLARITY_ID || "yj5s4t9xhu";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  verification: { other: { "msvalidate.01": "8A9F9CFAA09EED8C3CB0B77FF06A4BB2" } },
  description: "Wapzio is an omnichannel business messaging and AI automation platform for WhatsApp, Instagram, Facebook, and Telegram featuring shared team inboxes, visual CRM pipelines, RAG AI agents, and Meta Cloud API integration.",
  // Declared here rather than left to app/favicon.ico, so every icon a crawler,
  // browser or phone can ask for comes from the one brand set in /public.
  // favicon.svg is deliberately not listed: it is a 1.9 MB embedded raster, and a
  // browser that prefers SVG would download that instead of the 32px .ico. The
  // brand mark is a shaded 3D bubble, so there is no faithful vector of it to
  // offer in its place.
  // The .ico carries 16/32/48 because Google's crawler wants a multiple of 48,
  // and the PNGs are cropped tight to the bubble — the source art sat inside a
  // wide white border, which Google's 20px circle crop reduced to a speck.
  icons: {
    icon: [
      { url: `${BASE_PATH}/favicon.ico`, sizes: "32x32", type: "image/x-icon" },
      { url: `${BASE_PATH}/favicon-96x96.png`, sizes: "96x96", type: "image/png" },
    ],
    shortcut: [{ url: `${BASE_PATH}/favicon.ico` }],
    apple: [{ url: `${BASE_PATH}/apple-touch-icon.png`, sizes: "180x180", type: "image/png" }],
  },
};

// Deliberately synchronous, and deliberately not calling getServerSession().
// Reading the session here touches cookies, which opts *every* route in the app
// out of static rendering — including the marketing pages, whose CMS fetches are
// written for ISR (revalidate 3600) and whose help-centre route has
// generateStaticParams. Every visit was re-rendering the whole tree in the single
// Next process, and any failure inside next-auth (a missing or rotated
// NEXTAUTH_SECRET after a deploy, for one) turned into a 500 on public pages that
// have nothing to do with auth. SessionProvider resolves the session in the
// browser instead; the dashboard guards already render <Loading /> while it does.
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`h-full ${globalSans.variable}`} suppressHydrationWarning>
      <head>
        <link rel="manifest" href={`${BASE_PATH}/manifest.json`} />
        {/* Speeds up the first analytics request: the DNS/TLS handshake to
            Google's tag hosts starts while the document is still parsing. */}
        <link rel="preconnect" href="https://www.googletagmanager.com" />
        <link rel="preconnect" href="https://www.clarity.ms" />
        {/* growthos-schema:entry-b5c87f30 */}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({"@id":"https://wapzio.com/#growthos-organization-b5c87f30","url":"https://www.wapzio.com","logo":"https://api.wapzio.com/media/user_6a55d7e7bcdc6b61fd42db85/landing/image-1788176409430-ko7u3j.png","name":"Wapzio","@type":"Organization","email":"info@wapzio.com","sameAs":["https://www.facebook.com/wapzio/","https://www.instagram.com/wapzio","https://www.linkedin.com/company/wapzio/","https://www.youtube.com/@Wapzio","https://twitter.com/wapzio"],"address":{"@type":"PostalAddress","postalCode":"422005","addressRegion":"Maharashtra","streetAddress":"4th Floor, Gajanan Annex, Office No 2, Patil Lane Number 1, near Magnum Hospital","addressCountry":"IN","addressLocality":"Nashik"},"@context":"https://schema.org","telephone":"+919225186250","description":"Wapzio is an IT services company on Patil Lane in Nashik, offering a WhatsApp marketing and automation platform built on the official WhatsApp Business API for businesses in India.\n\nOur WhatsApp automation and chatbot builder in Nashik lets you design customer journeys, menus and follow-ups with a visual drag-and-drop tool. An AI WhatsApp agent answers inbound questions alongside your team, and our WhatsApp CRM and team inbox keeps customer conversations in one place. For online sellers we offer Instagram DM automation in Nashik and abandoned cart recovery. We also provide WhatsApp appointment booking for clinics and service businesses.\n\nSend broadcast campaigns, track delivery, read and reply rates, and get setup help from our team."}).replace(/</g, "\\u003c") }} />
        {/* /growthos-schema:entry-b5c87f30 */}
        {/* growthos-schema:entry-3861f390 */}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({"@id":"https://wapzio.com/#growthos-local_business-3861f390","geo":{"@type":"GeoCoordinates","latitude":20.006168,"longitude":73.769125},"url":"https://www.wapzio.com","name":"Wapzio","@type":"LocalBusiness","email":"info@wapzio.com","image":"https://lh3.googleusercontent.com/gps-cs-s/ANWiy9TveVq0euC_0WoOalA-_f3q9p22iJIAmEkIUouXp9Ibt1blhbusivEKWMjjpQ_5ELuSopVZ0wkYCrmI89pD7PWpvjMyB6YRSykPsfKzv3xOza7CilGy_7tb6NppHH_cuxU77aVJycqk4nU=s680-w680-h510-rw","sameAs":["https://www.facebook.com/wapzio/","https://www.instagram.com/wapzio","https://www.linkedin.com/company/wapzio/","https://www.youtube.com/@Wapzio","https://twitter.com/wapzio"],"address":{"@type":"PostalAddress","postalCode":"422005","addressRegion":"Maharashtra","streetAddress":"4th Floor, Gajanan Annex, Office No 2, Patil Lane Number 1, near Magnum Hospital","addressCountry":"IN","addressLocality":"Nashik"},"@context":"https://schema.org","telephone":"+919225186250","description":"Wapzio is an IT services company on Patil Lane in Nashik, offering a WhatsApp marketing and automation platform built on the official WhatsApp Business API for businesses in India.\n\nOur WhatsApp automation and chatbot builder in Nashik lets you design customer journeys, menus and follow-ups with a visual drag-and-drop tool. An AI WhatsApp agent answers inbound questions alongside your team, and our WhatsApp CRM and team inbox keeps customer conversations in one place. For online sellers we offer Instagram DM automation in Nashik and abandoned cart recovery. We also provide WhatsApp appointment booking for clinics and service businesses.\n\nSend broadcast campaigns, track delivery, read and reply rates, and get setup help from our team.","openingHoursSpecification":[{"@type":"OpeningHoursSpecification","opens":"09:30","closes":"19:00","dayOfWeek":["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"]}]}).replace(/</g, "\\u003c") }} />
        {/* /growthos-schema:entry-3861f390 */}
      </head>
      <body className={`${globalSans.variable} font-sans antialiased h-full custom-scrollbar`} suppressHydrationWarning>
        {/* Google Tag Manager (noscript fallback). Must be the first thing in
            <body>; next/script cannot emit a <noscript>, so it stays inline. */}
        {GTM_ID ? (
          <noscript>
            <iframe
              src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
              height="0"
              width="0"
              style={{ display: "none", visibility: "hidden" }}
            />
          </noscript>
        ) : null}

        {/* Google Tag Manager. afterInteractive keeps the loader off the
            critical path — it runs once the page is hydrated, which is what
            Google's own Next.js guidance recommends. */}
        {GTM_ID ? (
          <Script id="gtm-init" strategy="afterInteractive">
            {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${GTM_ID}');`}
          </Script>
        ) : null}

        {/* Google Analytics 4 (gtag.js) */}
        {GA_ID ? (
          <>
            <Script
              id="ga-src"
              strategy="afterInteractive"
              src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
            />
            <Script id="ga-init" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${GA_ID}');`}
            </Script>
          </>
        ) : null}

        {/* Microsoft Clarity. Same afterInteractive treatment as GTM/GA above —
            off the critical path, loaded once the page is hydrated. */}
        {CLARITY_ID ? (
          <Script id="clarity-init" strategy="afterInteractive">
            {`(function(c,l,a,r,i,t,y){
    c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
    t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
    y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
})(window,document,"clarity","script","${CLARITY_ID}");`}
          </Script>
        ) : null}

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
              <SessionWrapper>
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
              <SiteAnnouncementPopup />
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
