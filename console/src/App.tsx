import { createGlobalStyle } from "antd-style";
import { ConfigProvider, bailianTheme } from "@agentscope-ai/design";
import { theme as antTheme } from "antd";
import { BrowserRouter } from "react-router-dom";
import { ThemeProvider, useTheme } from "./contexts/ThemeContext";
import MainLayout from "./layouts/MainLayout";
import "./styles/layout.css";
import "./styles/form-override.css";
import "./styles/theme.css";

const GlobalStyle = createGlobalStyle`
* {
  margin: 0;
  box-sizing: border-box;
}
`;

function AppContent() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  return (
    <ConfigProvider
      {...bailianTheme}
      prefix="copaw"
      prefixCls="copaw"
      theme={{
        algorithm: isDark ? antTheme.darkAlgorithm : antTheme.defaultAlgorithm,
        token: isDark
          ? {
              colorBgContainer: "#1f1f1f",
              colorBgElevated: "#262626",
              colorBgLayout: "#141414",
              colorBorder: "#424242",
              colorBorderSecondary: "#303030",
              colorText: "rgba(255, 255, 255, 0.88)",
              colorTextSecondary: "rgba(255, 255, 255, 0.65)",
              colorTextTertiary: "rgba(255, 255, 255, 0.45)",
            }
          : undefined,
      }}
    >
      <MainLayout />
    </ConfigProvider>
  );
}

function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <GlobalStyle />
        <AppContent />
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default App;
