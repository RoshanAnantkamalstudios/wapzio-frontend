/* eslint-disable @typescript-eslint/no-explicit-any */
// API Key and Developer types

export interface ApiKey {
  id: string;
  name: string;
  prefix: string;
  created_at: string;
  last_used_at?: string;
  /** active | paused — paused keys are refused with API_KEY_PAUSED. */
  status?: "active" | "paused";
  platform?: string;
  platform_name?: string;
  /** Decided by the backend from real usage, same as the Integrations page tile. */
  connection_status?: "connected" | "idle" | "waiting" | "paused";
}

export interface GenericApiResponse {
  success: boolean;
  message?: string;
  data?: any;
}

// `api_key` is the only time the full key ever leaves the server: it is stored
// as a sha256 hash, so nothing can read it back afterwards.
export interface CreateApiKeyResponse extends GenericApiResponse {
  api_key?: string;
  key?: {
    id: string;
    name: string | null;
    prefix: string;
    created_at: string;
  };
}

export interface ApiKeyListResponse {
  success: boolean;
  data: ApiKey[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
  };
}

export interface ApiDocViewerProps {
  section: string;
}

export interface CodeBlockProps {
  code: string;
  language?: string;
}

export interface ApiDocViewerData {
  sectionId: string;
}

export interface CodeBlockProps {
  code: string;
  language?: string;
  showCopy?: boolean;
}

export interface IntegrationToolsSidebarData {
  activeTab: string;
  onTabChange: (id: string) => void;
}
