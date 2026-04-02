import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Mail, Lock, User, ArrowRight } from "lucide-react";

interface AuthCardProps {
  onAuth: () => void;
}

export default function AuthCard({ onAuth }: AuthCardProps) {
  const [isLogin, setIsLogin] = useState(true);

  return (
    <div className="glass-card-strong rounded-2xl p-8 w-full max-w-md">
      <div className="flex gap-1 mb-8 rounded-lg bg-muted p-1">
        <button
          onClick={() => setIsLogin(true)}
          className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all duration-200 ${
            isLogin ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
          }`}
        >
          Sign In
        </button>
        <button
          onClick={() => setIsLogin(false)}
          className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all duration-200 ${
            !isLogin ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
          }`}
        >
          Sign Up
        </button>
      </div>

      <AnimatePresence mode="wait">
        <motion.form
          key={isLogin ? "login" : "signup"}
          initial={{ opacity: 0, x: isLogin ? -20 : 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: isLogin ? 20 : -20 }}
          transition={{ duration: 0.2 }}
          onSubmit={(e) => {
            e.preventDefault();
            onAuth();
          }}
          className="space-y-5"
        >
          {!isLogin && (
            <div className="space-y-2">
              <Label htmlFor="name" className="text-sm text-muted-foreground">Full Name</Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input id="name" placeholder="Dr. Jane Smith" className="pl-10 bg-card/50 border-border" />
              </div>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="email" className="text-sm text-muted-foreground">Email</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input id="email" type="email" placeholder="you@example.com" className="pl-10 bg-card/50 border-border" />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="password" className="text-sm text-muted-foreground">Password</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input id="password" type="password" placeholder="••••••••" className="pl-10 bg-card/50 border-border" />
            </div>
          </div>

          <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground gap-2 h-11">
            {isLogin ? "Sign In" : "Create Account"}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </motion.form>
      </AnimatePresence>
    </div>
  );
}
