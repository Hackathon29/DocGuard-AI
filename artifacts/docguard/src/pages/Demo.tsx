import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { AlertTriangle, CheckCircle, FileText } from "lucide-react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { VerdictBadge } from "@/components/VerdictBadge";
import { useGetDemoDocuments } from "@workspace/api-client-react";
import { historyStore } from "@/store/historyStore";
import type { DemoDocument } from "@/types";

const PLACEHOLDER_COLORS = [
  "bg-indigo-500", "bg-cyan-500", "bg-emerald-500",
  "bg-red-500", "bg-amber-500", "bg-violet-500",
];

export default function Demo() {
  const { t } = useTranslation();
  const [, navigate] = useLocation();
  const { data, isLoading, error } = useGetDemoDocuments();

  useEffect(() => {
    document.title = "DocGuard AI — Demo";
  }, []);

  const handleAnalyze = (doc: DemoDocument) => {
    historyStore.saveResult(doc.mockResult);
    toast.success(`Loaded demo: ${doc.name}`);
    navigate(`/result/${doc.mockResult.id}`);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="min-h-screen py-10"
    >
      <div className="container mx-auto px-4 max-w-5xl">
        {/* Banner */}
        <div className="flex items-center gap-3 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 mb-8">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
          <div>
            <p className="font-semibold text-sm text-amber-700 dark:text-amber-400">{t("demo.banner")}</p>
            <p className="text-xs text-amber-600/80 dark:text-amber-400/80 mt-0.5">{t("demo.disclaimer")}</p>
          </div>
        </div>

        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight mb-2">{t("demo.title")}</h1>
          <p className="text-muted-foreground">Select any document to load its pre-computed forensic analysis result.</p>
        </div>

        {isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="rounded-2xl border border-border bg-card p-6 animate-pulse">
                <div className="w-full h-32 bg-muted rounded-xl mb-4" />
                <div className="h-4 bg-muted rounded w-3/4 mb-2" />
                <div className="h-3 bg-muted rounded w-1/2" />
              </div>
            ))}
          </div>
        )}

        {error && (
          <div className="text-center py-12 text-muted-foreground">
            Failed to load demo documents. Please refresh and try again.
          </div>
        )}

        {data && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {(data.documents as DemoDocument[]).map((doc, i) => (
              <motion.div
                key={doc.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                className="rounded-2xl border border-border bg-card hover:border-primary/40 hover:shadow-md transition-all overflow-hidden"
              >
                <div className={`w-full h-32 ${PLACEHOLDER_COLORS[i % PLACEHOLDER_COLORS.length]} flex items-center justify-center`}>
                  <div className="text-center text-white">
                    <FileText className="w-8 h-8 mx-auto mb-2 opacity-80" />
                    <p className="text-sm font-bold opacity-90">{doc.documentType}</p>
                  </div>
                </div>
                <div className="p-5">
                  <div className="flex items-center justify-between mb-2">
                    <span className={`inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${doc.isForged ? "bg-red-500/10 text-red-600 border border-red-500/20" : "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20"}`}>
                      {doc.isForged ? (
                        <><AlertTriangle className="w-3 h-3" />{t("demo.forged")}</>
                      ) : (
                        <><CheckCircle className="w-3 h-3" />{t("demo.authentic")}</>
                      )}
                    </span>
                    <VerdictBadge verdict={doc.mockResult.verdict} size="sm" />
                  </div>
                  <h3 className="font-semibold text-sm mb-1 leading-tight">{doc.name}</h3>
                  <p className="text-xs text-muted-foreground mb-4 leading-relaxed">{doc.description}</p>
                  <div className="flex items-center justify-between text-xs text-muted-foreground mb-4">
                    <span>Risk Score: <strong className="text-foreground">{doc.mockResult.riskScore}/100</strong></span>
                    <span>{doc.mockResult.findings.length} findings</span>
                  </div>
                  <Button onClick={() => handleAnalyze(doc)} className="w-full rounded-xl" size="sm">
                    {t("demo.analyzeThis")}
                  </Button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}
