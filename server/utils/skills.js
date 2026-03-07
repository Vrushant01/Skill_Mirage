const SKILL_DEFINITIONS = [
  // Technology skills
  { name: "Python", patterns: ["python"] },
  { name: "Java", patterns: [" java", "java "] },
  { name: "JavaScript", patterns: ["javascript", "js "] },
  { name: "SQL", patterns: [" sql", "sql "] },
  { name: "Machine Learning", patterns: ["machine learning", " ml "] },
  { name: "Deep Learning", patterns: ["deep learning"] },
  { name: "React", patterns: ["react"] },
  { name: "Node.js", patterns: ["node.js", " node "] },
  { name: "AWS", patterns: ["aws", "amazon web services"] },
  { name: "Docker", patterns: ["docker"] },
  { name: "Kubernetes", patterns: ["kubernetes", "k8s"] },
  { name: "Power BI", patterns: ["power bi"] },
  { name: "Tableau", patterns: ["tableau"] },
  { name: "Excel", patterns: ["excel", "ms excel", "microsoft excel"] },

  // Business / marketing / sales
  { name: "Digital Marketing", patterns: ["digital marketing"] },
  { name: "SEO", patterns: ["seo", "search engine optimization"] },
  { name: "SEM", patterns: ["sem", "search engine marketing"] },
  { name: "Google Ads", patterns: ["google ads", "google adwords", "adwords"] },
  { name: "Sales", patterns: [" sales"] },
  { name: "CRM", patterns: ["crm", "customer relationship management"] },
  { name: "Communication", patterns: ["communication skills", "good communication"] },
  { name: "Leadership", patterns: ["leadership", "team lead", "people management"] },

  // Engineering / manufacturing
  { name: "AutoCAD", patterns: ["autocad"] },
  { name: "SolidWorks", patterns: ["solidworks", "solid works"] },
  { name: "Manufacturing", patterns: ["manufacturing", "production engineering"] },

  // Finance
  { name: "Accounting", patterns: ["accounting", "accounts payable", "accounts receivable"] },
  { name: "Financial Analysis", patterns: ["financial analysis", "financial modelling", "financial modeling"] },
  { name: "Taxation", patterns: ["taxation", "tax planning", "income tax"] },

  // Healthcare
  { name: "Patient Care", patterns: ["patient care"] },
  { name: "Clinical Research", patterns: ["clinical research"] },
];

const normalizeText = (value) =>
  typeof value === "string" ? value.toLowerCase() : "";

const extractSkillsFromText = (text) => {
  const haystack = normalizeText(text);
  if (!haystack) return [];

  const found = [];

  for (const def of SKILL_DEFINITIONS) {
    for (const raw of def.patterns) {
      const pattern = raw.toLowerCase().trim();
      if (!pattern) continue;
      if (haystack.includes(pattern)) {
        if (!found.includes(def.name)) {
          found.push(def.name);
        }
        break;
      }
    }
  }

  return found;
};

module.exports = {
  SKILL_DEFINITIONS,
  extractSkillsFromText,
};

