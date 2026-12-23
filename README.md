<div align="center">

<img src="assets/logo.svg" alt="Brightspace Study Sync for Android" width="84" height="84" />

<br />

<img src="https://pyranpu-page-counter.netlify.app/.netlify/functions/pageviews?repo=brightspace-study-sync-android" alt="Page views" />

# Brightspace Study Sync (Android)

**Use [Brightspace Study Sync](https://github.com/Pyranpu/brightspace-study-sync) on your phone with the official [Google Antigravity](https://play.google.com/store/apps/details?id=com.google.android.apps.antigravity) app for Android.**

Run `/setup`, organize Brightspace course ZIPs, build AnkiDroid multiple-choice flashcard decks, and manage NotebookLM study hubs straight from your phone with one-handed approvals and push notifications.

`Release: v0.2.0` | `Desktop Parity: v0.7.2` | `License: MIT` | `App: Official Google Antigravity (Android 14+)` | `Cost: Free & Open Source`

**[Google Antigravity on Google Play](https://play.google.com/store/apps/details?id=com.google.android.apps.antigravity)** | **[Antigravity Mobile Overview](https://antigravity.google/product/antigravity-mobile/)** | **[Setup Guide](docs/SETUP_GUIDE.md)** | **[User Guide](docs/USER_GUIDE.md)** | **[Release Notes](CHANGELOG.md)** | **[Desktop Edition](https://github.com/Pyranpu/brightspace-study-sync)**

</div>

---

## Pick It Up & Run on Android (2 Official Ways)

Everything runs through the official **[Google Antigravity](https://play.google.com/store/apps/details?id=com.google.android.apps.antigravity)** mobile app (Android 14+, personal Google Account or eligible Google Workspace account) alongside free **NotebookLM** and **AnkiDroid**.

### Way 1: Paired Computer via Remote Control (Recommended)

Keep your course files on your laptop or desktop and drive everything from your phone anywhere:

1. **Install the official [Google Antigravity](https://play.google.com/store/apps/details?id=com.google.android.apps.antigravity) app** from Google Play and sign in with your Google Account.
2. **Install the plugin once on your computer** (or ask Antigravity to install it):
   ```bash
   agy plugin install https://github.com/Pyranpu/brightspace-study-sync-android
   ```
   *(Or run `install.ps1` on Windows / `install.sh` on macOS & Linux.)*
3. **Pair your phone** by scanning the QR code in Antigravity Desktop (encrypted Remote Control).
4. **Enable & run from your phone:**
   - Open **Settings -> Manage plugins -> `<Your Computer> plugins`** and turn on **Brightspace Study Sync**.
   - Start a thread in the mobile composer, type `/setup`, and tell it which Brightspace course `.zip` you downloaded.
   - Stream the live **Study Sources Panel (`127.0.0.1:9495`)** or take over the browser right on your phone whenever you need to sign in or click through.

### Way 2: Cloud Remote Agents (Zero Laptop Required)

Want to kick off study tasks even when your computer is closed?

1. Open the official **Google Antigravity** Android app and switch the top device selector to **Remote Agents**.
2. Open **Settings -> Manage plugins -> Remote plugins** and connect **Google Drive**, **Google Docs**, **Sheets**, **Slides**, and **GitHub**.
3. Connect your study repository (with this plugin saved in `.agents/plugins/brightspace-study-sync/`), start a thread, and run `/setup` or `/study-sets` in Google's cloud environment.

**Updating later?** You do not need to re-run install commands manually. Just open Antigravity on your phone and ask:
> *"Update Brightspace Study Sync to the latest version."*

---

## See It Running on Android

### 1. Mobile `/setup` & Study Sources Panel

<table>
  <tr>
    <td align="center" width="33%">
      <img src="assets/screenshots/android/04-android-setup-check-output.png" alt="Android /setup live check" width="230" /><br />
      <sub><b>1. Run <code>/setup</code></b><br />Live status check right in mobile chat</sub>
    </td>
    <td align="center" width="33%">
      <img src="assets/screenshots/android/01-android-study-sources-empty.png" alt="Study Sources panel on Android" width="230" /><br />
      <sub><b>2. Study Sources Panel</b><br />Course library, ZIP handoff & quick actions</sub>
    </td>
    <td align="center" width="33%">
      <img src="assets/screenshots/android/02-android-study-sources-settings.png" alt="Study Sources settings on Android" width="230" /><br />
      <sub><b>3. Workspace Settings</b><br />Strictness levels, Drive/NotebookLM sync & theme</sub>
    </td>
  </tr>
</table>

### 2. Real Phone Demo: 12 Lecture PDFs -> 95 AnkiDroid MCQ Cards in 3 Minutes

<table>
  <tr>
    <td align="center" width="33%">
      <img src="assets/screenshots/android/07-android-mcq-prompt-quota-guard.png" alt="MCQ prompt and Quota Guard" width="230" /><br />
      <sub><b>1. Ask for a Deck</b><br />Quota check protects your weekly limit</sub>
    </td>
    <td align="center" width="33%">
      <img src="assets/screenshots/android/08-android-mcq-detected-lectures.png" alt="Detected lecture PDFs" width="230" /><br />
      <sub><b>2. Auto-Filters Lectures</b><br />Picks the 12 theory PDFs, skips rubrics & assignments</sub>
    </td>
    <td align="center" width="33%">
      <img src="assets/screenshots/android/10-android-mcq-deck-ready.png" alt="95-card Anki TSV ready in Downloads" width="230" /><br />
      <sub><b>3. Ready in Downloads</b><br />95 cards built & saved straight to phone Downloads</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="33%">
      <img src="assets/screenshots/android/09-android-mcq-proceed-steps.png" alt="3-step card builder progress" width="230" /><br />
      <sub><b>Live Progress</b><br />Extracts lectures, writes MCQs & validates TSV</sub>
    </td>
    <td align="center" width="33%">
      <img src="assets/screenshots/android/11-ankidroid-mcq-front.png" alt="AnkiDroid MCQ Front" width="230" /><br />
      <sub><b>4. AnkiDroid Front</b><br />Clean 4-option A-D question with no spoilers</sub>
    </td>
    <td align="center" width="33%">
      <img src="assets/screenshots/android/12-ankidroid-mcq-back.png" alt="AnkiDroid MCQ Back" width="230" /><br />
      <sub><b>5. AnkiDroid Back</b><br />Bold answer, explanation & exact slide citation</sub>
    </td>
  </tr>
</table>

---

## Android Mobile vs. Desktop Edition

This Android edition pairs with the official **Google Antigravity** mobile app (Remote Control + Remote Agents) and adapts mobile-specific workflows (like **AnkiDroid** local `.tsv`/`.csv` import, **Zotero Web API**, and one-handed mobile `/setup` flows) while staying 100% compatible with **[Brightspace Study Sync (Desktop)](https://github.com/Pyranpu/brightspace-study-sync)**.

| Feature | Android Edition (This Repo, `v0.2.0`) | Desktop Edition ([`Pyranpu/brightspace-study-sync`](https://github.com/Pyranpu/brightspace-study-sync), `v0.7.2`) |
| :--- | :--- | :--- |
| **Official Antigravity App** | Google Play (**Antigravity Mobile** for Android 14+, Remote Control + Remote Agents) | Antigravity Desktop App / CLI (Windows, macOS, Linux) |
| **Brightspace ZIP Sorting & Quiz Stripping** | Full support via Remote Control, Remote Agents, or on-device Python | Full local support (`Downloads` -> `Documents/Brightspace-Courses`) |
| **Study Sources Panel (`127.0.0.1:9495`)** | Streamed via forwarded localhost in Antigravity Mobile (or standalone mobile browser) | Native in-app panel + local browser |
| **NotebookLM Lock Levels & Cheat Sheets** | Full support | Full support |
| **Anki Flashcards & Image Occlusion** | Local `.tsv`/`.csv` import into **AnkiDroid** (with verified MCQ Front/Back layout) | Direct push via **AnkiConnect** + `.tsv`/`.csv` |
| **Word / Excel / PDF Study Guides** | Official Google Docs/Sheets/Slides plugins or paired desktop `python-docx` / Office | `python-docx` / Excel / LibreOffice / Word COM QA |
| **Research Paper Fetcher** | Full support (OpenAlex / Unpaywall) | Full support (OpenAlex / Unpaywall) |
| **Zotero Citations** | Zotero Web API + offline CSL-JSON + Zotero Android | Local Zotero Desktop + Word live fields |
| **Phone Notifications & Reviews** | Native `Needs you` / `Finished runs` alerts, one-handed approvals & inline plan comments | Desktop notifications & full IDE pane |

---

## Official Connected Plugins (In-App)

Manage these straight inside **Settings -> Manage plugins** in the official Google Antigravity Android app:

- **Google Workspace (Drive, Docs, Sheets, Slides, Gmail, Calendar):** Sync study hubs, build Docs/Sheets study guides, and track deadlines from mobile.
- **GitHub:** Connect course or project repositories directly to Remote Agents.
- **Notion:** Sync your Master Semester Hub over HTTPS straight into the Notion Android app.
- **AnkiDroid & Zotero Android:** Import exported `.tsv`/`.csv` decks directly in AnkiDroid and keep citations synced via Zotero Web API.

---

## Versioning & Desktop Parity

This Android plugin tracks its own version numbers separately from the desktop plugin (`Pyranpu/brightspace-study-sync`), and every release notes which desktop version has been moved over:

- **Current Android Release:** `v0.2.0` (Reformatted for the official Google Antigravity Mobile app)
- **Desktop Plugin Base Moved Over:** [`Pyranpu/brightspace-study-sync` `v0.7.2`](https://github.com/Pyranpu/brightspace-study-sync)

<details>
<summary>Optional Local Termux / Standalone Mobile Browser Mode & Packaging (Advanced)</summary>

Because every core script uses only the Python 3.10+ standard library, you can also run the **Study Sources Panel** completely locally on Android (for example inside Termux) without a paired PC:

```bash
pkg install python
curl -fsSL https://raw.githubusercontent.com/Pyranpu/brightspace-study-sync-android/main/install.sh | bash -s -- --target standalone
~/.brightspace-study-sync/start-study-panel.sh
```
Open `127.0.0.1:9495` in Chrome or Firefox on your phone to drop Brightspace `.zip` files and organize courses locally.

**Build a clean LF / `python3` release archive:**
```bash
python3 scripts/package_android_plugin.py
```
Outputs are written to `dist/brightspace-study-sync-android.tar.gz` and `dist/catalog_entry.json` (recording `version: "0.2.0-android"` and `desktop_base_version: "0.7.2"`).

</details>

---

## Guides & Links

- **[Setup Guide](docs/SETUP_GUIDE.md):** Step-by-step setup for the official Google Antigravity Android app, `/setup`, and `/setupfull`.
- **[Android Quick Reference](extensions/android/ANDROID.md):** Official Remote Control vs. Remote Agents summary, AnkiDroid tips, and standalone Termux notes.
- **[User Guide](docs/USER_GUIDE.md):** Full 9-module reference, Cheat-Learn active practice playbook, and Academic Integrity strictness levels.
- **Desktop Edition:** [Pyranpu/brightspace-study-sync](https://github.com/Pyranpu/brightspace-study-sync) (Windows, macOS, and Linux).
- **[Release Notes](CHANGELOG.md):** Independent Android release history plus inherited desktop history.
