---
name: setup
description: Guided setup and live connection check for your Android study workspace; checks storage access, NotebookLM, Google Drive, Zotero Web API, Notion, Android companion plugins, and Style Reference.
argument_hint: "[optional checks]"
allowed_tools: Bash, Read
---

# Setup (Android)

Use this skill when the user invokes `/setup` or asks to verify, fix, or configure their study workflow inside **Antigravity for Android**.

> Plugin script path: use `python3 ~/.gemini/config/plugins/brightspace-study-sync/scripts/course_sync.py` inside Antigravity for Android (ARM64 Bionic userspace; install Python 3.10+ with `pkg install python` if missing). Default local course root is `/sdcard/Documents/Brightspace-Courses` (falling back to `~/Documents/Brightspace-Courses` if `/sdcard` storage access is not granted yet).

**Immediate Offer-to-Install Rule:** Whenever a required or optional piece (`python3`, `NotebookLM MCP`, `Google Drive`, Android companion plugins, etc.) is missing, **offer to install and configure it immediately** rather than handing the user manual setup steps. For zero-input packages or plugins, let the user toggle them on with a simple yes and run the install automatically; for Android storage permissions (`MANAGE_EXTERNAL_STORAGE`), Marketplace toggles, or browser-auth items (`auth_setup`, Google Drive OAuth), complete any local prerequisite first and guide only the single tap or sign-in click.

**Strict Agent-Only Guardrail:** Everything inside Step A, Step C branching logic, and tool call notes is strictly internal to the agent. NEVER print internal instructions, tool names, conditional hints, or parenthetical branching notes (such as `(If no, launch...)`, `(Start syncing...)`, or `(Only suggest AnkiDroid if...)`) in your reply to the user. Run all checks silently first, then write a warm, clear, student-friendly response.

**Line-1-Only & Honest Model-Escalation Guardrails:** Keep `/setup` lightweight (designed to run on lightweight/fast models). Detect the Android runtime and storage state silently without asking survey questions, run Drive and NotebookLM pre-checks silently, and propose the default Drive study root cleanly. Keep any prompt/trigger handoff bare on Line 1 only. When a task needs heavy environment installation, full course bulk onboarding, or multi-stage research-paper setup, honestly recommend `/setupfull` or a higher-tier model rather than straining a lightweight session.

## Step A: Mandatory Silent Checks (Before Printing Anything)

Run all six checks silently before writing a single word to the user:

1. **Android runtime & storage access:** Confirm `python3 --version` (3.10+) and check whether `/sdcard/Documents` is readable/writable (confirming `MANAGE_EXTERNAL_STORAGE` is granted in Antigravity for Android) and whether `/sdcard/Download` exists for mobile browser Brightspace `.zip` exports. Detect whether the session is running **Gemini on a Google plan** (Antigravity Gemini tools, `notebooklm` MCP, `list_plugin_accounts`) or **Claude** (`CLAUDE.md` / Claude Code environment) without asking a survey question.
2. **NotebookLM connection:** Call `notebooklm` MCP `server_health` to check whether the server is reachable and `authenticated` is `true`. If `authenticated` is `true`, also call `notebook_list` to confirm live access. Never ask the user to tell you to check NotebookLM.
3. **Mobile browser & Gemini web bridge readiness:**
   - Check whether **Chrome DevTools (Android)** (`127.0.0.1:9222`) or the `browser` subagent is available in this Antigravity for Android session.
   - Run `python3 "<plugin>/scripts/gemini_refine.py" state --workspace "<active_workspace>"` (or inspect `sync.gemini_web` in `course_config.json` / `.brightspace-sync/gemini_state.json`) to see whether a Gemini thread URL is already pinned or `sign_in_needed` is set.
4. **Android companion plugins:** Check `~/.gemini/config/plugins/` for Android-native ARM64 Marketplace companions (`agy-office-studio`, `github`, `chrome-devtools`, `agy-device-hub`) as well as cross-platform companions (`usage-monitor`, `agy-fast`, `ponytail`) and whether `tkr` (`tokrim`) is on `PATH`. Also inspect the active workspace scope (`course_folder`, `main_plugin_repo`, or `out_of_folder`).
5. **Notion plugin availability:** Check whether `~/.gemini/config/plugins/notion` exists or whether `notion-search` / `notion-create-pages` tools are available in the session (works natively over HTTPS on Android).
6. **Google Drive, saved profile, and Style Reference:**
   - On Antigravity for Android, call `list_plugin_accounts` to check if `gdrive` is signed in (skip `list_plugin_accounts` on Claude Code and check `~/.claude.json` / `./.mcp.json` instead).
   - Run `python3 "<plugin>/scripts/course_sync.py" profile-show` to inspect `courses_root`, `study_style`, `default_google_drive_enabled`, `drive_folder_id`, `drive_folder_name`, `default_notebooklm_enabled`, and `default_lock_mode`.
   - Check `/sdcard/Documents/Brightspace-Courses` (or the configured `courses_root`) for any existing `course_config.json` with a linked `root_folder_id` / `drive_folder_id` or `drive_folder_name`.
   - Check for any existing Style Card (`style-guides/*.md` in the course workspace or `~/.gemini/config/plugins/match-my-writing-style`), and confirm `skills/build-course-style/references/default-starter-style.md` is ready as the built-in fallback.

## Step B: Crisp Live Status Snapshot & Minimal Menu

Run `python3 "<plugin>/scripts/course_sync.py" setup-check --workspace-dir "<active_workspace>"` first and paste its stdout directly as live Markdown in your chat response (NEVER wrap the entire CLI output in an outer code block, and do not rewrite or reformat the table prose). The built-in text mascot is self-contained inside `ui_style.py` and does not require any external plugin.

Present a warm, readable, minimal menu-first response built from the real Step A findings. Keep raw internal config paths, companion plugin install URLs, and CLI flags hidden behind explicit user requests or `/setupfull` instead of printing them up front on first-time onboarding. Include these parts in order, keeping every line natural and free of developer jargon:

1. **What would you like to do next?** (show a brief, uncluttered 3-choice plain-English menu right after the status snapshot, putting the zero-sign-in local Android win first):
   - **Import your first Brightspace course (works offline on your phone, zero extra sign-ins):** Open your course in your phone browser -> **Table of Contents** -> tap **Download** once (saves to `/sdcard/Download`), then share the ZIP path or filename here and I will organize it locally into `/sdcard/Documents/Brightspace-Courses` in seconds.
   - **Connect cloud study tools or Android companions (optional 1-click upgrades):** Connect NotebookLM or Google Drive, or add native Android plugins like AGY Office Studio for offline `.docx`/`.xlsx`/`.pdf` generation.
   - **Choose display style:** Switch between **Default** (cat banner and colored status dots), **Compact** (no mascot, tighter output), or **Plain Mode** (ASCII-only `[OK]`/`[!]` markers, saved outside Git).
2. **Brief Connection Notes (Only What Needs Attention):**
   - Summarize only the items from Step A that actually need action (Android `/sdcard` storage access if missing, `NotebookLM`, `Google Drive`, `Style Reference`, or optional `Notion Master Semester Hub`), reminding the student that local on-device course import works immediately even offline.
   - Only share technical details (such as `pkg install python`, `notebooklm-mcp-cli`, Zotero Web API env vars, companion plugin Marketplace IDs, or internal config paths) when the user explicitly asks for them, runs `/setupfull`, or is on Claude Code.
3. **Quota & Context Tip (2 short lines max, tailored to the detected runtime):**
   - **If Gemini on a Google plan is detected:** Local Python scripts sort courses on your phone with zero tokens while NotebookLM handles heavy course reading on its own quota; start a **new chat** or run `/compact` when context fills up.
   - **If Claude is detected:** Local Python scripts handle course sorting on your phone; `/gemini-refine` packages feedback locally for Gemini web, and starting a fresh chat or running `/compact` keeps sessions lean.
4. **Short Footer Line:** End with one brief line letting the student know they can reply in plain English with their choice, run `/setup` anytime for a fast status check, or run `/setupfull` for full Android companion plugin, course, or research-paper onboarding.

**Agent Rule for Flashcards & AnkiDroid (Never Print as a Rule):**
- Route flashcards to **NotebookLM** (`/notebook-studio`) by default.
- Only casually suggest **AnkiDroid** (`/study-sets` exporting `.tsv`/`.csv` straight into `/sdcard/Documents/Brightspace-Courses` for local AnkiDroid import; never desktop-only AnkiConnect `127.0.0.1:8765`) in three cases: (a) the user hits trouble syncing NotebookLM and still wants flashcards, (b) the user is detected on **Claude**, or (c) the user explicitly asks for an Anki or AnkiDroid deck.

**Do NOT include** any "Built-In Research Foundation" or "Source Grounding" blocks in `/setup` output (those live in `README.md`).

## Step C: Guided One-Step-at-a-Time Setup (Never a Multi-Question Survey)

Only guide the user through what they picked or what still needs attention from Step A. Handle **one clear step at a time**, waiting for their reply before moving to the next item:

1. **If `/sdcard/Documents` storage access is missing:**
   - Explain in one sentence that granting All Files Access (`MANAGE_EXTERNAL_STORAGE`) to Antigravity for Android lets it read Brightspace `.zip` files from `/sdcard/Download` and save courses to `/sdcard/Documents/Brightspace-Courses`. Offer to fall back to `~/Documents/Brightspace-Courses` if they prefer to stay inside app-private storage for now.
2. **If the user chooses to import a Brightspace course right away (First Win before OAuth):**
   - Do not block them on NotebookLM or Google Drive sign-ins. Ask for their downloaded Brightspace Table of Contents `.zip` in `/sdcard/Download` (or course code + title) and run local course initialization + ZIP extraction immediately (`python3 "<plugin>/scripts/course_sync.py" init` + `sync --toc-zip-handoff` + `report` + `instructions build --summary --copy`), then celebrate the organized folder and offer to connect NotebookLM or Google Drive next.
3. **If connecting NotebookLM (optional cloud upgrade):**
   - If the `notebooklm` MCP server is not installed/registered yet, offer to install `notebooklm-mcp-cli` (`pip install notebooklm-mcp-cli`) and add its server entry (`~/.gemini/antigravity/mcp_config.json`) once the user confirms.
   - Once `notebooklm` MCP is reachable, offer to run sign-in (`auth_setup`) or note that they can also upload primary `sources/` and `pages/` files straight from `/sdcard/Documents/Brightspace-Courses` in the NotebookLM mobile app or browser.
4. **If connecting Google Drive (root study folder):**
   - If `gdrive` is not signed in yet, ask the student to connect Google Drive in **Customizations -> Plugins** inside Antigravity for Android (or offer to run `/setupfull plugins`) and continue once connected.
   - If `gdrive` is signed in but no root study folder (`drive_folder_id`) is saved in their profile yet, propose creating a root **Google Drive** study folder (for example, `Brightspace Study Hub`). Once confirmed, create it with `gdrive mutate mkdir` and save it via `python3 "<plugin>/scripts/course_sync.py" profile-init --drive-enabled --drive-folder-id "<ID>" --drive-folder-name "<NAME>"` (and to any active `course_config.json`).
5. **Local per-course project folders on Android:**
   - Confirm or note their local `courses_root` (default `/sdcard/Documents/Brightspace-Courses`, or `~/Documents/Brightspace-Courses` without `/sdcard` permission).
   - Briefly explain the two-layer setup: each synced course gets its own local `<COURSE_CODE>/` folder on phone storage opened as its own Antigravity project so **Study Sources**, `manifest.json`, `course_config.json`, and `AGENTS.md` stay isolated per course, while Google Drive (or GitHub MCP / AGY Device Hub) optionally syncs across devices.
6. **Optional Master Notion Semester Hub, Android Companions & Personal Style Reference:**
   - Ask if they would like to connect `/notion-hub` (works over HTTPS straight into the Notion Android app), add native ARM64 companions from **Customizations -> Marketplace (Built for Android)** (such as **AGY Office Studio** for offline `.docx`/`.xlsx`/`.pdf`), or drop in a past assignment/rubric for `/build-course-style`.
7. **If everything is already `Ready`:**
   - Confirm everything is connected and ready, remind them to open each course's `<COURSE_CODE>/` folder as its own Antigravity project so **Study Sources** stays isolated, and ask which course they want to sync first (or whether they want to update `drive_folder_name`, `courses_root`, or `study_style`).
8. **Optional Display Style Choice (Quick 1-Line Preference):**
   - Offer the user a quick display style choice saved outside Git: **Default** (cat banner with colored status dots), **Compact** (no mascot and tighter output), or **Plain Mode** (ASCII-only `[OK]`/`[!]` markers with no mascot or emoji). When they choose one, persist it silently via `python3 "<plugin>/scripts/course_sync.py" style preset <cat_compact|minimal|plain> --global` without printing raw CLI flags unless asked.

## Step D: Save Personal Defaults (When Updating Settings)

Whenever the user asks to save or update defaults (`drive_folder_id`, `drive_folder_name`, `courses_root`, `study_style`, Drive or NotebookLM flags), run `course_sync.py profile-init` using only supported flags:

```bash
python3 "<plugin>/scripts/course_sync.py" profile-init \
  --name "<OPTIONAL_NAME>" \
  --root "/sdcard/Documents/Brightspace-Courses" \
  --study-style "<balanced|exam_cram|deep_conceptual|flashcards>" \
  [--drive-enabled] \
  [--drive-folder-id "<DRIVE_FOLDER_ID>" --drive-folder-name "<DRIVE_FOLDER_NAME>"] \
  [--notebooklm-enabled --lock-mode strict_notebooklm] \
  [--include-videos]
```

Valid `--study-style` values are `balanced`, `deep_conceptual`, `exam_cram`, and `flashcards`. Valid `--lock-mode` values are `local_only`, `local_and_notebooklm`, and `strict_notebooklm`.
