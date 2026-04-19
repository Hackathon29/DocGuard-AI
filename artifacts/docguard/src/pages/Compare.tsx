import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useDropzone } from "react-dropzone";
import { Upload, File, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { RiskGauge } from "@/components/RiskGauge";
import { VerdictBadge } from "@/components/VerdictBadge";
import { ScanningOverlay } from "@/components/ScanningOverlay";
import { historyStore } from "@/store/historyStore";
import type { AnalysisResult } from "@/types";

function UploadZone({ label, file, onDrop, onRemove }: {
  label: string;
  file: File | null;
  onDrop: (f: File) => void;
  onRemove: () => void;
}) {
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: files => files[0] && onDrop(files[0]),
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024,
    accept: { "image/*": [".jpg", ".jpeg", ".png"], "application/pdf": [".pdf"] },
  });

  return (
    <div className="flex-1">
      <h3 className="text-sm font-bold mb-3 text-center">{label}</h3>
      {!file ? (
        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${isDragActive ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"}`}
        >
          <input {...getInputProps()} />
          <Upload className="w-10 h-10 mx-auto mb-3 text-muted-foreground" />
          <p className="text-sm font-medium">Drop or click to upload</p>
          <p className="text-xs text-muted-foreground mt-1">PDF, PNG, JPG (max 10MB)</p>
        </div>
      ) : (
        <div className="flex items-center gap-3 p-3 rounded-xl border border-border bg-muted/50">
          <File className="w-5 h-5 text-primary" />
          <span className="text-sm font-medium flex-1 truncate">{file.name}</span>
          <button onClick={onRemove}><X className="w-4 h-4 text-muted-foreground hover:text-destructive" /></button>
        </div>
      )}
    </div>
  );
}

export default function Compare() {
  const { t } = useTranslation();
  const [fileA, setFileA] = useState<File | null>(null);
  const [fileB, setFileB] = useState<File | null>(null);
  const [resultA, setResultA] = useState<AnalysisResult | null>(null);
  const [resultB, setResultB] = useState<AnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [progress, setProgress] = useState(0);

  const analyzeFile = async (file: File): Promise<AnalysisResult> => {
    const formData = new FormData();
    formData.append("document", file);
    const res = await fetch("/api/analyze", { method: "POST", body: formData });
    if (!res.ok) throw new Error("Analysis failed");
    const data = await res.json();
    return data.result as AnalysisResult;
  };

  const handleAnalyzeBoth = async () => {
    if (!fileA || !fileB) {
      toast.error("Please upload both documents first.");
      return;
    }

    setIsAnalyzing(true);
    setProgress(1);

    try {
      const [rA, rB] = await Promise.all([analyzeFile(fileA), analyzeFile(fileB)]);
      setProgress(3);
      await new Promise(r => setTimeout(r, 500));
      historyStore.saveResult(rA);
      historyStore.saveResult(rB);
      setResultA(rA);
      setResultB(rB);
      setProgress(4);
      toast.success("Both documents analyzed!");
    } catch {
      toast.error("Analysis failed. Please try again.");
    } finally {
      setIsAnalyzing(false);
      setProgress(0);
    }
  };

  const allCategories = resultA && resultB
    ? Array.from(new Set([
        ...resultA.findings.map(f => f.category),
        ...resultB.findings.map(f => f.category),
      ]))
    : [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="min-h-screen py-10"
    >
      <AnimatePresence>
        {isAnalyzing && <ScanningOverlay progress={progress} />}
      </AnimatePresence>

      <div className="container mx-auto px-4 max-w-4xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight mb-2">{t("compare.title")}</h1>
          <p className="text-muted-foreground">Upload two versions of a document to compare their forensic analysis results.</p>
        </div>

        <div className="flex gap-6 mb-6 flex-col sm:flex-row">
          <UploadZone label={t("compare.docA")} file={fileA} onDrop={setFileA} onRemove={() => setFileA(null)} />
          <UploadZone label={t("compare.docB")} file={fileB} onDrop={setFileB} onRemove={() => setFileB(null)} />
        </div>

        {fileA && fileB && !resultA && (
          <Button onClick={handleAnalyzeBoth} className="w-full py-3 text-base font-semibold rounded-xl mb-8" disabled={isAnalyzing}>
            {t("compare.analyzeBtn")}
          </Button>
        )}

        {resultA && resultB && (
          <AnimatePresence>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
              {/* Side by side results */}
              <div className="grid grid-cols-2 gap-6">
                {[{ result: resultA, label: t("compare.docA") }, { result: resultB, label: t("compare.docB") }].map(({ result, label }) => (
                  <div key={label} className="rounded-2xl border border-border bg-card p-6 flex flex-col items-center gap-4">
                    <h3 className="font-bold text-sm uppercase tracking-wider text-muted-foreground">{label}</h3>
                    <RiskGauge score={result.riskScore} />
                    <VerdictBadge verdict={result.verdict} />
                    <p className="text-xs text-muted-foreground text-center">{result.findings.length} findings</p>
                  </div>
                ))}
              </div>

              {/* Comparison table */}
              {allCategories.length > 0 && (
                <div className="rounded-2xl border border-border bg-card overflow-hidden">
                  <div className="p-4 border-b border-border">
                    <h2 className="font-semibold">{t("compare.comparison")}</h2>
                  </div>
                  <table className="w-full text-sm">
                    <thead className="bg-muted/50">
                      <tr>
                        <th className="text-left px-4 py-3 font-semibold">{t("compare.category")}</th>
                        <th className="text-center px-4 py-3 font-semibold">{t("compare.findingsA")}</th>
                        <th className="text-center px-4 py-3 font-semibold">{t("compare.findingsB")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {allCategories.map(cat => {
                        const countA = resultA.findings.filter(f => f.category === cat).length;
                        const countB = resultB.findings.filter(f => f.category === cat).length;
                        return (
                          <tr key={cat} className="border-t border-border hover:bg-muted/30">
                            <td className="px-4 py-3 font-medium">{cat}</td>
                            <td className={`px-4 py-3 text-center font-bold ${countA > 0 ? "text-red-500" : "text-emerald-500"}`}>{countA}</td>
                            <td className={`px-4 py-3 text-center font-bold ${countB > 0 ? "text-red-500" : "text-emerald-500"}`}>{countB}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Summary */}
              <div className="rounded-2xl border border-border bg-card p-6">
                <h2 className="font-semibold mb-3">Verdict Comparison</h2>
                <p className="text-sm text-muted-foreground">
                  Document A has a risk score of <strong>{resultA.riskScore}/100</strong> ({resultA.verdict}) and{" "}
                  Document B has a risk score of <strong>{resultB.riskScore}/100</strong> ({resultB.verdict}).{" "}
                  {resultA.riskScore < resultB.riskScore
                    ? `Document A is ${resultB.riskScore - resultA.riskScore} points lower in risk.`
                    : resultB.riskScore < resultA.riskScore
                    ? `Document B is ${resultA.riskScore - resultB.riskScore} points lower in risk.`
                    : "Both documents have equal risk scores."}
                </p>
              </div>
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </motion.div>
  );
}
