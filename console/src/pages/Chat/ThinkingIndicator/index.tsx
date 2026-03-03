import { useTranslation } from "react-i18next";
import styles from "./index.module.less";

interface ThinkingIndicatorProps {
  visible: boolean;
}

export default function ThinkingIndicator({ visible }: ThinkingIndicatorProps) {
  const { t } = useTranslation();

  if (!visible) return null;

  return (
    <div className={styles.thinkingContainer}>
      <div className={styles.thinkingIndicator}>
        {/* 小机器人图标 */}
        <div className={styles.robotIcon}>
          <div className={styles.robotAntenna} />
          <div className={styles.robotHead} />
          <div className={styles.robotBody}>
            <div className={styles.robotEye} />
            <div className={styles.robotEye} />
          </div>
        </div>

        {/* 思考文字和动画点 */}
        <div className={styles.thinkingText}>
          <div className={styles.thinkingTitle}>
            <span>{t("chat.thinking", "正在思考中")}</span>
            <svg
              className={styles.gearIcon}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
            </svg>
          </div>
          <div className={styles.thinkingDots}>
            <span className={styles.dot} />
            <span className={styles.dot} />
            <span className={styles.dot} />
            <span className={styles.thinkingSubtext}>
              {t("chat.pleaseWait", "请稍候...")}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
