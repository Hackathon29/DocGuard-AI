import { motion } from "framer-motion";
import { Shield, FileText, Search, FileBarChart, CheckCircle } from "lucide-react";

interface ScanningOverlayProps {
  progress: number;
}

export function ScanningOverlay({ progress }: ScanningOverlayProps) {
  const steps = [
    { icon: FileText, title: "Extracting document content..." },
    { icon: Search, title: "Running forensic analysis..." },
    { icon: FileBarChart, title: "Generating explainability report..." },
    { icon: CheckCircle, title: "Finalizing verdict..." },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm">
      <div className="relative flex flex-col items-center max-w-md w-full mx-4 p-8 bg-card border border-border rounded-2xl shadow-2xl overflow-hidden">
        {/* Scan line */}
        <motion.div
          className="absolute left-0 right-0 h-[3px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent opacity-80"
          animate={{ y: ["-100%", "2000%"] }}
          transition={{ repeat: Infinity, duration: 2.5, ease: "linear" }}
          style={{ top: 0 }}
        />

        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 3, ease: "linear" }}
          className="mb-6 text-cyan-500"
        >
          <Shield className="w-16 h-16" />
        </motion.div>

        <h3 className="text-xl font-bold text-foreground mb-2">Analyzing Document</h3>
        <p className="text-sm text-muted-foreground mb-8 text-center">
          DocGuard AI is performing a deep forensic scan
        </p>

        <div className="w-full space-y-4 mb-8">
          {steps.map((step, idx) => {
            const isActive = idx === progress;
            const isCompleted = idx < progress;
            const Icon = step.icon;

            return (
              <div key={idx} className="flex items-center gap-4">
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center border-2 shrink-0 transition-all duration-500
                    ${isCompleted ? "bg-emerald-500 border-emerald-500 text-white" : isActive ? "border-cyan-500 text-cyan-500 bg-cyan-500/10" : "border-border text-muted-foreground"}`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <span
                  className={`text-sm font-medium transition-colors duration-500 ${isActive ? "text-cyan-400 font-semibold" : isCompleted ? "text-emerald-500" : "text-muted-foreground"}`}
                >
                  {step.title}
                </span>
                {isActive && (
                  <motion.span
                    animate={{ opacity: [1, 0, 1] }}
                    transition={{ repeat: Infinity, duration: 1.2 }}
                    className="ml-auto text-cyan-500"
                  >
                    ●
                  </motion.span>
                )}
              </div>
            );
          })}
        </div>

        <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-cyan-500 to-indigo-500"
            initial={{ width: "0%" }}
            animate={{ width: `${Math.min(((progress + 0.5) / 4) * 100, 100)}%` }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          />
        </div>
      </div>
    </div>
  );
}
