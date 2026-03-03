import type { DayStat } from "../../../api/types/stats";
import { useTranslation } from "react-i18next";

function formatMs(ms: number): string {
  if (!ms) return "-";
  if (ms < 1000) return ms + "ms";
  return (ms / 1000).toFixed(1) + "s";
}

interface ResponseTimeChartProps {
  data: DayStat[];
  height?: number;
}

export default function ResponseTimeChart({
  data,
  height = 220,
}: ResponseTimeChartProps) {
  const { t } = useTranslation();

  const filtered = data.filter((d) => d.avgResponseMs > 0);

  if (filtered.length === 0) {
    return (
      <div className="chart-empty">
        {t("statistics.noResponseData")}
      </div>
    );
  }

  const padding = { top: 20, right: 20, bottom: 60, left: 60 };
  const width = Math.max(
    600,
    filtered.length * 40 + padding.left + padding.right
  );
  const chartW = width - padding.left - padding.right;
  const chartH = height - padding.top - padding.bottom;

  const maxVal = Math.max(...filtered.map((d) => d.avgResponseMs));
  const barWidth = Math.min(28, chartW / filtered.length - 8);

  const tickCount = 4;
  const ticks = Array.from(
    { length: tickCount + 1 },
    (_, i) => Math.round((maxVal / tickCount) * i)
  );

  return (
    <div className="chart-container">
      <svg width={width} height={height} className="response-time-chart">
        {/* Grid lines and Y-axis labels */}
        {ticks.map((tick, i) => {
          const y = padding.top + chartH - (tick / maxVal) * chartH;
          return (
            <g key={i}>
              <line
                x1={padding.left}
                y1={y}
                x2={width - padding.right}
                y2={y}
                className="chart-grid-line"
              />
              <text
                x={padding.left - 8}
                y={y + 4}
                textAnchor="end"
                className="chart-axis-label"
              >
                {formatMs(tick)}
              </text>
            </g>
          );
        })}

        {/* Bars and X-axis labels */}
        {filtered.map((d, i) => {
          const groupW = chartW / filtered.length;
          const x = padding.left + i * groupW + (groupW - barWidth) / 2;
          const barH = (d.avgResponseMs / maxVal) * chartH;
          const y = padding.top + chartH - barH;
          return (
            <g key={d.date}>
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={barH}
                fill="#f59e0b"
                rx={2}
                opacity={0.85}
              >
                <title>{`${d.date}: ${formatMs(d.avgResponseMs)}`}</title>
              </rect>
              <text
                x={padding.left + i * groupW + groupW / 2}
                y={height - padding.bottom + 16}
                textAnchor="middle"
                className="chart-axis-label"
                transform={`rotate(-30, ${padding.left + i * groupW + groupW / 2}, ${height - padding.bottom + 16})`}
              >
                {d.date}
              </text>
            </g>
          );
        })}

        {/* Axes */}
        <line
          x1={padding.left}
          y1={padding.top}
          x2={padding.left}
          y2={padding.top + chartH}
          className="chart-axis"
        />
        <line
          x1={padding.left}
          y1={padding.top + chartH}
          x2={width - padding.right}
          y2={padding.top + chartH}
          className="chart-axis"
        />
      </svg>
    </div>
  );
}
