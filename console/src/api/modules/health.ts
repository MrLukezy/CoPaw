import { request } from "../request";

export interface HealthResult {
  ok: boolean;
  error?: string;
  data?: {
    status: string;
    uptime?: number;
    version?: string;
  };
}

export const healthApi = {
  /**
   * Check the health status of the gateway
   */
  checkHealth: () => request<HealthResult>("/health"),
};
