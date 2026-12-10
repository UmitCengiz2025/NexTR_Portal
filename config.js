/* NexTR Ana Portal (nextr.tr) — Merkezi Hibrit Cloudflare Tunnel & Yerel API Bağlantı Yapılandırması */
(function (global) {
  "use strict";

  var LS_API = "nx_odyoloji_api_url";
  var TUNNEL_CANDIDATES = [
    "https://odyoloji-api.nextr.tr",
    "http://127.0.0.1:5055"
  ];

  function normalizeOrigin(raw, allowEphemeral) {
    try {
      var u = new URL(String(raw || "").trim());
      var h = u.hostname.toLowerCase();
      if (u.protocol === "https:" && (h === "nextr.tr" || h.endsWith(".nextr.tr") || (allowEphemeral && h.endsWith(".trycloudflare.com")))) {
        return u.origin;
      }
      if (u.protocol === "http:" && (h === "127.0.0.1" || h === "localhost") && (u.port === "5055" || u.port === "5000")) {
        return u.origin;
      }
    } catch (_) {}
    return "";
  }

  var saved = "";
  try {
    var savedRaw = global.localStorage.getItem(LS_API);
    saved = normalizeOrigin(savedRaw, false);
    if (savedRaw && !saved) global.localStorage.removeItem(LS_API);
  } catch (_) {}

  var cfg = {
    API_BASE_URL: saved || "https://odyoloji-api.nextr.tr",
    TUNNEL_CANDIDATES: TUNNEL_CANDIDATES,
    SITE_DOMAIN: (global.location && global.location.hostname) || "nextr.tr",
    AUTO_DETECT: true,
    HEALTH_PATH: "/api/health",
    TIMEOUT_MS: 2200,
    PREVIEW_MODE: !saved,
    CONNECTED: false,
    ACTIVE_URL: saved || "",
    LAST_CHECK_UTC: "",
    VERSION: "v2026.12.33"
  };

  function probeHealth(baseUrl, timeoutMs) {
    if (typeof global.fetch !== "function" || !baseUrl) return Promise.resolve(false);
    var ctrl = typeof global.AbortController === "function" ? new global.AbortController() : null;
    var tid = ctrl ? global.setTimeout(function () { try { ctrl.abort(); } catch (_) {} }, timeoutMs || 2200) : null;
    return global.fetch(baseUrl.replace(/\/+$/, "") + cfg.HEALTH_PATH, {
      method: "GET",
      mode: "cors",
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (r) {
      if (tid) global.clearTimeout(tid);
      return Boolean(r && r.ok);
    }).catch(function () {
      if (tid) global.clearTimeout(tid);
      return false;
    });
  }

  function detectActiveTunnel() {
    var list = [];
    var seen = {};
    function add(u) {
      var n = normalizeOrigin(u, false);
      if (n && !seen[n]) { seen[n] = true; list.push(n); }
    }
    add(saved);
    add(cfg.API_BASE_URL);
    for (var i = 0; i < cfg.TUNNEL_CANDIDATES.length; i++) add(cfg.TUNNEL_CANDIDATES[i]);

    function tryNext(idx) {
      if (idx >= list.length) {
        cfg.CONNECTED = false;
        cfg.PREVIEW_MODE = true;
        cfg.ACTIVE_URL = "";
        cfg.LAST_CHECK_UTC = new Date().toISOString();
        try { global.dispatchEvent(new CustomEvent("nx-api-durum", { detail: { connected: false, url: "" } })); } catch (_) {}
        return Promise.resolve({ connected: false, url: "" });
      }
      var cand = list[idx];
      return probeHealth(cand, cfg.TIMEOUT_MS).then(function (ok) {
        if (ok) {
          cfg.API_BASE_URL = cand;
          cfg.CONNECTED = true;
          cfg.PREVIEW_MODE = false;
          cfg.ACTIVE_URL = cand;
          cfg.LAST_CHECK_UTC = new Date().toISOString();
          global.SUDELOJI_API_BASE = cand;
          try { global.localStorage.setItem(LS_API, cand); } catch (_) {}
          try { global.dispatchEvent(new CustomEvent("nx-api-durum", { detail: { connected: true, url: cand } })); } catch (_) {}
          return { connected: true, url: cand };
        }
        return tryNext(idx + 1);
      });
    }
    return tryNext(0);
  }

  cfg.detectActiveTunnel = detectActiveTunnel;
  global.NEXTR_CONFIG = cfg;
  if (cfg.AUTO_DETECT) {
    global.setTimeout(detectActiveTunnel, 120);
  }
})(window);
