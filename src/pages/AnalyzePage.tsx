import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Search, X } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { API_BASE_URL, authorizedFetch } from "@/lib/api";

const experienceOptions = ["0-1 years", "1-3 years", "3-5 years", "5-10 years", "10+ years"];
const JOB_TYPE_OPTIONS = ["Full Time", "Part Time", "Remote", "Internship", "Contract"];

const AnalyzePage: React.FC = () => {
  const navigate = useNavigate();
  const [jobTitle, setJobTitle] = useState("");
  const [city, setCity] = useState("");
  const [experience, setExperience] = useState("");
  const [jobType, setJobType] = useState("");
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [jobSearch, setJobSearch] = useState("");
  const [citySearch, setCitySearch] = useState("");
  const [skillSearch, setSkillSearch] = useState("");
  const [showJobDrop, setShowJobDrop] = useState(false);
  const [showCityDrop, setShowCityDrop] = useState(false);
  const [showSkillDrop, setShowSkillDrop] = useState(false);

  const [jobSuggestions, setJobSuggestions] = useState<string[]>([]);
  const [citySuggestions, setCitySuggestions] = useState<string[]>([]);
  const [skillSuggestions, setSkillSuggestions] = useState<string[]>([]);
  const [jobTypeSuggestions, setJobTypeSuggestions] = useState<string[]>([]);

  const [insights, setInsights] = useState<null | {
    jobDemand: number;
    topSkills: string[];
    similarRoles: string[];
    jobGrowth: number;
  }>(null);
  const [insightsLoading, setInsightsLoading] = useState(false);

  const selectedSkillsSet = useMemo(() => new Set(selectedSkills.map((s) => s.toLowerCase())), [selectedSkills]);
  const filteredSkills = skillSuggestions.filter((s) => !selectedSkillsSet.has(s.toLowerCase()));

  // Debounced job title suggestions
  useEffect(() => {
    const q = jobSearch.trim();
    if (!showJobDrop) return;
    const t = setTimeout(async () => {
      try {
        const data = await authorizedFetch(`/api/recommendations/job-titles?q=${encodeURIComponent(q)}`);
        setJobSuggestions(Array.isArray(data) ? data : []);
      } catch {
        setJobSuggestions([]);
      }
    }, 300);
    return () => clearTimeout(t);
  }, [jobSearch, showJobDrop]);

  // Debounced city suggestions
  useEffect(() => {
    const q = citySearch.trim();
    if (!showCityDrop) return;
    const t = setTimeout(async () => {
      try {
        const data = await authorizedFetch(`/api/recommendations/cities?q=${encodeURIComponent(q)}`);
        setCitySuggestions(Array.isArray(data) ? data : []);
      } catch {
        setCitySuggestions([]);
      }
    }, 300);
    return () => clearTimeout(t);
  }, [citySearch, showCityDrop]);

  // Debounced skill suggestions
  useEffect(() => {
    const q = skillSearch.trim();
    if (!showSkillDrop) return;
    const t = setTimeout(async () => {
      try {
        const data = await authorizedFetch(`/api/recommendations/skills?q=${encodeURIComponent(q)}`);
        setSkillSuggestions(Array.isArray(data) ? data : []);
      } catch {
        setSkillSuggestions([]);
      }
    }, 300);
    return () => clearTimeout(t);
  }, [skillSearch, showSkillDrop]);

  // Job type suggestions for selected role
  useEffect(() => {
    if (!jobTitle) {
      setJobTypeSuggestions([]);
      return;
    }
    const t = setTimeout(async () => {
      try {
        const data = await authorizedFetch(`/api/recommendations/job-types?jobTitle=${encodeURIComponent(jobTitle)}`);
        const arr = Array.isArray(data) ? data : [];
        setJobTypeSuggestions(arr.length > 0 ? arr : JOB_TYPE_OPTIONS);
      } catch {
        setJobTypeSuggestions(JOB_TYPE_OPTIONS);
      }
    }, 300);
    return () => clearTimeout(t);
  }, [jobTitle]);

  // Smart insights (jobDemand, topSkills, growth, similarRoles)
  useEffect(() => {
    if (!jobTitle || !city) {
      setInsights(null);
      return;
    }
    const t = setTimeout(async () => {
      setInsightsLoading(true);
      try {
        const data = await authorizedFetch(
          `/api/recommendations/insights?jobTitle=${encodeURIComponent(jobTitle)}&city=${encodeURIComponent(city)}`
        );
        setInsights(data && typeof data === "object" ? data : null);
      } catch {
        setInsights(null);
      } finally {
        setInsightsLoading(false);
      }
    }, 300);
    return () => clearTimeout(t);
  }, [jobTitle, city]);

  const handleAnalyze = async () => {
    if (!jobTitle || !city || !experience) {
      toast.error("Please fill in Job Title, City, and Experience");
      return;
    }
    setLoading(true);
    try {
      const token = localStorage.getItem("skillsmirage_token");
      const headers: HeadersInit = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch(`${API_BASE_URL}/api/analyze-career`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          jobTitle,
          city,
          jobType,
          experience,
          skills: selectedSkills,
          description,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.message || "Failed to analyze career");
      }

      // Save search history (fire and forget)
      if (token) {
        fetch(`${API_BASE_URL}/api/search`, {
          method: "POST",
          headers,
          body: JSON.stringify({ jobTitle, city }),
        }).catch(() => {});
      }

      const analysisForResults = {
        jobTitle,
        city,
        riskScore: data.riskScore,
        riskLevel: data.riskLevel,
        userSkills: selectedSkills,
        jobType,
        jobDemand: data.jobDemand,
        topSkills: data.topSkills,
        similarRoles: data.similarRoles,
        jobGrowth: data.jobGrowth,
        saferCareerOptions: Array.isArray(data.saferCareers) ? data.saferCareers : [],
        reskillingPath: Array.isArray(data.reskillingPath)
          ? data.reskillingPath.map(
              (s: any) => s?.description || s?.title || String(s || "")
            )
          : [],
        suggestedCareer: Array.isArray(data.saferCareers) && data.saferCareers[0]
          ? (typeof data.saferCareers[0] === "object" ? data.saferCareers[0].title : data.saferCareers[0])
          : undefined,
      };

      navigate("/results", { state: { analysis: analysisForResults, reportId: data.reportId } });
    } catch (err: any) {
      toast.error(err?.message || "Failed to analyze career");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl lg:text-3xl font-bold">Analyze My Career</h1>
        <p className="text-muted-foreground mt-1">Get personalized AI risk assessment and reskilling paths</p>
      </div>

      <div className="glass-card rounded-xl p-6 space-y-5">
        {/* Job Title */}
        <div className="space-y-2 relative">
          <Label>Job Title</Label>
          <div className="relative">
            <input
              value={jobTitle || jobSearch}
              onChange={(e) => { setJobSearch(e.target.value); setJobTitle(""); setShowJobDrop(true); }}
              onFocus={() => setShowJobDrop(true)}
              placeholder="Search job title..."
              className="flex h-11 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          </div>
          {showJobDrop && jobSuggestions.length > 0 && (
            <div className="absolute z-10 w-full mt-1 bg-popover border border-border rounded-lg shadow-lg max-h-48 overflow-y-auto">
              {jobSuggestions.map((j) => (
                <button key={j} onClick={() => { setJobTitle(j); setJobSearch(""); setShowJobDrop(false); }} className="w-full text-left px-3 py-2 text-sm hover:bg-muted transition-colors">{j}</button>
              ))}
            </div>
          )}
        </div>

        {/* City */}
        <div className="space-y-2 relative">
          <Label>City</Label>
          <div className="relative">
            <input
              value={city || citySearch}
              onChange={(e) => { setCitySearch(e.target.value); setCity(""); setShowCityDrop(true); }}
              onFocus={() => setShowCityDrop(true)}
              placeholder="Search city..."
              className="flex h-11 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          </div>
          {showCityDrop && citySuggestions.length > 0 && (
            <div className="absolute z-10 w-full mt-1 bg-popover border border-border rounded-lg shadow-lg max-h-48 overflow-y-auto">
              {citySuggestions.map((c) => (
                <button key={c} onClick={() => { setCity(c); setCitySearch(""); setShowCityDrop(false); }} className="w-full text-left px-3 py-2 text-sm hover:bg-muted transition-colors">{c}</button>
              ))}
            </div>
          )}
        </div>

        {/* Job Type */}
        <div className="space-y-2">
          <Label>Job Type</Label>
          <select
            value={jobType}
            onChange={(e) => setJobType(e.target.value)}
            className="flex h-11 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="">Select job type</option>
            {(jobTypeSuggestions.length > 0 ? jobTypeSuggestions : JOB_TYPE_OPTIONS).map((o) => (
              <option key={o} value={o}>{o}</option>
            ))}
          </select>
        </div>

        {/* Experience */}
        <div className="space-y-2">
          <Label>Years of Experience</Label>
          <select
            value={experience}
            onChange={(e) => setExperience(e.target.value)}
            className="flex h-11 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="">Select experience</option>
            {experienceOptions.map((o) => <option key={o} value={o}>{o}</option>)}
          </select>
        </div>

        {/* Skills */}
        <div className="space-y-2 relative">
          <Label>Skills</Label>
          {selectedSkills.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-2">
              {selectedSkills.map((s) => (
                <span key={s} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium">
                  {s}
                  <button onClick={() => setSelectedSkills((p) => p.filter((x) => x !== s))}><X className="w-3 h-3" /></button>
                </span>
              ))}
            </div>
          )}
          <div className="relative">
            <input
              value={skillSearch}
              onChange={(e) => { setSkillSearch(e.target.value); setShowSkillDrop(true); }}
              onFocus={() => setShowSkillDrop(true)}
              placeholder="Search and add skills..."
              className="flex h-11 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>
          {showSkillDrop && filteredSkills.length > 0 && (
            <div className="absolute z-10 w-full mt-1 bg-popover border border-border rounded-lg shadow-lg max-h-48 overflow-y-auto">
              {filteredSkills.map((s) => (
                <button key={s} onClick={() => { setSelectedSkills((p) => [...p, s]); setSkillSearch(""); setShowSkillDrop(false); }} className="w-full text-left px-3 py-2 text-sm hover:bg-muted transition-colors">{s}</button>
              ))}
            </div>
          )}
        </div>

        {/* Smart insights */}
        <div className="rounded-xl border border-border p-4 bg-muted/20">
          <div className="text-sm font-semibold">Live Market Snapshot</div>
          <div className="text-xs text-muted-foreground mt-1">
            Based on scraped job postings in our database.
          </div>
          {insightsLoading && (
            <div className="text-sm text-muted-foreground mt-3">Loading insights…</div>
          )}
          {!insightsLoading && insights && (
            <div className="mt-3 space-y-3">
              <div className="text-sm">
                <span className="font-medium">{jobTitle}</span> in <span className="font-medium">{city}</span>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="p-3 rounded-lg bg-background border border-border">
                  <div className="text-xs text-muted-foreground">Jobs available</div>
                  <div className="text-lg font-bold">{insights.jobDemand ?? 0}</div>
                </div>
                <div className="p-3 rounded-lg bg-background border border-border">
                  <div className="text-xs text-muted-foreground">30-day growth</div>
                  <div className="text-lg font-bold">{insights.jobGrowth ?? 0}%</div>
                </div>
              </div>
              {Array.isArray(insights.topSkills) && insights.topSkills.length > 0 && (
                <div>
                  <div className="text-xs text-muted-foreground mb-1">Top demanded skills</div>
                  <div className="flex flex-wrap gap-1.5">
                    {insights.topSkills.map((s) => (
                      <span key={s} className="px-2 py-0.5 rounded-md bg-primary/10 text-primary text-xs font-medium">{s}</span>
                    ))}
                  </div>
                </div>
              )}
              {Array.isArray(insights.similarRoles) && insights.similarRoles.length > 0 && (
                <div>
                  <div className="text-xs text-muted-foreground mb-1">Suggested similar roles</div>
                  <div className="flex flex-wrap gap-1.5">
                    {insights.similarRoles.map((r) => (
                      <span key={r} className="px-2 py-0.5 rounded-md bg-accent/10 text-accent text-xs font-medium">{r}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
          {!insightsLoading && !insights && (
            <div className="text-sm text-muted-foreground mt-3">
              Select a job title and city to see live demand and skill insights.
            </div>
          )}
        </div>

        {/* Description */}
        <div className="space-y-2">
          <Label>Work Description <span className="text-muted-foreground text-xs">(100-200 words)</span></Label>
          <Textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe your current work responsibilities..."
            rows={4}
          />
          <div className="text-xs text-muted-foreground text-right">
            {description.split(/\s+/).filter(Boolean).length} / 200 words
          </div>
        </div>

        <Button onClick={handleAnalyze} className="w-full h-12 text-base font-semibold" disabled={loading}>
          {loading ? (
            <div className="flex items-center gap-3">
              <div className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
              Analyzing your career...
            </div>
          ) : (
            <>
              <Search className="w-5 h-5 mr-2" /> Analyze My Career
            </>
          )}
        </Button>
      </div>
    </motion.div>
  );
};

export default AnalyzePage;
