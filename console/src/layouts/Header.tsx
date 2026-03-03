import { Layout, Space } from "antd";
import LanguageSwitcher from "../components/LanguageSwitcher";
import ThemeSwitcher from "../components/ThemeSwitcher";
import GatewayHealth from "../components/GatewayHealth";
import { useTranslation } from "react-i18next";

const { Header: AntHeader } = Layout;

const keyToLabel: Record<string, string> = {
  chat: "nav.chat",
  channels: "nav.channels",
  sessions: "nav.sessions",
  "cron-jobs": "nav.cronJobs",
  skills: "nav.skills",
  mcp: "nav.mcp",
  "agent-config": "nav.agentConfig",
  workspace: "nav.workspace",
  models: "nav.models",
  environments: "nav.environments",
  statistics: "nav.statistics",
  health: "nav.health",
  theme: "nav.theme",
  about: "nav.about",
};

interface HeaderProps {
  selectedKey: string;
}

export default function Header({ selectedKey }: HeaderProps) {
  const { t } = useTranslation();

  return (
    <AntHeader
      style={{
        height: 64,
        padding: "0 24px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        background: "var(--header-bg, #fff)",
        borderBottom: "1px solid var(--border-color, #f0f0f0)",
      }}
    >
      <span style={{ fontSize: 18, fontWeight: 500, color: "var(--text-primary)" }}>
        {t(keyToLabel[selectedKey] || "nav.chat")}
      </span>
      <Space size="middle">
        <GatewayHealth />
        <ThemeSwitcher />
        <LanguageSwitcher />
      </Space>
    </AntHeader>
  );
}
