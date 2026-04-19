import { Router, type Request, type Response } from "express";
import multer from "multer";
import { v4 as uuidv4 } from "uuid";
import { prepareImage } from "../utils/imageProcessor";
import { analyzeDocument } from "../utils/claudeClient";
import demoDocuments from "../data/demoDocuments";

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ["image/jpeg", "image/png", "image/jpg", "application/pdf"];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Invalid file type. Only JPEG, PNG, and PDF are allowed."));
    }
  },
});

router.post("/analyze", upload.single("document"), async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      res.status(400).json({ success: false, error: "No document file provided" });
      return;
    }

    const documentType = req.body.documentType as string | undefined;
    const imageBase64 = await prepareImage(req.file.buffer, req.file.mimetype);
    const aiResult = await analyzeDocument(imageBase64, documentType);

    const result = {
      id: uuidv4(),
      timestamp: new Date().toISOString(),
      documentName: req.file.originalname,
      documentType: aiResult.documentType,
      fileSize: req.file.size,
      mimeType: req.file.mimetype,
      riskScore: aiResult.riskScore,
      normalizedScore: aiResult.normalizedScore,
      verdict: aiResult.verdict,
      findings: aiResult.findings,
      analysisSteps: aiResult.analysisSteps,
      scoringBreakdown: aiResult.scoringBreakdown,
      rawAIResponse: JSON.stringify(aiResult),
      officerNotes: "",
      summary: aiResult.summary,
    };

    res.json({ success: true, result });
  } catch (err) {
    req.log.error({ err }, "Error analyzing document");
    res.status(500).json({ success: false, error: "Internal server error during analysis" });
  }
});

router.post("/analyze-batch", upload.array("documents", 5), async (req: Request, res: Response) => {
  try {
    const files = req.files as Express.Multer.File[];
    if (!files || files.length === 0) {
      res.status(400).json({ success: false, error: "No document files provided" });
      return;
    }

    const results = [];
    for (const file of files) {
      const documentType = req.body.documentType as string | undefined;
      const imageBase64 = await prepareImage(file.buffer, file.mimetype);
      const aiResult = await analyzeDocument(imageBase64, documentType);

      results.push({
        id: uuidv4(),
        timestamp: new Date().toISOString(),
        documentName: file.originalname,
        documentType: aiResult.documentType,
        fileSize: file.size,
        mimeType: file.mimetype,
        riskScore: aiResult.riskScore,
        normalizedScore: aiResult.normalizedScore,
        verdict: aiResult.verdict,
        findings: aiResult.findings,
        analysisSteps: aiResult.analysisSteps,
        scoringBreakdown: aiResult.scoringBreakdown,
        rawAIResponse: JSON.stringify(aiResult),
        officerNotes: "",
        summary: aiResult.summary,
      });
    }

    res.json({ success: true, results });
  } catch (err) {
    req.log.error({ err }, "Error in batch document analysis");
    res.status(500).json({ success: false, error: "Internal server error during batch analysis" });
  }
});

router.get("/demo-documents", (_req: Request, res: Response) => {
  res.json({ success: true, documents: demoDocuments });
});

export default router;
