<div align="center">

<img src="assets/logo.svg" alt="Brightspace Study Sync for Android" width="84" height="84" />

<br />

<img src="https://pyranpu-page-counter.netlify.app/.netlify/functions/pageviews?repo=brightspace-study-sync-android" alt="Page views" />

# Brightspace Study Sync (Android)

**The native Android port of [Brightspace Study Sync](https://github.com/Pyranpu/brightspace-study-sync).**

Organize Brightspace course exports into source-locked NotebookLM study hubs, exam cheat sheets, and AnkiDroid flashcard decks directly inside **[Antigravity for Android](https://github.com/Yhoanes/antigravity-android)** on your phone, either standalone or paired with the desktop plugin.

`Release: v0.1.0` | `Desktop Parity: v0.7.2` | `License: MIT` | `Platform: Android ARM64 (Bionic)` | `Cost: Free & Open Source`

**[Antigravity for Android](https://github.com/Yhoanes/antigravity-android)** | **[Android Plugin Marketplace](https://github.com/Yhoanes/antigravity-android-plugins)** | **[Android Setup Guide](extensions/android/ANDROID.md)** | **[User Guide](docs/USER_GUIDE.md)** | **[Release Notes](CHANGELOG.md)** | **[Desktop Edition](https://github.com/Pyranpu/brightspace-study-sync)**

</div>

---

## Android vs. Desktop Edition

Because every core script in **Brightspace Study Sync** uses only the **Python 3.10+ standard library** (no x86 binaries or Electron sidecars), this Android edition runs the same course-sorting, screening, Study Sources Panel, and NotebookLM workflows directly on your phone's `/sdcard/Documents/Brightspace-Courses` storage inside **Antigravity for Android** (ARM64 Bionic userspace + `agy-box`).

Where desktop-only local connectors are unavailable on Android (such as Desktop AnkiConnect, Zotero Desktop, or LibreOffice/Word COM), this edition swaps in Android-native workflows while staying compatible with your desktop course folders over Google Drive, GitHub MCP, or AGY Device Hub.

| Feature | Android Edition (This Repo, `v0.1.0`) | Desktop Edition ([`Pyranpu/brightspace-study-sync`](https://github.com/Pyranpu/brightspace-study-sync), `v0.7.2`) |
| :--- | :--- | :--- |
| **Brightspace ZIP Sorting & Quiz Stripping** | Full local support (`/sdcard/Download` -> `/sdcard/Documents/Brightspace-Courses`) | Full local support (`Downloads` -> `Documents/Brightspace-Courses`) |
| **Study Sources Panel (MCP App + `127.0.0.1:9495`)** | Full local support (`termux-open` / `termux-clipboard-set` helpers) | Full local support (OS native open + clipboard) |
| **NotebookLM Lock Levels, Studio Prompts & Cheat Sheets** | Full local support | Full local support |
| **Anki Flashcards & Image Occlusion** | Local `.tsv`/`.csv` export for **AnkiDroid** import (no desktop AnkiConnect) | Direct push via **AnkiConnect** (`127.0.0.1:8765`) + `.tsv`/`.csv` |
| **Word / Excel / PDF Study Guides** | **AGY Office Studio (Rust ARM64)** offline builds (recommended over `pip`) | `python-docx` / Excel / LibreOffice / Word COM QA |
| **Research & OpenAlex / Unpaywall Paper Fetch** | Full local support (`paper_fetch.py`) | Full local support (`paper_fetch.py`) |
| **Zotero Citations** | Zotero Web API + offline CSL-JSON + Zotero Android | Local Zotero Desktop MCP (`127.0.0.1:23119`) + Word live fields |
| **Phone <-> PC Sync** | Google Drive, GitHub MCP, or **AGY Device Hub** | Google Drive, Git, or optional 24/7 **FxckMcp** bridge |

---

## Get Started on Android (100% Free, ~3 Minutes, Zero PC)

Everything here works with **free apps and free accounts** (Antigravity for Android, Python 3.10+, NotebookLM, AnkiDroid, and Gemini).

### Option A: Inside Antigravity for Android (Recommended)

1. **Install [Antigravity for Android](https://github.com/Yhoanes/antigravity-android)** (APK) and grant storage permission (`MANAGE_EXTERNAL_STORAGE`) so it can read your phone's `/sdcard/Documents` folder.
2. **Make sure Python 3.10+ is installed** in the Antigravity for Android terminal:
   ```bash
   pkg install python
   ```
3. **Install Brightspace Study Sync for Android:**
   Clone `Pyranpu/brightspace-study-sync-android` into `~/.brightspace-src` and run the Android installer (or use the 1-line `curl` command in [Android Setup Guide](extensions/android/ANDROID.md)):
   ```bash
   gh repo clone Pyranpu/brightspace-study-sync-android ~/.brightspace-src && bash ~/.brightspace-src/install.sh --target android
   ```
   *(The installer auto-detects Android, rewrites `mcp_config.json` and `hooks/hooks.json` to `python3`, creates `/sdcard/Documents/Brightspace-Courses`, and skips desktop `systemd` services.)*
4. **Enable and import your first course:**
   - Reload **Antigravity for Android**, open **Customizations -> Plugins**, and enable **Brightspace Study Sync**.
   - Open `/sdcard/Documents/Brightspace-Courses` as a Project.
   - In your phone browser, open Brightspace -> **Table of Contents -> Download** (saves a `.zip` to `/sdcard/Download`), then start a new chat in Antigravity and type `/setup`.

### Option B: Standalone Mobile Browser Mode (Local `127.0.0.1:9495`)

Want just the visual **Study Sources Panel** in Chrome/Firefox on your phone without running the IDE agent?

```bash
bash ~/.brightspace-src/install.sh --target standalone
~/.brightspace-study-sync/start-study-panel.sh
```

Then open `127.0.0.1:9495` in your phone browser to drop Brightspace `.zip` files, toggle primary sources, copy NotebookLM prompts, and compile study guides locally.

---

## How Everything Connects on Android

```mermaid
flowchart LR
    BS["Brightspace Mobile Browser (.zip)"] --> AG["Antigravity for Android (Local ARM64)"]
    AG --> SD["/sdcard/Documents/Brightspace-Courses"]
    SD --> NLM["NotebookLM (Source-Locked Study)"]
    SD --> ANKI["AnkiDroid (.csv / .tsv Local Import)"]
    SD --> OUT["Cheat Sheets, Word/Excel & Papers"]
    AG -.->|"Optional Native Plugins"| OPT["AGY Office Studio, GitHub MCP, Zotero Web, tokrim"]
```

<details>
<summary>Optional: Syncing Your Phone Workspace with a Home PC Later</summary>

```mermaid
flowchart LR
    PHONE["Phone (/sdcard/Documents/Brightspace-Courses)"] <-->|"GitHub MCP / Google Drive / AGY Device Hub"| PC["Home PC (Desktop Brightspace Study Sync)"]
    PC --> DESK["Desktop AnkiConnect & Zotero Desktop"]
    PHONE --> MOB["AnkiDroid & Zotero Mobile"]
```

</details>

---

## Optional Plugins You Can Bring Locally on Android

You do not need any of these to sort courses or study with NotebookLM, but bringing these optional add-ons lets you mimic almost the entire desktop stack **locally on your phone**:

### Built-In & Mobile-Native Workflows

| Optional Tool / Plugin | Android Status | How It Works Locally on Your Phone |
| :--- | :--- | :--- |
| **AnkiDroid (`.csv` / `.tsv` Import)** | Native on Android | Brightspace Study Sync generates Anki-ready `.tsv`/`.csv` decks with FSRS-safe GUIDs, HTML formatting, and Image Occlusion cards. Open **AnkiDroid -> Import** and pick the exported file straight from `/sdcard/Documents/Brightspace-Courses` (zero PC or AnkiConnect needed). |
| **Zotero (Web API + Offline CSL-JSON)** | Native on Android | Desktop Zotero local connector (`127.0.0.1:23119`) is desktop-only, so `zotero_sync.py` automatically supports **Zotero Web API** and **offline CSL-JSON drop files** alongside the official Zotero Android app and pure-stdlib OpenAlex/Unpaywall paper fetching (`paper_fetch.py`). |
| **Notion Semester Hub** | Native on Android | Runs over standard HTTPS API calls directly from your phone and syncs straight into the Notion Android app. |
| **Study Sources Panel (`127.0.0.1:9495`)** | Native on Android | Runs as both an embedded Antigravity MCP App and a standalone local web server with Android-safe `termux-open` / `am start` file and Drive link handlers plus `termux-clipboard-set` clipboard support. |

### Recommended Native ARM64 Companions (from [`antigravity-android-plugins`](https://github.com/Yhoanes/antigravity-android-plugins))

Install any of these straight from **Customizations -> Marketplace (Built for Android)** inside Antigravity for Android:

| Android Companion Plugin | What It Unlocks Locally on Your Phone |
| :--- | :--- |
| **AGY Office Studio (Rust ARM64)** | 100% offline `.docx`, `.xlsx` (with live formulas), `.pptx`, and `.pdf` generation and auditing with zero Python wheels and zero LibreOffice. Ideal companion for compiling Word study guides and Excel walkthroughs on mobile. |
| **GitHub (Local ARM64 MCP)** | 91 native ARM64 GitHub tools + 1-command Bionic `git`/`gh` OAuth bridge so you can back up courses, sync projects, and push commits from your phone. |
| **Chrome DevTools (Android)** | Headless ARM64 Chromium + live interactive browser panel (`127.0.0.1:9222`) for authenticated campus/library handoffs right on-device. |
| **AGY Device Hub (Rescue Bridge)** | Optional phone-to-PC bridge over LAN, Tailscale, or USB-C tethering when you want to pull/push large folders between your phone and home laptop. |
| **Terminal Output Trimmer (`tokrim`)** | Optional no-hook output trimmer (`Pyranpu/tokrim`) that cuts noisy terminal/test/git output by 67% to 97% so free mobile quotas last longer (ARM64 Linux musl compatible). |


---

## Packaging a Marketplace Tarball (`antigravity-android-plugins`)

To build a clean, Bionic/ARM64-ready `.tar.gz` archive (LF line endings, `+x` script permissions, `python3` normalized, dev/test files excluded) plus a `catalog_entry.json` snippet:

```bash
python3 scripts/package_android_plugin.py
```

Outputs are written to `dist/brightspace-study-sync-android.tar.gz` and `dist/catalog_entry.json`.

---

## Versioning & Desktop Parity

This Android plugin tracks its own version numbers independently from the desktop plugin (`Pyranpu/brightspace-study-sync`). Every release records the exact desktop version it was ported or synced from (`desktopBaseVersion` in `plugin.json` and `desktop_base_version` in `dist/catalog_entry.json`).

- **Current Android Release:** `v0.1.0`
- **Desktop Plugin Base Moved Over:** [`Pyranpu/brightspace-study-sync` `v0.7.2`](https://github.com/Pyranpu/brightspace-study-sync)

## Guides & Links

- **[Android Setup Guide](extensions/android/ANDROID.md):** Quick-start checklist, `/sdcard` storage permissions, and marketplace packaging notes.
- **[Linear Setup Walkthrough](docs/SETUP_GUIDE.md):** Step-by-step Android install, `/setup`, and `/setupfull` guide.
- **[User Guide](docs/USER_GUIDE.md):** Full 9-module reference, Cheat-Learn active practice playbook, and Academic Integrity strictness levels.
- **Desktop Edition:** [Pyranpu/brightspace-study-sync](https://github.com/Pyranpu/brightspace-study-sync) (Windows, macOS, and Linux edition with PowerShell installer and full screenshot gallery).
- **[Release Notes](CHANGELOG.md):** Independent Android release history plus inherited desktop history.
