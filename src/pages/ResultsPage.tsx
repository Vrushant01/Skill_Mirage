import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { ShieldAlert, ArrowRight, BookOpen, TrendingUp, ArrowLeft, Briefcase, Shield, Wrench, CheckCircle2, Circle, ExternalLink } from "lucide-react";
import { authorizedFetch } from "@/lib/api";

interface SaferCareerOption {
  title: string;
  growth?: number;
  jobDemand?: number;
  riskScore?: number;
  riskLevel?: string;
  topSkills?: string[];
}

interface BackendAnalysis {
  reportId?: string;
  jobTitle: string;
  city: string;
  riskScore: number;
  riskLevel?: string;
  userSkills?: string[];
  saferCareerOptions?: (string | SaferCareerOption)[];
  reskillingPath?: string[];
  suggestedCareer?: string;
}

interface UiCareer {
  title: string;
  growth: string;
  jobDemand?: number;
  riskScore?: number;
  riskLevel?: string;
  topSkills?: string[];
}

interface UiReskillStep {
  week: string;
  topic: string;
  description: string;
  platform: string;
}

interface RoadmapCourse {
  title: string;
  provider: string;
  link: string;
}

interface RoadmapStep {
  step: number;
  skill: string;
  completed: boolean;
  course: RoadmapCourse;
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
  const [analysisRaw, setAnalysisRaw] = useState<BackendAnalysis | null>(null);
  const [selectedCareer, setSelectedCareer] = useState<string>("");
  const [roadmap, setRoadmap] = useState<RoadmapStep[] | null>(null);
  const [roadmapLoading, setRoadmapLoading] = useState(false);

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

  const saferCareers: UiCareer[] = (data.saferCareerOptions || []).map((opt) => {
    if (typeof opt === "object" && opt !== null && "title" in opt) {
      const o = opt as SaferCareerOption;
      return {
        title: o.title,
        growth: o.growth != null ? `+${o.growth}%` : "—",
        jobDemand: o.jobDemand,
        riskScore: o.riskScore,
        riskLevel: o.riskLevel,
        topSkills: o.topSkills,
      };
    }
    return {
      title: String(opt),
      growth: "—",
      jobDemand: undefined,
      riskScore: undefined,
      riskLevel: undefined,
      topSkills: undefined,
    };
  });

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
          growth: "—",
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
          const raw: BackendAnalysis = {
            jobTitle: latest.jobTitle,
            city: latest.city,
            riskScore: latest.riskScore,
            saferCareerOptions: [], // not stored separately
            reskillingPath: latest.reskillingPath || [],
            suggestedCareer: latest.suggestedCareer,
            userSkills: [],
          };
          setAnalysisRaw(raw);
          setResult(toUi(raw));
        }
      } catch {
        // ignore – page will show nothing if it fails
      }
    };

    if (fromState) {
      setAnalysisRaw(fromState);
      setResult(toUi(fromState));
    } else {
      loadFromBackend();
    }
  }, [location.state]);

  useEffect(() => {
    if (!result) return;
    if (selectedCareer) return;
    if (result.saferCareers.length > 0) {
      setSelectedCareer(result.saferCareers[0].title);
    }
  }, [result, selectedCareer]);

  useEffect(() => {
    const run = async () => {
      if (!analysisRaw) return;
      if (!selectedCareer) return;

      setRoadmapLoading(true);
      try {
        const data = await authorizedFetch("/api/reskilling-roadmap", {
          method: "POST",
          body: JSON.stringify({
            targetCareer: selectedCareer,
            userSkills: analysisRaw.userSkills || [],
            city: analysisRaw.city,
          }),
        });
        setRoadmap(Array.isArray((data as any)?.roadmap) ? (data as any).roadmap : []);
      } catch {
        setRoadmap([]);
      } finally {
        setRoadmapLoading(false);
      }
    };
    run();
  }, [analysisRaw, selectedCareer]);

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
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {result.saferCareers.map((career, i) => (
            <motion.div
              key={career.title}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              onClick={() => setSelectedCareer(career.title)}
              className={`p-4 rounded-lg border transition-colors space-y-3 cursor-pointer ${
                selectedCareer === career.title
                  ? "border-primary/60 bg-primary/5"
                  : "border-border hover:border-primary/30"
              }`}
            >
              <div className="font-semibold text-base">{career.title}</div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                {career.growth && career.growth !== "—" && (
                  <span className="flex items-center gap-1 text-success font-medium">
                    <TrendingUp className="w-3.5 h-3.5" /> Growth {career.growth}
                  </span>
                )}
                {career.jobDemand != null && (
                  <span className="flex items-center gap-1">
                    <Briefcase className="w-3.5 h-3.5" /> {career.jobDemand} jobs
                  </span>
                )}
                {career.riskScore != null && (
                  <span className={`flex items-center gap-1 font-medium ${getRiskColor(career.riskLevel || "")}`}>
                    <Shield className="w-3.5 h-3.5" /> Risk {career.riskScore} ({career.riskLevel || "—"})
                  </span>
                )}
              </div>
              {career.topSkills && career.topSkills.length > 0 && (
                <div className="pt-2 border-t border-border/60">
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1.5">
                    <Wrench className="w-3.5 h-3.5" /> Top skills
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {career.topSkills.slice(0, 5).map((skill) => (
                      <span
                        key={skill}
                        className="px-2 py-0.5 rounded-md bg-primary/10 text-primary text-xs font-medium"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </div>

      {/* Reskilling Path */}
      <div className="glass-card rounded-xl p-6">
        <div className="flex items-center gap-2 mb-6">
          <BookOpen className="w-5 h-5 text-primary" />
          <div>
            <h3 className="text-lg font-semibold">Reskilling Roadmap</h3>
            {selectedCareer && (
              <div className="text-xs text-muted-foreground mt-0.5">
                Target: <span className="font-medium text-foreground">{selectedCareer}</span>
              </div>
            )}
          </div>
        </div>
        {roadmapLoading && (
          <div className="text-sm text-muted-foreground">Building your personalized roadmap…</div>
        )}

        {!roadmapLoading && roadmap && roadmap.length > 0 && (
          <div className="space-y-3">
            {roadmap.map((step) => (
              <div key={`${step.step}-${step.skill}`} className="flex gap-3 p-3 rounded-lg border border-border/70">
                <div className="pt-0.5">
                  {step.completed ? (
                    <CheckCircle2 className="w-5 h-5 text-success" />
                  ) : (
                    <Circle className="w-5 h-5 text-muted-foreground" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-3">
                    <div className="font-medium truncate">
                      Step {step.step}: {step.skill}
                    </div>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                        step.completed ? "bg-success/10 text-success" : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {step.completed ? "Completed" : "To learn"}
                    </span>
                  </div>

                  <div className="mt-2 text-sm text-muted-foreground">
                    <span className="font-medium text-foreground">{step.course.provider}</span>{" "}
                    — {step.course.title}
                  </div>
                  <a
                    href={step.course.link}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 mt-1 text-sm text-primary hover:underline"
                  >
                    Open course <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}

        {!roadmapLoading && roadmap && roadmap.length === 0 && (
          <div className="text-sm text-muted-foreground">
            Couldn’t generate a roadmap right now. Please try another target career.
          </div>
        )}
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
