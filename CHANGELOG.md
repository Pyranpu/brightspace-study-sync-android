# Changelog

`brightspace-study-sync-android` tracks its own version numbers independently from the desktop plugin ([`Pyranpu/brightspace-study-sync`](https://github.com/Pyranpu/brightspace-study-sync)). Each Android release notes which version of the desktop plugin has been moved over (`desktopBaseVersion` in `plugin.json`).

## [0.4.5] - 2026-12-30

**Desktop Parity Base:** Moved over from `Pyranpu/brightspace-study-sync` `v0.8.4`.

### Changed
- **Starter-Style Figure Scaling & 100% Print-Scale QA (`BSS-061`, `templates/default-starter-style.md`):** Ported Desktop `v0.8.4` starter-style updates separating `single_column` (`80-85 mm`), `full_width` (`170-180 mm`), and `16:9` slide canvases as distinct 1:1 layout profiles at `300-600 DPI`, coupling non-text primitive weights jointly to font size and DPI, and adding a 100% print-scale embed QA check (`<= 5%` width/DPI parity).
- **Version, README & Packager Sync (`v0.4.5` / `desktopBaseVersion: 0.8.4`):** Bumped manifests, `install.sh`, `extensions/android/bss-drive-sync.user.js`, `extensions/android/google_apps_script_bridge.gs`, `README.md`, `ANDROID.md`, active docs, and version-pinned tests to `v0.4.5` (`v0.8.4` Desktop parity), and rebuilt `dist/brightspace-study-sync-android.tar.gz` and `dist/catalog_entry.json` (`0.4.5-android`, `desktop_base_version: 0.8.4`, LF-clean).

## [0.4.4] - 2026-12-29

**Desktop Parity Base:** Moved over from `Pyranpu/brightspace-study-sync` `v0.8.3`.

### Added
- **BSS-060 Modular Parity & MCP Tool Cap (`TOOL_MANIFEST.json`, `scripts/course_sync_*.py`, `scripts/study_panel_*.py`):** Ported Desktop's strangler-fig modules (`course_sync_io.py`, `course_sync_html.py`, `course_sync_reports.py`, `study_panel_tools.py`, `study_panel_state.py`, `study_panel_http.py`) with full re-exports while keeping Android `/sdcard/Documents/Brightspace-Courses`, `termux-clipboard-set`, and `python3` behavior intact. Added `TOOL_MANIFEST.json` covering Android's 18 tools (omitting Desktop's Chrome-only `app_get_extension_pair_code`) with default `tools/list` capped at 15 tools (`BSS_MCP_PROFILE=full` exposes all 18).
- **BSS-060 Policy Core, Gemini Manifest & Doctor (`scripts/policy_core.py`, `gemini-extension.json`, `scripts/doctor.py`):** Ported runtime-agnostic `policy_core.py` (with `check_auth_expiry_response`), converted `scripts/claude_hooks.py` to a thin adapter over `policy_core.py`, added Android `gemini-extension.json` using `python3`, and wired `course_sync.py doctor` with Android/Termux `python3` and `/sdcard/Documents` storage checks.
- **BSS-060 Parity & Hardening Tests:** Added `tests/test_tool_manifest.py`, `tests/test_policy_core.py`, `tests/test_doctor.py`, and `tests/test_android_bridge_hardening.py` (covering GET-only Valence `/d2l/api/versions/` negotiation, Node auth-expiry checks, and HTTP `/api/tool` + `/api/upload` SSO rejection).

### Changed
- **Mobile Bridge Auth-Expiry & Valence Version Negotiation (`extensions/android/bss-drive-sync.user.js`, `scripts/study_panel_http.py`):** Ported `detectAuthExpiryResponse`, `parseJsonResponseChecked`, `VALENCE_FALLBACK_VERSIONS`, and GET-only `probeValenceVersions` (`/d2l/api/versions/`) into the Tampermonkey userscript (with sandbox-safe conditional `module.exports` and `@version 0.4.4`) and bumped `google_apps_script_bridge.gs` to `0.4.4`. Guarded Android loopback `/api/tool` and `/api/upload` handlers with `policy_core.check_auth_expiry_response` returning HTTP 401 (`auth_expired: true`) on HTML SSO redirects.
- **Packager & Dist Rebuild (`scripts/package_android_plugin.py`, `dist/`):** Extended `python3` and LF normalization to `gemini-extension.json` alongside `.mcp.json`, `mcp_config.json`, and `hooks/hooks.json`. Rebuilt `dist/brightspace-study-sync-android.tar.gz` and `dist/catalog_entry.json` (`0.4.4-android`, `desktop_base_version: 0.8.3`).

## [0.4.3] - 2026-12-27

**Desktop Parity Base:** Moved over from `Pyranpu/brightspace-study-sync` `v0.8.2`.

### Added
- **Mobile Browser-to-Drive Tampermonkey Bridge (`BSS-058`, `extensions/android/bss-drive-sync.user.js`, `extensions/android/google_apps_script_bridge.gs`):** Added a self-hosted Tampermonkey userscript for Microsoft Edge Stable and Firefox for Android plus a companion Google Apps Script Web App template. Includes a compact Shadow DOM floating sync pill (`document.createElement`/`textContent`, zero `innerHTML`), collapsible Settings drawer backed by `GM_setValue`, Brightspace API + DOM extraction using logged-in session cookies, strict assessment/LTI exclusions, raw video bookmarking, 20 MB per-file caps with skip warnings, `PropertiesService` token auth (`BSS_BRIDGE_TOKEN`), `LockService` write safety, and SHA-256 deduplication into `Brightspace/<Course_Folder>/mobile_sync_snapshot.json`.
- **5-Minute Setup Guide (`extensions/android/MOBILE_DRIVE_BRIDGE.md`):** Documented Tampermonkey setup on Edge Stable and Firefox for Android, Apps Script deployment with `BSS_BRIDGE_TOKEN`, custom campus domain `User Matches`, pairing, and honest limits.
- **Bridge Unit Test Suite (`tests/test_mobile_drive_bridge.py`):** Added pure-stdlib `unittest` checks covering userscript headers, assessment/LTI guards, Apps Script token checks, zero hardcoded secrets, zero em/en dashes, `ANDROID.md` cleanup, and LF-only tarball packaging.

### Changed
- **Refreshed `extensions/android/ANDROID.md` & `README.md`:** Updated `ANDROID.md` to `Release: v0.4.3 | Ported from Desktop: v0.8.2`, removed stale `dev-pipeline`, `notion-hub`, `research`, `style-linter`, `Style Match`, and `Zotero Citations` mentions, and added the Mobile Browser-to-Drive Sync row linking `MOBILE_DRIVE_BRIDGE.md`.
- **Version Alignment & `.gs` LF Normalization (`scripts/package_android_plugin.py`, manifests, tests):** Added `.gs` to `LF_SUFFIXES` so Apps Script templates stay LF-only in release archives, bumped plugin manifests and version-pin tests to `0.4.3`, and rebuilt `dist/brightspace-study-sync-android.tar.gz` and `dist/catalog_entry.json` (`0.4.3-android`).

## [0.4.2] - 2026-12-27

**Desktop Parity Base:** Moved over from `Pyranpu/brightspace-study-sync` `v0.8.2`.

### Changed
- **Ultra-Lean Coursework Core Split & Tarball Weight Reduction (`BSS-056`):** Ported the Desktop `v0.8.2` ultra-lean coursework core (`android`, `anki`, `claude-code`, `study-compilers`, plus `_template`; 8 core skills; 14 core scripts plus `package_android_plugin.py` and `update_check.py`). Reduced the release archive from `168 files` (`3,648,435 B`) down to `121 files` (`~3.54 MB`; exact byte size and SHA-256 recorded in `dist/catalog_entry.json`). Relocated `default-starter-style.md` to `templates/default-starter-style.md`, stripped non-course hooks from the Study Panel (`ui/dist/panel.html`), aligned `extensions/claude-code/CLAUDE.md` and skills (`BSS-055`), and added `tests/test_slash_commands.py` (`BSS-042`).
- **Long-Form Documentation & README Refresh (`BSS-057`):** Updated `README.md`, `docs/USER_GUIDE.md`, `docs/SETUP_GUIDE.md`, `docs/EXTENSIONS.md`, `docs/MANIFEST_SCHEMA.md`, and `CHANGELOG.md` to `v0.4.2` (`v0.8.2` parity), and rebuilt `dist/brightspace-study-sync-android.tar.gz` and `dist/catalog_entry.json`.

### Removed
- **Non-Coursework Extensions, Skills & Subcommands (`BSS-056`):** Removed `extensions/dev-pipeline/`, `extensions/notion-hub/`, `extensions/research/`, and `extensions/style-linter/`; removed personal `agents/everyday-voice/`; removed non-coursework skills, scripts, and `templates/global_sync_public/`; and deleted `course_sync.py` subcommands `notion-plan`, `retrieve-plan`, and `deep-research`.

### Migration Note
- Legacy `notion_page_id` and `notion_synced_sha256` keys in existing `manifest.json` files stay safe and untouched by `course_sync.py`. Research-paper pipelines, Notion Hub sync, style linting, and dev-pipeline workflows have moved out of Brightspace Study Sync into separate standalone tooling.

## [0.4.1] - 2026-12-25

**Desktop Parity Base:** Moved over from `Pyranpu/brightspace-study-sync` `v0.8.1`.

### Added
- **Bundle & LF CI Verification (`BSSA-010`, `.github/workflows/ci.yml`):** Added automated verification of `scripts/package_android_plugin.py`, `dist/catalog_entry.json` SHA-256 matching, and LF-only line endings inside the generated tarball.
- **Daily Git Update Check Helper (`BSSA-012`, `scripts/update_check.py`, `tests/test_update_check.py`):** Added a pure-stdlib daily update check caching `last_checked_utc` and `latest_tag` locally with a 3-second network timeout and silent offline fallback.

### Changed
- **Desktop `v0.8.1` Study Panel & Onboarding Parity (`ui/`, `skills/setup/SKILL.md`):** Ported Studio Outputs `Reveal in Folder` button, safe Markdown pipe-table rendering (`.md-table`), and zero-folder `/setup` guidance while keeping Android storage paths (`/sdcard/Documents/Brightspace-Courses`) and `python3` compatibility intact.

## [0.4.0] - 2026-12-24

**Desktop Parity Base:** Moved over from `Pyranpu/brightspace-study-sync` `v0.8.0`.

### Added
- **`/features` Interactive Tour (`skills/features/SKILL.md`, `plugin.json`):** Ported the plain-English `/features` slash command with topic zoom-ins and updated `suggestedPrompts` to lead with `/features`.
- **Study Panel Onboarding Help & 6-Step Tour (`ui/src/index.html`, `ui/src/panel.js`, `ui/src/helpers.js`, `ui/dist/panel.html`):** Ported the dismissible NotebookLM setup banner, collapsible **What is this Study Panel?** help, **Launch 6-Step Tour**, **Source Rules (Strictness Level)**, and **Copy Context Packet** labels.
- **Dynamic `course_sync.py status` Next-Step Hints (`scripts/course_sync.py`):** Ported context-aware `status` hints, 2-level `<Folder>/<Course>` discovery, and `BRIGHTSPACE_COURSES_ROOT` resolution.

### Changed
- **Clarified Way 2 Limitations, Unofficial Community Alternative & `/migrate-agent-settings` (`README.md`, `docs/SETUP_GUIDE.md`, `extensions/android/ANDROID.md`):** Added a **Pick Your Mode** comparison table and explicit **Big Limitations of Way 2 (Cloud Remote Agents)** list (no Study Panel / local stdio MCP, no direct `/sdcard/Download` ZIP drop, no local NotebookLM OAuth / AnkiConnect / Zotero Desktop, requires `.agents/plugins/` in GitHub). Preserved the original `Yhoanes/antigravity-android` full on-device setup inside a collapsible **Unofficial Community Alternative** section with an explicit non-affiliation disclaimer, and added a note that `/migrate-agent-settings` only migrates local PC agent configs.
- **All 13 Slash Commands Upgraded (`skills/*/SKILL.md`):** Ported plain-English **What to do next** menus, 2-way NotebookLM creation instructions, `"first line of a new chat message"` guidance, and replaced `"Neon Low"` with `"a fast, lightweight model"` while preserving Android mobile, AnkiDroid, and Zotero Web API specifics.

### Fixed
- **UI & Security Fixes (`ui/src/panel.js`, `ui/src/helpers.js`, `ui/src/panel.css`):** Ported the `renderExtensions` toggle wiring fix, `createElement` + `textContent` XSS fix for empty folder names, Tutorial Step 5 copy & Steps 4-6 view switching, sandboxed iframe `localStorage` dismiss + clipboard fallbacks, stale banner cleanup, 2-column `.view-nav`, and CSS token fixes.
- **Core Python & Compiler Fixes (`scripts/course_sync.py`, `scripts/study_panel_mcp.py`, `extensions/study-compilers/scripts/compile_study_guide.py`):** Ported `sanitize_windows_segment` course-code consistency, isolated per-import ZIP extraction staging with checked `ingest` return codes, `compute_lock_status` migration & Drive-only quarantine/forbidden filtering + `.jpeg`, `/api/upload` ephemeral temp path persistence, and comma-bullet CSV / `anki_paper` DOCX export fixes.

## [0.3.0] - 2026-12-24

**Desktop Parity Base:** Moved over from `Pyranpu/brightspace-study-sync` `v0.7.5`.

### Added
- **Modular Extension SDK & Mobile-Safe Extensions (`scripts/extension_registry.py`, `scripts/workspace_detect.py`, `extensions/`):** Ported the declarative `extension.json` SDK, compatibility shims in `scripts/`, and mobile-safe bundled extensions (`_template`, `anki`, `claude-code`, `dev-pipeline`, `notion-hub`, `research`, `study-compilers`, `style-linter`). Desktop-only `chrome-brightspace-bridge` is explicitly excluded.
- **Extensions Manager & Style Match Panel (`ui/`):** Ported refreshed Study Sources UI with Extensions Manager, Style Match score bar, and `#8B1E3F` neutral contrast test update. Android `study_panel_mcp.py` does not expose desktop Chrome Extension Bridge endpoints or pairing tokens, so that Settings row stays hidden automatically on Android.
- **School-Neutral Starter Style (`skills/build-course-style/`, `docs/USER_GUIDE.md`):** Ported BSS-047 divisions-of-two grid, dual-typeface fallbacks, keylines, University Brand Compliance checklist, and Browser-First Gemini Web Style Library note.

### Changed
- **BSS-051 Hardening Port (`extensions/`, `templates/global_sync_public/scripts/global_drive_sync.py`):** Ported workspace boundary checks, backslash+quote Drive query escaping, Zotero quoting/JSON error wrapping, OpenAlex/Unpaywall failure reason tracking, AnkiConnect loopback guard + 10 MB Image Occlusion cap, school-neutral `lint_exam_compliance` (keeping backwards-compatible alias), `.docx` zip/XML error handling, and hardened LaTeX stripping in `style_linter.py` while preserving Android `termux-clipboard-set` fallback in `gemini_refine.py`.
- **Android Core Compatibility Preserved (`scripts/study_panel_mcp.py`, `scripts/course_sync.py`, `extensions/android/ANDROID.md`):** Kept official Google Antigravity Mobile target (`com.google.android.apps.antigravity`), `_is_android()`, `_open_android_target()`, `/sdcard/Documents/Brightspace-Courses` default, official mobile `setup-check` rows, AnkiDroid MCQ contract, and BSSA-009 Drive binding intact.

## [0.2.0] - 2026-12-23

**Desktop Parity Base:** Moved over from `Pyranpu/brightspace-study-sync` `v0.7.2`.

### Changed
- **Reformatted Around Official Google Antigravity Mobile App (`README.md`, `docs/SETUP_GUIDE.md`, `extensions/android/ANDROID.md`, `skills/setup/SKILL.md`, `skills/setupfull/SKILL.md`, `skills/study-sets/SKILL.md`, `scripts/course_sync.py`, `scripts/package_android_plugin.py`, `install.sh`, `plugin.json`):** Replaced all references to the unofficial reverse-engineered Android port (`Yhoanes/antigravity-android`, `antigravity-android-plugins`, `agy-box`, `AGY Office Studio`, `AGY Device Hub`) with the official **Google Antigravity** mobile app on Google Play (`com.google.android.apps.antigravity`, Android 14+), covering both **Remote Control** (QR-code paired workstation with forwarded `127.0.0.1:9495` Study Sources Panel and browser takeover) and **Remote Agents** (Google-managed cloud environments + **Settings -> Manage plugins**).
- **Optional Local Termux / Standalone Compatibility Preserved (`scripts/study_panel_mcp.py`, `install.sh`, `README.md`):** Kept pure Python 3.10+ stdlib standalone browser mode (`127.0.0.1:9495`) and AnkiDroid `.tsv`/`.csv` MCQ export intact without tying the plugin to any unofficial APK.

## [0.1.0] - 2026-12-20

**Desktop Parity Base:** Moved over from `Pyranpu/brightspace-study-sync` `v0.7.2`.

### Added
- **Independent Android Plugin Versioning (`plugin.json`, `.claude-plugin/plugin.json`, `scripts/package_android_plugin.py`, `dist/catalog_entry.json`, `README.md`, `extensions/android/ANDROID.md`):** Established separate Android edition version tracking starting at `0.1.0` (`0.1.0-android` in marketplace catalog metadata) with explicit `desktopBaseVersion` / `desktop_base_version` tracking (`0.7.2`) and repository URLs pointing to `Pyranpu/brightspace-study-sync-android`.
- **Android-Native `/setup` & `/setupfull` Skills (`skills/setup/SKILL.md`, `skills/setupfull/SKILL.md`, `docs/SETUP_GUIDE.md`):** Initial Android setup command adaptation and AnkiDroid multiple-choice Front/Back card contract.
- **Android-Aware `setup-check` (`scripts/course_sync.py`):** Added `_is_android()` detection to `cmd_setup_check` for Android storage and mobile plugin checks.

---

## Inherited Desktop History (`Pyranpu/brightspace-study-sync` up to `v0.7.2`)

## [0.7.2] - 2026-12-16

### Added
- **Standalone Browser Mode & Silent Background Launcher (`scripts/study_panel_mcp.py`, `ui/src/panel.js`):** Added `--serve`, `--background` (detached `pythonw.exe` / `DEVNULL` stdio with duplicate-port guard), and `--stop` (PID-file shutdown) so the Study Sources dashboard runs at `http://127.0.0.1:9495` without keeping a console window open.
- **Public Default Starter Style & Automated Whitespace QA (`skills/build-course-style/references/default-starter-style.md`, `skills/study-sets/scripts/check_docx_visual_qa.py`):** Promoted Cool-to-Warm color contrast (`#005A9C`, `#009E73`, `#B2182B` with `#555555` scatter markers), exact single/two-column print sizing (`80-85 mm` / `170-180 mm` at `300-600 DPI`), and automated Word COM + PyMuPDF whitespace/column-fill QA (`--columns 1` / `--columns 2`) to the public starter style.
- **Bulk Table of Contents `.zip` Term Setup (`/brightspace-sync`, `scripts/course_sync.py`):** Added `--from-dir` fallback (`_synthesize_toc_from_dir`) to `course_sync.py ingest` so students can download Brightspace's native **Table of Contents -> Download** `.zip` archives into `Downloads/`, organize an entire term library in one pass without `toc.json`, and then opt into Brightspace link auto-sync. Added a 3-option first-run choice (Antigravity bulk setup, FxckMcp + Gemini Web quota handoff, or Direct Browser Sync).
- **Queue Studio QOL Parity & Customizable Study Workspace (`ui/src/index.html`, `ui/src/panel.js`, `ui/src/helpers.js`, `ui/src/panel.css`, `scripts/study_panel_mcp.py`):** Added an active-sources status bar and segmented capacity fill bar, a **NotebookLM Studio** vs. **Gemini Web / Local** target toggle, conditional Cheat Sheet Mode row, Language dropdown, neutral Quick Presets styling, and a live prompt preview (`buildStudioCommandPreview`) inside Queue Studio. Added a **Workspace Layout Bar** (`Compact` / `Cozy` / `Grid` persisted in `localStorage`), modular **Customize Modules** show/hide and reorder controls persisted in `localStorage` and `style.json`, rotating collapse arrows on `<details>` sections, live `Local (N)` / `Drive (N)` counts with a Source Directory Context Bar, and 3-mode host clarity (**Standalone Dashboard**, **In-Chat Panel**, and **Sidebar (View-Only)** with `Copy Prompt` fallbacks).
- **2-Level Disk-Backed Course Library Folders (`scripts/study_panel_mcp.py`, `ui/src/panel.js`):** Upgraded `discover_courses()` to scan 2 levels deep (`courses_root/<Folder>/<Course>`), detect empty pre-made folders (such as `Winter 2026`), group sibling `Projects/` courses under a read-only `Projects` badge, and added `+ New Folder` (`app_create_course_folder`), 1-click move-to-folder dropdown (`app_move_course_folder`), and folder-aware ZIP import.

### Changed
- **Removed `Refine in Gemini` from Study Panel (`ui/src/index.html`, `ui/src/panel.js`, `ui/src/panel.css`):** Removed `#gemini-btn`, `#gemini-pill`, and `#gemini-drawer` from both embedded and standalone Study Panel views while keeping `scripts/gemini_refine.py` intact for CLI workflows.
- **Gemini Task-Chat Native Folders vs. FxckMcp Docs & Rules (`docs/FXCKMCP_BRIDGE.md`, `docs/USER_GUIDE.md`, `docs/SETUP_GUIDE.md`, `docs/DEMO_NOTEBOOK_BLUEPRINT.md`, `README.md`, `.agents/rules/dev-pipeline-sync.md`):** Clarified that Gemini's native local folder access is Task-chat-only while FxckMcp remains the only local PC bridge across standard Gemini Web chats and primary for jailed repo workflows, preserving the `127.0.0.1` loopback guard, detached `FxckMcp.vbs` launch, and ban on base64-streaming binaries over FxckMcp Shell.

### Fixed
- **Study Panel Launcher Clarity (`ui/src/index.html`, `ui/src/panel.js`):** Removed the permanent blue `is-active` highlight from `Drive Sources Library`, added an inline `#launcher-action-preview` confirmation bar before `ANTIGRAVITY LOCAL` tiles fire prompts, and removed duplicated Studio presets and Cheat Sheet mode controls from the `GEMINI WEB` card in favor of a single **Open Queue Studio** shortcut.

## [0.6.1] - 2026-12-07

### Fixed
- **Drive Link Status Badge Clarity (`ui/src/helpers.js`, `ui/src/panel.js`, `ui/src/index.html`):** Renamed `"Offline Mode"` to `"Drive Offline"` with explicit Drive link tooltips and `aria-label` attributes (`describeDrivePill`), plus tooltip/aria metadata on `#reconnect-btn`, keeping Drive status distinct from `"Notebook Locked"` without shifting header layout.
- **Auto-Detect Cleared NotebookLM Chat History (`scripts/claude_hooks.py`, `ui/src/panel.js`):** Automatically cleared `sources_dirty_chat_reset_needed` on successful `delete_chat_history` `PostToolUse` calls and added focus, visibility, and active-banner polling in the Study Panel so the stale chat warning collapses cleanly with confirmation once cleared while keeping `"Mark Cleared"` as a manual fallback.

## [0.6.0] - 2026-12-07

### Added
- **Shared Stdlib Core (`scripts/strictness.py`, `scripts/instructions_builder.py`, `scripts/research_pipeline.py`):** Decomposed monolithic helpers into zero-dependency Python 3.10+ modules shared across Antigravity CLI, Study Sources MCP App, and Claude Code hooks:
  - **3-Level Strictness & Verbatim Hard-Stop Brick Protocol:** Deterministic idempotent migration from legacy `source_lock_mode` (`level_1_open`, `level_2_research`, `level_3_locked`), configurable Level 3 refereed quotas, explicit provenance-loss downgrade confirmation, strict exclusion of `03-Discovery-Reports/` from primary quotas, and verbatim Level 2/3 Brick validation.
  - **Mode-Aware Configure Chat Refresh (`<= 9,500` chars):** Builds `notebooklm_custom_instructions.txt` automatically on `sync-plan --target notebooklm` and `course_sync.py instructions build`, preserving Protected Core -> Style Card -> per-course `AGENTS.md` priority, tracking `custom_instructions_hash`, `custom_instructions_synced_at`, and `custom_instructions_length_mode` (`Default`, `Longer`, `Shorter`), and enforcing 3 push tiers (MCP `chat_configure` with all 3 parameters together, browser modal, `--copy`).
  - **Selective 3-Tier Deep Research + Retrieve Full-Text PDF Cascade:** Supports `tier_0_skip`, `tier_1_consumer`, and opt-in `tier_2_api` (`deep-research-preview-04-2026`, `background=True`, `collaborative_planning=True`, `--confirm-paid-api`, env-only `GEMINI_API_KEY`) quarantined inside `sources/03-Discovery-Reports/`, paired with `course_sync.py retrieve-plan` (CrossRef/OpenAlex verification, OpenAlex OA -> Unpaywall -> arXiv cascade, clean paywall halts, and Omni/Scopus/IEEE Xplore EZproxy/Dimensions/ILL/Zotero guidance).
- **Claude Code Native Parity (`hooks/hooks.json`, `scripts/claude_hooks.py`, `scripts/run_hook.sh`, `extensions/claude-code/skills/`):** Replaced retired `.claude/commands/*.md` with deterministic lifecycle hooks (`SessionStart`, `UserPromptSubmit`, `PreToolUse`, `PostToolUse`, `Stop`), 4 non-overlapping Claude skills (`course-init`, `course-ingest`, `course-qa`, `course-sources`), `.claude/rules/deliverables.md`, and terminal CLI subcommands (`status`, `strictness`, `sources`, `instructions`, `studio`, `retrieve-plan`, `deep-research`).
- **Node UI Smoke Tests & 3-OS GitHub Actions CI (`ui/test/panel.test.mjs`, `.github/workflows/ci.yml`):** Added zero-dependency `node --test` smoke tests and cross-platform CI across Ubuntu, macOS, and Windows.
- **Verified Public Interactive Gemini Notebook Demo:** Audited and published the 7-source live demo notebook (`https://notebooklm.google.com/notebook/372cb7b5-5386-45f7-a382-590462c8cf4c`).

### Fixed
- **Thread-Safe MCP State & Shared Drive Listing Parser (`scripts/study_panel_mcp.py`, `scripts/course_sync.py`):** Protected config/manifest read-modify-writes with `_STATE_IO_LOCK`, switched `_run_drive_sync_worker` to `gdrive readonly ls ... --max 0 --json`, unified `parse_gdrive_ls_output`, added `60s`/`180s` `drive-upload` timeouts, added SEP-1865 `_meta.ui.csp`, and sanitized context text against OWASP LLM01 injection.
- **LTI Exclusions, View-Only PDFs & Atomic Installers (`scripts/course_sync.py`, `skills/brightspace-sync/SKILL.md`, `install.ps1`, `install.sh`):** Blocked external graded LTI tools (Gradescope, Crowdmark, Mobius, WeBWorK, Pearson, McGraw-Hill, Wiley) while keeping Kaltura media intact, removed `<iframe>` PDF bypass guidance, hardened lock-safe staged ZIP upgrades (`[WinError 5]` recovery), and added `-Ref` / `--ref` tag pinning.

## [0.5.4] - 2026-12-07

### Added
- **Companion Plugin Detection (`scripts/gemini_refine.py`, `scripts/study_panel_mcp.py`, `skills/setup/SKILL.md`):** Added disk detection for external companion plugins (`ponytail`, `agy-fast`, `usage-monitor`) in `detect_companion_plugins()`, updated `/setup` Step A/B to report Ponytail's real installed status, and listed Ponytail beside `agy-fast` and `Usage Monitor` in `README.md`, `rules/AGENTS.md`, and `docs/EXTENSIONS.md`.
- **Two-Project Workspace Scope Detection (`detect_workspace_scope`):** Walks up to 3 parent levels to distinguish a **Course Folder** (`course_config.json`), the **Main Plugin Project** (`plugin.json` for `brightspace-study-sync`), and **Quick Refine (No Folder Context)** when opened outside a recognized workspace.
- **Quick Refine Fallback & `agy-prompt-refiner` Skill Ping:** Kept **Refine in Gemini** enabled outside course folders with a scope badge, an out-of-folder guidance notice, an optional snippet field, a clearer comment-box placeholder, a disabled-with-hint `/ponytail-review` state when Ponytail is missing, and an explicit `agy-prompt-refiner` + bare-trigger instruction at the top of `build_handoff_packet()`.

### Changed
- **Workspace Boundaries & Documentation (`README.md`, `skills/setup/SKILL.md`, `skills/gemini-refine/SKILL.md`, `docs/EXTENSIONS.md`):** Documented the two-project model clearly across `/setup`, `README.md`, and `docs/EXTENSIONS.md` while keeping the `README.md` header logo and badges intact.

### Verified
- Rebuilt `ui/dist/panel.html`, added unit tests in `tests/test_brightspace_sync.py` and `tests/test_study_panel_mcp.py` for companion detection, workspace scope detection, and handoff packet headers, passed the full `unittest` suite, and completed `/ponytail-review`.

## [0.5.3] - 2026-12-07

### Added
- **Extended Notion Master Semester Hub (`/notion-hub`, `skills/notion-hub/SKILL.md`):** Added a dedicated `/notion-hub` workflow that aggregates all synced Brightspace courses into one relational Master Notion Semester Hub featuring a compact Quick Links rail, a **Courses Gallery**, a **Modules & Readings** tracker grouped by course, a 4-view **Assessments & Deadlines** database (`Upcoming`, `Calendar`, `No Due Date`, and `Completed`), and per-course filtered inline linked views.
- **Native Notion MCP Styling & Theme Presets (`swamp_frog`, `clean_minimal`, `clone_template`):** Documented and wired native `cover`, `icon`, `full_width`, SQL DDL `RELATION` schemas, and `notion-create-view` workflows directly through Antigravity's hosted Notion MCP (zero manual API tokens, zero `.env` files, and zero browser automation required for routine syncs).
- **Deterministic Multi-Course Notion Planner (`scripts/course_sync.py notion-plan`, `mark-synced --target notion`):** Added `notion-plan` (supporting `--course-dir` or semester-wide `--courses-root`), persisted Notion Hub/data-source IDs and themes in `~/.brightspace-study-sync/profile.json` via `profile-init`, added `sync.notion` in `course_config.json`, and recorded `notion_page_id` / `notion_synced_sha256` on manifest items so re-syncs never create duplicate rows.

### Changed
- **Assessment Deadlines Visibility (`scripts/course_sync.py export_deadlines`):** Included TOC-level quiz and exam titles and due dates (tagged `[Assessment]`) in `DEADLINES.md`, `course.ics`, and Notion `Assessments & Deadlines`, while strictly preserving `excluded_assessment` download blocks and NotebookLM Source isolation.
- **Reader & Onboarding Docs (`README.md`, `docs/MANIFEST_SCHEMA.md`, `skills/brightspace-sync/SKILL.md`, `skills/setup/SKILL.md`, `rules/AGENTS.md`):** Documented the full Master Notion Semester Hub workflow, free Marketplace starter options, and `v0.5.3` CLI/manifest schemas.

### Verified
- Expanded `unittest` suite across `tests/test_brightspace_sync.py` and `tests/test_study_panel_mcp.py` (testing `[Assessment]` deadline visibility, strict NotebookLM exclusion invariants, `profile-init` Notion persistence, multi-course `notion-plan`, and idempotent `mark-synced --target notion`), validated all plugin manifest JSON files, verified zero em dashes across modified files, built a live Swamp / Frog Pond Master Semester Hub in Notion, and completed `/ponytail-review`.

## [0.5.2] - 2026-12-07

### Added
- **Gemini Prompt-Refinement Bridge (`scripts/gemini_refine.py`, `skills/gemini-refine/SKILL.md`):** Added an in-Antigravity `/gemini-refine` loop that packages the latest Antigravity output (trimmed cleanly within a character budget) and user feedback comments using Python 3 stdlib, dispatches them to `gemini.google.com` over the user's authenticated browser session without a paid API key, supports both **Continue current Gemini thread** and **Start fresh Gemini chat**, and stops at a strict preview-and-approval gate before running.
- **Bare Trigger Validation & Local Refinement History (`.brightspace-sync/gemini_refinements/`):** Added `sanitize_returned_prompt` and `validate_bare_triggers` so returned `/plan`, `/ponytail-review`, `/grill-me`, and `@match-my-writing-style` triggers stay bare (never wrapped in backticks or quotes), while logging each handoff bundle and response locally and persisting `sync.gemini_web` state across reloads.
- **Study Sources Sidebar Gemini Controls (`scripts/study_panel_mcp.py`, `ui/src/`, `ui/dist/panel.html`):** Added live Gemini bridge status pills (`Connected to Gemini`, `Waiting for Gemini`, `Prompt Ready`, `Sign-In Needed`, `Local Packager`), a **Refine in Gemini** drawer with thread-mode toggle, bare-trigger pills, comment input, and a returned-prompt preview card with **Copy**, **Approve & Run**, **Send Another Comment**, and **Clear** actions backed by `app_set_gemini_prefs`.
- **Claude Code Local Fallback (`extensions/claude-code/.claude/commands/gemini-refine.md`):** Added `/gemini-refine` for Claude Code using `--claude-fallback --copy` to package and log the exact handoff packet locally for manual paste into Gemini web.

### Changed
- **`/setup` & Workspace Guards (`skills/setup/SKILL.md`, `scripts/course_sync.py`, `README.md`, `docs/EXTENSIONS.md`):** Added silent Gemini web bridge detection to `/setup` Step A, grouped `/gemini-refine` under **Plan and refine on Gemini's quota** above the NotebookLM group, excluded `.brightspace-sync` from NotebookLM Sources and git commits, and updated release manifests to `0.5.2`.

### Verified
- Rebuilt `ui/dist/panel.html` via `npm --prefix ui run build`, passed the full `unittest` suite across `tests/test_brightspace_sync.py` and `tests/test_study_panel_mcp.py`, validated manifest JSON files, verified zero em dashes across modified files, and completed `/ponytail-review` diff inspection.

## [0.5.1] - 2026-12-07

### Added
- **Native Claude Code Plugin Manifests (`.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json`):** Added official Claude Code plugin and marketplace manifests so the repository works directly with `/plugin marketplace add Pyranpu/brightspace-study-sync`, `/plugin install`, and `claude --plugin-dir`.
- **Claude Code `/course-init` Command (`extensions/claude-code/.claude/commands/course-init.md`):** Added `/course-init` so first-time Claude Code users can scaffold a `<COURSE_CODE>/` workspace directly inside Claude Code before running `/course-ingest`.
- **Installer `--target` Support (`install.ps1`, `install.sh`):** Added `-Target` / `--target` (`antigravity`, `claude`, `both`, or `BRIGHTSPACE_INSTALL_TARGET`) while keeping `antigravity` as the backwards-compatible default. Choosing `claude` or `both` installs the scripts into `~/.claude/brightspace-study-sync` and copies commands and subagents into `~/.claude/commands/` and `~/.claude/agents/` with resolved paths.

### Fixed
- **Cross-Platform Claude Code Script Paths (`extensions/claude-code/.claude/`, `scripts/course_sync.py`):** Replaced hardcoded `python ~/.gemini/config/plugins/brightspace-study-sync/scripts/...` references with `${CLAUDE_PLUGIN_ROOT}` in plugin templates and resolved `plugin_root.as_posix()` automatically during `course_sync.py init` so commands work on Windows PowerShell/cmd and standalone Claude Code installs.
- **Documentation & Compatibility Boundaries (`README.md`, `extensions/claude-code/CLAUDE.md`, `docs/EXTENSIONS.md`, `docs/MANIFEST_SCHEMA.md`):** Documented copy-pasteable Claude Code install and `/course-init` steps and separated Claude Code capabilities from Antigravity-only features (`Study Sources` `ui://` panel, `browser` subagent scraping, and plugin-managed `notebooklm`/`gdrive` accounts).

### Verified
- Full `unittest` suite passing across `tests/test_brightspace_sync.py` and `tests/test_study_panel_mcp.py` (including Claude Code manifest JSON validation, `/course-init` scaffolding, and zero `~/.gemini/` or leftover `${CLAUDE_PLUGIN_ROOT}` tokens), PowerShell parser check on `install.ps1`, bash syntax check on `install.sh`, zero em dashes across modified files, and `/ponytail-review` diff audit.

## [0.5.0] - 2026-12-07

### Added
- **Resilient Bulk Google Drive Uploader (`scripts/course_sync.py drive-upload`, `skills/course-cloud-sync/SKILL.md`):** Added a single-command `drive-upload` subcommand that runs `gdrive readonly ls <folder_id> --max 0 --json` (handling both top-level JSON arrays and `{files: [...]}`), skips already-uploaded filenames while recording their Drive IDs, stages `P_<module>_<file>.md` names cleanly, retries HTTP `403`/`429` (`RATE_LIMIT_EXCEEDED`) with `5s, 15s, 30s` backoff, stops immediately on sandbox policy denials, and saves `manifest.json` atomically even on partial runs.
- **Automatic `.html.zip` / `.htm.zip` Unpacking (`scripts/course_sync.py ingest`, `skills/brightspace-sync/SKILL.md`):** Automatically extracts primary HTML content from Brightspace `.html.zip` bundles to clean Markdown under `pages/` (dropping multi-hundred-MB media blobs unless `--keep-raw-html-zips` is passed), while preserving regular `.zip` archives in `sources/`.
- **Batch `mark-synced` (`scripts/course_sync.py mark-synced --batch-json`):** Added `--batch-json <path|->` so multi-file NotebookLM or Drive sync runs update `manifest.json` (and `sources_dirty_chat_reset_needed`) in a single command instead of per-file subprocesses.
- **Reusable Plugin Subagents (`agents/`, `extensions/claude-code/.claude/agents/`):** Added `brightspace-sync-worker` and `brightspace-study-prep` subagents for Antigravity and scaffolded Claude Code parity versions automatically during `course_sync.py init`.

### Changed
- **Single-Folder Drive & Subagent Docs (`README.md`, `docs/MANIFEST_SCHEMA.md`, `extensions/claude-code/CLAUDE.md`, `extensions/claude-code/.claude/commands/drive-split.md`, `scripts/course_sync.py`):** Cleaned up stale 2-bucket Google Drive references across docs, `AGENTS.md` templates, and Claude Code slash commands, and documented `NotificationTimeoutSeconds: 300` for 50+ file Drive uploads.
- **`plugin.json` Card Alignment:** Updated `version` to `0.5.0` and trimmed `suggestedPrompts` to 3 prompts to match Antigravity's card limit.

### Verified
- Full `unittest` suite (`22/22` passing across `tests/test_brightspace_sync.py` and `tests/test_study_panel_mcp.py` including `.html.zip` unpacking, `--keep-raw-html-zips`, `mark-synced --batch-json`, mocked `drive-upload` `--max 0` resume + `403` retry backoff, and `.claude/agents/` scaffolding), JSON syntax on `plugin.json`, zero em dashes across modified files, and `/ponytail-review` diff audit.

## [0.4.1] - 2026-12-07

### Added
- **Two-Layer Onboarding Guide (`README.md`, `skills/setup/SKILL.md`, `skills/brightspace-sync/SKILL.md`):** Documented the two-step new-user workflow: Step 1 opens the starter `Brightspace-Courses` folder in Antigravity to enable the plugin and run `/setup`, and Step 2 opens each synced `<COURSE_CODE>/` folder as its own Antigravity project so **Study Sources**, `manifest.json`, `course_config.json`, and `AGENTS.md` stay isolated per course.
- **Root Google Drive Hub Persistence (`scripts/course_sync.py`):** Added `--drive-folder-id` and `--drive-folder-name` to `profile-init`, persisted them in `~/.brightspace-study-sync/profile.json`, and inherited `root_folder_id` and `root_folder_name` into newly initialized `course_config.json` files without colliding per-course `folder_id` values.

### Changed
- **Antigravity-Only Installer Flow (`install.ps1`, `install.sh`):** Auto-created the starter `~/Documents/Brightspace-Courses` (`Documents\Brightspace-Courses` on Windows) folder during install, removed the legacy `course_sync.py setup` terminal prompt, and printed clear 3-step Antigravity setup instructions.
- **Google Drive as Priority 1 Storage in `/setup` (`skills/setup/SKILL.md`):** Elevated dedicating the root Google Drive study folder (for example, `Brightspace Study Hub`) above local `courses_root` selection while keeping local per-course folders lightweight.

### Removed
- **Legacy Terminal Setup Wizard (`scripts/course_sync.py`, `docs/MANIFEST_SCHEMA.md`):** Removed `cmd_setup` and the `course_sync.py setup` CLI subcommand so Antigravity `/setup` is the sole onboarding flow.

### Verified
- Full `unittest` suite passing with root Google Drive profile persistence and `init` inheritance assertions, JSON and PowerShell parser validation, zero em dashes or en dashes across modified Markdown files, and `/ponytail-review` diff audit.

## [0.4.0] - 2026-12-07

### Added
- **Guided, Stateful `/setup` Onboarding:** Silently checks connected tools (`NotebookLM`, Google Drive, `agy-fast`, `Usage Monitor`, optional `Notion`, and saved Style Cards), walks through missing pieces one step at a time, creates the first Google Drive study folder automatically when needed, and keeps local downloads optional.
- **Companion Plugin Links & Usage Guidance:** Added direct links and setup notes in `README.md` for `agy-fast`, `Usage Monitor` (sidebar icon check, opening a new chat, or `/compact`), and the optional `Notion` plugin (`antigravity-plugins-partners/plugin/notion`).
- **Optional Notion Course Hub (`/brightspace-sync`):** Added clean separation between Notion (visual course directories, module checklists, and deadlines) and NotebookLM (strictly primary study sources).
- **Built-In Research Foundation & Anti-AI Reference Pack:** Documented strict primary-source grounding (flagging missing or paywalled readings explicitly) and a 5-area Anti-AI Reference Pack covering prose, figures/charts, spreadsheets, slides, and typography.

### Changed
- **NotebookLM-First Flashcards (`/notebook-studio` vs `/study-sets`):** Made NotebookLM Studio the default path for flashcards and study guides on NotebookLM's separate quota, while keeping `/study-sets` Anki CSV generation ready as a lightweight backup when NotebookLM sync fails, on Claude, or when explicitly requested.
- **Style-First Prerequisite (`/build-course-style`):** Highlighted running `/build-course-style` with a student's own lab report, rubric, or sample paper before generating notes, slides, figures, Word docs, or Excel sheets.
- **Release Versioning & Docs Polish:** Updated `README.md` badges, release links, and prose to `v0.4.0` with zero em dashes and concise plain-language explanations.

### Verified
- Full `unittest` suite (`21/21` passing), live `/setup` dry-run + `/ponytail-review` critique, JSON validity on `plugin.json`, zero em dashes/en dashes across all modified files, and clickable verification of companion plugin and Anti-AI Reference Pack links.

## [0.3.0] - 2026-12-06

### Added
- **Google Drive 2-Bucket Split (`sync-plan --target google_drive`):** Splits Drive uploads into a flat `NotebookLM-Sources/` bucket (with collision-free `P_<module>_<file>.md` page names ready for 1-click `Ctrl+A` NotebookLM Drive import or sequential Drive-ID linking) and categorized `Extra-Not-In-Notebook/` subfolders (`drive_bucket`, `drive_subpath`, `drive_upload_name`).
- **NotebookLM Studio Generator & Custom Chat Bar (`skills/notebook-studio/SKILL.md`, `ui/`):** Added a collapsible Studio Generate drawer in the Study Sources side panel covering all 9 NotebookLM outputs (`flashcards`, `quiz`, `mind_map`, `audio_overview`, `video`, `presentation`, `report`, `infographic`, `data_table`) with optional `focus`, `language`, and `video_style` fields, plus an inline Custom Chat bar dispatching grounded `notebook_ask` prompts.
- **3-Pool Quota Router & Cached `get_usage` Badge (`record-nlm-usage`):** Embedded Antigravity/NotebookLM/Gemini stage routing guidance in course `AGENTS.md`, skills, and `README.md`, and surfaced live cached NotebookLM `5h` / `Wk` quota percentages in the Study Sources status strip.
- **Claude Code Slash-Command Parity (`extensions/claude-code/`):** Auto-scaffolds a Claude-native `CLAUDE.md` (`local_only` grounding) plus five `.claude/commands/*.md` slash commands (`/course-ingest`, `/course-qa`, `/study-sets`, `/style-diff`, `/drive-split`) during `course_sync.py init`.
- **Two-Way NotebookLM Sync & Remove Tracking:** Added `to_remove` / `remove_count`, `notebooklm_source_id` tracking, `--removed` and `--clear-chat-reset` flags on `mark-synced`, and an `NLM Remove` pill in Study Sources.

### Fixed
- **Installer Resilience (`install.ps1`, `install.sh`):** Upgraded non-git and locked Windows plugin directories in place, removed junctions safely, added GitHub ZIP/tarball fallback when `git` is missing or blocked, skipped Windows Store `python.exe` stubs, and wrote BOM-less UTF-8 `mcp_config.json`.
- **Brightspace `ContentService` Video Screening:** Classified Brightspace Media Library (`TypeIdentifier: "ContentService"`) recordings in Screen 1 `_is_video_topic` (live verified on `MAT2384`: `21` videos bookmarked, `0` manual-action flags).
- **Drive Path-Traversal & Bundle Persistence:** Enforced `is_primary_local_path()` in Google Drive `sync-plan`, preserved valid `ModuleBundle` items across subsequent `ingest` runs, and sequentially avoided shared NotebookLM Add Sources modal races.

### Verified
- Full `unittest` suite (`18/18` passing), clean `MAT2384` re-ingest (`64` PDFs + `21` bookmarked videos), live Study Sources lock verification, and live NotebookLM RPC `notebook_copy` + wipe, Drive-linked `source_add`, `generate_study_aid` flashcards, `notebook_ask`, `delete_chat_history`, and `get_usage` on `GNG5301-609656`.

## [0.2.0] - 2026-12-06

### Added
- **Interactive Personal Onboarding (`profile-init`, `profile-show`, `setup`):** Saves first-run preferences (`student_name`, `courses_root`, `study_style`, default opt-in Drive/NotebookLM sync, lock mode) outside the git repo at `~/.brightspace-study-sync/profile.json` and inherits them on `init`.
- **Mandatory 3-Gate Screening Pipeline:**
  - **Screen 1 (`screen-toc`):** Pre-download TOC gate that strictly excludes `Quiz`/`Exam`/`Survey`/`ActivityType: 4`/`quickLink?...type=quiz`, skips already-cached files, and bookmarks large/raw videos (`.mp4`, `.mov`, `.mkv`, etc.) by default unless `--include-videos` is passed.
  - **Screen 2 (`validate_downloaded_file`):** Pre-ingest integrity check verifying non-empty sizes, PDF/ZIP/Office magic bytes, and rejecting HTML SSO login redirects saved under binary extensions.
  - **Screen 3 (Post-Ingest Audit & Fast Recall):** Records `screen_summary` in `manifest.json` and `sync_report.md`, validates NotebookLM source-lock extension compatibility, and generates `COURSE_INDEX.md` plus per-module digests under `notes/summaries/`.
- **Study Sets Generator (`skills/study-sets/SKILL.md`):** Creates Anki-ready CSV flashcards, practice drills, Socratic walkthroughs, and cheat sheets under `notes/study-sets/` strictly anchored to primary course files (and locked NotebookLM notebooks when `strict_notebooklm` is enabled).
- **Deadlines & Calendar Export (`export-deadlines`):** Generates `DEADLINES.md` and RFC 5545 `course.ics` automatically during `ingest` whenever due dates appear in synced metadata.
- **NotebookLM 50-Source Cap Guard & Module Bundler (`bundle-nlm`):** Flags courses exceeding 45 active sources and merges extracted Markdown pages per module under `pages/_bundled/` so an entire course fits inside one free NotebookLM notebook.
- **1-Line Cross-Platform Installers (`install.ps1`, `install.sh`):** Clones directly into `~/.gemini/config/plugins/brightspace-study-sync`, auto-detects `python` vs `python3` in `mcp_config.json`, and avoids Windows junction pitfalls.
- **Study Sources UI Upgrades:** Added live `3/3 Screens OK` / warning badge, `Non-NLM` pill for unsupported file extensions, and one-click **Course Index** button.

### Fixed
- **Incremental Re-Sync Preservation:** Weekly `ingest` runs without re-downloading prior weeks no longer overwrite cached `downloaded`/`extracted_html` manifest entries with `needs_manual_action`.
- **NotebookLM Lock Accuracy:** Excluded unsupported extensions (`.zip`, `.mp4`, `.xlsx`) from defaulting to `active_for_query: true` and enforced extension checks in both `compute_lock_status` and `study_panel_mcp.py`.
- **Shared Path Traversal Guard:** Centralized `is_primary_local_path()` in `course_sync.py` (blocking `..` segments and forbidden metadata paths) and removed duplicate logic from `study_panel_mcp.py`.
- **Skill Command Paths:** Replaced unset `${PLUGIN_ROOT}` shell references in all `SKILL.md` files with concrete global plugin paths.
- **Windows Shell-Safe Filenames:** Stripped `&` in `sanitize_windows_segment` and `sanitize_windows_filename` so Windows `.cmd` CLI wrappers (such as `gdrive.cmd`) never split uploaded paths.

### Verified
- Expanded `unittest` suite (`16/16` passing across `tests/test_brightspace_sync.py` and `tests/test_study_panel_mcp.py`), live 3-gate Brightspace harvest and incremental Google Drive sync (`190/190` files, `0` remaining) across 5 active courses (`MCG4190`, `CVG5314`, `GNG5301-609656`, `CVG4108`, `MAT2384`), and local `Study Sources` MCP App lock/isolation verification.

## [0.1.0] - 2026-12-06

- Initial release: pure Python 3 stdlib `course_sync.py` (`init`, `ingest`, `sync-plan`, `mark-synced`, `report`), `diff_docx.py`, pre-bundled `Study Sources` MCP App (`study_panel_mcp.py` + `ui/dist/panel.html`), skills (`brightspace-sync`, `course-cloud-sync`, `build-course-style`), extension schema docs, Claude Code adapter, and live `GNG5301` (`214833`) baseline verification.
