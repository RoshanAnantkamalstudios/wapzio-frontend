"use client";

import { AlertDialog, AlertDialogContent, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/src/elements/ui/alert-dialog";
import { Button } from "@/src/elements/ui/button";
import { Input } from "@/src/elements/ui/input";
import { Label } from "@/src/elements/ui/label";
import { Switch } from "@/src/elements/ui/switch";
import { WorkspaceVariable } from "@/src/redux/api/workspaceVariableApi";
import { Braces, Loader2, X } from "lucide-react";
import { useState } from "react";

const KEY_PATTERN = /^[a-zA-Z][a-zA-Z0-9_]{0,63}$/;

type Props = {
  isOpen: boolean;
  onClose: () => void;
  onSave: (payload: { key: string; value: string; is_secret: boolean; description: string }) => void;
  variable: WorkspaceVariable | null;
  isLoading?: boolean;
};

// The parent remounts this with a fresh key every time it opens, so the fields
// are seeded once from the record being edited and never re-synced afterwards.
const WorkspaceVariableModal = ({ isOpen, onClose, onSave, variable, isLoading }: Props) => {
  const [key, setKey] = useState(variable?.key || "");
  const [value, setValue] = useState(variable?.is_secret ? "" : variable?.value || "");
  const [isSecret, setIsSecret] = useState(!!variable?.is_secret);
  const [description, setDescription] = useState(variable?.description || "");
  const [error, setError] = useState<string | null>(null);

  const isEditing = !!variable;
  // A stored secret is never sent back to the browser, so editing one starts
  // blank and an empty box means "keep the value you already have".
  const secretKept = isEditing && !!variable?.is_secret && variable?.has_value;

  const handleSubmit = () => {
    const trimmedKey = key.trim();

    if (!trimmedKey) {
      setError("Give the variable a name.");
      return;
    }
    if (!KEY_PATTERN.test(trimmedKey)) {
      setError("Use letters, numbers and underscores only, starting with a letter.");
      return;
    }
    if (!isEditing && !value.trim() && !isSecret) {
      setError("Enter a value.");
      return;
    }

    setError(null);
    onSave({
      key: trimmedKey,
      value,
      is_secret: isSecret,
      description: description.trim(),
    });
  };

  return (
    <AlertDialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <AlertDialogContent className="max-w-lg dark:bg-(--card-color)">
        <AlertDialogHeader>
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Braces size={18} />
              </div>
              <div>
                <AlertDialogTitle className="text-base font-bold">
                  {isEditing ? "Edit variable" : "New variable"}
                </AlertDialogTitle>
                <p className="text-xs text-gray-500">
                  Available in every flow as{" "}
                  <code className="rounded bg-gray-100 px-1 dark:bg-(--page-body-bg)">
                    {`{{ws.${key.trim() || "key"}}}`}
                  </code>
                </p>
              </div>
            </div>
            <Button variant="ghost" size="icon" onClick={onClose} className="h-8 w-8 shrink-0">
              <X size={16} />
            </Button>
          </div>
        </AlertDialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Name</Label>
            <Input
              placeholder="erp_base_url"
              value={key}
              onChange={(e) => setKey(e.target.value)}
              className="text-sm dark:bg-(--page-body-bg)"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Value</Label>
            <Input
              type={isSecret ? "password" : "text"}
              placeholder={secretKept ? "Leave empty to keep the saved value" : "https://erp.hospital.com"}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              autoComplete="off"
              className="text-sm dark:bg-(--page-body-bg)"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Note (optional)</Label>
            <Input
              placeholder="Base address of this hospital's ERP"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="text-sm dark:bg-(--page-body-bg)"
            />
          </div>

          <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50/60 px-3 py-2.5 dark:border-(--card-border-color) dark:bg-(--page-body-bg)">
            <div className="pr-3">
              <Label className="text-xs font-semibold">Treat as a secret</Label>
              <p className="text-[11px] leading-tight text-gray-500">
                Hidden after saving. Flows can still use it; nobody can read it back.
              </p>
            </div>
            <Switch checked={isSecret} onCheckedChange={setIsSecret} />
          </div>

          {error && <p className="text-xs font-medium text-red-500">{error}</p>}
        </div>

        <AlertDialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={isLoading}>
            {isLoading && <Loader2 size={14} className="mr-1.5 animate-spin" />}
            {isEditing ? "Save changes" : "Create variable"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default WorkspaceVariableModal;
