<div align="center">

<img src="assets/logo.svg" alt="Brightspace Study Sync for Android" width="84" height="84" />

<br />

<img src="https://pyranpu-page-counter.netlify.app/.netlify/functions/pageviews?repo=brightspace-study-sync-android" alt="Page views" />

# Brightspace Study Sync (Android)

**The native Android port of [Brightspace Study Sync](https://github.com/Pyranpu/brightspace-study-sync).**

Download your Brightspace course on your phone, tell Antigravity to set it up, and study locally anywhere with NotebookLM, AnkiDroid flashcards, and exam cheat sheets.

`Release: v0.1.0` | `Desktop Parity: v0.7.2` | `License: MIT` | `Platform: Android` | `Cost: Free & Open Source`

**[Antigravity for Android](https://github.com/Yhoanes/antigravity-android)** | **[Android Plugin Marketplace](https://github.com/Yhoanes/antigravity-android-plugins)** | **[Setup Guide](docs/SETUP_GUIDE.md)** | **[User Guide](docs/USER_GUIDE.md)** | **[Release Notes](CHANGELOG.md)** | **[Desktop Edition](https://github.com/Pyranpu/brightspace-study-sync)**

</div>

---

## Pick It Up & Run in 3 Minutes

No PC required. Everything works with free apps (**Antigravity for Android**, **NotebookLM**, **AnkiDroid**, and **Gemini**):

1. **Grab [Antigravity for Android](https://github.com/Yhoanes/antigravity-android)**, install it, and allow file access when it asks.
2. **Install Python** in the Antigravity terminal:
   ```bash
   pkg install python
   ```
3. **Install Brightspace Study Sync** with one command:
   ```bash
   curl -fsSL https://raw.githubusercontent.com/Pyranpu/brightspace-study-sync-android/main/install.sh | bash -s -- --target android
   ```
4. **Enable & set up:**
   - Reload Antigravity, open **Customizations -> Plugins**, and turn on **Brightspace Study Sync**.
   - Open your phone browser, go to Brightspace -> **Table of Contents -> Download** to save your course `.zip`.
   - Open `/sdcard/Documents/Brightspace-Courses` as a Project, type `/setup`, tell it what you downloaded, and you are up and running locally on the go.

**Updating later?** You do not even need to touch the terminal again. Just open Antigravity on your phone and ask:
> *"Update Brightspace Study Sync to the latest version."*

---

## See It Running on Android

### 1. Quick `/setup` & Study Sources Panel on Your Phone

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

## Android vs. Desktop Edition

This Android edition brings the same core course-organizing, NotebookLM source locking, cheat sheets, and Study Sources Panel as **[Brightspace Study Sync (Desktop)](https://github.com/Pyranpu/brightspace-study-sync)** right onto your phone. Where desktop-only local connectors do not exist on mobile, it swaps in phone-native workflows and syncs cleanly with your PC whenever you want.

| Feature | Android Edition (This Repo, `v0.1.0`) | Desktop Edition ([`Pyranpu/brightspace-study-sync`](https://github.com/Pyranpu/brightspace-study-sync), `v0.7.2`) |
| :--- | :--- | :--- |
| **Brightspace ZIP Sorting & Quiz Stripping** | Full local support (`/sdcard/Download` -> `/sdcard/Documents/Brightspace-Courses`) | Full local support (`Downloads` -> `Documents/Brightspace-Courses`) |
| **Study Sources Panel** | Full local support (in-app panel + `127.0.0.1:9495` mobile browser) | Full local support (in-app panel + `127.0.0.1:9495` browser) |
| **NotebookLM Lock Levels & Cheat Sheets** | Full local support | Full local support |
| **Anki Flashcards & Image Occlusion** | Local `.tsv`/`.csv` import into **AnkiDroid** | Direct push via **AnkiConnect** + `.tsv`/`.csv` |
| **Word / Excel / PDF Study Guides** | **AGY Office Studio** offline plugin | `python-docx` / Excel / LibreOffice |
| **Research Paper Fetcher** | Full local support (OpenAlex / Unpaywall) | Full local support (OpenAlex / Unpaywall) |
| **Zotero Citations** | Zotero Web API + offline CSL-JSON + Zotero Android | Local Zotero Desktop + Word live fields |
| **Phone <-> PC Sync** | Google Drive, GitHub MCP, or **AGY Device Hub** | Google Drive, Git, or optional 24/7 **FxckMcp** bridge |

---

## Optional Add-Ons for Android

You do not need any of these to sort courses or study, but you can add them anytime from **Customizations -> Marketplace (Built for Android)** inside Antigravity for Android:

- **AGY Office Studio:** Build and check `.docx`, `.xlsx`, `.pptx`, and `.pdf` study guides 100% offline on your phone.
- **GitHub (Local MCP):** Back up your course folders and sync with a home PC straight from mobile.
- **Chrome DevTools (Android):** Built-in phone browser bridge for campus library and Brightspace handoffs.
- **AGY Device Hub:** Fast phone-to-PC folder sync over Wi-Fi, Tailscale, or USB-C.
- **Notion & Zotero Mobile:** Sync your Master Semester Hub over HTTPS to Notion Android and citations via Zotero Web API.
- **Terminal Output Trimmer (`tokrim`):** Cuts noisy terminal output so free mobile quotas last longer.

---

## Versioning & Desktop Parity

This Android plugin tracks its own version numbers separately from the desktop plugin (`Pyranpu/brightspace-study-sync`), and every release notes which desktop version has been moved over:

- **Current Android Release:** `v0.1.0`
- **Desktop Plugin Base Moved Over:** [`Pyranpu/brightspace-study-sync` `v0.7.2`](https://github.com/Pyranpu/brightspace-study-sync)

<details>
<summary>Standalone Mobile Browser Mode & Marketplace Packaging (Advanced)</summary>

**Standalone Mobile Browser Mode (`127.0.0.1:9495` without the IDE agent):**
```bash
curl -fsSL https://raw.githubusercontent.com/Pyranpu/brightspace-study-sync-android/main/install.sh | bash -s -- --target standalone
~/.brightspace-study-sync/start-study-panel.sh
```
Open `127.0.0.1:9495` in Chrome or Firefox on your phone to drop Brightspace `.zip` files and manage courses locally.

**Build a Marketplace Tarball (`antigravity-android-plugins`):**
```bash
python3 scripts/package_android_plugin.py
```
Outputs are written to `dist/brightspace-study-sync-android.tar.gz` and `dist/catalog_entry.json` (recording `version: "0.1.0-android"` and `desktop_base_version: "0.7.2"`).

</details>

---

## Guides & Links

- **[Setup Guide](docs/SETUP_GUIDE.md):** Step-by-step Android install, `/setup`, and `/setupfull` walkthrough.
- **[Android Quick Reference](extensions/android/ANDROID.md):** Storage permissions, compatible features, and packaging notes.
- **[User Guide](docs/USER_GUIDE.md):** Full 9-module reference, Cheat-Learn active practice playbook, and Academic Integrity strictness levels.
- **Desktop Edition:** [Pyranpu/brightspace-study-sync](https://github.com/Pyranpu/brightspace-study-sync) (Windows, macOS, and Linux).
- **[Release Notes](CHANGELOG.md):** Independent Android release history plus inherited desktop history.
