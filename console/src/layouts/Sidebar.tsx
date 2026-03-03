import { Layout, Menu, type MenuProps } from "antd";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import api from "../api";
import {
  MessageSquare,
  Radio,
  Zap,
  MessageCircle,
  Wifi,
  UsersRound,
  CalendarClock,
  Sparkles,
  Briefcase,
  Cpu,
  Box,
  Globe,
  Settings,
  Plug,
  Building2,
  BarChart2,
  Info,
  Activity,
  Palette,
} from "lucide-react";

const { Sider } = Layout;

const keyToPath: Record<string, string> = {
  chat: "/chat",
  channels: "/channels",
  sessions: "/sessions",
  "cron-jobs": "/cron-jobs",
  skills: "/skills",
  mcp: "/mcp",
  workspace: "/workspace",
  models: "/models",
  environments: "/environments",
  "agent-config": "/agent-config",
  "pixel-office": "/pixel-office",
  statistics: "/statistics",
  health: "/health",
  theme: "/theme",
  about: "/about",
};

interface SidebarProps {
  selectedKey: string;
}

export default function Sidebar({ selectedKey }: SidebarProps) {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [openKeys, setOpenKeys] = useState<string[]>([
    "chat-group",
    "control-group",
    "agent-group",
    "settings-group",
    "fun-group",
  ]);
  const [version, setVersion] = useState<string>("");

  useEffect(() => {
    api
      .getVersion()
      .then((res) => setVersion(res?.version ?? ""))
      .catch(() => {});
  }, []);

  const menuItems: MenuProps["items"] = [
    {
      key: "chat-group",
      label: t("nav.chat"),
      icon: <MessageSquare size={16} />,
      children: [
        {
          key: "chat",
          label: t("nav.chat"),
          icon: <MessageCircle size={16} />,
        },
      ],
    },
    {
      key: "control-group",
      label: t("nav.control"),
      icon: <Radio size={16} />,
      children: [
        {
          key: "channels",
          label: t("nav.channels"),
          icon: <Wifi size={16} />,
        },
        {
          key: "sessions",
          label: t("nav.sessions"),
          icon: <UsersRound size={16} />,
        },
        {
          key: "cron-jobs",
          label: t("nav.cronJobs"),
          icon: <CalendarClock size={16} />,
        },
        {
          key: "statistics",
          label: t("nav.statistics"),
          icon: <BarChart2 size={16} />,
        },
        {
          key: "health",
          label: t("nav.health"),
          icon: <Activity size={16} />,
        },
      ],
    },
    {
      key: "agent-group",
      label: t("nav.agent"),
      icon: <Zap size={16} />,
      children: [
        {
          key: "workspace",
          label: t("nav.workspace"),
          icon: <Briefcase size={16} />,
        },
        {
          key: "skills",
          label: t("nav.skills"),
          icon: <Sparkles size={16} />,
        },
        {
          key: "mcp",
          label: t("nav.mcp"),
          icon: <Plug size={16} />,
        },
        {
          key: "agent-config",
          label: t("nav.agentConfig"),
          icon: <Settings size={16} />,
        },
      ],
    },
    {
      key: "settings-group",
      label: t("nav.settings"),
      icon: <Cpu size={16} />,
      children: [
        {
          key: "models",
          label: t("nav.models"),
          icon: <Box size={16} />,
        },
        {
          key: "environments",
          label: t("nav.environments"),
          icon: <Globe size={16} />,
        },
        {
          key: "theme",
          label: t("nav.theme"),
          icon: <Palette size={16} />,
        },
      ],
    },
    {
      key: "fun-group",
      label: t("nav.fun"),
      icon: <Sparkles size={16} />,
      children: [
        {
          key: "pixel-office",
          label: t("nav.pixelOffice"),
          icon: <Building2 size={16} />,
        },
        {
          key: "about",
          label: t("nav.about"),
          icon: <Info size={16} />,
        },
      ],
    },
  ];

  return (
    <Sider
      width={260}
      style={{
        background: "var(--sider-bg, #fff)",
        borderRight: "1px solid var(--border-color, #f0f0f0)",
        height: "100vh",
        overflow: "auto",
      }}
    >
      <div
        style={{
          height: 64,
          display: "flex",
          alignItems: "flex-end",
          padding: "0 24px 10px",
          fontWeight: 600,
          gap: 8,
        }}
      >
        <img
          src="/logo.png"
          alt="CoPaw"
          style={{ height: 32, width: "auto" }}
        />
        {version && (
          <span
            style={{
              fontSize: 11,
              color: "var(--text-muted, #bbb)",
              fontWeight: 400,
              lineHeight: 1,
            }}
          >
            v{version}
          </span>
        )}
      </div>
      <Menu
        mode="inline"
        selectedKeys={[selectedKey]}
        openKeys={openKeys}
        onOpenChange={(keys) => setOpenKeys(keys as string[])}
        onClick={(info: { key: string | number }) => {
          const key = String(info.key);
          const path = keyToPath[key];
          if (path) {
            navigate(path);
          }
        }}
        items={menuItems}
      />
    </Sider>
  );
}
