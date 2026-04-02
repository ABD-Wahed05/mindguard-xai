import { motion } from "framer-motion";
import FloatingOrb from "@/components/FloatingOrb";
import AuthCard from "@/components/AuthCard";
import { Shield } from "lucide-react";

interface LandingProps {
  onAuth: () => void;
}

export default function Landing({ onAuth }: LandingProps) {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="px-8 py-5 flex items-center gap-2">
        <Shield className="h-6 w-6 text-primary" />
        <span className="font-display font-semibold text-lg text-foreground tracking-tight">MindGuard-XAI</span>
      </header>

      <main className="flex-1 flex items-center justify-center px-6 pb-12">
        <div className="max-w-6xl w-full grid lg:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-6"
          >
            <h1 className="font-display text-4xl md:text-5xl font-bold text-foreground leading-tight tracking-tight">
              Mental health screening,{" "}
              <span className="text-primary">explained with clarity.</span>
            </h1>
            <p className="text-muted-foreground text-lg max-w-md leading-relaxed">
              An AI-powered risk assessment tool that provides transparent, explainable insights — because understanding matters.
            </p>

            <div className="h-64 md:h-80 lg:hidden rounded-2xl overflow-hidden">
              <FloatingOrb />
            </div>

            <AuthCard onAuth={onAuth} />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="hidden lg:block h-[500px] rounded-3xl overflow-hidden"
          >
            <FloatingOrb />
          </motion.div>
        </div>
      </main>
    </div>
  );
}
