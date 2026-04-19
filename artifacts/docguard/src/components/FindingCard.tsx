import type { Finding } from "@/types";
import { motion } from "framer-motion";
import {
  Type, Copy, AlignLeft, Hash, Stamp, Cpu,
  ImageIcon, FileText, Calendar, BarChart2, Layers,
  Blend, Shield, SplitSquareVertical, Eraser, AlertCircle,
  IdCard,
} from "lucide-react";

interface FindingCardProps {
  finding: Finding;
  index: number;
  onClick?: () => void;
  isActive?: boolean;
}

const CATEGORY_META: Record<string, { icon: React.ElementType; bg: string; text: string }> = {
  "Font Mismatch":          { icon: Type,                  bg: "bg-orange-500",  text: "text-white" },
  "Kerning Anomaly":        { icon: Type,                  bg: "bg-orange-400",  text: "text-white" },
  "Copy-Paste Artifact":    { icon: Copy,                  bg: "bg-amber-500",   text: "text-white" },
  "Halo Artifact":          { icon: Blend,                 bg: "bg-amber-400",   text: "text-white" },
  "Baseline Misalignment":  { icon: AlignLeft,             bg: "bg-yellow-600",  text: "text-white" },
  "Text Substitution":      { icon: FileText,              bg: "bg-amber-600",   text: "text-white" },
  "Logical Inconsistency":  { icon: Hash,                  bg: "bg-violet-600",  text: "text-white" },
  "Mark Manipulation":      { icon: BarChart2,             bg: "bg-purple-600",  text: "text-white" },
  "Date Format Error":      { icon: Calendar,              bg: "bg-purple-500",  text: "text-white" },
  "Aadhaar Format Error":   { icon: IdCard,                bg: "bg-rose-500",    text: "text-white" },
  "Stamp Forgery":          { icon: Stamp,                 bg: "bg-rose-600",    text: "text-white" },
  "Seal Tampering":         { icon: Shield,                bg: "bg-rose-500",    text: "text-white" },
  "AI-Generated Content":   { icon: Cpu,                   bg: "bg-cyan-600",    text: "text-white" },
  "JPEG Artifact":          { icon: ImageIcon,             bg: "bg-slate-500",   text: "text-white" },
  "Noise Inconsistency":    { icon: Layers,                bg: "bg-slate-400",   text: "text-white" },
  "Watermark Break":        { icon: Layers,                bg: "bg-teal-600",    text: "text-white" },
  "Image Splice":           { icon: SplitSquareVertical,   bg: "bg-red-700",     text: "text-white" },
  "Background Patch":       { icon: Eraser,                bg: "bg-teal-500",    text: "text-white" },
};

const SEVERITY_LEFT: Record<string, string> = {
  HIGH:   "border-l-red-500",
  MEDIUM: "border-l-amber-500",
  LOW:    "border-l-blue-400",
};
const SEVERITY_NUM: Record<string, string> = {
  HIGH:   "bg-red-500 text-white",
  MEDIUM: "bg-amber-500 text-white",
  LOW:    "bg-blue-500 text-white",
};
const SEVERITY_PILL: Record<string, string> = {
  HIGH:   "border-red-400 text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30",
  MEDIUM: "border-amber-400 text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/30",
  LOW:    "border-blue-400 text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/30",
};

function ConfidenceBar({ value }: { value: number }) {
  const color = value >= 80 ? "bg-red-500" : value >= 60 ? "bg-amber-500" : "bg-blue-400";
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
        <motion.div
          className={`h-full rounded-full ${color}`}
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        />
      </div>
      <span className="text-[10px] font-bold tabular-nums text-muted-foreground w-8 text-right">{value}%</span>
    </div>
  );
}

export function FindingCard({ finding, index, onClick, isActive }: FindingCardProps) {
  const meta = CATEGORY_META[finding.category] ?? { icon: AlertCircle, bg: "bg-gray-500", text: "text-white" };
  const Icon = meta.icon;
  const conf = finding.confidence ?? 50;

  return (
    <motion.div
      whileHover={{ y: -1 }}
      className={`rounded-xl border border-l-[3px] transition-all cursor-pointer overflow-hidden
        ${SEVERITY_LEFT[finding.severity] ?? "border-l-gray-400"}
        ${isActive ? "border-primary ring-1 ring-primary bg-primary/5" : "border-border bg-card hover:border-primary/40 hover:shadow-sm"}`}
      onClick={onClick}
      id={`finding-${finding.id}`}
    >
      <div className="p-4 flex items-start gap-3">
        {/* Index number */}
        <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 ${SEVERITY_NUM[finding.severity] ?? "bg-gray-500 text-white"}`}>
          {index + 1}
        </div>

        <div className="flex-1 min-w-0 space-y-2">
          {/* Category + severity */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${meta.bg} ${meta.text}`}>
              <Icon className="w-3 h-3 shrink-0" />
              {finding.category}
            </span>
            <span className={`ml-auto text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${SEVERITY_PILL[finding.severity] ?? ""}`}>
              {finding.severity}
            </span>
          </div>

          {/* Description */}
          <p className="text-sm text-foreground leading-relaxed">{finding.description}</p>

          {/* Confidence bar */}
          <div>
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1 font-semibold">Detection Confidence</p>
            <ConfidenceBar value={conf} />
          </div>
        </div>
      </div>
    </motion.div>
  );
}
