/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useContactInquiriesMutation } from "@/src/redux/api/contactApi";
import { Mail, Phone, Clock, ArrowRight, ShieldCheck, CheckCircle2, MessageSquare, Sparkles, MapPin, Navigation } from "lucide-react";
import React, { useState } from "react";
import { toast } from "sonner";
import { ConnectProps } from "../../types/landingPage";
import { Button } from "@/src/elements/ui/button";
import { Textarea } from "@/src/elements/ui/textarea";
import { Input } from "@/src/elements/ui/input";
import ScrollReveal from "./ScrollReveal";

function WhatsAppBrandIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.888 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
    </svg>
  );
}

import { useFormAnalytics } from "@/src/hooks/useFormAnalytics";

const Connect: React.FC<ConnectProps> = ({ data }) => {
  const { onFieldInteraction, onSubmitSuccess, onSubmitError } = useFormAnalytics({
    formId: "landing_contact_inquiry_form",
    formName: "Landing Page Contact Inquiry Form",
    formDestination: "/api/contact/inquiries",
  });

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [loading, setLoading] = useState(false);
  const [inquiries] = useContactInquiriesMutation();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    onFieldInteraction(name);
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || !formData.email || !formData.subject || !formData.message) {
      const missingField = !formData.name
        ? "name"
        : !formData.email
        ? "email"
        : !formData.subject
        ? "subject"
        : "message";
      onSubmitError("Required field is missing", missingField);
      toast.error("Please fill in all fields.");
      return;
    }

    setLoading(true);
    try {
      const response = await inquiries(formData).unwrap();
      onSubmitSuccess({
        subject_category: formData.subject ? "inquiry" : "general",
      });
      toast.success(response.message || "Your inquiry has been submitted successfully!");
      setFormData({ name: "", email: "", subject: "", message: "" });
    } catch (error: any) {
      onSubmitError(error.message || "Failed to submit inquiry");
      toast.error(error.message || "Failed to submit inquiry. Please try again.");
    }
    setLoading(false);
  };

  const phoneValue = data?.phone_no || "+91 7776953337";
  const emailValue = data?.email || "support@wapzio.com";

  return (
    <section id="contact" data-section="connect" className="py-8 sm:py-10 lg:py-12 bg-[#f8fafc] select-none overflow-hidden relative scroll-mt-16">
      {/* Anchor target for legacy #connect links */}
      <span id="connect" className="sr-only" />

      {/* Background Ambient Glow */}
      <div className="absolute top-1/3 right-1/4 w-[650px] h-[450px] bg-emerald-100/35 rounded-full blur-3xl pointer-events-none -z-10" />

      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 xl:px-16">
        
        {/* Section Header */}
        <ScrollReveal variant="fade-up" duration={700}>
          <div className="text-center max-w-3xl mx-auto mb-6 sm:mb-8">
            <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-emerald-50 border border-emerald-200/80 mb-4 shadow-2xs">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider">
                {data?.subtitle || "CONNECT WITH US"}
              </span>
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-950 tracking-tight leading-tight mb-4">
              {data?.title || "Get in Touch With Us"}
            </h2>

            {data?.description && (
              <p className="text-slate-600 text-base sm:text-lg leading-relaxed max-w-2xl mx-auto font-normal">
                {data.description}
              </p>
            )}
          </div>
        </ScrollReveal>

        {/* 2-Column Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          
          {/* ── Left Column: Direct WhatsApp & Contact Channels ── */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-5">
            
            {/* 1-Click WhatsApp Direct Card */}
            <ScrollReveal variant="card" delay={100} duration={750}>
              <div className="bg-gradient-to-br from-[#064e3b] via-[#047857] to-[#022c22] rounded-3xl p-6 sm:p-7 text-white shadow-xl shadow-emerald-950/15 relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-36 h-36 bg-emerald-400/10 rounded-full blur-2xl pointer-events-none" />
                
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-11 h-11 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-[#25D366] shadow-sm group-hover:scale-105 transition-transform">
                    <WhatsAppBrandIcon className="w-6 h-6 fill-[#25D366]" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-emerald-300 uppercase tracking-wider block">FASTEST RESPONSE</span>
                    <h3 className="text-lg font-bold text-white leading-tight">Chat on WhatsApp</h3>
                  </div>
                </div>

                <p className="text-emerald-100/90 text-sm leading-relaxed mb-5 font-normal">
                  Connect instantly with our product &amp; solutions specialists for live demos, API onboarding, and custom plans.
                </p>

                <a
                  href={`https://wa.me/${phoneValue.replace(/[^0-9]/g, "")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full bg-[#25D366] hover:bg-[#20bd5a] text-slate-950 font-bold py-3 px-4 rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-[#25D366]/20 hover:shadow-xl transition-all active:scale-[0.99] text-sm cursor-pointer"
                >
                  <WhatsAppBrandIcon className="w-4 h-4 fill-slate-950 shrink-0" />
                  <span>Start WhatsApp Chat</span>
                  <ArrowRight className="w-4 h-4 ml-1" />
                </a>
              </div>
            </ScrollReveal>

            {/* Direct Support Information Card */}
            <ScrollReveal variant="card" delay={200} duration={750}>
              <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-[0_4px_20px_rgba(0,0,0,0.03)] space-y-4">
                
                {/* Phone row */}
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0 border border-emerald-100">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">PHONE SUPPORT</span>
                    <a
                      href={`tel:${phoneValue.replace(/\s+/g, "")}`}
                      className="text-sm sm:text-base font-bold text-slate-900 hover:text-emerald-700 transition-colors"
                    >
                      {phoneValue}
                    </a>
                  </div>
                </div>

                <div className="border-t border-slate-100" />

                {/* Email row */}
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0 border border-emerald-100">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">EMAIL US</span>
                    <a
                      href={`mailto:${emailValue}`}
                      className="text-sm sm:text-base font-bold text-slate-900 hover:text-emerald-700 transition-colors"
                    >
                      {emailValue}
                    </a>
                  </div>
                </div>

                <div className="border-t border-slate-100" />

                {/* Response SLA */}
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0 border border-emerald-100">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">RESPONSE TIME</span>
                    <span className="text-sm sm:text-base font-bold text-slate-900">Usually under 2 hours</span>
                  </div>
                </div>

                {/* Trust guarantee badge */}
                <div className="pt-2 flex items-center gap-2 text-[11px] text-emerald-700 font-semibold bg-emerald-50/60 rounded-xl p-2.5 border border-emerald-100/80">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Official Meta Tech Provider · 99.9% Uptime SLA</span>
                </div>

              </div>
            </ScrollReveal>

          </div>

          {/* ── Right Column: Form Card ── */}
          <div className="lg:col-span-7 flex flex-col">
            <ScrollReveal variant="card" delay={150} duration={750}>
              <div className="bg-white rounded-3xl p-6 sm:p-8 lg:p-10 border border-slate-200/90 shadow-[0_4px_24px_rgba(0,0,0,0.03)] h-full flex flex-col justify-between">
                
                <div className="mb-6">
                  <h3 className="text-xl sm:text-2xl font-bold text-slate-950 tracking-tight">
                    Send Us a Message
                  </h3>
                  <p className="text-sm text-slate-500 mt-1">
                    Fill out the form below and our team will get back to you with custom solutions.
                  </p>
                </div>

                <form className="space-y-4 sm:space-y-5" onSubmit={handleSubmit}>
                  
                  {/* Full Name & Email Address Row */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                        Full Name
                      </label>
                      <Input
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        type="text"
                        placeholder="Rahul Sharma"
                        className="w-full h-12 rounded-xl border border-slate-200 bg-slate-50/40 px-4 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:bg-white focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                        Email Address
                      </label>
                      <Input
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        type="email"
                        placeholder="rahul@company.com"
                        className="w-full h-12 rounded-xl border border-slate-200 bg-slate-50/40 px-4 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:bg-white focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20"
                      />
                    </div>
                  </div>

                  {/* Subject Input */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      Subject
                    </label>
                    <Input
                      name="subject"
                      value={formData.subject}
                      onChange={handleChange}
                      type="text"
                      placeholder="e.g. Enterprise WhatsApp API & AI Voice Setup"
                      className="w-full h-12 rounded-xl border border-slate-200 bg-slate-50/40 px-4 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:bg-white focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20"
                    />
                  </div>

                  {/* Message Textarea */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      Message
                    </label>
                    <Textarea
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      placeholder="Tell us about your team size, expected message volume, or specific automation requirements..."
                      rows={5}
                      className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50/40 px-4 py-3 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:bg-white focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20"
                    />
                  </div>

                  {/* Submit Button */}
                  <Button
                    disabled={loading}
                    type="submit"
                    className="w-full h-13 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-sm font-bold text-white transition-all shadow-md shadow-emerald-700/25 active:scale-[0.99] disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {loading ? "Sending Message..." : "Send Message"}
                    {!loading && <ArrowRight className="w-4 h-4" />}
                  </Button>

                </form>
              </div>
            </ScrollReveal>
          </div>

        </div>

        {/* ── Compact & Balanced Office Location Card ── */}
        <ScrollReveal variant="fade-up" delay={250} duration={750}>
          <div className="mt-8 bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-[0_4px_24px_rgba(0,0,0,0.03)]">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              
              {/* Left Side: Address Details & Directions CTA */}
              <div className="lg:col-span-5 space-y-3.5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0 border border-emerald-100/80 shadow-2xs">
                    <MapPin className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider block">OUR LOCATION</span>
                    <h3 className="text-base sm:text-lg font-bold text-slate-950 leading-tight">Visit Wapzio Office</h3>
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
                  4th Floor, Office No 2, Gajanan Annex, Patil Lane Number 1, near Magnum Hospital, Patil Colony, Canada Corner, Nashik, Maharashtra 422005
                </p>

                <div className="pt-1">
                  <a
                    href="https://www.google.com/maps/place/Wapzio/@20.0061725,73.7665497,17z"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 bg-emerald-50 hover:bg-emerald-100/90 text-emerald-800 px-4 py-2 rounded-xl text-xs font-bold border border-emerald-200/70 transition-all hover:shadow-xs active:scale-95"
                  >
                    <Navigation className="w-3.5 h-3.5 text-emerald-700" />
                    <span>Get Directions</span>
                    <ArrowRight className="w-3.5 h-3.5 ml-0.5" />
                  </a>
                </div>
              </div>

              {/* Right Side: Proportional Compact Map */}
              <div className="lg:col-span-7">
                <div className="w-full h-[180px] sm:h-[200px] rounded-2xl overflow-hidden border border-slate-200/80 bg-slate-100 relative shadow-inner">
                  <iframe
                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3749.0558028407586!2d73.76654967390229!3d20.00617252211643!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bddeb862e6ff987%3A0x1406168f14bc9e35!2sWapzio!5e0!3m2!1sen!2sin!4v1789984970695!5m2!1sen!2sin"
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="strict-origin-when-cross-origin"
                    title="Wapzio Office Location"
                    className="w-full h-full"
                  />
                </div>
              </div>

            </div>
          </div>
        </ScrollReveal>

      </div>
    </section>
  );
};

export default Connect;
