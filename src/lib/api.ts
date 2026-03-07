const rawViteApiBase = import.meta.env.VITE_API_BASE_URL as string | undefined;
const rawViteApiUrl = import.meta.env.VITE_API_URL as string | undefined;

let resolvedBase = rawViteApiBase;

// Support both VITE_API_BASE_URL (host only) and VITE_API_URL (may include /api)
if (!resolvedBase && rawViteApiUrl) {
  let cleaned = rawViteApiUrl.trim().replace(/\/+$/, "");
  if (cleaned.toLowerCase().endsWith("/api")) {
    cleaned = cleaned.slice(0, -4);
  }
  resolvedBase = cleaned;
}

const API_BASE_URL = resolvedBase || "http://localhost:5000";

const getToken = () => {
  try {
    return localStorage.getItem("skillsmirage_token");
  } catch {
    return null;
  }
};

export const authorizedFetch = async (path: string, options: RequestInit = {}) => {
  const url = `${API_BASE_URL}${path}`;
  const headers = new Headers(options.headers || {});

  if (!headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const token = getToken();
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const res = await fetch(url, { ...options, headers });

  if (!res.ok) {
    let message = "Request failed";
    try {
      const data = await res.json();
      if (data?.message) message = data.message;
    } catch {
      // ignore JSON parse errors
    }
    throw new Error(message);
  }

  if (res.status === 204) return null;

  return res.json();
};

export { API_BASE_URL };

