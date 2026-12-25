---
trigger: always_on
description: Repo-native stdlib pipeline sync rule for brightspace-study-sync-android (Spec Rev 2026-12-23.03).
---

# Brightspace Study Sync Android Pipeline Rule

- **Android Drive Control Plane:** This repository (`Pyranpu/brightspace-study-sync-android`) is bound exclusively to the Android Drive control plane inside folder `Brightspace_Study_Sync_Android` (`1IWt5D8JbacaVL3BQalFs50apKuJsgrY2`):
  - Pipeline Doc: `Brightspace_Study_Sync_Android_Dev_Pipeline` (`1af4AqgbzEU2K9FAMGRmbOn9C4igDLEMlcVAdOQv7IlM`)
  - Build Tracker Sheet: `Brightspace_Study_Sync_Android_Build_Tracker` (`1gKKem7LwqPmQXseoMlEPjEQXmrET888AE2m1B3XnWds`)
  - Never write Android updates to the parent Desktop Doc or Sheet.
- **Independent Versioning & Official App Target:** Track Android semver independently (`version` in `plugin.json`, `.claude-plugin/plugin.json`, `ui/package.json`, `scripts/study_panel_mcp.py`) alongside `desktopBaseVersion` (currently `0.8.0`). Target the official Google Antigravity Mobile app (`com.google.android.apps.antigravity`) as primary; keep any `Yhoanes/antigravity-android` on-device alternative strictly inside a collapsible **Unofficial Community Alternative** section with an explicit non-affiliation disclaimer (`tests/test_android_compat.py`).
- **Pre-Work Spec Rev Check:** Use the repo-native stdlib `scripts/pipeline_sync.py` and `.sync_staging/pipeline_state.json` cursor for pre-work Spec Rev checks. Preserve the repository's zero-pip Python stdlib invariant (never add third-party imports to core scripts).
- **Default-Keep Resource Tracking:** Record created or modified deliverables in `deliverables/PROJECT_RESOURCES.md` matching the `Project_Resources` tab in `Brightspace_Study_Sync_Android_Build_Tracker`. On Gemini-handoff turns, leave Drive Sheet mirroring to Gemini Web unless Antigravity `wrap-sync` is explicitly requested.
- **Gemini-Owned Final Wrap-Sync Split:** On Gemini-handoff turns, Antigravity performs local edits, unit tests (`python -m unittest discover -s tests -p "test_*.py"`), `python scripts/package_android_plugin.py`, and local `deliverables/PROJECT_RESOURCES.md` updates, while Gemini Web updates the Drive Doc and Sheet. Always end those turns with a compact 3-line summary (`Changed`, `Verified`, `Risk / Follow-up`) plus any `RES-###` delta.
- **Formatting & Ordering:** Keep `trigger: always_on` on Line 1 of the YAML frontmatter (`---` on line 0, `trigger: always_on` on line 1) and use zero em dashes or en dashes across all repository files.
- **Release Doc & Asset Parity:** Every Android version bump must update manifests, `README.md`, `CHANGELOG.md`, `docs/SETUP_GUIDE.md`, `extensions/android/ANDROID.md`, `install.sh`, and `deliverables/PROJECT_RESOURCES.md`, rebuild `dist/brightspace-study-sync-android.tar.gz` and `dist/catalog_entry.json`, and publish both assets to the matching GitHub Release tag (`Pyranpu/brightspace-study-sync-android`).
