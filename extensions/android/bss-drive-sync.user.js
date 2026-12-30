// ==UserScript==
// @name         Brightspace Study Sync - Drive Bridge
// @namespace    https://github.com/Pyranpu/brightspace-study-sync-android
// @version      0.4.4
// @description  Sync Brightspace course metadata, announcements, deadlines, and downloadable files (<= 20 MB) from Edge or Firefox on Android directly to Google Drive.
// @author       Pyranpu
// @match        *://*.brightspace.com/*
// @match        *://*.d2l.*/*
// @grant        GM_xmlhttpRequest
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// @connect      script.google.com
// @connect      script.googleusercontent.com
// @run-at       document-idle
// ==/UserScript==

(function () {
  "use strict";

  const BRIDGE_VERSION = "0.4.4";
  const VALENCE_PROBE_TIMEOUT_MS = 5000;
  const VALENCE_FALLBACK_VERSIONS = Object.freeze({
    lp: Object.freeze(["1.46", "1.45", "1.44", "1.43", "1.42", "1.40"]),
    le: Object.freeze(["1.75", "1.74", "1.72", "1.70", "1.68", "1.67", "1.65", "1.45"]),
  });
  const SSO_AUTH_EXPIRY_RE = /(?:shibboleth|microsoftonline|azure\s*ad|azuread|samlrequest|samlresponse|urn:oasis:names:tc:saml|<title>\s*(?:sign\s+in|log\s*in)\b|adfs\/ls|\/d2l\/lp\/auth\/login)/i;
  const HTML_PREFIX_RE = /^\s*(?:<!doctype\s+html|<html\b|<head\b|<body\b)/i;
  const MAX_FILE_BYTES = 20 * 1024 * 1024;
  const HOST_ID = "bss-drive-bridge-host";
  const KEYS = {
    url: "bss_bridge_url",
    token: "bss_bridge_token",
    driveRoot: "bss_bridge_drive_root",
    uploadFiles: "bss_bridge_upload_files",
    collapsed: "bss_bridge_pill_collapsed",
  };

  const EXCLUDED_TYPE_IDENTIFIERS = new Set(["quiz", "survey", "exam"]);
  const LTI_ASSESSMENT_DOMAINS = [
    "gradescope.com",
    "crowdmark.com",
    "digitaled.com",
    "mobius",
    "webwork",
    "pearsonmylab",
    "masteringengineering",
    "mheducation.com",
    "wileyplus.com",
  ];
  const ASSESSMENT_KEYWORDS_RE =
    /\b(?:quiz|quizzes|exam|midterm|final\s+exam|test\s*\d*|assessment|survey|graded\s+submission)\b/i;
  const LECTURE_MEDIA_RE =
    /\b(?:kaltura|mediaspace|lecture\s+recording|recording|echo360|panopto)\b/i;

  const VIDEO_EXTS = new Set([".mp4", ".mov", ".mkv", ".avi", ".webm", ".m4v", ".wmv"]);
  const DOWNLOADABLE_EXTS = new Set([
    ".pdf",
    ".pptx",
    ".ppt",
    ".docx",
    ".doc",
    ".xlsx",
    ".xls",
    ".csv",
    ".txt",
    ".md",
    ".png",
    ".jpg",
    ".jpeg",
    ".zip",
  ]);

  function detectAuthExpiryResponse(contentType, bodyText, statusCode = 200) {
    const ctRaw = String(contentType || "").trim();
    const ctBase = ctRaw.split(";", 1)[0].trim().toLowerCase();
    const isJson = ctBase === "application/json" || ctBase.endsWith("+json");
    const sample = String(bodyText || "").slice(0, 8192);
    const looksHtml = HTML_PREFIX_RE.test(sample);
    const ssoMatch = sample.match(SSO_AUTH_EXPIRY_RE);
    const code = Number(statusCode) || 0;

    if (code === 401 || code === 403) {
      return {
        expired: true,
        isJson,
        statusCode: code,
        contentType: ctRaw,
        matched: `http_${code}`,
        error: `Session expired (HTTP ${code}). Re-login to Brightspace and try again.`,
      };
    }

    if (ssoMatch && (!isJson || looksHtml)) {
      const marker = ssoMatch[0].trim();
      return {
        expired: true,
        isJson,
        statusCode: code,
        contentType: ctRaw,
        matched: marker,
        error: `Session expired: HTML SSO/login redirect (${marker}) returned instead of JSON (HTTP ${code}). Re-login to Brightspace and try again.`,
      };
    }

    if (!isJson) {
      if (looksHtml || ctBase.includes("text/html")) {
        return {
          expired: true,
          isJson: false,
          statusCode: code,
          contentType: ctRaw,
          matched: "html_non_json",
          error: `Session expired or HTML login page returned (HTTP ${code}, Content-Type: ${ctRaw || "missing"}). Re-login to Brightspace and try again.`,
        };
      }
      return {
        expired: true,
        isJson: false,
        statusCode: code,
        contentType: ctRaw,
        matched: "non_json_content_type",
        error: `Unexpected non-JSON response (HTTP ${code}, Content-Type: ${ctRaw || "missing"}). Expected application/json.`,
      };
    }

    return {
      expired: false,
      isJson: true,
      statusCode: code,
      contentType: ctRaw,
      matched: "",
      error: "",
    };
  }

  async function parseJsonResponseChecked(resp, contextLabel = "response") {
    const status = resp && typeof resp.status === "number" ? resp.status : 0;
    const contentType =
      resp && resp.headers && typeof resp.headers.get === "function"
        ? String(resp.headers.get("content-type") || "")
        : "";
    let bodyText = "";
    try {
      if (resp && typeof resp.text === "function") {
        bodyText = await resp.text();
      } else if (resp && typeof resp.json === "function") {
        const parsedFallback = await resp.json();
        bodyText = JSON.stringify(parsedFallback);
      }
    } catch (err) {
      return {
        ok: false,
        authExpired: false,
        status,
        contentType,
        data: {},
        error: `Failed reading ${contextLabel}: ${err && err.message ? err.message : String(err)}`,
      };
    }

    const hasHeaders = Boolean(resp && resp.headers && typeof resp.headers.get === "function");
    const effectiveCt = hasHeaders
      ? contentType
      : (resp && typeof resp.json === "function" && !HTML_PREFIX_RE.test(bodyText) ? "application/json" : "");
    const authCheck = detectAuthExpiryResponse(effectiveCt, bodyText, status);
    if (authCheck.expired) {
      return {
        ok: false,
        authExpired: true,
        status,
        contentType: authCheck.contentType,
        matched: authCheck.matched,
        data: {},
        error: authCheck.error,
      };
    }

    let data = {};
    if (bodyText.trim()) {
      try {
        data = JSON.parse(bodyText);
      } catch (_err) {
        return {
          ok: false,
          authExpired: false,
          status,
          contentType: authCheck.contentType,
          data: {},
          error: `Invalid JSON body in ${contextLabel} (HTTP ${status}).`,
        };
      }
    }

    if (status < 200 || status >= 300) {
      return {
        ok: false,
        authExpired: false,
        status,
        contentType: authCheck.contentType,
        data,
        error: `Unexpected HTTP ${status} for ${contextLabel}.`,
      };
    }

    return {
      ok: true,
      authExpired: false,
      status,
      contentType: authCheck.contentType,
      data,
      error: "",
    };
  }

  function _compareVersionStrings(a, b) {
    const pa = String(a || "").split(".").map((n) => Number.parseInt(n, 10) || 0);
    const pb = String(b || "").split(".").map((n) => Number.parseInt(n, 10) || 0);
    const len = Math.max(pa.length, pb.length);
    for (let i = 0; i < len; i += 1) {
      const da = pa[i] || 0;
      const db = pb[i] || 0;
      if (da !== db) return da - db;
    }
    return 0;
  }

  function selectValenceVersionsFromPayload(payload) {
    const rows = Array.isArray(payload) ? payload : [];
    const supported = { lp: [], le: [] };
    const picked = { lp: "", le: "" };

    for (const row of rows) {
      if (!row || typeof row !== "object") continue;
      const code = String(row.ProductCode || "").trim().toLowerCase();
      if (code !== "lp" && code !== "le") continue;
      const list = Array.isArray(row.SupportedVersions)
        ? row.SupportedVersions.map((v) => String(v || "").trim()).filter((v) => /^\d+\.\d+$/.test(v))
        : [];
      const latest = String(row.LatestVersion || "").trim();
      if (/^\d+\.\d+$/.test(latest) && !list.includes(latest)) {
        list.push(latest);
      }
      list.sort((a, b) => _compareVersionStrings(b, a));
      if (list.length > 0) {
        supported[code] = list;
        picked[code] = /^\d+\.\d+$/.test(latest) ? latest : list[0];
      }
    }

    return {
      lp: picked.lp || VALENCE_FALLBACK_VERSIONS.lp[0],
      le: picked.le || VALENCE_FALLBACK_VERSIONS.le[0],
      supported: {
        lp: supported.lp.length > 0 ? supported.lp : [...VALENCE_FALLBACK_VERSIONS.lp],
        le: supported.le.length > 0 ? supported.le : [...VALENCE_FALLBACK_VERSIONS.le],
      },
      discovered: Boolean(picked.lp || picked.le),
    };
  }

  function isValidHttpsOrigin(originStr) {
    try {
      const parsed = new URL(String(originStr || "").trim());
      return parsed.protocol === "https:" && Boolean(parsed.hostname);
    } catch (_err) {
      return false;
    }
  }

  async function probeValenceVersions(originStr, options = {}) {
    const origin = String(originStr || "").trim().replace(/\/+$/, "");
    if (!isValidHttpsOrigin(origin)) {
      return {
        ok: false,
        authExpired: false,
        source: "invalid_origin",
        error: "Invalid HTTPS Brightspace origin.",
        lp: VALENCE_FALLBACK_VERSIONS.lp[0],
        le: VALENCE_FALLBACK_VERSIONS.le[0],
        candidates: VALENCE_FALLBACK_VERSIONS,
      };
    }

    const fetchImpl = typeof options.fetchImpl === "function" ? options.fetchImpl : fetch;
    const timeoutMs =
      Number.isInteger(options.timeoutMs) && options.timeoutMs > 0
        ? options.timeoutMs
        : VALENCE_PROBE_TIMEOUT_MS;
    const versionsUrl = `${origin}/d2l/api/versions/`;
    const controller = typeof AbortController === "function" ? new AbortController() : null;
    const timeoutId = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;

    try {
      const fetchOpts = {
        method: "GET",
        headers: { Accept: "application/json" },
        credentials: "include",
      };
      if (controller) {
        fetchOpts.signal = controller.signal;
      }
      const resp = await fetchImpl(versionsUrl, fetchOpts);
      const parsed = await parseJsonResponseChecked(resp, "Valence /d2l/api/versions/");
      if (parsed.authExpired) {
        return {
          ok: false,
          authExpired: true,
          source: "auth_expired",
          error: parsed.error,
          status: parsed.status,
          lp: VALENCE_FALLBACK_VERSIONS.lp[0],
          le: VALENCE_FALLBACK_VERSIONS.le[0],
          candidates: VALENCE_FALLBACK_VERSIONS,
        };
      }
      if (!parsed.ok) {
        return {
          ok: true,
          authExpired: false,
          source: "fallback",
          warning: `Valence version probe returned HTTP ${parsed.status}; using fallback candidate versions.`,
          lp: VALENCE_FALLBACK_VERSIONS.lp[0],
          le: VALENCE_FALLBACK_VERSIONS.le[0],
          candidates: VALENCE_FALLBACK_VERSIONS,
        };
      }
      const sel = selectValenceVersionsFromPayload(parsed.data);
      return {
        ok: true,
        authExpired: false,
        source: sel.discovered ? "discovered" : "fallback",
        lp: sel.lp,
        le: sel.le,
        candidates: sel.supported,
      };
    } catch (err) {
      return {
        ok: true,
        authExpired: false,
        source: "fallback",
        warning: `Valence version probe failed (${err && err.message ? err.message : String(err)}); using fallback candidate versions.`,
        lp: VALENCE_FALLBACK_VERSIONS.lp[0],
        le: VALENCE_FALLBACK_VERSIONS.le[0],
        candidates: VALENCE_FALLBACK_VERSIONS,
      };
    } finally {
      if (timeoutId !== null) {
        clearTimeout(timeoutId);
      }
    }
  }

  function _uniqueVersions(preferred, fallbackList) {
    const out = [];
    for (const v of [preferred, ...(fallbackList || [])]) {
      const clean = String(v || "").trim();
      if (/^\d+\.\d+$/.test(clean) && !out.includes(clean)) {
        out.push(clean);
      }
    }
    return out;
  }

  if (typeof module !== "undefined" && module && module.exports) {
    module.exports = {
      BRIDGE_VERSION,
      VALENCE_FALLBACK_VERSIONS,
      detectAuthExpiryResponse,
      parseJsonResponseChecked,
      selectValenceVersionsFromPayload,
      probeValenceVersions,
    };
  }

  if (typeof document === "undefined" || !document.documentElement || document.getElementById(HOST_ID)) {
    return;
  }

  function loadConfig() {
    return {
      url: String(GM_getValue(KEYS.url, "") || "").trim(),
      token: String(GM_getValue(KEYS.token, "") || "").trim(),
      driveRoot: String(GM_getValue(KEYS.driveRoot, "Brightspace") || "Brightspace").trim(),
      uploadFiles: Boolean(GM_getValue(KEYS.uploadFiles, true)),
      collapsed: Boolean(GM_getValue(KEYS.collapsed, false)),
    };
  }

  function saveConfig(partial) {
    if (Object.prototype.hasOwnProperty.call(partial, "url")) {
      GM_setValue(KEYS.url, String(partial.url || "").trim());
    }
    if (Object.prototype.hasOwnProperty.call(partial, "token")) {
      GM_setValue(KEYS.token, String(partial.token || "").trim());
    }
    if (Object.prototype.hasOwnProperty.call(partial, "driveRoot")) {
      const cleaned = sanitizeDriveSegment(partial.driveRoot || "Brightspace", "Brightspace");
      GM_setValue(KEYS.driveRoot, cleaned);
    }
    if (Object.prototype.hasOwnProperty.call(partial, "uploadFiles")) {
      GM_setValue(KEYS.uploadFiles, Boolean(partial.uploadFiles));
    }
    if (Object.prototype.hasOwnProperty.call(partial, "collapsed")) {
      GM_setValue(KEYS.collapsed, Boolean(partial.collapsed));
    }
  }

  function isValidBridgeUrl(rawUrl) {
    try {
      const parsed = new URL(String(rawUrl || "").trim());
      return parsed.protocol === "https:" && parsed.hostname === "script.google.com";
    } catch (_err) {
      return false;
    }
  }

  function sanitizeDriveSegment(value, fallback) {
    const cleaned = String(value || "")
      .replace(/\.\./g, "_")
      .replace(/[<>:"/\\|?*&^%$#]+/g, "_")
      .replace(/\s+/g, " ")
      .replace(/^[._\s]+|[._\s]+$/g, "")
      .slice(0, 96);
    return cleaned || fallback;
  }

  function sanitizeFilename(value, fallback) {
    const raw = String(value || "").split(/[\\/]/).pop() || "";
    const lastDot = raw.lastIndexOf(".");
    if (lastDot > 0 && lastDot < raw.length - 1) {
      const stem = sanitizeDriveSegment(raw.slice(0, lastDot), fallback);
      const ext = raw
        .slice(lastDot)
        .toLowerCase()
        .replace(/[^a-z0-9.]/g, "");
      return `${stem}${ext}`;
    }
    return sanitizeDriveSegment(raw, fallback);
  }

  function getFileExtension(urlOrName) {
    const clean = String(urlOrName || "").split("?")[0].split("#")[0];
    const base = clean.split("/").pop() || "";
    const dot = base.lastIndexOf(".");
    return dot >= 0 ? base.slice(dot).toLowerCase() : "";
  }

  function htmlToPlainText(rawHtml) {
    if (!rawHtml) {
      return "";
    }
    try {
      const parser = new DOMParser();
      const doc = parser.parseFromString(String(rawHtml), "text/html");
      return String(doc.body ? doc.body.textContent : "")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 4000);
    } catch (_err) {
      return String(rawHtml).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, 4000);
    }
  }

  function detectOrgUnitId() {
    const path = window.location.pathname || "";
    const patterns = [
      /\/d2l\/home\/(\d+)/i,
      /\/d2l\/le\/content\/(\d+)/i,
      /\/d2l\/le\/lessons\/(\d+)/i,
      /\/d2l\/lms\/news\/main\.d2l\?ou=(\d+)/i,
    ];
    for (const re of patterns) {
      const match = path.match(re);
      if (match) {
        return match[1];
      }
    }
    const params = new URLSearchParams(window.location.search || "");
    const ou = params.get("ou");
    if (ou && /^\d+$/.test(ou)) {
      return ou;
    }
    const fullMatch = window.location.href.match(/[?&]ou=(\d+)/i);
    return fullMatch ? fullMatch[1] : "";
  }

  function isExcludedAssessment(typeIdentifier, url, activityType, title) {
    const normType = String(typeIdentifier || "").trim().toLowerCase();
    if (EXCLUDED_TYPE_IDENTIFIERS.has(normType)) {
      return true;
    }
    if (activityType === 4) {
      return true;
    }
    const lowUrl = String(url || "").toLowerCase();
    const lowTitle = String(title || "").toLowerCase();
    if (lowUrl.includes("/d2l/lms/quizzing/") || lowUrl.includes("/d2l/lms/survey/")) {
      return true;
    }
    if (/[?&]type=(?:quiz|survey|exam)\b/i.test(lowUrl)) {
      return true;
    }
    if (LTI_ASSESSMENT_DOMAINS.some((domain) => lowUrl.includes(domain))) {
      return true;
    }
    const isLti = lowUrl.includes("/lti/") || normType === "ltilink" || normType === "lti";
    if (isLti && !LECTURE_MEDIA_RE.test(`${lowUrl} ${lowTitle}`)) {
      if (ASSESSMENT_KEYWORDS_RE.test(`${lowUrl} ${lowTitle}`)) {
        return true;
      }
    }
    return false;
  }

  function resolveAbsoluteUrl(rawUrl) {
    if (!rawUrl) {
      return "";
    }
    try {
      return new URL(rawUrl, window.location.origin).href;
    } catch (_err) {
      return String(rawUrl);
    }
  }

  function isSameOriginUrl(absUrl) {
    try {
      return new URL(absUrl).origin === window.location.origin;
    } catch (_err) {
      return false;
    }
  }

  function deriveCourseCode(orgUnitId, title, codeHint) {
    const candidates = [codeHint, title, document.title];
    for (const text of candidates) {
      const match = String(text || "").match(/\b([A-Z]{2,5}\s?-?\s?\d{3,5}[A-Z]?)\b/);
      if (match) {
        return sanitizeDriveSegment(match[1].replace(/\s+/g, ""), `COURSE_${orgUnitId}`);
      }
    }
    return sanitizeDriveSegment(codeHint || `COURSE_${orgUnitId}`, `COURSE_${orgUnitId}`);
  }

  async function fetchJsonWithFallback(paths) {
    for (const path of paths) {
      try {
        const res = await fetch(path, {
          method: "GET",
          credentials: "include",
          headers: { Accept: "application/json" },
        });
        const checked = await parseJsonResponseChecked(res, path);
        if (checked.authExpired) {
          const authErr = new Error(checked.error);
          authErr.authExpired = true;
          throw authErr;
        }
        if (!checked.ok) {
          continue;
        }
        return checked.data;
      } catch (err) {
        if (err && err.authExpired) {
          throw err;
        }
        // Try next API version or DOM fallback.
      }
    }
    return null;
  }

  async function fetchCourseMetadata(orgUnitId, lpVersions) {
    const versions = _uniqueVersions(lpVersions && lpVersions[0], lpVersions || VALENCE_FALLBACK_VERSIONS.lp);
    const enrollment = await fetchJsonWithFallback(
      versions.map((ver) => `/d2l/api/lp/${ver}/enrollments/myenrollments/${orgUnitId}`)
    );
    let title = "";
    let codeHint = "";
    if (enrollment && enrollment.OrgUnit) {
      title = String(enrollment.OrgUnit.Name || "").trim();
      codeHint = String(enrollment.OrgUnit.Code || "").trim();
    }
    if (!title) {
      const navLink = document.querySelector(".d2l-navigation-s-title-container a, .d2l-navigation-s-link");
      title = (navLink ? navLink.textContent : document.title || "").trim();
    }
    const courseCode = deriveCourseCode(orgUnitId, title, codeHint);
    const courseFolder = sanitizeDriveSegment(courseCode || title || `COURSE_${orgUnitId}`, `COURSE_${orgUnitId}`);
    return {
      org_unit_id: String(orgUnitId),
      course_code: courseCode,
      course_title: title || courseCode,
      course_folder: courseFolder,
      brightspace_url: `${window.location.origin}/d2l/home/${orgUnitId}`,
    };
  }

  function extractTopicsFromToc(tocData, orgUnitId) {
    const items = [];
    const deadlines = [];
    const seen = new Set();

    function walkModule(mod, parentPath) {
      if (!mod || typeof mod !== "object") {
        return;
      }
      const modTitle = String(mod.Title || mod.Name || "Module").trim();
      const currentPath = parentPath ? `${parentPath} / ${modTitle}` : modTitle;
      const topics = Array.isArray(mod.Topics) ? mod.Topics : [];
      for (const topic of topics) {
        const topicId = String(topic.TopicId || topic.Identifier || `${orgUnitId}_${items.length + 1}`);
        if (seen.has(topicId)) {
          continue;
        }
        seen.add(topicId);

        const title = String(topic.Title || topic.Name || `Topic ${topicId}`).trim();
        const typeId = String(topic.TypeIdentifier || "File").trim();
        const rawUrl = String(topic.Url || "");
        const absUrl = resolveAbsoluteUrl(rawUrl);
        const dueDate = topic.DueDate || topic.EndDate || null;
        const lastModified = topic.LastModifiedDate || null;
        const excluded = isExcludedAssessment(typeId, absUrl || rawUrl, topic.ActivityType, title);

        if (dueDate) {
          deadlines.push({
            id: `toc_${topicId}`,
            title: excluded ? `${title} [Assessment]` : title,
            due_date: String(dueDate),
            source: "toc",
            excluded_assessment: excluded,
          });
        }

        if (excluded) {
          items.push({
            topic_id: topicId,
            module_path: currentPath,
            title,
            type_identifier: typeId,
            status: "excluded_assessment",
            category: "excluded",
            original_filename: "",
            local_path: null,
            source_url: absUrl || rawUrl,
            sha256: null,
            last_modified: lastModified,
            due_date: dueDate,
            active_for_query: false,
            is_primary_source: false,
            drive_file_id: null,
            drive_synced_sha256: null,
            notes: "Excluded assessment or graded LTI link (metadata only).",
          });
          continue;
        }

        const ext = getFileExtension(rawUrl || title);
        const isVideo = VIDEO_EXTS.has(ext) || typeId.toLowerCase() === "contentservice";
        if (isVideo) {
          items.push({
            topic_id: topicId,
            module_path: currentPath,
            title,
            type_identifier: typeId,
            status: "external_link_logged",
            category: "videos",
            original_filename: sanitizeFilename(rawUrl || title, `video_${topicId}`),
            local_path: null,
            source_url: absUrl || rawUrl,
            sha256: null,
            last_modified: lastModified,
            due_date: dueDate,
            active_for_query: false,
            is_primary_source: false,
            drive_file_id: null,
            drive_synced_sha256: null,
            notes: "Video bookmarked as metadata only.",
          });
          continue;
        }

        const isDownloadableFile =
          Boolean(absUrl) &&
          isSameOriginUrl(absUrl) &&
          typeId.toLowerCase() === "file" &&
          DOWNLOADABLE_EXTS.has(ext);
        const origName = isDownloadableFile
          ? sanitizeFilename(decodeURIComponent(rawUrl.split("/").pop().split("?")[0]), `topic_${topicId}${ext}`)
          : "";

        items.push({
          topic_id: topicId,
          module_path: currentPath,
          title,
          type_identifier: typeId,
          status: isDownloadableFile ? "pending_upload" : "external_link_logged",
          category: isDownloadableFile ? "files" : "links",
          original_filename: origName,
          local_path: null,
          source_url: absUrl || rawUrl,
          sha256: null,
          last_modified: lastModified,
          due_date: dueDate,
          active_for_query: isDownloadableFile,
          is_primary_source: isDownloadableFile,
          drive_file_id: null,
          drive_synced_sha256: null,
          notes: "",
          _downloadable: isDownloadableFile,
        });
      }

      const subModules = Array.isArray(mod.Modules) ? mod.Modules : [];
      for (const child of subModules) {
        walkModule(child, currentPath);
      }
    }

    const modules = tocData && Array.isArray(tocData.Modules) ? tocData.Modules : [];
    for (const mod of modules) {
      walkModule(mod, "");
    }
    return { items, deadlines };
  }

  function extractTopicsFromDom(orgUnitId) {
    const items = [];
    const seenUrls = new Set();
    const anchors = document.querySelectorAll('a[href*="/content/enforced/"], a[href*="/d2l/le/content/"]');
    let counter = 1;
    for (const anchor of anchors) {
      const href = anchor.getAttribute("href") || "";
      const absUrl = resolveAbsoluteUrl(href);
      if (!absUrl || seenUrls.has(absUrl)) {
        continue;
      }
      seenUrls.add(absUrl);
      const title = String(anchor.textContent || "").trim() || `Topic ${counter}`;
      const topicId = `dom_${orgUnitId}_${counter}`;
      counter += 1;

      const excluded = isExcludedAssessment("File", absUrl, null, title);
      if (excluded) {
        items.push({
          topic_id: topicId,
          module_path: "DOM Scan",
          title,
          type_identifier: "Assessment",
          status: "excluded_assessment",
          category: "excluded",
          original_filename: "",
          local_path: null,
          source_url: absUrl,
          sha256: null,
          last_modified: null,
          due_date: null,
          active_for_query: false,
          is_primary_source: false,
          drive_file_id: null,
          drive_synced_sha256: null,
          notes: "Excluded assessment link detected in page DOM.",
        });
        continue;
      }

      const ext = getFileExtension(absUrl);
      const isDownloadable = isSameOriginUrl(absUrl) && absUrl.includes("/content/enforced/") && DOWNLOADABLE_EXTS.has(ext);
      const filename = isDownloadable
        ? sanitizeFilename(decodeURIComponent(absUrl.split("/").pop().split("?")[0]), `${topicId}${ext}`)
        : "";
      items.push({
        topic_id: topicId,
        module_path: "DOM Scan",
        title,
        type_identifier: isDownloadable ? "File" : "Link",
        status: isDownloadable ? "pending_upload" : "external_link_logged",
        category: isDownloadable ? "files" : "links",
        original_filename: filename,
        local_path: null,
        source_url: absUrl,
        sha256: null,
        last_modified: null,
        due_date: null,
        active_for_query: isDownloadable,
        is_primary_source: isDownloadable,
        drive_file_id: null,
        drive_synced_sha256: null,
        notes: "",
        _downloadable: isDownloadable,
      });
    }
    return items;
  }

  async function fetchAnnouncements(orgUnitId, leVersions) {
    const versions = _uniqueVersions(leVersions && leVersions[0], leVersions || VALENCE_FALLBACK_VERSIONS.le);
    const data = await fetchJsonWithFallback(
      versions.map((ver) => `/d2l/api/le/${ver}/${orgUnitId}/news/`)
    );
    if (Array.isArray(data)) {
      return data.slice(0, 25).map((item) => ({
        id: String(item.Id || ""),
        title: String(item.Title || "Announcement").trim(),
        body: htmlToPlainText(item.Body && (item.Body.Text || item.Body.Html)),
        published_at: item.StartDate || item.CreatedDate || null,
      }));
    }
    const domItems = [];
    const nodes = document.querySelectorAll(".d2l-datalist-item-content, .d2l-widget-content article");
    let idx = 1;
    for (const node of nodes) {
      const heading = node.querySelector("h2, h3, h4, a");
      const title = String(heading ? heading.textContent : "").trim();
      const body = String(node.textContent || "").replace(/\s+/g, " ").trim().slice(0, 1200);
      if (title) {
        domItems.push({ id: `dom_news_${idx}`, title, body, published_at: null });
        idx += 1;
      }
      if (domItems.length >= 10) {
        break;
      }
    }
    return domItems;
  }

  async function fetchCalendarDeadlines(orgUnitId, leVersions) {
    const now = new Date();
    const start = new Date(now.getTime() - 7 * 86400000).toISOString();
    const end = new Date(now.getTime() + 120 * 86400000).toISOString();
    const query = `orgUnitIdsCSV=${encodeURIComponent(orgUnitId)}&startDateTime=${encodeURIComponent(start)}&endDateTime=${encodeURIComponent(end)}`;
    const versions = _uniqueVersions(leVersions && leVersions[0], leVersions || VALENCE_FALLBACK_VERSIONS.le);
    const data = await fetchJsonWithFallback(
      versions.map((ver) => `/d2l/api/le/${ver}/calendar/events/myEvents/?${query}`)
    );
    const list = data && Array.isArray(data.Objects) ? data.Objects : Array.isArray(data) ? data : [];
    return list.slice(0, 50).map((evt) => ({
      id: String(evt.CalendarEventId || evt.Id || ""),
      title: String(evt.Title || "Course Event").trim(),
      due_date: evt.EndDateTime || evt.StartDateTime || null,
      source: "calendar",
      excluded_assessment: isExcludedAssessment("", String(evt.EventUrl || ""), null, String(evt.Title || "")),
    }));
  }

  async function computeSha256Hex(arrayBuffer) {
    const digest = await crypto.subtle.digest("SHA-256", arrayBuffer);
    const bytes = new Uint8Array(digest);
    let hex = "";
    for (let i = 0; i < bytes.length; i += 1) {
      hex += bytes[i].toString(16).padStart(2, "0");
    }
    return hex;
  }

  function arrayBufferToBase64(arrayBuffer) {
    const bytes = new Uint8Array(arrayBuffer);
    const chunkSize = 0x8000;
    const chunks = [];
    for (let offset = 0; offset < bytes.length; offset += chunkSize) {
      const slice = bytes.subarray(offset, offset + chunkSize);
      chunks.push(String.fromCharCode.apply(null, slice));
    }
    return btoa(chunks.join(""));
  }

  function postToBridge(config, payload) {
    return new Promise((resolve, reject) => {
      if (!isValidBridgeUrl(config.url)) {
        reject(new Error("Enter a valid https://script.google.com/ Web App URL in Bridge Settings."));
        return;
      }
      if (!config.token) {
        reject(new Error("Enter your BSS_BRIDGE_TOKEN in Bridge Settings."));
        return;
      }
      GM_xmlhttpRequest({
        method: "POST",
        url: config.url,
        headers: { "Content-Type": "application/json" },
        data: JSON.stringify({ ...payload, token: config.token }),
        timeout: 90000,
        onload(response) {
          let parsed = null;
          try {
            parsed = JSON.parse(response.responseText || "{}");
          } catch (_err) {
            reject(new Error(`Bridge returned non-JSON response (HTTP ${response.status}). Check Apps Script deployment access.`));
            return;
          }
          if (!parsed || parsed.ok !== true) {
            const errCode = parsed && parsed.error ? parsed.error : `http_${response.status}`;
            if (errCode === "unauthorized") {
              reject(new Error("Unauthorized: token does not match BSS_BRIDGE_TOKEN in Apps Script."));
              return;
            }
            if (errCode === "server_token_not_configured") {
              reject(new Error("Apps Script is missing BSS_BRIDGE_TOKEN in Project Settings -> Script Properties."));
              return;
            }
            reject(new Error(`Bridge error: ${errCode}`));
            return;
          }
          resolve(parsed);
        },
        onerror() {
          reject(new Error("Network request to Google Apps Script failed. Verify URL and connectivity."));
        },
        ontimeout() {
          reject(new Error("Request to Google Apps Script timed out. Try again or disable large files."));
        },
      });
    });
  }

  function stripInternalItemFields(item) {
    const clean = { ...item };
    delete clean._downloadable;
    return clean;
  }

  function createEl(tag, attrs, text) {
    const el = document.createElement(tag);
    if (attrs) {
      for (const [key, val] of Object.entries(attrs)) {
        if (val === undefined || val === null) {
          continue;
        }
        el.setAttribute(key, String(val));
      }
    }
    if (text !== undefined && text !== null) {
      el.textContent = String(text);
    }
    return el;
  }

  function buildUi() {
    const host = document.createElement("div");
    host.id = HOST_ID;
    const shadow = host.attachShadow({ mode: "open" });

    const style = document.createElement("style");
    style.textContent = [
      ":host { all: initial; font-family: system-ui, -apple-system, Segoe UI, sans-serif; color: #1f2328; }",
      ".pill-wrap { position: fixed; right: 14px; bottom: 14px; z-index: 2147483646; display: flex; align-items: center; gap: 6px; }",
      ".pill { min-height: 44px; min-width: 44px; padding: 0 14px; border: 1px solid #0f766e; border-radius: 999px; background: #1f2328; color: #ffffff; font-size: 13px; font-weight: 600; display: inline-flex; align-items: center; gap: 8px; cursor: pointer; box-shadow: 0 4px 14px rgba(0,0,0,0.28); }",
      ".pill-min { min-height: 44px; min-width: 44px; border: 1px solid #444c56; border-radius: 999px; background: #1f2328; color: #e6edf3; font-size: 15px; font-weight: 700; cursor: pointer; box-shadow: 0 4px 14px rgba(0,0,0,0.24); }",
      ".dot { width: 9px; height: 9px; border-radius: 50%; background: #14b8a6; flex-shrink: 0; }",
      ".backdrop { position: fixed; inset: 0; background: rgba(0,0,0,0.42); z-index: 2147483646; display: none; }",
      ".backdrop.open { display: block; }",
      ".drawer { position: fixed; right: 12px; bottom: 68px; left: 12px; max-width: 420px; margin-left: auto; max-height: 78vh; overflow-y: auto; z-index: 2147483647; background: #ffffff; color: #1f2328; border: 1px solid #d0d7de; border-radius: 14px; padding: 14px; box-shadow: 0 12px 32px rgba(0,0,0,0.3); display: none; }",
      ".drawer.open { display: block; }",
      ".head { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 10px; }",
      ".title { font-size: 15px; font-weight: 700; margin: 0; }",
      ".close { min-width: 40px; min-height: 40px; border: 1px solid #d0d7de; border-radius: 8px; background: #f6f8fa; color: #1f2328; font-size: 16px; cursor: pointer; }",
      ".course { font-size: 12px; color: #57606a; background: #f6f8fa; border: 1px solid #e1e6eb; border-radius: 8px; padding: 8px 10px; margin-bottom: 10px; }",
      ".row { display: flex; gap: 8px; margin-bottom: 10px; flex-wrap: wrap; }",
      ".btn { flex: 1 1 130px; min-height: 44px; padding: 0 12px; border-radius: 8px; border: 1px solid #0f766e; background: #0f766e; color: #ffffff; font-size: 13px; font-weight: 600; cursor: pointer; }",
      ".btn.secondary { background: #ffffff; color: #1f2328; border-color: #d0d7de; }",
      ".btn:disabled { opacity: 0.6; cursor: wait; }",
      ".check { display: flex; align-items: center; gap: 8px; font-size: 13px; margin-bottom: 10px; min-height: 36px; }",
      ".check input { width: 18px; height: 18px; }",
      "details { border: 1px solid #d0d7de; border-radius: 8px; padding: 8px 10px; margin-bottom: 10px; background: #fafbfc; }",
      "summary { font-size: 13px; font-weight: 600; cursor: pointer; min-height: 28px; display: flex; align-items: center; }",
      ".field { display: flex; flex-direction: column; gap: 4px; margin-top: 8px; }",
      ".field label { font-size: 12px; font-weight: 600; color: #24292f; }",
      ".field input { min-height: 40px; padding: 0 10px; border: 1px solid #c9d1d9; border-radius: 6px; font-size: 13px; background: #ffffff; color: #1f2328; }",
      ".token-row { display: flex; gap: 6px; }",
      ".token-row input { flex: 1 1 auto; min-width: 0; }",
      ".tiny-btn { min-height: 40px; padding: 0 10px; border: 1px solid #c9d1d9; border-radius: 6px; background: #ffffff; color: #1f2328; font-size: 12px; cursor: pointer; }",
      ".status { font-size: 12px; line-height: 1.45; padding: 8px 10px; border-radius: 8px; background: #f6f8fa; border: 1px solid #d0d7de; white-space: pre-wrap; word-break: break-word; }",
      ".status.ok { background: #ecfdf5; border-color: #6ee7b7; color: #065f46; }",
      ".status.err { background: #fef2f2; border-color: #fca5a5; color: #991b1b; }",
      ".status.busy { background: #eff6ff; border-color: #93c5fd; color: #1e40af; }",
      ".foot { margin-top: 8px; font-size: 11px; color: #57606a; }",
    ].join("\n");
    shadow.appendChild(style);

    const cfg = loadConfig();
    const orgUnitId = detectOrgUnitId();

    const backdrop = createEl("div", { class: "backdrop" });
    const pillWrap = createEl("div", { class: "pill-wrap" });
    const pillBtn = createEl(
      "button",
      {
        class: "pill",
        type: "button",
        "aria-expanded": "false",
        "aria-label": "Open Brightspace Drive Sync",
      },
      ""
    );
    const dot = createEl("span", { class: "dot" });
    const pillLabel = createEl("span", null, cfg.collapsed ? "BSS" : "BSS Sync");
    pillBtn.appendChild(dot);
    pillBtn.appendChild(pillLabel);

    const minBtn = createEl(
      "button",
      {
        class: "pill-min",
        type: "button",
        "aria-label": cfg.collapsed ? "Expand sync pill" : "Compact sync pill",
        title: cfg.collapsed ? "Expand" : "Compact",
      },
      cfg.collapsed ? "+" : "-"
    );
    pillWrap.appendChild(pillBtn);
    pillWrap.appendChild(minBtn);

    const drawer = createEl("section", {
      class: "drawer",
      role: "dialog",
      "aria-label": "Brightspace Drive Sync",
    });

    const head = createEl("div", { class: "head" });
    head.appendChild(createEl("h2", { class: "title" }, "BSS Drive Bridge"));
    const closeBtn = createEl("button", { class: "close", type: "button", "aria-label": "Close drawer" }, "x");
    head.appendChild(closeBtn);
    drawer.appendChild(head);

    const courseBanner = createEl(
      "div",
      { class: "course" },
      orgUnitId
        ? `Course detected: OrgUnit ${orgUnitId} (${document.title || "Brightspace"})`
        : "Open a Brightspace course page (/d2l/home/<id> or Content) to sync."
    );
    drawer.appendChild(courseBanner);

    const actionRow = createEl("div", { class: "row" });
    const syncBtn = createEl("button", { class: "btn", type: "button" }, "Sync to Drive");
    const pingBtn = createEl("button", { class: "btn secondary", type: "button" }, "Test Connection");
    actionRow.appendChild(syncBtn);
    actionRow.appendChild(pingBtn);
    drawer.appendChild(actionRow);

    const checkWrap = createEl("label", { class: "check" });
    const uploadCheckbox = createEl("input", { type: "checkbox" });
    uploadCheckbox.checked = cfg.uploadFiles;
    checkWrap.appendChild(uploadCheckbox);
    checkWrap.appendChild(createEl("span", null, "Include downloadable files (<= 20 MB each)"));
    drawer.appendChild(checkWrap);

    const details = createEl("details");
    if (!cfg.url || !cfg.token) {
      details.setAttribute("open", "");
    }
    details.appendChild(createEl("summary", null, "Bridge Settings"));

    const urlField = createEl("div", { class: "field" });
    urlField.appendChild(createEl("label", { for: "bss-url" }, "Apps Script Web App URL"));
    const urlInput = createEl("input", {
      id: "bss-url",
      type: "url",
      placeholder: "https://script.google.com/macros/s/.../exec",
      autocomplete: "off",
    });
    urlInput.value = cfg.url;
    urlField.appendChild(urlInput);
    details.appendChild(urlField);

    const tokenField = createEl("div", { class: "field" });
    tokenField.appendChild(createEl("label", { for: "bss-token" }, "Shared Secret Token (BSS_BRIDGE_TOKEN)"));
    const tokenRow = createEl("div", { class: "token-row" });
    const tokenInput = createEl("input", {
      id: "bss-token",
      type: "password",
      placeholder: "Paste your Script Properties token",
      autocomplete: "off",
    });
    tokenInput.value = cfg.token;
    const toggleTokBtn = createEl("button", { class: "tiny-btn", type: "button" }, "Show");
    tokenRow.appendChild(tokenInput);
    tokenRow.appendChild(toggleTokBtn);
    tokenField.appendChild(tokenRow);
    details.appendChild(tokenField);

    const rootField = createEl("div", { class: "field" });
    rootField.appendChild(createEl("label", { for: "bss-root" }, "Google Drive Root Folder"));
    const rootInput = createEl("input", {
      id: "bss-root",
      type: "text",
      placeholder: "Brightspace",
      autocomplete: "off",
    });
    rootInput.value = cfg.driveRoot;
    rootField.appendChild(rootInput);
    details.appendChild(rootField);

    const saveRow = createEl("div", { class: "row", style: "margin-top: 10px; margin-bottom: 0;" });
    const saveBtn = createEl("button", { class: "btn secondary", type: "button" }, "Save Settings");
    saveRow.appendChild(saveBtn);
    details.appendChild(saveRow);
    drawer.appendChild(details);

    const statusBox = createEl("div", { class: "status", role: "status", "aria-live": "polite" }, "Ready.");
    drawer.appendChild(statusBox);
    drawer.appendChild(
      createEl(
        "div",
        { class: "foot" },
        `v${BRIDGE_VERSION} | Graded quizzes, exams, surveys, and LTI assessments are excluded.`
      )
    );

    shadow.appendChild(backdrop);
    shadow.appendChild(drawer);
    shadow.appendChild(pillWrap);
    document.documentElement.appendChild(host);

    let busy = false;
    let isOpen = false;

    function setStatus(message, kind) {
      statusBox.textContent = message;
      statusBox.className = kind ? `status ${kind}` : "status";
    }

    function setBusy(state) {
      busy = state;
      syncBtn.disabled = state;
      pingBtn.disabled = state;
      saveBtn.disabled = state;
    }

    function setDrawerOpen(open) {
      isOpen = Boolean(open);
      drawer.classList.toggle("open", isOpen);
      backdrop.classList.toggle("open", isOpen);
      pillBtn.setAttribute("aria-expanded", String(isOpen));
    }

    function saveSettingsFromForm() {
      const nextUrl = urlInput.value.trim();
      const nextToken = tokenInput.value.trim();
      const nextRoot = sanitizeDriveSegment(rootInput.value.trim() || "Brightspace", "Brightspace");
      if (nextUrl && !isValidBridgeUrl(nextUrl)) {
        setStatus("URL must start with https://script.google.com/", "err");
        return false;
      }
      rootInput.value = nextRoot;
      saveConfig({
        url: nextUrl,
        token: nextToken,
        driveRoot: nextRoot,
        uploadFiles: uploadCheckbox.checked,
      });
      setStatus("Settings saved locally in Tampermonkey storage.", "ok");
      return true;
    }

    async function runPing() {
      if (busy) {
        return;
      }
      if (!saveSettingsFromForm()) {
        return;
      }
      const latest = loadConfig();
      setBusy(true);
      setStatus("Testing connection to Apps Script...", "busy");
      try {
        const res = await postToBridge(latest, { action: "ping" });
        setStatus(`Connected to Apps Script bridge v${res.version || BRIDGE_VERSION}.`, "ok");
      } catch (err) {
        setStatus(err.message || String(err), "err");
      } finally {
        setBusy(false);
      }
    }

    async function runSync() {
      if (busy) {
        return;
      }
      if (!orgUnitId) {
        setStatus("Open a Brightspace course page (/d2l/home/<id> or Content) first.", "err");
        return;
      }
      if (!saveSettingsFromForm()) {
        return;
      }
      const latest = loadConfig();
      if (!latest.url || !latest.token) {
        details.setAttribute("open", "");
        setStatus("Enter your Apps Script Web App URL and BSS_BRIDGE_TOKEN first.", "err");
        return;
      }

      setBusy(true);
      const warnings = [];
      try {
        setStatus("Checking Brightspace API versions...", "busy");
        const versionInfo = await probeValenceVersions(window.location.origin);
        if (versionInfo.authExpired) {
          throw new Error(versionInfo.error || "Session expired. Re-login to Brightspace and try again.");
        }
        if (versionInfo.warning) {
          warnings.push(versionInfo.warning);
        }
        const lpCandidates = versionInfo.candidates && versionInfo.candidates.lp
          ? _uniqueVersions(versionInfo.lp, versionInfo.candidates.lp)
          : VALENCE_FALLBACK_VERSIONS.lp;
        const leCandidates = versionInfo.candidates && versionInfo.candidates.le
          ? _uniqueVersions(versionInfo.le, versionInfo.candidates.le)
          : VALENCE_FALLBACK_VERSIONS.le;

        setStatus("Reading course metadata, announcements, deadlines, and TOC...", "busy");
        const [course, tocData, announcements, calDeadlines] = await Promise.all([
          fetchCourseMetadata(orgUnitId, lpCandidates),
          fetchJsonWithFallback(
            leCandidates.map((ver) => `/d2l/api/le/${ver}/${orgUnitId}/content/toc`)
          ),
          fetchAnnouncements(orgUnitId, leCandidates),
          fetchCalendarDeadlines(orgUnitId, leCandidates),
        ]);

        let rawItems = [];
        let tocDeadlines = [];
        if (tocData && Array.isArray(tocData.Modules)) {
          const parsed = extractTopicsFromToc(tocData, orgUnitId);
          rawItems = parsed.items;
          tocDeadlines = parsed.deadlines;
        } else {
          rawItems = extractTopicsFromDom(orgUnitId);
          if (rawItems.length === 0) {
            warnings.push("TOC API unavailable; open Content page once to scan links.");
          }
        }

        const deadlines = [...tocDeadlines, ...calDeadlines];
        const snapshotRes = await postToBridge(latest, {
          action: "sync_snapshot",
          drive_root: latest.driveRoot,
          course,
          announcements,
          deadlines,
          items: rawItems.map(stripInternalItemFields),
          skipped_warnings: warnings,
        });

        const existingHashes = snapshotRes.existing_hashes || {};
        let uploaded = 0;
        let skippedUnchanged = 0;
        let skippedOversized = 0;
        let failedFiles = 0;

        if (latest.uploadFiles) {
          const downloadable = rawItems.filter((item) => item._downloadable && item.source_url);
          for (let i = 0; i < downloadable.length; i += 1) {
            const item = downloadable[i];
            const label = item.original_filename || item.title;
            setStatus(
              `Checking file ${i + 1}/${downloadable.length}: ${label}`,
              "busy"
            );
            try {
              const fileRes = await fetch(item.source_url, {
                method: "GET",
                credentials: "include",
              });
              if (!fileRes.ok) {
                failedFiles += 1;
                warnings.push(`Skipped ${label}: HTTP ${fileRes.status}`);
                continue;
              }
              const ct = String(fileRes.headers.get("content-type") || "").toLowerCase();
              const ext = getFileExtension(label);
              if (ct.includes("text/html") && ext !== ".html" && ext !== ".htm") {
                failedFiles += 1;
                warnings.push(`Skipped ${label}: login redirect or view-only HTML response.`);
                continue;
              }
              const contentLen = Number(fileRes.headers.get("content-length") || "0");
              if (contentLen > MAX_FILE_BYTES) {
                skippedOversized += 1;
                warnings.push(`Skipped ${label}: exceeds 20 MB limit.`);
                continue;
              }
              const buffer = await fileRes.arrayBuffer();
              if (buffer.byteLength > MAX_FILE_BYTES) {
                skippedOversized += 1;
                warnings.push(`Skipped ${label}: ${(buffer.byteLength / (1024 * 1024)).toFixed(1)} MB exceeds 20 MB limit.`);
                continue;
              }
              if (buffer.byteLength === 0) {
                failedFiles += 1;
                warnings.push(`Skipped ${label}: empty file response.`);
                continue;
              }

              const sha256 = await computeSha256Hex(buffer);
              if (
                existingHashes[item.topic_id] === sha256 ||
                existingHashes[item.original_filename] === sha256
              ) {
                skippedUnchanged += 1;
                continue;
              }

              const contentBase64 = arrayBufferToBase64(buffer);
              const uploadRes = await postToBridge(latest, {
                action: "upload_file",
                drive_root: latest.driveRoot,
                course_folder: course.course_folder,
                course_code: course.course_code,
                topic_id: item.topic_id,
                filename: item.original_filename,
                mime_type: ct.split(";")[0].trim() || "application/octet-stream",
                sha256,
                content_base64: contentBase64,
              });
              if (uploadRes.status === "skipped_unchanged") {
                skippedUnchanged += 1;
              } else {
                uploaded += 1;
              }
            } catch (fileErr) {
              failedFiles += 1;
              warnings.push(`Skipped ${label}: ${fileErr.message || String(fileErr)}`);
            }
          }
        }

        const lines = [
          `Synced ${rawItems.length} items, ${announcements.length} announcements, ${deadlines.length} deadlines to ${latest.driveRoot}/${course.course_folder}/`,
          `Files: ${uploaded} uploaded, ${skippedUnchanged} skipped unchanged, ${skippedOversized} skipped (>20 MB), ${failedFiles} warnings.`,
        ];
        if (warnings.length > 0) {
          lines.push(`Warnings (showing up to 4):\n- ${warnings.slice(0, 4).join("\n- ")}`);
        }
        setStatus(lines.join("\n"), failedFiles > 0 ? "busy" : "ok");
      } catch (err) {
        setStatus(err.message || String(err), "err");
      } finally {
        setBusy(false);
      }
    }

    pillBtn.addEventListener("click", () => setDrawerOpen(!isOpen));
    closeBtn.addEventListener("click", () => setDrawerOpen(false));
    backdrop.addEventListener("click", () => setDrawerOpen(false));
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && isOpen) {
        setDrawerOpen(false);
      }
    });

    minBtn.addEventListener("click", () => {
      const nextCollapsed = pillLabel.textContent !== "BSS";
      pillLabel.textContent = nextCollapsed ? "BSS" : "BSS Sync";
      minBtn.textContent = nextCollapsed ? "+" : "-";
      minBtn.setAttribute("aria-label", nextCollapsed ? "Expand sync pill" : "Compact sync pill");
      minBtn.setAttribute("title", nextCollapsed ? "Expand" : "Compact");
      saveConfig({ collapsed: nextCollapsed });
    });

    toggleTokBtn.addEventListener("click", () => {
      const show = tokenInput.type === "password";
      tokenInput.type = show ? "text" : "password";
      toggleTokBtn.textContent = show ? "Hide" : "Show";
    });

    uploadCheckbox.addEventListener("change", () => {
      saveConfig({ uploadFiles: uploadCheckbox.checked });
    });

    saveBtn.addEventListener("click", () => saveSettingsFromForm());
    pingBtn.addEventListener("click", () => runPing());
    syncBtn.addEventListener("click", () => runSync());

    if (typeof GM_registerMenuCommand === "function") {
      GM_registerMenuCommand("Open Brightspace Drive Sync Drawer", () => setDrawerOpen(true));
      GM_registerMenuCommand("Sync Current Brightspace Course", () => {
        setDrawerOpen(true);
        runSync();
      });
    }
  }

  buildUi();
})();
