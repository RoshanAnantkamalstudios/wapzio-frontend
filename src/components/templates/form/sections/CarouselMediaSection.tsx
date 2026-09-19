"use client";

import { Input } from "@/src/elements/ui/input";
import { Label } from "@/src/elements/ui/label";
import { Textarea } from "@/src/elements/ui/textarea";
import { ButtonTemplate, CarouselButtonType, CarouselMediaSectionProps, CarouselMediaType, MediaCard } from "@/src/types/components/template";
import { AlertCircle, ArrowDown, ArrowUp, Copy, Image as ImageIcon, Link, MessageSquareReply, Phone, Plus, Trash2, TriangleAlert, Video, X } from "lucide-react";
import { useEffect, useMemo, useRef } from "react";
import { toast } from "sonner";
import CharacterCountWrapper from "@/src/shared/CharacterCountWrapper";
import { Button } from "@/src/elements/ui/button";
import { useAppSelector } from "@/src/redux/hooks";
import { CAROUSEL_LIMITS, CAROUSEL_MEDIA_ACCEPT, cardHasMedia, extractCardVariables } from "../carouselMedia";
import { getResolvedImageUrl } from "@/src/utils/image";

const Required = () => <span className="text-red-500">*</span>;

const FieldError = ({ message }: { message?: string }) =>
  message ? (
    <p className="flex items-center gap-1 text-[11px] font-bold text-rose-500 mt-1">
      <AlertCircle size={11} className="shrink-0" />
      {message}
    </p>
  ) : null;

const BUTTON_META: Record<CarouselButtonType, { label: string; icon: React.ReactNode }> = {
  url: { label: "URL Button", icon: <Link size={14} className="text-sky-500" /> },
  quick_reply: { label: "Quick Reply", icon: <MessageSquareReply size={14} className="text-emerald-500" /> },
  phone_number: { label: "Phone Number", icon: <Phone size={14} className="text-violet-500" /> },
};

/** Object URL for a freshly picked file, revoked when the file changes or unmounts. */
const useCardPreview = (card: MediaCard) => {
  const objectUrl = useMemo(() => (card.file ? URL.createObjectURL(card.file) : null), [card.file]);

  useEffect(() => {
    if (!objectUrl) return;
    return () => URL.revokeObjectURL(objectUrl);
  }, [objectUrl]);

  return objectUrl || (card.media_url ? getResolvedImageUrl(card.media_url) : null);
};

const CardMediaField = ({ card, mediaType, error, onPick, onClear, maxLimitMB }: { card: MediaCard; mediaType: CarouselMediaType; error?: string; onPick: (file: File) => void; onClear: () => void; maxLimitMB: number }) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const previewUrl = useCardPreview(card);
  const isStored = !card.file && Boolean(card.media_url || card.media_handle);

  return (
    <div className="space-y-2">
      <Label className="text-xs font-bold text-slate-600 dark:text-gray-400">
        Card {mediaType === "video" ? "Video" : "Image"} <Required />
      </Label>
      <Input
        type="file"
        accept={CAROUSEL_MEDIA_ACCEPT[mediaType]}
        className="hidden"
        ref={inputRef}
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) onPick(file);
        }}
      />

      {previewUrl || card.media_handle ? (
        <div className={`flex items-center gap-3 p-3 rounded-lg border ${error ? "border-rose-300 bg-rose-50/50 dark:border-rose-500/40 dark:bg-rose-500/5" : "border-emerald-100 bg-emerald-50/50 dark:border-emerald-500/20 dark:bg-emerald-500/5"}`}>
          <div className="w-14 h-14 rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
            {previewUrl && mediaType === "image" ? (
              // A blob/CDN url that Next's optimizer can't process — plain img keeps it simple.
              // eslint-disable-next-line @next/next/no-img-element
              <img src={previewUrl} alt="Card media" className="w-full h-full object-cover" />
            ) : previewUrl && mediaType === "video" ? (
              <video src={previewUrl} className="w-full h-full object-cover" muted />
            ) : (
              <ImageIcon size={18} className="text-slate-400" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-slate-700 dark:text-slate-300 truncate">{card.file ? card.file.name : isStored ? "Current media" : "Uploaded media"}</p>
            <p className="text-[10px] font-bold uppercase text-emerald-600">{card.file ? `${(card.file.size / (1024 * 1024)).toFixed(2)} MB` : "Already uploaded — replace to change it"}</p>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <Button type="button" onClick={() => inputRef.current?.click()} className="px-3! py-1.5! h-8! rounded-lg! bg-white! dark:bg-(--page-body-bg)! border! border-slate-200! dark:border-(--card-border-color)! text-[11px]! font-bold! text-slate-600! dark:text-slate-300! hover:border-primary! transition-all">
              Replace
            </Button>
            <Button type="button" onClick={onClear} className="p-1.5! text-slate-400! hover:text-rose-500! rounded-lg! transition-all bg-[unset]! h-8!">
              <X size={16} />
            </Button>
          </div>
        </div>
      ) : (
        <div onClick={() => inputRef.current?.click()} className={`border-2 border-dashed rounded-lg p-6 flex flex-col items-center justify-center cursor-pointer transition-all hover:border-primary hover:bg-emerald-50/20 dark:hover:bg-(--table-hover) ${error ? "border-rose-300 dark:border-rose-500/40 bg-rose-50/30 dark:bg-rose-500/5" : "border-slate-200 dark:border-(--card-border-color)"}`}>
          {mediaType === "video" ? <Video size={24} className="text-slate-300 mb-2" /> : <ImageIcon size={24} className="text-slate-300 mb-2" />}
          <p className="text-xs font-bold text-slate-400">Click to upload {mediaType}</p>
          <p className="text-[10px] text-slate-400">{mediaType === "video" ? "MP4, 3GPP" : "JPG, PNG"} (Max {maxLimitMB}MB)</p>
        </div>
      )}
      <FieldError message={error} />
    </div>
  );
};

export const CarouselMediaSection = ({
  buttonTemplates,
  cards,
  mediaType,
  setMediaType,
  errors,
  showErrors,
  onAddButtonTemplate,
  onRemoveButtonTemplate,
  onChangeButtonTemplateType,
  onMoveButtonTemplate,
  onAddCard,
  onRemoveCard,
  onDuplicateCard,
  onMoveCard,
  onUpdateCard,
  onUpdateCardBody,
  onUpdateCardVariable,
  onAddCardVariable,
  onUpdateCardButtonValue,
}: CarouselMediaSectionProps) => {
  const { setting } = useAppSelector((state) => state.setting);
  const maxLimitMB = (mediaType === "video" ? setting?.video_file_limit : setting?.image_file_limit) || (mediaType === "video" ? 16 : 5);

  const errorFor = (cardId: string) => (showErrors ? errors.cards[cardId] : undefined);
  const generalErrors = showErrors ? errors.general : [];

  const storedMediaCount = useMemo(() => cards.filter((c) => !c.file && (c.media_url || c.media_handle)).length, [cards]);

  const handleFileChange = (cardId: string, file: File) => {
    if (file.size > maxLimitMB * 1024 * 1024) return toast.error(`File size exceeds ${maxLimitMB}MB limit`);
    if (!CAROUSEL_MEDIA_ACCEPT[mediaType].split(",").includes(file.type)) return toast.error(`All cards must use the same media type — pick ${mediaType === "video" ? "an MP4 video" : "a JPG or PNG image"}`);
    onUpdateCard(cardId, { file, media_url: "", media_handle: "" });
  };

  const handleMediaTypeChange = (type: CarouselMediaType) => {
    if (type === mediaType) return;
    // Meta requires every card to carry the same header format, so switching drops files
    // that no longer match instead of letting a mixed carousel reach review.
    setMediaType(type);
    cards.forEach((card) => {
      if (card.file && !CAROUSEL_MEDIA_ACCEPT[type].split(",").includes(card.file.type)) onUpdateCard(card.id, { file: null });
    });
    if (storedMediaCount > 0) toast.info(`Re-upload each card as ${type === "video" ? "a video" : "an image"} — the stored media is still the old format.`);
  };

  const renderButtonTemplateRow = (btn: ButtonTemplate, idx: number) => (
    <div key={btn.id} className="px-4 py-3 bg-slate-50/60 dark:bg-(--dark-body) border border-slate-100 dark:border-(--card-border-color) rounded-lg space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="w-5 h-5 flex items-center justify-center rounded-full bg-primary/10 text-primary text-[10px] font-black">{idx + 1}</span>
          <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Button {idx + 1}</span>
        </div>
        {/* Always visible: on a touch screen there is no hover to reveal them. */}
        <div className="flex items-center gap-0.5">
          {onMoveButtonTemplate && buttonTemplates.length > 1 && (
            <>
              <Button type="button" title="Move up" disabled={idx === 0} onClick={() => onMoveButtonTemplate(btn.id, "up")} className="p-1.5! text-slate-400! hover:text-primary! disabled:opacity-20 rounded-lg! bg-[unset]! h-[unset]! transition-all">
                <ArrowUp size={13} />
              </Button>
              <Button type="button" title="Move down" disabled={idx === buttonTemplates.length - 1} onClick={() => onMoveButtonTemplate(btn.id, "down")} className="p-1.5! text-slate-400! hover:text-primary! disabled:opacity-20 rounded-lg! bg-[unset]! h-[unset]! transition-all">
                <ArrowDown size={13} />
              </Button>
            </>
          )}
          <Button type="button" title="Remove this button" disabled={buttonTemplates.length <= CAROUSEL_LIMITS.minButtons} onClick={() => onRemoveButtonTemplate(btn.id)} className="p-1.5! text-slate-400! hover:text-rose-500! hover:bg-rose-50! dark:hover:bg-rose-500/10! disabled:opacity-20 rounded-lg! bg-[unset]! h-[unset]! transition-all">
            <X size={14} />
          </Button>
        </div>
      </div>

      {/* Type is part of the shared structure, so it switches here rather than per card. */}
      <div className="flex flex-wrap gap-2">
        {(["url", "quick_reply", "phone_number"] as CarouselButtonType[]).map((type) => {
          const isActive = btn.type === type;
          return (
            <Button
              key={type}
              type="button"
              variant="unstyled"
              onClick={() => onChangeButtonTemplateType(btn.id, type)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[11px] font-bold transition-all cursor-pointer ${isActive ? "border-primary bg-emerald-50/60 dark:bg-emerald-500/10 text-primary" : "border-slate-200 dark:border-(--card-border-color) text-slate-500 dark:text-gray-400 hover:border-primary/40"}`}
            >
              {BUTTON_META[type].icon}
              {BUTTON_META[type].label}
            </Button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="bg-white dark:bg-(--card-color) sm:p-6 p-4 rounded-lg border border-slate-200 dark:border-(--card-border-color) shadow-sm space-y-8">
      {showErrors && errors.count > 0 && (
        <div className="flex items-start gap-3 p-4 rounded-lg border border-rose-200 dark:border-rose-500/30 bg-rose-50/70 dark:bg-rose-500/5">
          <TriangleAlert size={16} className="text-rose-500 mt-0.5 shrink-0" />
          <div className="space-y-1">
            <p className="text-xs font-bold text-rose-600 dark:text-rose-400">
              {errors.count} {errors.count === 1 ? "item needs" : "items need"} attention before this carousel can be published
            </p>
            {generalErrors.map((msg) => (
              <p key={msg} className="text-[11px] font-medium text-rose-500/90">
                {msg}
              </p>
            ))}
            {generalErrors.length === 0 && <p className="text-[11px] font-medium text-rose-500/90">Check the highlighted fields on the cards below.</p>}
          </div>
        </div>
      )}

      <div className="space-y-4">
        <div>
          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200 tracking-tight">
            Card Media Type <Required />
          </h3>
          <p className="text-xs text-slate-500 font-medium dark:text-gray-400 mt-1">Every card must use the same format — Meta rejects a carousel that mixes images and videos.</p>
        </div>
        <div className="grid grid-cols-2 gap-3 max-w-md">
          {(["image", "video"] as CarouselMediaType[]).map((type) => (
            <Button
              key={type}
              type="button"
              variant="unstyled"
              onClick={() => handleMediaTypeChange(type)}
              className={`flex items-center gap-2 px-4 py-3 rounded-lg border text-xs font-bold transition-all cursor-pointer ${mediaType === type ? "border-primary bg-emerald-50/60 dark:bg-emerald-500/10 text-primary" : "border-slate-200 dark:border-(--card-border-color) text-slate-500 dark:text-gray-400 hover:border-primary/40"}`}
            >
              {type === "image" ? <ImageIcon size={16} /> : <Video size={16} />}
              {type === "image" ? "Image" : "Video"}
            </Button>
          ))}
        </div>
      </div>

      <div className="space-y-4 border-t border-slate-100 dark:border-(--card-border-color) pt-6">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div>
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200 tracking-tight">
              Shared Button Structure <Required />
            </h3>
            <p className="text-xs text-slate-500 font-medium dark:text-gray-400 mt-1">
              Every card carries {CAROUSEL_LIMITS.minButtons}–{CAROUSEL_LIMITS.maxButtons} buttons of the same type and order — only the text and link change per card.
            </p>
          </div>
          <span className="text-[11px] font-bold text-slate-400 shrink-0">
            {buttonTemplates.length}/{CAROUSEL_LIMITS.maxButtons} buttons
          </span>
        </div>

        {buttonTemplates.length === 0 ? (
          <div className={`flex items-center gap-2 px-4 py-3 rounded-lg border border-dashed ${showErrors ? "border-rose-300 bg-rose-50/40 dark:border-rose-500/40 dark:bg-rose-500/5" : "border-amber-200 bg-amber-50/50 dark:border-amber-500/30 dark:bg-amber-500/5"}`}>
            <AlertCircle size={14} className={showErrors ? "text-rose-500" : "text-amber-500"} />
            <p className={`text-[11px] font-bold ${showErrors ? "text-rose-600 dark:text-rose-400" : "text-amber-600 dark:text-amber-400"}`}>Add at least one button — WhatsApp requires it on every carousel card.</p>
          </div>
        ) : (
          <div className="space-y-2">{buttonTemplates.map(renderButtonTemplateRow)}</div>
        )}

        {buttonTemplates.length < CAROUSEL_LIMITS.maxButtons ? (
          <div className="space-y-2 rounded-lg border border-dashed border-slate-200 dark:border-(--card-border-color) p-4">
            <p className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
              {buttonTemplates.length === 0 ? "Add the first button" : `Add button ${buttonTemplates.length + 1}`}
              <span className="font-medium text-slate-400"> — WhatsApp shows up to {CAROUSEL_LIMITS.maxButtons} buttons on every card. Pick its type:</span>
            </p>
            <div className="flex flex-wrap gap-2">
              {(["url", "quick_reply", "phone_number"] as CarouselButtonType[]).map((type) => (
                <Button key={type} type="button" onClick={() => onAddButtonTemplate(type)} className="flex-1! min-w-36! bg-[unset]! h-10! flex items-center justify-center gap-1.5! rounded-lg! border! border-slate-200! dark:border-(--card-border-color)! text-slate-600! dark:text-slate-300! hover:border-primary! hover:text-primary! hover:bg-emerald-50/20! dark:hover:bg-(--table-hover)! transition-all text-xs! font-bold!">
                  <Plus size={13} /> {BUTTON_META[type].icon} {BUTTON_META[type].label}
                </Button>
              ))}
            </div>
          </div>
        ) : (
          <p className="text-[11px] font-medium text-slate-400 italic">
            {CAROUSEL_LIMITS.maxButtons} of {CAROUSEL_LIMITS.maxButtons} buttons — WhatsApp&apos;s maximum per card. Switch a type above, or remove one to swap it.
          </p>
        )}
      </div>

      <div className="space-y-4 border-t border-slate-100 dark:border-(--card-border-color) pt-6">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div>
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-200 tracking-tight">
              Media Cards <Required />
            </h3>
            <p className="text-xs text-slate-500 font-medium dark:text-gray-400 mt-0.5">
              {CAROUSEL_LIMITS.minCards}–{CAROUSEL_LIMITS.maxCards} cards. Each needs its own {mediaType}, body text and button text.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[11px] font-bold text-slate-400">
              {cards.length}/{CAROUSEL_LIMITS.maxCards} cards
            </span>
            <Button type="button" onClick={onAddCard} disabled={cards.length >= CAROUSEL_LIMITS.maxCards} className="flex items-center gap-2! px-4! py-2! bg-primary! hover:bg-emerald-700! disabled:opacity-40 text-white! rounded-lg! text-xs! font-bold transition-all h-8">
              <Plus size={14} /> Add Card
            </Button>
          </div>
        </div>

        <div className="space-y-5">
          {cards.map((card, idx) => {
            const cardError = errorFor(card.id);
            const variableKeys = extractCardVariables(card.body_text);
            const bodyLength = (card.body_text || "").length;

            return (
              <div key={card.id} className={`p-5 bg-slate-50/50 dark:bg-(--dark-body) border rounded-xl space-y-5 relative group animate-in zoom-in-95 duration-200 ${cardError ? "border-rose-200 dark:border-rose-500/30" : "border-slate-100 dark:border-(--card-border-color)"}`}>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-white dark:bg-(--page-body-bg) flex items-center justify-center text-primary shadow-sm">{mediaType === "video" ? <Video size={16} /> : <ImageIcon size={16} />}</div>
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-widest">Media Card #{idx + 1}</span>
                    {!cardHasMedia(card) && <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10 px-2 py-0.5 rounded-md">Incomplete</span>}
                  </div>
                  <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-all">
                    {onMoveCard && (
                      <>
                        <Button type="button" disabled={idx === 0} onClick={() => onMoveCard(card.id, "up")} className="p-2! text-slate-400! hover:text-primary! disabled:opacity-20 rounded-lg! bg-[unset]! transition-all">
                          <ArrowUp size={15} />
                        </Button>
                        <Button type="button" disabled={idx === cards.length - 1} onClick={() => onMoveCard(card.id, "down")} className="p-2! text-slate-400! hover:text-primary! disabled:opacity-20 rounded-lg! bg-[unset]! transition-all">
                          <ArrowDown size={15} />
                        </Button>
                      </>
                    )}
                    {onDuplicateCard && (
                      <Button type="button" disabled={cards.length >= CAROUSEL_LIMITS.maxCards} onClick={() => onDuplicateCard(card.id)} className="p-2! text-slate-400! hover:text-primary! disabled:opacity-20 rounded-lg! bg-[unset]! transition-all">
                        <Copy size={15} />
                      </Button>
                    )}
                    <Button type="button" disabled={cards.length <= CAROUSEL_LIMITS.minCards} onClick={() => onRemoveCard(card.id)} className="p-2! text-slate-400! hover:text-rose-500! hover:bg-rose-50! dark:hover:bg-rose-500/10! disabled:opacity-20 rounded-lg! transition-all bg-[unset]!">
                      <Trash2 size={16} />
                    </Button>
                  </div>
                </div>

                <CardMediaField card={card} mediaType={mediaType} error={cardError?.media} maxLimitMB={maxLimitMB} onPick={(file) => handleFileChange(card.id, file)} onClear={() => onUpdateCard(card.id, { file: null, media_url: "", media_handle: "" })} />

                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <Label className="text-xs font-bold text-slate-600 dark:text-gray-400">
                      Card Body Text <Required />
                    </Label>
                    <Button type="button" onClick={() => onAddCardVariable(card.id)} className="flex items-center gap-1! px-2.5! py-1! h-7! bg-white! dark:bg-(--page-body-bg)! border! border-slate-200! dark:border-(--card-border-color)! rounded-lg! text-[10px]! font-bold! text-primary! hover:border-primary! transition-all">
                      <Plus size={10} /> Variable
                    </Button>
                  </div>
                  <CharacterCountWrapper current={bodyLength} max={CAROUSEL_LIMITS.cardBodyChars}>
                    <Textarea
                      placeholder="Describe this card..."
                      value={card.body_text || ""}
                      onChange={(e) => onUpdateCardBody(card.id, e.target.value.slice(0, CAROUSEL_LIMITS.cardBodyChars))}
                      className={`min-h-20 rounded-lg bg-(--input-color) dark:bg-(--page-body-bg) focus:border-emerald-500/50 transition-all font-medium resize-none text-sm ${cardError?.body ? "border-rose-300 dark:border-rose-500/40" : "border-slate-200 dark:border-(--card-border-color)"}`}
                    />
                  </CharacterCountWrapper>
                  <div className="pt-4">
                    <FieldError message={cardError?.body} />
                  </div>
                </div>

                {variableKeys.length > 0 && (
                  <div className="space-y-2">
                    <Label className="text-xs font-bold text-slate-600 dark:text-gray-400">
                      Card Variable Examples <Required />
                    </Label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {variableKeys.map((key) => {
                        const variable = (card.variables || []).find((v) => v.key === key);
                        const varError = cardError?.variables?.[key];
                        return (
                          <div key={key} className="space-y-1">
                            <span className="text-[10px] font-bold text-primary uppercase tracking-widest">{`{{${key}}}`}</span>
                            <Input
                              placeholder={`Example for {{${key}}}`}
                              value={variable?.example || ""}
                              onChange={(e) => onUpdateCardVariable(card.id, key, e.target.value)}
                              className={`h-9 rounded-lg bg-(--input-color) dark:bg-(--page-body-bg) text-xs focus:border-emerald-500/50 transition-all ${varError ? "border-rose-300 dark:border-rose-500/40" : "border-slate-200 dark:border-(--card-border-color)"}`}
                            />
                            <FieldError message={varError} />
                          </div>
                        );
                      })}
                    </div>
                    <p className="text-[11px] text-slate-400 font-medium italic">Numbered variables only ({"{{1}}, {{2}}"}) — Meta reviews the card with these samples.</p>
                  </div>
                )}

                {buttonTemplates.length > 0 && (
                  <div className="space-y-2">
                    <Label className="text-xs font-bold text-slate-600 dark:text-gray-400">
                      Button Texts <Required />
                    </Label>
                    <div className="space-y-3">
                      {buttonTemplates.map((tmpl, bIdx) => {
                        const val = card.buttonValues.find((v) => v.templateId === tmpl.id);
                        const btnError = cardError?.buttons?.[tmpl.id];
                        const hasUrlVariable = Boolean(val?.url && val.url.includes("{{"));
                        return (
                          <div key={tmpl.id} className="space-y-1">
                            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
                              <div className="shrink-0 flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-(--page-body-bg) border border-slate-200 dark:border-(--card-border-color) self-start">
                                {BUTTON_META[tmpl.type].icon}
                                <span className="text-[10px] font-bold text-slate-500 dark:text-gray-400 whitespace-nowrap">Btn {bIdx + 1}</span>
                              </div>
                              <div className="flex-1">
                                <CharacterCountWrapper current={val?.text?.length || 0} max={CAROUSEL_LIMITS.buttonTextChars}>
                                  <Input
                                    placeholder={`Button ${bIdx + 1} text`}
                                    value={val?.text || ""}
                                    onChange={(e) => onUpdateCardButtonValue(card.id, tmpl.id, { text: e.target.value.slice(0, CAROUSEL_LIMITS.buttonTextChars) })}
                                    className={`h-9 w-full rounded-lg bg-(--input-color) dark:bg-(--page-body-bg) text-xs focus:border-emerald-500/50 transition-all ${btnError ? "border-rose-300 dark:border-rose-500/40" : "border-slate-200 dark:border-(--card-border-color)"}`}
                                  />
                                </CharacterCountWrapper>
                              </div>
                              {tmpl.type === "url" && (
                                <Input
                                  placeholder="https://example.com"
                                  value={val?.url || ""}
                                  onChange={(e) => onUpdateCardButtonValue(card.id, tmpl.id, { url: e.target.value })}
                                  className={`h-9 flex-1 rounded-lg bg-(--input-color) dark:bg-(--page-body-bg) text-xs focus:border-emerald-500/50 transition-all ${btnError ? "border-rose-300 dark:border-rose-500/40" : "border-slate-200 dark:border-(--card-border-color)"}`}
                                />
                              )}
                              {tmpl.type === "phone_number" && (
                                <Input
                                  placeholder="+919876543210"
                                  value={val?.phone_number || ""}
                                  onChange={(e) => onUpdateCardButtonValue(card.id, tmpl.id, { phone_number: e.target.value })}
                                  className={`h-9 flex-1 rounded-lg bg-(--input-color) dark:bg-(--page-body-bg) text-xs focus:border-emerald-500/50 transition-all ${btnError ? "border-rose-300 dark:border-rose-500/40" : "border-slate-200 dark:border-(--card-border-color)"}`}
                                />
                              )}
                            </div>
                            {hasUrlVariable && (
                              <div className="sm:pl-20 pt-3">
                                <Input
                                  placeholder="Sample full URL, e.g. https://example.com/offer-42"
                                  value={val?.url_example || ""}
                                  onChange={(e) => onUpdateCardButtonValue(card.id, tmpl.id, { url_example: e.target.value })}
                                  className="h-9 w-full rounded-lg border-slate-200 dark:border-(--card-border-color) bg-(--input-color) dark:bg-(--page-body-bg) text-xs focus:border-emerald-500/50 transition-all"
                                />
                                <p className="text-[11px] text-slate-400 font-medium italic mt-1">Meta needs a sample of the finished link for the variable in this URL.</p>
                              </div>
                            )}
                            <div className={hasUrlVariable ? "" : "pt-3"}>
                              <FieldError message={btnError} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
