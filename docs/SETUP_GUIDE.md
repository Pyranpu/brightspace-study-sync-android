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

### Option A: Remote Control (Paired Desktop or Laptop, Recommended)

Run all local Python scripts, Brightspace ZIP sorting, and the forwarded `127.0.0.1:9495` Study Sources Panel on your computer while controlling everything one-handed from your phone:

1. On your computer, install **Brightspace Study Sync** once:
   ```bash
   agy plugin install https://github.com/Pyranpu/brightspace-study-sync-android
   ```
   *(Or run `install.ps1` on Windows PowerShell / `install.sh` on macOS & Linux, which places the plugin in `~/.gemini/config/plugins/brightspace-study-sync`.)*
2. Open **Google Antigravity** on your Android phone and scan the QR code from your desktop app to pair over encrypted Remote Control.
3. On your phone, open **Settings -> Manage plugins -> `<Your Computer> plugins`** and enable **Brightspace Study Sync**.

### Option B: Remote Agents (Cloud, Zero Computer Needed)

Run tasks in Google-managed cloud environments even when your laptop is closed:

1. Switch the top device switcher in the official **Google Antigravity** Android app to **Remote Agents**.
2. Open **Settings -> Manage plugins -> Remote plugins** and connect **Google Drive**, **Docs**, **Sheets**, **Slides**, and **GitHub**.
3. Place this plugin inside `.agents/plugins/brightspace-study-sync/` in your connected GitHub study repository.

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

*(For full companion plugin, multi-course, or research-paper onboarding, type `/setupfull` on Line 1.)*

---

## Step 3: Mobile Study Flows (NotebookLM, AnkiDroid & Study Panel)

1. **NotebookLM & Google Drive:** Connect Google Drive under **Settings -> Manage plugins** on Android. Upload only primary files from `sources/` and `pages/` to NotebookLM (never `COURSE_INDEX.md`, `DEADLINES.md`, or `03-Discovery-Reports/`) and paste `notebooklm_custom_instructions.txt` into **Configure Chat > Custom**.
2. **Study Sources Panel (`127.0.0.1:9495`):** Ask Antigravity `"Open the Study Sources panel"` and view the forwarded localhost panel right inside Antigravity Mobile (using browser takeover whenever you need to sign in or click through).
3. **AnkiDroid Multiple-Choice Flashcards:** Ask Antigravity to build an Anki/AnkiDroid deck from your lecture PDFs. It exports a UTF-8 `.tsv`/`.csv` with A-D options on `Front` and the bold answer + slide citation on `Back`, ready for **AnkiDroid -> Import**.
4. **Updating Later:** Whenever a new version ships, just open Antigravity on your phone and say: *"Update Brightspace Study Sync to the latest version."*

---

## Next Steps

Ready to go deeper? Check the **[Master User Guide](USER_GUIDE.md)** for all 9 shipped modules, the Google Drive "Ask Gemini" Cheat-Learn active practice loop, and Academic Integrity strictness levels.
