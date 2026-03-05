import React, { useState } from "react";
import { hiringTrendsByCity, hiringTrendsByIndustry } from "@/lib/mock-data";
import { LineChart, Line, BarChart, Bar, AreaChart, Area, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

const COLORS = [
  "hsl(217, 91%, 60%)", "hsl(262, 83%, 58%)", "hsl(142, 71%, 45%)",
  "hsl(38, 92%, 50%)", "hsl(0, 84%, 60%)", "hsl(190, 90%, 50%)",
];

const chartTypes = ["Line", "Bar", "Area", "Pie"] as const;
const timeFilters = ["7 days", "30 days", "90 days", "1 year"] as const;
const viewModes = ["By City", "By Industry"] as const;

const HiringTrendsTab: React.FC = () => {
  const [chartType, setChartType] = useState<typeof chartTypes[number]>("Line");
  const [timeFilter, setTimeFilter] = useState<typeof timeFilters[number]>("1 year");
  const [viewMode, setViewMode] = useState<typeof viewModes[number]>("By City");

  const data = viewMode === "By City" ? hiringTrendsByCity : hiringTrendsByIndustry;
  const keys = Object.keys(data[0]).filter((k) => k !== "month");

  const getFilteredData = () => {
    const map: Record<string, number> = { "7 days": 1, "30 days": 3, "90 days": 6, "1 year": 12 };
    return data.slice(-map[timeFilter]);
  };

  const filteredData = getFilteredData();

  const pieData = keys.map((key, i) => ({
    name: key,
    value: filteredData.reduce((sum, d) => sum + (Number((d as Record<string, unknown>)[key]) || 0), 0),
    fill: COLORS[i % COLORS.length],
  }));

  const renderChart = () => {
    const commonProps = { data: filteredData };

    if (chartType === "Pie") {
      return (
        <ResponsiveContainer width="100%" height={400}>
          <PieChart>
            <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={150} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
              {pieData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      );
    }

    const ChartComponent = chartType === "Bar" ? BarChart : chartType === "Area" ? AreaChart : LineChart;

    return (
      <ResponsiveContainer width="100%" height={400}>
        <ChartComponent {...commonProps}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
          <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={12} />
          <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
          <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px", color: "hsl(var(--foreground))" }} />
          <Legend />
          {keys.map((key, i) => {
            const color = COLORS[i % COLORS.length];
            if (chartType === "Bar") return <Bar key={key} dataKey={key} fill={color} radius={[4, 4, 0, 0]} />;
            if (chartType === "Area") return <Area key={key} type="monotone" dataKey={key} stroke={color} fill={color} fillOpacity={0.1} />;
            return <Line key={key} type="monotone" dataKey={key} stroke={color} strokeWidth={2} dot={false} />;
          })}
        </ChartComponent>
      </ResponsiveContainer>
    );
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
      {/* Controls */}
      <div className="flex flex-wrap gap-3 items-center justify-between">
        <div className="flex flex-wrap gap-2">
          {viewModes.map((v) => (
            <Button key={v} variant={viewMode === v ? "default" : "outline"} size="sm" onClick={() => setViewMode(v)}>{v}</Button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {timeFilters.map((t) => (
            <Button key={t} variant={timeFilter === t ? "default" : "outline"} size="sm" onClick={() => setTimeFilter(t)}>{t}</Button>
          ))}
        </div>
      </div>

      {/* Chart type selector */}
      <div className="flex gap-2">
        {chartTypes.map((c) => (
          <Button key={c} variant={chartType === c ? "default" : "outline"} size="sm" onClick={() => setChartType(c)}>{c}</Button>
        ))}
      </div>

      {/* Chart */}
      <div className="glass-card rounded-xl p-6">
        <h3 className="text-lg font-semibold mb-4">
          {viewMode === "By City" ? "Hiring Trends by City" : "Hiring Trends by Industry"}
        </h3>
        {renderChart()}
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Jobs", value: "45,200", change: "+12.3%" },
          { label: "Active Cities", value: "17", change: "+3" },
          { label: "Top Industry", value: "IT", change: "+18%" },
          { label: "Avg Growth", value: "8.5%", change: "+2.1%" },
        ].map((stat, i) => (
          <div key={i} className="glass-card-hover rounded-xl p-4">
            <div className="text-sm text-muted-foreground">{stat.label}</div>
            <div className="text-2xl font-bold mt-1">{stat.value}</div>
            <div className="text-xs text-success mt-1">{stat.change}</div>
          </div>
        ))}
      </div>
    </motion.div>
  );
};

export default HiringTrendsTab;
