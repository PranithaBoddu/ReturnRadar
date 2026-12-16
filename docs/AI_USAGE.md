# AI_USAGE.md

## Purpose
This document records development activities, decisions, and notes related to the ReturnRadar project as worked on by Code-Zero.

## Development Log
- **2026-12-16**: Initialized project structure with React frontend (Vite + Tailwind v4) and Express backend (ES modules). Created directory scaffolding, installed dependencies, and configured health endpoint.

## Code0 Workflow Notes
- Follows planned-development workflow: plan → approve → build → verify
- Uses `code0_task_start` and `code0_task_complete` for each discrete task
- Preserves existing Git history and README.md
- Security: Only .env.example files created; actual .env files excluded via .gitignore
- All credentials referenced via `process.env` (no hardcoded values)
- Windows-compatible terminal commands used throughout
- No Docker, receipt uploads, settings page, WebSockets, or multi-currency support implemented