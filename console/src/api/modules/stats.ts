import { request } from "../request";
import type { ChatSpec, ChatHistory } from "../types";
import type { StatsData, DayStat } from "../types/stats";

interface SessionWithMessages extends ChatSpec {
  messages?: Array<{
    role: string;
    content: unknown;
    usage?: {
      input_tokens?: number;
      output_tokens?: number;
      total_tokens?: number;
    };
    response_time?: number;
    created_at?: string;
  }>;
}

function aggregateByDate(
  sessions: SessionWithMessages[],
  groupBy: "day" | "week" | "month"
): DayStat[] {
  const statsMap = new Map<string, DayStat>();

  for (const session of sessions) {
    const date = session.updated_at || session.created_at;
    if (!date) continue;

    const d = new Date(date);
    let key: string;

    if (groupBy === "day") {
      key = d.toISOString().split("T")[0];
    } else if (groupBy === "week") {
      const weekStart = new Date(d);
      weekStart.setDate(d.getDate() - d.getDay());
      key = weekStart.toISOString().split("T")[0];
    } else {
      key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    }

    if (!statsMap.has(key)) {
      statsMap.set(key, {
        date: key,
        inputTokens: 0,
        outputTokens: 0,
        totalTokens: 0,
        messageCount: 0,
        avgResponseMs: 0,
      });
    }

    const stat = statsMap.get(key)!;
    stat.messageCount += 1;

    // Estimate tokens if not available (rough estimate based on typical message)
    if (session.messages) {
      for (const msg of session.messages) {
        if (msg.usage) {
          stat.inputTokens += msg.usage.input_tokens || 0;
          stat.outputTokens += msg.usage.output_tokens || 0;
          stat.totalTokens += msg.usage.total_tokens || 0;
        }
        if (msg.response_time) {
          stat.avgResponseMs =
            (stat.avgResponseMs + msg.response_time * 1000) / 2;
        }
      }
    }
  }

  return Array.from(statsMap.values()).sort((a, b) =>
    a.date.localeCompare(b.date)
  );
}

export const statsApi = {
  /**
   * Get statistics data from session history
   */
  getStats: async (): Promise<StatsData> => {
    try {
      // Try to fetch from backend stats endpoint first
      const backendStats = await request<StatsData>("/stats");
      if (backendStats && (backendStats.daily?.length || backendStats.weekly?.length)) {
        return backendStats;
      }
    } catch {
      // Backend doesn't have stats endpoint, calculate from sessions
    }

    // Fetch all sessions and calculate stats
    const sessions = await request<ChatSpec[]>("/chats");

    // Try to get message details for each session (limited to recent ones)
    const recentSessions = sessions.slice(0, 100);
    const sessionsWithMessages: SessionWithMessages[] = [];

    for (const session of recentSessions) {
      try {
        const history = await request<ChatHistory>(
          `/chats/${encodeURIComponent(session.id)}`
        );
        sessionsWithMessages.push({
          ...session,
          messages: history.messages as SessionWithMessages["messages"],
        });
      } catch {
        sessionsWithMessages.push(session);
      }
    }

    return {
      daily: aggregateByDate(sessionsWithMessages, "day").slice(-30),
      weekly: aggregateByDate(sessionsWithMessages, "week").slice(-12),
      monthly: aggregateByDate(sessionsWithMessages, "month").slice(-12),
    };
  },

  /**
   * Get session list for statistics
   */
  getSessions: () => request<ChatSpec[]>("/chats"),
};
