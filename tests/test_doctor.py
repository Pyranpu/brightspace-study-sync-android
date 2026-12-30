"""Unit tests for Android scripts/doctor.py and course_sync.py doctor subcommand."""

from __future__ import annotations

import argparse
import contextlib
import io
import json
import os
import socket
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

REPO_ROOT = Path(__file__).resolve().parent.parent
SCRIPTS_DIR = REPO_ROOT / "scripts"
if str(SCRIPTS_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPTS_DIR))

import course_sync  # noqa: E402
import doctor  # noqa: E402


def _free_port() -> int:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


class DoctorTests(unittest.TestCase):
    def test_run_doctor_against_repo_root(self) -> None:
        port = _free_port()
        with mock.patch.dict(os.environ, {}, clear=False):
            os.environ.pop("ANDROID_ROOT", None)
            os.environ.pop("ANDROID_DATA", None)
            report = doctor.run_doctor(repo_root=REPO_ROOT, host="127.0.0.1", port=port)
        by_name = {c["name"]: c for c in report["checks"]}
        self.assertEqual(by_name["python_version"]["status"], "ok")
        self.assertEqual(by_name["mcp_json"]["status"], "ok")
        self.assertEqual(by_name["hooks_json"]["status"], "ok")
        self.assertEqual(by_name["study_panel_port"]["status"], "ok")
        self.assertIn("bindable", by_name["study_panel_port"]["detail"])
        self.assertTrue(report["ok"])
        json.dumps(report)

    def test_run_doctor_android_includes_storage_and_python3_check(self) -> None:
        port = _free_port()
        with (
            mock.patch.dict(os.environ, {"ANDROID_ROOT": "/system"}, clear=False),
            mock.patch.object(doctor.shutil, "which", side_effect=lambda name: "/data/data/com.termux/files/usr/bin/python3" if name == "python3" else None),
        ):
            report = doctor.run_doctor(repo_root=REPO_ROOT, host="127.0.0.1", port=port)
        self.assertTrue(report["android"])
        by_name = {c["name"]: c for c in report["checks"]}
        self.assertIn("android_storage", by_name)
        self.assertEqual(by_name["windowsapps_stub"]["status"], "ok")
        self.assertIn("python3", by_name["windowsapps_stub"]["detail"])

    def test_missing_or_invalid_configs_fail(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / "hooks").mkdir()
            (root / "hooks" / "hooks.json").write_text('{"wrong": {}}', encoding="utf-8")
            port = _free_port()
            report = doctor.run_doctor(repo_root=root, host="127.0.0.1", port=port)
            by_name = {c["name"]: c for c in report["checks"]}
            self.assertFalse(report["ok"])
            self.assertEqual(by_name["mcp_json"]["status"], "fail")
            self.assertEqual(by_name["hooks_json"]["status"], "fail")

    def test_course_sync_doctor_cli_json_and_text(self) -> None:
        port = _free_port()
        buf = io.StringIO()
        with contextlib.redirect_stdout(buf):
            rc = course_sync.main(["doctor", "--json", "--port", str(port)])
        self.assertEqual(rc, 0)
        parsed = json.loads(buf.getvalue())
        self.assertTrue(parsed["ok"])

        args_txt = argparse.Namespace(json=False, host="127.0.0.1", port=port, repo_root=str(REPO_ROOT))
        buf_txt = io.StringIO()
        with contextlib.redirect_stdout(buf_txt):
            rc_txt = doctor.cmd_doctor(args_txt)
        self.assertEqual(rc_txt, 0)
        self.assertIn("Summary:", buf_txt.getvalue())

    def test_zero_em_or_en_dashes(self) -> None:
        for p in (REPO_ROOT / "scripts" / "doctor.py", Path(__file__).resolve()):
            txt = p.read_text(encoding="utf-8")
            self.assertNotIn("\u2014", txt, f"Em dash found in {p}")
            self.assertNotIn("\u2013", txt, f"En dash found in {p}")


if __name__ == "__main__":
    unittest.main()
