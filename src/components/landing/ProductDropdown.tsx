"use client";

import { MenuItem, ProductDropdownProps } from "@/src/types/landingPage";
import * as LucideIcons from "lucide-react";
import { ArrowRight, ChevronDown, Sparkles } from "lucide-react";
import Link from "next/link";
import React, { useState } from "react";
import Images from "../../shared/Image";
import { Button } from "@/src/elements/ui/button";

const WhatsAppIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.746.953 3.71 1.456 5.711 1.457h.005c6.554 0 11.89-5.335 11.893-11.893a11.82 11.82 0 00-3.487-8.414z"/>
  </svg>
);

const InstagramIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
  </svg>
);

const TelegramIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.894 8.221l-1.97 9.28c-.145.658-.537.818-1.084.508l-3-2.21-1.446 1.394c-.14.18-.357.3-.535.3l.19-3.08 5.61-5.07c.244-.216-.054-.337-.375-.122l-6.93 4.364-2.98-.933c-.648-.203-.66-.648.135-.96l11.66-4.492c.54-.2 1.01.125.845.821z"/>
  </svg>
);

const FacebookIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
  </svg>
);

export const getBrandTheme = (title: string, iconName?: string) => {
  const t = title.toLowerCase();
  if (t.includes("whatsapp")) {
    return {
      icon: <WhatsAppIcon className="w-4 h-4" />,
      pillClass: "bg-[#25D366]/15 text-[#25D366] border-[#25D366]/30 group-hover/item:bg-[#25D366] group-hover/item:text-white group-hover/item:shadow-[0_0_12px_rgba(37,211,102,0.4)]",
      hoverText: "group-hover/item:text-[#25D366]",
    };
  }
  if (t.includes("instagram")) {
    return {
      icon: <InstagramIcon className="w-4 h-4" />,
      pillClass: "bg-[#E1306C]/15 text-[#E1306C] border-[#E1306C]/30 group-hover/item:bg-[#E1306C] group-hover/item:text-white group-hover/item:shadow-[0_0_12px_rgba(225,48,108,0.4)]",
      hoverText: "group-hover/item:text-[#E1306C]",
    };
  }
  if (t.includes("telegram")) {
    return {
      icon: <TelegramIcon className="w-4 h-4" />,
      pillClass: "bg-[#229ED9]/15 text-[#229ED9] border-[#229ED9]/30 group-hover/item:bg-[#229ED9] group-hover/item:text-white group-hover/item:shadow-[0_0_12px_rgba(34,158,217,0.4)]",
      hoverText: "group-hover/item:text-[#229ED9]",
    };
  }
  if (t.includes("facebook")) {
    return {
      icon: <FacebookIcon className="w-4 h-4" />,
      pillClass: "bg-[#1877F2]/15 text-[#1877F2] border-[#1877F2]/30 group-hover/item:bg-[#1877F2] group-hover/item:text-white group-hover/item:shadow-[0_0_12px_rgba(24,119,242,0.4)]",
      hoverText: "group-hover/item:text-[#1877F2]",
    };
  }

  const LucideIcon = iconName && (LucideIcons as any)[iconName];
  return {
    icon: LucideIcon ? <LucideIcon className="w-4 h-4 shrink-0" /> : <Sparkles className="w-4 h-4 shrink-0" />,
    pillClass: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30 group-hover/item:bg-emerald-500 group-hover/item:text-white group-hover/item:shadow-[0_0_12px_rgba(16,185,129,0.4)]",
    hoverText: "group-hover/item:text-emerald-300",
  };
};

const ProductDropdown = ({ item, scrollToSection }: ProductDropdownProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const children = item.children || [];

  const handleLinkClick = (child: MenuItem, e: React.MouseEvent) => {
    if (
      child.path &&
      (child.path.startsWith("#") || !child.path.startsWith("/"))
    ) {
      e.preventDefault();
      const cleanId = child.path.replace("#", "");
      scrollToSection(cleanId);
      setIsOpen(false);
    }
  };

  const renderMegaMenuContent = () => {
    const style = item.mega_menu_type || "Simple";

    switch (style) {
      case "Link With Image":
        return (
          <div className="w-[1020px] max-w-[96vw] bg-[#061e16]/95 border border-emerald-500/20 rounded-2xl shadow-[0_25px_60px_-15px_rgba(0,0,0,0.85)] backdrop-blur-2xl sm:p-5 p-4 max-h-[540px] overflow-y-auto custom-scrollbar">
            <div className="mb-3 pb-2 border-b border-white/10 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 block">
                {item.title}
              </span>
              <span className="text-[11px] text-slate-400 font-medium">All capabilities</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-3 gap-y-2.5">
              {children.map((child, idx) => {
                const brand = getBrandTheme(child.title, child.icon);
                return (
                  <Link
                    key={`${child.path || child.title}-${idx}`}
                    href={child.path || "#"}
                    target={child.target_blank ? "_blank" : undefined}
                    onClick={(e) => handleLinkClick(child, e)}
                    className="group/item flex items-start gap-2.5 p-2 rounded-xl hover:bg-white/[0.08] border border-transparent hover:border-emerald-500/20 transition-all duration-200"
                  >
                    <div className="shrink-0 mt-0.5">
                      {child.link_image ? (
                        <Images
                          src={child.link_image}
                          alt=""
                          className="w-8 h-8 rounded-lg object-cover bg-white/5 border border-white/10"
                          width={32}
                          height={32}
                          unoptimized
                        />
                      ) : (
                        <div className={`w-8 h-8 rounded-lg border flex items-center justify-center transition-all duration-200 ${brand.pillClass}`}>
                          {brand.icon}
                        </div>
                      )}
                    </div>
                    <div className="flex flex-col gap-0.5 min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className={`text-[13.5px] font-bold text-white ${brand.hoverText} transition-colors truncate`}>
                          {child.title}
                        </span>
                        {child.badge_text && (
                          <span
                            className={`text-[8.5px] font-bold px-1 py-0.2 rounded text-white ${child.badge_color === "green" ? "bg-emerald-500" : child.badge_color === "black" ? "bg-black" : child.badge_color === "yellow" ? "bg-amber-500" : "bg-red-500"}`}
                          >
                            {child.badge_text}
                          </span>
                        )}
                      </div>
                      <p className="text-[11.5px] text-slate-300 leading-snug font-normal line-clamp-1">
                        {child.description}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        );

      case "Side Banner":
        return (
          <div className="w-[840px] bg-[#061e16]/95 border border-emerald-500/20 rounded-2xl shadow-[0_25px_60px_-15px_rgba(0,0,0,0.85)] backdrop-blur-2xl grid grid-cols-12 gap-6 p-6">
            <div className="col-span-8 space-y-4">
              <span className="text-[12px] font-bold tracking-wider text-emerald-400 uppercase block">
                {item.title}
              </span>
              <div className="grid grid-cols-2 gap-3">
                {children.map((child, idx) => {
                  const brand = getBrandTheme(child.title, child.icon);
                  return (
                    <Link
                      key={`${child.path || child.title}-${idx}`}
                      href={child.path || "#"}
                      target={child.target_blank ? "_blank" : undefined}
                      onClick={(e) => handleLinkClick(child, e)}
                      className="group/item flex items-start gap-3 p-2.5 rounded-xl hover:bg-white/[0.08] border border-transparent hover:border-emerald-500/20 transition-all duration-200"
                    >
                      <div className="shrink-0 mt-0.5">
                        {child.link_image ? (
                          <Images
                            src={child.link_image}
                            alt=""
                            className="w-8 h-8 rounded-lg object-cover bg-white/5 border border-white/10"
                            width={32}
                            height={32}
                            unoptimized
                          />
                        ) : (
                          <div className={`w-8 h-8 rounded-lg border flex items-center justify-center transition-all duration-200 ${brand.pillClass}`}>
                            {brand.icon}
                          </div>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className={`text-[14px] font-bold text-white ${brand.hoverText} transition-colors`}>
                            {child.title}
                          </span>
                          {child.badge_text && (
                            <span
                              className={`text-[9px] font-bold px-1.5 py-0.5 rounded text-white ${child.badge_color === "green" ? "bg-emerald-500" : child.badge_color === "black" ? "bg-black" : child.badge_color === "yellow" ? "bg-amber-500" : "bg-red-500"}`}
                            >
                              {child.badge_text}
                            </span>
                          )}
                        </div>
                        <p className="text-[11.5px] text-slate-300 leading-snug line-clamp-1 mt-0.5">
                          {child.description}
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
            {/* Promo Banner sidebar */}
            <div className="col-span-4 bg-gradient-to-br from-emerald-600/25 via-emerald-800/15 to-transparent border border-emerald-500/30 rounded-xl p-5 flex flex-col justify-between">
              <div>
                <span className="inline-block text-[10px] font-bold tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2.5 py-1 rounded-full uppercase mb-3">
                  Wapzio Pro
                </span>
                <h4 className="text-[16px] font-bold text-white leading-snug">
                  Build Custom Bots in Minutes
                </h4>
                <p className="text-[12px] text-slate-300 mt-2 leading-relaxed">
                  Engage customers with automated WhatsApp workflows & broadcasts.
                </p>
              </div>
              <Link
                href="/auth/register"
                className="group/btn flex items-center gap-2 text-emerald-400 font-bold text-[13px] hover:text-white transition-colors mt-4"
              >
                Start Free Trial
                <ArrowRight className="w-4 h-4 transition-transform group-hover/btn:translate-x-1" />
              </Link>
            </div>
          </div>
        );

      case "Simple":
      default:
        return (
          <div className="w-[880px] max-w-[96vw] bg-[#061e16]/95 border border-emerald-500/20 rounded-2xl shadow-[0_25px_60px_-15px_rgba(0,0,0,0.85)] backdrop-blur-2xl p-5 max-h-[540px] overflow-y-auto custom-scrollbar">
            <span className="text-[11px] font-bold tracking-wider text-emerald-400 uppercase block mb-3">
              {item.title}
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {children.map((child, idx) => {
                const brand = getBrandTheme(child.title, child.icon);
                return (
                  <Link
                    key={`${child.path || child.title}-${idx}`}
                    href={child.path || "#"}
                    target={child.target_blank ? "_blank" : undefined}
                    onClick={(e) => handleLinkClick(child, e)}
                    className="group/item flex items-center gap-2.5 p-2 rounded-xl hover:bg-white/[0.08] border border-transparent hover:border-emerald-500/20 transition-all duration-200"
                  >
                    <div className="shrink-0">
                      {child.link_image ? (
                        <Images
                          src={child.link_image}
                          alt=""
                          className="w-7 h-7 rounded-lg object-cover bg-white/5 border border-white/10"
                          width={28}
                          height={28}
                          unoptimized
                        />
                      ) : (
                        <div className={`w-7 h-7 rounded-lg border flex items-center justify-center transition-all duration-200 ${brand.pillClass}`}>
                          {brand.icon}
                        </div>
                      )}
                    </div>
                    <span className={`text-[14px] font-semibold text-white ${brand.hoverText} transition-colors flex-1 truncate`}>
                      {child.title}
                    </span>
                    {child.badge_text && (
                      <span
                        className={`text-[9px] font-bold px-1.5 py-0.5 rounded text-white ${child.badge_color === "green" ? "bg-emerald-500" : child.badge_color === "black" ? "bg-black" : child.badge_color === "yellow" ? "bg-amber-500" : "bg-red-500"}`}
                      >
                        {child.badge_text}
                      </span>
                    )}
                    <ArrowRight className="w-3.5 h-3.5 text-emerald-400 opacity-0 group-hover/item:opacity-100 group-hover/item:translate-x-0.5 transition-all shrink-0" />
                  </Link>
                );
              })}
            </div>
          </div>
        );
    }
  };

  return (
    <div
      className="relative group"
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
    >
      <Button
        variant="unstyled"
        className={`flex items-center bg-transparent! p-0! gap-1.5 text-[17px] font-medium transition-colors cursor-pointer py-2 ${
          isOpen ? "text-white!" : "text-slate-300! hover:text-white!"
        }`}
      >
        <span>{item.title}</span>
        {item.badge_text && (
          <span
            className={`text-[9px] font-bold px-1.5 py-0.5 rounded text-white! ${
              item.badge_color === "green"
                ? "bg-emerald-500!"
                : item.badge_color === "black"
                ? "bg-black!"
                : item.badge_color === "yellow"
                ? "bg-amber-500!"
                : "bg-red-500!"
            }`}
          >
            {item.badge_text}
          </span>
        )}
        <ChevronDown
          className={`w-4 h-4 text-slate-300 transition-transform duration-300 ${
            isOpen ? "rotate-180 text-emerald-400" : ""
          }`}
        />
      </Button>

      {item.mega_menu ? (
        <div
          className={`absolute left-1/2 -translate-x-1/2 top-full pt-3 transition-all duration-300 ${
            isOpen ? "opacity-100 visible translate-y-0" : "opacity-0 invisible -translate-y-2 pointer-events-none"
          }`}
        >
          {renderMegaMenuContent()}
        </div>
      ) : (
        /* Regular classic dropdown (e.g. Channels & Resources) */
        <div
          className={`absolute left-0 top-full pt-3 transition-all duration-300 ${
            isOpen ? "opacity-100 visible translate-y-0" : "opacity-0 invisible -translate-y-2 pointer-events-none"
          }`}
        >
          <div className="w-[240px] bg-[#061e16]/95 border border-emerald-500/20 rounded-2xl shadow-[0_25px_60px_-15px_rgba(0,0,0,0.85)] backdrop-blur-2xl p-2.5 flex flex-col gap-1">
            {children.map((child, idx) => {
              const brand = getBrandTheme(child.title, child.icon);
              return (
                <Link
                  key={`${child.path || child.title}-${idx}`}
                  href={child.path || "#"}
                  target={child.target_blank ? "_blank" : undefined}
                  onClick={(e) => handleLinkClick(child, e)}
                  className="group/item flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-white/[0.08] border border-transparent hover:border-emerald-500/20 transition-all duration-200 cursor-pointer"
                >
                  <div className="shrink-0">
                    {child.link_image ? (
                      <Images
                        src={child.link_image}
                        alt=""
                        className="w-7 h-7 rounded-lg object-cover bg-white/5 border border-white/10"
                        width={28}
                        height={28}
                        unoptimized
                      />
                    ) : (
                      <div className={`w-8 h-8 rounded-xl border flex items-center justify-center transition-all duration-200 ${brand.pillClass}`}>
                        {brand.icon}
                      </div>
                    )}
                  </div>
                  <span className={`text-[14.5px] font-semibold text-slate-100 ${brand.hoverText} flex-1 truncate transition-colors`}>
                    {child.title}
                  </span>
                  {child.badge_text && (
                    <span
                      className={`text-[9px] font-bold px-1.5 py-0.5 rounded text-white ${
                        child.badge_color === "green"
                          ? "bg-emerald-500"
                          : child.badge_color === "black"
                          ? "bg-black"
                          : child.badge_color === "yellow"
                          ? "bg-amber-500"
                          : "bg-red-500"
                      }`}
                    >
                      {child.badge_text}
                    </span>
                  )}
                  <ArrowRight className="w-3.5 h-3.5 text-emerald-400 opacity-0 group-hover/item:opacity-100 group-hover/item:translate-x-0.5 transition-all shrink-0" />
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductDropdown;
