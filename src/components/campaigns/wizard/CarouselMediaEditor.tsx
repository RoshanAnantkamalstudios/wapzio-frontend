"use client";

import { Input } from "@/src/elements/ui/input";
import { Label } from "@/src/elements/ui/label";
import { Attachment } from "@/src/types/components";
import { CloudUpload, Image as ImageIcon, Link, MessageSquareReply, Phone, PlayCircle, Type, X } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { toast } from "sonner";
import MediaSelectionModal from "../../chat/MediaSelectionModal";
import { Button } from "@/src/elements/ui/button";
import { CampaignCard, TemplateCarouselCard } from "@/src/types/campaign";

type TemplateCardButton = { type: string; text: string; url?: string; example?: string[] };

/** The builder stores a couple of legacy aliases; send-time only knows Meta's three. */
export const normalizeButtonType = (type: string) => {
  const t = (type || "").toLowerCase();
  if (t === "website") return "url";
  if (t === "phone_call") return "phone_number";
  return t;
};

const BUTTON_META: Record<string, { label: string; icon: React.ReactNode }> = {
  url: { label: "Website", icon: <Link size={12} className="text-sky-500" /> },
  quick_reply: { label: "Quick reply", icon: <MessageSquareReply size={12} className="text-emerald-500" /> },
  phone_number: { label: "Phone", icon: <Phone size={12} className="text-violet-500" /> },
};

const CardHeaderMedia = ({ cardIndex, headerFormat, link, localFile, onHeaderChange }: { cardIndex: number; headerFormat: string; link: string; localFile?: File; onHeaderChange: (val: { link: string; localFile?: File }) => void }) => {
  const [isMediaModalOpen, setIsMediaModalOpen] = useState(false);

  const isImage = headerFormat === "image";
  const isVideo = headerFormat === "video";

  const handleMediaSelect = (selectedMedia: Attachment[]) => {
    if (selectedMedia.length > 0) {
      const media = selectedMedia[0];
      if (media.fileUrl) {
        onHeaderChange({ link: media.fileUrl, localFile: media.localFile });
        toast.success(`Card ${cardIndex + 1} media selected`);
      }
    }
  };

  const handleClearMedia = () => {
    onHeaderChange({ link: "", localFile: undefined });
  };

  return (
    <div className="space-y-3">
      {link ? (
        <div className="relative rounded-xl border border-slate-200 dark:border-(--card-border-color) overflow-hidden bg-slate-50 dark:bg-(--dark-body)">
          <div className="flex items-center gap-3 p-3">
            <div className="w-16 h-16 rounded-lg overflow-hidden shrink-0 bg-slate-200 dark:bg-slate-800 flex items-center justify-center">{isImage ? <Image src={link} alt={`Card ${cardIndex + 1}`} width={64} height={64} className="w-full h-full object-cover" unoptimized /> : isVideo ? <video src={link} className="w-full h-full object-cover" muted /> : <ImageIcon size={24} className="text-slate-400" />}</div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-slate-600 dark:text-slate-300 truncate">Media selected</p>
              <p className="text-[10px] text-slate-400 truncate">{link.substring(0, 60)}...</p>
            </div>
            <Button onClick={handleClearMedia} className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/30 dark:hover:bg-rose-900/40 text-rose-400 hover:text-rose-600 transition-colors shrink-0">
              <X size={14} />
            </Button>
          </div>
          <div className="px-3 pb-3">
            <Button type="button" onClick={() => setIsMediaModalOpen(true)} className="w-full text-xs font-bold text-primary hover:text-primary/80 transition-colors py-1.5 rounded-lg bg-primary/5 hover:bg-primary/10">
              Replace Media
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-200 dark:border-(--card-border-color) bg-slate-50/50 dark:bg-(--dark-body) p-6 cursor-pointer transition-colors hover:border-primary/40 hover:bg-primary/5" onClick={() => setIsMediaModalOpen(true)}>
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
            <CloudUpload size={20} className="text-primary" />
          </div>
          <p className="text-xs font-bold text-slate-600 dark:text-slate-300">Select {headerFormat} from media library</p>
          <p className="text-[10px] text-slate-405">Choose from your uploaded media</p>
        </div>
      )}

      <div className="flex items-center gap-2">
        <div className="flex-1 h-px bg-slate-200 dark:bg-(--table-hover)" />
        <span className="text-[10px] font-bold text-slate-400 uppercase">or paste url</span>
        <div className="flex-1 h-px bg-slate-200 dark:bg-(--table-hover)" />
      </div>

      <Input placeholder={`https://example.com/${isVideo ? "video.mp4" : "image.jpg"}`} value={link} onChange={(e) => onHeaderChange({ link: e.target.value, localFile: undefined })} className="h-11 bg-slate-50 dark:bg-(--dark-body) rounded-xl" />

      <MediaSelectionModal isOpen={isMediaModalOpen} onClose={() => setIsMediaModalOpen(false)} onSelect={handleMediaSelect} />
    </div>
  );
};

/** Positional variables are the only kind Meta accepts inside a carousel card. */
export const cardBodyVariables = (text: string) => (text || "").match(/{{\s*\d+\s*}}/g) || [];

/** The approved body with each {{n}} replaced by what the sender typed, for the preview. */
export const fillCardBody = (text: string, params: string[] = []) => {
  let i = 0;
  return (text || "").replace(/{{\s*\d+\s*}}/g, () => params[i++] || "");
};

/**
 * The card body is fixed by the approved template — Meta sends its text, not ours — so it
 * is shown rather than edited. Only the {{n}} placeholders inside it take values, and one
 * value goes to every recipient of the campaign.
 */
const CardBodyEditor = ({ text, params, example, onChange }: { text: string; params: string[]; example: string[]; onChange: (index: number, value: string) => void }) => {
  if (!text) return null;
  const variables = cardBodyVariables(text);

  return (
    <div className="space-y-2">
      <Label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
        <Type size={11} /> Card body
      </Label>
      <p className="rounded-lg border border-slate-100 dark:border-(--card-border-color) bg-slate-50/60 dark:bg-(--dark-body) p-3 text-xs text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">{text}</p>

      {variables.length === 0 ? (
        <p className="text-[10px] text-slate-400">Set when the template was approved — it goes out exactly as written.</p>
      ) : (
        <div className="space-y-2">
          {variables.map((token, vIndex) => (
            <div key={`${token}-${vIndex}`} className="flex items-center gap-2">
              <span className="shrink-0 text-[10px] font-black text-primary w-10">{token.replace(/\s/g, "")}</span>
              <Input placeholder={example[vIndex] || `Value for ${token.replace(/\s/g, "")}`} value={params[vIndex] ?? ""} onChange={(e) => onChange(vIndex, e.target.value)} className="h-9 bg-white dark:bg-(--page-body-bg) rounded-lg text-xs" />
            </div>
          ))}
          <p className="text-[10px] text-slate-400">The same value is sent to every recipient of this campaign.</p>
        </div>
      )}
    </div>
  );
};

/**
 * Per-card button values. A card carries up to two buttons and the approved template
 * fixes their type and order, so this only collects what each one sends:
 * a quick reply's payload, and the piece that fills {{1}} in a dynamic link.
 * Static links and phone numbers need nothing and are shown read-only.
 */
const CardButtonsEditor = ({ templateButtons, values, onChange }: { templateButtons: TemplateCardButton[]; values: CampaignCard["buttons"]; onChange: (buttonIndex: number, patch: Partial<CampaignCard["buttons"][number]>) => void }) => {
  if (!templateButtons.length) return null;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
          <MessageSquareReply size={11} /> Card buttons
        </Label>
        <span className="text-[10px] font-bold text-slate-400">
          {templateButtons.length}/2 — same on every card
        </span>
      </div>

      <div className="space-y-2">
        {templateButtons.map((tmplButton, btnIndex) => {
          const type = normalizeButtonType(tmplButton.type);
          const meta = BUTTON_META[type] || BUTTON_META.quick_reply;
          const value = values?.[btnIndex];
          const url = tmplButton.url || "";
          const isDynamicUrl = type === "url" && url.includes("{{");

          return (
            <div key={btnIndex} className="rounded-lg border border-slate-100 dark:border-(--card-border-color) bg-slate-50/60 dark:bg-(--dark-body) p-3 space-y-2">
              <div className="flex items-center gap-2">
                <span className="w-4 h-4 flex items-center justify-center rounded-full bg-primary/10 text-primary text-[9px] font-black shrink-0">{btnIndex + 1}</span>
                {meta.icon}
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300 truncate">{tmplButton.text || meta.label}</span>
                <span className="text-[10px] font-bold uppercase text-slate-400 shrink-0">{meta.label}</span>
              </div>

              {type === "quick_reply" && (
                <div className="space-y-1">
                  <Input placeholder={tmplButton.text || "Reply payload"} value={value?.payload ?? ""} onChange={(e) => onChange(btnIndex, { payload: e.target.value })} className="h-9 bg-white dark:bg-(--page-body-bg) rounded-lg text-xs" />
                  <p className="text-[10px] text-slate-400">Comes back to you when the button is tapped — keep it matching your bot keyword. Blank falls back to the button label.</p>
                </div>
              )}

              {isDynamicUrl && (
                <div className="space-y-1">
                  <Input placeholder={tmplButton.example?.[0] || "value for {{1}}"} value={value?.url_value ?? ""} onChange={(e) => onChange(btnIndex, { url_value: e.target.value })} className="h-9 bg-white dark:bg-(--page-body-bg) rounded-lg text-xs" />
                  <p className="text-[10px] text-slate-400 truncate">Fills the variable in {url} — send only the changing part, not the whole link.</p>
                </div>
              )}

              {type === "url" && !isDynamicUrl && <p className="text-[10px] text-slate-400 truncate">Fixed link: {url || "—"}</p>}

              {type === "phone_number" && <p className="text-[10px] text-slate-400">Dials the number set on the template — nothing to fill in.</p>}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const CarouselMediaEditor = ({ cards, templateCards, onChange }: { cards: CampaignCard[]; templateCards: TemplateCarouselCard[]; onChange: (cards: CampaignCard[]) => void }) => {
  const updateCard = (i: number, field: "header", value: { link: string; localFile?: File }) => {
    const next = cards.map((c, idx) => {
      if (idx !== i) return c;
      if (field === "header") return { ...c, header: { ...c.header, ...value } };
      return c;
    });
    onChange(next);
  };

  const updateBodyParam = (cardIndex: number, paramIndex: number, value: string) => {
    const next = cards.map((card, idx) => {
      if (idx !== cardIndex) return card;
      const params = [...(card.body_params || [])];
      while (params.length <= paramIndex) params.push("");
      params[paramIndex] = value;
      return { ...card, body_params: params };
    });
    onChange(next);
  };

  // Cards saved before a button was added carry a short buttons array; padding here
  // keeps every slot editable instead of dropping the second button's value.
  const updateButton = (cardIndex: number, buttonIndex: number, patch: Partial<CampaignCard["buttons"][number]>, templateButton: TemplateCardButton) => {
    const next = cards.map((card, idx) => {
      if (idx !== cardIndex) return card;
      const buttons = [...(card.buttons || [])];
      while (buttons.length <= buttonIndex) buttons.push({ type: normalizeButtonType(templateButton.type), text: templateButton.text || "" });
      buttons[buttonIndex] = { ...buttons[buttonIndex], ...patch };
      return { ...card, buttons };
    });
    onChange(next);
  };

  return (
    <div className="space-y-4">
      {templateCards.map((tCard, i) => {
        const card = cards[i];
        if (!card) return null;

        const headerComp = tCard.components?.find((c) => c.type === "header");
        const headerFormat = headerComp?.format || "image";
        const templateButtons = (tCard.components?.find((c) => c.type === "buttons")?.buttons || []) as TemplateCardButton[];
        const bodyComp = tCard.components?.find((c) => c.type === "body");
        const bodyExamples = bodyComp?.example?.body_text?.[0] || [];

        return (
          <div key={i} className="rounded-lg border border-slate-100 dark:bg-(--page-body-bg) dark:border-none overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3 bg-slate-50 dark:bg-(--page-body-bg) border-b border-slate-100 dark:border-(--card-border-color)">
              <span className="text-[11px] font-black uppercase tracking-widest text-slate-500">Card {i + 1}</span>
              <span className="text-[10px] font-medium text-slate-405 italic">Header: {headerFormat}</span>
            </div>
            <div className="p-5 space-y-4">
              <div className="space-y-1.5">
                <Label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                  {headerFormat === "video" ? <PlayCircle size={11} /> : <ImageIcon size={11} />} Header {headerFormat === "video" ? "Video" : "Image"}
                </Label>
                <CardHeaderMedia cardIndex={i} headerFormat={headerFormat} link={card.header.link} localFile={card.header.localFile} onHeaderChange={(val) => updateCard(i, "header", val)} />
              </div>

              <CardBodyEditor text={bodyComp?.text || ""} params={card.body_params || []} example={bodyExamples} onChange={(vIndex, value) => updateBodyParam(i, vIndex, value)} />

              <CardButtonsEditor templateButtons={templateButtons} values={card.buttons} onChange={(btnIndex, patch) => updateButton(i, btnIndex, patch, templateButtons[btnIndex])} />
            </div>
          </div>
        );
      })}
    </div>
  );
};
