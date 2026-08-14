"use client";
import { Session } from "next-auth";
import { SessionProvider } from "next-auth/react";
import React from "react";
import SessionSyncProvider from "./SessionSyncProvider";

// `session` is optional on purpose. Passing `null` tells SessionProvider the
// visitor is definitively signed out and it never fetches; leaving it undefined
// makes it resolve the session from /api/auth/session on mount, which is what
// lets the root layout stay static. Do not "tidy" this into `session={null}`.
const SessionWrapper = ({ children, session }: { children: React.ReactNode; session?: Session | null }) => {
  const basePath = (process.env.NEXT_PUBLIC_BASE_PATH || "") + "/api/auth";
  return (
    <SessionProvider session={session} basePath={basePath}>
      <SessionSyncProvider>
        {children}
      </SessionSyncProvider>
    </SessionProvider>
  );
};

export default SessionWrapper;
