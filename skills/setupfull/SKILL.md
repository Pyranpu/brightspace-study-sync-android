---
name: setupfull
description: Full environment, official Google Antigravity Mobile plugin, course, and research-paper onboarding wizard for Brightspace Study Sync (Android).
argument_hint: "<plugins|course|paper>"
disable_model_invocation: true
allowed_tools: Bash, Read, Write, Edit
---

# Setup Full (Google Antigravity Mobile / Android)

Use this skill when the user invokes `/setupfull` with `plugins`, `course`, or `paper` from the official **Google Antigravity** mobile app (Android 14+, Remote Control paired computer or cloud Remote Agents) to run full environment installation, course onboarding, or research-paper scaffolding. For quick connection checks on a lightweight model, use `/setup`.

> Plugin script path: use `python3 ~/.gemini/config/plugins/brightspace-study-sync/scripts/<script>.py` (or `.agents/plugins/brightspace-study-sync/scripts/<script>.py` in a Remote Agents repo, `py -3` on a paired Windows Remote Control machine, or `${CLAUDE_PLUGIN_ROOT}/scripts/` on Claude Code).

**Toggle-On Immediate Install Policy:** Never dump manual install docs on a user when a tool is missing. Instead, group missing items into:
- **Zero-Input Auto-Install:** Tools you can install and configure completely once approved with one tap (`agy plugin install`, `pip install notebooklm-mcp-cli`, `agy-fast`, `Ponytail`, `nonhuman`, `tokrim` no-hook). Offer a simple yes/toggle prompt and run the install immediately.
- **Mobile Tap / Sign-In Required:** Items that need one tap inside **Settings -> Manage plugins** in the official Google Antigravity Android app (**Google Drive**, **Google Docs**, **Sheets**, **Slides**, **GitHub**, **Notion**, **Usage Monitor**), QR-code Remote Control pairing, browser takeover sign-in (`NotebookLM` `auth_setup`), **AnkiDroid** local `.tsv`/`.csv` import, or **Zotero Web API** key entry. Auto-install every local prerequisite first, then guide only that single user action.

**Strict Agent-Only Guardrail:** Run pre-checks silently before replying. Never print internal branching notes, raw tool names, or parenthetical agent instructions in user-facing output.

**First-Line-Only & Honest Model-Escalation Guardrails:** Tell students to paste any suggested slash command as the **first line of a new chat message** (never say "on Line 1"). `/setupfull` orchestrates multi-step installs and workspace scaffolding; if a sub-step needs a heavier reasoning model, tell the user honestly, and once heavy onboarding finishes, remind them to step back down to a fast, lightweight model for routine `/setup` checks and daily chat.

**Canonical Naming:** Always use **Cheat Sheet** when referring to condensed module reference sheets.

## Argument Routing

- `/setupfull plugins` -> Run **Flow 1: Official Mobile Plugins & Environment**.
- `/setupfull course` -> Run **Flow 2: Course Onboarding**.
- `/setupfull paper` -> Run **Flow 3: Research Paper Onboarding**.
- If no argument is provided, present a clean 3-item plain-English menu and wait for the user's choice:
  1. **Plugins & mobile environment:** Enable official Antigravity Mobile plugins (Remote or paired computer) and verify CLI tools.
  2. **Link a course:** Set up a Brightspace course workspace and storage mode.
  3. **Research paper:** Scaffold a multi-stage literature review workspace.

---

## Flow 1: `plugins` (Official Google Antigravity Mobile Plugins & Environment)

1. **Detect Execution Surface & Ask What to Toggle On:**
   - Detect whether the session is running on a **paired Remote Control computer** (Windows, macOS, or Linux), a cloud **Remote Agents** container, or an optional **local Android/Termux** shell, plus active runtime (Google Antigravity Gemini vs. Claude Code).
   - If `.brightspace-sync/plugins_manifest.json` exists in the workspace, read its opt-in flags (`true`/`false` per tool).
   - If `.brightspace-sync/plugins_manifest.json` is absent, do not dump raw tool names and force an immediate choice. First ask how the user wants to proceed, putting this option first as **(Recommended)**:
     1. *(Recommended)* `"Give me more details on the plugins, and how I can use them on Android before I choose?"`
     2. `"I already know which ones I want, let me pick from the list."`
     3. `"Skip optional plugins for now."`
   - If the user picks the recommended option, give a concise, plain-English overview of what each optional tool does on Android:
     - **Google Workspace Plugins (Drive, Docs, Sheets, Slides, Gmail, Calendar):** Official built-in plugins managed under **Settings -> Manage plugins** in Google Antigravity Mobile; sync course libraries, generate Docs/Sheets study guides, and track deadlines across phone and desktop.
     - **GitHub Plugin:** Official plugin for connecting course or project repositories to **Remote Agents** so you can kick off tasks even with your laptop closed.
     - **AnkiDroid (`.tsv`/`.csv` Local Import):** Native Android flashcard workflow. Brightspace Study Sync exports UTF-8 `.tsv`/`.csv` decks (with verified MCQ A-D choices on `Front` and bold answer + citation on `Back`) ready for **AnkiDroid -> Import** (paired desktop users can also use Desktop AnkiConnect `127.0.0.1:8765`).
     - **Zotero (Web API + Offline CSL-JSON + Zotero Android):** Syncs course/research citations via Zotero Web API or offline CSL-JSON drop files alongside the official Zotero Android app (local desktop Zotero `127.0.0.1:23119` works only on a paired desktop).
     - **NotebookLM MCP:** Syncs primary course sources into NotebookLM for source-locked Q&A and Studio outputs.
     - **Notion:** Builds one Master Semester Hub over HTTPS straight into the Notion Android app.
     - **Terminal Output Trimmer (`tokrim` / `tkr`, Opt-in, No-Hook):** Trims repetitive terminal, test, and git noise locally so quotas last longer.
     - **Usage Monitor / `agy-fast` / `Ponytail` / `nonhuman`:** Quota tracking, faster workspace edits, minimal-diff code review, and opt-in minimal-diff execution (note: keep `nonhuman` disabled when writing study guides or shared academic deliverables).
   - Never force-install opted-out tools.

2. **Core CLI Prerequisites (`python3`, `git`, `node`):**
   - Check `python3 --version` (or `py -3 --version`, 3.10+ required), `git --version`, and `node --version` (optional).
   - If missing on a paired computer, offer the host OS install (`winget`/`brew`/`apt`); if running locally in Termux on Android, offer `pkg install python git`.

3. **Official Mobile Plugins & Companion Install Reference (Self-Contained):**
   - Check installed plugins in `~/.gemini/config/plugins/` (or `.agents/plugins/` for Remote Agents) and offer to install/enable any missing opted-in item immediately:

| Tool | Detection / Check | Install / Setup Action |
| :--- | :--- | :--- |
| **Google Workspace (Drive, Docs, Sheets, Slides, Calendar)** | `list_plugin_accounts` or official Workspace tools | Enable under **Settings -> Manage plugins** (**Remote plugins** or **`<Computer> plugins`**) in the official Google Antigravity Android app. |
| **GitHub (Official Plugin)** | GitHub tools or `~/.gemini/config/plugins/github` | Enable **GitHub** under **Settings -> Manage plugins** in Google Antigravity Mobile to connect repos to Remote Agents. |
| **`AnkiDroid` (Local Import)** | Exported `.tsv`/`.csv` in course `notes/study-sets/` or `Download` | Zero plugin install needed on mobile; use `/study-sets` to export `.tsv`/`.csv` and tap **AnkiDroid -> Import**. (On a paired desktop, AnkiConnect `127.0.0.1:8765` is also supported.) |
| **`Zotero` (Web API + Offline CSL-JSON)** | `ZOTERO_API_KEY` + `ZOTERO_LIBRARY_ID` env vars or CSL-JSON drop files | Configure `ZOTERO_API_KEY` and `ZOTERO_LIBRARY_ID` for `zotero_sync.py` (or install `zotero-mcp` with `"ZOTERO_LOCAL": "false"` for cloud/mobile use), paired with the official Zotero Android app. |
| **`NotebookLM MCP`** | `notebooklm` MCP `server_health` | Run `uv tool install notebooklm-mcp-cli` (or `pip install notebooklm-mcp-cli`), register `notebooklm-mcp` in `~/.gemini/antigravity/mcp_config.json`, then run `auth_setup` (sign in via Antigravity Mobile browser takeover when on phone). |
| **`Notion`** | `notion` partner plugin or `notion-search` tool | Enable `antigravity-plugins-partners/plugin/notion` under **Settings -> Manage plugins** (or add remote HTTPS MCP `https://mcp.notion.com/mcp`). |
| **`tokrim`** (`tkr`, Opt-in, No-Hook) | `tkr doctor` (verify `hook: off` and `tkr` on `PATH`) | Never run `tkr init --hook` on Antigravity. Install from `https://github.com/Pyranpu/tokrim` (or `devxdh/tokrim`), then run `tkr init` (no `--hook`). |
| **`agy-fast`** | `~/.gemini/config/plugins/agy-fast` | `agy plugin install https://github.com/INK-Q/agy-fast` (or `git clone` into `~/.gemini/config/plugins/agy-fast`). |
| **`Ponytail`** | `~/.gemini/config/plugins/ponytail` | `agy plugin install https://github.com/DietrichGebert/ponytail` |
| **`nonhuman`** (Opt-in) | `~/.gemini/config/plugins/nonhuman` | `agy plugin install https://github.com/nagisanzenin/nonhuman` |
| **`Usage Monitor`** | `~/.gemini/config/plugins/usage-monitor` | Enable **Usage & Speed Monitor** in Antigravity Plugins Manager. |

   Copy-ready `mcpServers` entries for `zotero-mcp` (Web API mode) and `notebooklm-mcp-cli` (merge into `~/.gemini/antigravity/mcp_config.json` or `~/.claude.json`):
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
   - Present the detected Tier 0, Tier 1, and Tier 2 servers clearly.

6. **Final Summary, Display Style Choice & Quota Step-Down Reminder:**
   - Run `python3 "<plugin>/scripts/course_sync.py" setup-check --workspace-dir "<active_workspace>"` and paste its stdout directly as live Markdown in your chat response (NEVER wrap the entire CLI output in an outer code block), then add any `Installed` / `Updated` / `Repaired` / `Skipped` notes.
   - Offer a quick display style choice saved outside Git: **Default** (cat banner + colored status dots), **Compact** (no mascot, tighter output), or **Plain Mode** (ASCII-only `[OK]`/`[!]` markers, no mascot or emoji). Persist any choice silently via `python3 "<plugin>/scripts/course_sync.py" style preset <cat_compact|minimal|plain> --global` without printing raw CLI commands unless asked.
   - End with a clear **quota step-down reminder**: now that full environment onboarding is complete, switch back to a fast, lightweight model for routine `/setup` checks and everyday study Q&A.

---

## Flow 2: `course` (Course Onboarding & 3-Mode Selector)

1. **Present the 3 Workspace Modes Upfront:**
   Before downloading or organizing any files, present all three modes clearly and wait for the user's choice:
   - **Local + Online (Hybrid)** *(Recommended, `--workflow-mode antigravity_default --storage-mode google_drive`)*:
     - Uses **Google Drive** as your synced cloud library plus a `<COURSE_CODE>/` folder on your paired computer (or Remote Agents repo), runs bulk ZIP organization in one pass, and is always interruptible with 1-click `.md` handoff prompts.
   - **Local Only (Private Storage)** (`--workflow-mode antigravity_default --storage-mode local`):
     - Keeps all course files (`sources/`, `pages/`), AnkiDroid `.tsv`/`.csv` decks, and offline Zotero CSL-JSON citations strictly local with zero cloud uploads.
   - **Online Only (Browser & Drive)** (`--workflow-mode gemini_offload --storage-mode google_drive`):
     - Gated on copying/pasting the organizing prompts from `<plugin>/templates/gemini_skills/` into Gemini Web.
     - **Upfront Warning:** Gemini Web requires a separate confirmation click for every file move, rename, or edit (~200 clicks / ~13 min for a full course), whereas Hybrid or Local Only runs bulk organization in one pass.

2. **Initialize Course Workspace (`course_sync.py init`):**
   - Run `python3 "<plugin>/scripts/course_sync.py" init --course "<COURSE_CODE>" --title "<TITLE>" --workflow-mode <MODE> --storage-mode <STORAGE>` inside the student's `courses_root`.
   - If **Online Only** (`gemini_offload`) is chosen, give the user the exact prompt from `<plugin>/templates/gemini_skills/` to paste into Gemini Web before running `"I am done, organize it"`.

3. **1-Click Brightspace TOC Full-Course ZIP Local Unzip & Index:**
   - Have the student download their course `.zip` from Brightspace (**Table of Contents -> Download**).
   - Unpack the downloaded Brightspace Table of Contents `.zip` while checking `< 10 MB` Drive limits:
     `python3 "<plugin>/scripts/course_sync.py" sync --course-dir "<COURSE_DIR>" --toc-zip-handoff "<PATH_TO_ZIP>"`
   - If `.sync_staging/toc.json` is present, run `python3 "<plugin>/scripts/course_sync.py" ingest --course-dir "<COURSE_DIR>" --toc "<TOC_JSON>"`; otherwise organize extracted lecture/reading files into `sources/` and HTML pages into `pages/` (skipping `excluded_assessment`).
   - Build `COURSE_INDEX.md` and `notebooklm_custom_instructions.txt`:
     `python3 "<plugin>/scripts/course_sync.py" report --course-dir "<COURSE_DIR>"`
     `python3 "<plugin>/scripts/course_sync.py" instructions --course-dir "<COURSE_DIR>" build --summary --copy`

4. **NotebookLM Sync, Configure Chat & Custom Notebook Summary (Skip for Local Only):**
   - **2 ways to create/link a notebook:** (a) Create and link automatically via `notebooklm` MCP (`notebook_create`), OR (b) open `notebooklm.google.com`, tap **+ New notebook**, and paste the URL into **Study Panel -> Settings -> NotebookLM URL -> Save**.
   - Upload only primary course files (`sources/` and `pages/`, excluding `sources/03-Discovery-Reports/` and internal config files) to NotebookLM Sources.
   - Apply course rules in **Configure Chat > Custom** (`<= 9,500` chars), clear stale chat history if sources changed, and then update the **Custom Notebook Summary** via the **Customize** modal **after Configure Chat** is saved.

---

## Flow 3: `paper` (Multi-Stage Research Paper Onboarding)

1. **Scaffold Research Workspace & Set L2/L3 Lock:**
   - Scaffold the paper workspace directories (`sources/`, `sources/03-Discovery-Reports/`, `.sync_staging/gemini_handoff/`, `deliverables/`, `style-guides/`).
   - Set the strict citation lock mode to **`level_2_research`** or **`level_3_locked`** in `course_config.json` (and `profile-init --lock-mode strict_notebooklm` when NotebookLM is enabled) so no deliverable can cite unverified or missing full-text papers.

2. **Stage 1: Scopus Discovery (Boolean Query & Top-20 Export):**
   - Guide the user to run a **Scopus Advanced Boolean query** for their research topic (using mobile browser takeover if on phone).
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

---

## What to do next

Tell the student to paste the command they want as the first line of a new chat message:
- **After `/setupfull plugins`:** Paste `/setupfull course` to link your first course (or `/features` to see what each add-on gives you).
- **After `/setupfull course`:** Paste `/course-cloud-sync` to upload new files, or `/notebook-studio flashcards` to generate flashcards on NotebookLM's separate quota.
- **Need to keep studying while AGY usage resets?** Paste `/gemini-refine` to hand off to Gemini Web (with FxckMcp reading/editing your paired PC's study files) and pull changes back later.
- **After `/setupfull paper`:** Open your Study Panel (`"Open the Study Sources panel"` on Remote Control or `http://127.0.0.1:9495` in Termux standalone) to verify your primary PDFs are locked, or run `/course-cloud-sync` to upload them to NotebookLM.
