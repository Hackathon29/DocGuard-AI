export interface FindingRegion { x: number; y: number; width: number; height: number; }
export interface Finding {
  id: number; category: string; description: string;
  severity: "LOW" | "MEDIUM" | "HIGH"; confidence: number; region: FindingRegion;
}
export interface AnalysisStep { step: number; title: string; detail: string; confidence: number; }
export interface ScoringBreakdown { ocrLogic: number; ela: number; noise: number; }
export interface AnalysisResult {
  id: string; timestamp: string; documentName: string; documentType: string;
  fileSize: number; mimeType: string; riskScore: number; normalizedScore: number;
  verdict: "AUTHENTIC" | "SUSPICIOUS" | "FORGED";
  findings: Finding[]; analysisSteps: AnalysisStep[];
  scoringBreakdown: ScoringBreakdown;
  rawAIResponse: string; officerNotes: string; summary: string;
}
export interface DemoDocument {
  id: string; name: string; documentType: string; description: string;
  isForged: boolean; mockResult: AnalysisResult;
}

const demoDocuments: DemoDocument[] = [
  // ── AUTHENTIC ──────────────────────────────────────────────────────────────
  {
    id: "demo-1",
    name: "St. Xavier College Marksheet 2023",
    documentType: "Marksheet",
    description: "Class XII marksheet from St. Xavier College, Mumbai — all checks passed",
    isForged: false,
    mockResult: {
      id: "demo-1", timestamp: new Date().toISOString(),
      documentName: "St. Xavier College Marksheet 2023", documentType: "Marksheet",
      fileSize: 245000, mimeType: "image/jpeg",
      riskScore: 7, normalizedScore: 0.07, verdict: "AUTHENTIC",
      scoringBreakdown: { ocrLogic: 0.05, ela: 0.08, noise: 0.10 },
      findings: [
        {
          id: 1, category: "JPEG Artifact", severity: "LOW", confidence: 72,
          description: "Faint scan compression lines are visible at the bottom margin. This is a normal result of photocopying and scanning — it does not indicate any editing.",
          region: { x: 5, y: 92, width: 90, height: 6 },
        },
      ],
      analysisSteps: [
        { step: 1, title: "OCR Logic", detail: "All subject marks read and totalled: 476 / 500 = 95.2%, matching printed aggregate. DOB (15-Jun-2005) is consistent with a Class XII student in 2023. Roll number format is valid.", confidence: 99 },
        { step: 2, title: "ELA / JPEG Analysis", detail: "No unusual JPEG block boundaries detected in any content region. No halos or edge artifacts around text or seal areas.", confidence: 96 },
        { step: 3, title: "Noise & Texture", detail: "Scan grain is uniform throughout. Fonts appear consistent in size and weight. Background watermark is uninterrupted behind all fields.", confidence: 97 },
      ],
      rawAIResponse: "{}", officerNotes: "",
      summary: "This marksheet passes all automated checks. The marks add up correctly, dates are logical, and there are no signs of editing or tampering. It can be accepted with confidence.",
    },
  },
  {
    id: "demo-2",
    name: "Aadhaar Card — Rajesh Kumar",
    documentType: "Aadhaar",
    description: "Valid Aadhaar card — 12-digit number format correct, DOB valid",
    isForged: false,
    mockResult: {
      id: "demo-2", timestamp: new Date().toISOString(),
      documentName: "Aadhaar Card — Rajesh Kumar", documentType: "Aadhaar",
      fileSize: 189000, mimeType: "image/jpeg",
      riskScore: 9, normalizedScore: 0.09, verdict: "AUTHENTIC",
      scoringBreakdown: { ocrLogic: 0.04, ela: 0.12, noise: 0.15 },
      findings: [
        {
          id: 1, category: "JPEG Artifact", severity: "LOW", confidence: 65,
          description: "Minor JPEG compression blocks visible near the QR code edges. This is typical when printing and scanning Aadhaar cards and is not a sign of tampering.",
          region: { x: 5, y: 65, width: 27, height: 27 },
        },
      ],
      analysisSteps: [
        { step: 1, title: "OCR Logic", detail: "Aadhaar number is exactly 12 digits in the standard 4-4-4 format. DOB is in valid DD/MM/YYYY format and is consistent with the displayed age. No impossible values found.", confidence: 98 },
        { step: 2, title: "ELA / JPEG Analysis", detail: "Only normal scan compression near the QR code. No unusual smooth patches or halos around the name, DOB, or number fields.", confidence: 94 },
        { step: 3, title: "Noise & Texture", detail: "Text font and size are consistent throughout. The UIDAI logo and card layout match standard Aadhaar formatting.", confidence: 95 },
      ],
      rawAIResponse: "{}", officerNotes: "",
      summary: "This Aadhaar card passes all format checks. The 12-digit number is correctly formatted, the date of birth is valid, and there are no visible signs of editing.",
    },
  },
  {
    id: "demo-3",
    name: "Anna University Degree Certificate",
    documentType: "Degree Certificate",
    description: "Genuine B.E. degree — dates are logical, seals and fonts are consistent",
    isForged: false,
    mockResult: {
      id: "demo-3", timestamp: new Date().toISOString(),
      documentName: "Anna University Degree Certificate", documentType: "Degree Certificate",
      fileSize: 312000, mimeType: "image/jpeg",
      riskScore: 14, normalizedScore: 0.14, verdict: "AUTHENTIC",
      scoringBreakdown: { ocrLogic: 0.06, ela: 0.18, noise: 0.20 },
      findings: [
        {
          id: 1, category: "Noise Inconsistency", severity: "LOW", confidence: 60,
          description: "The top-right corner appears slightly lighter than the rest of the scan. This is a common scanner glass unevenness artifact and does not indicate document editing.",
          region: { x: 75, y: 2, width: 23, height: 15 },
        },
      ],
      analysisSteps: [
        { step: 1, title: "OCR Logic", detail: "Graduation year (2022) is consistent with a 4-year program starting in 2018. Candidate DOB (2000) makes them 22 at graduation — logical. Registration number matches Anna University format.", confidence: 97 },
        { step: 2, title: "ELA / JPEG Analysis", detail: "Background watermark (crest pattern) continues uninterrupted behind all text and seal areas. No rectangular patches or halos detected.", confidence: 93 },
        { step: 3, title: "Noise & Texture", detail: "Font weight and style are consistent across all text fields. Slight scanner brightness variation in top-right corner is a hardware artifact.", confidence: 95 },
      ],
      rawAIResponse: "{}", officerNotes: "",
      summary: "This degree certificate passes all automated checks. The dates are logical, watermarks are intact, and fonts are consistent. Only a minor scanner artifact was found.",
    },
  },

  // ── FORGED ─────────────────────────────────────────────────────────────────
  {
    id: "demo-4",
    name: "CBSE Marksheet 2022 — Altered Grades",
    documentType: "Marksheet",
    description: "CBSE Class XII marksheet with marks changed in Mathematics and Physics rows",
    isForged: true,
    mockResult: {
      id: "demo-4", timestamp: new Date().toISOString(),
      documentName: "CBSE Marksheet 2022 — Altered Grades", documentType: "Marksheet",
      fileSize: 278000, mimeType: "image/jpeg",
      riskScore: 88, normalizedScore: 0.88, verdict: "FORGED",
      scoringBreakdown: { ocrLogic: 0.95, ela: 0.72, noise: 0.68 },
      findings: [
        {
          id: 1, category: "Mark Manipulation", severity: "HIGH", confidence: 94,
          description: "The subject marks for Mathematics (95) and Physics (92) do not add up to the printed total. Working backwards from the printed aggregate percentage, the original marks were approximately 68 and 71. The numbers have been changed.",
          region: { x: 62, y: 38, width: 28, height: 30 },
        },
        {
          id: 2, category: "Font Mismatch", severity: "HIGH", confidence: 88,
          description: "The numbers in the Mathematics and Physics mark cells look slightly bolder and wider than the numbers in the other rows. This suggests they were typed in a different font and placed over the original values.",
          region: { x: 65, y: 38, width: 25, height: 28 },
        },
        {
          id: 3, category: "JPEG Artifact", severity: "MEDIUM", confidence: 82,
          description: "There is a rectangular block in the marks column where the JPEG compression pattern is different from the rest of the document. This is a clear sign that this area was edited in an image editor and saved separately.",
          region: { x: 55, y: 33, width: 42, height: 44 },
        },
        {
          id: 4, category: "Halo Artifact", severity: "MEDIUM", confidence: 79,
          description: "A faint bright ring (about 1–2 pixels wide) surrounds the changed digits. This halo is left behind when numbers are copied from a different image and pasted onto the document.",
          region: { x: 60, y: 38, width: 35, height: 20 },
        },
        {
          id: 5, category: "Baseline Misalignment", severity: "LOW", confidence: 70,
          description: "The altered numbers sit slightly lower than the other numbers in the same rows. Original document text all follows the same horizontal baseline; these do not.",
          region: { x: 10, y: 38, width: 85, height: 20 },
        },
      ],
      analysisSteps: [
        { step: 1, title: "OCR Logic", detail: "FAIL — Marks total check: printed aggregate (82.6%) is inconsistent with the displayed subject scores which sum to 89.4%. This is the primary evidence of tampering.", confidence: 97 },
        { step: 2, title: "ELA / JPEG Analysis", detail: "FAIL — Distinct JPEG re-compression block boundary visible around the marks column. Halo artifacts (1–2px luminance fringe) detected around altered digit characters.", confidence: 91 },
        { step: 3, title: "Noise & Texture", detail: "FAIL — Font weight difference detected in rows 4–5 vs rows 1–3. Numbers in altered rows appear bolder. Baseline drift of ~3px confirmed.", confidence: 87 },
      ],
      rawAIResponse: "{}", officerNotes: "",
      summary: "This marksheet has been altered. The marks for Mathematics and Physics do not match the printed total — this alone is strong evidence of tampering. Image editing artifacts around those cells confirm the numbers were changed after the original document was printed.",
    },
  },
  {
    id: "demo-5",
    name: "Fake Aadhaar — Invalid Number & Altered DOB",
    documentType: "Aadhaar",
    description: "Fraudulent Aadhaar with wrong-format 12-digit number and overwritten date of birth",
    isForged: true,
    mockResult: {
      id: "demo-5", timestamp: new Date().toISOString(),
      documentName: "Fake Aadhaar — Invalid Number & Altered DOB", documentType: "Aadhaar",
      fileSize: 201000, mimeType: "image/jpeg",
      riskScore: 91, normalizedScore: 0.91, verdict: "FORGED",
      scoringBreakdown: { ocrLogic: 0.90, ela: 0.88, noise: 0.80 },
      findings: [
        {
          id: 1, category: "Aadhaar Format Error", severity: "HIGH", confidence: 96,
          description: "The Aadhaar number printed on this card is only 11 digits, not the required 12. All genuine Aadhaar numbers have exactly 12 digits. This alone is sufficient to reject the document.",
          region: { x: 10, y: 60, width: 70, height: 10 },
        },
        {
          id: 2, category: "Date Format Error", severity: "HIGH", confidence: 91,
          description: "The date of birth field reads '32/07/1995' which is an impossible date — there is no 32nd day in any month. This suggests the field was edited and the wrong value was entered.",
          region: { x: 40, y: 70, width: 52, height: 9 },
        },
        {
          id: 3, category: "Background Patch", severity: "HIGH", confidence: 87,
          description: "There is a smooth rectangular patch behind the date of birth text where the card's printed background pattern is missing. This is a sign that the original text was erased using a colour-fill tool before new text was added.",
          region: { x: 38, y: 68, width: 56, height: 13 },
        },
        {
          id: 4, category: "Font Mismatch", severity: "MEDIUM", confidence: 81,
          description: "The Aadhaar number digits look slightly wider and heavier than the rest of the text on the card. They appear to have been printed in a different font to the official UIDAI style.",
          region: { x: 10, y: 60, width: 70, height: 10 },
        },
        {
          id: 5, category: "JPEG Artifact", severity: "MEDIUM", confidence: 77,
          description: "The DOB area shows a different JPEG compression pattern (visible as subtle block lines) compared to the surrounding card region, confirming that part of the image was re-saved after editing.",
          region: { x: 36, y: 66, width: 58, height: 15 },
        },
      ],
      analysisSteps: [
        { step: 1, title: "OCR Logic", detail: "FAIL — Aadhaar number has 11 digits (should be 12). DOB field reads '32/07/1995' — day 32 does not exist. Both are automatic rejection criteria.", confidence: 98 },
        { step: 2, title: "ELA / JPEG Analysis", detail: "FAIL — Background patch (smooth erased area) visible behind DOB field. JPEG block pattern in DOB area differs from rest of card.", confidence: 89 },
        { step: 3, title: "Noise & Texture", detail: "FAIL — Font width and weight of the number field does not match standard UIDAI card typography.", confidence: 82 },
      ],
      rawAIResponse: "{}", officerNotes: "",
      summary: "This Aadhaar card is fraudulent. The number has only 11 digits (must be 12), and the date of birth is impossible (day 32). The DOB field also shows clear signs of editing — the background pattern was erased and new text was placed over it.",
    },
  },
  {
    id: "demo-6",
    name: "Income Certificate — Inflated Income & Pasted Signature",
    documentType: "Income Proof",
    description: "Tampered certificate with a digit added to the income and a copy-pasted signature",
    isForged: true,
    mockResult: {
      id: "demo-6", timestamp: new Date().toISOString(),
      documentName: "Income Certificate — Inflated Income", documentType: "Income Proof",
      fileSize: 265000, mimeType: "image/jpeg",
      riskScore: 80, normalizedScore: 0.80, verdict: "FORGED",
      scoringBreakdown: { ocrLogic: 0.80, ela: 0.76, noise: 0.72 },
      findings: [
        {
          id: 1, category: "Text Substitution", severity: "HIGH", confidence: 90,
          description: "The annual income field shows a leading digit '1' that appears darker and slightly larger than the remaining digits. The background behind just that digit is suspiciously smooth, suggesting the original text was erased and this digit was added to inflate the figure.",
          region: { x: 45, y: 54, width: 42, height: 9 },
        },
        {
          id: 2, category: "Halo Artifact", severity: "HIGH", confidence: 85,
          description: "There is a faint white ring around the signature at the bottom of the document. This halo is the classic sign of a signature being cut from another document (which had a white background) and pasted here.",
          region: { x: 55, y: 79, width: 37, height: 13 },
        },
        {
          id: 3, category: "JPEG Artifact", severity: "MEDIUM", confidence: 80,
          description: "Two areas — the income field and the signature zone — both have JPEG block patterns that don't match the rest of the document. This confirms these two regions were edited separately and re-saved.",
          region: { x: 40, y: 50, width: 48, height: 16 },
        },
        {
          id: 4, category: "Baseline Misalignment", severity: "LOW", confidence: 68,
          description: "The added digit '1' sits about 3 pixels higher than the other digits in the same number. Genuine documents have all digits on the same horizontal line.",
          region: { x: 44, y: 52, width: 20, height: 10 },
        },
      ],
      analysisSteps: [
        { step: 1, title: "OCR Logic", detail: "WARN — Income figure appears modified. Cross-referencing digit size and surrounding text, the leading '1' looks inconsistent. No checksum available for income, but visual evidence is strong.", confidence: 88 },
        { step: 2, title: "ELA / JPEG Analysis", detail: "FAIL — Two separate JPEG re-compression regions detected: one around the income amount, one around the signature. White halo around signature confirms copy-paste from white-background source.", confidence: 87 },
        { step: 3, title: "Noise & Texture", detail: "FAIL — Background texture is missing behind the leading income digit (smooth patch). Baseline misalignment of +3px on the added digit.", confidence: 80 },
      ],
      rawAIResponse: "{}", officerNotes: "",
      summary: "This income certificate has been tampered with in two places. A digit was added to the front of the income figure to inflate it, and the officer's signature was copy-pasted from another document. Both edits left visible traces in the image.",
    },
  },
];

export default demoDocuments;
