#!/usr/bin/env python3
"""Unit tests for the BSS-058 mobile browser-to-Google-Drive bridge."""

from __future__ import annotations

import re
import sys
import tarfile
import tempfile
import unittest
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
SCRIPTS_DIR = REPO_ROOT / "scripts"
if str(SCRIPTS_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPTS_DIR))

import package_android_plugin  # noqa: E402

EXT_ANDROID = REPO_ROOT / "extensions" / "android"
USERSCRIPT = EXT_ANDROID / "bss-drive-sync.user.js"
APPS_SCRIPT = EXT_ANDROID / "google_apps_script_bridge.gs"
MOBILE_GUIDE = EXT_ANDROID / "MOBILE_DRIVE_BRIDGE.md"
ANDROID_MD = EXT_ANDROID / "ANDROID.md"

DASH_CHECK_FILES = (
    USERSCRIPT,
    APPS_SCRIPT,
    MOBILE_GUIDE,
    ANDROID_MD,
    REPO_ROOT / "CHANGELOG.md",
    REPO_ROOT / "README.md",
    REPO_ROOT / "deliverables" / "PROJECT_RESOURCES.md",
    Path(__file__).resolve(),
)


class MobileDriveBridgeTests(unittest.TestCase):
    def test_userscript_headers_and_guards(self) -> None:
        text = USERSCRIPT.read_text(encoding="utf-8")
        for header in (
            "// ==UserScript==",
            "// @name",
            "// @namespace",
            "// @version      0.4.5",
            "// @match        *://*.brightspace.com/*",
            "// @match        *://*.d2l.*/*",
            "// @grant        GM_xmlhttpRequest",
            "// @grant        GM_getValue",
            "// @grant        GM_setValue",
            "// @grant        GM_registerMenuCommand",
            "// @connect      script.google.com",
            "// @connect      script.googleusercontent.com",
            "// @run-at       document-idle",
            "// ==/UserScript==",
        ):
            self.assertIn(header, text, f"Missing Tampermonkey header: {header}")

        for required in (
            'credentials: "include"',
            "20 * 1024 * 1024",
            "/d2l/lms/quizzing/",
            "excluded_assessment",
            "gradescope.com",
            "crypto.subtle.digest",
            "GM_xmlhttpRequest(",
            "attachShadow(",
        ):
            self.assertIn(required, text, f"Missing userscript safeguard: {required}")

        for forbidden_sink in ("innerHTML", "outerHTML", "insertAdjacentHTML"):
            self.assertNotIn(forbidden_sink, text, f"Unsafe DOM sink present: {forbidden_sink}")

    def test_apps_script_token_guard_and_dedup(self) -> None:
        text = APPS_SCRIPT.read_text(encoding="utf-8")
        for required in (
            "function doPost(e)",
            "function doGet(",
            "PropertiesService.getScriptProperties().getProperty",
            "BSS_BRIDGE_TOKEN",
            "unauthorized",
            "server_token_not_configured",
            "mobile_sync_snapshot.json",
            "SHA_256",
            "drive_synced_sha256",
            "drive_file_id",
            "LockService.getScriptLock()",
            "20 * 1024 * 1024",
            "skipped_unchanged",
        ):
            self.assertIn(required, text, f"Missing Apps Script contract token: {required}")

    def test_zero_hardcoded_secrets_or_personal_ids(self) -> None:
        deployment_re = re.compile(r"AKfycb[A-Za-z0-9_-]{10,}")
        email_re = re.compile(r"[A-Za-z0-9._%+-]+@(?:gmail\.com|uottawa\.ca)\b", re.IGNORECASE)
        for path in (USERSCRIPT, APPS_SCRIPT, MOBILE_GUIDE, ANDROID_MD):
            text = path.read_text(encoding="utf-8")
            rel = path.relative_to(REPO_ROOT).as_posix()
            self.assertIsNone(deployment_re.search(text), f"Hardcoded Apps Script ID in {rel}")
            self.assertIsNone(email_re.search(text), f"Personal email found in {rel}")

    def test_zero_em_or_en_dashes_across_touched_files(self) -> None:
        for path in DASH_CHECK_FILES:
            text = path.read_text(encoding="utf-8")
            rel = path.relative_to(REPO_ROOT).as_posix()
            self.assertNotIn("\u2014", text, f"Found em dash in {rel}")
            self.assertNotIn("\u2013", text, f"Found en dash in {rel}")

    def test_android_md_refreshed_and_free_of_stripped_skills(self) -> None:
        text = ANDROID_MD.read_text(encoding="utf-8")
        for required in (
            "Release: v0.4.5",
            "Ported from Desktop: v0.8.4",
            "MOBILE_DRIVE_BRIDGE.md",
            "Mobile Browser-to-Drive Sync (Tampermonkey + Apps Script)",
            "Settings -> Manage plugins",
            "Unofficial Community Alternative",
            "not affiliated with Google",
        ):
            self.assertIn(required, text, f"Missing required text in ANDROID.md: {required}")

        for stripped in (
            "dev-pipeline",
            "notion-hub",
            "research",
            "style-linter",
            "Zotero Citations",
            "Style Match",
        ):
            self.assertNotIn(stripped, text, f"Found stripped-skill reference in ANDROID.md: {stripped}")

    def test_mobile_guide_covers_browsers_and_custom_domain_tip(self) -> None:
        text = MOBILE_GUIDE.read_text(encoding="utf-8")
        for required in (
            "Edge Stable",
            "Firefox for Android",
            "Tampermonkey",
            "BSS_BRIDGE_TOKEN",
            "Script Properties",
            "bss-drive-sync.user.js",
            "google_apps_script_bridge.gs",
            "User Matches",
        ):
            self.assertIn(required, text, f"Missing guide detail: {required}")

    def test_packager_includes_bridge_files_with_lf(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            archive_path, _catalog_path = package_android_plugin.build_android_bundle(REPO_ROOT, Path(tmp))
            with tarfile.open(archive_path, "r:gz") as tf:
                names = set(tf.getnames())
                for rel in (
                    "brightspace-study-sync/extensions/android/bss-drive-sync.user.js",
                    "brightspace-study-sync/extensions/android/google_apps_script_bridge.gs",
                    "brightspace-study-sync/extensions/android/MOBILE_DRIVE_BRIDGE.md",
                ):
                    self.assertIn(rel, names, f"Archive missing {rel}")
                    data = tf.extractfile(rel).read()
                    self.assertNotIn(b"\r\n", data, f"CRLF found in {rel}")


if __name__ == "__main__":
    unittest.main()
