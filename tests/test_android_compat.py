#!/usr/bin/env python3
"""Unit tests for Antigravity for Android backwards compatibility."""

from __future__ import annotations

import json
import os
import sys
import tarfile
import tempfile
import unittest
from pathlib import Path
from unittest import mock

REPO_ROOT = Path(__file__).resolve().parent.parent
SCRIPTS_DIR = REPO_ROOT / "scripts"
if str(SCRIPTS_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPTS_DIR))

import course_sync  # noqa: E402
import package_android_plugin  # noqa: E402
import study_panel_mcp  # noqa: E402


class AndroidCompatTests(unittest.TestCase):
    def test_is_android_detects_env_markers(self) -> None:
        with mock.patch.dict(os.environ, {}, clear=True):
            self.assertFalse(study_panel_mcp._is_android())
        with mock.patch.dict(os.environ, {"ANDROID_ROOT": "/system"}, clear=True):
            self.assertTrue(study_panel_mcp._is_android())
        with mock.patch.dict(os.environ, {"PREFIX": "/data/data/com.termux/files/usr"}, clear=True):
            self.assertTrue(study_panel_mcp._is_android())
        with mock.patch.dict(os.environ, {"PREFIX": "/data/user/0/com.google.android.apps.antigravity/files/usr"}, clear=True):
            self.assertTrue(study_panel_mcp._is_android())

    def test_android_reveal_source_never_crashes_without_xdg_open(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            course_dir = Path(tmp) / "COURSE101"
            course_dir.mkdir()
            note = course_dir / "notes.md"
            note.write_text("# Notes\n", encoding="utf-8")

            with (
                mock.patch.dict(os.environ, {"ANDROID_ROOT": "/system"}, clear=False),
                mock.patch.object(study_panel_mcp.shutil, "which", return_value=None),
            ):
                res = study_panel_mcp._tool_app_reveal_source(
                    {"course_dir": str(course_dir), "mode": "local", "local_path": "notes.md", "open_file": True}
                )
            payload = json.loads(res["content"][0]["text"])
            self.assertTrue(payload["ok"])
            self.assertTrue(payload["android"])
            self.assertFalse(payload["opened"])
            self.assertEqual(Path(payload["path"]).name, "notes.md")

    def test_android_reveal_source_uses_termux_open_when_available(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            course_dir = Path(tmp) / "COURSE101"
            course_dir.mkdir()
            note = course_dir / "notes.md"
            note.write_text("# Notes\n", encoding="utf-8")

            with (
                mock.patch.dict(os.environ, {"ANDROID_ROOT": "/system"}, clear=False),
                mock.patch.object(
                    study_panel_mcp.shutil,
                    "which",
                    side_effect=lambda name: "/usr/bin/termux-open" if name == "termux-open" else None,
                ),
                mock.patch.object(study_panel_mcp.subprocess, "Popen") as popen_mock,
            ):
                res = study_panel_mcp._tool_app_reveal_source(
                    {"course_dir": str(course_dir), "mode": "local", "local_path": "notes.md", "open_file": True}
                )
            payload = json.loads(res["content"][0]["text"])
            self.assertTrue(payload["ok"])
            self.assertTrue(payload["opened"])
            popen_mock.assert_called_once()
            self.assertEqual(popen_mock.call_args[0][0][0], "/usr/bin/termux-open")

    def test_android_drive_link_uses_termux_open_url(self) -> None:
        with (
            mock.patch.dict(os.environ, {"ANDROID_ROOT": "/system"}, clear=False),
            mock.patch.object(
                study_panel_mcp.shutil,
                "which",
                side_effect=lambda name: "/usr/bin/termux-open-url" if name == "termux-open-url" else None,
            ),
            mock.patch.object(study_panel_mcp.subprocess, "Popen") as popen_mock,
        ):
            res = study_panel_mcp._tool_app_reveal_source(
                {"course_dir": str(REPO_ROOT), "mode": "drive", "drive_file_id": "abc123XYZ_456"}
            )
        payload = json.loads(res["content"][0]["text"])
        self.assertTrue(payload["ok"])
        self.assertEqual(payload["mode"], "drive")
        popen_mock.assert_called_once()
        self.assertEqual(popen_mock.call_args[0][0][0], "/usr/bin/termux-open-url")

    def test_android_clipboard_candidates_include_termux(self) -> None:
        fake_proc = mock.Mock(returncode=0)
        with (
            mock.patch.object(course_sync.shutil, "which", side_effect=lambda c: "/bin/termux-clipboard-set" if c == "termux-clipboard-set" else None),
            mock.patch.object(course_sync.subprocess, "run", return_value=fake_proc) as run_mock,
        ):
            self.assertTrue(course_sync._copy_clipboard_best_effort("hello android"))
            self.assertEqual(run_mock.call_args[0][0], ["/bin/termux-clipboard-set"])

    def test_android_bundle_packager_normalizes_python3_and_lf(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            archive_path, catalog_path = package_android_plugin.build_android_bundle(REPO_ROOT, Path(tmp))
            self.assertTrue(archive_path.is_file())
            self.assertTrue(catalog_path.is_file())

            catalog = json.loads(catalog_path.read_text(encoding="utf-8"))
            self.assertEqual(catalog["platform"], "android-official")
            self.assertEqual(catalog["version"], "0.4.5-android")
            self.assertEqual(catalog["desktop_base_version"], "0.8.4")
            self.assertEqual(catalog["repository"], "https://github.com/Pyranpu/brightspace-study-sync-android")
            self.assertIn("com.google.android.apps.antigravity", catalog["official_app_url"])
            self.assertGreater(catalog["file_count"], 20)

            with tarfile.open(archive_path, "r:gz") as tf:
                names = set(tf.getnames())
                self.assertIn("brightspace-study-sync/plugin.json", names)
                self.assertIn("brightspace-study-sync/mcp_config.json", names)
                self.assertIn("brightspace-study-sync/.mcp.json", names)
                self.assertIn("brightspace-study-sync/hooks/hooks.json", names)
                self.assertIn("brightspace-study-sync/TOOL_MANIFEST.json", names)
                self.assertIn("brightspace-study-sync/gemini-extension.json", names)
                self.assertIn("brightspace-study-sync/scripts/policy_core.py", names)
                self.assertIn("brightspace-study-sync/scripts/doctor.py", names)
                self.assertIn("brightspace-study-sync/scripts/course_sync_io.py", names)
                self.assertIn("brightspace-study-sync/scripts/course_sync_html.py", names)
                self.assertIn("brightspace-study-sync/scripts/course_sync_reports.py", names)
                self.assertIn("brightspace-study-sync/scripts/study_panel_tools.py", names)
                self.assertIn("brightspace-study-sync/scripts/study_panel_state.py", names)
                self.assertIn("brightspace-study-sync/scripts/study_panel_http.py", names)
                self.assertIn("brightspace-study-sync/extensions/android/ANDROID.md", names)
                self.assertFalse(any("/.git/" in n or "/tests/" in n for n in names))

                mcp_cfg = json.loads(tf.extractfile("brightspace-study-sync/mcp_config.json").read().decode("utf-8"))
                self.assertEqual(mcp_cfg["mcpServers"]["study_panel"]["command"], "python3")

                dot_mcp_cfg = json.loads(tf.extractfile("brightspace-study-sync/.mcp.json").read().decode("utf-8"))
                self.assertEqual(dot_mcp_cfg["mcpServers"]["study_panel"]["command"], "python3")

                gem_raw = tf.extractfile("brightspace-study-sync/gemini-extension.json").read()
                self.assertNotIn(b"\r\n", gem_raw)
                gem_cfg = json.loads(gem_raw.decode("utf-8"))
                self.assertEqual(gem_cfg["mcpServers"]["study_panel"]["command"], "python3")
                for groups in gem_cfg["hooks"].values():
                    for group in groups:
                        for hook in group.get("hooks", []):
                            self.assertTrue(hook["command"].startswith("python3 "))

                hooks_raw = tf.extractfile("brightspace-study-sync/hooks/hooks.json").read()
                self.assertNotIn(b"\r\n", hooks_raw)
                self.assertIn(b'"command": "python3 -X utf8 \\"${CLAUDE_PLUGIN_ROOT}/scripts/claude_hooks.py\\"', hooks_raw)

    def test_android_setup_check_reports_official_mobile_rows(self) -> None:
        import contextlib
        import io

        buf = io.StringIO()
        with (
            mock.patch.dict(os.environ, {"ANDROID_ROOT": "/system"}, clear=False),
            contextlib.redirect_stdout(buf),
        ):
            rc = course_sync.main(["--json", "setup-check"])
        self.assertEqual(rc, 0)
        payload = json.loads(buf.getvalue())
        self.assertTrue(payload["android"])
        names = {item["name"] for item in payload["items"]}
        self.assertIn("Android Storage", names)
        self.assertIn("AnkiDroid Export", names)
        self.assertIn("GitHub Plugin", names)
        self.assertNotIn("AGY Office Studio", names)
        self.assertNotIn("AGY Device Hub", names)
        self.assertNotIn("Local Bridge (FxckMcp)", names)

    def test_official_antigravity_mobile_docs_and_skills_clean(self) -> None:
        for rel in ("README.md", "skills/setup/SKILL.md", "skills/setupfull/SKILL.md", "docs/SETUP_GUIDE.md", "extensions/android/ANDROID.md"):
            text = (REPO_ROOT / rel).read_text(encoding="utf-8")
            self.assertNotIn("\u2014", text, f"Found em dash in {rel}")
            self.assertIn("Settings -> Manage plugins", text, f"Missing official Manage plugins flow in {rel}")
            for banned in ("antigravity-android-plugins", "AGY Office Studio", "AGY Device Hub", "agy-box"):
                self.assertNotIn(banned, text, f"Found legacy unofficial reference {banned!r} in {rel}")
            if rel in ("skills/setup/SKILL.md", "skills/setupfull/SKILL.md"):
                self.assertNotIn("Yhoanes", text, f"Unofficial community reference should stay out of {rel}")
            else:
                self.assertIn("Unofficial Community Alternative", text, f"Missing unofficial disclaimer section in {rel}")
                self.assertIn("not affiliated with Google", text, f"Missing non-affiliation disclaimer in {rel}")
        setupfull_text = (REPO_ROOT / "skills/setupfull/SKILL.md").read_text(encoding="utf-8")
        self.assertIn("AnkiDroid", setupfull_text)


if __name__ == "__main__":
    unittest.main()
