import { useEffect, useState, useCallback } from "react";
import { Tooltip, Badge } from "antd";
import { Activity } from "lucide-react";
import { useTranslation } from "react-i18next";
import api from "../../api";
import "./style.css";

interface HealthState {
  ok: boolean;
  error?: string;
}

interface GatewayHealthProps {
  compact?: boolean;
  className?: string;
}

export default function GatewayHealth({
  compact = false,
  className = "",
}: GatewayHealthProps) {
  const { t } = useTranslation();
  const [health, setHealth] = useState<HealthState | null>(null);
  const [loading, setLoading] = useState(true);

  const check = useCallback(async () => {
    try {
      await api.checkHealth();
      setHealth({ ok: true });
    } catch (error) {
      setHealth({
        ok: false,
        error:
          error instanceof Error ? error.message : t("gateway.fetchError"),
      });
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    check();
    const timer = setInterval(check, 10000); // 10 seconds polling
    return () => clearInterval(timer);
  }, [check]);

  const getStatus = (): "success" | "error" | "processing" => {
    if (loading) return "processing";
    return health?.ok ? "success" : "error";
  };

  const getStatusText = (): string => {
    if (loading) return t("gateway.checking");
    if (health?.ok) return t("gateway.healthy");
    return health?.error || t("gateway.unhealthy");
  };

  if (compact) {
    return (
      <Tooltip title={getStatusText()}>
        <Badge
          status={getStatus()}
          className={`gateway-health-badge ${className}`}
        />
      </Tooltip>
    );
  }

  return (
    <Tooltip title={getStatusText()}>
      <div className={`gateway-health ${className}`}>
        <Activity
          size={16}
          className={`gateway-health-icon ${health?.ok ? "healthy" : "unhealthy"}`}
        />
        <span className="gateway-health-label">{t("gateway.title")}</span>
        <Badge status={getStatus()} />
      </div>
    </Tooltip>
  );
}
