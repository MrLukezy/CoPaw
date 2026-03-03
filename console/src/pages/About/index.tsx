import { Typography, Card } from "antd";
import { useTranslation } from "react-i18next";

const { Title, Text } = Typography;

export default function AboutPage() {
  const { t } = useTranslation();

  return (
    <div style={{ padding: 24 }}>
      <Title level={4}>{t("about.title")}</Title>
      <Card>
        <Text>{t("about.description")}</Text>
      </Card>
    </div>
  );
}
