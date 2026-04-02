import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Landing from "./Landing";
import Assessment from "./Assessment";
import Results from "./Results";

export type MLResponse = {
  risk_label: number;
  probabilities: Record<string, number>;
  shap_values: Record<string, number>;
  lime_weights: Record<string, number>;
};

type View = "landing" | "assessment" | "loading" | "results";

export default function Index() {
  const [view, setView] = useState<View>("landing");
  const [mlData, setMlData] = useState<MLResponse | null>(null);

  const handleSubmit = async (data: Record<string, number>) => {
    setView("loading");
    try {
      const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8006";
      const res = await fetch(`${API_BASE}/api/v1/survey/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ features: data })
      });
      
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.detail || "Server error occurred");
      }
      
      setMlData(json);
      setView("results");
    } catch (err) {
      console.error(err);
      setView("landing"); // Fallback on hard failure
    }
  };

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={view}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
      >
        {view === "landing" && <Landing onAuth={() => setView("assessment")} />}
        {view === "assessment" && (
          <Assessment
            onComplete={handleSubmit}
            onBack={() => setView("landing")}
          />
        )}
        {view === "loading" && (
          <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
             <div className="flex flex-col items-center gap-4">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                <p className="font-display animate-pulse">Running XAI Explanations...</p>
             </div>
          </div>
        )}
        {view === "results" && mlData && (
          <Results mlData={mlData} onBack={() => { setView("landing"); setMlData(null); }} />
        )}
      </motion.div>
    </AnimatePresence>
  );
}
