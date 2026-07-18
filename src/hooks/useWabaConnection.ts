/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useGetTokenHealthQuery } from "@/src/redux/api/whatsappApi";
import { useGetWorkspacesQuery } from "@/src/redux/api/workspaceApi";
import { useAppSelector } from "@/src/redux/hooks";

export type WabaApiStatus = "pending" | "live" | "expired";

/**
 * Single source of truth for "is this workspace's WhatsApp connected, and how".
 *
 * The dashboard flips between the onboarding view and the full analytics view
 * based on `isEmbeddedConnected` — only a Meta Embedded Signup connection counts
 * as fully onboarded. QR / manual connections stay on the onboarding view.
 * Relax the dashboard gate by switching it to `isConnected` if that changes.
 */
export const useWabaConnection = () => {
  const { selectedWorkspace } = useAppSelector((state: any) => state.workspace);
  const { data: workspacesData } = useGetWorkspacesQuery();
  const { data: tokenHealthData } = useGetTokenHealthQuery();

  const latestWorkspace = workspacesData?.data?.find((ws: any) => ws._id === selectedWorkspace?._id);

  const wabaId = latestWorkspace?.waba_id || selectedWorkspace?.waba_id;
  const wabaType = latestWorkspace?.waba_type || selectedWorkspace?.waba_type;
  const wabaSource = latestWorkspace?.waba_source || selectedWorkspace?.waba_source;
  const connectionStatus = latestWorkspace?.connection_status || selectedWorkspace?.connection_status;

  const isBaileys = wabaType === "baileys";

  // Any working connection (QR requires a live socket; cloud API just needs an id).
  const isConnected = isBaileys ? !!wabaId && connectionStatus === "connected" : !!wabaId;

  // Only Meta Embedded Signup counts as fully onboarded for the dashboard gate.
  const isEmbeddedConnected = isConnected && wabaSource === "embedded_signup";

  const invalidWaba = tokenHealthData?.data?.find(
    (w) => w.token_status === "invalid" && (!w.workspace_id || w.workspace_id === selectedWorkspace?._id)
  );

  const status: WabaApiStatus = !wabaId ? "pending" : invalidWaba ? "expired" : "live";

  return { isConnected, isEmbeddedConnected, wabaId, wabaType, wabaSource, status };
};
