import { useEffect, useRef, useState } from "react";
import { useParams, useLocation } from "wouter";
import { motion } from "framer-motion";
import { Download, FileJson, GitCompareArrows, RefreshCw, History, CheckCircle2, XCircle, AlertTriangle } from "lucide-react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { RiskGauge } from "@/components/RiskGauge";
import { VerdictBadge } from "@/components/VerdictBadge";
import { FindingCard } from "@/components/FindingCard";
import { DocumentViewer } from "@/components/DocumentViewer";
import { historyStore } from "@/store/historyStore";
import type { AnalysisResult } from "@/types";

// Scoring bar for the breakdown panel
function ScoreBar({ label, value, weight, description }: {
  label: string; value: number; weight: number; description: string;
}) {
  const pct = Math.round(value * 100);
  const color = pct < 25 ? "bg-emerald-500" : pct < 55 ? "bg-amber-500" : "bg-red-500";
  const status = pct < 25 ? "PASS" : pct < 55 ? "WARN" : "FAIL";
  const statusColor = pct < 25 ? "text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300"
    : pct < 55 ? "text-amber-600 bg-amber-50 dark:bg-amber-950/30 border-amber-300"
    : "text-red-600 bg-red-50 dark:bg-red-950/30 border-red-300";

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <div>
          <span className="text-sm font-semibold">{label}</span>
          <span className="text-xs text-muted-foreground ml-2">weight {(weight * 100).toFixed(0)}%</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="tabular-nums text-sm font-bold">{value.toFixed(2)}</span>
          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${statusColor}`}>{status}</span>
        </div>
      </div>
      <div className="h-2 bg-muted rounded-full overflow-hidden">
        <motion.div
          className={`h-full rounded-full ${color}`}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        />
      </div>
      <p className="text-xs text-muted-foreground">{description}</p>
    </div>
  );
}

// Step result badge
function StepResult({ step }: { step: { title: string; detail: string; confidence: number } }) {
  const isFail = step.detail.startsWith("FAIL");
  const isWarn = step.detail.startsWith("WARN");
  const Icon = isFail ? XCircle : isWarn ? AlertTriangle : CheckCircle2;
  const color = isFail ? "text-red-500" : isWarn ? "text-amber-500" : "text-emerald-500";
  const bg = isFail ? "border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950/20"
    : isWarn ? "border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/20"
    : "border-emerald-200 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/20";

  return (
    <div className={`flex items-start gap-3 p-3 rounded-xl border ${bg}`}>
      <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${color}`} />
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2 mb-0.5">
          <span className="text-sm font-semibold">{step.title}</span>
          <span className="text-xs text-muted-foreground font-mono shrink-0">{step.confidence}% conf.</span>
        </div>
        <p className="text-xs text-muted-foreground leading-relaxed">{step.detail}</p>
      </div>
    </div>
  );
}

export default function Result() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const { t } = useTranslation();
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [activeFinding, setActiveFinding] = useState<number | null>(null);
  const [officerNotes, setOfficerNotes] = useState("");
  const findingRefs = useRef<Record<number, HTMLDivElement | null>>({});

  useEffect(() => {
    if (!id) return;
    const stored = historyStore.getResult(id);
    if (stored) { setResult(stored); setOfficerNotes(stored.officerNotes || ""); }
  }, [id]);

  useEffect(() => {
    if (result) document.title = `DocGuard AI — ${result.documentName}`;
  }, [result]);

  const handleFindingClick = (findingId: number) => {
    setActiveFinding(findingId);
    findingRefs.current[findingId]?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const handleNotesChange = (notes: string) => {
    setOfficerNotes(notes);
    if (result) historyStore.saveResult({ ...result, officerNotes: notes });
  };

  const handleDownloadJSON = () => {
    if (!result) return;
    const blob = new Blob([JSON.stringify(result, null, 2)], { type: "application/json" });
    const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: `DocGuard_${result.id}.json` });
    a.click(); URL.revokeObjectURL(a.href);
    toast.success("JSON exported!");
  };

  const handleDownloadPDF = async () => {
    if (!result) return;
    try {
      const { default: jsPDF } = await import("jspdf");
      const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      const W = doc.internal.pageSize.getWidth();
      const M = 15;
      let y = 20;

      doc.setFillColor(99, 102, 241);
      doc.rect(0, 0, W, 42, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold"); doc.setFontSize(20);
      doc.text("DocGuard AI — Forensic Report", M, 18);
      doc.setFont("helvetica", "normal"); doc.setFontSize(10);
      doc.text(`Generated: ${new Date(result.timestamp).toLocaleString()}  |  Ref: ${result.id}`, M, 28);

      y = 54;
      doc.setTextColor(30, 41, 59);
      doc.setFont("helvetica", "bold"); doc.setFontSize(13);
      doc.text("Document Details", M, y); y += 7;
      doc.setFont("helvetica", "normal"); doc.setFontSize(11);
      doc.text(`Name: ${result.documentName}`, M, y); y += 6;
      doc.text(`Type: ${result.documentType}`, M, y); y += 6;
      doc.text(`Verdict: ${result.verdict}   Score: ${(result.normalizedScore ?? result.riskScore / 100).toFixed(2)} / 1.00   (${result.riskScore}/100)`, M, y); y += 12;

      if (result.scoringBreakdown) {
        doc.setFont("helvetica", "bold"); doc.setFontSize(13);
        doc.text("Scoring Breakdown", M, y); y += 7;
        doc.setFont("helvetica", "normal"); doc.setFontSize(10);
        const sb = result.scoringBreakdown;
        doc.text(`OCR Logic (60%): ${sb.ocrLogic.toFixed(2)}   ELA / JPEG (20%): ${sb.ela.toFixed(2)}   Noise & Texture (20%): ${sb.noise.toFixed(2)}`, M, y); y += 10;
      }

      doc.setFont("helvetica", "bold"); doc.setFontSize(13);
      doc.text("Summary", M, y); y += 7;
      doc.setFont("helvetica", "normal"); doc.setFontSize(10);
      const sl = doc.splitTextToSize(result.summary, W - M * 2);
      doc.text(sl, M, y); y += sl.length * 5 + 8;

      doc.setFont("helvetica", "bold"); doc.setFontSize(13);
      doc.text(`Findings (${result.findings.length})`, M, y); y += 8;
      result.findings.forEach((f, i) => {
        if (y > 260) { doc.addPage(); y = 20; }
        doc.setFont("helvetica", "bold"); doc.setFontSize(10);
        doc.text(`${i + 1}. [${f.severity}] ${f.category}  — Confidence: ${f.confidence ?? "–"}%`, M, y); y += 5;
        doc.setFont("helvetica", "normal");
        const fl = doc.splitTextToSize(f.description, W - M * 2);
        doc.text(fl, M, y); y += fl.length * 4.5 + 5;
      });

      if (officerNotes.trim()) {
        if (y > 240) { doc.addPage(); y = 20; }
        doc.setFont("helvetica", "bold"); doc.setFontSize(13);
        doc.text("Officer Notes", M, y); y += 7;
        doc.setFont("helvetica", "normal"); doc.setFontSize(10);
        doc.text(doc.splitTextToSize(officerNotes, W - M * 2), M, y);
      }

      doc.save(`DocGuard_Report_${result.id}.pdf`);
      toast.success("PDF report downloaded!");
    } catch { toast.error("Failed to generate PDF."); }
  };

  if (!result) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">Result not found.</p>
          <Button onClick={() => navigate("/upload")}>Upload a Document</Button>
        </div>
      </div>
    );
  }

  const normalizedScore = result.normalizedScore ?? result.riskScore / 100;

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="min-h-screen py-8">
      <div className="container mx-auto px-4 max-w-7xl">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{result.documentName}</h1>
            <p className="text-muted-foreground text-sm mt-1">{new Date(result.timestamp).toLocaleString()} · {result.documentType}</p>
          </div>
          <div className="flex gap-2 flex-wrap">
            <Button variant="outline" size="sm" onClick={() => navigate("/compare")} className="gap-2">
              <GitCompareArrows className="w-4 h-4" />{t("result.compare")}
            </Button>
            <Button variant="outline" size="sm" onClick={() => navigate("/history")} className="gap-2">
              <History className="w-4 h-4" />{t("result.backToHistory")}
            </Button>
            <Button variant="outline" size="sm" onClick={() => navigate("/upload")} className="gap-2">
              <RefreshCw className="w-4 h-4" />{t("result.verifyAnother")}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Left — Document Viewer */}
          <div className="lg:col-span-3 space-y-4">
            <div className="rounded-2xl border border-border bg-card p-4">
              <h2 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider mb-4">Document Preview</h2>
              <DocumentViewer
                findings={result.findings}
                activeFindingId={activeFinding}
                onFindingClick={handleFindingClick}
              />
              {result.findings.length > 0 && (
                <p className="text-xs text-muted-foreground mt-3 text-center">Numbered badges show finding locations</p>
              )}
            </div>

            {/* Findings */}
            <div className="rounded-2xl border border-border bg-card p-4">
              <h2 className="font-semibold mb-4">{t("result.findings")} ({result.findings.length})</h2>
              {result.findings.length === 0 ? (
                <p className="text-muted-foreground text-sm">{t("result.noFindings")}</p>
              ) : (
                <div className="space-y-3">
                  {result.findings.map((finding, i) => (
                    <div key={finding.id} ref={el => (findingRefs.current[finding.id] = el)}>
                      <FindingCard
                        finding={finding} index={i}
                        isActive={activeFinding === finding.id}
                        onClick={() => setActiveFinding(activeFinding === finding.id ? null : finding.id)}
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right — Analysis Panel */}
          <div className="lg:col-span-2 space-y-4">
            {/* Gauge + Verdict */}
            <div className="rounded-2xl border border-border bg-card p-6 flex flex-col items-center gap-4">
              <RiskGauge score={result.riskScore} />
              <VerdictBadge verdict={result.verdict} size="lg" />
              <div className="w-full flex items-center justify-center gap-2 text-sm">
                <span className="text-muted-foreground">Normalised score:</span>
                <span className="font-black text-lg tabular-nums">{normalizedScore.toFixed(2)}</span>
                <span className="text-muted-foreground">/ 1.00</span>
              </div>
              <p className="text-sm text-muted-foreground text-center leading-relaxed">{result.summary}</p>
            </div>

            {/* Scoring Breakdown */}
            {result.scoringBreakdown && (
              <div className="rounded-2xl border border-border bg-card p-4 space-y-4">
                <div>
                  <h2 className="font-semibold text-sm mb-1">Scoring Breakdown</h2>
                  <p className="text-xs text-muted-foreground">Weighted: OCR Logic × 0.6 + ELA × 0.2 + Noise × 0.2</p>
                </div>
                <ScoreBar
                  label="OCR Logic"
                  value={result.scoringBreakdown.ocrLogic}
                  weight={0.6}
                  description="Number totals, date formats, logical consistency"
                />
                <ScoreBar
                  label="ELA / JPEG Analysis"
                  value={result.scoringBreakdown.ela}
                  weight={0.2}
                  description="Re-compressed regions, halos, background patches"
                />
                <ScoreBar
                  label="Noise & Texture"
                  value={result.scoringBreakdown.noise}
                  weight={0.2}
                  description="Font consistency, misalignment, watermark continuity"
                />
                <div className="pt-2 border-t border-border flex items-center justify-between">
                  <span className="text-sm font-semibold">Final weighted score</span>
                  <span className="font-black text-lg tabular-nums">{normalizedScore.toFixed(2)}</span>
                </div>
              </div>
            )}

            {/* Analysis Steps */}
            {result.analysisSteps.length > 0 && (
              <div className="rounded-2xl border border-border bg-card p-4 space-y-3">
                <h2 className="font-semibold text-sm">Analysis Steps</h2>
                {result.analysisSteps.map(step => (
                  <StepResult key={step.step} step={step} />
                ))}
              </div>
            )}

            {/* Officer Notes */}
            <div className="rounded-2xl border border-border bg-card p-4">
              <label className="block text-sm font-semibold mb-3">{t("result.officerNotes")}</label>
              <textarea
                value={officerNotes}
                onChange={e => handleNotesChange(e.target.value)}
                placeholder={t("result.officerNotesPlaceholder")}
                rows={3}
                className="w-full text-sm border border-border rounded-xl px-4 py-3 bg-background resize-none focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <Button onClick={handleDownloadPDF} className="flex-1 gap-2 rounded-xl">
                <Download className="w-4 h-4" />PDF Report
              </Button>
              <Button variant="outline" onClick={handleDownloadJSON} className="flex-1 gap-2 rounded-xl">
                <FileJson className="w-4 h-4" />Export JSON
              </Button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
