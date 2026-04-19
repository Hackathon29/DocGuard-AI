import { CheckCircle2, AlertTriangle, XCircle } from "lucide-react";
import { motion } from "framer-motion";
import type { Verdict } from "@/types";

interface VerdictBadgeProps {
  verdict: Verdict;
  className?: string;
  size?: "sm" | "md" | "lg";
}

export function VerdictBadge({ verdict, className = "", size = "md" }: VerdictBadgeProps) {
  const config: Record<Verdict, { color: string; icon: typeof CheckCircle2; label: string }> = {
    AUTHENTIC: {
      color: "bg-emerald-500/10 text-emerald-600 border-emerald-500/30 dark:text-emerald-400",
      icon: CheckCircle2,
      label: "Authentic",
    },
    SUSPICIOUS: {
      color: "bg-amber-500/10 text-amber-600 border-amber-500/30 dark:text-amber-400",
      icon: AlertTriangle,
      label: "Suspicious",
    },
    FORGED: {
      color: "bg-red-500/10 text-red-600 border-red-500/30 dark:text-red-400",
      icon: XCircle,
      label: "Forged",
    },
  };

  const currentConfig = config[verdict] ?? config.SUSPICIOUS;
  const Icon = currentConfig.icon;

  const sizeClass = size === "lg"
    ? "px-6 py-3 text-base gap-3"
    : size === "sm"
    ? "px-3 py-1.5 text-xs gap-1.5"
    : "px-4 py-2 text-sm gap-2";

  return (
    <motion.div
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      className={`inline-flex items-center rounded-full border font-bold uppercase tracking-wider ${currentConfig.color} ${sizeClass} ${className}`}
    >
      <Icon className={size === "lg" ? "w-6 h-6" : size === "sm" ? "w-3.5 h-3.5" : "w-5 h-5"} />
      {currentConfig.label}
    </motion.div>
  );
}
