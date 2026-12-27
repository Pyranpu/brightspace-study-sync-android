# Brightspace Study Sync for Claude Code & Claude Desktop (Android Edition)

Brightspace Study Sync (`v0.4.2-android`, Desktop base `v0.8.2`) gives Claude Code and Claude Desktop users the ultra-lean coursework core: the **Standalone Browser Study Panel** (`http://127.0.0.1:9495`), deterministic safety hooks, AnkiDroid exports, and direct local file access with Downloads-first defaults.

## What Works

- **Standalone Browser Study Panel (`http://127.0.0.1:9495`):** Visual local course dashboard launched via `python3 scripts/study_panel_mcp.py --serve --open`.
- **Direct Local File Access:** Unpacks Brightspace `.zip` exports into clean folders using `~/Downloads` (or `/sdcard/Documents/Brightspace-Courses` on Android/Termux) with zero upfront project-folder requirement.
- **Deterministic Safety Hooks:** Blocks graded quizzes, exams, surveys, and external homework portals (Gradescope, Crowdmark, Mobius, WeBWorK, Pearson, McGraw-Hill, Wiley) via `PreToolUse`, `PostToolUse`, and `Stop` hooks.
- **Coursework Skills:** `/course-init`, `/course-ingest`, `/course-qa`, `/course-sources`, plus shared skills (`/setup`, `/setupfull`, `/features`, `/brightspace-sync`, `/course-cloud-sync`, `/study-sets`, `/notebook-studio`, `/interactive-excel-walkthrough`).

## Shared CLI Tools (`v0.4.2-android`)
- `course_sync.py` (`init`, `sync`, `ingest`, `screen-toc`, `strictness`, `sources`, `instructions`, `status`, `report`, `studio`, `anki`, `style`, `setup-check`, `extensions`)
- `study_panel_mcp.py` (`--serve`, `--open`, `--courses-root`, stdio MCP mode)
- `anki_sync.py`, `compile_study_guide.py`, `pdf_slide_indexer.py`, `diff_docx.py`, `extension_registry.py`, `mcp_detect.py`, `ui_style.py`, `package_android_plugin.py`
