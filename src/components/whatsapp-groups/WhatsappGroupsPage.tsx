"use client";

/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from "react";
import { toast } from "sonner";
import { Copy, Link2, Loader2, Plus, RefreshCw, Trash2, Users } from "lucide-react";
import { Button } from "@/src/elements/ui/button";
import { Input } from "@/src/elements/ui/input";
import { Label } from "@/src/elements/ui/label";
import { Textarea } from "@/src/elements/ui/textarea";
import { Switch } from "@/src/elements/ui/switch";
import { Badge } from "@/src/elements/ui/badge";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/src/elements/ui/dialog";
import {
  useCreateWhatsappGroupMutation,
  useDeleteWhatsappGroupMutation,
  useGetGroupEligibilityQuery,
  useGetWhatsappGroupsQuery,
  useResetGroupInviteLinkMutation,
  type WhatsappGroup,
} from "@/src/redux/api/whatsappGroupApi";

/**
 * WhatsApp Groups.
 *
 * The screen has to teach two WhatsApp rules it cannot work around, or every
 * user will try the thing that is impossible:
 *
 *   - people join through the invite link and ONLY the link. There is no
 *     "add contact to group" anywhere, because Meta exposes no such endpoint.
 *   - a group holds 8 participants. Not 8 plus the business.
 *
 * And the whole module is gated on Official Business Account status, which most
 * numbers do not have — so eligibility is the first thing rendered, with the
 * reason spelled out rather than an empty list that looks broken.
 */
const WhatsappGroupsPage = () => {
  const { data: eligibility, isLoading: checkingEligibility, refetch: recheck, isFetching: rechecking } =
    useGetGroupEligibilityQuery();
  const { data: groupsRes, isLoading: loadingGroups } = useGetWhatsappGroupsQuery();

  const [createGroup, { isLoading: creating }] = useCreateWhatsappGroupMutation();
  const [deleteGroup] = useDeleteWhatsappGroupMutation();
  const [resetLink, { isLoading: resetting }] = useResetGroupInviteLinkMutation();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [joinApproval, setJoinApproval] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<WhatsappGroup | null>(null);

  const eligible = eligibility?.data?.eligible === true;
  const groups = groupsRes?.data || [];
  const maxParticipants = eligibility?.data?.max_participants ?? 8;

  const copy = async (text?: string | null) => {
    if (!text) return toast.error("No invite link yet");
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Invite link copied");
    } catch {
      toast.error("Could not copy — select the link and copy it manually");
    }
  };

  const handleCreate = async () => {
    if (!subject.trim()) return toast.error("Group name is required");
    try {
      await createGroup({
        subject: subject.trim(),
        description: description.trim() || undefined,
        join_approval_mode: joinApproval,
      }).unwrap();
      toast.success("Group created");
      setIsFormOpen(false);
      setSubject("");
      setDescription("");
      setJoinApproval(false);
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to create group");
    }
  };

  const handleDelete = async () => {
    if (!pendingDelete) return;
    try {
      await deleteGroup(pendingDelete._id).unwrap();
      toast.success("Group deleted");
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to delete group");
    } finally {
      setPendingDelete(null);
    }
  };

  const handleResetLink = async (group: WhatsappGroup) => {
    try {
      const res = await resetLink(group._id).unwrap();
      await copy(res?.data?.invite_link);
      toast.success("Invite link reset — the old link no longer works");
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to reset invite link");
    }
  };

  if (checkingEligibility) {
    return (
      <div className="flex items-center justify-center py-24 text-slate-500 dark:text-gray-400">
        <Loader2 className="animate-spin mr-2" size={18} /> Checking WhatsApp Groups availability…
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Users size={22} /> WhatsApp Groups
          </h1>
          <p className="text-sm text-slate-500 dark:text-gray-400 mt-1 max-w-2xl">
            Create a group, share its invite link, and message everyone inside. WhatsApp allows{" "}
            <strong>{maxParticipants} participants</strong> per group and people can only join through the link —
            there is no way to add someone directly.
          </p>
        </div>
        {eligible && (
          <Button onClick={() => setIsFormOpen(true)}>
            <Plus size={16} className="mr-1" /> New group
          </Button>
        )}
      </div>

      {!eligible && (
        <div className="rounded-lg border border-amber-300 bg-amber-50 dark:bg-amber-950/30 dark:border-amber-800 p-4">
          <p className="font-semibold text-amber-900 dark:text-amber-200">
            Not available on {eligibility?.data?.phone_number || "this number"}
          </p>
          <p className="text-sm text-amber-800 dark:text-amber-300 mt-1">
            {eligibility?.data?.reason ||
              "WhatsApp Groups require Official Business Account status on your business number."}
          </p>
          <Button variant="outline" size="sm" className="mt-3" onClick={() => recheck()} disabled={rechecking}>
            {rechecking ? <Loader2 className="animate-spin mr-1" size={14} /> : <RefreshCw size={14} className="mr-1" />}
            Check again
          </Button>
        </div>
      )}

      {eligible && (
        <>
          {loadingGroups ? (
            <div className="flex items-center gap-2 text-slate-500 dark:text-gray-400 py-12 justify-center">
              <Loader2 className="animate-spin" size={18} /> Loading groups…
            </div>
          ) : groups.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-300 dark:border-gray-700 p-10 text-center">
              <Users className="mx-auto mb-3 text-slate-400" size={28} />
              <p className="font-medium text-slate-700 dark:text-gray-200">No groups yet</p>
              <p className="text-sm text-slate-500 dark:text-gray-400 mt-1">
                Create one, then share its invite link with the customers you want inside.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {groups.map((group) => {
                const used = group.participant_count ?? group.participants?.length ?? 0;
                const cap = group.max_participants || maxParticipants;
                return (
                  <div
                    key={group._id}
                    className="rounded-lg border border-slate-200 dark:border-gray-700 bg-white dark:bg-(--dark-card) p-4 flex flex-col gap-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900 dark:text-white truncate">{group.subject}</p>
                        {group.description && (
                          <p className="text-xs text-slate-500 dark:text-gray-400 line-clamp-2 mt-0.5">
                            {group.description}
                          </p>
                        )}
                      </div>
                      <Badge variant={used >= cap ? "destructive" : "secondary"}>
                        {used}/{cap}
                      </Badge>
                    </div>

                    {group.join_approval_mode && (
                      <p className="text-xs text-slate-500 dark:text-gray-400">Joins need your approval</p>
                    )}

                    <div className="flex flex-wrap gap-2 mt-auto pt-2">
                      <Button variant="outline" size="sm" onClick={() => copy(group.invite_link)}>
                        <Copy size={14} className="mr-1" /> Copy link
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => handleResetLink(group)} disabled={resetting}>
                        <Link2 size={14} className="mr-1" /> Reset link
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-red-600 hover:text-red-700"
                        onClick={() => setPendingDelete(group)}
                      >
                        <Trash2 size={14} />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New WhatsApp group</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="group-subject">Group name</Label>
              <Input
                id="group-subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="VIP customers"
                maxLength={100}
              />
            </div>
            <div>
              <Label htmlFor="group-description">Description (optional)</Label>
              <Textarea
                id="group-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What this group is for"
                maxLength={512}
              />
            </div>
            <div className="flex items-center justify-between rounded-md border border-slate-200 dark:border-gray-700 p-3">
              <div className="pr-4">
                <p className="text-sm font-medium text-slate-800 dark:text-gray-100">Approve people before they join</p>
                <p className="text-xs text-slate-500 dark:text-gray-400">
                  Anyone with the link lands in a queue instead of joining straight away.
                </p>
              </div>
              <Switch checked={joinApproval} onCheckedChange={setJoinApproval} />
            </div>
            <p className="text-xs text-slate-500 dark:text-gray-400">
              WhatsApp creates the invite link with the group. Share it to let people in — up to {maxParticipants}.
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsFormOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreate} disabled={creating}>
              {creating && <Loader2 className="animate-spin mr-1" size={14} />} Create group
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!pendingDelete} onOpenChange={(open) => !open && setPendingDelete(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete “{pendingDelete?.subject}”?</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-slate-600 dark:text-gray-300">
            The group is removed from WhatsApp for everyone in it. This cannot be undone.
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPendingDelete(null)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              Delete group
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default WhatsappGroupsPage;
