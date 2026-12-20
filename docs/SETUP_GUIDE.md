<div align="center">

# Brightspace Study Sync (Android): Setup Guide

**[Home](../README.md)** | **[Android Quick Reference](../extensions/android/ANDROID.md)** | **[User Guide](USER_GUIDE.md)** | **[Desktop Edition](https://github.com/Pyranpu/brightspace-study-sync)**

</div>

This linear 5-minute tutorial takes you from zero to your first organized Brightspace course, NotebookLM hub, and Study Panel launch natively on your Android phone with zero PC required.

---

## Step 0: Get Antigravity for Android (Free, Zero PC Required)

If you already have **Antigravity for Android** installed, jump straight to Step 1.

1. Download and install **[Antigravity for Android](https://github.com/Yhoanes/antigravity-android)** (APK).
2. Grant **All Files Access** (`MANAGE_EXTERNAL_STORAGE`) when prompted so Antigravity can read Brightspace `.zip` files from `/sdcard/Download` and save your courses in `/sdcard/Documents/Brightspace-Courses`.
3. Launch **Antigravity for Android** and sign in with your **personal Gmail account** (avoid `.edu` or school Workspace accounts, which often block consumer apps and student promos).
4. Open the in-app terminal and make sure **Python 3.10+** is installed:
   ```bash
   pkg install python
   ```
   Core scripts use only the Python 3.10+ standard library (zero external packages required).

---

## Step 1: Install Brightspace Study Sync for Android (30 Seconds)

**Option A: From the Antigravity for Android Terminal (Recommended):**
```bash
curl -fsSL https://raw.githubusercontent.com/Pyranpu/brightspace-study-sync-android/main/install.sh | bash -s -- --target android
```
*(Or clone locally with `gh repo clone Pyranpu/brightspace-study-sync-android ~/.brightspace-src && bash ~/.brightspace-src/install.sh --target android`.)*

The installer auto-detects Android, normalizes `mcp_config.json` and `hooks/hooks.json` to `python3`, creates `/sdcard/Documents/Brightspace-Courses`, and skips desktop-only `systemd` services.

<details>
<summary>Other Install Paths (Standalone Mobile Browser Mode at 127.0.0.1:9495 or Desktop Edition)</summary>

**Standalone Mobile Browser Mode (Local Dashboard at `127.0.0.1:9495` without running the IDE agent):**
```bash
curl -fsSL https://raw.githubusercontent.com/Pyranpu/brightspace-study-sync-android/main/install.sh | bash -s -- --target standalone
~/.brightspace-study-sync/start-study-panel.sh
```
Open `http://127.0.0.1:9495` in Chrome or Firefox on your phone and drop your Brightspace Table of Contents `.zip` onto **Import Brightspace ZIP** in Course Library to create your first course immediately.

**Desktop Edition (Windows, macOS, Linux):** See [Pyranpu/brightspace-study-sync](https://github.com/Pyranpu/brightspace-study-sync) for the PowerShell and macOS/Linux desktop installer.

</details>

**After installing:**
1. **Reload (or reopen) Antigravity for Android.**
2. Open **Customizations -> Plugins**, switch to **Installed**, and enable **Brightspace Study Sync**.
3. Open `/sdcard/Documents/Brightspace-Courses` as your Project.

---

## Step 2: Run `/setup` & Import Your First Course (Works Offline, Zero Extra Sign-Ins)

Start a new chat inside your `Brightspace-Courses` project and type:

```text
/setup
```

`/setup` runs silent Android environment checks (Python 3, `/sdcard` storage access, NotebookLM, Google Drive, and Android companion plugins) and gives you a plain-English menu starting with **Import your first Brightspace course**:

1. Open your course in your phone browser, go to **Table of Contents**, and tap **Download** once to save the full-course `.zip` to `/sdcard/Download`.
2. Tell `/setup` you want to import your first course and share the ZIP path or filename.
3. Antigravity unzips it locally on your phone in seconds, skips graded quizzes and external homework links, sorts your lecture PDFs and HTML pages cleanly into `sources/` and `pages/`, and builds your `COURSE_INDEX.md` and `notebooklm_custom_instructions.txt`.

*(For full multi-course setup or choosing between **Local + Online (Hybrid)**, **Local Only (On-Device Phone Storage)**, and **Online Only (Browser & Drive)**, you can also run `/setupfull course` on Line 1.)*

---

## Step 3: Optional 1-Click Upgrades (NotebookLM, Google Drive & Android Companions)

Once your first course is organized on your phone, connect your cloud study tools or native ARM64 companions whenever you are ready:

1. **NotebookLM & Google Drive:** Ask `/setup` to connect **NotebookLM** or **Google Drive** one step at a time. In NotebookLM, upload only primary files from `sources/` and `pages/` (never `COURSE_INDEX.md`, `DEADLINES.md`, or `03-Discovery-Reports/`) and paste `notebooklm_custom_instructions.txt` into **Configure Chat > Custom**.
2. **Study Panel (`127.0.0.1:9495`):** Ask Antigravity `"Open the Study Sources panel"` to view clickable Course Tiles, check your strictness level (`Level 1`, `Level 2`, or `Level 3`), and copy grounded context packets or Studio presets.
3. **Optional Android Companion Plugins:** Run `/setupfull plugins` on Line 1 to add native ARM64 plugins from **Customizations -> Marketplace (Built for Android)** (`AGY Office Studio`, `GitHub MCP`, `Chrome DevTools (Android)`, `AGY Device Hub`, `tokrim`), set up **AnkiDroid** local `.tsv`/`.csv` import, or configure **Zotero Web API**.

---

## Next Steps: Full Playbook & Reference

Ready to go deeper? Everything beyond your first 5 minutes lives in the **[Master User Guide](USER_GUIDE.md)**:
- All **9 shipped modules** in plain When/Why/How format (Cheat Sheets, AnkiDroid `.tsv`/`.csv` + Image Occlusion, Local Slide Figure Extraction, Word/Excel builds with AGY Office Studio, Style Matching, Zotero Web API, Notion Hub, and Auto AI Disclosure Logs).
- The **Google Drive "Ask Gemini" Cheat-Learn Active Practice Loop** and **Student Plan Quota & Privacy Survival Box**.
- Optional phone-to-PC sync via **GitHub MCP**, **Google Drive**, or **AGY Device Hub (Rescue Bridge)**.
