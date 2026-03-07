import React, { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Eye, EyeOff, ArrowRight, Chrome } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { GoogleLogin } from "@react-oauth/google";
import { API_BASE_URL } from "@/lib/api";

type PlatformStats = {
  totalJobs: number;
  skillsTracked: number;
  accuracy: number;
};

const formatCount = (value: number): string => {
  if (!Number.isFinite(value)) return "0";
  if (value >= 1_000_000) {
    const v = (value / 1_000_000).toFixed(1).replace(/\.0$/, "");
    return `${v}M+`;
  }
  if (value >= 1_000) {
    const v = (value / 1_000).toFixed(1).replace(/\.0$/, "");
    return `${v}K+`;
  }
  return value.toLocaleString();
};

const LoginPage: React.FC = () => {
  const { login, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState<PlatformStats>({
    totalJobs: 0,
    skillsTracked: 0,
    accuracy: 0,
  });
  const [statsLoading, setStatsLoading] = useState(true);

  const googleLoginRef = useRef<HTMLDivElement | null>(null);

  const handleGoogleButtonClick = () => {
    const root = googleLoginRef.current;
    if (!root) return;
    const nativeButton = root.querySelector("div[role='button'], button") as HTMLElement | null;
    nativeButton?.click();
  };

  useEffect(() => {
    let cancelled = false;

    const loadStats = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/analytics/platform-stats`);
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          // eslint-disable-next-line no-console
          console.error("[landing-stats] Failed to load platform stats:", data?.message);
          return;
        }
        if (!cancelled) {
          setStats({
            totalJobs: Number(data.totalJobs) || 0,
            skillsTracked: Number(data.skillsTracked) || 0,
            accuracy: Number(data.accuracy) || 0,
          });
        }
      } catch (err: any) {
        // eslint-disable-next-line no-console
        console.error("[landing-stats] Error loading platform stats:", err?.message || err);
      } finally {
        if (!cancelled) {
          setStatsLoading(false);
        }
      }
    };

    loadStats();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error("Please fill in all fields");
      return;
    }
    setLoading(true);
    try {
      await login(email, password);
      toast.success("Welcome back!");
      navigate("/dashboard");
    } catch {
      toast.error("Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-background">
      {/* Left Panel */}
      <div className="hidden lg:flex lg:w-1/2 sidebar-gradient items-center justify-center p-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-20 w-72 h-72 bg-primary rounded-full blur-[120px]" />
          <div className="absolute bottom-20 right-20 w-96 h-96 bg-accent rounded-full blur-[150px]" />
        </div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="relative z-10 text-center max-w-md"
        >
          <div className="flex items-center justify-center gap-3 mb-8">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shadow-glow overflow-hidden">
              <img src="/logo.png" alt="Skills Mirage logo" className="w-10 h-10 object-contain" />
            </div>
            <h1 className="text-3xl font-bold text-sidebar-foreground">Skills Mirage</h1>
          </div>
          <h2 className="text-xl font-semibold text-sidebar-foreground/90 mb-4">
            Workforce Intelligence Platform
          </h2>
          <p className="text-sidebar-foreground/60 leading-relaxed">
            Understand your AI automation risk and discover future-proof skills using job market intelligence.
          </p>
          <div className="mt-12 grid grid-cols-3 gap-4">
            {["Jobs Analyzed", "Skills Tracked", "Accuracy"].map((label, i) => {
              const values: (string | number)[] = [
                stats.totalJobs ? formatCount(stats.totalJobs) : statsLoading ? "…" : "0",
                stats.skillsTracked ? formatCount(stats.skillsTracked) : statsLoading ? "…" : "0",
                stats.accuracy ? `${stats.accuracy}%` : statsLoading ? "…" : "—",
              ];

              return (
                <div
                  key={label}
                  className="glass-card rounded-xl p-4 bg-sidebar-accent/50 border-sidebar-border"
                >
                  <div className="text-2xl font-bold text-primary">{values[i]}</div>
                  <div className="text-xs text-sidebar-foreground/50 mt-1">{label}</div>
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>

      {/* Right Panel */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12">
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="w-full max-w-md"
        >
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center overflow-hidden">
              <img src="/logo.png" alt="Skills Mirage logo" className="w-7 h-7 object-contain" />
            </div>
            <span className="text-xl font-bold">Skills Mirage</span>
          </div>

          <h2 className="text-2xl font-bold mb-1">Welcome back</h2>
          <p className="text-muted-foreground mb-8">Sign in to your account</p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-11"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-11 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex justify-end">
              <Link to="/forgot-password" className="text-sm text-primary hover:underline">
                Forgot Password?
              </Link>
            </div>

            <Button type="submit" className="w-full h-11 font-semibold" disabled={loading}>
              {loading ? (
                <div className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
              ) : (
                <>
                  Sign In <ArrowRight className="w-4 h-4 ml-2" />
                </>
              )}
            </Button>

            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-2 text-muted-foreground">or</span>
              </div>
            </div>

            <div className="w-full">
              <button
                type="button"
                onClick={handleGoogleButtonClick}
                className="w-full h-11 flex items-center justify-center gap-2 rounded-md border border-border bg-background hover:bg-accent transition-colors shadow-sm"
              >
                <Chrome className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium text-foreground">
                  Continue with Google
                </span>
              </button>

              <div
                ref={googleLoginRef}
                className="mt-3 h-0 overflow-hidden opacity-0 pointer-events-none"
              >
                <GoogleLogin
                  onSuccess={async (credentialResponse) => {
                    try {
                      const cred = credentialResponse.credential;
                      if (!cred) throw new Error("Missing Google credential");
                      await loginWithGoogle(cred);
                      toast.success("Signed in with Google");
                      navigate("/dashboard");
                    } catch (err: any) {
                      toast.error(err?.message || "Google login failed");
                    }
                  }}
                  onError={() => toast.error("Google login failed")}
                />
              </div>
            </div>
          </form>

          <p className="text-center text-sm text-muted-foreground mt-8">
            Don't have an account?{" "}
            <Link to="/register" className="text-primary font-medium hover:underline">
              Create Account
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default LoginPage;
