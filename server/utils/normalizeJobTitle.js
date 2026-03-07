const ROLE_PREFIXES = [
  "senior",
  "jr",
  "jr.",
  "junior",
  "sr",
  "sr.",
  "associate",
];

const stripBracketed = (s) =>
  String(s || "")
    .replace(/\([^)]*\)/g, " ")
    .replace(/\[[^\]]*\]/g, " ")
    .replace(/\{[^}]*\}/g, " ");

/**
 * Normalize a raw job title into a clean career title.
 *
 * Rules:
 * - remove text inside brackets (), [], {}
 * - remove company/location suffixes like " - Company" or " | Location"
 * - remove trailing " at Company" / "@ Company"
 * - remove prefixes like Senior/Junior/Sr/Jr/Associate (case-insensitive)
 * - collapse whitespace
 */
function normalizeJobTitle(titleRaw) {
  let t = String(titleRaw || "");
  t = stripBracketed(t);

  // Split on " - " or " | " (avoid breaking hyphenated words like "Full-stack")
  t = t.split(/\s[-|]\s/)[0] || t;

  // Remove trailing " at X" or "@ X"
  t = t.replace(/\s+(at|@)\s+.+$/i, " ");

  // If title begins with a generic label before a comma, drop it.
  // Example: "Agent, Customer Service Representative" -> "Customer Service Representative"
  if (t.includes(",")) {
    const parts = t.split(",").map((p) => p.trim()).filter(Boolean);
    const first = (parts[0] || "").toLowerCase();
    const generic = new Set(["agent", "associate", "assistant", "executive", "specialist", "representative"]);
    if (parts.length >= 2 && generic.has(first)) {
      t = parts.slice(1).join(", ");
    }
  }

  // Remove common seniority prefixes (only at start)
  const tokens = t
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  while (tokens.length > 0 && ROLE_PREFIXES.includes(tokens[0].toLowerCase())) {
    tokens.shift();
  }

  t = tokens.join(" ");
  t = t.replace(/\s+/g, " ").trim();

  return t;
}

/**
 * Build a flexible regex for matching title variations.
 * Example: "AI Engineer" -> /AI.*Engineer/i (matches "Senior AI Engineer LLM")
 */
function buildTitleRegex(normalizedTitle) {
  const tokens = String(normalizedTitle || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (tokens.length === 0) return /.^/; // match nothing

  const escapedTokens = tokens.map((tok) => tok.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  return new RegExp(escapedTokens.join(".*"), "i");
}

module.exports = {
  normalizeJobTitle,
  buildTitleRegex,
};

