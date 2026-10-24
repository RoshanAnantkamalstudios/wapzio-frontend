/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { ROUTES } from "@/src/constants/route";
import { operatorMap, prefixMap } from "@/src/data/botFlow";
import { NODETEMPLATES } from "@/src/data/SidebarList";
import { Button } from "@/src/elements/ui/button";
import { Input } from "@/src/elements/ui/input";
import { useFeatureAccess } from "@/src/hooks/useFeatureAccess";
import { cn } from "@/src/lib/utils";
import {
  useCreateAutomationFlowMutation,
  useDeleteAutomationFlowDraftMutation,
  useGetAutomationFlowDraftQuery,
  useGetAutomationFlowQuery,
  useSaveAutomationFlowDraftMutation,
  useUpdateAutomationFlowMutation,
} from "@/src/redux/api/automationApi";
import { useAppDispatch, useAppSelector } from "@/src/redux/hooks";
import { setSidebarToggle } from "@/src/redux/reducers/layoutSlice";
import {
  addEdge,
  Background,
  BackgroundVariant,
  Controls,
  MiniMap,
  Panel,
  Position,
  ReactFlow,
  useEdgesState,
  useNodesState,
  useReactFlow,
  type Connection,
  type Node,
} from "@xyflow/react";
// Lives here rather than in the root layout, where it was render-blocking CSS on
// every public marketing page for a dashboard-only canvas. This is the only
// <ReactFlow> in the app — both automation_builder/builder pages render through
// it — so importing alongside the component that needs it covers every use, the
// same pattern the leaflet map components already follow.
import "@xyflow/react/dist/style.css";
import { getLayoutedElements } from "./autoLayout";
import {
  ChevronLeft,
  ChevronRight,
  Copy,
  History,
  LayoutGrid,
  Play,
  Redo2,
  Save,
  Search,
  Send,
  Sparkles,
  BotMessageSquare,
  Trash2,
  Undo2,
  Workflow,
  X
} from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import ConfirmModal from "@/src/shared/ConfirmModal";
import AIAutomationFlowModal from "./AIAutomationFlowModal";
import AiAgentPanel from "./AiAgentPanel";
import ChannelSelectModal from "./ChannelSelectModal";
import ExitFlowModal from "./ExitFlowModal";
import {
  clearFlowDraft,
  describeDraftAge,
  readFlowDraft,
  writeFlowDraft,
  type LocalFlowDraft,
} from "./flowDraftStorage";
import { isInternalFlowNode } from "@/src/utils/flowNodes";
import { serializeFlowState, useFlowHistory } from "./useFlowHistory";
import { CustomEdge } from "./edges/CustomEdge";
import { CustomNode } from "./nodes/CustomNode";
import { AdvancedConditionNode } from "./nodes/AdvancedConditionNode";
import RunHistoryModal from "./RunHistoryModal";
import TestFlowModal from "./TestFlowModal";
import { FlowLanguageProvider, useFlowLanguage } from "./FlowLanguageContext";
import { FlowLanguageBar } from "./FlowLanguageBar";
import { defaultValueOf } from "@/src/lib/contentLanguages";
import { useAiDisclosureGate } from "@/src/components/legal/AiDisclosureGate";

const edgeTypes = {
  custom: CustomEdge,
};

const nodeTypes = {
  custom: CustomNode,
  advanced_condition: AdvancedConditionNode,
};

const FlowCanvas = () => {
  const router = useRouter();
  const params = useParams();
  const dispatch = useAppDispatch();
  const flowId = params?.id as string;

  const [nodes, setNodes, onNodesChange] = useNodesState<any>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<any>([]);
  const [isDrawerCollapsed, setIsDrawerCollapsed] = useState(false);
  const [selectedCategory] = useState("All");
  const [flowName, setFlowName] = useState("New Flow");
  const [forceValidation, setForceValidation] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const { screenToFlowPosition, setViewport, setCenter, getViewport } = useReactFlow();
  // Interactive ids, condition values and routing keys are all minted from
  // this language and must not move when a contact switches theirs.
  const { defaultLanguage } = useFlowLanguage();

  const { selectedWorkspace } = useAppSelector((state) => state.workspace);
  const {
    isFeatureEnabled,
    getEnabledChannels,
    isLoading: subLoading,
  } = useFeatureAccess();
  const enabledChannels = getEnabledChannels();
  const {
    facebook: hasFb,
    instagram: hasIg,
    telegram: hasTg,
  } = enabledChannels;

  const [selectedPlatform, setSelectedPlatform] = useState<string | null>(null);
  const [isPlatformModalOpen, setIsPlatformModalOpen] = useState(false);
  const [isTestModalOpen, setIsTestModalOpen] = useState(false);
  const [isRunHistoryOpen, setIsRunHistoryOpen] = useState(false);
  const [isAIModalOpen, setIsAIModalOpen] = useState(false);
  // The conversational builder, which is a different thing from the
  // questionnaire above: it reads the account, asks questions, tests what it
  // built and asks a person to publish.
  const [isAgentOpen, setIsAgentOpen] = useState(false);
  // Consent before anything is sent to a model provider — see AiDisclosureGate.
  const aiConsent = useAiDisclosureGate();
  const [isExitModalOpen, setIsExitModalOpen] = useState(false);
  const [isUnpublishConfirmOpen, setIsUnpublishConfirmOpen] = useState(false);
  const [pendingDraft, setPendingDraft] = useState<LocalFlowDraft | null>(null);
  // Nothing is recorded or autosaved until the canvas holds the flow it is
  // supposed to hold: for an existing flow that is after the server data lands.
  const [historyReady, setHistoryReady] = useState(false);

  // Serialization of the last state that is safely on the server, used both to
  // decide "are there unsaved changes" and to skip a pointless restore prompt.
  const [savedStateKey, setSavedStateKey] = useState("");
  const draftCheckedRef = useRef(false);

  const { canUndo, canRedo, undo, redo, resetHistory } = useFlowHistory({
    nodes,
    edges,
    setNodes,
    setEdges,
    ready: historyReady,
  });

  const currentStateKey = useMemo(
    () => `${flowName}|${serializeFlowState({ nodes, edges })}`,
    [flowName, nodes, edges],
  );
  const isDirty = historyReady && currentStateKey !== savedStateKey;
  const [contextMenu, setContextMenu] = useState<{ id: string; x: number; y: number; node: any } | null>(null);

  const onNodeContextMenu = useCallback((event: React.MouseEvent, node: any) => {
    event.preventDefault();
    setContextMenu({
      id: node.id,
      x: event.clientX,
      y: event.clientY,
      node,
    });
  }, []);

  const onPaneClick = useCallback(() => setContextMenu(null), []);

  const handleDuplicateNode = useCallback(() => {
    if (!contextMenu?.node) return;
    const srcNode = contextMenu.node;
    const nodeType = srcNode.data?.nodeType || srcNode.type || "custom";
    const newId = `${nodeType}-${Date.now()}`;
    const copiedData = JSON.parse(JSON.stringify(srcNode.data || {}));

    const newNode: Node = {
      id: newId,
      type: srcNode.type || "custom",
      data: copiedData,
      position: {
        x: (srcNode.position?.x || 0) + 40,
        y: (srcNode.position?.y || 0) + 40,
      },
    };

    setNodes((nds) => [...nds, newNode]);
    toast.success("Node duplicated!");
    setContextMenu(null);
  }, [contextMenu, setNodes]);

  const handleDeleteNode = useCallback(() => {
    if (!contextMenu?.node) return;
    const targetId = contextMenu.node.id;
    setNodes((nds) => nds.filter((n) => n.id !== targetId));
    setEdges((eds) => eds.filter((e) => e.source !== targetId && e.target !== targetId));
    toast.success("Node deleted!");
    setContextMenu(null);
  }, [contextMenu, setNodes, setEdges]);

  useEffect(() => {
    if (!flowId && !subLoading && !selectedPlatform) {
      const hasOmnichannel =
        (hasFb && isFeatureEnabled("fb_automation")) ||
        (hasIg && isFeatureEnabled("ig_automation")) ||
        (hasTg && isFeatureEnabled("tg_automation"));
      if (!hasOmnichannel) {
        setSelectedPlatform("whatsapp");
        setIsPlatformModalOpen(false);
      } else {
        setIsPlatformModalOpen(true);
      }
    }
  }, [
    flowId,
    subLoading,
    hasFb,
    hasIg,
    hasTg,
    isFeatureEnabled,
    selectedPlatform,
  ]);

  const { data: flowData, isLoading: isLoadingFlow } =
    useGetAutomationFlowQuery(
      { flowId, workspace_id: selectedWorkspace?._id },
      {
        skip: !flowId,
      },
    );

  // True once an existing flow's nodes and edges are actually on the canvas.
  // Until then the canvas is empty and must not be saved over the real flow.
  const [flowRestored, setFlowRestored] = useState(false);

  const [createFlow, { isLoading: isCreating }] =
    useCreateAutomationFlowMutation();
  const [updateFlow, { isLoading: isUpdating }] =
    useUpdateAutomationFlowMutation();
  const [saveFlowDraft] = useSaveAutomationFlowDraftMutation();
  const [deleteFlowDraft] = useDeleteAutomationFlowDraftMutation();

  // The account copy of an interrupted canvas, if there is one. Only read at
  // load: it must never overwrite what is being edited right now.
  const { data: accountDraftData, isLoading: isLoadingAccountDraft } =
    useGetAutomationFlowDraftQuery(
      { flow_id: flowId || null, workspace_id: selectedWorkspace?._id || null },
      { refetchOnMountOrArgChange: true },
    );

  useEffect(() => {
    dispatch(setSidebarToggle(true));

    return () => {
      dispatch(setSidebarToggle(false));
    };
  }, [dispatch]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setIsDrawerCollapsed(true);
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    setNodes((nds) =>
      nds.map((node) => ({
        ...node,
        data: {
          ...node.data,
          forceValidation,
        },
      })),
    );
  }, [forceValidation, setNodes]);

  const getInvalidNodes = useCallback(() => {
    /*
     * Every contact-facing field may now hold either a plain string or a
     * localised object, so presence is read through the default language rather
     * than off the raw value.
     *
     * Calling .trim() straight on one of these threw a TypeError the moment a
     * flow had any translation in it — `?.` guards null, not "not a function" —
     * and handleSave's catch turned that into a bare "Failed to save flow".
     *
     * The default language is also the right thing to check: a missing
     * translation falls back at send time and must not block a publish, while a
     * missing default leaves no text for the fallback chain to reach.
     */
    const filled = (value: any) => defaultValueOf(value, defaultLanguage).trim();

    const isNodeValid = (node: any) => {
      if (node.data.nodeType === "trigger") {
        return (
          node.data.contactType &&
          node.data.triggerType &&
          (node.data.triggerType === "any message" ||
            node.data.triggerType === "order received" ||
            (node.data.keywords && node.data.keywords.length > 0))
        );
      }
      if (
        node.data.nodeType === "text_message" ||
        node.data.nodeType === "send-message"
      ) {
        return filled(node.data.message);
      }
      if (node.data.nodeType === "button_message") {
        return (
          filled(node.data.message) &&
          node.data.buttons?.length > 0 &&
          node.data.buttons.every((b: any) => filled(b.text))
        );
      }
      if (node.data.nodeType === "list_message") {
        return (
          filled(node.data.bodyText) &&
          filled(node.data.buttonText) &&
          node.data.sections?.length > 0 &&
          node.data.sections.every((section: any) =>
            filled(section.title) &&
            section.items?.length > 0 &&
            section.items.every((item: any) => filled(item.title)))
        );
      }
      if (node.data.nodeType === "media_message") {
        return node.data.mediaUrl?.trim();
      }
      if (node.data.nodeType === "location") {
        return node.data.lat && node.data.lng;
      }
      if (node.data.nodeType === "set_language") {
        // "set" needs something to set; "ask" is valid on its own and falls back
        // to the account's enabled languages when none are picked on the node.
        return node.data.mode === "set"
          ? !!(node.data.language || node.data.language_variable)
          : true;
      }
      if (node.data.nodeType === "contact_card") {
        return (
          node.data.contacts?.length > 0 &&
          node.data.contacts.every((c: any) => c.firstName && c.phone)
        );
      }
      if (
        node.data.nodeType === "api_request" ||
        node.data.nodeType === "api" ||
        node.data.nodeType === "webhook"
      ) {
        return node.data.url?.trim();
      }
      if (node.data.nodeType === "send_template") {
        return node.data.template_id;
      }
      if (node.data.nodeType === "form_flow") {
        return (
          node.data.form_id &&
          filled(node.data.message_body)
        );
      }
      if (node.data.nodeType === "add_segment") {
        return node.data.segment_id;
      }
      if (node.data.nodeType === "remove_tag") {
        return Array.isArray(node.data.tag_ids) && node.data.tag_ids.length > 0;
      }
      if (node.data.nodeType === "assign_agent") {
        return !!node.data.agent_id;
      }
      if (node.data.nodeType === "assign_random_agent") {
        // Valid if mode is 'all', or mode is 'team' AND a team is selected
        const mode = node.data.assign_mode || "all";
        return mode === "all" || !!node.data.team_id;
      }
      if (node.data.nodeType === "update_contact") {
        return (
          node.data.updates?.length > 0 &&
          node.data.updates.every((u: any) => u.field_key && u.value?.trim())
        );
      }
      if (node.data.nodeType === "move_to_pipeline_stage") {
        return !!node.data.funnel_id && !!node.data.stage_id;
      }
      if (node.data.nodeType === "cta_button") {
        return (
          filled(node.data.text) &&
          filled(node.data.button_text) &&
          node.data.url?.trim()
        );
      }
      if (node.data.nodeType === "assign_chatbot") {
        return node.data.chatbot_id;
      }
      if (node.data.nodeType === "save_to_google_sheet") {
        return node.data.google_account_id && node.data.spreadsheet_id;
      }
      if (node.data.nodeType === "send_google_form") {
        return node.data.google_account_id && node.data.form_id;
      }
      if (node.data.nodeType === "send_catalog" || node.data.nodeType === "send_shopify") {
        return !!node.data.product_id;
      }
      if (node.data.nodeType === "advanced_condition") {
        return (
          node.data.rules?.length > 0 &&
          node.data.rules.every((r: any) =>
            r.field?.trim() &&
            (['is_empty', 'is_not_empty'].includes(r.operator) || r.value?.trim())
          )
        );
      }

      if (node.data.nodeType === "create_calendar_event" || node.data.nodeType === "create_google_meet") {
        return node.data.google_account_id && node.data.summary;
      }
      if (node.data.nodeType === "run_sub_flow") {
        return !!node.data.sub_flow_id;
      }
      if (node.data.nodeType === "appointment_flow") {
        return !!node.data.appointment_config_id;
      }
      return true;
    };

    if (nodes.length === 0) {
      return [{ id: "", label: "Flow is empty - add at least one node" }];
    }
    // Allow single node with no edges, or multiple nodes with edges
    if (nodes.length > 1 && edges.length === 0) {
      return [{ id: "", label: "Nodes are not connected to each other" }];
    }

    return nodes
      .filter((node) => !isNodeValid(node))
      .map((node) => ({
        id: node.id,
        label: node.data?.label || node.data?.nodeType || "Node",
      }));
    // defaultLanguage decides which translation "filled" reads, so a tenant who
    // changes their default must not keep being validated against the old one.
  }, [nodes, edges, defaultLanguage]);

  /*
   * Greyed out while a save is in flight, and while an existing flow is still
   * being put on the canvas.
   *
   * The second half is a data-loss bug, not a nicety. The flow arrives from the
   * API and is laid out in an effect that runs after the first render, so there
   * is a window in which the canvas is empty but the buttons are live. A save in
   * that window serialises the empty canvas: the saved payload loses every
   * generated button and list helper node, and with them all the wiring, with
   * the flow reporting "saved successfully".
   *
   * An incomplete flow still lets you click — handleSave says which node is
   * incomplete, where a disabled button would explain nothing.
   */
  const isSaveDisabled = isCreating || isUpdating || (Boolean(flowId) && !flowRestored);

  const restoreFlowFromData = useCallback(
    (flow: any, options: { markSaved?: boolean; autoLayout?: boolean } = {}) => {
      setFlowName(flow.name || "AI Generated Flow");

      if (flow.platform) {
        setSelectedPlatform(flow.platform);
      } else if (!selectedPlatform) {
        setSelectedPlatform("all");
      }

      const restoredNodes = flow.nodes
        // Same predicate the list counts with, so the two never disagree again.
        .filter((n: any) => !isInternalFlowNode(n))
        .map((n: any) => {
          const params = JSON.parse(JSON.stringify(n.parameters || {}));

          // Reconstruct Keywords if this is a trigger
          let keywords = params.keywords;
          if (n.type === "trigger") {
            const connectedCondition = flow.nodes?.find(
              (chk: any) =>
                chk.type === "condition" &&
                chk.id.startsWith("cond-start-") &&
                flow.connections?.some(
                  (c: any) => c.source === n.id && c.target === chk.id,
                ),
            );
            if (connectedCondition?.parameters?.condition?.value) {
              const val = connectedCondition.parameters.condition.value;
              const rawKeywords = Array.isArray(val) ? val : [val];
              keywords = rawKeywords.filter(
                (kw: string) => !kw.includes("___"),
              );
            }
          }

          if (params.buttons && Array.isArray(params.buttons)) {
            params.buttons = params.buttons.map((btn: any) => ({
              ...btn,
              // Only ever a plain string key; a localised object has no "___"
              // and is left alone by the guard.
              value: typeof btn.value === "string" && btn.value.includes("___")
                ? btn.value.split("___").pop()
                : btn.value,
            }));
          }
          if (params.sections && Array.isArray(params.sections)) {
            params.sections = params.sections.map((sec: any) => ({
              ...sec,
              items: sec.items?.map((item: any) => ({
                ...item,
                // A localised title is an object and carries no "___" prefix to
                // strip. Guarding on the type keeps it intact instead of turning
                // it into undefined on the way back into the editor.
                title: typeof item.title === "string" && item.title.includes("___")
                  ? item.title.split("___").pop()
                  : item.title,
              })),
            }));
          }

          return {
            id: n.id,
            type: "custom",
            position: n.position || { x: 100, y: 100 },
            data: {
              ...params,
              nodeType:
                params.nodeType ||
                (n.type === "send_message"
                  ? "text_message"
                  : n.type === "trigger"
                    ? "trigger"
                    : n.type),
              // `||` is correct here even for localised values: a wrapper is a
              // truthy object, so the first one present wins and is handed to the
              // editor whole rather than being coerced to a string.
              message:
                params.message ||
                params.message_template ||
                params.message_body ||
                "",
              keywords: keywords || [],
              triggerType: params.triggerType || "contains keyword",
              contactType: params.contactType || "Contact",
              platform: flow.platform || selectedPlatform || "all",
              // Restore location params if present
              ...(params.location_params
                ? {
                  lat: params.location_params.latitude,
                  lng: params.location_params.longitude,
                  name: params.location_params.name,
                  address: params.location_params.address,
                }
                : {}),
              // Restore media params if present
              ...(params.media_url
                ? {
                  mediaUrl: params.media_url,
                  caption: params.message_template,
                }
                : {}),
            },
          };
        });

      // Filter and remap edges to bypass the condition node
      const restoredEdges = (flow.connections || [])
        .filter((c: any) => {
          if (c.source.startsWith("trigger-implicit-")) return false;
          const sourceNode = flow.nodes?.find((n: any) => n.id === c.source);
          return (
            sourceNode?.type !== "condition" ||
            (!sourceNode.id.startsWith("cond-start-") &&
              !sourceNode.id.startsWith("cond-btn-") &&
              !sourceNode.id.startsWith("cond-list-"))
          );
        })
        .map((c: any) => {
          const sourceNode = flow.nodes?.find((n: any) => n.id === c.source);
          let source = c.source;
          let sourceHandle = ["default", "source", "output"].includes(
            c.sourceHandle,
          )
            ? "src"
            : c.sourceHandle;
          let target = c.target;
          let targetHandle = ["default", "target", "input"].includes(
            c.targetHandle,
          )
            ? "tgt"
            : c.targetHandle;

          // Resolve legacy/AI-generated source handles for ask_and_wait nodes
          if (
            sourceNode &&
            (sourceNode.type === "ask_and_wait" ||
              sourceNode.parameters?.nodeType === "ask_and_wait")
          ) {
            if (sourceHandle === "expected_answers") {
              const expectedAnswers =
                sourceNode.parameters?.expected_answers || [];
              const matchingAnswer = expectedAnswers.find((ans: any) => {
                if (!ans.route) return false;
                return (
                  ans.route === target ||
                  target.includes(ans.route) ||
                  ans.route.includes(target)
                );
              });
              if (matchingAnswer) {
                sourceHandle = matchingAnswer.route;
              } else if (expectedAnswers.length > 0) {
                sourceHandle = expectedAnswers[0].route;
              }
            } else if (sourceHandle === "fallback_route") {
              sourceHandle = "fallback";
            }
          }

          const targetNode = flow.nodes?.find((n: any) => n.id === c.target);
          if (
            targetNode?.type === "condition" &&
            (targetNode.id.startsWith("cond-start-") ||
              targetNode.id.startsWith("cond-btn-") ||
              targetNode.id.startsWith("cond-list-"))
          ) {
            const outgoingEdge = flow.connections?.find(
              (out: any) => out.source === targetNode.id,
            );
            if (outgoingEdge) {
              target = outgoingEdge.target;
              targetHandle =
                outgoingEdge.targetHandle === "default" ||
                  outgoingEdge.targetHandle === "target"
                  ? "tgt"
                  : outgoingEdge.targetHandle;
            }

            if (targetNode.id.startsWith("cond-btn-")) {
              const parts = targetNode.id.split("___");
              if (parts.length >= 3) {
                source = parts[1];
                sourceHandle = `src-btn-${parts[2]}`;
              }
            } else if (targetNode.id.startsWith("cond-list-")) {
              const parts = targetNode.id.split("___");
              if (parts.length >= 4) {
                source = parts[1];
                sourceHandle = `src-item-${parts[2]}-${parts[3]}`;
              }
            }
          }

          return {
            id:
              c.id ||
              `e-${source}-${target}-${Math.random().toString(36).substr(2, 9)}`,
            source: source,
            sourceHandle: sourceHandle || "src",
            target: target,
            targetHandle: targetHandle || "tgt",
            type: "custom",
            animated: false,
            sourcePosition: Position.Right,
            targetPosition: Position.Left,
          };
        })
        .filter((edge: any) => edge.source && edge.target) // Ensure basic integrity
        .filter(
          (edge: any, index: number, self: any[]) =>
            index ===
            self.findIndex(
              (t) =>
                t.source === edge.source &&
                t.target === edge.target &&
                t.sourceHandle === edge.sourceHandle &&
                t.targetHandle === edge.targetHandle,
            ),
        );

      // The backend already guarantees restoredEdges is fully connected (see
      // wapzio-backend/utils/flow-repair.js) — but its positions are an evenly
      // spaced guess. Cards with an unbounded list inside (mappings, expected
      // answers, conditions) render taller than that guess and overlap their
      // neighbor, covering the very edge that connects them. Only re-layout a
      // freshly generated flow — a saved flow's positions were placed by the
      // user and must not be moved out from under them.
      const layoutNodes = options.autoLayout ? getLayoutedElements(restoredNodes, restoredEdges) : restoredNodes;

      setNodes(layoutNodes);
      setEdges(restoredEdges);

      if (options.markSaved) {
        // What the server holds is the baseline: dirty-tracking, the exit
        // prompt and the autosave all measure against this.
        setSavedStateKey(`${flow.name || "AI Generated Flow"}|${serializeFlowState({ nodes: layoutNodes, edges: restoredEdges })}`);
        resetHistory({ nodes: layoutNodes, edges: restoredEdges });
        setHistoryReady(true);
      }
      // An AI-generated flow deliberately keeps its history, so Ctrl+Z walks
      // back to the canvas the user had before asking for it.

      // fitView takes a bit to work after setting nodes
      setTimeout(() => setViewport({ x: 0, y: 0, zoom: 1 }), 100);
    },
    [setNodes, setEdges, setViewport, selectedPlatform, resetHistory],
  );

  useEffect(() => {
    if (flowData?.data) {
      restoreFlowFromData(flowData.data, { markSaved: true });
      setFlowRestored(true);
    }
  }, [flowData, restoreFlowFromData]);

  // A brand new flow has nothing to load, so its baseline is the empty canvas.
  useEffect(() => {
    if (flowId || historyReady) return;
    setSavedStateKey(`New Flow|${serializeFlowState({ nodes: [], edges: [] })}`);
    resetHistory({ nodes: [], edges: [] });
    setHistoryReady(true);
  }, [flowId, historyReady, resetHistory]);

  // ---------------------------------------------------------------------
  // Draft safety net. Single-session enforcement can sign this tab out from
  // under a half-built flow (someone logs in elsewhere, the next API call 401s
  // and the app redirects to /login) and a browser crash does the same without
  // warning.
  //
  // Two copies, because neither alone covers it. The account copy lives on the
  // server and follows the user to whichever browser profile or machine they
  // sign in on next — which is the case that fails hardest, since being signed
  // out here usually means they have gone somewhere else. The device copy is
  // localStorage: it survives a crash and needs no working token, so it still
  // catches the last few seconds after the session dies. Whichever is newer is
  // what gets offered back.
  // ---------------------------------------------------------------------
  const skipDraftFlushRef = useRef(false);
  const interactedRef = useRef(false);
  const draftPayloadRef = useRef({ nodes, edges, flowName, selectedPlatform, isDirty, currentStateKey });
  useEffect(() => {
    draftPayloadRef.current = { nodes, edges, flowName, selectedPlatform, isDirty, currentStateKey };
  }, [nodes, edges, flowName, selectedPlatform, isDirty, currentStateKey]);

  useEffect(() => {
    const markInteracted = () => {
      interactedRef.current = true;
    };
    window.addEventListener("pointerdown", markInteracted);
    window.addEventListener("keydown", markInteracted);
    return () => {
      window.removeEventListener("pointerdown", markInteracted);
      window.removeEventListener("keydown", markInteracted);
    };
  }, []);

  // Some nodes normalise their own data the moment they mount — a missing
  // fallback route, button values renumbered — which would leave a freshly
  // opened flow looking edited. If nobody has touched the canvas by the time
  // that settles, the settled state is the baseline.
  useEffect(() => {
    if (!historyReady) return;
    const timer = setTimeout(() => {
      if (interactedRef.current) return;
      const settled = draftPayloadRef.current;
      if (settled.currentStateKey === savedStateKey) return;
      setSavedStateKey(settled.currentStateKey);
      resetHistory({ nodes: settled.nodes, edges: settled.edges });
    }, 1200);
    return () => clearTimeout(timer);
    // Runs once per load: savedStateKey is deliberately not a dependency, so a
    // later save cannot restart the window.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [historyReady, resetHistory]);

  const buildDraftCanvas = useCallback(() => {
    const payload = draftPayloadRef.current;
    let viewport = null;
    try {
      viewport = getViewport();
    } catch {
      // The canvas can be gone already when this runs on unmount.
    }
    return {
      name: payload.flowName,
      platform: payload.selectedPlatform,
      nodes: payload.nodes,
      edges: payload.edges,
      viewport,
    };
  }, [getViewport]);

  const persistLocalDraft = useCallback(() => {
    if (skipDraftFlushRef.current) return;
    if (!draftPayloadRef.current.isDirty) return;
    const canvas = buildDraftCanvas();
    writeFlowDraft(
      {
        flowId: flowId || null,
        name: canvas.name,
        platform: canvas.platform,
        nodes: canvas.nodes,
        edges: canvas.edges,
        viewport: canvas.viewport,
        savedAt: Date.now(),
      },
      selectedWorkspace?._id,
    );
  }, [buildDraftCanvas, flowId, selectedWorkspace?._id]);

  const persistAccountDraft = useCallback(async () => {
    if (skipDraftFlushRef.current) return;
    if (!draftPayloadRef.current.isDirty) return;
    const canvas = buildDraftCanvas();
    try {
      await saveFlowDraft({
        flow_id: flowId || null,
        workspace_id: selectedWorkspace?._id || null,
        name: canvas.name,
        platform: canvas.platform,
        canvas: { nodes: canvas.nodes, edges: canvas.edges, viewport: canvas.viewport },
      }).unwrap();
    } catch {
      // Offline, or the session has just been revoked. The device copy is
      // already written, so the work is not lost either way.
    }
  }, [buildDraftCanvas, flowId, selectedWorkspace?._id, saveFlowDraft]);

  useEffect(() => {
    if (!isDirty) return;
    const localTimer = setTimeout(persistLocalDraft, 800);
    // Slower than the device copy: this one is a network round trip, and the
    // device copy already covers the seconds in between.
    const accountTimer = setTimeout(persistAccountDraft, 2500);
    return () => {
      clearTimeout(localTimer);
      clearTimeout(accountTimer);
    };
  }, [currentStateKey, isDirty, persistLocalDraft, persistAccountDraft]);

  /**
   * The tab is going away. fetch() gets cancelled on unload, so the account
   * copy goes out through sendBeacon — the proxy route takes the same body on
   * POST, and it authenticates from the session cookie rather than a header.
   */
  const flushDrafts = useCallback(() => {
    persistLocalDraft();
    if (skipDraftFlushRef.current || !draftPayloadRef.current.isDirty) return;
    const canvas = buildDraftCanvas();
    const body = JSON.stringify({
      flow_id: flowId || null,
      workspace_id: selectedWorkspace?._id || null,
      name: canvas.name,
      platform: canvas.platform,
      canvas: { nodes: canvas.nodes, edges: canvas.edges, viewport: canvas.viewport },
    });
    try {
      if (navigator.sendBeacon) {
        navigator.sendBeacon("/api/automation/drafts", new Blob([body], { type: "application/json" }));
      }
    } catch {
      // Nothing more to try here.
    }
  }, [buildDraftCanvas, flowId, persistLocalDraft, selectedWorkspace?._id]);

  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === "hidden") flushDrafts();
    };

    // No beforeunload prompt: both copies are written on the way out, so the
    // browser's own grey "Leave site?" dialog would only be noise.
    window.addEventListener("pagehide", flushDrafts);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      window.removeEventListener("pagehide", flushDrafts);
      document.removeEventListener("visibilitychange", onVisibility);
      // Unmount is the sign-out path: the canvas is torn down on the way to
      // the login page, and this is the last chance to keep the work.
      flushDrafts();
    };
  }, [flushDrafts]);

  const dropAllDrafts = useCallback(() => {
    clearFlowDraft(flowId || null, selectedWorkspace?._id);
    deleteFlowDraft({ flow_id: flowId || null, workspace_id: selectedWorkspace?._id || null })
      .unwrap()
      .catch(() => {
        // A draft that outlives its flow is harmless; it is replaced on the
        // next edit and ignored once it matches what was saved.
      });
  }, [deleteFlowDraft, flowId, selectedWorkspace?._id]);

  // Offer back whichever copy is newer, once both have been looked at.
  useEffect(() => {
    if (!historyReady || draftCheckedRef.current) return;
    if (isLoadingAccountDraft) return;
    draftCheckedRef.current = true;

    const deviceDraft = readFlowDraft(flowId || null, selectedWorkspace?._id);
    const stored = accountDraftData?.data;
    const accountDraft: LocalFlowDraft | null = stored?.canvas
      ? {
        flowId: flowId || null,
        name: stored.name || "New Flow",
        platform: stored.platform || null,
        nodes: stored.canvas.nodes || [],
        edges: stored.canvas.edges || [],
        viewport: stored.canvas.viewport || null,
        savedAt: new Date(stored.updated_at).getTime() || 0,
        source: "account",
      }
      : null;

    const candidates = [
      deviceDraft ? { ...deviceDraft, source: "device" as const } : null,
      accountDraft,
    ].filter(Boolean) as LocalFlowDraft[];

    if (candidates.length === 0) return;

    const newest = candidates.sort((a, b) => b.savedAt - a.savedAt)[0];
    const draftKey = `${newest.name}|${serializeFlowState({ nodes: newest.nodes, edges: newest.edges })}`;
    if (draftKey === savedStateKey) {
      // Already on the server as the flow itself — nothing worth asking about.
      dropAllDrafts();
      return;
    }

    /*
     * A draft older than the saved flow is not unsaved work, it is a leftover.
     *
     * The dialog used to offer any draft whose canvas differed from the saved
     * one, which includes every draft left behind before someone — another tab,
     * another person, the same person on another machine — saved the flow
     * properly. Accepting it then silently replaced the newer flow with the
     * older canvas, and the only clue was that the work had reappeared.
     */
    const flowSavedAt = flowData?.data?.updated_at ? new Date(flowData.data.updated_at).getTime() : 0;
    if (flowSavedAt && newest.savedAt && newest.savedAt <= flowSavedAt) {
      console.info("[Flow] Ignoring a draft saved before the flow itself; the saved flow is newer.");
      dropAllDrafts();
      return;
    }

    setPendingDraft(newest);
  }, [
    historyReady,
    isLoadingAccountDraft,
    accountDraftData,
    flowData,
    flowId,
    selectedWorkspace?._id,
    savedStateKey,
    dropAllDrafts,
  ]);

  const handleRestoreDraft = useCallback(() => {
    if (!pendingDraft) return;
    setFlowName(pendingDraft.name);
    if (pendingDraft.platform) setSelectedPlatform(pendingDraft.platform);
    setNodes(pendingDraft.nodes);
    setEdges(pendingDraft.edges);
    resetHistory({ nodes: pendingDraft.nodes, edges: pendingDraft.edges });
    if (pendingDraft.viewport) {
      // Put the canvas back where it was parked, not at the origin.
      const parked = pendingDraft.viewport;
      setTimeout(() => setViewport(parked), 120);
    }
    setPendingDraft(null);
    toast.success("Recovered work restored. Save it as a draft or publish when you are ready.");
  }, [pendingDraft, setNodes, setEdges, resetHistory, setViewport]);

  const handleDiscardDraft = useCallback(() => {
    dropAllDrafts();
    setPendingDraft(null);
  }, [dropAllDrafts]);

  const onConnect = useCallback(
    (params: Connection) =>
      setEdges((eds) =>
        addEdge({ ...params, type: "custom", animated: false }, eds),
      ),
    [setEdges],
  );

  const getUnsavedFlowPayload = useCallback(() => {
    // Find all trigger nodes (allows multiple entry points)
    const triggerNodes = nodes.filter((n) => n.data.nodeType === "trigger");

    // Compute reachable nodes from trigger nodes
    const getReachableNodeIds = () => {
      const reachable = new Set<string>();
      const queue: string[] = [];

      triggerNodes.forEach((tNode) => {
        reachable.add(tNode.id);
        queue.push(tNode.id);
      });

      while (queue.length > 0) {
        const currentId = queue.shift()!;
        edges.forEach((edge) => {
          if (edge.source === currentId) {
            if (!reachable.has(edge.target)) {
              reachable.add(edge.target);
              queue.push(edge.target);
            }
          }
        });
      }
      return reachable;
    };

    const reachableNodeIds = getReachableNodeIds();

    const formattedNodes: any[] = [];
    const formattedConnections: any[] = [];
    const flowPrefix = flowId
      ? `f${flowId.slice(-6)}`
      : `new${Math.random().toString(36).substring(7)}`;

    const getBackendId = (node: any) => {
      if (!node) return "";
      const nodeType = node.data?.nodeType || node.type;
      if (nodeType === "trigger") {
        return node.id.startsWith("trigger-") ? node.id : `trigger-${node.id}`;
      }
      const prefixMap: Record<string, string> = {
        delay: "delay-",
        wait_for_reply: "wait_for_reply-",
        api: "api-",
        api_request: "api-",
        dynamic_list: "dynamic_list-",
        response_saver: "response_saver-",
        condition: "condition-",
        send_template: "send_template-",
        cta_button: "cta_button-",
        assign_chatbot: "assign_chatbot-",
        save_to_google_sheet: "google_sheet-",
        create_calendar_event: "calendar_event-",
        set_variable: "set_variable-",
        set_custom_field: "set_custom_field-",
        send_payment: "send_payment-",
      };
      const prefix = prefixMap[nodeType] || "send_message-";
      if (node.id.startsWith(prefix)) return node.id;
      if (node.id.startsWith(nodeType + "-"))
        return `${prefix}${node.id.slice(nodeType.length + 1)}`;
      return `${prefix}${node.id}`;
    };

    // Add all trigger nodes to the payload
    triggerNodes.forEach((tNode) => {
      formattedNodes.push({
        id: getBackendId(tNode),
        type: "trigger",
        position: tNode.position,
        parameters: { ...tNode.data },
        name: "Incoming Message",
      });
    });

    const getFormattedNode = (node: any) => {
      const nodeType = node.data.nodeType;
      let type =
        nodeType === "delay"
          ? "delay"
          : nodeType === "wait_for_reply"
            ? "wait_for_reply"
            : nodeType === "ask_and_wait"
              ? "ask_and_wait"
              : nodeType === "api" || nodeType === "api_request"
                ? "api"
                : nodeType === "response_saver"
                  ? "response_saver"
                  : nodeType === "condition"
                    ? "condition"
                    : nodeType === "advanced_condition"
                      ? "advanced_condition"
                      : [
                        "send_template",
                        "cta_button",
                        "assign_chatbot",
                        "save_to_google_sheet",
                        "create_calendar_event",
                        "create_google_meet",
                        "add_tag",
                        "remove_tag",
                        "assign_agent",
                        "assign_random_agent",
                        "webhook",
                        "form_flow",
                        "update_contact",
                        "set_variable",
                        "set_custom_field",
                        "send_payment",
                        "move_to_pipeline_stage",
                        "run_sub_flow",
                        "appointment_flow",
                        "send_google_form",
                        "send_catalog",
                        "send_shopify",
                        "dynamic_list",
                        "set_language",
                      ].includes(nodeType)
                        ? nodeType
                        : nodeType === "add_segment"
                          ? "add_to_segment"
                          : "send_message";
      const parameters: any = { ...node.data };

      if (
        type === "send_message" ||
        type === "send_template" ||
        type === "cta_button"
      ) {
        parameters.recipient = "{{senderNumber}}";
        parameters.provider_type = "business_api";

        if (node.data.nodeType === "location") {
          parameters.messageType = "location";
          parameters.location_params = {
            latitude: node.data.lat,
            longitude: node.data.lng,
            name: node.data.name || "",
            address: node.data.address || "",
          };
        } else if (node.data.nodeType === "list_message") {
          parameters.messageType = "interactive";
          parameters.interactive_type = "list";
          parameters.media_url = node.data.mediaUrl || null;
          parameters.list_params = {
            header: node.data.headerText || "",
            body: node.data.bodyText || "",
            footer: node.data.footerText || "",
            buttonTitle: node.data.buttonText || "Select",
            sectionTitle: (node.data.sections || [])[0]?.title || "Options",
            items: (node.data.sections || []).flatMap((section: any) =>
              (section.items || []).map((item: any) => {
                // The id is built from the DEFAULT language, never from the
                // tab that happened to be open. It is what comes back when the
                // contact taps the row, and every condition and branch in the
                // flow is written against it — a Marathi id would match nothing.
                const uniqueId = `${flowPrefix}___${getBackendId(node)}___${defaultValueOf(item.title, defaultLanguage)}`;
                return {
                  id: uniqueId,
                  title: item.title,
                  description: item.description || "",
                };
              }),
            ),
          };
          parameters.message_template = node.data.bodyText || "";
        } else if (node.data.mediaUrl) {
          parameters.messageType = node.data.mediaType || "image";
          parameters.media_url = node.data.mediaUrl;
          parameters.message_template = node.data.caption || "";
        } else if (node.data.nodeType === "button_message") {
          parameters.messageType = "interactive";
          parameters.interactive_type = "button";
          parameters.media_url = node.data.mediaUrl || null;
          parameters.button_params = (node.data.buttons || []).map(
            (btn: any) => {
              // Same rule as list rows: the id is default-language only.
              // btn.value is already a stable "btn_n" key, so it is preferred;
              // the label is the fallback for buttons that predate it.
              const rawVal = btn.value || defaultValueOf(btn.text, defaultLanguage);
              const uniqueId = `${flowPrefix}___${getBackendId(node)}___${rawVal}`;
              return { id: uniqueId, title: btn.text };
            },
          );
          parameters.message_template = node.data.message || "";
        } else {
          parameters.message_template =
            node.data.message || node.data.bodyText || "";
        }
      } else if (type === "wait_for_reply") {
        parameters.variable_name = node.data.variable_name;
      } else if (type === "ask_and_wait") {
        parameters.variable_name = node.data.variable_name;
        parameters.timeout_minutes = node.data.timeout_minutes;
        parameters.validation = node.data.validation;
        parameters.retry_limit = node.data.retry_limit;
        parameters.retry_message = node.data.retry_message;
        parameters.expected_answers = node.data.expected_answers;
        parameters.fallback_route = node.data.fallback_route || "fallback";
        parameters.message = node.data.message;
        parameters.recipient = "{{senderNumber}}";
        parameters.provider_type = "business_api";
      } else if (type === "api" || type === "webhook") {
        parameters.url = node.data.url;
        parameters.method =
          node.data.method || (type === "api" ? "GET" : "POST");

        // Convert arrays to objects for backend
        const arrayToObj = (arr: any) => {
          if (!arr) return {};
          if (typeof arr === "object" && !Array.isArray(arr)) return arr;

          const obj: any = {};
          (arr || []).forEach((item: any) => {
            if (item.key) obj[item.key] = item.value;
          });
          return obj;
        };

        parameters.headers = arrayToObj(node.data.headers);
        parameters.body = arrayToObj(node.data.body);

        // Timeout and retry are stored as numbers so the engine does not have to
        // guess what an empty string from a number input meant.
        const toNumber = (value: any) => {
          if (value === "" || value === null || value === undefined) return undefined;
          const parsed = Number(value);
          return Number.isFinite(parsed) ? parsed : undefined;
        };
        parameters.timeout_ms = toNumber(node.data.timeout_ms);
        parameters.retries = toNumber(node.data.retries);
      } else if (type === "dynamic_list") {
        // Rows are fetched at send time, so what gets saved is the recipe for
        // the call and the mapping - never a copy of the options themselves.
        const kvToArray = (value: any) => {
          if (!value) return [];
          if (Array.isArray(value)) return value.filter((entry: any) => entry && entry.key);
          if (typeof value === "object") {
            return Object.entries(value).map(([key, val]) => ({ key, value: String(val) }));
          }
          return [];
        };

        const toNumberOrUndefined = (value: any) => {
          if (value === "" || value === null || value === undefined) return undefined;
          const parsed = Number(value);
          return Number.isFinite(parsed) ? parsed : undefined;
        };

        parameters.url = node.data.url || "";
        parameters.method = node.data.method || "GET";
        parameters.headers = kvToArray(node.data.headers);
        parameters.queryParams = kvToArray(node.data.queryParams);
        parameters.bodyJson = node.data.bodyJson || "";
        parameters.items_path = node.data.items_path || "";
        parameters.title_path = node.data.title_path || "";
        parameters.description_path = node.data.description_path || "";
        parameters.value_path = node.data.value_path || "";
        parameters.header_text = node.data.header_text || "";
        parameters.body_text = node.data.body_text || "";
        parameters.footer_text = node.data.footer_text || "";
        parameters.button_text = node.data.button_text || "Select";
        parameters.section_title = node.data.section_title || "Options";
        parameters.variable_prefix = node.data.variable_prefix || "selected";
        parameters.enable_paging = node.data.enable_paging !== false;
        parameters.page_size = toNumberOrUndefined(node.data.page_size);
        parameters.more_row_title = node.data.more_row_title || "Show more";
        parameters.timeout_ms = toNumberOrUndefined(node.data.timeout_ms);
        parameters.retries = toNumberOrUndefined(node.data.retries);
        parameters.timeout_minutes = toNumberOrUndefined(node.data.timeout_minutes);
        parameters.empty_message = node.data.empty_message || "";
        parameters.error_message = node.data.error_message || "";
        parameters.invalid_message = node.data.invalid_message || "";
        // Read by the timeout worker to pick the "no reply in time" outlet.
        parameters.fallback_route = node.data.fallback_route || "timeout";
        parameters.recipient = "{{senderNumber}}";
        parameters.provider_type = "business_api";
      } else if (type === "form_flow") {
        parameters.form_id = node.data.form_id;
        parameters.message_body = node.data.message_body;
        parameters.button_text = node.data.button_text;
        parameters.recipient = "{{senderNumber}}";
      } else if (type === "add_to_segment") {
        parameters.segment_id = node.data.segment_id;
      } else if (type === "remove_tag") {
        parameters.tag_ids = node.data.tag_ids || [];
      } else if (type === "assign_agent") {
        parameters.agent_id = node.data.agent_id;
      } else if (type === "assign_random_agent") {
        parameters.team_id =
          node.data.assign_mode === "team" ? node.data.team_id || null : null;
      } else if (type === "send_sequence") {
        parameters.sequence_id = node.data.sequence_id;
      } else if (type === "run_sub_flow") {
        parameters.sub_flow_id = node.data.sub_flow_id;
      } else if (type === "appointment_flow") {
        parameters.appointment_config_id = node.data.appointment_config_id;
      } else if (type === "update_contact") {
        parameters.updates = node.data.updates || [];
      } else if (type === "move_to_pipeline_stage") {
        parameters.funnel_id = node.data.funnel_id;
        parameters.stage_id = node.data.stage_id;
      } else if (type === "set_custom_field") {
        // Only fields with a name: an empty row is a half-typed thought, and
        // saving it makes the node report an error it cannot explain.
        parameters.fields = (node.data.fields || []).filter(
          (field: any) => field && field.key && String(field.key).trim(),
        );
      } else if (type === "send_payment") {
        parameters.amount = Number(node.data.amount) || 0;
        parameters.currency = node.data.currency || "INR";
        parameters.description = node.data.description || "";
        parameters.gateway_config_id = node.data.gateway_config_id || null;
        parameters.recipient = "{{senderNumber}}";
        parameters.provider_type = "business_api";
      } else if (type === "response_saver") {
        parameters.mappings = node.data.mappings || [];
      } else if (type === "condition") {
        parameters.conditions = node.data.conditions || [];
        parameters.no_match_handle = "no_match";
      } else if (type === "advanced_condition") {
        parameters.match_type = node.data.match_type || "AND";
        parameters.rules = node.data.rules || [];
      } else if (type === "send_google_form") {
        parameters.google_account_id = node.data.google_account_id;
        parameters.form_id = node.data.form_id;
        parameters.message_body = node.data.message_body || "";
      } else if (type === "send_catalog" || type === "send_shopify") {
        parameters.product_ids = node.data.product_ids || [];
        parameters.catalog_id = node.data.catalog_id || null;
        parameters.header = node.data.header || "";
        parameters.body = node.data.body || "";
        parameters.footer = node.data.footer || "";
        parameters.recipient = node.data.recipient || "{{senderNumber}}";
      }

      return {
        id: getBackendId(node),
        type: type,
        position: node.position,
        parameters: parameters,
        name: node.data.label || node.data.name || "Response",
      };
    };

    // Helper to add a branch to the payload and follow its chain
    const addBranch = (
      idPrefix: string,
      condition: any,
      firstTargetNode: any,
      name: string,
      sourceId: string,
      sourceHandle: string = "src",
    ) => {
      const condId = `cond-${idPrefix}-${getBackendId(firstTargetNode)}`;

      if (condition && !formattedNodes.find((n) => n.id === condId)) {
        formattedNodes.push({
          id: condId,
          type: "condition",
          position: {
            x: firstTargetNode.position.x - 250,
            y: firstTargetNode.position.y,
          },
          parameters: { condition },
          name: `Is ${name}?`,
        });
      }

      const targetPayloadId = condition
        ? condId
        : getBackendId(firstTargetNode);
      if (
        !formattedConnections.find(
          (c) =>
            c.source === sourceId &&
            c.target === targetPayloadId &&
            c.sourceHandle === sourceHandle,
        )
      ) {
        formattedConnections.push({
          id: `c-t-${idPrefix}-${Math.random().toString(36).substr(2, 5)}`,
          source: sourceId,
          target: targetPayloadId,
          sourceHandle: sourceHandle,
          targetHandle: "tgt",
        });
      }

      if (condition) {
        const secondConnId = `c-q-${idPrefix}-${Math.random().toString(36).substr(2, 5)}`;
        if (
          !formattedConnections.find(
            (c) =>
              c.source === condId && c.target === getBackendId(firstTargetNode),
          )
        ) {
          formattedConnections.push({
            id: secondConnId,
            source: condId,
            target: getBackendId(firstTargetNode),
            sourceHandle: "src",
            targetHandle: "tgt",
          });
        }
      }

      if (!formattedNodes.find((n) => n.id === getBackendId(firstTargetNode))) {
        formattedNodes.push(getFormattedNode(firstTargetNode));
      }
    };

    // 1. Handle paths directly from EACH Trigger (Keyword match)
    triggerNodes.forEach((tNode) => {
      const triggerEdges = edges.filter((e) => e.source === tNode.id);
      triggerEdges.forEach((edge) => {
        const targetNode = nodes.find((n) => n.id === edge.target);
        if (targetNode) {
          const isOrderReceived = tNode.data.triggerType === "order received";
          const isAnyMessage = tNode.data.triggerType === "any message";

          let condition = null;
          if (isOrderReceived) {
            condition = {
              field: "event_type",
              operator: "equals",
              value: "order_received",
            };
          } else if (isAnyMessage) {
            condition = {
              field: "event_type",
              operator: "equals",
              value: "message_received",
            };
          } else {
            condition = {
              field: "message",
              operator: operatorMap[tNode.data.triggerType] || "contains_any",
              value: tNode.data.keywords || [],
            };
          }

          addBranch(
            "start",
            condition,
            targetNode,
            isOrderReceived ? "Order Received" : "Greeting",
            getBackendId(tNode),
            "src",
          );
        }
      });
    });

    // 2. Handle paths from Button clicks (Starting new sub-branches)
    edges.forEach((edge) => {
      const sourceNode = nodes.find((n) => n.id === edge.source);
      if (sourceNode && !reachableNodeIds.has(sourceNode.id)) {
        return;
      }
      const targetNode = nodes.find((n) => n.id === edge.target);

      if (
        sourceNode?.data.nodeType === "button_message" &&
        edge.sourceHandle?.startsWith("src-btn-")
      ) {
        const btnIndex = parseInt(edge.sourceHandle.replace("src-btn-", ""));
        const button = sourceNode.data.buttons?.[btnIndex];

        const anchorTriggerId =
          triggerNodes.length > 0 ? getBackendId(triggerNodes[0]) : "";

        if (button && targetNode) {
          const rawVal = button.value || defaultValueOf(button.text, defaultLanguage);
          const uniqueId = `${flowPrefix}___${getBackendId(sourceNode)}___${rawVal}`;

          addBranch(
            `btn-___${getBackendId(sourceNode)}___${btnIndex}___${getBackendId(targetNode)}`,
            {
              field: "message",
              operator: "equals",
              value: uniqueId,
            },
            targetNode,
            button.text,
            anchorTriggerId,
            "src",
          );
        }
      }

      if (
        sourceNode?.data.nodeType === "list_message" &&
        edge.sourceHandle?.startsWith("src-item-")
      ) {
        const parts = edge.sourceHandle.replace("src-item-", "").split("-");
        const sIdx = parseInt(parts[0]);
        const iIdx = parseInt(parts[1]);
        const item = sourceNode.data.sections?.[sIdx]?.items?.[iIdx];

        const anchorTriggerId =
          triggerNodes.length > 0 ? getBackendId(triggerNodes[0]) : "";

        if (item && targetNode) {
          // Must be the same string the list actually sends as the row id,
          // which is minted from the default language — see the list_params
          // branch of the save path.
          const rawVal = defaultValueOf(item.title, defaultLanguage);
          const uniqueId = `${flowPrefix}___${getBackendId(sourceNode)}___${rawVal}`;

          addBranch(
            `list-___${getBackendId(sourceNode)}___${sIdx}___${iIdx}___${getBackendId(targetNode)}`,
            {
              field: "message",
              operator: "equals",
              value: uniqueId,
            },
            targetNode,
            defaultValueOf(item.title, defaultLanguage),
            anchorTriggerId,
            "src",
          );
        }
      }

      if (sourceNode?.data.nodeType === "condition") {
        const conditions = sourceNode.data.conditions || [];
        conditions.forEach((cond: any, idx: number) => {
          const handleId = cond.sourceHandle || cond.id;
          if (edge.sourceHandle === handleId && targetNode) {
            addBranch(
              `cond-${getBackendId(sourceNode)}-${handleId}`,
              null,
              targetNode,
              `Condition ${idx + 1}`,
              getBackendId(sourceNode),
              handleId,
            );
          }
        });

        if (edge.sourceHandle === "no_match" && targetNode) {
          addBranch(
            `cond-${getBackendId(sourceNode)}-no-match`,
            null,
            targetNode,
            "No Match fallback",
            getBackendId(sourceNode),
            "no_match",
          );
        }
      }
    });

    // 3. Ensure ALL nodes on canvas are captured (even if orphaned)
    nodes.forEach((node) => {
      if (
        node.data.nodeType !== "trigger" &&
        !formattedNodes.find((n) => n.id === getBackendId(node))
      ) {
        formattedNodes.push(getFormattedNode(node));
      }
    });

    // 4. Ensure ALL connections on canvas are captured
    edges.forEach((edge) => {
      const sourceNode = nodes.find((n) => n.id === edge.source);
      const targetNode = nodes.find((n) => n.id === edge.target);
      if (sourceNode && targetNode) {
        const sId = getBackendId(sourceNode);
        const tId = getBackendId(targetNode);

        // Quick Reply and List nodes turn their button edges into keyword
        // branches above. A Send Template node's button outlets (and its
        // "Else exit") are plain connections the engine resolves when the
        // contact taps, so they are saved as-is.
        const isTemplateSource = sourceNode.data.nodeType === "send_template";
        const isSpecialBranch =
          (!isTemplateSource && edge.sourceHandle?.startsWith("src-btn-")) ||
          edge.sourceHandle?.startsWith("src-item-") ||
          sourceNode.data.nodeType === "condition";
        const isTriggerSource = sourceNode.data.nodeType === "trigger";

        if (!isSpecialBranch && !isTriggerSource) {
          if (
            !formattedConnections.find(
              (c) =>
                c.source === sId &&
                c.target === tId &&
                c.sourceHandle === (edge.sourceHandle || "src") &&
                c.targetHandle === (edge.targetHandle || "tgt"),
            )
          ) {
            formattedConnections.push({
              id: `c-s-${sId}-${tId}-${Math.random().toString(36).substr(2, 5)}`,
              source: sId,
              target: tId,
              sourceHandle: edge.sourceHandle || "src",
              targetHandle: edge.targetHandle || "tgt",
            });
          }
        }
      }
    });

    /*
     * The ids that re-enter this flow when a contact taps one of its own
     * buttons or list rows.
     *
     * These must be spelled exactly the way the message sends them —
     * `<flowPrefix>___<nodeId>___<value>`, the same string minted in the
     * button_params and list_params blocks above. They used to be written
     * without the node id, as `<flowPrefix>___btn_2`, and the engine could then
     * only match them by looking for one string inside the other. A tap on the
     * entry flow's second button arrived as
     * `f45beca___send_message-m1_message___btn_2`, which contains `btn_2`, so
     * the Marathi flow's `f45d55d___btn_2` matched it: a contact tapping
     * "हिंदी" was answered in Marathi.
     */
    const getResponseKeywords = () => {
      const keywords: string[] = [];
      const push = (id: string) => {
        if (id && !keywords.includes(id)) keywords.push(id);
      };
      nodes.forEach((n: any) => {
        if (!reachableNodeIds.has(n.id)) return;
        if (n.data.nodeType === "button_message") {
          (n.data.buttons || []).forEach((b: any) => {
            const rawVal = b.value || defaultValueOf(b.text, defaultLanguage);
            push(`${flowPrefix}___${getBackendId(n)}___${rawVal}`);
          });
        } else if (n.data.nodeType === "list_message") {
          (n.data.sections || []).forEach((section: any) => {
            (section.items || []).forEach((item: any) => {
              const rawVal = defaultValueOf(item.title, defaultLanguage);
              push(`${flowPrefix}___${getBackendId(n)}___${rawVal}`);
            });
          });
        }
      });
      return keywords;
    };

    const buttonKeywords = getResponseKeywords();
    const triggers: any[] = [];

    // 1. Add Primary Triggers
    triggerNodes.forEach((tNode) => {
      if (tNode.data.triggerType === "any message") {
        triggers.push({
          event_type: "message_received",
          conditions: {},
        });
      } else if (tNode.data.triggerType === "order received") {
        triggers.push({
          event_type: "order_received",
          conditions: {},
        });
      } else {
        const userKeywords = Array.isArray(tNode.data.keywords)
          ? tNode.data.keywords
          : [];
        const op = operatorMap[tNode.data.triggerType] || "contains_any";

        if (op === "contains_any") {
          triggers.push({
            event_type: "message_received",
            conditions: {
              field: "message",
              operator: "contains_any",
              value: [...userKeywords],
            },
          });
        } else {
          userKeywords.forEach((kw: string) => {
            triggers.push({
              event_type: "message_received",
              conditions: {
                field: "message",
                operator: op,
                value: kw,
              },
            });
          });
        }
      }
    });

    if (buttonKeywords.length > 0) {
      const hasAnyMessageTrigger = triggers.some(
        (t) =>
          t.event_type === "message_received" &&
          Object.keys(t.conditions).length === 0,
      );

      if (!hasAnyMessageTrigger) {
        const existingContainsAny = triggers.find(
          (t) =>
            t.event_type === "message_received" &&
            t.conditions?.operator === "contains_any",
        );

        if (existingContainsAny) {
          const currentVals = Array.isArray(
            existingContainsAny.conditions.value,
          )
            ? [...existingContainsAny.conditions.value]
            : [existingContainsAny.conditions.value];

          buttonKeywords.forEach((kw) => {
            if (!currentVals.includes(kw)) currentVals.push(kw);
          });
          existingContainsAny.conditions.value = currentVals;
        } else {
          triggers.push({
            event_type: "message_received",
            conditions: {
              field: "message",
              operator: "contains_any",
              value: buttonKeywords,
            },
          });
        }
      }
    }

    if (triggers.length === 0) {
      triggers.push({
        event_type: "message_received",
        conditions: {},
      });
    }

    if (triggerNodes.length === 0) {
      const implicitTriggerId = `trigger-implicit-${Math.random().toString(36).substr(2, 5)}`;
      formattedNodes.push({
        id: implicitTriggerId,
        type: "trigger",
        position: { x: 0, y: 0 },
        parameters: { event_type: "message_received" },
        name: "Incoming Message",
      });

      const rootNodes = nodes.filter(
        (n) => !edges.some((e: any) => e.target === n.id),
      );
      rootNodes.forEach((rootNode) => {
        formattedConnections.push({
          id: `c-implicit-${Math.random().toString(36).substr(2, 5)}`,
          source: implicitTriggerId,
          target: getBackendId(rootNode),
          sourceHandle: "src",
          targetHandle: "tgt",
        });
      });

      if (triggers.length === 0) {
        triggers.push({
          event_type: "message_received",
          conditions: {},
        });
      }
    }

    return {
      triggers,
      nodes: formattedNodes,
      connections: formattedConnections,
    };
  }, [nodes, edges, flowId]);

  /**
   * Shows the server's reading of the flow that was just saved.
   *
   * One toast per problem up to three, then a count, because a flow mid-build
   * can easily have a dozen unwired buttons and burying the screen in toasts
   * teaches people to ignore them. Everything is logged in full.
   */
  const reportValidation = useCallback(
    (validation?: { errors?: any[]; warnings?: any[] }) => {
      if (!validation) return;
      const errors = validation.errors || [];
      const warnings = validation.warnings || [];
      if (errors.length === 0 && warnings.length === 0) return;

      console.warn("[Flow] Saved with problems:", { errors, warnings });

      const describe = (item: any) =>
        item.node_name ? `${item.node_name}: ${item.message}` : item.message;

      errors.slice(0, 3).forEach((item) => toast.error(describe(item)));
      if (errors.length > 3) {
        toast.error(`…and ${errors.length - 3} more problem(s) that stop this flow working.`);
      }

      if (errors.length === 0) {
        warnings.slice(0, 3).forEach((item) => toast.warning(describe(item)));
        if (warnings.length > 3) {
          toast.warning(`…and ${warnings.length - 3} more thing(s) worth checking.`);
        }
      }
    },
    [],
  );

  const handleSave = async (isActive: boolean = true) => {
    try {
      if (!flowName.trim()) {
        toast.error("Please enter a flow name");
        return;
      }

      // Only publishing needs a complete flow. A draft exists precisely to hold
      // half-finished work, and blocking it here is what made an interrupted
      // session unrecoverable.
      setForceValidation(isActive);

      const invalidNodes = isActive ? getInvalidNodes() : [];
      if (invalidNodes.length > 0) {
        const shown = invalidNodes.slice(0, 3).map((n) => n.label).join(", ");
        const rest =
          invalidNodes.length > 3 ? ` and ${invalidNodes.length - 3} more` : "";
        toast.error(
          `Incomplete: ${shown}${rest}. Required fields are now marked in red.`,
        );

        // Several nodes can share a label, so jump to the first offender as well.
        const target = nodes.find((n) => n.id === invalidNodes[0].id);
        if (target) {
          setCenter(target.position.x + 150, target.position.y + 150, {
            zoom: 1,
            duration: 600,
          });
        }
        return;
      }

      const unsavedFlow = getUnsavedFlowPayload();

      const triggerNodes = nodes.filter((n) => n.data.nodeType === "trigger");

      const body = {
        name: flowName,
        description:
          triggerNodes.length > 0
            ? `Handles ${Array.isArray(triggerNodes[0].data.keywords) && triggerNodes[0].data.keywords.length > 0 ? triggerNodes[0].data.keywords.join(", ") : triggerNodes[0].data.triggerType} and related interactive menus`
            : `Custom flow: ${flowName}`,
        is_active: isActive,
        triggers: unsavedFlow.triggers,
        nodes: unsavedFlow.nodes,
        connections: unsavedFlow.connections,
        platform: selectedPlatform || "all",
        workspace_id: selectedWorkspace?._id || undefined,
      };

      const saved = flowId
        ? await updateFlow({ flowId, ...body }).unwrap()
        : await createFlow(body).unwrap();

      toast.success(
        isActive ? "Flow published successfully!" : "Flow saved in draft!",
      );

      /*
       * What the server can already tell will not work.
       *
       * A button wired to nothing, an operator no node implements, a node whose
       * text sits under a field name the engine does not read — all visible in
       * the saved JSON, and all of them used to be found by sending a real
       * WhatsApp message and reading the execution log afterwards. Reported, not
       * enforced: the flow is saved either way.
       */
      reportValidation(saved?.validation);

      // The flow itself now holds this state, so both draft copies are stale.
      setSavedStateKey(currentStateKey);
      skipDraftFlushRef.current = true;
      dropAllDrafts();

      router.push(ROUTES.BotFlow);
    } catch (error: any) {
      // Three different shapes reach here and all of them used to collapse into
      // one uninformative string: the backend's { message }, the Next proxy's
      // { error }, and a plain exception thrown by the code above.
      const reason =
        error?.data?.message ||
        error?.data?.error ||
        (typeof error?.message === "string" ? error.message : "") ||
        "";
      toast.error(reason ? `Could not save: ${reason}` : "Failed to save flow");
      console.error("Save failed:", error);
    }
  };

  // The back arrow sits a few pixels from the flow name, so a mis-click used to
  // cost the whole canvas. It now asks, and offers the draft as the way out.
  const handleBackRequest = useCallback(() => {
    if (isDirty) {
      setIsExitModalOpen(true);
      return;
    }
    router.push(ROUTES.BotFlow);
  }, [isDirty, router]);

  const handleDiscardAndLeave = useCallback(() => {
    skipDraftFlushRef.current = true;
    dropAllDrafts();
    setIsExitModalOpen(false);
    router.push(ROUTES.BotFlow);
  }, [dropAllDrafts, router]);

  const requestSaveDraft = useCallback(() => {
    // Draft means not live, so taking a published flow back to draft has to be
    // a decision the user makes on purpose.
    if (flowData?.data?.is_active) {
      setIsUnpublishConfirmOpen(true);
      return;
    }
    handleSave(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flowData?.data?.is_active, nodes, edges, flowName, selectedPlatform]);

  const addNodeToCanvas = useCallback(
    (template: (typeof NODETEMPLATES)[0]) => {
      const position = screenToFlowPosition({
        x: window.innerWidth / 2 - 100,
        y: window.innerHeight / 2 - 50,
      });

      const newNode: Node = {
        id: `${template.id}-${Date.now()}`,
        type: "custom",
        data: {
          nodeType: template.id,
          label: template.label,
          description: template.description,
          // icon: template.icon, // Exclude React element from serializable data
          color: template.color,
          messageType: "Simple text",
          message: "",
          forceValidation: false,
          platform: selectedPlatform || "all",
          ...(template.id === "trigger"
            ? {
              contactType: "Contact",
              triggerType: "contains keyword",
              keywords: [],
            }
            : {}),
        },
        position,
      };

      setNodes((nds) => [...nds, newNode]);
    },
    [screenToFlowPosition, setNodes, selectedPlatform],
  );

  const isBaileys = selectedWorkspace?.waba_type === "baileys";

  const categories = [
    "All",
    ...Array.from(new Set(NODETEMPLATES.map((t) => t.category))),
  ];
  const filteredTemplates = NODETEMPLATES.filter((t: any) => {
    if (
      isBaileys &&
      (t.id === "button_message" ||
        t.id === "list_message" ||
        t.id === "call_to_action" ||
        t.id === "form_flow" ||
        t.id === "send_sequence" ||
        t.id === "appointment_flow" ||
        t.id === "send_catalog" ||
        t.id === "send_shopify")
    ) {
      return false;
    }

    if (t.featureKey && !isFeatureEnabled(t.featureKey)) {
      return false;
    }

    // Filter templates based on selected channel/platform
    if (selectedPlatform === "all") {
      // If 'all' is selected: Hide Form Flow, Send Template, and Send Sequence nodes
      if (t.id === "form_flow" || t.id === "send_template" || t.id === "appointment_flow" || t.id === "send_sequence") {
        return false;
      }
    } else if (selectedPlatform !== "whatsapp") {
      // If telegram, facebook, or instagram is selected: Hide Form Flow node
      if (t.id === "form_flow" || t.id === "appointment_flow") {
        return false;
      }
    }

    // send_catalog is EXCLUSIVE to whatsapp platform
    if (t.id === "send_catalog" && selectedPlatform !== "whatsapp") {
      return false;
    }

    if (selectedCategory !== "All" && t.category !== selectedCategory) {
      return false;
    }
    if (
      searchQuery &&
      !t.label.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !t.description.toLowerCase().includes(searchQuery.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  if (isLoadingFlow)
    return (
      <div className="flex h-screen items-center justify-center">
        Loading flow...
      </div>
    );

  return (
    <div className="flex relative h-full w-full overflow-hidden flex-row-reverse">
      <ChannelSelectModal
        isOpen={isPlatformModalOpen}
        onSelect={(platform) => {
          setSelectedPlatform(platform);
          setIsPlatformModalOpen(false);
        }}
        onBack={() => router.push(ROUTES.BotFlow)}
      />
      <RunHistoryModal
        isOpen={isRunHistoryOpen}
        onClose={() => setIsRunHistoryOpen(false)}
        flowId={flowId}
        flowName={flowName}
      />
      <TestFlowModal
        isOpen={isTestModalOpen}
        onClose={() => setIsTestModalOpen(false)}
        flowId={flowId}
        flowName={flowName}
        platform={selectedPlatform || "whatsapp"}
        getUnsavedFlowPayload={getUnsavedFlowPayload}
      />
      <AIAutomationFlowModal
        isOpen={isAIModalOpen}
        onClose={() => setIsAIModalOpen(false)}
        platform={selectedPlatform || "all"}
        onApplyAI={(flow: any) => restoreFlowFromData(flow, { autoLayout: true })}
      />
      <AiAgentPanel
        isOpen={isAgentOpen}
        onClose={() => setIsAgentOpen(false)}
        flowId={flowId}
        flowName={flowName}
      />
      {aiConsent.modal}
      {/* Side Drawer (Now on the Right) */}
      <div
        className="flex flex-col overflow-hidden border-l border-gray-200 dark:border-(--card-border-color)  transition-all duration-300 z-999 relative top-0 right-0 md:h-auto"
        style={{ width: isDrawerCollapsed ? "72px" : "320px" }}
      >
        <div
          className={`flex items-center gap-3 border-b bg-white border-gray-200 p-4 dark:border-(--card-border-color) dark:bg-(--card-color) ${isDrawerCollapsed ? "flex-col px-2" : "justify-between"}`}
        >
          <div
            className={`flex items-center gap-2.5 ${isDrawerCollapsed ? "hidden" : ""}`}
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white shadow-md shadow-primary/15 dark:shadow-none">
              <LayoutGrid size={18} />
            </div>
            <div>
              <h2 className="text-sm font-bold text-gray-900 dark:text-gray-100 leading-tight">
                Flow Toolkit
              </h2>
              <p className="text-[10px] text-gray-400 font-medium uppercase tracking-tight">
                Components
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsDrawerCollapsed(!isDrawerCollapsed)}
            className="h-8 w-8 hover:bg-white hover:shadow-sm dark:hover:bg-(--table-hover) transition-all"
          >
            {isDrawerCollapsed ? (
              <ChevronLeft size={18} className="text-gray-400" />
            ) : (
              <ChevronRight size={18} className="text-gray-400" />
            )}
          </Button>
        </div>

        {!isDrawerCollapsed && (
          <>
            <div className="p-2 md:p-3 bg-white dark:bg-(--card-color)">
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  type="text"
                  placeholder="Search components..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-9 px-10 text-sm focus-visible:ring-primary border-gray-100 dark:border-(--card-border-color) bg-white dark:bg-(--page-body-bg)"
                />
                {searchQuery && (
                  <Button
                    onClick={() => setSearchQuery("")}
                    className="absolute! right-2.5! top-1/2! -translate-y-1/2! text-gray-400! hover:text-gray-600! bg-[unset]!"
                  >
                    <X size={14} />
                  </Button>
                )}
              </div>
            </div>
          </>
        )}

        {/* Node List */}
        <div className="flex-1 overflow-y-auto bg-white dark:bg-(--card-color) px-2 md:px-3 py-3 md:py-4 custom-scrollbar">
          {categories
            .filter((cat) => cat !== "All")
            .map((category) => {
              const categoryTemplates = filteredTemplates.filter(
                (t) => t.category === category,
              );
              if (categoryTemplates.length === 0) return null;

              return (
                <div key={category} className="mb-4 md:mb-6">
                  {!isDrawerCollapsed && (
                    <h3 className="mb-3 px-1 text-[12px] font-medium text-gray-400">
                      {category}
                    </h3>
                  )}
                  <div className={`grid ${isDrawerCollapsed ? "grid-cols-1" : "grid-cols-2"} gap-2`}>
                    {categoryTemplates.map((template, index) => {
                      const isLastAndOdd = !isDrawerCollapsed && index === categoryTemplates.length - 1 && categoryTemplates.length % 2 !== 0;
                      return (
                        <div
                          key={template.id}
                          draggable
                          onDragStart={(event) => {
                            const { ...serializableTemplate } = template;
                            event.dataTransfer.setData(
                              "application/reactflow",
                              JSON.stringify(serializableTemplate),
                            );
                            event.dataTransfer.effectAllowed = "move";
                          }}
                          onClick={() => addNodeToCanvas(template)}
                          className={`flex-1 cursor-pointer rounded-lg border border-gray-200 dark:border-(--card-border-color)! dark:bg-(--page-body-bg)! dark:border-none dark:hover:bg-(--table-hover) bg-white transition-all hover:shadow-lg group active:scale-95 ${isDrawerCollapsed ? "p-1 dark:border-none dark:bg-transparent! flex justify-center" : "p-2.5"} ${isLastAndOdd ? "col-span-2" : ""}`}
                          style={{
                            borderColor:
                              selectedCategory === template.category
                                ? template.color
                                : undefined,
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.borderColor = template.color;
                            e.currentTarget.style.backgroundColor = `${template.color}08`;
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.borderColor = "var(--gray-200)";
                            e.currentTarget.style.backgroundColor = "transparent";
                          }}
                        >
                          <div
                            className={`flex flex-col items-center gap-2 ${isDrawerCollapsed ? "" : "text-center"}`}
                          >
                            <div
                              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-lg transition-all duration-300 group-hover:scale-110 shadow-sm`}
                              style={{
                                background: template.color,
                                color: "white",
                              }}
                            >
                              {template.icon}
                            </div>
                            {!isDrawerCollapsed && (
                              <div className="w-full">
                                <div
                                  className={`text-[11px] font-bold text-gray-800 dark:text-gray-200 transition-colors group-hover:text-[${template.color}]! dark:group-hover:text-indigo-400 truncate`}
                                >
                                  {template.label}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
        </div>
      </div>

      {/* Flow Canvas */}
      <div
        className="relative flex-1"
        onDragOver={(event) => {
          event.preventDefault();
          event.dataTransfer.dropEffect = "move";
        }}
        onDrop={(event) => {
          event.preventDefault();

          const data = event.dataTransfer.getData("application/reactflow");
          if (!data) return;

          const template = JSON.parse(data);
          const position = screenToFlowPosition({
            x: event.clientX,
            y: event.clientY,
          });

          const newNode: Node = {
            id: `${template.id}-${Date.now()}`,
            type: "custom",
            data: {
              nodeType: template.id,
              label: template.label,
              description: template.description,
              color: template.color,
              messageType: "Simple text",
              message: "",
              forceValidation: false,
              platform: selectedPlatform || "all",
              ...(template.id === "trigger"
                ? {
                  contactType: "Contact",
                  triggerType: "contains keyword",
                  keywords: [],
                }
                : {}),
              ...(template.id === "call_to_action"
                ? {
                  buttonText: "Visit our site",
                  valueText: "",
                  buttonLink: "https://",
                  header: "",
                }
                : {}),
            },
            position,
          };

          setNodes((nds) => [...nds, newNode]);
        }}
      >
        <div className="absolute left-1/2 top-3 z-30 flex flex-nowrap w-[calc(100%-1.5rem)] -translate-x-1/2 items-center justify-between gap-2 rounded-xl p-1.5 shadow-2xl border border-white/20 dark:border-white/10 bg-white/80 backdrop-blur-md dark:bg-(--card-color) md:top-4 md:w-auto md:min-w-100 md:gap-4 md:p-2">
          <div className="flex items-center gap-1.5 pr-2 border-r border-gray-100 dark:border-white/5 md:gap-3 md:pr-4 min-w-0">
            <Button
              variant="ghost"
              size="icon"
              onClick={handleBackRequest}
              className="h-8 w-8 rounded-lg hover:bg-gray-100 dark:hover:bg-(--table-hover) transition-all md:h-9 md:w-9 shrink-0"
              title="Back to list"
            >
              <ChevronLeft size={18} className="text-gray-500" />
            </Button>
            <div className="hidden sm:flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white shadow-lg md:h-9 md:w-9 shrink-0">
              <Workflow size={16} />
            </div>
            <div className="flex flex-col min-w-0">
              <Input
                value={flowName}
                onChange={(e) => setFlowName(e.target.value)}
                className="h-5 w-24 border-none bg-transparent shadow-none text-[12px] font-bold text-gray-900 dark:text-gray-100 focus-visible:ring-0 placeholder:text-gray-400 md:h-6 md:w-40 md:text-sm truncate p-0"
                placeholder="Untitled Flow"
              />
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] text-gray-400 font-bold tracking-tight md:text-[9px] truncate">
                  Editing Flow
                </span>
                <div className="flex sm:hidden items-center gap-1 truncate">
                  <span className="h-1 w-1 rounded-full bg-primary animate-pulse shrink-0" />
                  <span className="text-[8px] font-bold text-gray-400 truncate">
                    {nodes.length}n
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="hidden sm:flex flex-1 px-1 md:px-2 min-w-0">
            <div className="flex items-center gap-1.5 truncate bg-light-primary dark:bg-primary/10 px-2 py-0.5 rounded-full">
              <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse shrink-0" />
              <span className="text-[9px] font-bold text-primary dark:text-primary truncate md:text-[10px]">
                {nodes.length} Nodes
              </span>
            </div>
            {isDirty && (
              <div className="flex items-center gap-1.5 ml-2 truncate bg-amber-50 dark:bg-amber-500/10 px-2 py-0.5 rounded-full">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-500 shrink-0" />
                <span className="text-[9px] font-bold text-amber-600 dark:text-amber-400 truncate md:text-[10px]">
                  Unsaved
                </span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            {/* Hidden on phones: the toolbar is already flex-nowrap and full width there. */}
            <div className="hidden sm:flex items-center gap-1 pr-2 border-r border-gray-100 dark:border-white/5">
              <Button
                onClick={undo}
                disabled={!canUndo}
                variant="ghost"
                size="icon"
                title="Undo (Ctrl+Z)"
                className="h-8.5 w-8.5 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-(--table-hover) disabled:opacity-35 disabled:cursor-not-allowed md:h-10 md:w-10"
              >
                <Undo2 size={16} />
              </Button>
              <Button
                onClick={redo}
                disabled={!canRedo}
                variant="ghost"
                size="icon"
                title="Redo (Ctrl+Shift+Z)"
                className="h-8.5 w-8.5 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-(--table-hover) disabled:opacity-35 disabled:cursor-not-allowed md:h-10 md:w-10"
              >
                <Redo2 size={16} />
              </Button>
            </div>
            <Button
              onClick={() => aiConsent.requireAcknowledgement(() => setIsAIModalOpen(true), "bot_flow:build_with_ai")}
              variant="outline"
              className="gap-1.5 shadow-sm transition-all font-bold px-3 h-8.5 rounded-lg active:scale-95 md:gap-2 md:px-4 md:h-10 shrink-0 border border-[var(--primary-opacity-30)] dark:border-primary/20 hover:bg-light-primary dark:hover:bg-primary-darker/20 text-primary dark:text-primary"
            >
              <Sparkles size={14} className="md:size-4" />
              <span className="text-[10px] md:text-xs">Build with AI</span>
            </Button>
            <Button
              onClick={() => aiConsent.requireAcknowledgement(() => setIsAgentOpen(true), "bot_flow:ai_agent")}
              variant="outline"
              title="Describe what you want and it builds a draft, asking first"
              className="gap-1.5 shadow-sm transition-all font-bold px-3 h-8.5 rounded-lg active:scale-95 md:gap-2 md:px-4 md:h-10 shrink-0 border border-[var(--primary-opacity-30)] dark:border-primary/20 hover:bg-light-primary dark:hover:bg-primary-darker/20 text-primary dark:text-primary"
            >
              <BotMessageSquare size={14} className="md:size-4" />
              <span className="text-[10px] md:text-xs">Ask the builder</span>
            </Button>
            <Button
              onClick={() => setIsTestModalOpen(true)}
              variant="outline"
              className="gap-1.5 shadow-sm transition-all font-bold px-3 h-8.5 rounded-lg active:scale-95 md:gap-2 md:px-5 md:h-10 shrink-0 border border-indigo-200 dark:border-indigo-500/20 hover:bg-indigo-50 dark:hover:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400"
            >
              <Play size={14} className="md:size-4 fill-indigo-600 dark:fill-indigo-400" />
              <span className="text-[10px] md:text-xs">Test Flow</span>
            </Button>
            {/* A flow that has never been saved has no runs to show yet. */}
            {flowId && (
              <Button
                onClick={() => setIsRunHistoryOpen(true)}
                variant="outline"
                title="See what each real run did, including every API request and response"
                className="gap-1.5 shadow-sm transition-all font-bold px-3 h-8.5 rounded-lg active:scale-95 md:gap-2 md:px-5 md:h-10 shrink-0 border border-gray-200 dark:border-white/10 hover:bg-gray-50 dark:hover:bg-white/5 text-gray-700 dark:text-gray-200"
              >
                <History size={14} className="md:size-4" />
                <span className="text-[10px] md:text-xs">Run History</span>
              </Button>
            )}
            <Button
              onClick={requestSaveDraft}
              disabled={isSaveDisabled}
              variant="outline"
              title={flowData?.data?.is_active ? "Saving as draft takes this flow off air" : "Save without publishing"}
              className="gap-1.5 shadow-sm transition-all font-bold px-3 h-8.5 rounded-lg active:scale-95 md:gap-2 md:px-5 md:h-10 shrink-0 border border-gray-200 dark:border-white/10 hover:bg-gray-50 dark:hover:bg-white/5 text-gray-700 dark:text-gray-200"
            >
              <Save size={14} className="md:size-4" />
              <span className="text-[10px] md:text-xs">
                {isCreating || isUpdating
                  ? "Wait..."
                  : isSaveDisabled
                    ? "Loading..."
                    : "Save Draft"}
              </span>
            </Button>
            <Button
              onClick={() => handleSave(true)}
              disabled={isSaveDisabled}
              className={cn(
                "gap-1.5 shadow-lg transition-all font-bold px-3 h-8.5 rounded-lg active:scale-95 border-none md:gap-2 md:px-5 md:h-10 shrink-0",
                isSaveDisabled
                  ? "bg-primary text-white cursor-not-allowed"
                  : "bg-primary hover:bg-primary/90 text-white",
              )}
            >
              <Send size={14} className="md:size-4" />
              <span className="text-[10px] md:text-xs">
                {isCreating || isUpdating
                  ? "Wait..."
                  : isSaveDisabled
                    ? "Loading..."
                    : "Publish"}
              </span>
            </Button>
          </div>
        </div>

        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          onNodeContextMenu={onNodeContextMenu}
          onPaneClick={onPaneClick}
          fitView
          proOptions={{ hideAttribution: true }}
        >
          {/*
            A Panel rather than an absolutely positioned div: it is laid out by
            the canvas itself, so it cannot drift over the controls as the header
            grows at different breakpoints.

            The top margin clears the floating toolbar, which is absolutely
            positioned at top-3/md:top-4 with z-30 and goes full width below the
            md breakpoint. Without it the bar renders underneath the toolbar —
            canvas panels sit at z-5 — and everything from the second language
            tab rightwards becomes unclickable.

            Renders nothing at all for a single-language account.
          */}
          <Panel position="top-left" className="mt-20! ml-3!">
            <FlowLanguageBar
              nodes={nodes}
              onApplyTranslations={(updates) =>
                setNodes((nds) =>
                  nds.map((node) =>
                    updates[node.id] ? { ...node, data: updates[node.id] } : node,
                  ),
                )
              }
            />
          </Panel>

          <Controls className="bg-white border-gray-100 shadow-xl dark:bg-dark-gray dark:border-(--card-border-color)" />
          <MiniMap
            pannable
            zoomable
            className="hidden md:block rounded-lg border-gray-100 shadow-xl dark:bg-dark-gray dark:border-(--card-border-color)"
          />
          <Background
            variant={BackgroundVariant.Dots}
            gap={20}
            size={1}
            color="var(--slate-200)"
            className="bg-(--input-color) dark:bg-slate-900"
          />
        </ReactFlow>

        <ExitFlowModal
          isOpen={isExitModalOpen}
          isSaving={isCreating || isUpdating}
          onCancel={() => setIsExitModalOpen(false)}
          onDiscard={handleDiscardAndLeave}
          onSaveDraft={() => {
            setIsExitModalOpen(false);
            requestSaveDraft();
          }}
        />

        <ConfirmModal
          isOpen={isUnpublishConfirmOpen}
          onClose={() => setIsUnpublishConfirmOpen(false)}
          onConfirm={() => {
            setIsUnpublishConfirmOpen(false);
            handleSave(false);
          }}
          isLoading={isCreating || isUpdating}
          title="Take this flow off air?"
          subtitle="This flow is live right now. Saving it as a draft stops it from replying until you publish it again."
          confirmText="Save as draft"
          cancelText="Keep it live"
          variant="warning"
        />

        <ConfirmModal
          isOpen={!!pendingDraft}
          onClose={handleDiscardDraft}
          onConfirm={handleRestoreDraft}
          title="Restore your unsaved work?"
          subtitle={
            pendingDraft
              ? `${pendingDraft.source === "account" ? "Recovered from your account" : "Recovered from this browser"}: unsaved changes left ${describeDraftAge(pendingDraft.savedAt)} with ${pendingDraft.nodes.length} node${pendingDraft.nodes.length === 1 ? "" : "s"}. Restore them, or discard and keep the saved version.`
              : ""
          }
          confirmText="Restore"
          cancelText="Discard"
          variant="primary"
        />

        {contextMenu && (
          <div
            style={{ top: contextMenu.y, left: contextMenu.x }}
            className="fixed z-[9999] min-w-[150px] rounded-xl border border-gray-200 bg-white p-1.5 shadow-2xl dark:border-slate-800 dark:bg-slate-900 animate-in fade-in zoom-in-95 duration-100"
          >
            <button
              onClick={handleDuplicateNode}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-blue-50 hover:text-blue-600 dark:text-gray-200 dark:hover:bg-slate-800 dark:hover:text-blue-400 transition-colors"
            >
              <Copy size={14} className="text-blue-500" />
              Duplicate Node
            </button>
            <button
              onClick={handleDeleteNode}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40 transition-colors"
            >
              <Trash2 size={14} className="text-red-500" />
              Delete Node
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

/**
 * The canvas, with the tenant's content languages in scope.
 *
 * Wrapped here rather than in the page so every entry point into the builder —
 * new flow, edit flow, import — gets it without each one remembering to.
 */
const FlowCanvasWithLanguages = () => (
  <FlowLanguageProvider>
    <FlowCanvas />
  </FlowLanguageProvider>
);

export default FlowCanvasWithLanguages;
