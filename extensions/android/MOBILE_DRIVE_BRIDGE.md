# Mobile Browser-to-Drive Sync Bridge (5-Minute Setup)

Sync Brightspace courses, announcements, upcoming deadlines, and downloadable course files (up to 20 MB each) straight from **Microsoft Edge Stable** or **Firefox for Android** into your Google Drive `Brightspace/` folder. No Termux storage juggling or paired PC is required.

## What Syncs (and What Stays Private)

- **Destination:** `Brightspace/<Course_Folder>/` inside your own Google Drive, containing `mobile_sync_snapshot.json` (aligned with `docs/MANIFEST_SCHEMA.md`) plus new or updated course files.
- **Deduplication:** Both the userscript and Google Apps Script compute SHA-256 hashes so unchanged files are skipped on repeat syncs.
- **Assessment safety:** Graded quizzes, exams, surveys, and external graded LTI tools (such as Gradescope, Crowdmark, Mobius, and WeBWorK) are never downloaded or opened. They appear only as excluded metadata records.
- **Self-hosted auth:** You deploy your own Apps Script Web App protected by a shared secret stored in `BSS_BRIDGE_TOKEN` inside Google Script Properties. No emails, Drive IDs, or tokens are hardcoded in this repository.

## Step 1: Install Tampermonkey on Android

- **Microsoft Edge Stable:** Open **Menu -> Extensions**, install **Tampermonkey**, and enable it.
- **Firefox for Android:** Open **Menu -> Extensions -> Add-ons Manager**, install **Tampermonkey**, and confirm it stays enabled.

## Step 2: Deploy Your Private Google Apps Script Bridge

1. Open [script.google.com](https://script.google.com/) in any browser (phone or laptop) while signed into the Google account that holds your Drive study folder.
2. Click **New project**, clear the default sample code, and paste the full contents of [`google_apps_script_bridge.gs`](google_apps_script_bridge.gs).
3. Open **Project Settings -> Script Properties -> Add script property**:
   - **Property:** `BSS_BRIDGE_TOKEN`
   - **Value:** A strong random token (for example, 32+ characters from a password manager).
4. Click **Deploy -> New deployment -> Select type: Web app**:
   - **Execute as:** `Me`
   - **Who has access:** `Anyone` (required so Tampermonkey can send cross-origin POST requests; every POST request is rejected with `unauthorized` unless it matches `BSS_BRIDGE_TOKEN`).
5. Click **Deploy**, authorize Google Drive access for your own script, and copy the Web App URL (`https://script.google.com/macros/s/.../exec`).

## Step 3: Install `bss-drive-sync.user.js` in Tampermonkey

Install from the raw GitHub URL below, or open Tampermonkey Dashboard -> **Create a new script** and paste [`bss-drive-sync.user.js`](bss-drive-sync.user.js):

```text
https://raw.githubusercontent.com/Pyranpu/brightspace-study-sync-android/main/extensions/android/bss-drive-sync.user.js
```

> **Custom campus domains:** Students on non-`brightspace.com` or non-`d2l` campus domains (for example, `learn.university.edu`) can add their school URL under Tampermonkey **Settings -> Includes/Excludes -> User Matches**.

## Step 4: Pair & Run Your First Sync

1. Open any Brightspace course page while signed in normally on your phone.
2. Tap the floating **BSS Sync** pill in the bottom-right corner.
3. Expand **Bridge Settings**, paste your Apps Script Web App URL and `BSS_BRIDGE_TOKEN`, set your Drive root folder (default: `Brightspace`), and tap **Save Settings**.
4. Tap **Test Connection** to confirm your token matches Apps Script.
5. Tap **Sync to Drive** and wait for the status summary (items synced, files uploaded, unchanged skips, and any warnings).

## Honest Limits & Troubleshooting

- **20 MB per-file cap:** Files larger than 20 MB are skipped with a warning so Google Apps Script requests stay within safe memory limits. Upload oversized files manually or via desktop `course_sync.py`.
- **Videos are bookmarked only:** Raw video files (`.mp4`, `.mov`, `.mkv`, `.webm`) and media-library streams are saved as metadata links instead of large uploads.
- **View-only PDFs stay protected:** If an instructor disables downloads on an inline viewer, the bridge records the warning and skips the file.
- **Updating the Apps Script:** After pasting a newer version of `google_apps_script_bridge.gs`, click **Deploy -> Manage deployments -> Edit -> Version: New version -> Deploy** so the live `/exec` URL serves the update.
- **Unauthorized error:** Verify `BSS_BRIDGE_TOKEN` has no extra spaces in either Script Properties or the Tampermonkey Settings drawer.
- **Using synced files:** Open `Brightspace/<Course_Folder>/` in Google Drive to connect clean PDFs to NotebookLM or pair with Google Antigravity Mobile.
