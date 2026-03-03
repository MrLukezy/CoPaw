import { useEffect, useState } from "react";
import { Card, Segmented, Spin, Alert, Row, Col, Typography } from "antd";
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  MessageSquare,
  Calendar,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { statsApi } from "../../api/modules/stats";
import type { StatsData, DayStat, TimeRange } from "../../api/types/stats";
import StatCard from "./components/StatCard";
import BarChart from "./components/BarChart";
import ResponseTimeChart from "./components/ResponseTimeChart";
import "./style.css";

const { Title } = Typography;

function formatTokens(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + "M";
  if (n >= 1_000) return (n / 1_000).toFixed(1) + "k";
  return String(n);
}

export default function StatisticsPage() {
  const { t } = useTranslation();
  const [stats, setStats] = useState<StatsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [range, setRange] = useState<TimeRange>("daily");

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const data = await statsApi.getStats();
        setStats(data);
        setError(null);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : t("statistics.loadError")
        );
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [t]);

  if (loading) {
    return (
      <div className="statistics-loading">
        <Spin size="large" />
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
  const totalMessages = currentData.reduce((s, d) => s + d.messageCount, 0);

  const rangeOptions = [
    { label: t("statistics.daily"), value: "daily" },
    { label: t("statistics.weekly"), value: "weekly" },
    { label: t("statistics.monthly"), value: "monthly" },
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
            title={t("statistics.totalMessages")}
            value={totalMessages}
            icon={<MessageSquare size={20} />}
            color="#8b5cf6"
          />
        </Col>
        <Col xs={12} sm={12} md={6}>
          <StatCard
            title={t("statistics.dataPeriod")}
            value={currentData.length}
            icon={<Calendar size={20} />}
            color="#f59e0b"
          />
        </Col>
      </Row>

      {/* Token chart */}
      <Card
        title={t("statistics.tokenConsumption")}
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
        <BarChart
          data={currentData}
          bars={[
            { key: "inputTokens", color: "#3b82f6", label: "Input" },
            { key: "outputTokens", color: "#10b981", label: "Output" },
          ]}
        />
      </Card>

      {/* Response time chart - only show for daily */}
      {range === "daily" && (
        <Card
          title={t("statistics.avgResponseTime")}
          className="statistics-chart-card"
        >
          <ResponseTimeChart data={currentData} />
        </Card>
      )}
    </div>
  );
}
