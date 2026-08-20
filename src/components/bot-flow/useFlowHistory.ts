/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Snapshot = { nodes: any[]; edges: any[] };

type Options = {
  nodes: any[];
  edges: any[];
  setNodes: (nodes: any[]) => void;
  setEdges: (edges: any[]) => void;
  /** Recording starts only once the canvas holds what the user should be able to undo back to. */
  ready: boolean;
};

const LIMIT = 60;
const DEBOUNCE_MS = 350;

/**
 * `forceValidation` is stamped onto every node at once when a save is rejected,
 * and `selected`/`dragging`/`measured` churn on every pointer move. None of them
 * are edits, so they stay out of the comparison key or the history would fill
 * with entries that undo to a visually identical canvas.
 */
export const serializeFlowState = ({ nodes, edges }: Snapshot) =>
  JSON.stringify({
    n: nodes.map((n) => {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { forceValidation, ...data } = n.data || {};
      return { i: n.id, t: n.type, p: n.position, d: data };
    }),
    e: edges.map((e) => ({
      i: e.id,
      s: e.source,
      sh: e.sourceHandle,
      t: e.target,
      th: e.targetHandle,
    })),
  });

const clone = ({ nodes, edges }: Snapshot): Snapshot => ({
  nodes: JSON.parse(JSON.stringify(nodes)),
  edges: JSON.parse(JSON.stringify(edges)),
});

const isTypingTarget = (target: EventTarget | null) => {
  const el = target as HTMLElement | null;
  if (!el) return false;
  const tag = el.tagName;
  return (
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT" ||
    el.isContentEditable
  );
};

export const useFlowHistory = ({ nodes, edges, setNodes, setEdges, ready }: Options) => {
  const past = useRef<Snapshot[]>([]);
  const future = useRef<Snapshot[]>([]);
  const currentKey = useRef<string>("");
  const currentSnap = useRef<Snapshot>({ nodes: [], edges: [] });
  const applying = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);

  // resetHistory has to keep a stable identity: the caller feeds it into the
  // useCallback that restores a flow, and an identity that changed every render
  // would re-run that restore effect forever.
  const latest = useRef<Snapshot>({ nodes, edges });
  useEffect(() => {
    latest.current = { nodes, edges };
  }, [nodes, edges]);

  const syncFlags = useCallback(() => {
    setCanUndo(past.current.length > 0);
    setCanRedo(future.current.length > 0);
  }, []);

  /** Drops the recorded history and treats the canvas as it stands as the origin. */
  const resetHistory = useCallback(
    (snapshot?: Snapshot) => {
      const base = snapshot ?? latest.current;
      if (timer.current) clearTimeout(timer.current);
      applying.current = false;
      past.current = [];
      future.current = [];
      currentSnap.current = clone(base);
      currentKey.current = serializeFlowState(base);
      syncFlags();
    },
    [syncFlags],
  );

  useEffect(() => {
    if (!ready) return;

    if (applying.current) {
      applying.current = false;
      currentSnap.current = clone({ nodes, edges });
      currentKey.current = serializeFlowState({ nodes, edges });
      return;
    }

    const key = serializeFlowState({ nodes, edges });
    if (key === currentKey.current) return;

    if (timer.current) clearTimeout(timer.current);
    // Dragging a node and typing in a field both fire dozens of changes; one
    // committed entry per pause is what a user expects a single undo to cover.
    timer.current = setTimeout(() => {
      past.current.push(currentSnap.current);
      if (past.current.length > LIMIT) past.current.shift();
      future.current = [];
      currentSnap.current = clone({ nodes, edges });
      currentKey.current = key;
      syncFlags();
    }, DEBOUNCE_MS);

    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [nodes, edges, ready, syncFlags]);

  const apply = useCallback(
    (snapshot: Snapshot) => {
      applying.current = true;
      currentSnap.current = clone(snapshot);
      currentKey.current = serializeFlowState(snapshot);
      if (timer.current) clearTimeout(timer.current);
      setNodes(clone(snapshot).nodes);
      setEdges(clone(snapshot).edges);
      syncFlags();
    },
    [setNodes, setEdges, syncFlags],
  );

  const undo = useCallback(() => {
    const previous = past.current.pop();
    if (!previous) return;
    future.current.push(currentSnap.current);
    apply(previous);
  }, [apply]);

  const redo = useCallback(() => {
    const next = future.current.pop();
    if (!next) return;
    past.current.push(currentSnap.current);
    apply(next);
  }, [apply]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey)) return;
      // Inside a field the browser's own text undo is the right behaviour.
      if (isTypingTarget(event.target)) return;

      const key = event.key.toLowerCase();
      if (key === "z" && !event.shiftKey) {
        event.preventDefault();
        undo();
      } else if ((key === "z" && event.shiftKey) || key === "y") {
        event.preventDefault();
        redo();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [undo, redo]);

  return { canUndo, canRedo, undo, redo, resetHistory };
};
