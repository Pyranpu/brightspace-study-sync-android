#!/usr/bin/env python3
"""Package Brightspace Study Sync into a clean LF/python3 archive for Google Antigravity Mobile and Android."""

from __future__ import annotations

import argparse
import hashlib
import io
import json
import tarfile
from pathlib import Path

SKIP_TOP_LEVEL = {
    ".git",
    ".brightspace-sync",
    ".sync_staging",
    "node_modules",
    "__pycache__",
    "dist",
    "tests",
    "Microsoft",
}
SKIP_SUFFIXES = {".pyc", ".pyo"}
EXEC_SUFFIXES = {".sh"}
LF_SUFFIXES = {".py", ".sh", ".json", ".md", ".txt", ".css", ".js", ".gs", ".html", ".svg", ".yml", ".yaml"}


def _should_skip(rel: Path) -> bool:
    if not rel.parts:
        return True
    if rel.parts[0] in SKIP_TOP_LEVEL:
        return True
    if "__pycache__" in rel.parts or "node_modules" in rel.parts or "tests" in rel.parts:
        return True
    if rel.suffix.lower() in SKIP_SUFFIXES:
        return True
    return False


def _prepare_payload(rel: Path, raw: bytes) -> bytes:
    rel_posix = rel.as_posix()
    if rel.suffix.lower() in LF_SUFFIXES:
        raw = raw.replace(b"\r\n", b"\n")
    if rel_posix in {"mcp_config.json", ".mcp.json"}:
        data = json.loads(raw.decode("utf-8"))
        if isinstance(data.get("mcpServers"), dict) and isinstance(data["mcpServers"].get("study_panel"), dict):
            data["mcpServers"]["study_panel"]["command"] = "python3"
        return (json.dumps(data, indent=2) + "\n").encode("utf-8")
    if rel_posix == "gemini-extension.json":
        data = json.loads(raw.decode("utf-8"))
        if isinstance(data.get("mcpServers"), dict) and isinstance(data["mcpServers"].get("study_panel"), dict):
            data["mcpServers"]["study_panel"]["command"] = "python3"
        hooks = data.get("hooks")
        if isinstance(hooks, dict):
            for groups in hooks.values():
                if not isinstance(groups, list):
                    continue
                for group in groups:
                    if not isinstance(group, dict):
                        continue
                    for hook in group.get("hooks", []):
                        if isinstance(hook, dict) and isinstance(hook.get("command"), str):
                            cmd = hook["command"]
                            if cmd.startswith("python "):
                                hook["command"] = "python3 " + cmd[len("python "):]
        return (json.dumps(data, indent=2) + "\n").encode("utf-8")
    if rel_posix == "hooks/hooks.json":
        text = raw.decode("utf-8").replace('"command": "python ', '"command": "python3 ')
        return text.encode("utf-8")
    return raw


def build_android_bundle(repo_root: Path, out_dir: Path) -> tuple[Path, Path]:
    plugin_json = repo_root / "plugin.json"
    if not plugin_json.is_file():
        raise FileNotFoundError(f"Missing plugin.json under {repo_root}")
    meta = json.loads(plugin_json.read_text(encoding="utf-8"))
    version = str(meta.get("version") or "0.0.0").strip()
    desktop_base_version = str(meta.get("desktopBaseVersion") or "").strip()
    plugin_name = str(meta.get("name") or "brightspace-study-sync").strip()

    out_dir.mkdir(parents=True, exist_ok=True)
    archive_path = out_dir / f"{plugin_name}-android.tar.gz"
    catalog_path = out_dir / "catalog_entry.json"

    file_count = 0
    with tarfile.open(archive_path, "w:gz") as tf:
        for src in sorted(repo_root.rglob("*")):
            if not src.is_file():
                continue
            rel = src.relative_to(repo_root)
            if _should_skip(rel):
                continue
            payload = _prepare_payload(rel, src.read_bytes())
            info = tarfile.TarInfo(name=f"{plugin_name}/{rel.as_posix()}")
            info.size = len(payload)
            is_exec = rel.suffix.lower() in EXEC_SUFFIXES or (rel.parts[0] == "scripts" and rel.suffix.lower() == ".py")
            info.mode = 0o755 if is_exec else 0o644
            tf.addfile(info, io.BytesIO(payload))
            file_count += 1

    sha256 = hashlib.sha256(archive_path.read_bytes()).hexdigest()
    catalog_version = version if version.endswith("-android") else f"{version}-android"
    catalog_entry: dict[str, object] = {
        "id": f"antigravity-plugins-official/plugin/{plugin_name}",
        "name": meta.get("displayName") or "Brightspace Study Sync (Android)",
        "version": catalog_version,
        "desktop_base_version": desktop_base_version,
        "platform": "android-official",
        "runtime": "python3-stdlib",
        "description": meta.get("description") or "",
        "repository": meta.get("repository") or "https://github.com/Pyranpu/brightspace-study-sync-android",
        "archive": archive_path.name,
        "sha256": sha256,
        "file_count": file_count,
        "official_app_url": "https://play.google.com/store/apps/details?id=com.google.android.apps.antigravity",
    }
    catalog_path.write_text(json.dumps(catalog_entry, indent=2) + "\n", encoding="utf-8")
    return archive_path, catalog_path


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Build an Antigravity for Android plugin tarball.")
    parser.add_argument("--repo-root", default=str(Path(__file__).resolve().parent.parent))
    parser.add_argument("--out-dir", default="")
    args = parser.parse_args(argv)
    repo_root = Path(args.repo_root).resolve()
    out_dir = Path(args.out_dir).resolve() if args.out_dir else (repo_root / "dist")
    archive_path, catalog_path = build_android_bundle(repo_root, out_dir)
    print(f"Built Android bundle: {archive_path}")
    print(f"Catalog snippet: {catalog_path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
