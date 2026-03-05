import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { jobTitles, cities, skillsList } from "@/lib/mock-data";
import { Search, X } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { API_BASE_URL } from "@/lib/api";

const experienceOptions = ["0-1 years", "1-3 years", "3-5 years", "5-10 years", "10+ years"];

const AnalyzePage: React.FC = () => {
  const navigate = useNavigate();
  const [jobTitle, setJobTitle] = useState("");
  const [city, setCity] = useState("");
  const [experience, setExperience] = useState("");
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [jobSearch, setJobSearch] = useState("");
  const [citySearch, setCitySearch] = useState("");
  const [skillSearch, setSkillSearch] = useState("");
  const [showJobDrop, setShowJobDrop] = useState(false);
  const [showCityDrop, setShowCityDrop] = useState(false);
  const [showSkillDrop, setShowSkillDrop] = useState(false);

  const filteredJobs = jobTitles.filter((j) => j.toLowerCase().includes(jobSearch.toLowerCase()));
  const filteredCities = cities.filter((c) => c.toLowerCase().includes(citySearch.toLowerCase()));
  const filteredSkills = skillsList.filter((s) => s.toLowerCase().includes(skillSearch.toLowerCase()) && !selectedSkills.includes(s));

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

      const res = await fetch(`${API_BASE_URL}/api/analyze`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          jobTitle,
          city,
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

      navigate("/results", { state: { analysis: data } });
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
          {showJobDrop && filteredJobs.length > 0 && (
            <div className="absolute z-10 w-full mt-1 bg-popover border border-border rounded-lg shadow-lg max-h-48 overflow-y-auto">
              {filteredJobs.map((j) => (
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
          {showCityDrop && filteredCities.length > 0 && (
            <div className="absolute z-10 w-full mt-1 bg-popover border border-border rounded-lg shadow-lg max-h-48 overflow-y-auto">
              {filteredCities.map((c) => (
                <button key={c} onClick={() => { setCity(c); setCitySearch(""); setShowCityDrop(false); }} className="w-full text-left px-3 py-2 text-sm hover:bg-muted transition-colors">{c}</button>
              ))}
            </div>
          )}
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
