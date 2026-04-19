import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Trash2, Eye, Download, Shield } from "lucide-react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { VerdictBadge } from "@/components/VerdictBadge";
import { historyStore } from "@/store/historyStore";
import type { AnalysisResult, Verdict } from "@/types";

const verdictColors: Record<Verdict, string> = {
  AUTHENTIC: "text-emerald-600",
  SUSPICIOUS: "text-amber-600",
  FORGED: "text-red-600",
};

export default function History() {
  const { t } = useTranslation();
  const [, navigate] = useLocation();
  const [results, setResults] = useState<AnalysisResult[]>([]);
  const [filterVerdict, setFilterVerdict] = useState<"ALL" | Verdict>("ALL");
  const [filterType, setFilterType] = useState("ALL");

  useEffect(() => {
    document.title = "DocGuard AI — History";
    setResults(historyStore.getAllResults());
  }, []);

  const filtered = results.filter(r => {
    const vMatch = filterVerdict === "ALL" || r.verdict === filterVerdict;
    const tMatch = filterType === "ALL" || r.documentType === filterType;
    return vMatch && tMatch;
  });

  const docTypes = Array.from(new Set(results.map(r => r.documentType)));

  const handleDelete = (id: string) => {
    historyStore.deleteResult(id);
    setResults(prev => prev.filter(r => r.id !== id));
    toast.success("Entry deleted");
  };

  const handleExportCSV = () => {
    const headers = ["ID", "Name", "Type", "Verdict", "Risk Score", "Findings", "Timestamp"];
    const rows = results.map(r => [
      r.id, r.documentName, r.documentType, r.verdict, r.riskScore,
      r.findings.length, new Date(r.timestamp).toLocaleString(),
    ]);
    const csv = [headers, ...rows].map(row => row.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "DocGuard_History.csv";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("CSV exported!");
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="min-h-screen py-10"
    >
      <div className="container mx-auto px-4 max-w-5xl">
        <div className="flex items-center justify-between flex-wrap gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{t("history.title")}</h1>
            <p className="text-muted-foreground mt-1">{t("history.subtitle")}</p>
          </div>
          {results.length > 0 && (
            <Button variant="outline" onClick={handleExportCSV} className="gap-2">
              <Download className="w-4 h-4" />
              {t("history.exportCSV")}
            </Button>
          )}
        </div>

        {results.length > 0 && (
          <div className="flex gap-3 flex-wrap mb-6">
            <div className="flex gap-1 p-1 bg-muted rounded-xl">
              {(["ALL", "AUTHENTIC", "SUSPICIOUS", "FORGED"] as const).map(v => (
                <button
                  key={v}
                  onClick={() => setFilterVerdict(v)}
                  className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${filterVerdict === v ? "bg-card shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"}`}
                >
                  {v === "ALL" ? "All" : t(`verdict.${v}`)}
                </button>
              ))}
            </div>

            {docTypes.length > 1 && (
              <select
                value={filterType}
                onChange={e => setFilterType(e.target.value)}
                className="rounded-xl border border-border bg-card px-4 py-2 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="ALL">All Types</option>
                {docTypes.map(dt => <option key={dt} value={dt}>{dt}</option>)}
              </select>
            )}
          </div>
        )}

        {filtered.length === 0 ? (
          <div className="text-center py-20">
            <Shield className="w-16 h-16 mx-auto mb-4 text-muted-foreground/30" />
            <h2 className="text-xl font-semibold mb-2">{t("history.empty")}</h2>
            <p className="text-muted-foreground mb-6">{t("history.emptySubtitle")}</p>
            <Button onClick={() => navigate("/upload")}>{t("history.startVerifying")}</Button>
          </div>
        ) : (
          <AnimatePresence>
            <div className="grid gap-4">
              {filtered.map((result, i) => (
                <motion.div
                  key={result.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: i * 0.03 }}
                  className="flex items-center gap-4 p-4 rounded-2xl border border-border bg-card hover:border-primary/30 transition-all"
                >
                  <div className="w-12 h-12 bg-muted rounded-xl flex items-center justify-center shrink-0">
                    <Shield className={`w-6 h-6 ${verdictColors[result.verdict]}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold truncate">{result.documentName}</p>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-xs text-muted-foreground">{result.documentType}</span>
                      <span className="text-xs text-muted-foreground">·</span>
                      <span className="text-xs text-muted-foreground">{new Date(result.timestamp).toLocaleDateString()}</span>
                      <span className="text-xs text-muted-foreground">·</span>
                      <span className="text-xs font-semibold">{result.findings.length} findings</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <VerdictBadge verdict={result.verdict} size="sm" />
                    <div className="text-right">
                      <div className="text-lg font-black tabular-nums">{result.riskScore}</div>
                      <div className="text-xs text-muted-foreground">/ 100</div>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" onClick={() => navigate(`/result/${result.id}`)} className="gap-1.5">
                        <Eye className="w-3.5 h-3.5" />
                        {t("history.viewReport")}
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => handleDelete(result.id)} className="text-destructive hover:text-destructive hover:bg-destructive/10 gap-1.5">
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </AnimatePresence>
        )}
      </div>
    </motion.div>
  );
}
