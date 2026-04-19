import { useEffect, useState } from "react";
import { useParams } from "wouter";
import { Printer, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { historyStore } from "@/store/historyStore";
import type { AnalysisResult } from "@/types";

const verdictColor: Record<string, string> = {
  AUTHENTIC: "#22c55e",
  SUSPICIOUS: "#eab308",
  FORGED: "#ef4444",
};

export default function Report() {
  const { id } = useParams<{ id: string }>();
  const [result, setResult] = useState<AnalysisResult | null>(null);

  useEffect(() => {
    if (!id) return;
    const stored = historyStore.getResult(id);
    if (stored) {
      setResult(stored);
      document.title = `DocGuard Report — ${stored.documentName}`;
    }
  }, [id]);

  if (!result) {
    return <div className="min-h-screen flex items-center justify-center text-muted-foreground">Report not found.</div>;
  }

  return (
    <div className="min-h-screen bg-white text-gray-900 p-8 max-w-3xl mx-auto">
      {/* Print button (hidden in print) */}
      <div className="print:hidden mb-6 flex justify-end">
        <Button onClick={() => window.print()} className="gap-2">
          <Printer className="w-4 h-4" />
          Print Report
        </Button>
      </div>

      {/* Header */}
      <div className="bg-indigo-600 text-white p-6 rounded-2xl mb-8">
        <div className="flex items-center gap-3 mb-4">
          <Shield className="w-8 h-8" />
          <div>
            <h1 className="text-2xl font-black">DocGuard AI</h1>
            <p className="text-indigo-200 text-sm">Forensic Document Analysis Report</p>
          </div>
        </div>
        <div className="text-sm text-indigo-100">
          <p>Generated: {new Date(result.timestamp).toLocaleString()}</p>
          <p>Reference: {result.id}</p>
        </div>
      </div>

      {/* Document Info */}
      <div className="border border-gray-200 rounded-2xl p-6 mb-6">
        <h2 className="font-bold text-lg mb-4">Document Details</h2>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div><span className="text-gray-500">Document Name</span><p className="font-semibold">{result.documentName}</p></div>
          <div><span className="text-gray-500">Document Type</span><p className="font-semibold">{result.documentType}</p></div>
          <div>
            <span className="text-gray-500">Verdict</span>
            <p className="font-bold text-lg" style={{ color: verdictColor[result.verdict] }}>{result.verdict}</p>
          </div>
          <div>
            <span className="text-gray-500">Risk Score</span>
            <p className="font-black text-2xl" style={{ color: verdictColor[result.verdict] }}>{result.riskScore}/100</p>
          </div>
        </div>
      </div>

      {/* Summary */}
      <div className="border border-gray-200 rounded-2xl p-6 mb-6">
        <h2 className="font-bold text-lg mb-3">Summary</h2>
        <p className="text-sm text-gray-700 leading-relaxed">{result.summary}</p>
      </div>

      {/* Findings */}
      <div className="border border-gray-200 rounded-2xl p-6 mb-6">
        <h2 className="font-bold text-lg mb-4">Forensic Findings ({result.findings.length})</h2>
        {result.findings.length === 0 ? (
          <p className="text-gray-500 text-sm">No specific findings. Document appears authentic.</p>
        ) : (
          <div className="space-y-4">
            {result.findings.map((f, i) => (
              <div key={f.id} className="border-l-4 pl-4 py-1" style={{ borderColor: f.severity === "HIGH" ? "#ef4444" : f.severity === "MEDIUM" ? "#eab308" : "#3b82f6" }}>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-bold text-sm">{i + 1}. {f.category}</span>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full" style={{ background: f.severity === "HIGH" ? "#fef2f2" : f.severity === "MEDIUM" ? "#fefce8" : "#eff6ff", color: f.severity === "HIGH" ? "#dc2626" : f.severity === "MEDIUM" ? "#ca8a04" : "#2563eb" }}>
                    {f.severity}
                  </span>
                </div>
                <p className="text-sm text-gray-700 leading-relaxed">{f.description}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Analysis Steps */}
      <div className="border border-gray-200 rounded-2xl p-6 mb-6">
        <h2 className="font-bold text-lg mb-4">Analysis Timeline</h2>
        <div className="space-y-4">
          {result.analysisSteps.map(step => (
            <div key={step.step} className="flex gap-4">
              <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center text-sm font-bold shrink-0">{step.step}</div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-semibold text-sm">{step.title}</span>
                  <span className="text-xs text-gray-500">({step.confidence}% confidence)</span>
                </div>
                <p className="text-sm text-gray-600 leading-relaxed">{step.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Officer Notes */}
      {result.officerNotes && (
        <div className="border border-gray-200 rounded-2xl p-6 mb-6">
          <h2 className="font-bold text-lg mb-3">Officer Notes</h2>
          <p className="text-sm text-gray-700 leading-relaxed">{result.officerNotes}</p>
        </div>
      )}

      <div className="text-center text-xs text-gray-400 mt-8">
        Generated by DocGuard AI — Forensic Document Analysis Platform
      </div>
    </div>
  );
}
