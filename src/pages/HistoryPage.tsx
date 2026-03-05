import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { History, RotateCw, MapPin, Search } from "lucide-react";
import { authorizedFetch } from "@/lib/api";
import { toast } from "sonner";

interface SearchItem {
  _id: string;
  jobTitle: string;
  city: string;
  searchedAt: string;
}

const HistoryPage: React.FC = () => {
  const navigate = useNavigate();
  const [searches, setSearches] = useState<SearchItem[]>([]);

  useEffect(() => {
    const loadHistory = async () => {
      try {
        const data = await authorizedFetch("/api/search");
        setSearches(data || []);
      } catch (err: any) {
        toast.error(err?.message || "Failed to load search history");
      }
    };
    loadHistory();
  }, []);

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div>
        <h1 className="text-2xl lg:text-3xl font-bold">Search History</h1>
        <p className="text-muted-foreground mt-1">Your recent job search queries</p>
      </div>

      {searches.length === 0 ? (
        <div className="glass-card rounded-xl p-12 text-center">
          <History className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No searches yet</h3>
          <p className="text-muted-foreground mb-4">Start analyzing careers to see history here</p>
          <Button onClick={() => navigate("/analyze")}>Analyze My Career</Button>
        </div>
      ) : (
        <div className="space-y-3">
          {searches.map((item, i) => (
            <motion.div
              key={item._id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="glass-card-hover rounded-xl p-4 flex items-center justify-between"
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Search className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <div className="font-medium">{item.jobTitle}</div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <MapPin className="w-3 h-3" /> {item.city} • {new Date(item.searchedAt).toLocaleString()}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm text-muted-foreground">Previous search</span>
                <Button variant="outline" size="sm" onClick={() => navigate("/analyze")}>
                  <RotateCw className="w-3 h-3 mr-1" /> Re-run
                </Button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  );
};

export default HistoryPage;
