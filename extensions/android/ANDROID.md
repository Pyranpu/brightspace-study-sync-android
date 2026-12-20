# Brightspace Study Sync for Antigravity Android

`Release: v0.1.0` | `Ported from Desktop: v0.7.2`

Run **Brightspace Study Sync** natively on Android inside **[Antigravity for Android (by Yhoanes)](https://github.com/Yhoanes/antigravity-android)** with zero PC required.

Because every core script in Brightspace Study Sync uses **Python 3.10+ standard library only** (zero x86 binaries and zero Electron sidecars), it runs directly inside Android Bionic/ARM64 userspace alongside the built-in Study Sources Panel.

## What Works on Android (and What Stays Desktop-Only)

| Feature | Android Status | Notes |
| :--- | :--- | :--- |
| **1-Click Brightspace ZIP Course Sync** | Supported | Drops straight into `/sdcard/Documents/Brightspace-Courses` (or `~/Documents/Brightspace-Courses`) |
| **Study Sources Panel (MCP App + `127.0.0.1:9495`)** | Supported | Works natively inside Antigravity for Android and in mobile browsers |
| **NotebookLM Instructions, Lock Levels & Studio Prompts** | Supported | Full 3-level strictness lock and prompt generation |
| **Exam Cheat Sheets & Markdown Study Guides** | Supported | Optional `python-docx` or Yhoanes's **AGY Office Studio (Rust ARM64)** for offline `.docx` / `.xlsx` / `.pdf` |
| **Research & OpenAlex / Unpaywall Paper Fetcher** | Supported | Pure stdlib HTTP + DOI routing |
| **AnkiConnect & Zotero Desktop** | Desktop Only | Requires Desktop Anki (`127.0.0.1:8765`) or Desktop Zotero; export `.apkg`/`.tsv` and import into AnkiDroid on mobile |

## Quick Install Inside Antigravity for Android

1. Install **[Antigravity for Android](https://github.com/Yhoanes/antigravity-android)** and grant storage access (`MANAGE_EXTERNAL_STORAGE`).
2. Make sure Python 3.10+ is installed in the in-app terminal (`pkg install python` if needed).
3. Run the Android installer inside the Antigravity for Android terminal (pointing `--ref` at your fork branch once pushed, or running `bash install.sh --target android` from a local clone):

```bash
curl -fsSL https://raw.githubusercontent.com/Pyranpu/brightspace-study-sync-android/main/install.sh | bash -s -- --target android
```

4. Reload Antigravity for Android, open **Customizations -> Plugins**, and enable **Brightspace Study Sync**.
5. Open `/sdcard/Documents/Brightspace-Courses` as your project, start a new chat, and type `/setup`.

## Build an Android Marketplace Archive (`antigravity-android-plugins`)

To package a clean Bionic/ARM64 `.tar.gz` bundle (with LF line endings, `python3` command normalization, and a ready-to-use `catalog_entry.json` snippet for `Yhoanes/antigravity-android-plugins`), run:

```bash
python3 scripts/package_android_plugin.py
```

Outputs are written to `dist/brightspace-study-sync-android.tar.gz` and `dist/catalog_entry.json`.
