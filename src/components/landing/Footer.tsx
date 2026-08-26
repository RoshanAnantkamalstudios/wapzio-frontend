"use client";

import WapzioWhiteLogo from "@/public/assets/logos/wapzio_white.png";
import MetaTechProviderBadge from "@/public/assets/logos/meta.png";
import { ROUTES } from "@/src/constants";
import { useAppSelector } from "@/src/redux/hooks";
import Images from "@/src/shared/Image";
import { Facebook, Instagram, Linkedin, Twitter, ArrowUp } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React from "react";
import { FooterProps } from "../../types/landingPage";
import { useGetPublicPagesQuery } from "@/src/redux/api/pageApi";
import { canonicalPathForCmsSlug } from "@/src/constants/cms-canonical";
import { useGetPublicGuidesQuery } from "@/src/redux/api/guideApi";
import { FOOTEROPTIONS } from "@/src/data";
import { Button } from "@/src/elements/ui/button";
import { useTranslation } from "react-i18next";
import LegalLinks from "@/src/components/shared/LegalLinks";
import TrustpilotReviewCollector from "./TrustpilotReviewCollector";

const Footer: React.FC<FooterProps> = ({ data, contactPhone }) => {
  const { t } = useTranslation();
  const router = useRouter();
  const { data: publicPagesData } = useGetPublicPagesQuery();
  const allPublicPages = publicPagesData?.data?.pages || [];
  const { data: guidesData } = useGetPublicGuidesQuery();
  const guides = (guidesData?.data || []).slice(0, 4);

  const legalSlugs: string[] = [];
  const customSlugs = ["privacy-policy", "refund-policy", "terms-and-conditions"];
  const publicPages = allPublicPages.filter((page) => !legalSlugs.includes(page.slug) && !customSlugs.includes(page.slug) && !page.system_reserved);
  const legalPages = allPublicPages.filter((page) => legalSlugs.includes(page.slug));

  const socialLinks = data.social_links && data.social_links[0] ? data.social_links[0] : null;
  const { isAuthenticated, user } = useAppSelector((state) => state.auth);
  const { app_name, logo_dark_url } = useAppSelector((state) => state.setting);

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

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const socialLinksArray = [
    { icon: <Twitter size={18} />, label: "Twitter", href: socialLinks?.twitter || "#" },
    { icon: <Facebook size={18} />, label: "Facebook", href: socialLinks?.facebook || "#" },
    { icon: <Instagram size={18} />, label: "Instagram", href: socialLinks?.instagram || "#" },
    { icon: <Linkedin size={18} />, label: "LinkedIn", href: socialLinks?.linkedin || "#" },
  ].filter((link) => link.href !== "#");

  // Bottom bar content is admin-editable (Landing Page → Footer). Each piece is omitted
  // entirely when blank so the separators never end up doubled or dangling.
  const copyrightText = data.copy_rights_text?.trim() || `© ${new Date().getFullYear()} ${app_name || t("app_name")}. All rights reserved.`;
  const productByText = data.product_by_text?.trim();
  const productByUrl = data.product_by_url?.trim();
  const footerPhone = data.contact_phone?.trim() || contactPhone?.trim();

  const bottomBarItems: React.ReactNode[] = [<span key="copyright">{copyrightText}</span>];

  if (productByText) {
    bottomBarItems.push(
      productByUrl ? (
        <a key="product-by" href={productByUrl} target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors">
          {productByText}
        </a>
      ) : (
        <span key="product-by">{productByText}</span>
      )
    );
  }

  if (footerPhone) {
    bottomBarItems.push(
      <a key="phone" href={`tel:${footerPhone.replace(/[^+\d]/g, "")}`} className="hover:text-primary transition-colors">
        {footerPhone}
      </a>
    );
  }

  return (
    <footer className="relative bg-slate-900 text-white overflow-hidden">
      {/* Background pattern */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 pointer-events-none" />
      
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-8">
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pb-12 border-b border-white/10">
          {/* Brand Column */}
          <div className="lg:col-span-3 space-y-6">
            <div className="flex items-center gap-3">
              <Images src={WapzioWhiteLogo} alt={`${app_name || t("app_name")} logo`} className="h-10 object-contain" width={140} height={50} />
            </div>
            
            <h3 className="text-xl lg:text-2xl font-black leading-tight">
              {data.cta_title}
            </h3>
            
            <p className="text-white/60 text-sm leading-relaxed">
              {data.cta_description}
            </p>

            {/* Social Links */}
            <div className="flex items-center gap-3 pt-2">
              {socialLinksArray.map(({ icon, label, href }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center w-10 h-10 rounded-full bg-white/10 hover:bg-primary transition-all duration-300 hover:scale-110"
                >
                  {icon}
                </a>
              ))}
            </div>

          </div>

          {/* Navigation Links */}
          <div className={`lg:col-span-6 ${publicPages.length > 0 ? "grid-cols-4" : "grid-cols-3"} grid gap-8`}>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-white/40 mb-6">Sections</h3>
              <div className="space-y-4">
                {FOOTEROPTIONS.map((col, i) => {
                  if (col.toLowerCase() === "support") {
                    return (
                      <a
                        key={i}
                        href="https://support.anantkamalsoftwarelabs.com/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block text-sm text-white/70 hover:text-primary transition-colors cursor-pointer"
                      >
                        {col}
                      </a>
                    );
                  }
                  return (
                    <a
                      key={i}
                      onClick={() => scrollToSection(col.toLowerCase())}
                      className="block text-sm text-white/70 hover:text-primary transition-colors cursor-pointer"
                    >
                      {col}
                    </a>
                  );
                })}
              </div>
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-white/40 mb-6">Resources</h3>
              <div className="space-y-4">
                {/* Both of these used to be absent from the crawlable markup: Help
                    Center pointed at the external support desk, and the Guides
                    link only rendered once a client-side query resolved. Googlebot
                    reads the server HTML, so /help_center and /guides — and the six
                    help-centre categories that hang off /help_center — had zero
                    internal links and sat unindexed. They are now static links,
                    rendered whether or not any fetch succeeds. */}
                <Link href={ROUTES.HelpCenter} className="block text-sm text-white/70 hover:text-primary transition-colors">
                  Help Center
                </Link>
                <Link href={ROUTES.PublicGuides} className="block text-sm text-white/70 hover:text-primary transition-colors">
                  Guides
                </Link>
                <a onClick={() => scrollToSection("faqs")} className="block text-sm text-white/70 hover:text-primary transition-colors cursor-pointer">
                  FAQ
                </a>
                {guides.map((guide) => (
                  <Link key={guide._id} href={ROUTES.PublicGuides} className="block text-sm text-white/70 hover:text-primary transition-colors">
                    {guide.title}
                  </Link>
                ))}
                {guides.length > 0 && (
                  <Link href={ROUTES.PublicGuides} className="block text-sm text-white/70 hover:text-primary transition-colors font-semibold">
                    View All Guides
                  </Link>
                )}
              </div>
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-white/40 mb-6">FREE Tools</h3>
              <div className="space-y-4">
                <Link href={ROUTES.FreeToolsWidget} className="block text-sm text-white/70 hover:text-primary transition-colors">
                  WhatsApp Button
                </Link>
                <Link href={ROUTES.FreeToolsLinkGenerator} className="block text-sm text-white/70 hover:text-primary transition-colors">
                  Generate WhatsApp Link
                </Link>
                <Link href={ROUTES.FreeToolsPricingCalculator} className="block text-sm text-white/70 hover:text-primary transition-colors">
                  WhatsApp Pricing Calculator
                </Link>
              </div>
            </div>
            {publicPages.length > 0 && (
              <div>
                <h3 className="text-xs font-bold uppercase tracking-widest text-white/40 mb-6">Pages</h3>
                <div className="space-y-4">
                  {publicPages.map((page) => (
                    <Link
                      key={page._id}
                      href={canonicalPathForCmsSlug(page.slug)}
                      className="block text-sm text-white/70 hover:text-primary transition-colors"
                    >
                      {page.title}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* CTA Buttons */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-widest text-white/40 mb-6">Get Started</h3>
            <div className="flex flex-col gap-3">
              {data.cta_buttons?.map((btn, idx) => (
                <Button
                  key={idx}
                  className={idx === 0 
                    ? "h-12 bg-primary hover:bg-primary/90 text-white font-bold text-sm rounded-xl transition-all" 
                    : "h-12 bg-transparent border-2 border-white/20 hover:bg-white/10 text-white font-bold text-sm rounded-xl transition-all"
                  }
                  onClick={() => {
                    if (isAuthenticated) {
                      const isAgent = user?.role === "agent";
                      const targetLink = isAgent ? ROUTES.WAChat : (btn.link || ROUTES.SignUp);
                      router.push(targetLink);
                    } else {
                      router.push(ROUTES.SignUp);
                    }
                  }}
                >
                  {btn.text}
                </Button>
              ))}

              {/* Trust badges, stacked one by one under the CTA. */}
              <TrustpilotReviewCollector theme="dark" className="mt-3" />
              {/* The badge art is dark-on-transparent, so it sits on a white
                  chip to stay legible against the dark footer. */}
              <div className="mx-auto mt-1 w-fit rounded-lg bg-white px-4 py-2">
                <Images
                  src={MetaTechProviderBadge}
                  alt="Meta Tech Provider"
                  className="h-8 w-auto object-contain"
                  width={160}
                  height={54}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="text-sm text-white/50 flex flex-col md:flex-row items-center gap-2">
            {bottomBarItems.map((item, index) => (
              <React.Fragment key={index}>
                {index > 0 && <span className="hidden md:inline text-white/20">|</span>}
                {item}
              </React.Fragment>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {legalPages.map((page, index) => (
              <React.Fragment key={page._id}>
                <Link
                  href={canonicalPathForCmsSlug(page.slug)}
                  className="text-sm text-white/50 hover:text-primary transition-colors"
                >
                  {page.title}
                </Link>
                <span className="text-white/20">|</span>
              </React.Fragment>
            ))}
            <LegalLinks tone="dark" />
          </div>
        </div>
      </div>

      {/* Back to Top */}
      {/* <Button variant="unstyled"
        onClick={scrollToTop}
        className="absolute bottom-8 right-8 flex items-center justify-center w-12 h-12 rounded-full bg-primary hover:bg-primary/90 text-white shadow-lg transition-all hover:scale-110 active:scale-95"
      >
        <ArrowUp size={20} />
      </Button> */}
    </footer>
  );
};

export default Footer;
