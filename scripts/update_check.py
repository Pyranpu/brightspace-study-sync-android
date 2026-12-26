#!/usr/bin/env python3
"""Lightweight daily Git release/tag update check helper for Android (BSSA-012)."""

from __future__ import annotations

import argparse
import json
import urllib.error
import urllib.request
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

REPO = "Pyranpu/brightspace-study-sync-android"
CACHE_PATH = Path.home() / ".brightspace-study-sync" / "android_update_check.json"
INTERVAL_SECONDS = 24 * 60 * 60
TIMEOUT_SECONDS = 3.0


def _parse_version(raw: str) -> tuple[int, ...]:
    cleaned = str(raw or "").strip().lstrip("vV").split("-", 1)[0]
    parts: list[int] = []
    for p in cleaned.split("."):
        try:
            parts.append(int(p))
        except ValueError:
            parts.append(0)
    return tuple(parts)


def _load_current_version(repo_root: Path | None = None) -> str:
    root = repo_root or Path(__file__).resolve().parent.parent
    pj = root / "plugin.json"
    if not pj.is_file():
        return "0.0.0"
    try:
        return str(json.loads(pj.read_text(encoding="utf-8")).get("version") or "0.0.0").strip()
    except (OSError, json.JSONDecodeError):
        return "0.0.0"


def _fetch_latest_tag(repo: str = REPO, timeout: float = TIMEOUT_SECONDS) -> str:
    headers = {"Accept": "application/vnd.github+json", "User-Agent": "BrightspaceStudySyncAndroid/update-check"}
    for url in (
        f"https://api.github.com/repos/{repo}/releases/latest",
        f"https://api.github.com/repos/{repo}/tags?per_page=1",
    ):
        req = urllib.request.Request(url, headers=headers)
        try:
            with urllib.request.urlopen(req, timeout=timeout) as resp:
                data = json.loads(resp.read().decode("utf-8"))
        except (OSError, urllib.error.URLError, json.JSONDecodeError, ValueError):
            continue
        if isinstance(data, dict) and data.get("tag_name"):
            return str(data["tag_name"]).strip()
        if isinstance(data, list) and data and isinstance(data[0], dict) and data[0].get("name"):
            return str(data[0]["name"]).strip()
    return ""


def check_for_update(
    *,
    current_version: str | None = None,
    cache_path: Path | None = None,
    force: bool = False,
    now: datetime | None = None,
    repo: str = REPO,
    timeout: float = TIMEOUT_SECONDS,
) -> dict[str, Any]:
    cur = current_version or _load_current_version()
    cpath = cache_path or CACHE_PATH
    ts_now = now or datetime.now(timezone.utc)
    cached: dict[str, Any] = {}
    if cpath.is_file():
        try:
            raw = json.loads(cpath.read_text(encoding="utf-8"))
            if isinstance(raw, dict):
                cached = raw
        except (OSError, json.JSONDecodeError):
            cached = {}

    latest = str(cached.get("latest_tag") or "").strip()
    used_cache = False
    last_raw = str(cached.get("last_checked_utc") or "").strip()
    if not force and last_raw:
        try:
            last_dt = datetime.fromisoformat(last_raw.replace("Z", "+00:00"))
            if (ts_now - last_dt).total_seconds() < INTERVAL_SECONDS:
                used_cache = True
        except ValueError:
            used_cache = False

    if not used_cache:
        fetched = _fetch_latest_tag(repo=repo, timeout=timeout)
        if fetched:
            latest = fetched
        payload = {
            "last_checked_utc": ts_now.isoformat().replace("+00:00", "Z"),
            "latest_tag": latest,
        }
        try:
            cpath.parent.mkdir(parents=True, exist_ok=True)
            cpath.write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8")
        except OSError:
            pass

    update_available = bool(latest and _parse_version(latest) > _parse_version(cur))
    reminder = (
        f"Update available: {latest} (current v{cur.lstrip('vV')}). Ask Antigravity to update Brightspace Study Sync."
        if update_available
        else ""
    )
    return {
        "current_version": cur,
        "latest_tag": latest,
        "update_available": update_available,
        "used_cache": used_cache,
        "reminder": reminder,
    }


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Daily non-blocking Git update check for Android plugin.")
    parser.add_argument("--force", action="store_true", help="Ignore the 24-hour cache window.")
    parser.add_argument("--json", action="store_true", help="Emit JSON output.")
    args = parser.parse_args(argv)
    result = check_for_update(force=args.force)
    if args.json:
        print(json.dumps(result, indent=2))
    elif result["reminder"]:
        print(result["reminder"])
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
