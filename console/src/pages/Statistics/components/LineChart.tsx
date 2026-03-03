import type { DayStat } from "../../../api/types/stats";

interface LineChartProps {
  data: DayStat[];
  dataKey: keyof DayStat;
  color: string;
  label: string;
}

export default function LineChart({ data, dataKey, color, label }: LineChartProps) {
  if (data.length === 0) {
    return <div className="chart-empty">No data</div>;
  }

  const values = data.map((d) => Number(d[dataKey]) || 0);
  const maxValue = Math.max(...values, 1);
  const minValue = Math.min(...values, 0);
  const range = maxValue - minValue || 1;

  const width = 100;
  const height = 200;
  const padding = { top: 20, right: 20, bottom: 40, left: 50 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  const points = data.map((d, i) => {
    const x = padding.left + (i / (data.length - 1 || 1)) * chartWidth;
    const y =
      padding.top +
      chartHeight -
      ((Number(d[dataKey]) - minValue) / range) * chartHeight;
    return { x, y, value: Number(d[dataKey]), date: d.date };
  });

  const pathD = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`)
    .join(" ");

  // Area path
  const areaD = `${pathD} L ${points[points.length - 1]?.x || 0} ${padding.top + chartHeight} L ${padding.left} ${padding.top + chartHeight} Z`;

  // Y-axis labels
  const yLabels = [0, 0.25, 0.5, 0.75, 1].map((ratio) => {
    const value = minValue + range * (1 - ratio);
    return {
      y: padding.top + chartHeight * ratio,
      label: value >= 1000 ? `${(value / 1000).toFixed(1)}k` : Math.round(value).toString(),
    };
  });

  // X-axis labels (show 5 labels max)
  const step = Math.max(1, Math.floor(data.length / 5));
  const xLabels = data
    .filter((_, i) => i % step === 0 || i === data.length - 1)
    .map((d) => ({
      x: padding.left + ((data.indexOf(d)) / (data.length - 1 || 1)) * chartWidth,
      label: d.date.slice(5), // MM-DD format
    }));

  return (
    <div className="line-chart-container">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="xMidYMid meet"
        className="line-chart-svg"
      >
        {/* Grid lines */}
        {yLabels.map((yl, i) => (
          <line
            key={i}
            x1={padding.left}
            y1={yl.y}
            x2={width - padding.right}
            y2={yl.y}
            stroke="var(--border-color, #f0f0f0)"
            strokeWidth={0.5}
          />
        ))}

        {/* Y-axis labels */}
        {yLabels.map((yl, i) => (
          <text
            key={i}
            x={padding.left - 5}
            y={yl.y}
            textAnchor="end"
            dominantBaseline="middle"
            fontSize={3}
            fill="var(--text-secondary, #666)"
          >
            {yl.label}
          </text>
        ))}

        {/* X-axis labels */}
        {xLabels.map((xl, i) => (
          <text
            key={i}
            x={xl.x}
            y={height - padding.bottom + 12}
            textAnchor="middle"
            fontSize={3}
            fill="var(--text-secondary, #666)"
          >
            {xl.label}
          </text>
        ))}

        {/* Area */}
        <path d={areaD} fill={color} fillOpacity={0.1} />

        {/* Line */}
        <path
          d={pathD}
          fill="none"
          stroke={color}
          strokeWidth={1}
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Points */}
        {points.map((p, i) => (
          <circle
            key={i}
            cx={p.x}
            cy={p.y}
            r={1.5}
            fill={color}
            className="chart-point"
          >
            <title>
              {p.date}: {p.value}
            </title>
          </circle>
        ))}
      </svg>

      <div className="chart-label">{label}</div>
    </div>
  );
}
