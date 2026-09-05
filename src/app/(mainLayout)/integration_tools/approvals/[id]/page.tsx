"use client";

import React from "react";
import { useParams } from "next/navigation";
import ApprovalDetail from "@/src/components/integration-tools/mcp/ApprovalDetail";

const McpApprovalPage = () => {
  const params = useParams();
  const id = params.id as string;

  return <ApprovalDetail id={id} />;
};

export default McpApprovalPage;
