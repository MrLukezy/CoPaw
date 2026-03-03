import { useEffect, useState, useCallback } from "react";
import { Card, Typography, Tag, Spin, Button, Descriptions } from "antd";
import { Activity, RefreshCw } from "lucide-react";
import { useTranslation } from "react-i18next";
import api from "../../api";
import "./style.css";

const { Title } = Typography;

interface HealthData {
  ok: boolean;
  error?: string;
  data?: {
    status: string;
    uptime?: number;
    version?: string;
  };
}

export default function HealthPage() {
  const { t } = useTranslation();
  const [health, setHealth] = useState<HealthData | null>(null);
  const [loading, setLoading] = useState(true);
  const [lastCheck, setLastCheck] = useState<Date | null>(null);

  const check = useCallback(async () => {
    setLoading(true);
    try {
      const result = await api.checkHealth();
      setHealth({ ok: true, data: result as unknown as HealthData["data"] });
    } catch (error) {
      setHealth({
        ok: false,
        error: error instanceof Error ? error.message : t("gateway.fetchError"),
      });
    } finally {
      setLoading(false);
      setLastCheck(new Date());
    }
  }, [t]);

  useEffect(() => {
    check();
    const timer = setInterval(check, 30000);
    return () => clearInterval(timer);
  }, [check]);

  const formatUptime = (seconds?: number) => {
    if (!seconds) return "-";
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    if (days > 0) return `${days}d ${hours}h ${mins}m`;
    if (hours > 0) return `${hours}h ${mins}m`;
    return `${mins}m`;
  };

  return (
    <div className="health-page">
      <div className="health-header">
        <Title level={4} style={{ margin: 0 }}>
          <Activity size={20} style={{ marginRight: 8 }} />
          {t("health.title")}
        </Title>
        <Button
          icon={<RefreshCw size={16} />}
          onClick={check}
          loading={loading}
        >
          {t("common.refresh")}
        </Button>
      </div>

      <Card className="health-card">
        {loading && !health ? (
          <div className="health-loading">
            <Spin size="large" />
          </div>
        ) : (
          <>
            <div className="health-status">
              <Tag color={health?.ok ? "success" : "error"} className="health-tag">
                {health?.ok ? t("health.healthy") : t("health.unhealthy")}
              </Tag>
            </div>

            <Descriptions column={1} bordered className="health-details">
              <Descriptions.Item label={t("health.status")}>
                {health?.ok ? t("health.online") : t("health.offline")}
              </Descriptions.Item>
              <Descriptions.Item label={t("health.uptime")}>
                {formatUptime(health?.data?.uptime)}
              </Descriptions.Item>
              <Descriptions.Item label={t("health.version")}>
                {health?.data?.version || "-"}
              </Descriptions.Item>
              <Descriptions.Item label={t("health.lastCheck")}>
                {lastCheck?.toLocaleTimeString() || "-"}
              </Descriptions.Item>
              {health?.error && (
                <Descriptions.Item label={t("health.error")}>
                  <span style={{ color: "#ff4d4f" }}>{health.error}</span>
                </Descriptions.Item>
              )}
            </Descriptions>
          </>
        )}
      </Card>
    </div>
  );
}
