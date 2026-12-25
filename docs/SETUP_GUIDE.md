<div align="center">

# Brightspace Study Sync (Android): Setup Guide

**[Home](../README.md)** | **[Android Quick Reference](../extensions/android/ANDROID.md)** | **[User Guide](USER_GUIDE.md)** | **[Desktop Edition](https://github.com/Pyranpu/brightspace-study-sync)**

</div>

This linear 5-minute guide gets **Brightspace Study Sync** running on your phone using the official **[Google Antigravity](https://play.google.com/store/apps/details?id=com.google.android.apps.antigravity)** Android app.

---

## Step 0: Install the Official Google Antigravity App

1. Download **[Google Antigravity](https://play.google.com/store/apps/details?id=com.google.android.apps.antigravity)** from Google Play (Android 14+ on phones, foldables, and tablets).
2. Sign in with your **personal Google Account** (or an eligible Google Workspace account with remote features enabled).

---

## Step 1: Pick How You Want to Run It

| Mode | PC Needed? | Interactive Study Panel (`127.0.0.1:9495`) | Brightspace ZIP Drop | Best For |
| :--- | :---: | :---: | :---: | :--- |
| **Option A: Remote Control (Official, Recommended)** | Yes (paired PC stays on) | Yes (streamed from PC) | Direct on paired PC | Full desktop parity, Study Panel, and one-handed mobile approvals |
| **Option B: Remote Agents (Official, Limited)** | No | **No** (skills & scripts only) | Must upload via GitHub / Drive first | Lightweight cloud tasks when your laptop is closed |
| **Option C / Unofficial Community App** | No | Yes (runs on-device) | Direct from phone `/sdcard/Download` | Offline Study Panel (Termux) or full on-device PC mode (`Yhoanes/antigravity-android`) |

### Option A: Remote Control (Paired Desktop or Laptop, Recommended for Full Study Panel)

Run all local Python scripts, Brightspace ZIP sorting, and the interactive `127.0.0.1:9495` Study Sources Panel on your computer while controlling everything one-handed from your phone:

1. On your computer, install **Brightspace Study Sync** once:
   ```bash
   agy plugin install https://github.com/Pyranpu/brightspace-study-sync-android
   ```
   *(Or run `install.ps1` on Windows PowerShell / `install.sh` on macOS & Linux, which places the plugin in `~/.gemini/config/plugins/brightspace-study-sync`. If desktop `brightspace-study-sync` `v0.8.0` is already installed on your PC, you can use it directly over Remote Control without overwriting it.)*
2. Open **Google Antigravity** on your Android phone and scan the QR code from your desktop app to pair over encrypted Remote Control.
3. On your phone, open **Settings -> Manage plugins -> `<Your Computer> plugins`** and enable **Brightspace Study Sync**.

### Option B: Remote Agents (Cloud, Zero Computer Needed, Major Limitations)

Run lightweight tasks in Google-managed cloud environments when your laptop is closed:

1. Switch the top device switcher in the official **Google Antigravity** Android app to **Remote Agents**.
2. Open **Settings -> Manage plugins -> Remote plugins** and connect **Google Drive**, **Docs**, **Sheets**, **Slides**, and **GitHub**.
3. Place this plugin inside `.agents/plugins/brightspace-study-sync/` in your connected GitHub study repository.

**Big Limitations of Option B (Cloud Remote Agents):**
- **No Study Sources Panel or local stdio MCP servers:** **Remote plugins** only hosts official cloud/OAuth Marketplace plugins (Google Workspace, GitHub, Notion), not local stdio MCP servers like `study_panel`. Use slash commands (`/features`, `/setup`, `/brightspace-sync`, `/study-sets`) directly in chat.
- **No direct phone-Downloads ZIP drop:** Cloud Remote Agents cannot read `/sdcard/Download` on your phone; upload Brightspace `.zip` archives via GitHub or Google Drive first.
- **No local desktop bridges or browser OAuth takeover:** Local NotebookLM browser OAuth (`auth_setup`), Desktop AnkiConnect (`127.0.0.1:8765`), and local Zotero Desktop (`127.0.0.1:23119`) are unavailable in cloud-only mode.
- **Requires a GitHub repo layout:** Custom skills and scripts must live inside `.agents/plugins/brightspace-study-sync/` in a connected GitHub repo.

> **Note on `/migrate-agent-settings`:** That built-in command only imports configs from Claude Code, Codex, Cursor, or Gemini CLI on a local PC; it does not transfer plugins from your computer to your phone.

<details>
<summary>Unofficial Community Alternative: Full On-Device PC Mode (Yhoanes/antigravity-android, No PC Required)</summary>

> **Disclaimer:** [`Yhoanes/antigravity-android`](https://github.com/Yhoanes/antigravity-android) is an **unofficial, third-party community port** and is not affiliated with Google or published on Google Play. Use at your own discretion.

If you want full PC-like local capabilities (direct `/sdcard/Download` Brightspace `.zip` sorting, `/sdcard/Documents/Brightspace-Courses`, and the live **Study Sources Panel** at `127.0.0.1:9495`) directly on your phone without keeping a PC on:

1. Install **[`Yhoanes/antigravity-android`](https://github.com/Yhoanes/antigravity-android)** and grant storage access (`MANAGE_EXTERNAL_STORAGE`).
2. Ensure Python 3.10+ is installed in the in-app terminal (`pkg install python` if needed), then run:
   ```bash
   curl -fsSL https://raw.githubusercontent.com/Pyranpu/brightspace-study-sync-android/main/install.sh | bash -s -- --target android
   ```
3. Reload the app, open **Customizations -> Plugins**, enable **Brightspace Study Sync**, open `/sdcard/Documents/Brightspace-Courses`, and paste `/setup`.

</details>

<details>
<summary>Option C: Optional Local Termux / Standalone Mobile Browser Mode (127.0.0.1:9495)</summary>

If you want to run the pure-Python Study Sources Panel completely offline on Android (for example inside Termux):

```bash
pkg install python
curl -fsSL https://raw.githubusercontent.com/Pyranpu/brightspace-study-sync-android/main/install.sh | bash -s -- --target standalone
~/.brightspace-study-sync/start-study-panel.sh
```
Open `http://127.0.0.1:9495` in Chrome or Firefox on your phone and drop your Brightspace Table of Contents `.zip` onto **Import Brightspace ZIP**.

</details>

---

## Step 2: Run `/setup` & Import Your First Course

Open a new thread in the official **Google Antigravity** mobile composer (targeting your paired computer or Remote Agent) and type:

```text
/setup
```

`/setup` runs silent connection checks and gives you a plain-English menu starting with **Import your first Brightspace course**:

1. Open your course in Brightspace, go to **Table of Contents**, and tap **Download** once to save the full-course `.zip`.
2. Tell `/setup` what you downloaded and approve the run with one tap.
3. Brightspace Study Sync unzips it, skips graded quizzes and external homework links, sorts lecture PDFs and HTML pages cleanly into `sources/` and `pages/`, and builds `COURSE_INDEX.md` and `notebooklm_custom_instructions.txt`.

*(For a quick tour of everything this plugin can do, paste `/features` as the first line of a new chat message. For full companion plugin, multi-course, or research-paper onboarding, paste `/setupfull`.)*

---

## Step 3: Mobile Study Flows (NotebookLM, AnkiDroid & Study Panel)

1. **NotebookLM & Google Drive:** Connect Google Drive under **Settings -> Manage plugins** on Android. Upload only primary files from `sources/` and `pages/` to NotebookLM (never `COURSE_INDEX.md`, `DEADLINES.md`, or `03-Discovery-Reports/`) and paste `notebooklm_custom_instructions.txt` into **Configure Chat > Custom**.
2. **Study Sources Panel (`127.0.0.1:9495`):** Ask Antigravity `"Open the Study Sources panel"` and view the forwarded localhost panel right inside Antigravity Mobile (using browser takeover whenever you need to sign in or click through).
3. **AnkiDroid Multiple-Choice Flashcards:** Ask Antigravity to build an Anki/AnkiDroid deck from your lecture PDFs. It exports a UTF-8 `.tsv`/`.csv` with A-D options on `Front` and the bold answer + slide citation on `Back`, ready for **AnkiDroid -> Import**.
4. **Updating Later:** Whenever a new version ships, just open Antigravity on your phone and say: *"Update Brightspace Study Sync to the latest version."*

---

## Next Steps

Ready to go deeper? Check the **[Master User Guide](USER_GUIDE.md)** for all 9 shipped modules, the Google Drive "Ask Gemini" Cheat-Learn active practice loop, and Academic Integrity strictness levels.
