/* eslint-disable @typescript-eslint/no-explicit-any */
import { useCallback, useState, useEffect } from "react";
import { toast } from "sonner";
import { useConnectChannelMutation } from "@/src/redux/api/channelsApi";
import { useAppSelector } from "@/src/redux/hooks";

// Meta must see the exact same redirect_uri on /authorize and on the token
// exchange, so both reads come from here rather than being retyped.
const instagramRedirectUri = () =>
  window.location.hostname === "localhost"
    ? `https://viewless-trang-snodly.ngrok-free.dev/instagram-callback`
    : `${process.env.NEXT_PUBLIC_STORAGE_URL}instagram-callback`;

// An authorization code is single-use. Two components mount this hook, and both
// would otherwise race to spend the same code off the URL.
let redirectResultConsumed = false;

// How the callback popup reaches this tab once Meta's COOP header has severed
// window.opener and postMessage is no longer an option.
export const INSTAGRAM_AUTH_RESULT_KEY = "wapzio_instagram_auth_result";

// Every tab on this origin gets the same storage event, and both components
// mounting this hook get it too. Keyed on the code so a later attempt still runs.
let lastHandledAuthCode: string | null = null;

export const useInstagramLogin = (onFinish?: (data: any) => void) => {
  const [isConnecting, setIsConnecting] = useState(false);
  const [connectChannel] = useConnectChannelMutation();
  const { selectedWorkspace } = useAppSelector((state: any) => state.workspace);
  const { setting } = useAppSelector((state: any) => state.setting);
  const workspaceId = selectedWorkspace?._id;

  const exchangeCode = useCallback(
    async (code: string, state: string | null) => {
      // Owned here rather than by each caller: the redirect path has no earlier
      // point at which the button was put into its loading state.
      setIsConnecting(true);

      if (state !== workspaceId) {
        toast.error("Invalid state parameter during authentication.");
        setIsConnecting(false);
        return;
      }

      try {
        const response = await connectChannel({
          platform: "instagram",
          workspace_id: workspaceId,
          code,
          redirect_uri: instagramRedirectUri(),
        }).unwrap();

        toast.success(response.message || "Instagram connected successfully!");
        if (onFinish) {
          onFinish(response);
        }
      } catch (error: any) {
        console.error(error);
        toast.error(error?.data?.error || "Failed to connect Instagram account.");
      } finally {
        setIsConnecting(false);
      }
    },
    [connectChannel, onFinish, workspaceId],
  );

  // Path 1 — the popup survived and can talk to us.
  useEffect(() => {
    const handleMessage = async (event: MessageEvent) => {
      // The callback page is served from FRONTEND_URL, so a message from any
      // other origin is someone else trying to bind their Instagram account to
      // this workspace.
      if (event.origin !== window.location.origin) return;

      const { type, payload } = event.data || {};

      if (type === "INSTAGRAM_AUTH_SUCCESS") {
        await exchangeCode(payload?.code, payload?.state);
      } else if (type === "INSTAGRAM_AUTH_ERROR") {
        setIsConnecting(false);
        toast.error(`Instagram login failed: ${payload?.error_reason || payload?.error}`);
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [exchangeCode]);

  // Path 1b — the popup survived but Meta's COOP header severed window.opener,
  // so it could not postMessage and instead left the result in localStorage
  // before closing itself. This is the normal desktop outcome, not an edge case.
  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key !== INSTAGRAM_AUTH_RESULT_KEY || !event.newValue) return;

      let result: { code?: string; state?: string; error?: string; error_reason?: string; ts?: number };
      try {
        result = JSON.parse(event.newValue);
      } catch {
        return;
      }

      try {
        localStorage.removeItem(INSTAGRAM_AUTH_RESULT_KEY);
      } catch {
        // Best effort — the freshness check below is what actually guards replay.
      }

      // A leftover entry from an abandoned attempt must not spend a stale code.
      if (!result?.ts || Date.now() - result.ts > 2 * 60 * 1000) return;

      if (result.code) {
        if (result.code === lastHandledAuthCode) return;
        lastHandledAuthCode = result.code;
        exchangeCode(result.code, result.state ?? null);
      } else if (result.error) {
        setIsConnecting(false);
        toast.error(`Instagram login failed: ${result.error_reason || result.error}`);
      }
    };

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [exchangeCode]);

  // Path 2 — window.opener came back null, so the callback page redirected the
  // whole tab here with the result on the URL. Meta's COOP header severs the
  // opener on its own, and mobile/in-app browsers often ignore the popup
  // entirely, so this is a normal outcome rather than an edge case. Without
  // this the user just lands on a page that ignores the code.
  useEffect(() => {
    if (redirectResultConsumed) return;

    const params = new URLSearchParams(window.location.search);
    const code = params.get("ig_code");
    const igError = params.get("ig_error");
    if (!code && !igError) return;

    // The workspace arrives from a later render; without it the state check
    // below would reject a perfectly good code.
    if (!workspaceId) return;

    redirectResultConsumed = true;
    const state = params.get("state");

    // Strip before awaiting: leaving a spent code in the address bar means a
    // refresh retries it and shows a failure the user cannot act on.
    params.delete("ig_code");
    params.delete("ig_error");
    params.delete("state");
    const rest = params.toString();
    window.history.replaceState({}, "", `${window.location.pathname}${rest ? `?${rest}` : ""}`);

    if (igError) {
      toast.error("Instagram login failed. Please try connecting again.");
      return;
    }

    // Resuming an interrupted OAuth flow is exactly "an external system handed
    // us a result on page load" — there is no event to hang it off. It runs
    // once per load, so the extra render the rule guards against is irrelevant.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    exchangeCode(code as string, state);
  }, [workspaceId, exchangeCode]);

  const startLogin = useCallback(() => {
    if (!workspaceId) {
      toast.error("No active workspace selected.");
      return;
    }

    if (!setting?.ig_app_id) {
      toast.error("Instagram App ID is missing in settings. Please configure it in the Admin Panel.");
      return;
    }

    setIsConnecting(true);

    const redirectUri = instagramRedirectUri();
    const scopes = [
      "instagram_business_basic",
      "instagram_business_manage_messages",
      "instagram_business_manage_comments",
      "instagram_business_content_publish"
    ].join(",");

    const authUrl = `https://www.instagram.com/oauth/authorize?enable_fb_login=0&force_authentication=1&client_id=${setting.ig_app_id}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=${scopes}&state=${workspaceId}`;

    const width = 600;
    const height = 700;
    const left = window.screenX + (window.outerWidth - width) / 2;
    const top = window.screenY + (window.outerHeight - height) / 2;

    const popup = window.open(authUrl, "InstagramLogin", `width=${width},height=${height},left=${left},top=${top}`);

    if (!popup || popup.closed || typeof popup.closed === 'undefined') {
      setIsConnecting(false);
      toast.error("Popup was blocked by the browser. Please allow popups for this site.");
    }
  }, [workspaceId, setting]);

  return { startLogin, isConnecting };
};
