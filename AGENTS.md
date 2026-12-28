<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Living PRD Auto-Update Rule (`Dokumen/`)

Whenever you add, modify, or remove any feature in `my-app` (Next.js frontend) or `my-Quiz-R` (NestJS backend / Prisma schema), you **MUST** update `Dokumen/PRD_QuizRush.md` and its companion standalone documents in the same task before finishing:

1. Bump the version, update the date, and append an entry to **Riwayat Revisi (Feature Changelog)**.
2. Sync **1. Business Process** (`Dokumen/PRD_QuizRush.md` & `Dokumen/01_Business_Process.md`).
3. Sync **2. BPMN** (`Dokumen/PRD_QuizRush.md`, `Dokumen/02_BPMN.md`, and the Camunda Modeler BPMN 2.0 XML files in `Dokumen/bpmn/*.bpmn`).
4. Sync **3. ERD** (`Dokumen/PRD_QuizRush.md`, `Dokumen/03_ERD.md`, and `Dokumen/erd/quizrush_erd.dbml`) whenever `my-Quiz-R/prisma/schema.prisma` or atomic transactions change.
5. Sync **4. UI Design** (`Dokumen/PRD_QuizRush.md` & `Dokumen/04_UI_Design.md`) whenever routes, global components, or design system tokens change.
