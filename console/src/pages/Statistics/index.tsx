import { useEffect, useState } from "react";
import {
  Card,
  Segmented,
  Spin,
  Alert,
  Row,
  Col,
  Typography,
  Table,
  Tag,
  Empty,
} from "antd";
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  MessageSquare,
  Calendar,
  TrendingUp,
  Clock,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { statsApi } from "../../api/modules/stats";
import type { ChatSpec } from "../../api/types";
import type { StatsData, DayStat, TimeRange } from "../../api/types/stats";
import StatCard from "./components/StatCard";
import BarChart from "./components/BarChart";
import LineChart from "./components/LineChart";
import "./style.css";

const { Title, Text } = Typography;

function formatTokens(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + "M";
  if (n >= 1_000) return (n / 1_000).toFixed(1) + "k";
  return String(n);
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return "-";
  const d = new Date(dateStr);
  return d.toLocaleDateString() + " " + d.toLocaleTimeString().slice(0, 5);
}

export default function StatisticsPage() {
  const { t } = useTranslation();
  const [stats, setStats] = useState<StatsData | null>(null);
  const [sessions, setSessions] = useState<ChatSpec[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [range, setRange] = useState<TimeRange>("daily");

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [statsData, sessionsData] = await Promise.all([
          statsApi.getStats(),
          statsApi.getSessions(),
        ]);
        setStats(statsData);
        setSessions(sessionsData);
        setError(null);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : t("statistics.loadError")
        );
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [t]);

  if (loading) {
    return (
      <div className="statistics-loading">
        <Spin size="large" tip={t("common.loading")} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="statistics-error">
        <Alert
          type="error"
          message={t("statistics.loadError")}
          description={error}
          showIcon
        />
      </div>
    );
  }

  const currentData: DayStat[] = stats?.[range] || [];
  const totalInput = currentData.reduce((s, d) => s + d.inputTokens, 0);
  const totalOutput = currentData.reduce((s, d) => s + d.outputTokens, 0);
  const avgResponseMs =
    currentData.length > 0
      ? currentData.reduce((s, d) => s + (d.avgResponseMs || 0), 0) /
        currentData.length
      : 0;

  const rangeOptions = [
    { label: t("statistics.daily"), value: "daily" },
    { label: t("statistics.weekly"), value: "weekly" },
    { label: t("statistics.monthly"), value: "monthly" },
  ];

  const sessionColumns = [
    {
      title: t("statistics.sessionName"),
      dataIndex: "name",
      key: "name",
      render: (name: string, record: ChatSpec) => (
        <Text strong>{name || record.id.slice(0, 8)}</Text>
      ),
    },
    {
      title: t("statistics.channel"),
      dataIndex: "channel",
      key: "channel",
      render: (channel: string) => <Tag color="blue">{channel}</Tag>,
    },
    {
      title: t("statistics.userId"),
      dataIndex: "user_id",
      key: "user_id",
      ellipsis: true,
    },
    {
      title: t("statistics.createdAt"),
      dataIndex: "created_at",
      key: "created_at",
      render: formatDate,
      sorter: (a: ChatSpec, b: ChatSpec) =>
        new Date(a.created_at || 0).getTime() -
        new Date(b.created_at || 0).getTime(),
    },
    {
      title: t("statistics.updatedAt"),
      dataIndex: "updated_at",
      key: "updated_at",
      render: formatDate,
      sorter: (a: ChatSpec, b: ChatSpec) =>
        new Date(a.updated_at || 0).getTime() -
        new Date(b.updated_at || 0).getTime(),
      defaultSortOrder: "descend" as const,
    },
  ];

  return (
    <div className="statistics-page">
      {/* Header */}
      <div className="statistics-header">
        <Title level={4} style={{ margin: 0 }}>
          📊 {t("statistics.title")}
        </Title>
        <Segmented
          options={rangeOptions}
          value={range}
          onChange={(v) => setRange(v as TimeRange)}
        />
      </div>

      {/* Summary cards */}
      <Row gutter={[16, 16]} className="statistics-cards">
        <Col xs={12} sm={12} md={6}>
          <StatCard
            title={t("statistics.totalInputToken")}
            value={formatTokens(totalInput)}
            icon={<ArrowDownToLine size={20} />}
            color="#3b82f6"
          />
        </Col>
        <Col xs={12} sm={12} md={6}>
          <StatCard
            title={t("statistics.totalOutputToken")}
            value={formatTokens(totalOutput)}
            icon={<ArrowUpFromLine size={20} />}
            color="#10b981"
          />
        </Col>
        <Col xs={12} sm={12} md={6}>
          <StatCard
            title={t("statistics.totalSessions")}
            value={sessions.length}
            icon={<MessageSquare size={20} />}
            color="#8b5cf6"
          />
        </Col>
        <Col xs={12} sm={12} md={6}>
          <StatCard
            title={t("statistics.avgResponseTime")}
            value={avgResponseMs > 0 ? `${(avgResponseMs / 1000).toFixed(1)}s` : "-"}
            icon={<Clock size={20} />}
            color="#f59e0b"
          />
        </Col>
      </Row>

      {/* Charts row */}
      <Row gutter={[16, 16]} className="statistics-charts-row">
        {/* Message trend chart */}
        <Col xs={24} lg={12}>
          <Card
            title={
              <span>
                <TrendingUp size={16} style={{ marginRight: 8 }} />
                {t("statistics.messageTrend")}
              </span>
            }
            className="statistics-chart-card"
          >
            {currentData.length > 0 ? (
              <LineChart
                data={currentData}
                dataKey="messageCount"
                color="#8b5cf6"
                label={t("statistics.totalMessages")}
              />
            ) : (
              <Empty description={t("statistics.noData")} />
            )}
          </Card>
        </Col>

        {/* Token consumption chart */}
        <Col xs={24} lg={12}>
          <Card
            title={
              <span>
                <Calendar size={16} style={{ marginRight: 8 }} />
                {t("statistics.tokenConsumption")}
              </span>
            }
            className="statistics-chart-card"
            extra={
              <div className="chart-legend">
                <span className="legend-item">
                  <span
                    className="legend-color"
                    style={{ background: "#3b82f6" }}
                  />
                  Input
                </span>
                <span className="legend-item">
                  <span
                    className="legend-color"
                    style={{ background: "#10b981" }}
                  />
                  Output
                </span>
              </div>
            }
          >
            {currentData.length > 0 ? (
              <BarChart
                data={currentData}
                bars={[
                  { key: "inputTokens", color: "#3b82f6", label: "Input" },
                  { key: "outputTokens", color: "#10b981", label: "Output" },
                ]}
              />
            ) : (
              <Empty description={t("statistics.noData")} />
            )}
          </Card>
        </Col>
      </Row>

      {/* Sessions table */}
      <Card
        title={
          <span>
            <MessageSquare size={16} style={{ marginRight: 8 }} />
            {t("statistics.recentSessions")} ({sessions.length})
          </span>
        }
        className="statistics-table-card"
      >
        <Table
          dataSource={sessions.slice(0, 50)}
          columns={sessionColumns}
          rowKey="id"
          pagination={{ pageSize: 10, showSizeChanger: true }}
          size="small"
          locale={{ emptyText: t("statistics.noSessions") }}
        />
      </Card>
    </div>
  );
}
