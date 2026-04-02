import { motion } from "framer-motion";
import { Shield, ArrowLeft, AlertTriangle, Info } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
  PieChart, Pie,
} from "recharts";
import { MLResponse } from "./Index";

interface ResultsProps {
  mlData: MLResponse;
  onBack: () => void;
}

const riskConfig: Record<number, any> = {
  0: { color: "hsl(153, 45%, 45%)", bg: "bg-sage-light", text: "text-primary", label: "Low Risk" },
  1: { color: "hsl(38, 70%, 55%)", bg: "bg-amber-light", text: "text-accent", label: "Moderate Risk" },
  2: { color: "hsl(0, 65%, 55%)", bg: "bg-destructive/10", text: "text-destructive", label: "High Risk" },
};

export default function Results({ mlData, onBack }: ResultsProps) {
  const config = riskConfig[mlData.risk_label] || riskConfig[0];
  const confidence = Math.round((mlData.probabilities[mlData.risk_label.toString()] || 0) * 100);

  const pieData = [
    { name: "Confidence", value: confidence },
    { name: "Remaining", value: 100 - confidence },
  ];

  let shapCumulative = 0;
  const shapData = Object.entries(mlData.shap_values || {})
    .sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))
    .slice(0, 7)
    .map(([feature, value]) => {
      shapCumulative += value;
      return {
        feature: feature.replace(/_/g, ' '),
        value: Number(value.toFixed(3)),
        cumulative: Number(shapCumulative.toFixed(3))
      };
    });

  const limeData = Object.entries(mlData.lime_weights || {})
    .map(([feature, weight]) => ({
      feature: feature.length > 25 ? feature.substring(0, 25) + '...' : feature,
      weight: Number(weight.toFixed(3))
    }));

  const fadeUp = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="px-8 py-5 flex items-center justify-between border-b border-border">
        <div className="flex items-center gap-2">
          <Shield className="h-6 w-6 text-primary" />
          <span className="font-display font-semibold text-lg text-foreground tracking-tight">MindGuard-XAI</span>
        </div>
        <button onClick={onBack} className="text-sm text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1">
          <ArrowLeft className="h-4 w-4" /> New Assessment
        </button>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-10 space-y-8">
        <motion.div {...fadeUp} transition={{ duration: 0.5 }} className="grid md:grid-cols-2 gap-6">
          <div className="glass-card-strong rounded-2xl p-8 flex flex-col items-center justify-center text-center">
            <p className="text-sm text-muted-foreground mb-3">Overall Risk Level</p>
            <div className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-lg font-semibold ${config.bg} ${config.text}`}>
              <AlertTriangle className="h-5 w-5" />
              {config.label}
            </div>
          </div>

          <div className="glass-card-strong rounded-2xl p-8 flex flex-col items-center justify-center">
            <p className="text-sm text-muted-foreground mb-2">Model Confidence</p>
            <div className="w-36 h-36">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={60}
                    startAngle={90}
                    endAngle={-270}
                    dataKey="value"
                    strokeWidth={0}
                  >
                    <Cell fill={config.color} />
                    <Cell fill="hsl(200, 10%, 92%)" />
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <p className="text-2xl font-bold text-foreground -mt-[5.5rem]">{confidence}%</p>
          </div>
        </motion.div>

        <motion.div {...fadeUp} transition={{ duration: 0.5, delay: 0.15 }}>
          <h2 className="font-display text-xl font-semibold text-foreground mb-1">Global & Local XAI</h2>
          <p className="text-sm text-muted-foreground mb-6">
            These charts explain which factors influenced the model's prediction and by how much.
          </p>

          <div className="grid lg:grid-cols-2 gap-6">
            <div className="glass-card-strong rounded-2xl p-6">
              <h3 className="font-display font-semibold text-foreground mb-1">LIME Feature Weights</h3>
              <p className="text-xs text-muted-foreground mb-4">Local Interpretable Model-Agnostic Explanation</p>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={limeData} layout="vertical" margin={{ left: 20, right: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(200,10%,90%)" />
                    <XAxis type="number" tick={{ fontSize: 11, fill: "hsl(200,10%,50%)" }} />
                    <YAxis type="category" dataKey="feature" tick={{ fontSize: 10, fill: "hsl(200,10%,50%)" }} width={150} />
                    <Tooltip cursor={{fill: 'transparent'}} />
                    <Bar dataKey="weight" radius={[0, 4, 4, 0]}>
                      {limeData.map((entry, i) => (
                        <Cell key={i} fill={entry.weight >= 0 ? "hsl(0, 55%, 58%)" : "hsl(153, 40%, 50%)"} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="glass-card-strong rounded-2xl p-6">
              <h3 className="font-display font-semibold text-foreground mb-1">SHAP Force Plot Approximation</h3>
              <p className="text-xs text-muted-foreground mb-4">SHapley Additive exPlanations (Top Influences)</p>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={shapData} layout="vertical" margin={{ left: 20, right: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(200,10%,90%)" />
                    <XAxis type="number" tick={{ fontSize: 11, fill: "hsl(200,10%,50%)" }} />
                    <YAxis type="category" dataKey="feature" tick={{ fontSize: 10, fill: "hsl(200,10%,50%)" }} width={130} />
                    <Tooltip cursor={{fill: 'transparent'}} />
                    <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                      {shapData.map((entry, i) => (
                        <Cell key={i} fill={entry.value >= 0 ? "hsl(38, 60%, 55%)" : "hsl(153, 40%, 50%)"} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div {...fadeUp} transition={{ duration: 0.5, delay: 0.3 }}
          className="glass-card-strong rounded-2xl p-8"
        >
          <h2 className="font-display text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
            <Info className="h-5 w-5 text-primary" />
            What This Means For You
          </h2>
          <p className="text-foreground leading-relaxed mb-4">
            The XAI charts above break down the complex Black-Box ML decision into plain features. 
            Features pointing Right (Red/Amber) increased your risk score, while items pointing Left (Green) 
            were protective factors that actually decreased it.
          </p>
          <div className="bg-muted rounded-xl p-4 border border-border mt-6">
            <p className="text-sm text-muted-foreground leading-relaxed">
              <strong className="text-foreground">Disclaimer:</strong> This system is strictly for predictive 
              explainability screening and does not constitute a clinical diagnosis.
            </p>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
