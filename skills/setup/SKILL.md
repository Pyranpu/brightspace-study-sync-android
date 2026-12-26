---
name: setup
description: Guided setup and live connection check for your study workspace on the official Google Antigravity Mobile app (Remote Control & Remote Agents); checks Google Drive, NotebookLM, Zotero Web API, Notion, connected plugins, and Style Reference.
argument_hint: "[optional checks]"
allowed_tools: Bash, Read
---

# Setup (Google Antigravity Mobile / Android)

Use this skill when the user invokes `/setup` or asks to verify, fix, or configure their study workflow from the official **Google Antigravity** mobile app (Android 14+, Remote Control paired computer or cloud Remote Agents) or an optional local Android/Termux session.

> Plugin script path: use `python3 ~/.gemini/config/plugins/brightspace-study-sync/scripts/course_sync.py` (or `.agents/plugins/brightspace-study-sync/scripts/course_sync.py` in a Remote Agents repo, or `py -3` on a paired Windows Remote Control machine if bare `python` hits the Store stub).

**Immediate Offer-to-Install Rule:** Whenever a required or optional piece (`NotebookLM MCP`, `Google Drive`, companion plugins, etc.) is missing, **offer to install and configure it immediately** rather than handing the user manual setup steps. For zero-input packages or plugins, let the user approve with one tap in Antigravity Mobile and run the install automatically; for official Marketplace toggles (**Settings -> Manage plugins**) or browser sign-in (`auth_setup`, Google Drive OAuth via mobile browser takeover), complete any local prerequisite first and guide only the single tap or sign-in click.

**Strict Agent-Only Guardrail:** Everything inside Step A, Step C branching logic, and tool call notes is strictly internal to the agent. NEVER print internal instructions, tool names, conditional hints, or parenthetical branching notes in your reply to the user. Run all checks silently first, then write a warm, clear, student-friendly response.

**First-Line-Only & Honest Model-Escalation Guardrails:** Keep `/setup` lightweight (designed to run on lightweight/fast models). Detect the execution surface (Remote Control paired computer, Remote Agents cloud, or local Android/Termux) silently without asking survey questions, run Drive and NotebookLM pre-checks silently, and propose the default Drive study root cleanly. Tell students to paste any suggested slash command as the **first line of a new chat message** (never say "on Line 1"). When a task needs heavy environment installation, full course bulk onboarding, or multi-stage research-paper setup, honestly recommend `/setupfull` or a higher-tier model rather than straining a lightweight session.

## Step A: Mandatory Silent Checks (Before Printing Anything)

Run all six checks silently before writing a single word to the user:

1. **Runtime & execution surface:** Confirm Python 3.10+ (`python3 --version` or `py -3 --version`), detect whether running on a paired **Remote Control** workstation, a cloud **Remote Agents** environment, or local Android/Termux (`/sdcard/Documents` vs. `~/Documents/Brightspace-Courses`). Detect Gemini vs. Claude statefully without asking a survey question.
2. **NotebookLM connection:** Call `notebooklm` MCP `server_health` to check whether the server is reachable and `authenticated` is `true`. If `authenticated` is `true`, also call `notebook_list` to confirm live access. Never ask the user to tell you to check NotebookLM.
3. **Browser takeover & Gemini web bridge readiness:**
   - Check whether the `browser` subagent is available (Antigravity Mobile streams active browser subagents and forwarded `127.0.0.1:9495` localhost apps so the user can take over and sign in from their phone).
   - Run `python3 "<plugin>/scripts/gemini_refine.py" state --workspace "<active_workspace>"` (or inspect `sync.gemini_web` in `course_config.json` / `.brightspace-sync/gemini_state.json`) to see whether a Gemini thread URL is already pinned or `sign_in_needed` is set.
4. **Connected & companion plugins:** Check `~/.gemini/config/plugins/` (and `.agents/plugins/` when present) for official Google Workspace / GitHub / Notion plugins as well as cross-platform companions (`usage-monitor`, `agy-fast`, `ponytail`, `tokrim`). Also inspect the active workspace scope (`course_folder`, `main_plugin_repo`, or `out_of_folder`).
5. **Notion plugin availability:** Check whether `~/.gemini/config/plugins/notion` exists or whether `notion-search` / `notion-create-pages` tools are available in the session (works natively over HTTPS and syncs to the Notion Android app).
6. **Google Drive, saved profile, and Style Reference:**
   - Call `list_plugin_accounts` to check if `gdrive` is signed in (skip on Claude Code and check `~/.claude.json` / `./.mcp.json` instead).
   - Run `python3 "<plugin>/scripts/course_sync.py" profile-show` to inspect `courses_root`, `study_style`, `default_google_drive_enabled`, `drive_folder_id`, `drive_folder_name`, `default_notebooklm_enabled`, and `default_lock_mode`.
   - Check the active workspace or `courses_root` for any existing `course_config.json` with a linked `root_folder_id` / `drive_folder_id` or `drive_folder_name`.
   - Check for any existing Style Card (`style-guides/*.md` in the course workspace or `~/.gemini/config/plugins/match-my-writing-style`), and confirm `skills/build-course-style/references/default-starter-style.md` is ready as the built-in fallback.

## Step B: Crisp Live Status Snapshot & Minimal Menu

Run `python3 "<plugin>/scripts/course_sync.py" setup-check --workspace-dir "<active_workspace>"` first and paste its stdout directly as live Markdown in your chat response (NEVER wrap the entire CLI output in an outer code block, and do not rewrite or reformat the table prose). The built-in text mascot is self-contained inside `ui_style.py`.

Present a warm, readable, minimal menu-first response built from the real Step A findings. Keep raw internal config paths, companion plugin install URLs, and CLI flags hidden behind explicit user requests or `/setupfull` instead of printing them up front on first-time onboarding. Include these parts in order, keeping every line natural and free of developer jargon:

1. **What would you like to do next?** (show a brief, uncluttered 3-choice plain-English menu right after the status snapshot, putting the zero-sign-in first win first):
   - **Import your first Brightspace course (works right now, zero extra sign-ins):** Download your course `.zip` from Brightspace (**Table of Contents -> Download**), tell me the filename or path, and I will organize it cleanly in seconds.
   - **Connect cloud study tools (optional 1-click upgrades):** Connect **NotebookLM**, **Google Drive**, or official Google Workspace plugins in **Settings -> Manage plugins** on Antigravity Mobile.
   - **Choose display style:** Switch between **Default** (cat banner and colored status dots), **Compact** (no mascot, tighter output), or **Plain Mode** (ASCII-only `[OK]`/`[!]` markers, saved outside Git).
2. **Brief Connection Notes (Only What Needs Attention):**
   - Summarize only the items from Step A that actually need action (`NotebookLM`, `Google Drive`, `Style Reference`, or optional `Notion Master Semester Hub`), reminding the student that course ZIP import works immediately even before connecting cloud tools.
   - Only share technical details (such as `notebooklm-mcp-cli`, Zotero Web API env vars, `.agents/plugins/` paths, or companion plugin URLs) when the user explicitly asks for them, runs `/setupfull`, or is on Claude Code.
3. **Quota & Context Tip (2 short lines max, tailored to the detected runtime):**
   - **If Gemini on a Google plan is detected:** Local Python scripts sort courses with zero tokens while NotebookLM handles heavy course reading on its own quota; start a **new thread** or run `/compact` when context fills up.
   - **If Claude is detected:** Local Python scripts handle course sorting; `/gemini-refine` packages feedback locally for Gemini web, and starting a fresh chat or running `/compact` keeps sessions lean.
4. **Short Footer Line & Copy-Ready Next Commands:** End with one brief line letting the student know they can reply in plain English with their choice, ask *"Update Brightspace Study Sync to the latest version"* anytime, or paste any of these as the first line of a new chat message:
   - `/features` for a quick tour of everything this plugin can do on mobile and desktop
   - `/setupfull course` for full course setup, 2-way NotebookLM linking, and strictness rules
   - `/setupfull plugins` for optional companion plugins and mobile integrations
   - `/study-sets` for AnkiDroid MCQ decks, cheat sheets, or practice drills

**Agent Rule for Flashcards & AnkiDroid (Never Print as a Rule):**
- Route flashcards to **NotebookLM** (`/notebook-studio`) by default.
- When suggesting Anki for mobile users, route to **AnkiDroid local `.tsv`/`.csv` import** (with verified MCQ `Front` A-D options and `Back` bold answer + citation; desktop AnkiConnect `127.0.0.1:8765` is available only on paired desktop hosts) in three cases: (a) the user hits trouble syncing NotebookLM and still wants flashcards, (b) the user is detected on **Claude**, or (c) the user explicitly asks for an Anki or AnkiDroid deck.

**Do NOT include** any "Built-In Research Foundation" or "Source Grounding" blocks in `/setup` output (those live in `README.md`).

## Step C: Guided One-Step-at-a-Time Setup (Never a Multi-Question Survey)

Only guide the user through what they picked or what still needs attention from Step A. Handle **one clear step at a time**, waiting for their reply before moving to the next item:

1. **If the user chooses to import a Brightspace course right away (First Win before OAuth):**
   - Do not block them on NotebookLM or Google Drive sign-ins. Ask for their downloaded Brightspace Table of Contents `.zip` path (or course code + title) and run local course initialization + ZIP extraction immediately (`python3 "<plugin>/scripts/course_sync.py" init` + `sync --toc-zip-handoff` + `report` + `instructions build --summary --copy`), then celebrate the organized folder and offer to connect NotebookLM or Google Drive next.
2. **If connecting NotebookLM (optional cloud upgrade, 2 ways to create):**
   - **Way A (Automatic via MCP):** If `notebooklm` MCP is not installed/registered yet, offer to install `notebooklm-mcp-cli` (`pip install notebooklm-mcp-cli` or `uv tool install notebooklm-mcp-cli` on a paired desktop) and add its server entry (`~/.gemini/antigravity/mcp_config.json`) once confirmed, then run `auth_setup` (using Antigravity Mobile browser takeover if on phone) and `notebook_create`.
   - **Way B (Manual Browser URL):** Open `notebooklm.google.com`, tap **+ New notebook**, paste the notebook URL into **Study Panel -> Settings -> NotebookLM URL -> Save** (or save it in `course_config.json`), upload only primary files from `sources/` and `pages/`, and paste `notebooklm_custom_instructions.txt` into **Configure Chat > Custom**.
3. **If connecting Google Drive (root study folder):**
   - If `gdrive` is not signed in yet, guide the student to open **Settings -> Manage plugins** in the official Google Antigravity Android app (under **Remote plugins** or **`<Computer> plugins`**) and enable **Google Drive**, then continue once connected.
   - If `gdrive` is signed in but no root study folder (`drive_folder_id`) is saved in their profile yet, propose creating a root **Google Drive** study folder (for example, `Brightspace Study Hub`). Once confirmed, create it with `gdrive mutate mkdir` and save it via `python3 "<plugin>/scripts/course_sync.py" profile-init --drive-enabled --drive-folder-id "<ID>" --drive-folder-name "<NAME>"` (and to any active `course_config.json`).
4. **Course project folders & mobile Study Sources Panel:**
   - Start right away with zero upfront folder setup (paired desktop defaults to `~/Downloads`, or `/sdcard/Documents/Brightspace-Courses` on local Android/Termux unless a custom `courses_root` is saved in `profile.json`).
   - Briefly explain that each synced course gets its own `<COURSE_CODE>/` folder so **Study Sources**, `manifest.json`, `course_config.json`, and `AGENTS.md` stay isolated per course, and that the `127.0.0.1:9495` Study Sources Panel streams directly into Antigravity Mobile via forwarded localhost.
5. **Optional Master Notion Semester Hub, Official Plugins & Personal Style Reference:**
   - Ask if they would like to enable `/notion-hub` (syncs straight to the Notion Android app), connect official **Google Docs / Sheets / Slides** or **GitHub** plugins in **Settings -> Manage plugins**, or drop in a past assignment/rubric for `/build-course-style`.
6. **If everything is already `Ready`:**
   - Confirm everything is connected and ready, remind them to open each course's `<COURSE_CODE>/` folder as its own project so **Study Sources** stays isolated, and ask which course they want to sync first (or whether they want to update `drive_folder_name`, `courses_root`, or `study_style`).
7. **Optional Display Style Choice (Quick 1-Line Preference):**
   - Offer the user a quick display style choice saved outside Git: **Default** (cat banner with colored status dots), **Compact** (no mascot and tighter output), or **Plain Mode** (ASCII-only `[OK]`/`[!]` markers with no mascot or emoji). Persist any choice silently via `python3 "<plugin>/scripts/course_sync.py" style preset <cat_compact|minimal|plain> --global` without printing raw CLI flags unless asked.

## Step D: Save Personal Defaults (When Updating Settings)

Whenever the user asks to save or update defaults (`drive_folder_id`, `drive_folder_name`, `courses_root`, `study_style`, Drive or NotebookLM flags), run `course_sync.py profile-init` using only supported flags:

```bash
python3 "<plugin>/scripts/course_sync.py" profile-init \
  --name "<OPTIONAL_NAME>" \
  --root "<COURSES_ROOT>" \
  --study-style "<balanced|exam_cram|deep_conceptual|flashcards>" \
  [--drive-enabled] \
  [--drive-folder-id "<DRIVE_FOLDER_ID>" --drive-folder-name "<DRIVE_FOLDER_NAME>"] \
  [--notebooklm-enabled --lock-mode strict_notebooklm] \
  [--include-videos]
```

Valid `--study-style` values are `balanced`, `deep_conceptual`, `exam_cram`, and `flashcards`. Valid `--lock-mode` values are `local_only`, `local_and_notebooklm`, and `strict_notebooklm`.
