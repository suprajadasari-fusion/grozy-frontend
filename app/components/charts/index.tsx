import { useMemo } from "react";

// Types for chart data
interface DataPoint {
  name: string;
  [key: string]: number | string;
}

interface AreaChartProps {
  data: DataPoint[];
  dataKey: string;
  color?: string;
  fillColor?: string;
}

export function AreaChart({ data, dataKey, color = "#6366f1", fillColor = "url(#chart-gradient)" }: AreaChartProps) {
  const width = 500;
  const height = 180;
  const paddingLeft = 45;
  const paddingRight = 15;
  const paddingTop = 15;
  const paddingBottom = 25;

  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;

  // Extract values
  const values = useMemo(() => data.map(d => Number(d[dataKey] || 0)), [data, dataKey]);
  const maxValue = useMemo(() => Math.max(...values, 100), [values]);
  const minValue = 0;
  
  // Calculate points
  const points = useMemo(() => {
    if (data.length === 0) return [];
    const stepX = chartWidth / (data.length - 1);
    
    return data.map((d, index) => {
      const val = Number(d[dataKey] || 0);
      const x = paddingLeft + index * stepX;
      // Invert Y because SVG coordinates start from top-left
      const y = paddingTop + chartHeight - ((val - minValue) / (maxValue - minValue)) * chartHeight;
      return { x, y, value: val, label: d.name };
    });
  }, [data, chartWidth, chartHeight, paddingLeft, paddingTop, maxValue, minValue, dataKey]);

  // Construct path string (lines)
  const linePath = useMemo(() => {
    if (points.length === 0) return "";
    return points.reduce((path, p, i) => {
      return i === 0 ? `M ${p.x} ${p.y}` : `${path} L ${p.x} ${p.y}`;
    }, "");
  }, [points]);

  // Construct area path (closed loop back to baseline)
  const areaPath = useMemo(() => {
    if (points.length === 0) return "";
    const first = points[0];
    const last = points[points.length - 1];
    const baselineY = paddingTop + chartHeight;
    return `${linePath} L ${last.x} ${baselineY} L ${first.x} ${baselineY} Z`;
  }, [points, linePath, paddingTop, chartHeight]);

  // Horizontal grid lines
  const gridLines = useMemo(() => {
    const lines = [];
    const count = 4;
    for (let i = 0; i <= count; i++) {
      const fraction = i / count;
      const y = paddingTop + chartHeight * fraction;
      const val = maxValue - (maxValue - minValue) * fraction;
      lines.push({ y, value: Math.round(val) });
    }
    return lines;
  }, [paddingTop, chartHeight, maxValue, minValue]);

  return (
    <div className="w-full">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full overflow-visible">
        <defs>
          <linearGradient id="chart-gradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={color} stopOpacity={0.25} />
            <stop offset="95%" stopColor={color} stopOpacity={0.0} />
          </linearGradient>
        </defs>

        {/* Grid lines */}
        {gridLines.map((line, idx) => (
          <g key={idx} className="opacity-40 dark:opacity-20">
            <line
              x1={paddingLeft}
              y1={line.y}
              x2={width - paddingRight}
              y2={line.y}
              stroke="currentColor"
              strokeWidth="0.5"
              strokeDasharray="4 4"
              className="text-slate-300 dark:text-slate-700"
            />
            {/* Y axis labels */}
            <text
              x={paddingLeft - 10}
              y={line.y + 4}
              textAnchor="end"
              fontSize="9"
              fontWeight="600"
              className="fill-slate-400 dark:fill-slate-500 font-sans"
            >
              ${line.value}
            </text>
          </g>
        ))}

        {/* Area fill */}
        <path d={areaPath} fill={fillColor} className="transition-all duration-500 ease-in-out" />

        {/* Line stroke */}
        <path
          d={linePath}
          fill="none"
          stroke={color}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="transition-all duration-500 ease-in-out"
        />

        {/* Interactive Dots */}
        {points.map((p, idx) => (
          <g key={idx} className="group cursor-pointer">
            <circle
              cx={p.x}
              cy={p.y}
              r="4.5"
              fill={color}
              stroke="#ffffff"
              strokeWidth="1.5"
              className="dark:stroke-slate-900 shadow-sm transition-transform duration-200 group-hover:scale-150"
            />
            {/* Tooltip on hover */}
            <g className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">
              <rect
                x={p.x - 30}
                y={p.y - 32}
                width="60"
                height="22"
                rx="4"
                className="fill-slate-900 dark:fill-slate-100 shadow-lg"
              />
              <text
                x={p.x}
                y={p.y - 17}
                textAnchor="middle"
                fontSize="9"
                fontWeight="700"
                className="fill-white dark:fill-slate-900"
              >
                ${p.value.toFixed(1)}
              </text>
            </g>
          </g>
        ))}

        {/* X axis labels */}
        {points.map((p, idx) => (
          <text
            key={idx}
            x={p.x}
            y={height - 6}
            textAnchor="middle"
            fontSize="9"
            fontWeight="600"
            className="fill-slate-400 dark:fill-slate-500 font-sans"
          >
            {p.label}
          </text>
        ))}
      </svg>
    </div>
  );
}

// Simple Donut Chart for order status breakdowns
interface DonutChartProps {
  data: {
    name: string;
    value: number;
    color: string;
  }[];
}

export function DonutChart({ data }: DonutChartProps) {
  const total = useMemo(() => data.reduce((sum, d) => sum + d.value, 0), [data]);
  const size = 150;
  const strokeWidth = 14;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const chartData = useMemo(() => {
    let currentOffset = 0;
    return data.map((d) => {
      const percentage = total === 0 ? 0 : d.value / total;
      const strokeDashoffset = circumference - percentage * circumference;
      const rotation = (currentOffset / total) * 360;
      currentOffset += d.value;
      
      return {
        ...d,
        percentage,
        strokeDashoffset,
        rotation,
      };
    });
  }, [data, total, circumference]);

  if (total === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-slate-400">
        <p className="text-xs">No orders recorded yet</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6 justify-center">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="transform -rotate-90">
          {/* Background circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="transparent"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            className="text-slate-100 dark:text-slate-800"
          />

          {/* Slices */}
          {chartData.map((slice, idx) => (
            <circle
              key={idx}
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="transparent"
              stroke={slice.color}
              strokeWidth={strokeWidth}
              strokeDasharray={circumference}
              strokeDashoffset={slice.strokeDashoffset}
              transform={`rotate(${slice.rotation} ${size / 2} ${size / 2})`}
              strokeLinecap={slice.value > 0 ? "round" : "butt"}
              className="transition-all duration-500 ease-in-out"
            />
          ))}
        </svg>

        {/* Centered label */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-2xl font-black text-slate-800 dark:text-white leading-none">{total}</span>
          <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mt-1">Total</span>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-col gap-2.5 w-full sm:w-auto">
        {chartData.map((slice, idx) => (
          <div key={idx} className="flex items-center justify-between gap-6">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full" style={{ backgroundColor: slice.color }} />
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">{slice.name}</span>
            </div>
            <span className="text-xs font-bold text-slate-800 dark:text-white">
              {slice.value} ({Math.round(slice.percentage * 100)}%)
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
