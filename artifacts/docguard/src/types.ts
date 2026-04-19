export interface FindingRegion {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Finding {
  id: number;
  category: string;
  description: string;
  severity: "LOW" | "MEDIUM" | "HIGH";
  confidence: number; // 0–100, how confident the system is in this finding
  region: FindingRegion;
}

export interface AnalysisStep {
  step: number;
  title: string;
  detail: string;
  confidence: number;
}

export type Verdict = "AUTHENTIC" | "SUSPICIOUS" | "FORGED";

export interface AnalysisResult {
  id: string;
  timestamp: string;
  documentName: string;
  documentType: string;
  fileSize: number;
  mimeType: string;
  riskScore: number;      // 0–100 for the gauge display
  normalizedScore: number; // 0.00–1.00
  verdict: Verdict;
  findings: Finding[];
  analysisSteps: AnalysisStep[];
  rawAIResponse: string;
  officerNotes: string;
  summary: string;
  scoringBreakdown: {
    ocrLogic: number;   // 0–1
    ela: number;        // 0–1
    noise: number;      // 0–1
  };
}

export interface DemoDocument {
  id: string;
  name: string;
  documentType: string;
  description: string;
  isForged: boolean;
  mockResult: AnalysisResult;
}
