/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useGetTokenHealthQuery } from "@/src/redux/api/whatsappApi";
import { useGetWorkspacesQuery } from "@/src/redux/api/workspaceApi";
import { useAppSelector } from "@/src/redux/hooks";
import type { PhoneNumberHealth } from "@/src/types/whatsapp";

/**
 * pending  — no WhatsApp connected yet
 * live     — connected and able to send
 * expired  — connected but the Meta access token is dead
 * blocked  — connected, token fine, but Meta refuses to send from the number
 *            (display name not approved, error 131037)
 */
export type WabaApiStatus = "pending" | "live" | "expired" | "blocked";

/**
 * Single source of truth for "is this workspace's WhatsApp connected, and how".
 *
 * The dashboard flips between the onboarding view and the full analytics view
 * based on `isConnected` — any working connection (Embedded Signup, manual
 * Cloud API, live QR session) counts, since owners of purchased numbers
 * connect manually. `isEmbeddedConnected` remains for callers that need to
 * know the connection came through Meta Embedded Signup specifically.
 */
export const useWabaConnection = () => {
  const { selectedWorkspace } = useAppSelector((state: any) => state.workspace);
  const { data: workspacesData } = useGetWorkspacesQuery();
  const { data: tokenHealthData } = useGetTokenHealthQuery();

  const latestWorkspace = workspacesData?.data?.find((ws: any) => ws._id === selectedWorkspace?._id);

  const wabaId = latestWorkspace?.waba_id || selectedWorkspace?.waba_id;
  const wabaType = latestWorkspace?.waba_type || selectedWorkspace?.waba_type;
  // waba_source semantics: undefined = backend predates the field (can't classify),
  // null = backend classified it as a legacy/unknown connection. Don't || them together.
  const wabaSource = latestWorkspace ? latestWorkspace.waba_source : selectedWorkspace?.waba_source;
  const connectionStatus = latestWorkspace?.connection_status || selectedWorkspace?.connection_status;

  const isBaileys = wabaType === "baileys";

  // Any working connection (QR requires a live socket; cloud API just needs an id).
  const isConnected = isBaileys ? !!wabaId && connectionStatus === "connected" : !!wabaId;

  // Only Meta Embedded Signup counts as fully onboarded for the dashboard gate.
  // When the backend doesn't send waba_source at all (old API version), degrade to
  // the pre-gate behavior — any cloud-API connection passes — so a frontend-only
  // deploy never locks connected users out of their analytics dashboard.
  const isEmbeddedConnected =
    isConnected && (wabaSource === "embedded_signup" || (wabaSource === undefined && !isBaileys));

  const workspaceWabas = (tokenHealthData?.data || []).filter(
    (w) => !w.workspace_id || w.workspace_id === selectedWorkspace?._id
  );

  const invalidWaba = workspaceWabas.find((w) => w.token_status === "invalid");

  // Per-number verdicts from Meta's display-name status. A WABA id and a valid
  // token used to be the whole story, and the badge said LIVE while Meta refused
  // every message from the number with 131037.
  const phoneHealth: PhoneNumberHealth[] = workspaceWabas.flatMap((w) => w.phone_numbers || []);
  const blockedNumbers = phoneHealth.filter((p) => p.sending === "blocked");
  const warningNumbers = phoneHealth.filter((p) => p.sending === "warning");

  const status: WabaApiStatus = !wabaId
    ? "pending"
    : invalidWaba
      ? "expired"
      : blockedNumbers.length > 0
        ? "blocked"
        : "live";

  return {
    isConnected,
    isEmbeddedConnected,
    wabaId,
    wabaType,
    wabaSource,
    status,
    phoneHealth,
    blockedNumbers,
    warningNumbers,
    sendingBlocked: blockedNumbers.length > 0,
  };
};
