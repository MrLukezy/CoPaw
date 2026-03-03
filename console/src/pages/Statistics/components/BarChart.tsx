import type { DayStat } from "../../../api/types/stats";
import { useTranslation } from "react-i18next";

function formatTokens(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + "M";
  if (n >= 1_000) return (n / 1_000).toFixed(1) + "k";
  return String(n);
}

interface BarChartProps {
  data: DayStat[];
  bars: { key: keyof DayStat; color: string; label: string }[];
  height?: number;
}

export default function BarChart({
  data,
  bars,
  height = 220,
}: BarChartProps) {
  const { t } = useTranslation();

  if (data.length === 0) {
    return (
      <div className="chart-empty">
        {t("statistics.noData")}
      </div>
    );
  }

  const padding = { top: 20, right: 20, bottom: 60, left: 60 };
  const width = Math.max(
    600,
    data.length * (bars.length * 24 + 16) + padding.left + padding.right
  );
  const chartW = width - padding.left - padding.right;
  const chartH = height - padding.top - padding.bottom;

  let maxVal = 0;
  for (const d of data) {
    for (const b of bars) {
      const v = d[b.key] as number;
      if (v > maxVal) maxVal = v;
    }
  }
  if (maxVal === 0) maxVal = 1;

  const tickCount = 4;
  const ticks = Array.from(
    { length: tickCount + 1 },
    (_, i) => Math.round((maxVal / tickCount) * i)
  );
  const groupWidth = chartW / data.length;
  const barWidth = Math.min(20, (groupWidth - 8) / bars.length);

  return (
    <div className="chart-container">
      <svg width={width} height={height} className="bar-chart">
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
                {formatTokens(tick)}
              </text>
            </g>
          );
        })}

        {/* Bars and X-axis labels */}
        {data.map((d, i) => {
          const groupX = padding.left + i * groupWidth;
          return (
            <g key={d.date}>
              {bars.map((b, bi) => {
                const v = d[b.key] as number;
                const barH = (v / maxVal) * chartH;
                const x =
                  groupX + (groupWidth - bars.length * barWidth) / 2 + bi * barWidth;
                const y = padding.top + chartH - barH;
                return (
                  <g key={String(b.key)}>
                    <rect
                      x={x}
                      y={y}
                      width={barWidth - 2}
                      height={barH}
                      fill={b.color}
                      rx={2}
                      opacity={0.85}
                    >
                      <title>{`${b.label}: ${formatTokens(v)}`}</title>
                    </rect>
                  </g>
                );
              })}
              <text
                x={groupX + groupWidth / 2}
                y={height - padding.bottom + 16}
                textAnchor="middle"
                className="chart-axis-label"
                transform={`rotate(-30, ${groupX + groupWidth / 2}, ${height - padding.bottom + 16})`}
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
