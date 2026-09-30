import dagre from "@dagrejs/dagre";
import type { Edge, Node } from "@xyflow/react";

// A freshly AI-generated flow only has the positions the backend guessed —
// evenly spaced regardless of how tall each card actually renders. Node types
// with an unbounded list inside them (mappings, expected answers, conditions,
// list items) can be 3-4x taller than a plain "Send Message" card, so a fixed
// row height overlaps those cards and physically covers the connecting edge
// between them — the "invisible connection" this exists to fix. Real pixel
// heights aren't known until the browser mounts the cards, so this estimates
// height from the same content that makes a card tall, then lets dagre space
// rows apart accordingly instead of guessing one constant for every node.

const NODE_WIDTH = 280;
const BASE_HEIGHT = 120;

const LIST_FIELD_HEIGHT: Record<string, number> = {
  mappings: 95, // response_saver, save_to_google_sheet, api response_mapping
  expected_answers: 55, // ask_and_wait
  conditions: 55, // condition
  rules: 55, // advanced_condition
  buttons: 45, // button_message (max 3, but still additive)
  updates: 45, // update_contact
};

const TALL_BASE_BY_NODE_TYPE: Record<string, number> = {
  ask_and_wait: 260, // question, store-in, timeout, validation all render before any answers are added
  condition: 160,
  advanced_condition: 160,
  list_message: 220, // header/body/footer/button text before any sections
  webhook: 200,
  api: 220,
  trigger: 160,
};

const estimateNodeHeight = (node: Node): number => {
  const params = (node.data as Record<string, unknown>) || {};
  const nodeType = (params.nodeType as string) || node.type || "";

  let height = TALL_BASE_BY_NODE_TYPE[nodeType] ?? BASE_HEIGHT;

  for (const [field, perItem] of Object.entries(LIST_FIELD_HEIGHT)) {
    const list = params[field];
    if (Array.isArray(list)) {
      height += list.length * perItem;
    }
  }

  // list_message nests items inside sections rather than one flat array.
  if (nodeType === "list_message" && Array.isArray(params.sections)) {
    for (const section of params.sections as Array<{ items?: unknown[] }>) {
      height += 40 + (Array.isArray(section?.items) ? section.items.length * 40 : 0);
    }
  }

  return height;
};

/**
 * Re-lays out a freshly generated flow left-to-right by dagre's own graph
 * ranking, using a per-node height estimated from its actual content so
 * taller cards (multiple mappings, expected answers, conditions, etc.) get
 * enough vertical room instead of overlapping their neighbors.
 */
export const getLayoutedElements = (nodes: Node[], edges: Edge[]): Node[] => {
  const graph = new dagre.graphlib.Graph();
  graph.setDefaultEdgeLabel(() => ({}));
  graph.setGraph({ rankdir: "LR", nodesep: 60, ranksep: 120 });

  const heightById = new Map<string, number>();
  for (const node of nodes) {
    const height = estimateNodeHeight(node);
    heightById.set(node.id, height);
    graph.setNode(node.id, { width: NODE_WIDTH, height });
  }

  for (const edge of edges) {
    if (graph.hasNode(edge.source) && graph.hasNode(edge.target)) {
      graph.setEdge(edge.source, edge.target);
    }
  }

  dagre.layout(graph);

  return nodes.map((node) => {
    const layout = graph.node(node.id);
    if (!layout) return node;
    const height = heightById.get(node.id) ?? BASE_HEIGHT;
    return {
      ...node,
      position: {
        // dagre gives the node's center; React Flow positions from the top-left.
        x: layout.x - NODE_WIDTH / 2,
        y: layout.y - height / 2,
      },
    };
  });
};

const autoLayout = { getLayoutedElements };
export default autoLayout;
