# DocGuard AI — Workspace

## Overview

Full-stack document forgery detection platform using Claude AI. pnpm monorepo with React+Vite frontend and Express backend.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5 with Multer (file uploads)
- **AI**: Replit AI Integrations (Anthropic Claude claude-sonnet-4-6)
- **API codegen**: Orval (from OpenAPI spec)

## Artifacts

### Frontend: `artifacts/docguard`
- React + Vite + TypeScript + Tailwind CSS
- Routing: Wouter
- State: TanStack Query + localStorage (historyStore)
- i18n: react-i18next with 5 locales (en, hi, ta, te, bn)
- Components: Header, RiskGauge, VerdictBadge, ScanningOverlay, DocumentViewer, FindingCard
- Pages: Landing, Upload, Result, History, Demo, Compare, Report, not-found

### Backend: `artifacts/api-server`
- Express 5 + Multer for file uploads
- Routes: GET /api/healthz, GET /api/demo-documents, POST /api/analyze, POST /api/analyze-batch
- Utils: claudeClient.ts (AI analysis), imageProcessor.ts (Sharp resize), demoDocuments.ts (6 samples)

### Shared: `lib/api-client-react`
- Orval-generated React Query hooks for typed API calls
- Used in Demo page: `useGetDemoDocuments`

## Key Source Files

- `artifacts/docguard/src/types.ts` — shared frontend types (AnalysisResult, Finding, Verdict, etc.)
- `artifacts/docguard/src/store/historyStore.ts` — localStorage-backed history
- `artifacts/docguard/src/i18n/` — i18n setup + 5 locale JSON files
- `artifacts/api-server/src/routes/analyze.ts` — AI analysis endpoints
- `artifacts/api-server/src/utils/claudeClient.ts` — Claude integration
- `artifacts/api-server/src/utils/demoDocuments.ts` — 6 rich Indian document samples

## Features

- Drag-and-drop upload (single + batch up to 5)
- AI forensic analysis: risk score 0-100, verdict (AUTHENTIC/SUSPICIOUS/FORGED)
- Annotated document viewer with finding overlays
- Multi-language UI: English, Hindi, Tamil, Telugu, Bengali
- Dark mode toggle
- Demo mode with 6 pre-analyzed samples
- Compare mode (two documents side-by-side)
- Verification history (localStorage)
- PDF report download (jsPDF) + JSON export
- Officer notes saved per document

## Key Commands

- `pnpm --filter @workspace/api-server run dev` — run API server
- `pnpm --filter @workspace/docguard run dev` — run frontend
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks
