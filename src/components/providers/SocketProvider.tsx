"use client";
import { ROUTES } from "@/src/constants";
import { SOCKET } from "@/src/constants/socket";
import { useAppDispatch } from "@/src/redux/hooks";
import { setLogout } from "@/src/redux/reducers/authSlice";
import { setRTL } from "@/src/redux/reducers/layoutSlice";
import { resetChatState } from "@/src/redux/reducers/messenger/chatSlice";
import { clearWorkspace } from "@/src/redux/reducers/workspaceSlice";
import { socket } from "@/src/services/socket-setup";
import { SocketProviderProps } from "@/src/types/components";
import { useSocketHandler } from "@/src/utils/hooks/useSocketHandler";
import { signOut, useSession } from "next-auth/react";
import { useEffect, useRef } from "react";
import { toast } from "sonner";

type SessionRevokedPayload = {
  reason?: string;
  message?: string;
  revoked_at?: string;
};

const SocketProvider = ({ children }: SocketProviderProps) => {
  const { data: session, status } = useSession();
  const isAuthenticated = status === "authenticated";
  const userId = session?.user?.id;
  const dispatch = useAppDispatch();
  const isSigningOutRef = useRef(false);

  useSocketHandler();

  // Single-session enforcement: the backend kicks this socket when the same account
  // signs in elsewhere (or the password changes / an admin ends the session).
  useEffect(() => {
    const handleSessionRevoked = (payload: SessionRevokedPayload) => {
      if (isSigningOutRef.current) return;
      isSigningOutRef.current = true;

      const message = payload?.message || "Your session has ended. Please log in again.";
      const reason = payload?.reason || "session_ended";

      toast.error(message, { duration: 6000, position: "top-center" });

      dispatch(resetChatState());
      dispatch(clearWorkspace());
      dispatch(setLogout());
      dispatch(setRTL(false));

      if (socket.connected) socket.disconnect();

      signOut({ callbackUrl: `${ROUTES.Login}?session_ended=${encodeURIComponent(reason)}`, redirect: true });
    };

    socket.on(SOCKET.Listeners.Session_Revoked, handleSessionRevoked);
    return () => {
      socket.off(SOCKET.Listeners.Session_Revoked, handleSessionRevoked);
    };
  }, [dispatch]);

  useEffect(() => {
    if (isAuthenticated && userId) {
      if (!socket.connected) {
        socket.connect();
      }

      const handleConnect = () => {
        console.log("Socket connected");
        socket.emit(SOCKET.Emitters.Join_Room, userId);
        socket.emit(SOCKET.Emitters.Set_Online);
        socket.emit(SOCKET.Emitters.Request_Status_Update);
      };

      const handleConnectError = (error: Error) => {
        console.error("Socket connection failed:", error);
      };

      const handleDisconnect = (reason: string) => {
        console.log("Socket disconnected:", reason);
      };

      socket.on("connect", handleConnect);
      socket.on("connect_error", handleConnectError);
      socket.on("disconnect", handleDisconnect);

      if (socket.connected) {
        socket.emit(SOCKET.Emitters.Join_Room, userId);
      }

      return () => {
        socket.off("connect", handleConnect);
        socket.off("connect_error", handleConnectError);
        socket.off("disconnect", handleDisconnect);
      };
    } else {
      if (socket.connected) {
        socket.disconnect();
      }
    }
  }, [isAuthenticated, userId]);

  return <>{children}</>;
};

export default SocketProvider;
