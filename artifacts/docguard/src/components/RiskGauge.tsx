import { motion } from "framer-motion";

interface RiskGaugeProps {
  score: number;
  className?: string;
}

export function RiskGauge({ score, className = "" }: RiskGaugeProps) {
  const radius = 60;
  const strokeWidth = 12;
  const normalizedRadius = radius - strokeWidth / 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDasharray = `${circumference} ${circumference}`;
  const offset = circumference - (score / 100) * (circumference / 2);

  const getColor = (s: number) => {
    if (s < 30) return "#22c55e";
    if (s < 70) return "#eab308";
    return "#ef4444";
  };

  const color = getColor(score);

  return (
    <div className={`relative flex flex-col items-center justify-center ${className}`}>
      <svg height={radius + strokeWidth} width={radius * 2}>
        <circle
          stroke="#e2e8f0"
          fill="transparent"
          strokeWidth={strokeWidth}
          strokeDasharray={strokeDasharray}
          style={{ strokeDashoffset: circumference / 2 }}
          strokeLinecap="round"
          r={normalizedRadius}
          cx={radius}
          cy={radius}
        />
        <motion.circle
          stroke={color}
          fill="transparent"
          strokeWidth={strokeWidth}
          strokeDasharray={strokeDasharray}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          strokeLinecap="round"
          r={normalizedRadius}
          cx={radius}
          cy={radius}
        />
      </svg>
      <div className="absolute bottom-2 flex flex-col items-center">
        <span className="text-3xl font-black tabular-nums" style={{ color }}>
          {Math.round(score)}
        </span>
        <span className="text-xs text-muted-foreground uppercase tracking-widest font-bold">
          Risk Score
        </span>
      </div>
    </div>
  );
}
