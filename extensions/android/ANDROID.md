# Brightspace Study Sync for Google Antigravity Mobile (Android)

`Release: v0.3.0` | `Ported from Desktop: v0.7.5`

Run **Brightspace Study Sync** on Android using the official **[Google Antigravity](https://play.google.com/store/apps/details?id=com.google.android.apps.antigravity)** mobile app (Android 14+, Remote Control + Remote Agents), or offline via pure-Python standalone mode.

## Official Mobile Modes & Compatibility

| Feature | Android Mobile Status | Notes |
| :--- | :--- | :--- |
| **Official Antigravity App (Google Play)** | Supported | Android 14+; one-handed approvals, push notifications (`Needs you` / `Finished runs`), two-pane layout on foldables & tablets |
| **Remote Control (Paired PC/Mac/Linux)** | Supported | QR-code pairing over encrypted WebRTC; full `/` skills, live diffs, and forwarded `127.0.0.1:9495` Study Sources Panel |
| **Remote Agents (Cloud, Zero PC)** | Supported | Runs in Google-managed cloud environments with connected GitHub repos and official Google Workspace plugins |
| **Brightspace ZIP Sorting & Quiz Stripping** | Supported | Works via Remote Control, Remote Agents, or local Python 3.10+ stdlib (`course_sync.py`) |
| **NotebookLM Instructions & Lock Levels** | Supported | Full 3-level strictness lock and Studio prompt generation |
| **AnkiDroid Flashcards (`.tsv` / `.csv`)** | Supported | Exports UTF-8 `.tsv`/`.csv` with verified MCQ `Front` (A-D) and `Back` (bold answer + citation) for **AnkiDroid -> Import** |
| **Zotero Citations** | Supported | Uses **Zotero Web API** or offline CSL-JSON alongside the Zotero Android app (desktop local connector `127.0.0.1:23119` stays desktop-only) |
| **Offline Standalone Browser Mode (Termux)** | Optional | Pure Python 3.10+ stdlib runs `127.0.0.1:9495` locally on-device with `termux-open` / `termux-clipboard-set` helpers |
| **Modular Extensions & Style Match** | Supported | Bundles mobile-safe extensions (`anki`, `claude-code`, `dev-pipeline`, `notion-hub`, `research`, `study-compilers`, `style-linter`, `_template`) plus transparent Style Match linting. Desktop-only `chrome-brightspace-bridge` is excluded. |

## Quick Setup (Official Google Antigravity App)

1. Install **[Google Antigravity](https://play.google.com/store/apps/details?id=com.google.android.apps.antigravity)** from Google Play and sign in with your Google Account.
2. Install **Brightspace Study Sync** on your paired computer (`agy plugin install https://github.com/Pyranpu/brightspace-study-sync-android`) or place it in `.agents/plugins/brightspace-study-sync/` in a GitHub repo for Remote Agents.
3. Open **Settings -> Manage plugins** inside Google Antigravity on Android and enable **Brightspace Study Sync** (plus Google Drive, Docs, Sheets, Slides, and GitHub as needed).
4. Start a new thread in the mobile composer and type `/setup`.

## Build a Release Archive

To package a clean LF / `python3`-normalized `.tar.gz` bundle and `dist/catalog_entry.json`:

```bash
python3 scripts/package_android_plugin.py
```

Outputs are written to `dist/brightspace-study-sync-android.tar.gz` and `dist/catalog_entry.json`.
