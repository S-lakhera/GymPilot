import React from "react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from "recharts";
import { Layers } from "lucide-react";

const PALETTE = ["#C8102E", "#F4F4F5", "#10B981", "#F59E0B", "#38BDF8", "#A855F7"];

/**
 * Custom tooltip component formatted for Noir Iron dashboards.
 */
function ChartTooltip({ active, payload }) {
  if (active && payload && payload.length) {
    const data = payload[0];
    return (
      <div
        role="status"
        aria-live="assertive"
        className="bg-[#0B0B0C] border border-[#27272A] text-[#F4F4F5] rounded-xl p-3 shadow-2xl text-xs"
      >
        <div className="font-semibold text-sm mb-1">{data.name}</div>
        <div className="flex items-center gap-2">
          <span
            className="w-2.5 h-2.5 rounded-full inline-block"
            style={{ backgroundColor: data.payload.fill }}
          />
          <span className="text-[#8A8D93]">Active Passes:</span>
          <span className="font-bold text-[#F4F4F5] tabular-nums">{data.value}</span>
        </div>
      </div>
    );
  }
  return null;
}

/**
 * Plan Category Distribution Donut Chart.
 *
 * @param {{
 *   categories?: Array<{ categoryId: number, categoryName: string, activeCount: number }>
 * }} props
 */
export function CategoryDistributionChart({ categories = [] }) {
  const chartData = categories
    .filter((cat) => cat.activeCount > 0)
    .map((cat, idx) => ({
      name: cat.categoryName,
      value: cat.activeCount,
      fill: PALETTE[idx % PALETTE.length],
    }));

  const totalActive = chartData.reduce((acc, curr) => acc + curr.value, 0);

  return (
    <div className="bg-[#141416] border border-[#27272A] rounded-xl p-5 flex flex-col h-full">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-bold font-display uppercase text-[#F4F4F5]">
            Plan Category Distribution
          </h2>
          <p className="text-xs text-[#8A8D93] mt-0.5">
            Active subscriptions across gym workout domains
          </p>
        </div>
        <div className="px-2.5 py-1 rounded-md bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-xs font-semibold tabular-nums">
          {totalActive} Active {totalActive === 1 ? "Pass" : "Passes"}
        </div>
      </div>

      {chartData.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-[#8A8D93] border border-dashed border-[#27272A] rounded-xl">
          <Layers className="w-10 h-10 text-[#27272A] mb-2" />
          <p className="text-sm font-semibold text-[#F4F4F5]">
            No Active Category Subscriptions
          </p>
          <p className="text-xs mt-1 max-w-xs">
            As members purchase passes across categories, distribution metrics will appear here.
          </p>
        </div>
      ) : (
        <div className="flex-1 min-h-[260px] w-full" aria-label="Category Distribution Donut Chart">
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={88}
                paddingAngle={4}
                dataKey="value"
                nameKey="name"
                animationDuration={600}
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} stroke="transparent" />
                ))}
              </Pie>
              <Tooltip content={<ChartTooltip />} />
              <Legend
                verticalAlign="bottom"
                iconType="circle"
                wrapperStyle={{ fontSize: "12px", paddingTop: "12px", color: "#8A8D93" }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

export default CategoryDistributionChart;
