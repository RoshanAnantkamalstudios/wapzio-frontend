"use client";

import MetaTechProviderBadge from "@/public/assets/logos/meta.png";
import UnnamedBadge from "@/public/assets/logos/dun_bradstreet.png";
import { ROUTES } from "@/src/constants";
import { useAppSelector } from "@/src/redux/hooks";
import Images from "@/src/shared/Image";
import { Facebook, Instagram, Linkedin, Twitter, Youtube } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React from "react";
import { FooterProps } from "../../types/landingPage";
import { useGetPublicPagesQuery } from "@/src/redux/api/pageApi";
import { useGetLandingPageQuery } from "@/src/redux/api/landingPageApi";
import {
  CHANNEL_SLUGS,
  LEGAL_SLUGS,
  PRODUCT_SLUGS,
  ROUTE_LABELS,
  canonicalPathForCmsSlug,
} from "@/src/constants/cms-canonical";
import { useGetPublicGuidesQuery } from "@/src/redux/api/guideApi";
import { FOOTEROPTIONS } from "@/src/data";
import { Button } from "@/src/elements/ui/button";
import { useTranslation } from "react-i18next";
import { getUrlWithBasePath } from "@/src/utils";
import LegalLinks from "@/src/components/shared/LegalLinks";
import TrustpilotReviewCollector from "./TrustpilotReviewCollector";
import GoogleReviewCollector from "./GoogleReviewCollector";

/**
 * The contract documents that get their own footer column. The four consumer
 * policies (terms / privacy / refund / cookies) are deliberately absent: they
 * already sit in the bottom bar via LegalLinks, and listing every legal
 * document in one column is what made this column five times taller than its
 * neighbours. Order here is the order they render in.
 */
const FOOTER_LEGAL_SLUGS = [
  "acceptable-use-policy",
  "whatsapp-consent-policy",
  "meta-flow-down-addendum",
  "data-processing-agreement",
  "service-level-agreement",
  "dpdp-notice",
] as const;

/**
 * Slugs that already have a home elsewhere in the site chrome — the legal
 * column above, the header's product/channel menus, or the bottom bar. Without
 * this, "everything else the admin published" re-lists all of them.
 */
const SPOKEN_FOR_SLUGS = new Set<string>([
  ...LEGAL_SLUGS,
  ...PRODUCT_SLUGS,
  ...CHANNEL_SLUGS,
  // Older CMS records holding the same document as one of the LEGAL_SLUGS
  // above under a different slug. Listing them again here would put the same
  // policy in the footer twice under two names.
  "terms-of-service",
  "refund-cancellation-chargeback-policy",
  "grievance-redressal-intermediary-compliance-notice",
]);

const HEADING_CLASS = "text-[11px] font-semibold uppercase tracking-[0.18em] text-white/40 mb-5";
// break-words because the Resources column carries CMS-authored guide
// titles: one long unbroken word would otherwise push a 155px mobile
// column wider than the screen.
const LINK_CLASS = "block text-[13.5px] leading-snug text-white/60 hover:text-white transition-colors break-words";

const Footer: React.FC<FooterProps> = ({ data, contactPhone }) => {
  const { t } = useTranslation();
  const router = useRouter();
  const { data: publicPagesData } = useGetPublicPagesQuery();
  const allPublicPages = publicPagesData?.data?.pages || [];
  const { data: guidesData } = useGetPublicGuidesQuery();
  const guides = (guidesData?.data || []).slice(0, 4);

  // Only link a legal document the CMS actually publishes — a hardcoded list
  // would otherwise send visitors (and Googlebot) to a 404 in any environment
  // where a document has not been seeded yet.
  const publishedSlugs = new Set(allPublicPages.map((page) => page.slug));
  const legalPages = FOOTER_LEGAL_SLUGS.filter((slug) => publishedSlugs.has(slug)).map((slug) => ({
    slug,
    href: canonicalPathForCmsSlug(slug),
    label: ROUTE_LABELS[slug] || allPublicPages.find((page) => page.slug === slug)?.title || slug,
  }));

  // Anything an admin publishes that is not already linked somewhere else.
  // These join the Resources column rather than getting a column of their own,
  // so the grid keeps its five fixed tracks whether or not any exist.
  const extraPages = allPublicPages.filter((page) => !SPOKEN_FOR_SLUGS.has(page.slug) && !page.system_reserved);

  const socialLinks = data.social_links && data.social_links[0] ? data.social_links[0] : null;
  const { isAuthenticated, user } = useAppSelector((state) => state.auth);
  const { app_name, landing_logo_url, logo_dark_url } = useAppSelector((state) => state.setting);

  // Same precedence as the header: the logo picked in Landing Page → Footer
  // wins, then the landing/dark logo from Settings → Branding, and the bundled
  // asset is the last resort (and the onError fallback), so the footer is never
  // logo-less on a fresh install or after a broken upload.
  const fallbackLogoUrl = getUrlWithBasePath("/assets/logos/wapzio_white.png");
  const logoUrl = data.logo_url?.trim() || landing_logo_url?.trim() || logo_dark_url?.trim() || fallbackLogoUrl;

  const { data: landingResponse } = useGetLandingPageQuery();
  const landingData = landingResponse?.data;

  const hasTestimonials = landingData
    ? (landingData.testimonials_section?.testimonials || [])
        .map((item) => item?._id)
        .filter((item) => !!item && typeof item === "object").length > 0
    : true;

  const hasFaqs = landingData
    ? (landingData.faq_section?.faqs || [])
        .map((f) => f?._id)
        .filter(Boolean).length > 0
    : true;

  const filteredFooterOptions = FOOTEROPTIONS.filter((option) => {
    const optLower = option.toLowerCase();
    if (optLower === "testimonials") {
      return hasTestimonials;
    }
    if (optLower === "faqs") {
      return hasFaqs;
    }
    return true;
  });

  const scrollToSection = (id: string) => {
    const mapping: Record<string, string> = {
      support: "contact",
      home: "home",
      features: "features",
      pricing: "pricing",
      testimonials: "testimonials",
      faqs: "faqs",
    };
    const sectionId = mapping[id.toLowerCase()] || id.toLowerCase();
    const el = document.getElementById(sectionId);

    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      // ROUTES.Landing is "/", so build the hash off it directly — concatenating
      // another slash would yield "//#id", which the browser reads as a
      // protocol-relative URL and navigates off-site.
      router.push(`${ROUTES.Landing}#${sectionId}`.replace(/^\/\/+/, "/"));
    }
  };

  const socialLinksArray = [
    { icon: <Twitter size={17} />, label: "Twitter", href: socialLinks?.twitter || "" },
    { icon: <Facebook size={17} />, label: "Facebook", href: socialLinks?.facebook || "" },
    { icon: <Instagram size={17} />, label: "Instagram", href: socialLinks?.instagram || "" },
    { icon: <Linkedin size={17} />, label: "LinkedIn", href: socialLinks?.linkedin || "" },
    { icon: <Youtube size={17} />, label: "YouTube", href: socialLinks?.youtube || "" },
  ].filter((link) => link.href.trim() !== "" && link.href.trim() !== "#");

  const handleCtaClick = (link?: string) => {
    if (isAuthenticated) {
      const isAgent = user?.role === "agent";
      router.push(isAgent ? ROUTES.WAChat : link || ROUTES.SignUp);
    } else {
      router.push(ROUTES.SignUp);
    }
  };

  // Bottom bar content is admin-editable (Landing Page → Footer). Each piece is omitted
  // entirely when blank so the separators never end up doubled or dangling.
  const copyrightText = data.copy_rights_text?.trim() || `© ${new Date().getFullYear()} ${app_name || "Wapzio"}. All rights reserved.`;
  const productByText = data.product_by_text?.trim();
  const productByUrl = data.product_by_url?.trim();
  const footerPhone = data.contact_phone?.trim() || contactPhone?.trim();

  const bottomBarItems: React.ReactNode[] = [<span key="copyright">{copyrightText}</span>];

  if (productByText) {
    bottomBarItems.push(
      productByUrl ? (
        <a key="product-by" href={productByUrl} target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">
          {productByText}
        </a>
      ) : (
        <span key="product-by">{productByText}</span>
      )
    );
  }

  if (footerPhone) {
    bottomBarItems.push(
      <a key="phone" href={`tel:${footerPhone.replace(/[^+\d]/g, "")}`} className="hover:text-white transition-colors">
        {footerPhone}
      </a>
    );
  }

  const hasCta = Boolean(data.cta_title || data.cta_description || data.cta_buttons?.length);

  return (
    // Flat ink, no gradient. The old slate→emerald wash tinted the whole panel a
    // muddy green that no amount of spacing could make read as clean.
    <footer className="bg-[#0B1120] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16 pb-8">
        {/* Band A — the call to action, lifted out of the link grid entirely.
            It used to occupy 3 of the 12 grid columns, which is what squeezed
            the four link columns down to ~130px each and wrapped every label
            onto two or three lines. */}
        {hasCta && (
          <div className="rounded-2xl border border-white/10 bg-white/5 px-6 py-7 sm:px-10 sm:py-8 flex flex-col lg:flex-row lg:items-center gap-6 lg:gap-10">
            <div className="lg:flex-1 space-y-2">
              {data.cta_title && (
                <h2 className="text-xl sm:text-2xl font-bold leading-tight tracking-tight">{data.cta_title}</h2>
              )}
              {data.cta_description && (
                <p className="text-sm leading-relaxed text-white/55 max-w-2xl">{data.cta_description}</p>
              )}
            </div>

            {(data.cta_buttons?.length ?? 0) > 0 && (
              <div className="flex flex-col sm:flex-row gap-3 lg:shrink-0">
                {data.cta_buttons?.map((btn, idx) => (
                  <Button
                    key={idx}
                    onClick={() => handleCtaClick(btn.link)}
                    className={
                      idx === 0
                        ? "h-12 px-7 bg-primary hover:bg-primary/90 text-white font-semibold text-sm rounded-xl transition-all"
                        : "h-12 px-7 bg-transparent border border-white/20 hover:bg-white/10 text-white font-semibold text-sm rounded-xl transition-all"
                    }
                  >
                    {btn.text}
                  </Button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Band B — five tracks. Fractional widths rather than 12 integer spans:
            four link columns cannot divide nine spans evenly, and rounding each
            down to two spans is what left the ragged column on the right. The
            brand track has a floor rather than a bare 1.3fr because the trust
            badges below need 220px to render on one line, and 1.3fr alone falls
            under that once the viewport is near the lg breakpoint. */}
        <div className={`grid grid-cols-2 lg:grid-cols-[minmax(220px,1.3fr)_repeat(4,minmax(0,1fr))] gap-x-5 gap-y-10 sm:gap-x-8 lg:gap-x-10 pb-12 ${hasCta ? "pt-10 sm:pt-14" : ""}`}>
          {/* Brand. Centred while it is a full-width row on small screens: the
              logo, the icon row and the badges are all much narrower than the
              column, so left-aligning them stacked everything against one edge
              and left a block of dead space down the right. The badges cannot
              simply be widened to fill it — the TrustBox scales its card to its
              box but its iframe stays 52px tall, so a wider card gets clipped —
              and centring costs nothing. From lg the column is only as wide as
              the badges, so it goes back to left-aligned with the links. */}
          <div className="col-span-2 flex flex-col items-center text-center space-y-3 lg:col-span-1 lg:items-start lg:text-left">
            <Images
              src={logoUrl}
              fallbackSrc={fallbackLogoUrl}
              alt={`${app_name || "Wapzio"} logo`}
              className="h-9 w-auto object-contain -translate-y-[10px]"
              width={140}
              height={50}
              unoptimized
            />

            {socialLinksArray.length > 0 && (
              <div className="flex flex-wrap items-center justify-center gap-2.5 lg:justify-start -translate-y-[10px]">
                {socialLinksArray.map(({ icon, label, href }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="flex items-center justify-center w-9 h-9 rounded-full bg-white/[0.07] text-white/70 hover:bg-primary hover:text-white transition-colors"
                  >
                    {icon}
                  </a>
                ))}
              </div>
            )}

            {/* Trust badges — Meta Tech Provider, Unnamed, Trustpilot & Google Reviews */}
            <div className="flex flex-col items-start gap-1.5 -translate-y-[10px]">
              {/* Meta + Unnamed side by side */}
              <div className="flex gap-2">
                <div className="flex h-[54px] w-[118px] items-center justify-center rounded-xl bg-white px-3 shadow-xs border border-slate-100/90 hover:shadow-md transition-all hover:scale-[1.02]">
                  <Images
                    src={MetaTechProviderBadge}
                    alt="Meta Tech Provider"
                    className="h-8 w-auto object-contain"
                    width={100}
                    height={48}
                    unoptimized
                  />
                </div>
                <div className="flex h-[54px] w-[118px] items-center justify-center rounded-xl bg-white px-1 shadow-xs border border-slate-100/90 hover:shadow-md transition-all hover:scale-[1.02]">
                  <Images
                    src={UnnamedBadge}
                    alt="Dun &amp; Bradstreet"
                    className="h-12 w-full object-contain"
                    width={116}
                    height={54}
                    unoptimized
                  />
                </div>
              </div>
              <TrustpilotReviewCollector className="w-[244px]" />
              <GoogleReviewCollector className="w-[244px]" />
            </div>
          </div>

          {/* Platform */}
          <div>
            <h3 className={HEADING_CLASS}>Platform</h3>
            <div className="space-y-3">
              {FOOTEROPTIONS.map((col, i) =>
                col.toLowerCase() === "support" ? (
                  <a
                    key={i}
                    href="https://support.anantkamalsoftwarelabs.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={LINK_CLASS}
                  >
                    {col}
                  </a>
                ) : (
                  <a key={i} onClick={() => scrollToSection(col.toLowerCase())} className={`${LINK_CLASS} cursor-pointer`}>
                    {col}
                  </a>
                )
              )}
              <Link href={ROUTES.Partners} className={LINK_CLASS}>
                Partner Program
              </Link>
            </div>
          </div>

          {/* Resources */}
          <div>
            <h3 className={HEADING_CLASS}>Resources</h3>
            <div className="space-y-3">
              {/* Both of these used to be absent from the crawlable markup: Help
                  Center pointed at the external support desk, and the Guides
                  link only rendered once a client-side query resolved. Googlebot
                  reads the server HTML, so /help_center and /guides — and the six
                  help-centre categories that hang off /help_center — had zero
                  internal links and sat unindexed. They are now static links,
                  rendered whether or not any fetch succeeds. */}
              <Link href={ROUTES.HelpCenter} className={LINK_CLASS}>
                Help Center
              </Link>
              <Link href={ROUTES.PublicGuides} className={LINK_CLASS}>
                Guides
              </Link>
              <Link href={ROUTES.Partners} className={LINK_CLASS}>
                Partner Program
              </Link>
              {guides.map((guide) => (
                <Link key={guide._id} href={ROUTES.PublicGuides} className={LINK_CLASS}>
                  {guide.title}
                </Link>
              ))}
              {guides.length > 0 && (
                <Link href={ROUTES.PublicGuides} className={`${LINK_CLASS} text-white/80 font-medium`}>
                  View All Guides →
                </Link>
              )}
              {extraPages.map((page) => (
                <Link key={page._id} href={canonicalPathForCmsSlug(page.slug)} className={LINK_CLASS}>
                  {ROUTE_LABELS[page.slug] || page.title}
                </Link>
              ))}
            </div>
          </div>

          {/* Free tools */}
          <div>
            <h3 className={HEADING_CLASS}>Free Tools</h3>
            <div className="space-y-3">
              <Link href={ROUTES.FreeToolsWidget} className={LINK_CLASS}>
                WhatsApp Button
              </Link>
              <Link href={ROUTES.FreeToolsLinkGenerator} className={LINK_CLASS}>
                Link Generator
              </Link>
              <Link href={ROUTES.FreeToolsPricingCalculator} className={LINK_CLASS}>
                Pricing Calculator
              </Link>
            </div>
          </div>

          {/* Legal */}
          {legalPages.length > 0 && (
            <div>
              <h3 className={HEADING_CLASS}>Legal</h3>
              <div className="space-y-3">
                {legalPages.map((page) => (
                  <Link key={page.slug} href={page.href} className={LINK_CLASS}>
                    {page.label}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Band C — one hairline, then identity and the remaining policy links.
            From lg both halves are flex-none, so neither is ever squeezed to
            make room for the other: each either sits inline with room to spare
            or drops to its own full-width row, never a half-squeezed line where
            a two-word phone number wraps on its own while the legal links sit
            crammed beside it.

            That flex-none is held back to lg deliberately. flex-none also sets
            flex-shrink:0, and below lg neither half comes close to fitting —
            nine nowrap legal links measure far wider than a phone screen — so a
            shrink-proof item simply overflowed the viewport and gave the whole
            page a horizontal scrollbar. Stacked in a column on small screens
            each half gets the full width and wraps within it. */}
        <div className="border-t border-white/[0.08] pt-7 flex flex-col items-start gap-5 lg:flex-row lg:flex-wrap lg:items-center lg:justify-between lg:gap-x-8 lg:gap-y-4">
          <div className="flex w-full flex-wrap items-center gap-x-2 gap-y-2 text-[13px] text-white/45 lg:w-auto lg:flex-none">
            {bottomBarItems.map((item, index) => (
              <span key={index} className="inline-flex items-center gap-2">
                {item}
                {index < bottomBarItems.length - 1 && <span className="text-white/15">·</span>}
              </span>
            ))}
          </div>
          <LegalLinks
            tone="dark"
            separator="none"
            className="w-full gap-x-4 gap-y-1 lg:w-auto lg:flex-none lg:justify-end lg:gap-x-5"
          />
        </div>
      </div>
    </footer>
  );
};

export default Footer;
