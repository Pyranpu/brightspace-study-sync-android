---
name: setupfull
description: Full Android environment, ARM64 companion-plugin, course, and research-paper onboarding wizard for Brightspace Study Sync (Android).
argument_hint: "<plugins|course|paper>"
disable_model_invocation: true
allowed_tools: Bash, Read, Write, Edit
---

# Setup Full (Android)

Use this skill when the user invokes `/setupfull` with `plugins`, `course`, or `paper` inside **Antigravity for Android** (ARM64 Bionic userspace) to run full environment installation, course onboarding, or research-paper scaffolding. For quick connection checks on a lightweight model, use `/setup`.

> Plugin script path: use `python3 ~/.gemini/config/plugins/brightspace-study-sync/scripts/<script>.py` inside Antigravity for Android (or `${CLAUDE_PLUGIN_ROOT}/scripts/` on Claude Code). Default local course root is `/sdcard/Documents/Brightspace-Courses` (falling back to `~/Documents/Brightspace-Courses` if `/sdcard` storage access is not granted yet).

**Toggle-On Immediate Install Policy:** Never dump manual install docs on a user when a tool is missing. Instead, group missing items into:
- **Zero-Input Auto-Install:** Tools you can install and configure completely in the Android Bionic terminal once toggled on (`pkg install python git nodejs`, `pip install notebooklm-mcp-cli`, `agy-fast`, `Ponytail`, `nonhuman`, `tokrim` ARM64 musl no-hook). Offer a simple yes/toggle prompt and run the install immediately.
- **Tap / Sign-In Required:** Items that need one Android permission toggle, Marketplace tap, or browser sign-in (`MANAGE_EXTERNAL_STORAGE` for `/sdcard`, native ARM64 Marketplace plugins like **AGY Office Studio**, **GitHub MCP**, **Chrome DevTools (Android)**, **AGY Device Hub**, **Usage Monitor**, `NotebookLM` sign-in, `Google Drive` OAuth, **AnkiDroid** local `.tsv`/`.csv` import, or **Zotero Web API** key entry). Auto-install every local prerequisite first, then guide only that single user action.

**Strict Agent-Only Guardrail:** Run pre-checks silently before replying. Never print internal branching notes, raw tool names, or parenthetical agent instructions in user-facing output.

**Line-1-Only & Honest Model-Escalation Guardrails:** Keep any bare prompt/trigger handoffs on Line 1 only. `/setupfull` orchestrates multi-step installs and workspace scaffolding; if a sub-step needs a heavier reasoning model, tell the user honestly, and once heavy onboarding finishes, remind them to step back down to a lightweight model (such as Neon Low) for routine `/setup` checks and daily chat.

**Canonical Naming:** Always use **Cheat Sheet** when referring to condensed module reference sheets.

## Argument Routing

- `/setupfull plugins` -> Run **Flow 1: Android Environment & Companion Plugins**.
- `/setupfull course` -> Run **Flow 2: Course Onboarding**.
- `/setupfull paper` -> Run **Flow 3: Research Paper Onboarding**.
- If no argument is provided, present a clean 3-item plain-English menu and wait for the user's choice:
  1. **Plugins & Android environment:** Install or verify Bionic CLI tools, native ARM64 companion plugins, and MCP servers.
  2. **Link a course:** Set up a Brightspace course workspace on phone storage and choose your storage mode.
  3. **Research paper:** Scaffold a multi-stage literature review workspace.

---

## Flow 1: `plugins` (Android Environment & ARM64 Companion Plugins)

1. **Detect Android Environment & Ask What to Toggle On:**
   - Verify Android Bionic environment (`ANDROID_ROOT` / `PREFIX`), `/sdcard/Documents` writability (`MANAGE_EXTERNAL_STORAGE`), `/sdcard/Download` access, and active runtime (Antigravity for Android Gemini vs. Claude Code).
   - If `.brightspace-sync/plugins_manifest.json` exists in the workspace, read its opt-in flags (`true`/`false` per tool).
   - If `.brightspace-sync/plugins_manifest.json` is absent, do not dump raw tool names and force an immediate choice. First ask how the user wants to proceed, putting this option first as **(Recommended)**:
     1. *(Recommended)* `"Give me more details on the Android plugins, and how I can use them before I choose?"`
     2. `"I already know which ones I want, let me pick from the list."`
     3. `"Skip optional plugins for now."`
   - If the user picks the recommended option, give a concise, plain-English overview of what each optional Android-compatible tool does and how a student uses it:
     - **AGY Office Studio (Rust ARM64):** 100% offline `.docx`, `.xlsx` (with live formulas), `.pptx`, and `.pdf` generation and auditing on your phone with zero Python wheels and zero LibreOffice.
     - **GitHub (Local ARM64 MCP):** Native ARM64 GitHub tools + Bionic `git`/`gh` OAuth bridge for backing up courses and syncing projects with a home PC.
     - **Chrome DevTools (Android):** Headless ARM64 Chromium + live interactive browser panel (`127.0.0.1:9222`) for authenticated campus/library handoffs right on-device.
     - **AGY Device Hub (Rescue Bridge):** Optional phone-to-PC bridge over LAN, Tailscale, or USB-C tethering when you want to pull/push large folders between your phone and home laptop.
     - **AnkiDroid (`.tsv`/`.csv` Local Import):** Native Android flashcard workflow. Brightspace Study Sync exports FSRS-safe `.tsv`/`.csv` decks straight into `/sdcard/Documents/Brightspace-Courses` so you can import them directly in AnkiDroid (no desktop AnkiConnect needed).
     - **Zotero (Web API + Offline CSL-JSON + Zotero Android):** Syncs course/research citations via Zotero Web API or offline CSL-JSON drop files alongside the Zotero Android app (desktop Zotero local connector `127.0.0.1:23119` is desktop-only).
     - **NotebookLM MCP:** Syncs primary course sources into NotebookLM for source-locked Q&A and Studio outputs.
     - **Notion:** Builds one Master Semester Hub over HTTPS straight into the Notion Android app.
     - **Terminal Output Trimmer (`tokrim` / `tkr`, Opt-in, No-Hook):** Trims repetitive terminal, test, and git noise locally (ARM64 Linux musl compatible) so free mobile quotas last longer.
     - **Usage Monitor / `agy-fast` / `Ponytail` / `nonhuman`:** Quota tracking, faster workspace edits, minimal-diff code review, and opt-in minimal-diff execution (note: keep `nonhuman` disabled when writing study guides or shared academic deliverables).
   - Never force-install opted-out tools.

2. **Core Android CLI Prerequisites (`python3`, `git`, `node`, `termux-api` helpers):**
   - Check `python3 --version` (3.10+ required), `git --version`, `node --version` (optional), and `command -v termux-open termux-clipboard-set` (optional for one-tap file open and clipboard copy from the Study Panel).
   - If `python3`, `git`, or `node` is missing and needed by a toggled-on tool, offer to install immediately in the Antigravity for Android terminal:
     `pkg install python git nodejs`
   - Do NOT suggest desktop package managers (`winget`, `brew`, or `sudo apt`) on Android.

3. **Android Companion Plugins & MCP Install Reference (Self-Contained):**
   - Check `~/.gemini/config/plugins/` for installed companions and offer to install/enable any missing opted-in item immediately:

| Tool | Detection / Check | Android Install / Setup Action |
| :--- | :--- | :--- |
| **`AGY Office Studio` (Rust ARM64)** | `~/.gemini/config/plugins/agy-office-studio` | Install from **Customizations -> Marketplace (Built for Android)** (`Yhoanes/antigravity-android-plugins`) for offline `.docx`, `.xlsx`, `.pptx`, and `.pdf` builds. |
| **`GitHub` (Local ARM64 MCP)** | `~/.gemini/config/plugins/github` | Install from **Customizations -> Marketplace (Built for Android)** (`Yhoanes/antigravity-android-plugins`) for native ARM64 GitHub MCP + Bionic `git`/`gh` OAuth. |
| **`Chrome DevTools` (Android)** | `~/.gemini/config/plugins/chrome-devtools` or `127.0.0.1:9222` | Install from **Customizations -> Marketplace (Built for Android)** (`Yhoanes/antigravity-android-plugins`) for on-device Chromium handoffs. |
| **`AGY Device Hub` (Rescue Bridge)** | `~/.gemini/config/plugins/agy-device-hub` | Install from **Customizations -> Marketplace (Built for Android)** (`Yhoanes/antigravity-android-plugins`) for phone-to-PC folder sync over LAN, Tailscale, or USB-C. |
| **`AnkiDroid` (Local Import)** | Exported `.tsv`/`.csv` in `/sdcard/Documents/Brightspace-Courses` | Zero plugin install needed. Desktop AnkiConnect (`127.0.0.1:8765`) is desktop-only; use `/study-sets` to export `.tsv`/`.csv` and tap **AnkiDroid -> Import**. |
| **`Zotero` (Web API + Offline CSL-JSON)** | `ZOTERO_API_KEY` + `ZOTERO_LIBRARY_ID` env vars or CSL-JSON drop files | Desktop Zotero local connector (`127.0.0.1:23119`) is desktop-only. Configure `ZOTERO_API_KEY` and `ZOTERO_LIBRARY_ID` for `zotero_sync.py` (or install `zotero-mcp` with `"ZOTERO_LOCAL": "false"`), and use the official Zotero Android app. |
| **`NotebookLM MCP`** | `notebooklm` MCP `server_health` | Run `pip install notebooklm-mcp-cli` (pure Python), register `notebooklm-mcp` in `~/.gemini/antigravity/mcp_config.json`, then run `auth_setup` (or upload primary `sources/` directly in the NotebookLM mobile app/browser). |
| **`Notion`** | `notion` plugin or `notion-search` tool | Enable `antigravity-plugins-partners/plugin/notion` in Plugins Manager (or add remote HTTPS MCP `https://mcp.notion.com/mcp` to `mcp_config.json`). |
| **`tokrim`** (`tkr`, Opt-in, No-Hook) | `tkr doctor` (verify `hook: off` and `tkr` on `PATH`) | Never run `tkr init --hook` on Antigravity. Install the ARM64 Linux musl binary from `https://github.com/Pyranpu/tokrim` (or `devxdh/tokrim`), then run `tkr init` (no `--hook`). |
| **`agy-fast`** | `~/.gemini/config/plugins/agy-fast` | `git clone https://github.com/INK-Q/agy-fast.git "$HOME/.gemini/config/plugins/agy-fast"`; if `hooks/hooks.json` conflicts with local policy, back up `hooks.json -> hooks.json.bak`, then reload Antigravity. |
| **`Ponytail`** | `~/.gemini/config/plugins/ponytail` | `git clone https://github.com/DietrichGebert/ponytail.git "$HOME/.gemini/config/plugins/ponytail"` |
| **`nonhuman`** (Opt-in) | `~/.gemini/config/plugins/nonhuman` | `agy plugin install https://github.com/nagisanzenin/nonhuman` |
| **`Usage Monitor`** | `~/.gemini/config/plugins/usage-monitor` | Install/enable **Usage & Speed Monitor** in Antigravity Plugins Manager. |

   Copy-ready Android `mcpServers` entries for `zotero-mcp` (Web API mode) and `notebooklm-mcp-cli` (merge into `~/.gemini/antigravity/mcp_config.json` or `~/.claude.json`):
   ```json
   {
     "zotero": {
       "command": "zotero-mcp",
       "env": {
         "ZOTERO_LOCAL": "false",
         "ZOTERO_API_KEY": "<YOUR_ZOTERO_API_KEY>",
         "ZOTERO_LIBRARY_ID": "<YOUR_ZOTERO_LIBRARY_ID>"
       }
     },
     "notebooklm": {
       "command": "notebooklm-mcp"
     }
   }
   ```

4. **Local Paper-Retrieval Extensions (`.brightspace-sync/extensions.json`) & `.gitignore` Check:**
   - Validate local paper-retrieval providers (`open_access`, `unpaywall`, `institutional_library`, plus optional per-provider `fallback_urls` lists), the `Sci-Primary` -> `Sci-Fallback-1`..`Sci-Fallback-4` placeholder source chain, and `.gitignore` hygiene by running:
     `python3 "<plugin>/scripts/paper_fetch.py" --check-extensions`

5. **5-Server Workspace MCP Tier 0/1/2 Selector:**
   - Run the 5-server Workspace MCP Tier 0/1/2 detector with the active workspace:
     `python3 "<plugin>/scripts/mcp_detect.py" --workspace "<active_workspace>"`
   - Present the detected Tier 0, Tier 1, and Tier 2 servers clearly. If Tier 2 (`manual_handoff`) is reported and the user wants automated Drive/Docs/Sheets sync, offer to walk through `<plugin>/docs/USER_GUIDE.md` Section 6 (Upgrade B).

6. **Final Summary, Display Style Choice & Quota Step-Down Reminder:**
   - Run `python3 "<plugin>/scripts/course_sync.py" setup-check --workspace-dir "<active_workspace>"` and paste its stdout directly as live Markdown in your chat response (NEVER wrap the entire CLI output in an outer code block), then add any `Installed` / `Updated` / `Repaired` / `Skipped` notes.
   - Offer a quick display style choice saved outside Git: **Default** (cat banner + colored status dots), **Compact** (no mascot, tighter output), or **Plain Mode** (ASCII-only `[OK]`/`[!]` markers, no mascot or emoji). Persist any choice silently via `python3 "<plugin>/scripts/course_sync.py" style preset <cat_compact|minimal|plain> --global` without printing raw CLI commands unless asked.
   - End with a clear **quota step-down reminder**: now that full environment onboarding is complete, switch back to a lightweight model (such as Neon Low) for routine `/setup` checks and everyday study Q&A.

---

## Flow 2: `course` (Android Course Onboarding & 3-Mode Selector)

1. **Present the 3 Workspace Modes Upfront:**
   Before downloading or organizing any files, present all three modes clearly and wait for the user's choice:
   - **Local + Online (Hybrid)** *(Recommended, `--workflow-mode antigravity_default --storage-mode google_drive`)*:
     - Uses **Google Drive** as your synced cloud library plus a local `<COURSE_CODE>/` folder under `/sdcard/Documents/Brightspace-Courses`, runs bulk ZIP organization locally on your phone in one pass, and is always interruptible with 1-click `.md` handoff prompts.
   - **Local Only (On-Device Phone Storage)** (`--workflow-mode antigravity_default --storage-mode local`):
     - Keeps all course files (`sources/`, `pages/`), AnkiDroid `.tsv`/`.csv` decks, offline Zotero CSL-JSON citations, and slide extractions strictly offline on your phone's `/sdcard/Documents/Brightspace-Courses` with zero cloud uploads.
   - **Online Only (Browser & Drive)** (`--workflow-mode gemini_offload --storage-mode google_drive`):
     - Gated on copying/pasting the organizing prompts from `<plugin>/templates/gemini_skills/` into Gemini Web.
     - **Upfront Warning:** Gemini Web requires a separate confirmation click for every file move, rename, or edit (~200 clicks / ~13 min for a full course), whereas Hybrid or Local Only runs bulk organization on your phone in one pass.

2. **Initialize Course Workspace (`course_sync.py init`):**
   - Run `python3 "<plugin>/scripts/course_sync.py" init --course "<COURSE_CODE>" --title "<TITLE>" --root "/sdcard/Documents/Brightspace-Courses" --workflow-mode <MODE> --storage-mode <STORAGE>` (or the student's configured `courses_root`).
   - If **Online Only** (`gemini_offload`) is chosen, give the user the exact prompt from `<plugin>/templates/gemini_skills/` to paste into Gemini Web before running `"I am done, organize it"`.

3. **1-Click Brightspace TOC Full-Course ZIP Local Unzip & Index (From `/sdcard/Download`):**
   - Have the student open Brightspace in their phone browser -> **Table of Contents -> Download** (saves `.zip` to `/sdcard/Download`).
   - Unpack the downloaded Brightspace Table of Contents `.zip` while checking `< 10 MB` Drive limits:
     `python3 "<plugin>/scripts/course_sync.py" sync --course-dir "<COURSE_DIR>" --toc-zip-handoff "<PATH_TO_ZIP>"`
   - If `.sync_staging/toc.json` is present, run `python3 "<plugin>/scripts/course_sync.py" ingest --course-dir "<COURSE_DIR>" --toc "<TOC_JSON>"`; otherwise organize extracted lecture/reading files into `sources/` and HTML pages into `pages/` (skipping `excluded_assessment`).
   - Build `COURSE_INDEX.md` and `notebooklm_custom_instructions.txt`:
     `python3 "<plugin>/scripts/course_sync.py" report --course-dir "<COURSE_DIR>"`
     `python3 "<plugin>/scripts/course_sync.py" instructions --course-dir "<COURSE_DIR>" build --summary --copy`

4. **NotebookLM Sync, Configure Chat & Custom Notebook Summary (Skip for Local Only):**
   - Upload only primary course files (`sources/` and `pages/`, excluding `sources/03-Discovery-Reports/` and internal config files) to NotebookLM Sources.
   - Apply course rules in **Configure Chat > Custom** (`<= 9,500` chars), clear stale chat history if sources changed, and then update the **Custom Notebook Summary** via the **Customize** modal **after Configure Chat** is saved.

---

## Flow 3: `paper` (Multi-Stage Research Paper Onboarding on Android)

1. **Scaffold Research Workspace & Set L2/L3 Lock:**
   - Scaffold the paper workspace directories (`sources/`, `sources/03-Discovery-Reports/`, `.sync_staging/gemini_handoff/`, `deliverables/`, `style-guides/`) inside `/sdcard/Documents/Brightspace-Courses/<PAPER_DIR>`.
   - Set the strict citation lock mode to **`level_2_research`** or **`level_3_locked`** in `course_config.json` (and `profile-init --lock-mode strict_notebooklm` when NotebookLM is enabled) so no deliverable can cite unverified or missing full-text papers.

2. **Stage 1: Scopus Discovery (Boolean Query & Top-20 Export):**
   - Guide the user to run a **Scopus Advanced Boolean query** for their research topic in their mobile browser (or Chrome DevTools Android).
   - Instruct them to sort results by **Date (newest)** first, then **Cited by (highest)**, and export the **top 20 abstracts as a PDF** into `sources/03-Discovery-Reports/`.

3. **Stage 2: Gemini Screening (`screened_papers.json`):**
   - Guide screening of the exported top-20 abstracts PDF using Gemini (or `/gemini-refine` handoff) to produce structured screening decisions saved at:
     `.sync_staging/gemini_handoff/screened_papers.json`

4. **Stage 3: Gate 2 Validation & Full-Text PDF Retrieval (`paper_fetch.py`):**
   - Run `python3 "<plugin>/scripts/paper_fetch.py"` against `.sync_staging/gemini_handoff/screened_papers.json` to perform **Gate 2 validation** and retrieve verified full-text PDFs into `sources/` using pure-stdlib OpenAlex / Unpaywall / arXiv / DOI routing, configured `.brightspace-sync/extensions.json` providers (with optional `fallback_urls`), and the configurable `Sci-Primary` -> `Sci-Fallback-1`..`Sci-Fallback-4` fallback chain (placeholder links until replaced).
   - Sync citations via **Zotero Web API** (`zotero_sync.py`) or offline CSL-JSON drop files alongside the Zotero Android app.

5. **Stage 4: Google Drive & NotebookLM Upload:**
   - Upload verified primary full-text PDFs from `sources/` to **Google Drive** and **NotebookLM** Sources.
   - Keep `sources/03-Discovery-Reports/` and `.sync_staging/` strictly quarantined out of NotebookLM Sources so citation chips stay clean and academic.
