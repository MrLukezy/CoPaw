import { Button, Tooltip } from "antd";
import { Sun, Moon } from "lucide-react";
import { useTheme } from "../contexts/ThemeContext";
import { useTranslation } from "react-i18next";

export default function ThemeSwitcher() {
  const { theme, toggleTheme } = useTheme();
  const { t } = useTranslation();

  return (
    <Tooltip
      title={
        theme === "dark" ? t("theme.switchToLight") : t("theme.switchToDark")
      }
    >
      <Button
        type="text"
        icon={theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
        onClick={toggleTheme}
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      />
    </Tooltip>
  );
}
