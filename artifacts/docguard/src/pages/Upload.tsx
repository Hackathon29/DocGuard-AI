import { useState, useCallback } from "react";
import { useLocation } from "wouter";
import { useDropzone } from "react-dropzone";
import { motion, AnimatePresence } from "framer-motion";
import { Upload as UploadIcon, File, X, ChevronDown } from "lucide-react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ScanningOverlay } from "@/components/ScanningOverlay";
import { historyStore } from "@/store/historyStore";
import type { AnalysisResult } from "@/types";

const DOC_TYPES = [
  "Auto-Detect", "Marksheet", "Certificate", "Aadhaar",
  "PAN Card", "Passport", "Degree Certificate", "Income Proof", "Other",
];

function FilePreview({ file, onRemove }: { file: File; onRemove: () => void }) {
  const sizeKB = (file.size / 1024).toFixed(0);
  return (
    <div className="flex items-center gap-3 p-3 rounded-xl border border-border bg-muted/50">
      <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
        <File className="w-5 h-5 text-primary" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate">{file.name}</p>
        <p className="text-xs text-muted-foreground">{sizeKB} KB</p>
      </div>
      <button onClick={onRemove} className="text-muted-foreground hover:text-destructive transition-colors">
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}

export default function Upload() {
  const { t } = useTranslation();
  const [, navigate] = useLocation();
  const [tab, setTab] = useState<"single" | "batch">("single");
  const [file, setFile] = useState<File | null>(null);
  const [batchFiles, setBatchFiles] = useState<File[]>([]);
  const [documentType, setDocumentType] = useState("Auto-Detect");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [progress, setProgress] = useState(0);

  const onDropSingle = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles[0]) setFile(acceptedFiles[0]);
  }, []);

  const onDropBatch = useCallback((acceptedFiles: File[]) => {
    setBatchFiles(prev => {
      const combined = [...prev, ...acceptedFiles].slice(0, 5);
      return combined;
    });
  }, []);

  const { getRootProps: getSingleRootProps, getInputProps: getSingleInputProps, isDragActive: isSingleDrag } = useDropzone({
    onDrop: onDropSingle,
    maxSize: 10 * 1024 * 1024,
    accept: { "image/*": [".jpg", ".jpeg", ".png"], "application/pdf": [".pdf"] },
    maxFiles: 1,
  });

  const { getRootProps: getBatchRootProps, getInputProps: getBatchInputProps, isDragActive: isBatchDrag } = useDropzone({
    onDrop: onDropBatch,
    maxSize: 10 * 1024 * 1024,
    accept: { "image/*": [".jpg", ".jpeg", ".png"], "application/pdf": [".pdf"] },
    maxFiles: 5,
  });

  const simulateProgress = (callback: () => void) => {
    let step = 0;
    setProgress(0);
    const interval = setInterval(() => {
      step++;
      setProgress(step);
      if (step >= 3) {
        clearInterval(interval);
        callback();
      }
    }, 1200);
  };

  const analyzeSingle = async () => {
    if (!file) {
      toast.error(t("errors.noFile"));
      return;
    }

    setIsAnalyzing(true);
    setProgress(0);

    const formData = new FormData();
    formData.append("document", file);
    if (documentType !== "Auto-Detect") formData.append("documentType", documentType);

    try {
      setProgress(1);
      await new Promise(r => setTimeout(r, 800));
      setProgress(2);

      const response = await fetch("/api/analyze", { method: "POST", body: formData });
      setProgress(3);
      await new Promise(r => setTimeout(r, 500));

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "Analysis failed");
      }

      const data = await response.json() as { success: boolean; result: AnalysisResult };
      setProgress(4);
      await new Promise(r => setTimeout(r, 400));

      historyStore.saveResult(data.result);
      toast.success("Analysis complete!");
      navigate(`/result/${data.result.id}`);
    } catch (err) {
      toast.error(t("errors.analysisFailed"));
      setIsAnalyzing(false);
      setProgress(0);
    }
  };

  const analyzeBatch = async () => {
    if (batchFiles.length === 0) {
      toast.error(t("errors.noFile"));
      return;
    }

    setIsAnalyzing(true);
    setProgress(1);

    const formData = new FormData();
    batchFiles.forEach(f => formData.append("documents", f));
    if (documentType !== "Auto-Detect") formData.append("documentType", documentType);

    try {
      setProgress(2);
      const response = await fetch("/api/analyze-batch", { method: "POST", body: formData });
      setProgress(3);
      await new Promise(r => setTimeout(r, 500));

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "Batch analysis failed");
      }

      const data = await response.json() as { success: boolean; results: AnalysisResult[] };
      setProgress(4);

      data.results.forEach(r => historyStore.saveResult(r));
      toast.success(`Analyzed ${data.results.length} documents!`);
      navigate("/history");
    } catch (err) {
      toast.error(t("errors.analysisFailed"));
      setIsAnalyzing(false);
      setProgress(0);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="min-h-screen py-12"
    >
      <AnimatePresence>
        {isAnalyzing && <ScanningOverlay progress={progress} />}
      </AnimatePresence>

      <div className="container mx-auto px-4 max-w-2xl">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold tracking-tight mb-2">{t("upload.title")}</h1>
          <p className="text-muted-foreground">{t("upload.subtitle")}</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 p-1 bg-muted rounded-xl mb-8">
          <button
            onClick={() => setTab("single")}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${tab === "single" ? "bg-card shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"}`}
          >
            {t("upload.singleTab")}
          </button>
          <button
            onClick={() => setTab("batch")}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${tab === "batch" ? "bg-card shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"}`}
          >
            {t("upload.batchTab")}
          </button>
        </div>

        <div className="space-y-6">
          {/* Single Upload */}
          {tab === "single" && (
            <AnimatePresence mode="wait">
              <motion.div
                key="single"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-4"
              >
                {!file ? (
                  <div
                    {...getSingleRootProps()}
                    className={`border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all ${isSingleDrag ? "border-primary bg-primary/5" : "border-border hover:border-primary/50 hover:bg-muted/30"}`}
                  >
                    <input {...getSingleInputProps()} />
                    <UploadIcon className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                    <p className="text-base font-medium mb-1">{t("upload.dropzoneText")}</p>
                    <p className="text-sm text-muted-foreground">{t("upload.acceptedFormats")}</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <FilePreview file={file} onRemove={() => setFile(null)} />
                  </div>
                )}

                {file && (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                    <div className="relative">
                      <label className="block text-sm font-medium mb-2">{t("upload.selectType")}</label>
                      <select
                        value={documentType}
                        onChange={e => setDocumentType(e.target.value)}
                        className="w-full rounded-xl border border-border bg-card px-4 py-3 text-sm font-medium appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary"
                      >
                        {DOC_TYPES.map(dt => (
                          <option key={dt} value={dt}>{dt === "Auto-Detect" ? t("upload.autoDetect") : dt}</option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-3 top-[2.6rem] w-4 h-4 text-muted-foreground pointer-events-none" />
                    </div>

                    <Button onClick={analyzeSingle} className="w-full py-3 text-base font-semibold rounded-xl" disabled={isAnalyzing}>
                      {t("upload.analyzeBtn")}
                    </Button>
                  </motion.div>
                )}
              </motion.div>
            </AnimatePresence>
          )}

          {/* Batch Upload */}
          {tab === "batch" && (
            <AnimatePresence mode="wait">
              <motion.div
                key="batch"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-4"
              >
                <div
                  {...getBatchRootProps()}
                  className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all ${isBatchDrag ? "border-primary bg-primary/5" : "border-border hover:border-primary/50 hover:bg-muted/30"}`}
                >
                  <input {...getBatchInputProps()} />
                  <UploadIcon className="w-10 h-10 mx-auto mb-3 text-muted-foreground" />
                  <p className="text-base font-medium mb-1">{t("upload.dropzoneText")}</p>
                  <p className="text-sm text-muted-foreground">{t("upload.batchNote")}</p>
                </div>

                {batchFiles.length > 0 && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
                    {batchFiles.map((f, i) => (
                      <FilePreview key={i} file={f} onRemove={() => setBatchFiles(prev => prev.filter((_, idx) => idx !== i))} />
                    ))}
                    <Button onClick={analyzeBatch} className="w-full py-3 text-base font-semibold rounded-xl" disabled={isAnalyzing}>
                      {t("upload.analyzeBatchBtn")} ({batchFiles.length})
                    </Button>
                  </motion.div>
                )}
              </motion.div>
            </AnimatePresence>
          )}
        </div>
      </div>
    </motion.div>
  );
}
