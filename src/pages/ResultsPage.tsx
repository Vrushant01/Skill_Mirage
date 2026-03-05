import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { ShieldAlert, ArrowRight, BookOpen, TrendingUp, ArrowLeft } from "lucide-react";
import { authorizedFetch } from "@/lib/api";

interface BackendAnalysis {
  reportId?: string;
  jobTitle: string;
  city: string;
  riskScore: number;
  saferCareerOptions?: string[];
  reskillingPath?: string[];
  suggestedCareer?: string;
}

interface UiCareer {
  title: string;
  growth: string;
  avgSalary: string;
}

interface UiReskillStep {
  week: string;
  topic: string;
  description: string;
  platform: string;
}

interface UiResult {
  riskScore: number;
  riskLevel: "HIGH" | "MEDIUM" | "LOW";
  explanation: string[];
  saferCareers: UiCareer[];
  reskillPath: UiReskillStep[];
}

const getRiskColor = (level: string) => {
  if (level === "HIGH") return "text-risk-high";
  if (level === "MEDIUM") return "text-risk-medium";
  return "text-risk-low";
};

const ResultsPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [result, setResult] = useState<UiResult | null>(null);

  useEffect(() => {
    const fromState = (location.state as any)?.analysis as BackendAnalysis | undefined;
    const reportId = (location.state as any)?.reportId as string | undefined;

    const toUi = (data: BackendAnalysis): UiResult => {
      const level: UiResult["riskLevel"] =
        data.riskScore >= 70 ? "HIGH" : data.riskScore >= 40 ? "MEDIUM" : "LOW";

      const explanation = [
        `Your role "${data.jobTitle}" in ${data.city} currently has an AI automation risk score of ${data.riskScore}/100.`,
        "Risk is estimated based on years of experience and the diversity of your skill set.",
        "Adding more analytical, technical, and AI-augmented skills can significantly reduce this risk.",
      ];

      const saferCareers: UiCareer[] = (data.saferCareerOptions || []).map((title) => ({
        title,
        growth: "+20%",
        avgSalary: "—",
      }));

      const reskillPath: UiReskillStep[] = (data.reskillingPath || []).map((item, idx) => ({
        week: `Step ${idx + 1}`,
        topic: item,
        description: item,
        platform: "Custom",
      }));

      if (reskillPath.length === 0) {
        reskillPath.push({
          week: "Step 1",
          topic: "Strengthen core digital skills",
          description: "Focus on data literacy, basic programming, and AI tools used in your domain.",
          platform: "NPTEL / SWAYAM",
        });
      }

      if (saferCareers.length === 0) {
        saferCareers.push({
          title: data.suggestedCareer || "AI-augmented version of your current role",
          growth: "+18%",
          avgSalary: "—",
        });
      }

      return {
        riskScore: data.riskScore,
        riskLevel: level,
        explanation,
        saferCareers,
        reskillPath,
      };
    };

    const loadFromBackend = async () => {
      try {
        const reports = await authorizedFetch("/api/reports");
        if (Array.isArray(reports) && reports.length > 0) {
          const latest = reportId
            ? reports.find((r: any) => r._id === reportId) || reports[0]
            : reports[0];
          setResult(
            toUi({
              jobTitle: latest.jobTitle,
              city: latest.city,
              riskScore: latest.riskScore,
              saferCareerOptions: [], // not stored separately
              reskillingPath: latest.reskillingPath || [],
              suggestedCareer: latest.suggestedCareer,
            })
          );
        }
      } catch {
        // ignore – page will show nothing if it fails
      }
    };

    if (fromState) {
      setResult(toUi(fromState));
    } else {
      loadFromBackend();
    }
  }, [location.state]);

  if (!result) {
    return (
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <Button variant="ghost" size="icon" onClick={() => navigate("/analyze")}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold">Career Analysis Results</h1>
            <p className="text-muted-foreground mt-1">Run an analysis to see insights here</p>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl mx-auto space-y-8">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate("/analyze")}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold">Career Analysis Results</h1>
          <p className="text-muted-foreground mt-1">Your personalized AI risk assessment</p>
        </div>
      </div>

      {/* Risk Score */}
      <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} className="glass-card rounded-2xl p-8 text-center">
        <div className="text-sm text-muted-foreground mb-2">AI Risk Score</div>
        <div className="relative w-40 h-40 mx-auto mb-4">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
            <circle cx="60" cy="60" r="50" fill="none" stroke="hsl(var(--muted))" strokeWidth="8" />
            <motion.circle
              cx="60" cy="60" r="50" fill="none"
              stroke={result.riskScore >= 70 ? "hsl(var(--risk-high))" : result.riskScore >= 40 ? "hsl(var(--risk-medium))" : "hsl(var(--risk-low))"}
              strokeWidth="8" strokeLinecap="round"
              strokeDasharray={`${2 * Math.PI * 50}`}
              initial={{ strokeDashoffset: 2 * Math.PI * 50 }}
              animate={{ strokeDashoffset: 2 * Math.PI * 50 * (1 - result.riskScore / 100) }}
              transition={{ duration: 1.5, ease: "easeOut" }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={`text-4xl font-bold ${getRiskColor(result.riskLevel)}`}>{result.riskScore}</span>
            <span className="text-xs text-muted-foreground">/100</span>
          </div>
        </div>
        <span className={`text-lg font-bold ${getRiskColor(result.riskLevel)}`}>{result.riskLevel} RISK</span>

        <div className="mt-6 space-y-2 text-left max-w-md mx-auto">
          {result.explanation.map((exp, i) => (
            <div key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
              <ShieldAlert className="w-4 h-4 text-risk-high flex-shrink-0 mt-0.5" />
              {exp}
            </div>
          ))}
        </div>
      </motion.div>

      {/* Safer Careers */}
      <div className="glass-card rounded-xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="w-5 h-5 text-success" />
          <h3 className="text-lg font-semibold">Safer Career Options</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {result.saferCareers.map((career, i) => (
            <motion.div
              key={career.title}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="p-4 rounded-lg border border-border hover:border-primary/30 transition-colors"
            >
              <div className="font-medium">{career.title}</div>
              <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                <span className="text-success font-semibold">{career.growth}</span>
                <span>{career.avgSalary}</span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Reskilling Path */}
      <div className="glass-card rounded-xl p-6">
        <div className="flex items-center gap-2 mb-6">
          <BookOpen className="w-5 h-5 text-primary" />
          <h3 className="text-lg font-semibold">Reskilling Path</h3>
        </div>
        <div className="space-y-4">
          {result.reskillPath.map((step, i) => (
            <motion.div
              key={step.week}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.15 }}
              className="flex gap-4"
            >
              <div className="flex flex-col items-center">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold text-primary flex-shrink-0">
                  {i + 1}
                </div>
                {i < result.reskillPath.length - 1 && <div className="w-px flex-1 bg-border mt-2" />}
              </div>
              <div className="pb-6">
                <div className="text-xs font-semibold text-primary mb-1">{step.week}</div>
                <div className="font-medium">{step.topic}</div>
                <div className="text-sm text-muted-foreground mt-1">{step.description}</div>
                <span className="inline-block mt-2 text-xs px-2 py-0.5 rounded-full bg-accent/10 text-accent font-medium">
                  {step.platform}
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      <div className="flex gap-3">
        <Button variant="outline" onClick={() => navigate("/analyze")} className="flex-1">
          <ArrowLeft className="w-4 h-4 mr-2" /> New Analysis
        </Button>
        <Button onClick={() => navigate("/reports")} className="flex-1">
          View All Reports <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </div>
    </motion.div>
  );
};

export default ResultsPage;
