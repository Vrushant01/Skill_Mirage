// Mock data for Skills Mirage

export const hiringTrendsByCity = [
  { month: "Jan", Bangalore: 4200, Pune: 2800, Mumbai: 3600, Delhi: 3100, Hyderabad: 3400, Chennai: 2200 },
  { month: "Feb", Bangalore: 4500, Pune: 2600, Mumbai: 3800, Delhi: 3300, Hyderabad: 3600, Chennai: 2400 },
  { month: "Mar", Bangalore: 4800, Pune: 3000, Mumbai: 3500, Delhi: 3500, Hyderabad: 3800, Chennai: 2600 },
  { month: "Apr", Bangalore: 5100, Pune: 3200, Mumbai: 3900, Delhi: 3200, Hyderabad: 4000, Chennai: 2800 },
  { month: "May", Bangalore: 5400, Pune: 3400, Mumbai: 4100, Delhi: 3600, Hyderabad: 4200, Chennai: 3000 },
  { month: "Jun", Bangalore: 5800, Pune: 3600, Mumbai: 4300, Delhi: 3800, Hyderabad: 4500, Chennai: 3200 },
  { month: "Jul", Bangalore: 5600, Pune: 3800, Mumbai: 4500, Delhi: 4000, Hyderabad: 4300, Chennai: 3400 },
  { month: "Aug", Bangalore: 6000, Pune: 4000, Mumbai: 4200, Delhi: 4200, Hyderabad: 4600, Chennai: 3500 },
  { month: "Sep", Bangalore: 6200, Pune: 4200, Mumbai: 4600, Delhi: 4100, Hyderabad: 4800, Chennai: 3700 },
  { month: "Oct", Bangalore: 6500, Pune: 4400, Mumbai: 4800, Delhi: 4400, Hyderabad: 5000, Chennai: 3900 },
  { month: "Nov", Bangalore: 6800, Pune: 4600, Mumbai: 5000, Delhi: 4600, Hyderabad: 5200, Chennai: 4100 },
  { month: "Dec", Bangalore: 7100, Pune: 4800, Mumbai: 5200, Delhi: 4800, Hyderabad: 5400, Chennai: 4300 },
];

export const hiringTrendsByIndustry = [
  { month: "Jan", IT: 8200, Healthcare: 3200, Finance: 4100, Manufacturing: 2800, Retail: 1900, Education: 1500 },
  { month: "Feb", IT: 8500, Healthcare: 3400, Finance: 4300, Manufacturing: 2700, Retail: 2000, Education: 1600 },
  { month: "Mar", IT: 9000, Healthcare: 3600, Finance: 4500, Manufacturing: 2900, Retail: 2100, Education: 1700 },
  { month: "Apr", IT: 9400, Healthcare: 3800, Finance: 4200, Manufacturing: 3000, Retail: 2200, Education: 1800 },
  { month: "May", IT: 9800, Healthcare: 4000, Finance: 4600, Manufacturing: 3100, Retail: 2300, Education: 1900 },
  { month: "Jun", IT: 10200, Healthcare: 4200, Finance: 4800, Manufacturing: 3200, Retail: 2400, Education: 2000 },
  { month: "Jul", IT: 10600, Healthcare: 4400, Finance: 5000, Manufacturing: 3300, Retail: 2500, Education: 2100 },
  { month: "Aug", IT: 11000, Healthcare: 4600, Finance: 5200, Manufacturing: 3400, Retail: 2600, Education: 2200 },
  { month: "Sep", IT: 11400, Healthcare: 4800, Finance: 5400, Manufacturing: 3500, Retail: 2700, Education: 2300 },
  { month: "Oct", IT: 11800, Healthcare: 5000, Finance: 5600, Manufacturing: 3600, Retail: 2800, Education: 2400 },
  { month: "Nov", IT: 12200, Healthcare: 5200, Finance: 5800, Manufacturing: 3700, Retail: 2900, Education: 2500 },
  { month: "Dec", IT: 12600, Healthcare: 5400, Finance: 6000, Manufacturing: 3800, Retail: 3000, Education: 2600 },
];

export const risingSkills = [
  { name: "Python", demand: 94, growth: "+32%", category: "Programming" },
  { name: "AI/ML Tools", demand: 91, growth: "+45%", category: "AI" },
  { name: "Machine Learning", demand: 88, growth: "+38%", category: "AI" },
  { name: "Data Analytics", demand: 86, growth: "+28%", category: "Analytics" },
  { name: "Cloud Computing", demand: 84, growth: "+25%", category: "Infrastructure" },
  { name: "Cybersecurity", demand: 82, growth: "+22%", category: "Security" },
  { name: "React/Next.js", demand: 80, growth: "+20%", category: "Frontend" },
  { name: "DevOps", demand: 78, growth: "+18%", category: "Infrastructure" },
];

export const decliningSkills = [
  { name: "Data Entry", demand: 22, decline: "-45%", category: "Admin" },
  { name: "Voice Support", demand: 28, decline: "-38%", category: "BPO" },
  { name: "Manual Testing", demand: 32, decline: "-30%", category: "QA" },
  { name: "Basic Excel", demand: 35, decline: "-25%", category: "Admin" },
  { name: "Telemarketing", demand: 18, decline: "-52%", category: "Sales" },
  { name: "Typist", demand: 12, decline: "-60%", category: "Admin" },
];

export const aiVulnerabilityIndex = [
  { role: "BPO Voice Agent", risk: 87, trend: "rising", category: "BPO" },
  { role: "Data Entry Operator", risk: 74, trend: "rising", category: "Admin" },
  { role: "Telemarketer", risk: 82, trend: "rising", category: "Sales" },
  { role: "Basic Accounting", risk: 65, trend: "stable", category: "Finance" },
  { role: "Content Writer", risk: 58, trend: "rising", category: "Content" },
  { role: "Data Analyst", risk: 18, trend: "falling", category: "Analytics" },
  { role: "Software Engineer", risk: 22, trend: "stable", category: "IT" },
  { role: "UX Designer", risk: 25, trend: "stable", category: "Design" },
  { role: "Product Manager", risk: 15, trend: "falling", category: "Management" },
  { role: "Cybersecurity Analyst", risk: 12, trend: "falling", category: "Security" },
];

export const jobTitles = [
  "Software Engineer", "Data Analyst", "BPO Executive", "Data Entry Operator",
  "Content Writer", "Digital Marketer", "UX Designer", "Product Manager",
  "DevOps Engineer", "Machine Learning Engineer", "Cybersecurity Analyst",
  "Full Stack Developer", "Business Analyst", "Quality Analyst", "HR Manager",
  "Accountant", "Sales Executive", "Customer Support", "Graphic Designer",
  "Video Editor", "Social Media Manager", "Cloud Architect",
];

export const cities = [
  "Bangalore", "Mumbai", "Delhi", "Hyderabad", "Pune", "Chennai",
  "Kolkata", "Ahmedabad", "Jaipur", "Lucknow", "Noida", "Gurugram",
  "Chandigarh", "Indore", "Kochi", "Coimbatore", "Visakhapatnam",
];

export const skillsList = [
  "Python", "JavaScript", "React", "Node.js", "SQL", "Machine Learning",
  "Data Analytics", "Excel", "Power BI", "Tableau", "AWS", "Azure",
  "Docker", "Kubernetes", "Git", "Java", "TypeScript", "Next.js",
  "MongoDB", "PostgreSQL", "TensorFlow", "PyTorch", "NLP", "Computer Vision",
  "Figma", "Adobe Photoshop", "Communication", "Leadership", "Project Management",
];

export const mockCareerReports = [
  {
    id: "1",
    date: "2026-03-01",
    jobTitle: "BPO Voice Agent",
    city: "Pune",
    riskScore: 87,
    riskLevel: "HIGH" as const,
    suggestedCareer: "AI Content Reviewer",
    skills: ["Communication", "English"],
  },
  {
    id: "2",
    date: "2026-02-20",
    jobTitle: "Data Entry Operator",
    city: "Mumbai",
    riskScore: 74,
    riskLevel: "HIGH" as const,
    suggestedCareer: "Data Analyst",
    skills: ["Excel", "Typing"],
  },
  {
    id: "3",
    date: "2026-02-15",
    jobTitle: "Software Engineer",
    city: "Bangalore",
    riskScore: 22,
    riskLevel: "LOW" as const,
    suggestedCareer: "ML Engineer",
    skills: ["Python", "React", "Node.js"],
  },
];

export const mockSearchHistory = [
  { id: "1", query: "Data Analyst", city: "Bangalore", date: "2026-03-04", results: 342 },
  { id: "2", query: "BPO Executive", city: "Pune", date: "2026-03-03", results: 128 },
  { id: "3", query: "Software Engineer", city: "Hyderabad", date: "2026-03-02", results: 567 },
  { id: "4", query: "Content Writer", city: "Mumbai", date: "2026-03-01", results: 89 },
  { id: "5", query: "Digital Marketer", city: "Delhi", date: "2026-02-28", results: 213 },
];

export const mockAnalysisResult = {
  riskScore: 74,
  riskLevel: "HIGH" as const,
  explanation: [
    "Hiring decline detected in your job category over the past 6 months",
    "Automation risk rising with 3 major AI tools replacing core tasks",
    "67% of similar roles have been restructured in tier-1 cities",
  ],
  saferCareers: [
    { title: "Data Analyst", growth: "+28%", avgSalary: "₹8.5 LPA" },
    { title: "AI Content Reviewer", growth: "+45%", avgSalary: "₹6.2 LPA" },
    { title: "Digital Marketing Specialist", growth: "+22%", avgSalary: "₹7.8 LPA" },
    { title: "Product Analyst", growth: "+30%", avgSalary: "₹9.2 LPA" },
  ],
  reskillPath: [
    { week: "Week 1–2", topic: "Data Fundamentals", platform: "NPTEL", description: "Understanding data types, structures, and basic statistics" },
    { week: "Week 3–4", topic: "Python Basics", platform: "SWAYAM", description: "Variables, loops, functions, and libraries like Pandas" },
    { week: "Week 5–6", topic: "Data Visualization", platform: "NPTEL", description: "Matplotlib, Seaborn, and dashboard creation" },
    { week: "Week 7–8", topic: "SQL & Projects", platform: "SWAYAM", description: "Database queries, joins, and real-world project work" },
  ],
};

export const mockUserProfile = {
  fullName: "Arjun Mehta",
  username: "arjun_mehta",
  email: "arjun@example.com",
  city: "Bangalore",
  jobTitle: "Data Entry Operator",
  experience: "3 years",
  skills: ["Excel", "Typing", "Data Management", "MS Office"],
  avatar: "",
};

export const chatbotResponses: Record<string, string> = {
  default: "I'm your Career AI Assistant! I can help you understand your AI risk score, suggest safer careers, provide job market statistics, and recommend learning paths. How can I help you today?",
  risk: "Your AI Risk Score indicates how likely your current role is to be automated. A score above 70 means **HIGH RISK** — you should consider upskilling. Scores below 30 are **LOW RISK**, meaning your role is relatively safe from automation.",
  careers: "Based on market trends, here are some **future-proof careers**:\n\n1. **Data Analyst** — Growing 28% YoY\n2. **AI Content Reviewer** — New role, high demand\n3. **Cybersecurity Analyst** — Critical and hard to automate\n4. **Product Manager** — Requires human judgment",
  skills: "The top skills in demand right now:\n\n🔥 **Python** — 94% demand\n🔥 **AI/ML Tools** — 91% demand\n🔥 **Cloud Computing** — 84% demand\n🔥 **Data Analytics** — 86% demand",
  learning: "Here's a recommended learning path:\n\n📚 **Week 1-2**: Data Fundamentals (NPTEL)\n📚 **Week 3-4**: Python Basics (SWAYAM)\n📚 **Week 5-6**: Data Visualization\n📚 **Week 7-8**: SQL & Projects",
};
