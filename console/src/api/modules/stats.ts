import { request } from "../request";
import type { StatsData } from "../types/stats";

export const statsApi = {
  /**
   * Get statistics data (token usage, message count, response time)
   */
  getStats: () => request<StatsData>("/stats"),
};
