"""Unit tests for Android userscript auth-expiry/Valence negotiation and HTTP SSO guards."""

from __future__ import annotations

import json
import re
import shutil
import subprocess
import sys
import threading
import unittest
import urllib.error
import urllib.request
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
SCRIPTS_DIR = REPO_ROOT / "scripts"
if str(SCRIPTS_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPTS_DIR))

import study_panel_mcp  # noqa: E402

USERSCRIPT_PATH = REPO_ROOT / "extensions" / "android" / "bss-drive-sync.user.js"


class AndroidBridgeHardeningTests(unittest.TestCase):
    def test_userscript_valence_negotiation_is_get_only(self) -> None:
        js = USERSCRIPT_PATH.read_text(encoding="utf-8")
        self.assertIn("/d2l/api/versions/", js)
        self.assertIn("VALENCE_FALLBACK_VERSIONS", js)
        self.assertIn("function probeValenceVersions(", js)
        self.assertIn("function detectAuthExpiryResponse(", js)
        self.assertIn("function parseJsonResponseChecked(", js)
        self.assertIn('typeof module !== "undefined" && module && module.exports', js)
        # Ensure Valence fetch calls use GET only (no POST/PUT/DELETE/PATCH inside fetchJsonWithFallback or probeValenceVersions)
        probe_start = js.index("async function probeValenceVersions(")
        probe_end = js.index("function _uniqueVersions(", probe_start)
        probe_body = js[probe_start:probe_end]
        self.assertIn('method: "GET"', probe_body)
        self.assertIsNone(re.search(r'method\s*:\s*["\'](?:POST|PUT|DELETE|PATCH)["\']', probe_body, re.I))

    @unittest.skipUnless(shutil.which("node"), "node runtime not available")
    def test_userscript_node_auth_expiry_and_version_probe(self) -> None:
        node_script = f"""
const assert = require("node:assert/strict");
const bridge = require({json.dumps(str(USERSCRIPT_PATH))});

assert.equal(bridge.BRIDGE_VERSION, "0.4.5");

const okRes = bridge.detectAuthExpiryResponse("application/json; charset=utf-8", '{{"items":[]}}', 200);
assert.equal(okRes.expired, false);
assert.equal(okRes.isJson, true);

const ssoRes = bridge.detectAuthExpiryResponse("text/html; charset=utf-8", "<html><title>Sign in</title>Shibboleth</html>", 200);
assert.equal(ssoRes.expired, true);
assert.match(ssoRes.error, /Session expired/i);

const mislabeled = bridge.detectAuthExpiryResponse("application/json", "<!doctype html><html>login.microsoftonline.com</html>", 200);
assert.equal(mislabeled.expired, true);

const selected = bridge.selectValenceVersionsFromPayload([
  {{ ProductCode: "lp", LatestVersion: "1.47", SupportedVersions: ["1.45", "1.46", "1.47"] }},
  {{ ProductCode: "le", LatestVersion: "1.76", SupportedVersions: ["1.70", "1.75", "1.76"] }},
]);
assert.equal(selected.lp, "1.47");
assert.equal(selected.le, "1.76");
assert.equal(selected.discovered, true);

(async () => {{
  let seenMethod = "";
  const discovered = await bridge.probeValenceVersions("https://campus.brightspace.com", {{
    fetchImpl: async (_url, opts) => {{
      seenMethod = opts.method;
      return {{
        status: 200,
        headers: {{ get: () => "application/json" }},
        text: async () => JSON.stringify([{{ ProductCode: "lp", LatestVersion: "1.48", SupportedVersions: ["1.48"] }}]),
      }};
    }},
  }});
  assert.equal(seenMethod, "GET");
  assert.equal(discovered.source, "discovered");
  assert.equal(discovered.lp, "1.48");

  const expired = await bridge.probeValenceVersions("https://campus.brightspace.com", {{
    fetchImpl: async () => ({{
      status: 200,
      headers: {{ get: () => "text/html" }},
      text: async () => "<html><body>Shibboleth SSO</body></html>",
    }}),
  }});
  assert.equal(expired.ok, false);
  assert.equal(expired.authExpired, true);

  const fallback = await bridge.probeValenceVersions("https://campus.brightspace.com", {{
    fetchImpl: async () => ({{
      status: 404,
      headers: {{ get: () => "application/json" }},
      text: async () => "{{}}",
    }}),
  }});
  assert.equal(fallback.ok, true);
  assert.equal(fallback.source, "fallback");
  assert.equal(fallback.lp, bridge.VALENCE_FALLBACK_VERSIONS.lp[0]);
  console.log("OK");
}})().catch((err) => {{ console.error(err); process.exit(1); }});
"""
        proc = subprocess.run(
            ["node", "-e", node_script],
            capture_output=True,
            text=True,
            check=False,
        )
        self.assertEqual(proc.returncode, 0, msg=f"stderr={proc.stderr}\nstdout={proc.stdout}")
        self.assertIn("OK", proc.stdout)

    def test_http_api_tool_and_upload_reject_sso_html(self) -> None:
        server = study_panel_mcp.serve_http(host="127.0.0.1", port=0, open_browser=False)
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            base = f"http://127.0.0.1:{server.bound_port}"
            headers = {
                "Content-Type": "text/html; charset=utf-8",
                "X-BSS-Token": server.session_token,
            }
            req_tool = urllib.request.Request(
                f"{base}/api/tool",
                data=b"<html><head><title>Sign in</title></head><body>Shibboleth</body></html>",
                headers=headers,
                method="POST",
            )
            with self.assertRaises(urllib.error.HTTPError) as ctx1:
                urllib.request.urlopen(req_tool, timeout=5)
            self.assertEqual(ctx1.exception.code, 401)
            body1 = json.loads(ctx1.exception.read().decode("utf-8"))
            self.assertTrue(body1["auth_expired"])

            req_upload = urllib.request.Request(
                f"{base}/api/upload",
                data=b"<html><head><title>Sign in</title></head><body>SAMLRequest</body></html>",
                headers={
                    "Content-Type": "application/octet-stream",
                    "X-BSS-Token": server.session_token,
                    "X-BSS-Action": "import_zip",
                    "X-BSS-Filename": "course.zip",
                },
                method="POST",
            )
            with self.assertRaises(urllib.error.HTTPError) as ctx2:
                urllib.request.urlopen(req_upload, timeout=5)
            self.assertEqual(ctx2.exception.code, 401)
            body2 = json.loads(ctx2.exception.read().decode("utf-8"))
            self.assertTrue(body2["auth_expired"])
        finally:
            server.shutdown()
            server.server_close()


if __name__ == "__main__":
    unittest.main()
