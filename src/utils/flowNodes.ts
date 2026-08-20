/* eslint-disable @typescript-eslint/no-explicit-any */

/**
 * Saving a flow writes more nodes than the canvas shows. Each keyword entry
 * point, each interactive button and each list item gets its own `condition`
 * router node in the payload (`cond-start-`, `cond-btn-`, `cond-list-`), and a
 * flow without an explicit trigger gets a `trigger-implicit-` one, because the
 * automation engine routes on nodes rather than on handles.
 *
 * They are plumbing: the builder filters them straight back out when it loads a
 * flow, which is why a flow the user built with 9 nodes was listed as 13.
 */
export const isInternalFlowNode = (node: any) => {
  const id: string = node?.id || "";

  if (id.startsWith("trigger-implicit-")) return true;

  return (
    node?.type === "condition" &&
    (id.startsWith("cond-start-") ||
      id.startsWith("cond-btn-") ||
      id.startsWith("cond-list-"))
  );
};

/** Node count as the person who drew the flow would count it. */
export const countVisibleFlowNodes = (nodes: any[] | undefined | null) =>
  (nodes || []).filter((node) => !isInternalFlowNode(node)).length;
