import React, { useEffect, useState } from "react";
import { API_BASE_URL } from "@/lib/api";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  TooltipProps,
} from "recharts";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

const COLORS = [
  "hsl(217, 91%, 60%)", "hsl(262, 83%, 58%)", "hsl(142, 71%, 45%)",
  "hsl(38, 92%, 50%)", "hsl(0, 84%, 60%)", "hsl(190, 90%, 50%)",
];

const viewModes = ["By City", "By Category"] as const;

type CityDatum = { city: string; count: number };
type CategoryDatum = { jobCategory: string; count: number };

const HiringTrendsTab: React.FC = () => {
  const [cities, setCities] = useState<CityDatum[]>([]);
  const [categories, setCategories] = useState<CategoryDatum[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<typeof viewModes[number]>("By City");

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const [cityRes, catRes] = await Promise.all([
          fetch(`${API_BASE_URL}/api/analytics/jobs-by-city`),
          fetch(`${API_BASE_URL}/api/analytics/jobs-by-category`),
        ]);

        const [cityDataRaw, catDataRaw] = await Promise.all([
          cityRes.json().catch(() => []),
          catRes.json().catch(() => []),
        ]);

        if (!cityRes.ok) {
          throw new Error(cityDataRaw?.message || "Failed to load jobs by city");
        }
        if (!catRes.ok) {
          throw new Error(catDataRaw?.message || "Failed to load jobs by category");
        }

        const parsedCities: CityDatum[] = Array.isArray(cityDataRaw)
          ? cityDataRaw
              .filter((d) => d && typeof d.city === "string" && typeof d.count === "number")
              .map((d) => ({ city: d.city, count: d.count }))
          : [];
        const parsedCategories: CategoryDatum[] = Array.isArray(catDataRaw)
          ? catDataRaw
              .filter(
                (d) =>
                  d &&
                  (typeof d.jobCategory === "string" || typeof d.category === "string") &&
                  typeof d.count === "number"
              )
              .map((d) => ({
                jobCategory: d.jobCategory || d.category,
                count: d.count,
              }))
          : [];

        parsedCities.sort((a, b) => b.count - a.count);
        parsedCategories.sort((a, b) => b.count - a.count);

        setCities(parsedCities);
        setCategories(parsedCategories);
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Failed to load hiring analytics";
        setError(msg);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const totalJobs =
    categories.reduce((sum, c) => sum + c.count, 0) ||
    cities.reduce((sum, c) => sum + c.count, 0);
  const activeCities = cities.length;
  const topCategory = categories[0]?.jobCategory || "—";
  const cityChartWidth = Math.max(cities.length * 100, 600);

  const renderCityTooltip = ({ active, payload }: TooltipProps<number, string>) => {
    if (!active || !payload || !payload.length) return null;

    const datum = payload[0].payload as CityDatum;

    return (
      <div
        style={{
          background: "hsl(var(--card))",
          border: "1px solid hsl(var(--border))",
          borderRadius: 8,
          padding: "8px 12px",
          color: "hsl(var(--foreground))",
        }}
      >
        <div>{`City: ${datum.city}`}</div>
        <div>{`Jobs: ${datum.count}`}</div>
      </div>
    );
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
      <div className="flex gap-2">
        {viewModes.map((v) => (
          <Button
            key={v}
            variant={viewMode === v ? "default" : "outline"}
            size="sm"
            onClick={() => setViewMode(v)}
          >
            {v}
          </Button>
        ))}
      </div>

      {/* Chart */}
      <div className="glass-card rounded-xl p-6">
        <h3 className="text-lg font-semibold mb-4">
          {viewMode === "By City" ? "Jobs by City" : "Jobs by Category"}
        </h3>
        {loading && (
          <div className="text-sm text-muted-foreground">Loading hiring analytics...</div>
        )}
        {error && !loading && (
          <div className="text-sm text-destructive">Failed to load analytics: {error}</div>
        )}
        {!loading && !error && viewMode === "By City" && cities.length > 0 && (
          <div className="w-full overflow-x-auto" style={{ whiteSpace: "nowrap" }}>
            <div style={{ minWidth: cityChartWidth, display: "inline-block" }}>
              <BarChart width={cityChartWidth} height={400} data={cities} barCategoryGap={30}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis
                  dataKey="city"
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={12}
                  tick={{ angle: 0, textAnchor: "middle" }}
                  interval={0}
                  tickFormatter={(value: string | number) =>
                    typeof value === "string" ? value.split(" ")[0] : value
                  }
                />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <Tooltip content={renderCityTooltip} />
                <Bar dataKey="count" fill={COLORS[0]} radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </div>
          </div>
        )}
        {!loading && !error && viewMode === "By Category" && categories.length > 0 && (
          <ResponsiveContainer width="100%" height={400}>
            <PieChart>
              <Pie
                data={categories.map((c, i) => ({
                  name: c.jobCategory,
                  value: c.count,
                  fill: COLORS[i % COLORS.length],
                }))}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={150}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
              >
                {categories.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  background: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                  color: "hsl(var(--foreground))",
                }}
                labelStyle={{ color: "hsl(var(--foreground))" }}
                itemStyle={{ color: "hsl(var(--foreground))" }}
              />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        )}
        {!loading && !error && cities.length === 0 && categories.length === 0 && (
          <div className="text-sm text-muted-foreground">
            No hiring analytics available yet. Run the job scraper to populate data.
          </div>
        )}
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card-hover rounded-xl p-4">
          <div className="text-sm text-muted-foreground">Total Jobs (all sectors)</div>
          <div className="text-2xl font-bold mt-1">
            {totalJobs ? totalJobs.toLocaleString() : "—"}
          </div>
        </div>
        <div className="glass-card-hover rounded-xl p-4">
          <div className="text-sm text-muted-foreground">Active Cities</div>
          <div className="text-2xl font-bold mt-1">
            {activeCities ? activeCities.toLocaleString() : "—"}
          </div>
        </div>
        <div className="glass-card-hover rounded-xl p-4">
          <div className="text-sm text-muted-foreground">Top Category</div>
          <div className="text-2xl font-bold mt-1">{topCategory}</div>
        </div>
        <div className="glass-card-hover rounded-xl p-4">
          <div className="text-sm text-muted-foreground">Cities with Data</div>
          <div className="text-2xl font-bold mt-1">
            {cities.length ? cities.length.toLocaleString() : "—"}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default HiringTrendsTab;
