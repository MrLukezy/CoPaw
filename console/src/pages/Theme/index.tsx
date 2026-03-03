import { Card, Typography, Radio, Space } from "antd";
import { Sun, Moon, Palette } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useTheme, type Theme } from "../../contexts/ThemeContext";
import "./style.css";

const { Title, Text } = Typography;

export default function ThemePage() {
  const { t } = useTranslation();
  const { theme, setTheme } = useTheme();

  const themeOptions: { value: Theme; icon: React.ReactNode; label: string }[] = [
    {
      value: "light",
      icon: <Sun size={24} />,
      label: t("themePage.light"),
    },
    {
      value: "dark",
      icon: <Moon size={24} />,
      label: t("themePage.dark"),
    },
  ];

  return (
    <div className="theme-page">
      <div className="theme-header">
        <Title level={4} style={{ margin: 0 }}>
          <Palette size={20} style={{ marginRight: 8 }} />
          {t("themePage.title")}
        </Title>
      </div>

      <Card className="theme-card">
        <Text type="secondary" className="theme-description">
          {t("themePage.description")}
        </Text>

        <Radio.Group
          value={theme}
          onChange={(e) => setTheme(e.target.value)}
          className="theme-options"
        >
          <Space direction="vertical" size="large" style={{ width: "100%" }}>
            {themeOptions.map((option) => (
              <Radio.Button
                key={option.value}
                value={option.value}
                className={`theme-option ${theme === option.value ? "active" : ""}`}
              >
                <div className="theme-option-content">
                  <span className="theme-option-icon">{option.icon}</span>
                  <span className="theme-option-label">{option.label}</span>
                </div>
              </Radio.Button>
            ))}
          </Space>
        </Radio.Group>
      </Card>
    </div>
  );
}
