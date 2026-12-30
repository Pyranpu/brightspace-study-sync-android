# Brightspace Study Sync for Google Antigravity Mobile (Android)

`Release: v0.4.4` | `Ported from Desktop: v0.8.3`

Run **Brightspace Study Sync** on Android using the official **[Google Antigravity](https://play.google.com/store/apps/details?id=com.google.android.apps.antigravity)** mobile app (Android 14+, Remote Control + Remote Agents), or offline via pure-Python standalone mode.

## Official Mobile Modes & Compatibility

| Feature | Android Mobile Status | Notes |
| :--- | :--- | :--- |
| **Official Antigravity App (Google Play)** | Supported | Android 14+; one-handed approvals, push notifications (`Needs you` / `Finished runs`), two-pane layout on foldables & tablets |
| **Remote Control (Paired PC/Mac/Linux)** | Supported | QR-code pairing over encrypted WebRTC; full `/` skills (`/features`, `/setup`, etc.), live diffs, and forwarded `127.0.0.1:9495` Study Sources Panel |
| **Remote Agents (Cloud, Zero PC)** | Limited (Skills & Scripts) | Runs in Google-managed cloud environments with `.agents/plugins/brightspace-study-sync/` in a connected GitHub repo and official Google Workspace plugins. **Big limitations:** no local stdio `study_panel` MCP UI, no direct `/sdcard/Download` ZIP access (upload via GitHub/Drive first), and no local NotebookLM browser OAuth / AnkiConnect / Zotero Desktop. |
| **Brightspace ZIP Sorting & Quiz Stripping** | Supported | Works via Remote Control, Remote Agents, or local Python 3.10+ stdlib (`course_sync.py`) |
| **NotebookLM Instructions & Lock Levels** | Supported | Full 3-level strictness lock and Studio prompt generation |
| **AnkiDroid Flashcards (`.tsv` / `.csv`)** | Supported | Exports UTF-8 `.tsv`/`.csv` with verified MCQ `Front` (A-D) and `Back` (bold answer + citation) for **AnkiDroid -> Import** |
| **Mobile Browser-to-Drive Sync (Tampermonkey + Apps Script)** | Supported | Syncs active Brightspace course metadata, announcements, deadlines, and downloadable files (<= 20 MB) directly from Edge Stable or Firefox for Android into `Brightspace/<Course_Folder>/` in Google Drive via self-hosted Apps Script ([`MOBILE_DRIVE_BRIDGE.md`](MOBILE_DRIVE_BRIDGE.md)) |
| **Offline Standalone Browser Mode (Termux)** | Optional | Pure Python 3.10+ stdlib runs `127.0.0.1:9495` locally on-device with `termux-open` / `termux-clipboard-set` helpers |
| **Modular Extensions** | Supported | Bundles the ultra-lean coursework extensions (`android`, `anki`, `claude-code`, `study-compilers`, `_template`). Desktop-only `chrome-brightspace-bridge` is excluded. |

## Quick Setup (Official Google Antigravity App)

1. Install **[Google Antigravity](https://play.google.com/store/apps/details?id=com.google.android.apps.antigravity)** from Google Play and sign in with your Google Account.
2. Install **Brightspace Study Sync** on your paired computer (`agy plugin install https://github.com/Pyranpu/brightspace-study-sync-android`) or place it in `.agents/plugins/brightspace-study-sync/` in a GitHub repo for Remote Agents.
3. Open **Settings -> Manage plugins** inside Google Antigravity on Android and enable **Brightspace Study Sync** (plus Google Drive, Docs, Sheets, Slides, and GitHub as needed).
4. Start a new thread in the mobile composer and type `/setup`.

<details>
<summary>Unofficial Community Alternative: Full On-Device PC Mode (Yhoanes/antigravity-android, No PC Required)</summary>

> **Disclaimer:** [`Yhoanes/antigravity-android`](https://github.com/Yhoanes/antigravity-android) is an **unofficial, third-party community port** and is not affiliated with Google or published on Google Play. Use at your own discretion.

Because every core script uses pure Python 3.10+ stdlib, this plugin also runs natively on-device inside `Yhoanes/antigravity-android` with full local `/sdcard/Documents/Brightspace-Courses` storage and the live Study Sources Panel (`127.0.0.1:9495`):

```bash
pkg install python
curl -fsSL https://raw.githubusercontent.com/Pyranpu/brightspace-study-sync-android/main/install.sh | bash -s -- --target android
```

Reload the app, enable **Brightspace Study Sync** under **Customizations -> Plugins**, open `/sdcard/Documents/Brightspace-Courses`, and run `/setup`.

</details>

## Build a Release Archive

To package a clean LF / `python3`-normalized `.tar.gz` bundle and `dist/catalog_entry.json`:

```bash
python3 scripts/package_android_plugin.py
```

Outputs are written to `dist/brightspace-study-sync-android.tar.gz` and `dist/catalog_entry.json`.
