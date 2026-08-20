/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

/**
 * A canvas-side safety net. Single-session enforcement can sign a builder out
 * mid-edit — someone logs in on another machine and the API answers 401, the
 * app calls signOut() and the whole canvas unmounts — and a crashed tab does
 * the same thing without warning. The access token is gone by then, so a
 * server-side save is not available to us; what survives is localStorage, and
 * the work is offered back the next time the same flow is opened.
 */

export type FlowViewport = { x: number; y: number; zoom: number };

export type LocalFlowDraft = {
  flowId: string | null;
  name: string;
  platform: string | null;
  nodes: any[];
  edges: any[];
  /** Where the canvas was parked, so a recovered flow opens where it was left. */
  viewport?: FlowViewport | null;
  savedAt: number;
  /** Which copy this came from once a recovery is offered. */
  source?: "device" | "account";
};

const PREFIX = "wapzio:flow-draft:";

export const flowDraftKey = (flowId?: string | null, workspaceId?: string | null) =>
  `${PREFIX}${workspaceId || "ws"}:${flowId || "new"}`;

export const readFlowDraft = (flowId?: string | null, workspaceId?: string | null): LocalFlowDraft | null => {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(flowDraftKey(flowId, workspaceId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as LocalFlowDraft;
    if (!parsed || !Array.isArray(parsed.nodes)) return null;
    return parsed;
  } catch {
    return null;
  }
};

export const writeFlowDraft = (draft: LocalFlowDraft, workspaceId?: string | null) => {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(flowDraftKey(draft.flowId, workspaceId), JSON.stringify(draft));
  } catch {
    // Quota or private mode — an unsaved canvas is not worth breaking the editor over.
  }
};

export const clearFlowDraft = (flowId?: string | null, workspaceId?: string | null) => {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(flowDraftKey(flowId, workspaceId));
  } catch {
    // ignore
  }
};

export const describeDraftAge = (savedAt: number) => {
  const diff = Date.now() - savedAt;
  if (!Number.isFinite(diff) || diff < 0) return "a moment ago";
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "less than a minute ago";
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? "" : "s"} ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.floor(hours / 24);
  return `${days} day${days === 1 ? "" : "s"} ago`;
};
