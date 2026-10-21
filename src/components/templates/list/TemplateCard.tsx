"use client";

import { Badge } from "@/src/elements/ui/badge";
import { Button } from "@/src/elements/ui/button";
import { Checkbox } from "@/src/elements/ui/checkbox";
import { Template } from "@/src/types/components";
import { Edit3, Trash2, Eye, Send, AlertTriangle } from "lucide-react";
import { formatTemplateCardSummary } from "@/src/utils/templateFormatter";
import Can from "@/src/components/shared/Can";

export const TemplateCard = ({
  template,
  onPreview,
  onEdit,
  onDelete,
  onPublish,
  onWhyRejected,
  getStatusBadge,
  selectable = false,
  selected = false,
  selectionMode = false,
  onToggleSelect,
}: {
  template: Template;
  onSelect: (template: Template) => void;
  onPreview: (template: Template) => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onPublish?: (id: string) => void;
  /** Opens the rejection dialog. Only ever called for a rejected template. */
  onWhyRejected?: (template: Template) => void;
  getStatusBadge: (status: string) => React.ReactNode;
  /** Renders the multi-select checkbox (hidden where the user can't delete). */
  selectable?: boolean;
  selected?: boolean;
  /** True once at least one card is selected — the whole card then toggles instead of previewing. */
  selectionMode?: boolean;
  onToggleSelect?: (id: string) => void;
}) => {
  const toggle = () => onToggleSelect?.(template._id);

  return (
    <div
      className={`group relative bg-white dark:border-none dark:bg-(--card-color) rounded-lg border shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden cursor-pointer h-full flex flex-col ${
        selected
          ? "border-primary ring-2 ring-primary/40 dark:border-primary"
          : "border-slate-100 dark:border-neutral-800 hover:border-primary/50"
      }`}
      onClick={() => (selectionMode && selectable ? toggle() : onPreview(template))}
    >
      {selectable && (
        // Always visible once something is selected, otherwise it appears on hover so the
        // grid stays clean for the common single-template case.
        <div
          className={`absolute top-3 left-3 z-20 transition-opacity ${
            selected || selectionMode ? "opacity-100" : "opacity-0 group-hover:opacity-100"
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          <Checkbox
            checked={selected}
            onCheckedChange={toggle}
            aria-label={`Select ${template.template_name}`}
            className="w-4.5 h-4.5 bg-white dark:bg-(--page-body-bg) border-slate-300 shadow-sm"
          />
        </div>
      )}

      <div className="p-5 flex items-center justify-between gap-3 border-b border-slate-50 dark:border-(--card-border-color)">
        <h3 className={`font-bold text-slate-800 dark:text-white text-sm truncate uppercase tracking-tight flex-1 ${selectable ? "pl-7" : ""}`}>{template.template_name}</h3>
        {getStatusBadge(template.status)}
      </div>

      <div className="p-5 flex-1 bg-slate-50/30 dark:bg-(--card-color)">
        {template.message_body ? (
          <div
            className="text-sm text-slate-500 dark:text-gray-500 break-all whitespace-pre-line line-clamp-3 leading-relaxed font-regular [&_p]:my-0"
            dangerouslySetInnerHTML={{ __html: formatTemplateCardSummary(template.message_body) }}
          />
        ) : (
          <p className="text-sm text-slate-500 dark:text-gray-500 italic opacity-50">No text content</p>
        )}
      </div>

      {/* Meta's reason, on the card. A red badge on its own tells the client
          nothing they can act on, which is why rejected templates sat unfixed. */}
      {template.status?.toLowerCase() === "rejected" && onWhyRejected && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onWhyRejected(template);
          }}
          className="z-20 w-full text-left px-5 py-3 bg-rose-50 dark:bg-rose-500/10 border-t border-rose-100 dark:border-rose-500/20 hover:bg-rose-100 dark:hover:bg-rose-500/15 transition-colors"
        >
          <span className="flex items-start gap-2">
            <AlertTriangle size={14} className="text-rose-500 mt-0.5 shrink-0" />
            <span className="min-w-0">
              <span className="block text-[11px] font-bold text-rose-700 dark:text-rose-300 truncate">
                {template.rejection_explained?.title || "Meta rejected this template"}
              </span>
              <span className="block text-[10px] font-bold text-rose-500/80 dark:text-rose-300/60 uppercase tracking-wider">
                See why and fix it
              </span>
            </span>
          </span>
        </button>
      )}

      <div className="p-4 px-5 bg-white dark:bg-(--card-color) border-t border-slate-50 dark:border-(--card-border-color) flex items-center justify-between gap-2">
        <Badge variant="secondary" className="text-[10px] px-2.5 py-0.5 bg-blue-50 text-blue-500 dark:border-blue-500  dark:bg-transparent border-blue-100/50 rounded-lg">
          {template.category}
        </Badge>
        <span className="text-[10px] font-bold text-slate-500 dark:text-gray-500 uppercase tracking-wide">{template.language}</span>
      </div>

      {/* While selecting, the hover action bar would sit on top of every checkbox and make
          dragging through the grid impossible — so it is suppressed. */}
      {!(selectionMode && selectable) && (
        <div className="absolute inset-0 bg-white/60 dark:bg-(--table-hover) backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3 z-10">
          <Button
            variant="outline"
            size="icon"
            className="h-10 w-10 rounded-lg border-slate-200 bg-white shadow-lg hover:border-sky-500 hover:text-sky-500 hover:bg-sky-50 hover:scale-110 transition-all"
            onClick={(e) => {
              e.stopPropagation();
              onPreview(template);
            }}
            title="Preview Template"
          >
            <Eye size={18} />
          </Button>
          {template.status?.toLowerCase() === "draft" && template && onPublish && (
            <Can permission="update.template">
              <Button
                variant="outline"
                size="icon"
                className="h-10 w-10 rounded-lg border-slate-200 bg-white shadow-lg hover:border-amber-500 hover:text-amber-500 hover:bg-amber-50 hover:scale-110 transition-all"
                onClick={(e) => {
                  e.stopPropagation();
                  onPublish(template._id);
                }}
                title="Publish Template"
              >
                <Send size={18} />
              </Button>
            </Can>
          )}
          <Can permission="update.template">
            <Button
              variant="outline"
              size="icon"
              className="h-10 w-10 rounded-lg border-slate-200 bg-white shadow-lg hover:border-primary hover:text-primary hover:bg-light-primary hover:scale-110 transition-all"
              onClick={(e) => {
                e.stopPropagation();
                onEdit(template._id);
              }}
              title="Edit Template"
            >
              <Edit3 size={18} />
            </Button>
          </Can>
          <Can permission="delete.template">
            <Button
              variant="outline"
              size="icon"
              className="h-10 w-10 rounded-lg border-slate-200 bg-white shadow-lg hover:border-rose-500 hover:text-rose-500 hover:bg-rose-50 hover:scale-110 transition-all"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(template._id);
              }}
              title="Delete Template"
            >
              <Trash2 size={18} />
            </Button>
          </Can>
        </div>
      )}
    </div>
  );
};
