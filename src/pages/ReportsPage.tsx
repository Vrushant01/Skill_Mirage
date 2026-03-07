import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { FileText, Trash2, ExternalLink, ShieldAlert, ShieldCheck, Shield } from "lucide-react";
import { toast } from "sonner";

import { authorizedFetch } from "@/lib/api";

interface ReportItem {
  _id: string;
  jobTitle: string;
  city: string;
  riskScore: number;
  suggestedCareer?: string;
  createdAt: string;
}

const ReportsPage: React.FC = () => {
  const navigate = useNavigate();
  const [reports, setReports] = useState<ReportItem[]>([]);

  useEffect(() => {
    const loadReports = async () => {
      try {
        const data = await authorizedFetch("/api/reports");
        setReports(data || []);
      } catch (err: any) {
        toast.error(err?.message || "Failed to load reports");
      }
    };
    loadReports();
  }, []);

  const handleDelete = async (id: string) => {
    try {
      await authorizedFetch(`/api/reports/${id}`, { method: "DELETE" });
      setReports((p) => p.filter((r) => r._id !== id));
      toast.success("Report deleted successfully");
    } catch (err: any) {
      toast.error(err?.message || "Failed to delete report");
    }
  };

  const getRiskLevel = (score: number) => {
    if (score >= 70) return "HIGH";
    if (score >= 40) return "MEDIUM";
    return "LOW";
  };

  const getRiskIcon = (score: number) => {
    const level = getRiskLevel(score);
    if (level === "HIGH") return ShieldAlert;
    if (level === "MEDIUM") return Shield;
    return ShieldCheck;
  };

  const getRiskColor = (score: number) => {
    const level = getRiskLevel(score);
    if (level === "HIGH") return "text-risk-high";
    if (level === "MEDIUM") return "text-risk-medium";
    return "text-risk-low";
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div>
        <h1 className="text-2xl lg:text-3xl font-bold">My Career Reports</h1>
        <p className="text-muted-foreground mt-1">View and manage your analysis history</p>
      </div>

      {reports.length === 0 ? (
        <div className="glass-card rounded-xl p-12 text-center">
          <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No reports yet</h3>
          <p className="text-muted-foreground mb-4">Run your first career analysis to see results here</p>
          <Button onClick={() => navigate("/analyze")}>Analyze My Career</Button>
        </div>
      ) : (
        <div className="space-y-3">
          {reports.map((report, i) => {
            const Icon = getRiskIcon(report.riskScore);
            return (
              <motion.div
                key={report._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="glass-card-hover rounded-xl p-5"
              >
                <div className="flex items-center justify-between flex-wrap gap-3">
                  <div className="flex items-center gap-4">
                    <Icon className={`w-8 h-8 ${getRiskColor(report.riskScore)}`} />
                    <div>
                      <div className="font-semibold">{report.jobTitle}</div>
                      <div className="text-sm text-muted-foreground">
                        {report.city} • {new Date(report.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <div className={`text-lg font-bold ${getRiskColor(report.riskScore)}`}>{report.riskScore}/100</div>
                      <div className="text-xs text-muted-foreground">
                        → {report.suggestedCareer || "AI-augmented role"}
                      </div>
                    </div>
                    <Button variant="ghost" size="icon" onClick={() => navigate("/results", { state: { reportId: report._id } })}>
                      <ExternalLink className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(report._id)}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
};

export default ReportsPage;
