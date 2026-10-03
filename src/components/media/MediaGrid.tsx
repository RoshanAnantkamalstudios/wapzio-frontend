"use client";

import { MediaGridPropsData } from "@/src/types/media";
import { Check, FileText } from "lucide-react";
import Image from "next/image";
import React from "react";

// Pulling a frame out of a video costs a range request for its header. The
// media proxy does not always honour Range, in which case the browser fetches
// the whole file, so only attempt it on files small enough that being wrong is
// cheap. Anything larger keeps the icon.
const VIDEO_PREVIEW_MAX_BYTES = 8 * 1024 * 1024;

const formatSize = (bytes?: number) => {
  if (!bytes || bytes < 0) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

// "invoice_q3_final.pdf" -> "PDF". Falls back to the mime subtype so an
// extensionless upload still says something ("OCTET-STREAM" is ugly but true).
const formatKind = (name?: string, mimeType?: string) => {
  const ext = name?.includes(".") ? name.split(".").pop() : "";
  if (ext && ext.length <= 5) return ext.toUpperCase();
  const subtype = mimeType?.split("/")?.[1];
  return subtype ? subtype.toUpperCase() : "FILE";
};

const MediaGrid: React.FC<MediaGridPropsData> = ({ attachments, selectedItems, onSelect, onItemClick, isSelectionEnabled }) => {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8 gap-4 py-4">
      {attachments?.map?.((item) => {
        const isSelected = selectedItems.includes(item._id);
        const isImage = item.mimeType.startsWith("image/");
        const isVideo = item.mimeType.startsWith("video/");
        // `fileName` is the stored name, which for most uploads is a generated
        // key. The name the person recognises is the one they uploaded.
        const label = item.original_name || item.fileName;

        return (
          <div
            key={item._id}
            title={label}
            className={`group relative border rounded-lg cursor-pointer transition-all overflow-visible ${isSelected ? "border-primary shadow-sm" : "border-gray-100 dark:border-(--card-border-color)"}`}
            onClick={(e) => {
              if (isSelectionEnabled) {
                onSelect(item._id);
                return;
              }
              if ((e.target as HTMLElement).closest(".select-checkbox")) {
                return;
              }
              onItemClick(item);
            }}
          >
            <div
              className={`absolute -top-2.5 -right-2.5 z-10 transition-opacity select-checkbox ${isSelected || isSelectionEnabled ? "opacity-100" : "opacity-0"}`}
              onClick={(e) => {
                e.stopPropagation();
                onSelect(item._id);
              }}
            >
              <div className={`w-4 h-4 rounded border shadow-sm flex items-center justify-center ${isSelected ? "bg-primary text-white" : "bg-white dark:bg-(--card-color) dark:border-(--card-border-color) border-gray-300"}`}>{isSelected && <Check size={14} strokeWidth={3} />}</div>
            </div>

            <div className="w-full aspect-square bg-gray-50 dark:bg-(--table-hover) flex items-center justify-center rounded-t-lg relative overflow-hidden">
              {isImage ? (
                <Image src={item.fileUrl} alt={label} className="w-full h-full object-cover lg:p-2 rounded-lg" width={100} height={100} unoptimized />
              ) : isVideo ? (
                <div className="w-full h-full relative">
                  {/*
                   * The icon is the floor, not a placeholder: the <video> sits on
                   * top of it, so if the frame never paints — Range stripped, codec
                   * the browser will not decode, file too big to try — what shows
                   * through is the icon rather than a black square.
                   */}
                  <div className="absolute inset-0 bg-slate-200 dark:bg-slate-800 flex items-center justify-center">
                    <span className="text-4xl">🎬</span>
                  </div>
                  {(item.fileSize ?? 0) <= VIDEO_PREVIEW_MAX_BYTES && (
                    // #t=0.1 asks for a frame a tenth of a second in. Without it
                    // most browsers hold a blank frame until play, which is what
                    // made three different videos look identical.
                    <video src={`${item.fileUrl}#t=0.1`} className="absolute inset-0 w-full h-full object-cover" preload="metadata" muted playsInline tabIndex={-1} />
                  )}
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="w-10 h-10 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center border border-white/40">
                      <div className="w-0 h-0 border-t-[6px] border-t-transparent border-l-[10px] border-l-white border-b-[6px] border-b-transparent ml-1" />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center gap-1 p-2 text-center">
                  <FileText className="w-8 h-8 text-slate-400" />
                  <span className="text-[10px] font-bold tracking-wide text-slate-500">{formatKind(label, item.mimeType)}</span>
                </div>
              )}
            </div>

            {/*
             * Always visible, not on hover. The old caption was
             * `opacity-0 group-hover:opacity-100`, which means on a touch screen
             * there was no way at all to tell two videos apart, and on a mouse
             * you had to hover each tile in turn to find the one you wanted.
             */}
            <div className="rounded-b-lg border-t border-gray-100 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) px-1.5 py-1">
              <p className="truncate text-[11px] font-medium text-slate-700 dark:text-slate-200">{label}</p>
              <p className="truncate text-[10px] text-slate-400">
                {formatKind(label, item.mimeType)}
                {item.fileSize ? ` · ${formatSize(item.fileSize)}` : ""}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default MediaGrid;
