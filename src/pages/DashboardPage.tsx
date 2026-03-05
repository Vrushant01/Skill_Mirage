import React, { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TrendingUp, Brain, ShieldAlert } from "lucide-react";
import { motion } from "framer-motion";
import HiringTrendsTab from "@/components/dashboard/HiringTrendsTab";
import SkillsIntelligenceTab from "@/components/dashboard/SkillsIntelligenceTab";
import AIVulnerabilityTab from "@/components/dashboard/AIVulnerabilityTab";

const DashboardPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState("hiring");

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div>
        <h1 className="text-2xl lg:text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Workforce intelligence at your fingertips</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full max-w-xl grid-cols-3 h-12">
          <TabsTrigger value="hiring" className="flex items-center gap-2 text-sm">
            <TrendingUp className="w-4 h-4" /> Hiring Trends
          </TabsTrigger>
          <TabsTrigger value="skills" className="flex items-center gap-2 text-sm">
            <Brain className="w-4 h-4" /> Skills Intel
          </TabsTrigger>
          <TabsTrigger value="vulnerability" className="flex items-center gap-2 text-sm">
            <ShieldAlert className="w-4 h-4" /> AI Vulnerability
          </TabsTrigger>
        </TabsList>

        <TabsContent value="hiring"><HiringTrendsTab /></TabsContent>
        <TabsContent value="skills"><SkillsIntelligenceTab /></TabsContent>
        <TabsContent value="vulnerability"><AIVulnerabilityTab /></TabsContent>
      </Tabs>
    </motion.div>
  );
};

export default DashboardPage;
