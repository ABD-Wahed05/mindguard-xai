import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Shield, ArrowLeft, ArrowRight, Check } from "lucide-react";

interface AssessmentProps {
  onComplete: (data: Record<string, number>) => void;
  onBack: () => void;
}

const questions = [
  { id: "emotional_exhaustion", label: "Emotional Exhaustion", description: "How emotionally drained do you feel from your daily activities?", type: "slider", min: 0, max: 10 },
  { id: "anxiety_frequency", label: "Anxiety", description: "How frequently do you feel anxious?", type: "segmented", options: ["Never", "Rarely", "Sometimes", "Often", "Always"] },
  { id: "depressive_thoughts", label: "Depressive Thoughts", description: "How often do you experience depressive thoughts?", type: "segmented", options: ["Never", "Rarely", "Sometimes", "Often", "Always"] },
  { id: "sleep_hours_avg", label: "Sleep Hours", description: "Average hours of sleep per night?", type: "slider", min: 0, max: 12 },
  { id: "sleep_quality", label: "Sleep Quality", description: "Rate your overall sleep quality (1-5)", type: "slider", min: 1, max: 5 },
  { id: "insomnia_days_per_week", label: "Insomnia Days", description: "Days per week with insomnia symptoms?", type: "slider", min: 0, max: 7 },
  { id: "work_hours_per_day", label: "Working Hours", description: "Average working hours per day?", type: "slider", min: 0, max: 18 },
  { id: "workload_pressure", label: "Workload Pressure", description: "Perceived workload pressure (1-10)?", type: "slider", min: 1, max: 10 },
  { id: "work_life_balance", label: "Work-Life Balance", description: "How do you rate your work-life balance (1-5)?", type: "slider", min: 1, max: 5 },
  { id: "social_support_score", label: "Social Support", description: "Perceived social support (1-10)?", type: "slider", min: 1, max: 10 },
  { id: "loneliness_score", label: "Loneliness", description: "Self-rated loneliness level (1-10)?", type: "slider", min: 1, max: 10 },
  { id: "physical_activity_days", label: "Physical Activity", description: "Days per week of physical activity?", type: "slider", min: 0, max: 7 },
  { id: "stress_level", label: "Stress Level", description: "Overall perceived stress level (0-10)?", type: "slider", min: 0, max: 10 },
  { id: "motivation_level", label: "Motivation", description: "Self-rated motivation and energy (1-5)?", type: "slider", min: 1, max: 5 },
  { id: "coping_ability", label: "Coping Ability", description: "Perceived ability to cope with stress (1-5)?", type: "slider", min: 1, max: 5 },
];

const segmentedToValue: Record<string, number> = {
  Never: 0,
  Rarely: 1,
  Sometimes: 2,
  Often: 3,
  Always: 4,
};

export default function Assessment({ onComplete, onBack }: AssessmentProps) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [direction, setDirection] = useState(1);
  const q = questions[step];
  const progress = ((step + 1) / questions.length) * 100;

  const getDefVal = (q: any) => q.type === "slider" ? (q.min + Math.floor((q.max - q.min) / 2)) : 0;
  const currentValue = answers[q.id] ?? getDefVal(q);

  const setAnswer = (val: number) => {
    setAnswers((prev) => ({ ...prev, [q.id]: val }));
  };

  const next = () => {
    if (step < questions.length - 1) {
      if (answers[q.id] === undefined) {
        setAnswer(getDefVal(q));
      }
      setDirection(1);
      setStep(step + 1);
    } else {
      // Ensure ALL fields are populated before submitting
      const finalAnswers: Record<string, number> = { ...answers };
      questions.forEach((question) => {
        if (finalAnswers[question.id] === undefined) {
          finalAnswers[question.id] = getDefVal(question);
        }
      });
      // Also update the final question's answer if interacted
      if (answers[q.id] !== undefined) {
        finalAnswers[q.id] = answers[q.id];
      }
      onComplete(finalAnswers);
    }
  };

  const prev = () => {
    if (step > 0) {
      setDirection(-1);
      setStep(step - 1);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="px-8 py-5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Shield className="h-6 w-6 text-primary" />
          <span className="font-display font-semibold text-lg text-foreground tracking-tight">MindGuard-XAI</span>
        </div>
        <button onClick={onBack} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
          Exit Assessment
        </button>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-6 max-w-2xl mx-auto w-full">
        {/* Progress */}
        <div className="w-full mb-2 flex items-center justify-between text-xs text-muted-foreground">
          <span>Question {step + 1} of {questions.length}</span>
          <span>{Math.round(progress)}%</span>
        </div>
        <div className="w-full h-1.5 bg-muted rounded-full mb-10 overflow-hidden">
          <motion.div
            className="h-full bg-primary rounded-full"
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.4, ease: "easeOut" }}
          />
        </div>

        {/* Question */}
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={step}
            custom={direction}
            initial={{ opacity: 0, x: direction * 60 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction * -60 }}
            transition={{ duration: 0.3 }}
            className="w-full glass-card-strong rounded-2xl p-8 md:p-10"
          >
            <p className="text-xs font-medium text-primary uppercase tracking-widest mb-2">{q.label}</p>
            <h2 className="font-display text-xl md:text-2xl font-semibold text-foreground mb-8">{q.description}</h2>

            {q.type === "slider" ? (
              <div className="space-y-4">
                <input
                  type="range"
                  min={q.min}
                  max={q.max}
                  value={currentValue}
                  onChange={(e) => setAnswer(Number(e.target.value))}
                  className="w-full h-2 bg-muted rounded-full appearance-none cursor-pointer accent-primary
                    [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5
                    [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary [&::-webkit-slider-thumb]:shadow-md
                    [&::-webkit-slider-thumb]:cursor-pointer"
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>{q.min} — Low</span>
                  <span className="font-semibold text-foreground text-lg">{currentValue}</span>
                  <span>{q.max} — High</span>
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {q.options!.map((opt) => (
                  <button
                    key={opt}
                    onClick={() => setAnswer(segmentedToValue[opt])}
                    className={`px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 border ${
                      currentValue === segmentedToValue[opt]
                        ? "bg-primary text-primary-foreground border-primary shadow-sm"
                        : "bg-card text-foreground border-border hover:border-primary/40"
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Navigation */}
        <div className="flex gap-3 mt-8 w-full justify-between">
          <Button
            variant="outline"
            onClick={prev}
            disabled={step === 0}
            className="gap-2"
          >
            <ArrowLeft className="h-4 w-4" /> Back
          </Button>
          <Button onClick={next} className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90">
            {step === questions.length - 1 ? (
              <>Complete <Check className="h-4 w-4" /></>
            ) : (
              <>Next <ArrowRight className="h-4 w-4" /></>
            )}
          </Button>
        </div>
      </main>
    </div>
  );
}
