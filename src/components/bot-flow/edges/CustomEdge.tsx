"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/src/elements/ui/button";
import { EdgeLabelRenderer, getBezierPath, useReactFlow, type EdgeProps } from "@xyflow/react";
import { Trash2 } from "lucide-react";

// How far (in screen px) the pointer may drift from the Delete pill before it
// hides. The pill used to rely on mouseleave alone, which never fires when the
// edge re-renders under the cursor (node drag, pane pan, a node moving over the
// edge), leaving a Delete button stranded on the canvas.
const HIDE_DISTANCE = 90;

export const CustomEdge = ({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  style = {},
}: EdgeProps) => {
  const { setEdges, screenToFlowPosition, flowToScreenPosition } = useReactFlow();
  const [isHovered, setIsHovered] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  // A ref, not state: the old timer lived in state, so an enter that fired in
  // the same tick as a leave cleared a stale handle and the pill stuck on.
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const flowPos = useRef({ x: 0, y: 0 });

  const [edgePath] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
    curvature: 0.4,
  });

  const cancelHide = useCallback(() => {
    if (hideTimer.current) {
      clearTimeout(hideTimer.current);
      hideTimer.current = null;
    }
  }, []);

  const show = useCallback(
    (e: React.MouseEvent) => {
      cancelHide();
      const position = screenToFlowPosition({ x: e.clientX, y: e.clientY });
      flowPos.current = position;
      setMousePos(position);
      setIsHovered(true);
    },
    [cancelHide, screenToFlowPosition],
  );

  const scheduleHide = useCallback(() => {
    cancelHide();
    // Short grace period so moving from the edge onto the pill itself keeps it.
    hideTimer.current = setTimeout(() => setIsHovered(false), 120);
  }, [cancelHide]);

  // Safety net for every case where mouseleave never arrives: while the pill is
  // up, watch the real pointer and drop it once it walks away.
  useEffect(() => {
    if (!isHovered) return;

    const onPointerMove = (e: PointerEvent) => {
      const pillScreen = flowToScreenPosition(flowPos.current);
      const dx = e.clientX - pillScreen.x;
      const dy = e.clientY - pillScreen.y;
      if (Math.hypot(dx, dy) > HIDE_DISTANCE) {
        cancelHide();
        setIsHovered(false);
      }
    };
    const hideNow = () => {
      cancelHide();
      setIsHovered(false);
    };

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("blur", hideNow);
    document.addEventListener("pointerleave", hideNow);

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("blur", hideNow);
      document.removeEventListener("pointerleave", hideNow);
    };
  }, [isHovered, flowToScreenPosition, cancelHide]);

  useEffect(() => cancelHide, [cancelHide]);

  const onEdgeClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    cancelHide();
    setIsHovered(false);
    setEdges((edges) => edges.filter((edge) => edge.id !== id));
  };

  return (
    <>
      {/* Invisible wide path for easy hover detection. non-scaling-stroke keeps
          the hit area a constant screen width so edges stay clickable when
          zoomed out, matching the visible stroke below. Stroke props go
          through `style`, not plain SVG attributes: React Flow's own
          stylesheet targets `.react-flow__edge-interaction`/`-path` by class,
          and a CSS class rule always beats a bare presentation attribute
          (lowest priority in the cascade) — only an inline style is
          guaranteed to win, which is what actually made the earlier
          attribute-based color/width silently lose to React Flow's default
          gray edge styling. */}
      <path
        d={edgePath}
        fill="none"
        onMouseEnter={show}
        onMouseLeave={scheduleHide}
        onMouseMove={show}
        className="react-flow__edge-interaction nodrag nopan"
        style={{
          cursor: "pointer",
          pointerEvents: "all",
          stroke: "transparent",
          strokeWidth: 40,
          vectorEffect: "non-scaling-stroke",
        }}
      />

      {/* Animated dashed bezier curve in green. React Flow scales edge
          coordinates with canvas zoom, so a plain strokeWidth shrinks below a
          renderable pixel width (and the dash pattern disappears entirely)
          once the view is zoomed out to fit a large flow. non-scaling-stroke
          keeps the line a constant, visible width on screen at every zoom
          level. */}
      <path
        d={edgePath}
        fill="none"
        style={{
          ...style,
          stroke: isHovered ? "#059669" : "#10b981",
          strokeWidth: 2.5,
          strokeDasharray: "8 5",
          strokeLinecap: "round",
          vectorEffect: "non-scaling-stroke",
          transition: "stroke 0.2s",
          pointerEvents: "none",
          animation: "dash-flow 1s linear infinite",
        }}
        className="react-flow__edge-path"
      />

      <style>{`
        @keyframes dash-flow {
          from { stroke-dashoffset: 26; }
          to   { stroke-dashoffset: 0; }
        }
      `}</style>

      {isHovered && (
        <EdgeLabelRenderer>
          <div
            style={{
              position: "absolute",
              transform: `translate(-50%, -50%) translate(${mousePos.x}px,${mousePos.y}px)`,
              fontSize: 12,
              pointerEvents: "none",
              zIndex: 1000,
            }}
            className="nodrag nopan"
            onMouseEnter={cancelHide}
            onMouseLeave={scheduleHide}
          >
            <Button
              style={{ pointerEvents: "auto" }}
              className="flex h-8 w-auto px-3 items-center justify-center gap-2 rounded-full border border-green-100 bg-white shadow-lg transition-all hover:bg-red-50 hover:text-red-600 text-gray-400 dark:bg-dark-gray dark:border-dark-accent dark:hover:bg-red-900/20 active:scale-95 group"
              onClick={onEdgeClick}
              title="Remove connection"
            >
              <Trash2 size={12} className="group-hover:scale-110 transition-transform" />
              <span className="text-[10px] font-bold uppercase tracking-tight">Delete</span>
            </Button>
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
};
