/**
 * Brightspace Study Sync - Mobile Browser-to-Google-Drive Bridge (v0.4.5)
 *
 * Self-hosted Google Apps Script Web App template.
 * Setup:
 * 1. Create a new project at https://script.google.com and paste this file.
 * 2. Open Project Settings -> Script Properties and add:
 *      Key:   BSS_BRIDGE_TOKEN
 *      Value: <your strong random secret token>
 * 3. Deploy -> New deployment -> Web app:
 *      Execute as: Me
 *      Who has access: Anyone
 * 4. Paste the Web App URL and BSS_BRIDGE_TOKEN into bss-drive-sync.user.js.
 */

const BRIDGE_VERSION = "0.4.5";
const TOKEN_PROPERTY_KEY = "BSS_BRIDGE_TOKEN";
const DEFAULT_ROOT_FOLDER = "Brightspace";
const SNAPSHOT_FILENAME = "mobile_sync_snapshot.json";
const MAX_FILE_BYTES = 20 * 1024 * 1024;

function doGet(_e) {
  const tokenConfigured = Boolean(getExpectedToken_());
  return jsonResponse_({
    ok: true,
    service: "bss-mobile-drive-bridge",
    version: BRIDGE_VERSION,
    token_configured: tokenConfigured,
  });
}

function doPost(e) {
  let payload;
  try {
    const rawBody = e && e.postData && e.postData.contents ? e.postData.contents : "";
    payload = JSON.parse(rawBody);
  } catch (_err) {
    return jsonResponse_({ ok: false, error: "invalid_json" });
  }

  if (!payload || typeof payload !== "object") {
    return jsonResponse_({ ok: false, error: "invalid_payload" });
  }

  const expectedToken = getExpectedToken_();
  if (!expectedToken) {
    return jsonResponse_({ ok: false, error: "server_token_not_configured" });
  }

  const providedToken = String(payload.token || "");
  if (!constantTimeEqual_(providedToken, expectedToken)) {
    return jsonResponse_({ ok: false, error: "unauthorized" });
  }

  const action = String(payload.action || "").trim();
  if (action === "ping") {
    return jsonResponse_({
      ok: true,
      action: "ping",
      version: BRIDGE_VERSION,
    });
  }

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) {
    return jsonResponse_({ ok: false, error: "busy_try_again" });
  }

  try {
    if (action === "sync_snapshot") {
      return jsonResponse_(handleSyncSnapshot_(payload));
    }
    if (action === "upload_file") {
      return jsonResponse_(handleUploadFile_(payload));
    }
    return jsonResponse_({ ok: false, error: "unknown_action" });
  } catch (err) {
    return jsonResponse_({
      ok: false,
      error: "server_error",
      message: err && err.message ? String(err.message) : String(err),
    });
  } finally {
    lock.releaseLock();
  }
}

function getExpectedToken_() {
  const val = PropertiesService.getScriptProperties().getProperty(TOKEN_PROPERTY_KEY);
  return val ? String(val).trim() : "";
}

function constantTimeEqual_(left, right) {
  const a = String(left);
  const b = String(right);
  const maxLen = Math.max(a.length, b.length);
  let diff = a.length ^ b.length;
  for (let i = 0; i < maxLen; i += 1) {
    const codeA = i < a.length ? a.charCodeAt(i) : 0;
    const codeB = i < b.length ? b.charCodeAt(i) : 0;
    diff |= codeA ^ codeB;
  }
  return diff === 0;
}

function jsonResponse_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function sanitizeDriveName_(value, fallback) {
  const cleaned = String(value || "")
    .replace(/\.\./g, "_")
    .replace(/[<>:"/\\|?*&^%$#]+/g, "_")
    .replace(/\s+/g, " ")
    .replace(/^[._\s]+|[._\s]+$/g, "")
    .slice(0, 96);
  return cleaned || fallback;
}

function sanitizeFilename_(value, fallback) {
  const raw = String(value || "").split(/[\\/]/).pop() || "";
  const dot = raw.lastIndexOf(".");
  if (dot > 0 && dot < raw.length - 1) {
    const stem = sanitizeDriveName_(raw.slice(0, dot), fallback);
    const ext = raw
      .slice(dot)
      .toLowerCase()
      .replace(/[^a-z0-9.]/g, "");
    return stem + ext;
  }
  return sanitizeDriveName_(raw, fallback);
}

function getOrCreateFolder_(parentFolder, name) {
  const safeName = sanitizeDriveName_(name, DEFAULT_ROOT_FOLDER);
  const existing = parentFolder.getFoldersByName(safeName);
  if (existing.hasNext()) {
    return existing.next();
  }
  return parentFolder.createFolder(safeName);
}

function resolveCourseFolder_(driveRootName, courseFolderName) {
  const rootFolder = getOrCreateFolder_(DriveApp.getRootFolder(), driveRootName || DEFAULT_ROOT_FOLDER);
  const courseFolder = getOrCreateFolder_(rootFolder, courseFolderName || "COURSE");
  return courseFolder;
}

function readSnapshot_(courseFolder) {
  const files = courseFolder.getFilesByName(SNAPSHOT_FILENAME);
  if (!files.hasNext()) {
    return { file: null, data: null };
  }
  const file = files.next();
  try {
    const parsed = JSON.parse(file.getBlob().getDataAsString("UTF-8"));
    return { file: file, data: parsed && typeof parsed === "object" ? parsed : null };
  } catch (_err) {
    return { file: file, data: null };
  }
}

function upsertJsonFile_(courseFolder, existingFile, data) {
  const content = JSON.stringify(data, null, 2) + "\n";
  if (existingFile) {
    existingFile.setContent(content);
    return existingFile;
  }
  return courseFolder.createFile(SNAPSHOT_FILENAME, content, MimeType.PLAIN_TEXT);
}

function computeSha256Hex_(bytes) {
  const digest = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, bytes);
  let hex = "";
  for (let i = 0; i < digest.length; i += 1) {
    const b = (digest[i] + 256) % 256;
    hex += (b < 16 ? "0" : "") + b.toString(16);
  }
  return hex;
}

function buildExistingHashesMap_(itemsMap) {
  const hashes = {};
  const keys = Object.keys(itemsMap || {});
  for (let i = 0; i < keys.length; i += 1) {
    const rec = itemsMap[keys[i]];
    if (!rec || typeof rec !== "object") {
      continue;
    }
    const sha = rec.drive_synced_sha256 || rec.sha256;
    if (sha) {
      hashes[keys[i]] = String(sha);
      if (rec.original_filename) {
        hashes[String(rec.original_filename)] = String(sha);
      }
    }
  }
  return hashes;
}

function handleSyncSnapshot_(payload) {
  const nowIso = new Date().toISOString();
  const course = payload.course && typeof payload.course === "object" ? payload.course : {};
  const driveRoot = sanitizeDriveName_(payload.drive_root || DEFAULT_ROOT_FOLDER, DEFAULT_ROOT_FOLDER);
  const courseCode = sanitizeDriveName_(course.course_code || course.course_folder || "COURSE", "COURSE");
  const courseFolderName = sanitizeDriveName_(course.course_folder || courseCode, courseCode);
  const courseFolder = resolveCourseFolder_(driveRoot, courseFolderName);

  const existing = readSnapshot_(courseFolder);
  const prevItems = existing.data && existing.data.items && typeof existing.data.items === "object"
    ? existing.data.items
    : {};
  const mergedItems = {};
  const prevKeys = Object.keys(prevItems);
  for (let i = 0; i < prevKeys.length; i += 1) {
    mergedItems[prevKeys[i]] = prevItems[prevKeys[i]];
  }

  const incomingItems = Array.isArray(payload.items) ? payload.items : [];
  for (let i = 0; i < incomingItems.length; i += 1) {
    const incoming = incomingItems[i];
    if (!incoming || !incoming.topic_id) {
      continue;
    }
    const tid = String(incoming.topic_id);
    const prev = mergedItems[tid] && typeof mergedItems[tid] === "object" ? mergedItems[tid] : {};
    const excluded = incoming.status === "excluded_assessment";
    mergedItems[tid] = {
      topic_id: tid,
      module_path: String(incoming.module_path || prev.module_path || ""),
      title: String(incoming.title || prev.title || tid),
      type_identifier: String(incoming.type_identifier || prev.type_identifier || "File"),
      status: String(incoming.status || prev.status || "needs_manual_action"),
      category: String(incoming.category || prev.category || "files"),
      original_filename: String(incoming.original_filename || prev.original_filename || ""),
      local_path: prev.local_path || null,
      source_url: String(incoming.source_url || prev.source_url || ""),
      sha256: prev.sha256 || incoming.sha256 || null,
      last_modified: incoming.last_modified || prev.last_modified || null,
      due_date: incoming.due_date || prev.due_date || null,
      synced_at: nowIso,
      active_for_query: excluded ? false : Boolean(incoming.active_for_query),
      is_primary_source: excluded ? false : Boolean(incoming.is_primary_source),
      drive_file_id: prev.drive_file_id || null,
      drive_synced_sha256: prev.drive_synced_sha256 || null,
      notes: String(incoming.notes || prev.notes || ""),
    };
  }

  const snapshot = {
    schema_version: "1.0",
    bridge_version: BRIDGE_VERSION,
    course_code: courseCode,
    course_title: String(course.course_title || courseCode),
    org_unit_id: String(course.org_unit_id || ""),
    brightspace_url: String(course.brightspace_url || ""),
    drive_root: driveRoot,
    course_folder: courseFolder.getName(),
    updated_at: nowIso,
    announcements: Array.isArray(payload.announcements) ? payload.announcements : [],
    deadlines: Array.isArray(payload.deadlines) ? payload.deadlines : [],
    skipped_warnings: Array.isArray(payload.skipped_warnings) ? payload.skipped_warnings : [],
    items: mergedItems,
  };

  const snapFile = upsertJsonFile_(courseFolder, existing.file, snapshot);
  return {
    ok: true,
    action: "sync_snapshot",
    folder_name: courseFolder.getName(),
    folder_url: courseFolder.getUrl(),
    snapshot_file_id: snapFile.getId(),
    synced_items: Object.keys(mergedItems).length,
    existing_hashes: buildExistingHashesMap_(mergedItems),
  };
}

function handleUploadFile_(payload) {
  const driveRoot = sanitizeDriveName_(payload.drive_root || DEFAULT_ROOT_FOLDER, DEFAULT_ROOT_FOLDER);
  const courseCode = sanitizeDriveName_(payload.course_code || payload.course_folder || "COURSE", "COURSE");
  const courseFolderName = sanitizeDriveName_(payload.course_folder || courseCode, courseCode);
  const safeFilename = sanitizeFilename_(payload.filename || "file.bin", "file");
  const topicId = payload.topic_id ? String(payload.topic_id) : "";
  const contentBase64 = String(payload.content_base64 || "");
  if (!contentBase64) {
    return { ok: false, error: "missing_content_base64" };
  }

  const approxBytes = Math.floor((contentBase64.length * 3) / 4);
  if (approxBytes > MAX_FILE_BYTES + 1024) {
    return { ok: false, error: "file_too_large" };
  }

  const bytes = Utilities.base64Decode(contentBase64);
  if (bytes.length > MAX_FILE_BYTES) {
    return { ok: false, error: "file_too_large" };
  }

  const sha256 = computeSha256Hex_(bytes);
  const courseFolder = resolveCourseFolder_(driveRoot, courseFolderName);
  const existing = readSnapshot_(courseFolder);
  const snapshot = existing.data && typeof existing.data === "object"
    ? existing.data
    : {
        schema_version: "1.0",
        bridge_version: BRIDGE_VERSION,
        course_code: courseCode,
        course_folder: courseFolder.getName(),
        items: {},
      };
  if (!snapshot.items || typeof snapshot.items !== "object") {
    snapshot.items = {};
  }

  const existingFiles = courseFolder.getFilesByName(safeFilename);
  let targetFile = null;
  if (existingFiles.hasNext()) {
    targetFile = existingFiles.next();
    const existingSha = computeSha256Hex_(targetFile.getBlob().getBytes());
    if (existingSha === sha256) {
      updateSnapshotItem_(snapshot, topicId, safeFilename, sha256, targetFile.getId());
      upsertJsonFile_(courseFolder, existing.file, snapshot);
      return {
        ok: true,
        status: "skipped_unchanged",
        filename: safeFilename,
        sha256: sha256,
        drive_file_id: targetFile.getId(),
      };
    }
    targetFile.setTrashed(true);
  }

  const mimeType = String(payload.mime_type || "application/octet-stream");
  const blob = Utilities.newBlob(bytes, mimeType, safeFilename);
  const createdFile = courseFolder.createFile(blob);
  updateSnapshotItem_(snapshot, topicId, safeFilename, sha256, createdFile.getId());
  upsertJsonFile_(courseFolder, existing.file, snapshot);

  return {
    ok: true,
    status: "uploaded",
    filename: safeFilename,
    sha256: sha256,
    drive_file_id: createdFile.getId(),
  };
}

function updateSnapshotItem_(snapshot, topicId, filename, sha256, driveFileId) {
  const nowIso = new Date().toISOString();
  snapshot.updated_at = nowIso;
  if (!topicId) {
    return;
  }
  const prev = snapshot.items[topicId] && typeof snapshot.items[topicId] === "object"
    ? snapshot.items[topicId]
    : {};
  snapshot.items[topicId] = {
    topic_id: topicId,
    module_path: prev.module_path || "",
    title: prev.title || filename,
    type_identifier: prev.type_identifier || "File",
    status: "downloaded",
    category: prev.category || "files",
    original_filename: filename,
    local_path: prev.local_path || null,
    source_url: prev.source_url || "",
    sha256: sha256,
    last_modified: prev.last_modified || null,
    due_date: prev.due_date || null,
    synced_at: nowIso,
    active_for_query: true,
    is_primary_source: true,
    drive_file_id: driveFileId,
    drive_synced_sha256: sha256,
    notes: prev.notes || "",
  };
}
