"use client";

import { useState } from "react";
import { Button } from "@/src/elements/ui/button";
import { EdgeLabelRenderer, getBezierPath, useReactFlow, type EdgeProps } from "@xyflow/react";
import { Trash2 } from "lucide-react";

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
  const { setEdges, screenToFlowPosition } = useReactFlow();
  const [isHovered, setIsHovered] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [hoverTimer, setHoverTimer] = useState<NodeJS.Timeout | null>(null);

  const [edgePath] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
    curvature: 0.4,
  });

  const handleMouseEnter = (e: React.MouseEvent) => {
    if (hoverTimer) clearTimeout(hoverTimer);
    const position = screenToFlowPosition({ x: e.clientX, y: e.clientY });
    setMousePos(position);
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    const timer = setTimeout(() => {
      setIsHovered(false);
    }, 100);
    setHoverTimer(timer);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (hoverTimer) clearTimeout(hoverTimer);
    const position = screenToFlowPosition({ x: e.clientX, y: e.clientY });
    setMousePos(position);
    if (!isHovered) setIsHovered(true);
  };

  const onEdgeClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setEdges((edges) => edges.filter((edge) => edge.id !== id));
  };

  return (
    <>
      {/* Invisible wide path for easy hover detection */}
      <path
        d={edgePath}
        fill="none"
        stroke="transparent"
        strokeWidth={40}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onMouseMove={handleMouseMove}
        className="react-flow__edge-interaction nodrag nopan"
        style={{ cursor: "pointer", pointerEvents: "all" }}
      />

      {/* Animated dashed bezier curve in green */}
      <path
        d={edgePath}
        fill="none"
        stroke={isHovered ? "#059669" : "#10b981"}
        strokeWidth={2.5}
        strokeDasharray="8 5"
        strokeLinecap="round"
        style={{
          ...style,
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

      <EdgeLabelRenderer>
        <div
          style={{
            position: "absolute",
            transform: `translate(-50%, -50%) translate(${mousePos.x}px,${mousePos.y}px)`,
            fontSize: 12,
            pointerEvents: "none",
            opacity: isHovered ? 1 : 0,
            visibility: isHovered ? "visible" : "hidden",
            transition: "opacity 0.2s ease-in-out, visibility 0.2s",
            zIndex: 1000,
          }}
          className="nodrag nopan"
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          onMouseMove={handleMouseMove}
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
    </>
  );
};
