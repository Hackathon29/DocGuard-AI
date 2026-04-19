import type { Finding } from "@/types";

interface DocumentViewerProps {
  imageBase64?: string;
  findings: Finding[];
  activeFindingId?: number | null;
  onFindingClick?: (id: number) => void;
}

const getBadgeColor = (severity: string) => {
  switch (severity) {
    case "HIGH": return "bg-red-500 text-white";
    case "MEDIUM": return "bg-amber-500 text-white";
    case "LOW": return "bg-blue-500 text-white";
    default: return "bg-gray-500 text-white";
  }
};

const getOverlayStyle = (severity: string): { bg: string; border: string } => {
  switch (severity) {
    case "HIGH": return { bg: "rgba(239,68,68,0.2)", border: "rgba(239,68,68,0.6)" };
    case "MEDIUM": return { bg: "rgba(234,179,8,0.2)", border: "rgba(234,179,8,0.6)" };
    case "LOW": return { bg: "rgba(59,130,246,0.2)", border: "rgba(59,130,246,0.6)" };
    default: return { bg: "rgba(100,100,100,0.2)", border: "rgba(100,100,100,0.4)" };
  }
};

export function DocumentViewer({ imageBase64, findings, activeFindingId, onFindingClick }: DocumentViewerProps) {
  return (
    <div className="relative w-full bg-muted/30 rounded-xl overflow-hidden border border-border">
      {imageBase64 ? (
        <div className="relative">
          <img
            src={`data:image/jpeg;base64,${imageBase64}`}
            alt="Document under analysis"
            className="w-full h-auto object-contain block"
          />
          {findings.map((finding, index) => {
            const isActive = activeFindingId === finding.id;
            const { x, y, width, height } = finding.region;
            const overlay = getOverlayStyle(finding.severity);

            return (
              <div
                key={finding.id}
                id={`overlay-${finding.id}`}
                className={`absolute cursor-pointer transition-all duration-200 border-2 ${isActive ? "ring-2 ring-primary ring-offset-1" : ""}`}
                style={{
                  left: `${x}%`,
                  top: `${y}%`,
                  width: `${width}%`,
                  height: `${height}%`,
                  backgroundColor: overlay.bg,
                  borderColor: overlay.border,
                }}
                onClick={() => onFindingClick?.(finding.id)}
                title={finding.description}
              >
                <span
                  className={`absolute -top-3 -left-3 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shadow-md ${getBadgeColor(finding.severity)} ${isActive ? "scale-110" : ""}`}
                >
                  {index + 1}
                </span>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="flex items-center justify-center h-64 text-muted-foreground">
          <div className="text-center">
            <svg className="w-16 h-16 mx-auto mb-4 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <p className="text-sm">No document preview available</p>
          </div>
        </div>
      )}
    </div>
  );
}
