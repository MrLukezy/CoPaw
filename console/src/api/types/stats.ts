export interface DayStat {
  date: string; // YYYY-MM-DD or YYYY-MM for monthly
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  messageCount: number;
  avgResponseMs: number;
}

export interface StatsData {
  daily: DayStat[];
  weekly: DayStat[];
  monthly: DayStat[];
}

export type TimeRange = "daily" | "weekly" | "monthly";
