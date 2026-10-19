"use client";

import { getUrlWithBasePath } from "@/src/utils";
import Logo1 from "@/public/assets/logos/logo1.png";
import { ROUTES } from "@/src/constants";
import { Button } from "@/src/elements/ui/button";
import { useAppSelector } from "@/src/redux/hooks";
import { MenuItem } from "@/src/types/landingPage";
import * as LucideIcons from "lucide-react";
import { ChevronDown, Menu, Sparkles, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useGetLandingPageQuery } from "../../redux/api/landingPageApi";
import Images from "../../shared/Image";
import CurrencyDropdown from "../layouts/CurrencyDropdown";
import ProductDropdown, { getBrandTheme } from "./ProductDropdown";
import { defaultMenuItems } from "@/src/data/landing";
import { stripHiddenMenuItems } from "@/src/constants";

// Icons are looked up by name from admin-configured menu data, so the index has to
// be dynamic. Typed as a record of icon components rather than `any` so the render
// below is still checked.
const iconsByName = LucideIcons as unknown as Record<string, React.ComponentType<{ className?: string }> | undefined>;

const getMenuIcon = (iconName?: string) => {
  if (!iconName) return null;
  const IconComponent = iconsByName[iconName];
  if (!IconComponent) return null;
  return <IconComponent className="w-4 h-4 shrink-0" />;
};

const Header = ({ isColor }: { isColor?: boolean }) => {
  const router = useRouter();
  const pathname = usePathname();
  const { t } = useTranslation();
  const [scrolled, setScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [openMobileSubMenus, setOpenMobileSubMenus] = useState<Record<string, boolean>>({});
  const [activeSection, setActiveSection] = useState<string>("home");
  const { isAuthenticated } = useAppSelector((state) => state.auth);
  const { app_name, logo_dark_url } = useAppSelector((state) => state.setting);

  // Fetch dynamic header settings from landing page document
  const { data: landingResponse } = useGetLandingPageQuery();
  const headerData = landingResponse?.data?.header_section;

  // Fallback default menu items if Mongoose document is not yet configured or populated
  const defaultMenuItems: MenuItem[] = [
    {
      title: "Home",
      link_type: "Link",
      path: "/",
      status: true,
    },
    {
      title: "Channels",
      link_type: "Sub",
      status: true,
      children: [
        { title: "WhatsApp", link_type: "Link", path: "/channel/whatsapp", status: true, icon: "Phone" },
        { title: "Instagram", link_type: "Link", path: "/channel/instagram", status: true, icon: "Instagram" },
        { title: "Telegram", link_type: "Link", path: "/channel/telegram", status: true, icon: "Send" },
        { title: "Facebook", link_type: "Link", path: "/channel/facebook", status: true, icon: "Facebook" },
      ],
    },
    {
      title: "Features",
      link_type: "Sub",
      mega_menu: true,
      mega_menu_type: "Link With Image",
      status: true,
      children: [
        // WhatsApp & Messaging Core
        { title: "Bulk Broadcast", link_type: "Link", path: "/product/broadcast_bulk_messages", description: "Send broadcast campaigns to thousands instantly", status: true, icon: "Send" },
        { title: "Shared Team Inbox", link_type: "Link", path: "/product/shared_team_inbox", description: "Centralized multi-agent chat inbox", status: true, icon: "Inbox" },
        { title: "WhatsApp CRM", link_type: "Link", path: "/whatsapp-crm", description: "Visual Kanban pipelines & lead management", status: true, icon: "Users" },
        { title: "WhatsApp Catalog", link_type: "Link", path: "/product/catalog", description: "Showcase products & collections in chat", status: true, icon: "ShoppingBag" },
        { title: "Click-to-WhatsApp Ads", link_type: "Link", path: "/product/ctwa", description: "Drive direct ad traffic to conversations", status: true, icon: "Sparkles" },
        { title: "WhatsApp Forms", link_type: "Link", path: "/product/whatsapp_forms", description: "Capture structured data with native forms", status: true, icon: "FileText" },
        
        // Automation & E-Commerce
        { title: "WhatsApp Automation", link_type: "Link", path: "/whatsapp-automation", description: "Visual flows, drip sequences & webhooks", status: true, icon: "Zap" },
        { title: "Instagram Automation", link_type: "Link", path: "/instagram-automation", description: "Auto-reply to DMs, story tags & Reel comments", status: true, icon: "Instagram" },
        { title: "Abandoned Cart Recovery", link_type: "Link", path: "/abandoned-cart-recovery", description: "Recover abandoned store checkouts automatically", status: true, icon: "ShoppingCart" },
        { title: "Appointment Booking", link_type: "Link", path: "/product/appointment_booking", description: "Self-serve calendar booking in chat", status: true, icon: "Calendar" },
        
        // AI Agents & Compliance
        { title: "AI Voice Calling", link_type: "Link", path: "/ai-call-agent", description: "Human-like AI phone agents for inbound/outbound calls", status: true, icon: "PhoneCall" },
        { title: "AI WhatsApp Agent", link_type: "Link", path: "/ai-whatsapp-agent", description: "RAG-powered AI chatbot trained on your docs", status: true, icon: "Brain" },
        { title: "MCP AI Agent", link_type: "Link", path: "/mcp-ai-agent", description: "Model Context Protocol tool execution runtime", status: true, icon: "Cpu" },
        { title: "DPDP Consent Manager", link_type: "Link", path: "/dpdp-consent", description: "100% compliant data consent & audit ledger", status: true, icon: "ShieldCheck" },
      ],
    },
    {
      title: "Industries",
      link_type: "Sub",
      mega_menu: true,
      mega_menu_type: "Link With Image" as const,
      status: true,
      children: [
        {
          title: "Bakers & Cake Shops",
          link_type: "Link",
          path: "/bakers-cake-shops",
          description: "Automate cake menus, custom design briefs & delivery slots",
          status: true,
          icon: "Cake",
        },
        {
          title: "Car Garages & Mechanics",
          link_type: "Link",
          path: "/car-garages-mechanics",
          description: "Service bay bookings, repair approvals & oil change reminders",
          status: true,
          icon: "Wrench",
        },
        {
          title: "Doctors & Health Clinics",
          link_type: "Link",
          path: "/doctors-health-clinics",
          description: "Doctor appointments, token booking & lab report delivery",
          status: true,
          icon: "HeartPulse",
        },
        {
          title: "Gym & Fitness Centres",
          link_type: "Link",
          path: "/gym-fitness-centres",
          description: "Free trial workout passes, trainer slots & renewal alerts",
          status: true,
          icon: "Dumbbell",
        },
        {
          title: "Handyman & Home Repair",
          link_type: "Link",
          path: "/handyman-services",
          description: "Plumbing, electrical repairs & technician live ETA dispatch",
          status: true,
          icon: "Wrench",
        },
        {
          title: "Pest Control Businesses",
          link_type: "Link",
          path: "/pest-control-businesses",
          description: "BHK treatment quotes, chemical safety & quarterly AMC renewals",
          status: true,
          icon: "ShieldAlert",
        },
        {
          title: "Restaurants & Bars",
          link_type: "Link",
          path: "/restaurant-bars",
          description: "Digital QR menus, table reservations & direct takeaway orders",
          status: true,
          icon: "Utensils",
        },
        {
          title: "Salons & Spas",
          link_type: "Link",
          path: "/salon-owners",
          description: "Stylist scheduling, haircut slots & pre-visit reminders",
          status: true,
          icon: "Sparkles",
        },
        {
          title: "Tours & Travels",
          link_type: "Link",
          path: "/tours-and-travels",
          description: "Holiday packages, day-wise PDF itineraries & visa uploads",
          status: true,
          icon: "Plane",
        },
        {
          title: "Yoga & Wellness Studios",
          link_type: "Link",
          path: "/yoga-wellness",
          description: "Trial class booking, Zoom links & monthly pass renewals",
          status: true,
          icon: "Sparkles",
        },
      ],
    },
    {
      title: "Pricing",
      link_type: "Link",
      path: "/pricing",
      status: true,
    },
    {
      title: "Resources",
      link_type: "Sub",
      status: true,
      children: [
        { title: "Help Center", link_type: "Link", path: ROUTES.HelpCenter, description: "FAQs, How-to's & more", status: true, icon: "LifeBuoy" },
        { title: "Guides", link_type: "Link", path: ROUTES.PublicGuides, description: "Setup walkthroughs & documentation", status: true, icon: "BookOpen" },
        { title: "FAQs", link_type: "Link", path: "/#faqs", description: "Quick answers to common questions", status: true, icon: "MessageCircleQuestionMark" },
      ],
    },
  ];

  // The nav is admin-editable, and the saved menu points Home at "/landing",
  // Pricing at "/landing#pricing" and FAQs at "/landing#faqs". /landing 308s to
  // "/", so every page on the site was linking its primary nav at a redirect.
  const toCanonicalPath = (path?: string): string | undefined => {
    if (!path) return path;
    if (path === "/landing") return "/";
    // Pricing moved from a homepage section to its own page.
    if (path === "/#pricing" || path === "/landing#pricing" || path === "#pricing") return "/pricing";
    if (path.startsWith("/landing#")) return path.slice("/landing".length);
    return path;
  };

  const normalizeMenuItem = (item: any): MenuItem => ({
    ...item,
    path: toCanonicalPath(item.path),
    ...(item.children ? { children: item.children.map(normalizeMenuItem) } : {}),
  });

  // Always use the organized standard feature & industry lists so navigation is clean, balanced and properly categorized
  const defaultIndustriesItem = defaultMenuItems.find((m) => m.title?.toLowerCase() === "industries");
  let rawMenuItems: MenuItem[] = [];

  if (headerData?.menu_items && headerData.menu_items.length > 0) {
    const filtered = headerData.menu_items
      .filter((item) => item.title?.toLowerCase() !== "services" && item.path !== "/services")
      .map((dynamicItem) => {
        if (dynamicItem.title?.toLowerCase() === "features") {
          const defaultFeatures = defaultMenuItems.find(
            (m) => m.title?.toLowerCase() === "features"
          );

          return {
            ...dynamicItem,
            mega_menu: true,
            mega_menu_type: "Link With Image" as const,
            children: defaultFeatures?.children || dynamicItem.children || [],
          };
        }
        if (dynamicItem.title?.toLowerCase() === "industries" || dynamicItem.title?.toLowerCase() === "industry") {
          return {
            ...dynamicItem,
            mega_menu: true,
            mega_menu_type: "Link With Image" as const,
            children: defaultIndustriesItem?.children || dynamicItem.children || [],
          };
        }
        return dynamicItem;
      });

    const hasIndustries = filtered.some((m) => m.title?.toLowerCase() === "industries" || m.title?.toLowerCase() === "industry");
    if (!hasIndustries && defaultIndustriesItem) {
      // Insert Industries after Features or Channels
      const featuresIdx = filtered.findIndex((m) => m.title?.toLowerCase() === "features");
      const insertAt = featuresIdx >= 0 ? featuresIdx + 1 : 2;
      filtered.splice(insertAt, 0, defaultIndustriesItem);
    }
    rawMenuItems = filtered;
  } else {
    rawMenuItems = defaultMenuItems;
  }

  // Telegram is hidden from the public site — constants/featureFlags.ts. The
  // filter runs on the merged list because the menu can also be authored in the
  // admin panel, where a Telegram link could be added back at any time.
  const menuItems = stripHiddenMenuItems(rawMenuItems.map(normalizeMenuItem));

  // The header logo was hardcoded to the bundled asset, so the logo uploaded in
  // Landing Page Setup -> Header was stored on the document and never rendered
  // anywhere. The admin value wins; the bundled white logo stays as the fallback
  // for a document with no logo configured and for a URL that fails to load.
  const fallbackLogoUrl = getUrlWithBasePath("/assets/logos/wapzio_white.png");
  const logoUrl = headerData?.logo_url?.trim() || fallbackLogoUrl;

  const scrollToSection = (id: string) => {
    const isLandingPage = pathname === "/" || pathname === ROUTES.Landing;
    if (!isLandingPage) {
      router.push(`${ROUTES.Landing}#${id}`);
      return;
    }
    const el = document.getElementById(id);
    if (!el) return;
    setActiveSection(id);
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const isAnchorLink = (path?: string) => {
    if (!path) return false;
    return path.startsWith("#") || (!path.startsWith("/") && !path.startsWith("http://") && !path.startsWith("https://") && !path.startsWith("mailto:") && !path.startsWith("tel:"));
  };

  const handleLinkClick = (item: MenuItem, e: React.MouseEvent) => {
    if (item.path && isAnchorLink(item.path)) {
      e.preventDefault();
      const cleanId = item.path.replace("#", "");
      scrollToSection(cleanId);
    }
  };

  const toggleMobileSubMenu = (title: string) => {
    setOpenMobileSubMenus((prev) => ({
      ...prev,
      [title]: !prev[title],
    }));
  };

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const observerOptions = {
      root: null,
      rootMargin: "-20% 0px -70% 0px",
      threshold: 0,
    };

    const handleIntersection = (entries: IntersectionObserverEntry[]) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) setActiveSection(entry.target.id);
      });
    };

    const observer = new IntersectionObserver(handleIntersection, observerOptions);
    const sections = ["home", "features", "support", "pricing", "contact"];
    sections.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  const handleAuthAction = () => {
    if (isAuthenticated) {
      router.push(ROUTES.Dashboard);
    } else {
      router.push(ROUTES.Login);
    }
  };

  return (
    <>
      <header className="fixed top-0 left-0 w-full z-40 bg-landing-theme-dark/95 backdrop-blur-md shadow-md border-b border-white-opacity-15">
        <div
          className={`
            max-w-[1440px] mx-auto
            px-4 sm:px-6 lg:px-10 xl:px-16
            flex items-center justify-between
            py-3
            transition-all duration-300
          `}
        >
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <Images src={logoUrl} fallbackSrc={fallbackLogoUrl} alt={`${app_name || "Wapzio"} logo`} width={100} height={40} unoptimized className="h-7.75 w-auto object-contain" />
          </Link>

          {/* ─── Desktop navigation ─── */}
          <nav className="header-desktop-nav items-center gap-8 flex-1 justify-center">
            {menuItems.filter((item) => item.status).map((item) => {
              if (item.link_type === "Sub") {
                return (
                  <ProductDropdown
                    key={item.title}
                    item={item}
                    scrollToSection={scrollToSection}
                  />
                );
              }

              const isAnchor = item.path && (item.path.startsWith("#") || !item.path.startsWith("/"));
              const cleanPath = item.path ? item.path.replace("#", "") : "";
              const isActive = activeSection === cleanPath;

              if (isAnchor) {
                return (
                  <a
                    key={item.title}
                    onClick={(e) => handleLinkClick(item, e)}
                    className={`relative text-[17px] font-medium transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1.5
                      ${isActive ? "text-white!" : "text-slate-300! hover:text-primary"}`}
                  >
                    {item.title}
                    {item.badge_text && (
                      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded text-white! ${item.badge_color === "green" ? "bg-emerald-500!" : item.badge_color === "black" ? "bg-black!" : item.badge_color === "yellow" ? "bg-amber-500!" : "bg-red-500!"}`}>
                        {item.badge_text}
                      </span>
                    )}
                    {isActive && (
                      <span className="absolute -bottom-5.75 left-1/2 -translate-x-1/2 flex flex-col items-center">
                        <span className="w-1 h-1 bg-primary rounded-full absolute -top-1.5" />
                        <span className="w-5 h-0.5 bg-primary rounded-full mt-1.5" />
                      </span>
                    )}
                  </a>
                );
              }

              return (
                <Link
                  key={item.title}
                  href={item.path || "#"}
                  target={item.target_blank ? "_blank" : undefined}
                  className="text-[17px] font-medium text-slate-300! hover:text-primary transition-colors whitespace-nowrap flex items-center gap-1.5"
                >
                  {item.title}
                  {item.badge_text && (
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded text-white! ${item.badge_color === "green" ? "bg-primary!" : item.badge_color === "black" ? "bg-black!" : item.badge_color === "yellow" ? "bg-amber-500!" : "bg-red-500!"}`}>
                      {item.badge_text}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right: Actions */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <CurrencyDropdown onDark />

            {/* Sign In — desktop only */}
            <div className="header-desktop-nav items-center">
              <Button
                className="bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-2 h-10 rounded-xl font-bold text-[15px] transition-all hover:scale-[1.02] active:scale-[0.98] whitespace-nowrap shadow-sm cursor-pointer"
                onClick={handleAuthAction}
              >
                {isAuthenticated ? "Dashboard" : "Sign In"}
              </Button>
            </div>

            {/* Hamburger — mobile/tablet only */}
            <button
              aria-label={isMenuOpen ? "Close menu" : "Open menu"}
              type="button"
              className="header-mobile-toggle text-white p-2 hover:bg-white/10 rounded-xl transition-colors cursor-pointer items-center justify-center bg-white/5 border border-white/10"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <X size={24} className="text-white" /> : <Menu size={24} className="text-white" />}
            </button>
          </div>
        </div>
      </header>

      {/* ─── Overlay (Outside header for full-viewport stacking) ─── */}
      {isMenuOpen && (
        <div
          id="mobile-drawer-overlay"
          className="fixed inset-0 bg-black/75 backdrop-blur-xs"
          style={{ zIndex: 99998 }}
          onClick={() => setIsMenuOpen(false)}
        />
      )}

      {/* ─── Mobile drawer (Outside header with full viewport height & top-level z-index) ─── */}
      <div
        id="mobile-navigation-drawer"
        className="fixed top-0 right-0 bottom-0 w-[300px] sm:w-[360px] max-w-[85vw] bg-[#07241b] border-l border-emerald-500/20 shadow-[0_0_50px_rgba(0,0,0,0.8)] flex flex-col transition-transform duration-300 ease-in-out text-white"
        style={{
          zIndex: 99999,
          transform: isMenuOpen ? "translateX(0)" : "translateX(100%)",
          visibility: isMenuOpen ? "visible" : "hidden",
          height: "100dvh",
        }}
      >
        <div className="flex flex-col h-full overflow-y-auto custom-scrollbar">
          {/* Drawer header */}
          <div className="flex items-center justify-between px-5 pt-5 pb-5 border-b border-white/10 shrink-0 bg-[#061e16]">
            <Link href="/" onClick={() => setIsMenuOpen(false)}>
              <Images src={logoUrl} fallbackSrc={fallbackLogoUrl} alt={`${app_name || "Wapzio"} logo`} width={90} height={34} unoptimized className="h-7 w-auto object-contain" />
            </Link>
            <button
              aria-label="Close menu"
              type="button"
              className="text-white p-2 hover:bg-white/10 rounded-lg transition-colors cursor-pointer flex items-center justify-center"
              onClick={() => setIsMenuOpen(false)}
            >
              <X size={22} className="text-white" />
            </button>
          </div>

          {/* Drawer nav */}
          <nav className="flex flex-col gap-1 px-4 pt-4 pb-8 flex-1">
            {menuItems.filter((item) => item.status).map((item) => {
              if (item.link_type === "Sub") {
                const isSubOpen = !!openMobileSubMenus[item.title];
                const subChildren = item.children || [];
                return (
                  <div key={item.title} className="mb-1">
                    <button
                      type="button"
                      onClick={() => toggleMobileSubMenu(item.title)}
                      className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-[15px] font-semibold transition-all cursor-pointer ${
                        isSubOpen ? "text-emerald-400 bg-white/10 shadow-sm" : "text-slate-200 hover:text-white hover:bg-white/5"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span>{item.title}</span>
                        {item.badge_text && (
                          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded text-white ${
                            item.badge_color === "green" ? "bg-emerald-500" : item.badge_color === "black" ? "bg-black" : item.badge_color === "yellow" ? "bg-amber-500" : "bg-red-500"
                          }`}>
                            {item.badge_text}
                          </span>
                        )}
                      </span>
                      <ChevronDown size={18} className={`transition-transform duration-300 ${isSubOpen ? "rotate-180 text-emerald-400" : "text-slate-400"}`} />
                    </button>

                    {isSubOpen && (
                      <div className="mt-1.5 ml-2 flex flex-col gap-1 border-l-2 border-emerald-500/30 pl-3">
                        {subChildren.filter((c) => c.status).map((child, idx) => {
                          const brand = getBrandTheme(child.title, child.icon);
                          const isAnchor = child.path && (child.path.startsWith("#") || !child.path.startsWith("/"));

                          const imageOrIcon = child.link_image ? (
                            <Images src={child.link_image} alt="" className="w-6 h-6 rounded-lg object-cover bg-white/5 border border-white/10 shrink-0" width={24} height={24} unoptimized />
                          ) : (
                            <div className={`w-6 h-6 rounded-md border flex items-center justify-center transition-all shrink-0 ${brand.pillClass}`}>
                              {brand.icon}
                            </div>
                          );

                          const content = (
                            <>
                              {imageOrIcon}
                              <span className={`flex-1 text-[13.5px] font-medium leading-snug text-slate-200 ${brand.hoverText} transition-colors`}>{child.title}</span>
                              {child.badge_text && (
                                <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded text-white ${
                                  child.badge_color === "green" ? "bg-emerald-500" : child.badge_color === "black" ? "bg-black" : child.badge_color === "yellow" ? "bg-amber-500" : "bg-red-500"
                                }`}>
                                  {child.badge_text}
                                </span>
                              )}
                            </>
                          );

                          if (isAnchor) {
                            return (
                              <a
                                key={`${child.path || child.title}-${idx}`}
                                onClick={(e) => {
                                  handleLinkClick(child, e);
                                  setIsMenuOpen(false);
                                }}
                                className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors group cursor-pointer"
                              >
                                {content}
                              </a>
                            );
                          }

                          return (
                            <Link
                              key={`${child.path || child.title}-${idx}`}
                              href={child.path || "#"}
                              target={child.target_blank ? "_blank" : undefined}
                              onClick={() => setIsMenuOpen(false)}
                              className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors group"
                            >
                              {content}
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              }

              const isAnchor = item.path && isAnchorLink(item.path);
              const cleanPath = item.path ? item.path.replace("#", "") : "";
              const isActive = activeSection === cleanPath;

              if (isAnchor) {
                return (
                  <a
                    key={item.title}
                    onClick={(e) => {
                      handleLinkClick(item, e);
                      setIsMenuOpen(false);
                    }}
                    className={`flex items-center justify-between px-3.5 py-3 rounded-xl text-[15px] font-semibold transition-all cursor-pointer ${
                      isActive ? "text-emerald-400 bg-white/10 shadow-sm" : "text-slate-200 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    <span>{item.title}</span>
                  </a>
                );
              }

              return (
                <Link
                  key={item.title}
                  href={item.path || "#"}
                  target={item.target_blank ? "_blank" : undefined}
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center justify-between px-3.5 py-3 rounded-xl text-[15px] font-semibold text-slate-200 hover:text-white hover:bg-white/5 transition-all"
                >
                  <span>{item.title}</span>
                </Link>
              );
            })}

            {/* CTA inside drawer */}
            <div className="mt-5 pt-5 border-t border-white/10">
              <Button
                className="bg-emerald-600 hover:bg-emerald-500 text-white w-full h-11 rounded-xl font-bold text-[15px] shadow-lg shadow-emerald-950/40 transition-all hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
                onClick={() => {
                  handleAuthAction();
                  setIsMenuOpen(false);
                }}
              >
                {isAuthenticated ? "Get Started" : "Sign In"}
              </Button>
            </div>
          </nav>
        </div>
      </div>
    </>
  );
};

export default Header;
