"use client";

import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/src/elements/ui/alert-dialog";
import { Button } from "@/src/elements/ui/button";
import { AlertTriangle, Loader2, Save, Trash2 } from "lucide-react";

type ExitFlowModalProps = {
  isOpen: boolean;
  onCancel: () => void;
  onSaveDraft: () => void;
  onDiscard: () => void;
  isSaving?: boolean;
};

/**
 * Three real choices, because the back arrow sits next to the flow name and a
 * mis-click there used to throw away everything on the canvas without asking.
 */
export const ExitFlowModal = ({ isOpen, onCancel, onSaveDraft, onDiscard, isSaving = false }: ExitFlowModalProps) => (
  <AlertDialog open={isOpen} onOpenChange={!isSaving ? onCancel : undefined}>
    <AlertDialogContent className="sm:max-w-md! max-w-[calc(100%-2rem)] border-none dark:bg-landing-card-dark overflow-visible rounded-lg shadow-2xl">
      <div className="flex justify-center absolute -top-10 left-1/2 -translate-x-1/2 z-50">
        <div className="bg-yellow-100 rounded-full p-4 w-15 h-15 flex items-center justify-center shadow-lg">
          <AlertTriangle className="text-yellow-600 w-8 h-8" />
        </div>
      </div>

      <div className="p-0">
        <AlertDialogHeader className="text-center space-y-4 relative mt-5">
          <AlertDialogTitle className="text-xl mb-0 font-bold text-center text-gray-900 dark:text-gray-100 tracking-tight">
            Leave the builder?
          </AlertDialogTitle>
          <AlertDialogDescription className="text-gray-600 dark:text-gray-400 text-center text-sm leading-relaxed mx-auto">
            This flow has changes that are not saved yet. Save them as a draft, or leave and lose them.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter className="flex flex-col sm:flex-row gap-3 mt-8">
          <Button
            onClick={onCancel}
            disabled={isSaving}
            className="flex-1 px-4 h-11! rounded-lg font-bold bg-gray-100 border-none text-gray-700 dark:bg-white/5 dark:hover:bg-white/10 dark:text-gray-400 hover:bg-gray-200 transition-all active:scale-[0.98] disabled:opacity-50 order-3 sm:order-1"
          >
            Keep editing
          </Button>
          <Button
            onClick={onDiscard}
            disabled={isSaving}
            className="flex-1 px-4 h-11! rounded-lg font-bold bg-red-50 border border-red-200 text-red-600 hover:bg-red-100 dark:bg-red-950/30 dark:border-red-900/40 dark:text-red-400 transition-all active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2 order-2"
          >
            <Trash2 size={16} />
            Discard
          </Button>
          <Button
            onClick={onSaveDraft}
            disabled={isSaving}
            className="flex-1 px-4 h-11! rounded-lg font-bold bg-primary hover:bg-primary/90 text-white transition-all active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2 order-1 sm:order-3"
          >
            {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
            Save draft
          </Button>
        </AlertDialogFooter>
      </div>
    </AlertDialogContent>
  </AlertDialog>
);

export default ExitFlowModal;
