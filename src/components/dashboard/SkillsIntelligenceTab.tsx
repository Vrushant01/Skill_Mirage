import React, { useEffect, useState } from "react";
import { API_BASE_URL } from "@/lib/api";
import { motion } from "framer-motion";
import { TrendingUp, TrendingDown } from "lucide-react";

type TopSkill = {
  skill: string;
  count: number;
};

const SkillsIntelligenceTab: React.FC = () => {
  const [skills, setSkills] = useState<TopSkill[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`${API_BASE_URL}/api/analytics/top-skills`);
        const data = await res.json().catch(() => []);
        if (!res.ok) {
          throw new Error(data?.message || "Failed to load top skills");
        }
        const parsed: TopSkill[] = Array.isArray(data)
          ? data
              .filter((d) => d && typeof d.skill === "string" && typeof d.count === "number")
              .map((d) => ({ skill: d.skill, count: d.count }))
          : [];
        parsed.sort((a, b) => b.count - a.count);
        setSkills(parsed.slice(0, 20));
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Failed to load top skills";
        setError(msg);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const maxCount = skills.length > 0 ? skills[0].count || 1 : 1;
  const topSkills = skills.slice(0, 10);
  const lowerSkills = skills.slice(10, 20).reverse();

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      {loading && (
        <div className="text-sm text-muted-foreground">Loading skills analytics...</div>
      )}
      {error && !loading && (
        <div className="text-sm text-destructive">Failed to load skills analytics: {error}</div>
      )}

      {!loading && !error && skills.length === 0 && (
        <div className="text-sm text-muted-foreground">
          No skill analytics available yet. Run the job scraper and skill extractor to populate data.
        </div>
      )}

      {!loading && !error && skills.length > 0 && (
        <>
      {/* Rising Skills */}
      <div className="glass-card rounded-xl p-6">
        <div className="flex items-center gap-2 mb-6">
          <TrendingUp className="w-5 h-5 text-success" />
          <h3 className="text-lg font-semibold">Top Skills by Demand</h3>
        </div>
        <div className="space-y-3">
          {topSkills.map((skill, i) => {
            const percent = Math.round((skill.count / maxCount) * 100);
            return (
            <motion.div
              key={skill.skill}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className="flex items-center gap-4"
            >
              <span className="text-sm text-muted-foreground w-6">{i + 1}</span>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium capitalize">{skill.skill}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                      {skill.count} jobs
                    </span>
                    <span className="text-xs font-semibold text-success">
                      {percent}%
                    </span>
                  </div>
                </div>
                <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${percent}%` }}
                    transition={{ duration: 0.8, delay: i * 0.05 }}
                    className="h-full rounded-full bg-gradient-to-r from-primary to-accent"
                  />
                </div>
              </div>
              <span className="text-sm font-bold w-10 text-right">{skill.count}</span>
            </motion.div>
            );
          })}
        </div>
      </div>

      {/* Declining Skills */}
      <div className="glass-card rounded-xl p-6">
        <div className="flex items-center gap-2 mb-6">
          <TrendingDown className="w-5 h-5 text-destructive" />
          <h3 className="text-lg font-semibold">Lower Demand Skills (from sample)</h3>
        </div>
        <div className="space-y-3">
          {lowerSkills.map((skill, i) => {
            const percent = Math.round((skill.count / maxCount) * 100);
            return (
            <motion.div
              key={skill.skill}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className="flex items-center gap-4"
            >
              <span className="text-sm text-muted-foreground w-6">{i + 1}</span>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium capitalize">{skill.skill}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                      {skill.count} jobs
                    </span>
                    <span className="text-xs font-semibold text-destructive">
                      {percent}%
                    </span>
                  </div>
                </div>
                <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${percent}%` }}
                    transition={{ duration: 0.8, delay: i * 0.05 }}
                    className="h-full rounded-full bg-gradient-to-r from-destructive/60 to-destructive"
                  />
                </div>
              </div>
              <span className="text-sm font-bold w-10 text-right">{skill.count}</span>
            </motion.div>
            );
          })}
        </div>
      </div>
        </>
      )}
    </motion.div>
  );
};

export default SkillsIntelligenceTab;
