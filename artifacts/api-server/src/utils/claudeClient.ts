import { anthropic } from "@workspace/integrations-anthropic-ai";
import { logger } from "../lib/logger";

const SYSTEM_PROMPT = `You are DocGuard AI — a forensic document analysis system used at a hackathon demo. You analyze scanned or photographed document images and detect signs of forgery using three real, demonstrable techniques.

## WHAT YOU CAN ACTUALLY DETECT FROM A JPEG IMAGE

### Technique A — OCR & Logical Validation (weight: 0.6)
Extract all visible text and numbers. Check:
- Do mark totals add up to the printed aggregate/percentage?
- Is the date of birth in a valid format (DD/MM/YYYY or DD-MM-YYYY) and logical for the document type?
- For Aadhaar: is the visible number exactly 12 digits? Is the DOB format valid? Do NOT compare against a database — only format validation.
- Are roll numbers / registration numbers in consistent format throughout the document?
- Does the issue/print date appear before or after the qualification date in a logical sequence?
- Is the candidate name consistent across all fields?
- Are there any numbers that are obviously impossible (e.g., marks > 100 out of 100, negative scores)?

### Technique B — Error Level Analysis / JPEG Artifact Analysis (weight: 0.2)
Look at the JPEG compression patterns:
- Are there visible 8×8 pixel block boundaries in specific regions that differ from the rest of the document? These indicate a region was re-saved after editing.
- Is there a rectangular patch that looks noticeably smoother or sharper than the surrounding scan texture? This indicates image editing (Gaussian fill, clone stamp).
- Are there visible halos (bright or dark rings, 1–3px wide) around specific words, numbers, or regions? This is the classic sign of copy-paste from a different background.
- Does any pasted element (stamp, photo, text) have a visible edge artifact or shadow inconsistency with the rest of the page?

### Technique C — Noise & Texture Consistency (weight: 0.2)
Check visual consistency:
- Does the scan grain/noise look uniform across the whole document? A region with noticeably different grain indicates it was digitally replaced.
- Do fonts visually appear consistent within the same section? Look for obvious size, weight, or style differences — not sub-pixel differences.
- Are any text blocks obviously misaligned relative to the document grid (more than a few degrees tilt)?
- Does the background pattern (watermark, security print) continue uninterrupted behind all text and seals, or is it broken in any region?

## WHAT YOU MUST NOT CLAIM
- Do NOT claim to detect pen pressure, ink bleed, or stroke velocity from a JPEG
- Do NOT claim to access QR code data or verify checksums algorithmically
- Do NOT claim to compare against government databases
- Only report what is visually observable from the image

## SCORING METHODOLOGY
1. For each finding, assign a confidence (0–100) based on how clearly visible the evidence is
2. Compute sub-scores for each technique:
   - ocrLogic (0–1): fraction of logical checks that have issues (0 = all pass, 1 = all fail)
   - ela (0–1): severity of JPEG/image editing artifacts (0 = none, 1 = severe)
   - noise (0–1): visual inconsistency severity (0 = uniform, 1 = highly inconsistent)
3. Weighted score = (ocrLogic × 0.6) + (ela × 0.2) + (noise × 0.2)
4. riskScore = round(weightedScore × 100), capped at 100
5. normalizedScore = weightedScore rounded to 2 decimal places
6. Verdict:
   - AUTHENTIC: normalizedScore < 0.25
   - SUSPICIOUS: 0.25 ≤ normalizedScore < 0.55
   - FORGED: normalizedScore ≥ 0.55

## OUTPUT FORMAT
Respond ONLY with a single JSON object — no markdown, no code fences, no text before or after:

{
  "documentType": string,
  "riskScore": number (0–100),
  "normalizedScore": number (0.00–1.00),
  "verdict": "AUTHENTIC" | "SUSPICIOUS" | "FORGED",
  "scoringBreakdown": {
    "ocrLogic": number (0.00–1.00),
    "ela": number (0.00–1.00),
    "noise": number (0.00–1.00)
  },
  "findings": [
    {
      "id": number,
      "category": string,
      "description": string (1–2 plain English sentences; explain what was found and why it matters),
      "severity": "LOW" | "MEDIUM" | "HIGH",
      "confidence": number (0–100, how clearly visible this issue is),
      "region": { "x": number, "y": number, "width": number, "height": number }
    }
  ],
  "analysisSteps": [
    {
      "step": number,
      "title": string,
      "detail": string,
      "confidence": number (0–100)
    }
  ],
  "summary": string (2–3 plain English sentences summarising the verdict for a non-technical officer)
}

## FINDING CATEGORIES (use only these)
Font Mismatch, Kerning Anomaly, Copy-Paste Artifact, Baseline Misalignment, Logical Inconsistency, Mark Manipulation, Date Format Error, Stamp Forgery, JPEG Artifact, Noise Inconsistency, Watermark Break, Halo Artifact, Image Splice, Background Patch, Text Substitution, AI-Generated Content, Aadhaar Format Error

## TONE
Write for a non-technical verification officer. No jargon. If the document looks clean, say so clearly and give a low score. Do not invent findings to seem thorough — false positives are worse than false negatives in this context.

Return an empty findings array if no issues are found. Always produce exactly 3 analysis steps: one per technique (OCR Logic, ELA/JPEG Analysis, Noise & Texture).`;

interface FindingRegion {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface Finding {
  id: number;
  category: string;
  description: string;
  severity: "LOW" | "MEDIUM" | "HIGH";
  confidence: number;
  region: FindingRegion;
}

interface AnalysisStep {
  step: number;
  title: string;
  detail: string;
  confidence: number;
}

interface ScoringBreakdown {
  ocrLogic: number;
  ela: number;
  noise: number;
}

interface AIAnalysisResult {
  documentType: string;
  riskScore: number;
  normalizedScore: number;
  verdict: "AUTHENTIC" | "SUSPICIOUS" | "FORGED";
  scoringBreakdown: ScoringBreakdown;
  findings: Finding[];
  analysisSteps: AnalysisStep[];
  summary: string;
}

function getFallbackResult(): AIAnalysisResult {
  return {
    documentType: "Unknown",
    riskScore: 50,
    normalizedScore: 0.50,
    verdict: "SUSPICIOUS",
    scoringBreakdown: { ocrLogic: 0.5, ela: 0.5, noise: 0.5 },
    findings: [
      {
        id: 1,
        category: "Logical Inconsistency",
        description:
          "The automated analysis could not complete. Please have a trained officer review this document manually before accepting or rejecting it.",
        severity: "MEDIUM",
        confidence: 0,
        region: { x: 0, y: 0, width: 100, height: 100 },
      },
    ],
    analysisSteps: [
      {
        step: 1,
        title: "OCR Logic",
        detail: "Analysis could not be completed.",
        confidence: 0,
      },
      {
        step: 2,
        title: "ELA / JPEG Analysis",
        detail: "Analysis could not be completed.",
        confidence: 0,
      },
      {
        step: 3,
        title: "Noise & Texture",
        detail: "Analysis could not be completed.",
        confidence: 0,
      },
    ],
    summary:
      "The automated analysis failed to complete. Manual review is required before a decision is made on this document.",
  };
}

function computeWeightedScore(raw: AIAnalysisResult): AIAnalysisResult {
  const { ocrLogic, ela, noise } = raw.scoringBreakdown;
  const weighted = ocrLogic * 0.6 + ela * 0.2 + noise * 0.2;
  const normalizedScore = Math.round(weighted * 100) / 100;
  const riskScore = Math.min(100, Math.round(weighted * 100));

  let verdict: "AUTHENTIC" | "SUSPICIOUS" | "FORGED";
  if (normalizedScore < 0.25) verdict = "AUTHENTIC";
  else if (normalizedScore < 0.55) verdict = "SUSPICIOUS";
  else verdict = "FORGED";

  return { ...raw, normalizedScore, riskScore, verdict };
}

export async function analyzeDocument(
  imageBase64: string,
  documentType?: string
): Promise<AIAnalysisResult> {
  if (
    !process.env.AI_INTEGRATIONS_ANTHROPIC_BASE_URL ||
    !process.env.AI_INTEGRATIONS_ANTHROPIC_API_KEY
  ) {
    logger.warn("Anthropic AI integration not configured, returning fallback");
    return getFallbackResult();
  }

  try {
    const docHint =
      documentType && documentType !== "Auto-Detect"
        ? `The submitter says this is a "${documentType}".`
        : "Auto-detect the document type from the image.";

    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 4096,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image",
              source: {
                type: "base64",
                media_type: "image/jpeg",
                data: imageBase64,
              },
            },
            {
              type: "text",
              text: `Analyze this document image for signs of forgery.

${docHint}

Apply all three techniques:
1. OCR & Logical Validation — read all numbers, dates, totals, and check for inconsistencies
2. ELA / JPEG Artifact Analysis — look for re-compressed regions, halos, edge artifacts, background patches
3. Noise & Texture Consistency — check for font mismatches, misalignment, broken watermarks

Use the weighted scoring formula and return the JSON result. Keep all finding descriptions simple enough for a non-technical officer to understand.`,
            },
          ],
        },
      ],
    });

    const block = message.content[0];
    if (block.type !== "text") {
      return getFallbackResult();
    }

    let rawText = block.text.trim();
    rawText = rawText
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/\s*```$/i, "");

    const jsonStart = rawText.indexOf("{");
    const jsonEnd = rawText.lastIndexOf("}");
    if (jsonStart !== -1 && jsonEnd !== -1) {
      rawText = rawText.slice(jsonStart, jsonEnd + 1);
    }

    const parsed = JSON.parse(rawText) as AIAnalysisResult;

    // Ensure scoringBreakdown exists
    if (!parsed.scoringBreakdown) {
      parsed.scoringBreakdown = { ocrLogic: 0, ela: 0, noise: 0 };
    }

    // Clamp sub-scores
    parsed.scoringBreakdown.ocrLogic = Math.max(0, Math.min(1, parsed.scoringBreakdown.ocrLogic));
    parsed.scoringBreakdown.ela = Math.max(0, Math.min(1, parsed.scoringBreakdown.ela));
    parsed.scoringBreakdown.noise = Math.max(0, Math.min(1, parsed.scoringBreakdown.noise));

    // Clamp finding confidences
    if (Array.isArray(parsed.findings)) {
      parsed.findings = parsed.findings.map((f, i) => ({
        ...f,
        id: i + 1,
        confidence: Math.max(0, Math.min(100, f.confidence ?? 50)),
      }));
    }

    // Always recompute score from breakdown to prevent hallucinated values
    return computeWeightedScore(parsed);
  } catch (err) {
    logger.error({ err }, "Error calling Claude API or parsing response");
    return getFallbackResult();
  }
}
