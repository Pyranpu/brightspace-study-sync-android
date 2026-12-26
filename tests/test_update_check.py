#!/usr/bin/env python3
"""Unit tests for BSSA-012 daily non-blocking Git update check helper."""

from __future__ import annotations

import json
import sys
import tempfile
import unittest
from datetime import datetime, timedelta, timezone
from pathlib import Path
from unittest import mock

REPO_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(REPO_ROOT / "scripts"))
import update_check  # noqa: E402


class _FakeResponse:
    def __init__(self, payload: object) -> None:
        self._data = json.dumps(payload).encode("utf-8")

    def read(self) -> bytes:
        return self._data

    def __enter__(self) -> "_FakeResponse":
        return self

    def __exit__(self, *_: object) -> None:
        return None


class UpdateCheckTests(unittest.TestCase):
    def test_fetches_once_per_day_and_flags_newer_tag(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            cache = Path(tmp) / "android_update_check.json"
            t0 = datetime(2026, 12, 25, 12, 0, tzinfo=timezone.utc)
            with mock.patch.object(
                update_check.urllib.request,
                "urlopen",
                return_value=_FakeResponse({"tag_name": "v0.5.0"}),
            ) as mocked:
                r1 = update_check.check_for_update(current_version="0.4.1", cache_path=cache, now=t0)
                self.assertTrue(r1["update_available"])
                self.assertFalse(r1["used_cache"])
                self.assertIn("v0.5.0", r1["reminder"])
                self.assertEqual(mocked.call_count, 1)

                r2 = update_check.check_for_update(
                    current_version="0.4.1",
                    cache_path=cache,
                    now=t0 + timedelta(hours=2),
                )
                self.assertTrue(r2["used_cache"])
                self.assertTrue(r2["update_available"])
                self.assertEqual(mocked.call_count, 1)

                r3 = update_check.check_for_update(
                    current_version="0.4.1",
                    cache_path=cache,
                    now=t0 + timedelta(hours=3),
                    force=True,
                )
                self.assertFalse(r3["used_cache"])
                self.assertEqual(mocked.call_count, 2)

    def test_offline_fails_silently(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            cache = Path(tmp) / "android_update_check.json"
            with mock.patch.object(
                update_check.urllib.request,
                "urlopen",
                side_effect=OSError("offline"),
            ):
                res = update_check.check_for_update(current_version="0.4.1", cache_path=cache)
                self.assertFalse(res["update_available"])
                self.assertEqual(res["reminder"], "")


if __name__ == "__main__":
    unittest.main()
