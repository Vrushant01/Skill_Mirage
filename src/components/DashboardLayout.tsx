import React, { useState } from "react";
import { Link, useLocation, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  Search,
  FileText,
  History,
  LogOut,
  Moon,
  Sun,
  Menu,
  X,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { API_BASE_URL } from "@/lib/api";
import AIChatbot from "@/components/AIChatbot";

const navItems = [
  { path: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { path: "/analyze", label: "Analyze", icon: Search },
  { path: "/reports", label: "Reports", icon: FileText },
];

const DashboardLayout: React.FC = () => {
  const { user, logout, theme, toggleTheme } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen flex bg-background">
      {/* Sidebar - Desktop */}
      <aside className="hidden lg:flex w-64 flex-col sidebar-gradient border-r border-sidebar-border fixed inset-y-0 left-0 z-30">
        <div className="p-6 border-b border-sidebar-border">
          <Link to="/dashboard" className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shadow-glow overflow-hidden">
              <img src="/logo.png" alt="Skills Mirage logo" className="w-8 h-8 object-contain" />
            </div>
            <span className="text-lg font-bold text-sidebar-foreground">Skills Mirage</span>
          </Link>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => {
            const active = location.pathname === item.path;
            return (
              <Link key={item.path} to={item.path}>
                <div className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-sm font-medium ${
                  active
                    ? "bg-sidebar-accent text-primary"
                    : "text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent/50"
                }`}>
                  <item.icon className="w-4 h-4" />
                  {item.label}
                  {active && <ChevronRight className="w-3 h-3 ml-auto" />}
                </div>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-sidebar-border space-y-2">
          <button onClick={toggleTheme} className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent/50 transition-all w-full text-sm">
            {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            {theme === "dark" ? "Light Mode" : "Dark Mode"}
          </button>
          <button onClick={logout} className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-destructive/80 hover:text-destructive hover:bg-sidebar-accent/50 transition-all w-full text-sm">
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>

        <button
          type="button"
          onClick={() => navigate("/profile")}
          className="p-4 border-t border-sidebar-border text-left hover:bg-sidebar-accent/50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <Avatar className="h-8 w-8 border border-sidebar-border bg-primary/20">
              {user?.avatar ? (
                <AvatarImage
                  src={
                    user.avatar.startsWith("http")
                      ? user.avatar
                      : `${API_BASE_URL}${user.avatar}`
                  }
                  alt={user.fullName}
                />
              ) : null}
              <AvatarFallback className="text-xs font-bold text-primary bg-primary/10">
                {user?.fullName?.charAt(0) || "U"}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <div className="text-sm font-medium text-sidebar-foreground truncate">
                {user?.fullName || "User"}
              </div>
              <div className="text-xs text-sidebar-foreground/50 truncate">
                {user?.email}
              </div>
            </div>
          </div>
        </button>
      </aside>

      {/* Mobile sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 0.5 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-foreground/50 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
            <motion.aside initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }} transition={{ type: "spring", damping: 25 }} className="fixed inset-y-0 left-0 w-64 sidebar-gradient border-r border-sidebar-border z-50 lg:hidden flex flex-col">
              <div className="p-6 flex items-center justify-between border-b border-sidebar-border">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center overflow-hidden">
                    <img src="/logo.png" alt="Skills Mirage logo" className="w-7 h-7 object-contain" />
                  </div>
                  <span className="text-lg font-bold text-sidebar-foreground">Skills Mirage</span>
                </div>
                <button onClick={() => setSidebarOpen(false)} className="text-sidebar-foreground"><X className="w-5 h-5" /></button>
              </div>
              <nav className="flex-1 p-4 space-y-1">
                {navItems.map((item) => {
                  const active = location.pathname === item.path;
                  return (
                    <Link key={item.path} to={item.path} onClick={() => setSidebarOpen(false)}>
                      <div className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-sm font-medium ${active ? "bg-sidebar-accent text-primary" : "text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent/50"}`}>
                        <item.icon className="w-4 h-4" />
                        {item.label}
                      </div>
                    </Link>
                  );
                })}
              </nav>
              <div className="p-4 border-t border-sidebar-border space-y-2">
                <button onClick={toggleTheme} className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent/50 w-full text-sm">
                  {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                  {theme === "dark" ? "Light Mode" : "Dark Mode"}
                </button>
                <button onClick={logout} className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-destructive/80 hover:text-destructive hover:bg-sidebar-accent/50 w-full text-sm">
                  <LogOut className="w-4 h-4" /> Sign Out
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main content */}
      <div className="flex-1 lg:ml-64">
        {/* Top bar mobile */}
        <header className="lg:hidden sticky top-0 z-20 bg-background/80 backdrop-blur-xl border-b border-border px-4 py-3 flex items-center justify-between">
          <Button variant="ghost" size="icon" onClick={() => setSidebarOpen(true)}>
            <Menu className="w-5 h-5" />
          </Button>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center overflow-hidden">
              <img src="/logo.png" alt="Skills Mirage logo" className="w-7 h-7 object-contain" />
            </div>
            <span className="font-bold">Skills Mirage</span>
          </div>
          <div className="w-9" />
        </header>

        <main className="p-4 lg:p-8 max-w-7xl mx-auto">
          <Outlet />
        </main>
      </div>

      <AIChatbot />
    </div>
  );
};

export default DashboardLayout;
