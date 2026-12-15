/* NexTR Ana Portal (nextr.tr) — 3-Kademeli Hibrit Cloudflare Tunnel (api.nextr.tr -> 127.0.0.1:5000 -> Snapshot) & Sudeloji (:5055) Yapılandırması */
(function (global) {
  "use strict";

  var LS_API = "nx_odyoloji_api_url";
  var LS_PORTAL_API = "nx_lokal_sunucu_url";
  var TUNNEL_CANDIDATES = [
    "https://odyoloji-api.nextr.tr",
    "http://127.0.0.1:5055"
  ];

  function isLocalHost() {
    try {
      var h = String((global.location && global.location.hostname) || "").toLowerCase();
      return h === "127.0.0.1" || h === "localhost" || h === "::1";
    } catch (_) {
      return false;
    }
  }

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

  function portalCandidatesOrdered() {
    var localMi = isLocalHost();
    var varsayilan = localMi
      ? ["http://127.0.0.1:5000", "https://api.nextr.tr"]
      : ["https://api.nextr.tr", "http://127.0.0.1:5000"];
    var out = [];
    var seen = {};
    function ekle(u) {
      var n = normalizeOrigin(u, false);
      if (n && !seen[n]) {
        // Sudeloji :5055 URL'sini Portal :5000 listesine karistirma
        if (n.indexOf("odyoloji-api.nextr.tr") !== -1 || n.indexOf(":5055") !== -1) return;
        seen[n] = true;
        out.push(n);
      }
    }
    try {
      var savedP = normalizeOrigin(global.localStorage.getItem(LS_PORTAL_API), false);
      // Dis agda / mobilde yanlis kalmis 127.0.0.1 kaydini api.nextr.tr'nin onune gecirme
      if (savedP && (localMi || savedP.indexOf("https://") === 0)) {
        ekle(savedP);
      }
    } catch (_) {}
    for (var i = 0; i < varsayilan.length; i++) ekle(varsayilan[i]);
    return out;
  }

  var saved = "";
  try {
    var savedRaw = global.localStorage.getItem(LS_API);
    saved = normalizeOrigin(savedRaw, false);
    if (savedRaw && !saved) global.localStorage.removeItem(LS_API);
  } catch (_) {}

  var portalCands = portalCandidatesOrdered();
  var cfg = {
    API_BASE_URL: saved || "https://odyoloji-api.nextr.tr",
    TUNNEL_CANDIDATES: TUNNEL_CANDIDATES,
    API_BASE: portalCands[0] || "https://api.nextr.tr",
    PORTAL_API_BASE: portalCands[0] || "https://api.nextr.tr",
    PORTAL_API_CANDIDATES: portalCands,
    PORTAL_CONNECTED: false,
    PORTAL_ACTIVE_URL: "",
    SITE_DOMAIN: (global.location && global.location.hostname) || "nextr.tr",
    AUTO_DETECT: true,
    HEALTH_PATH: "/api/health",
    TIMEOUT_MS: 2400,
    PREVIEW_MODE: !saved,
    CONNECTED: false,
    ACTIVE_URL: saved || "",
    LAST_CHECK_UTC: "",
    VERSION: "v2026.12.48"
  };

  function probeHealth(baseUrl, timeoutMs) {
    if (typeof global.fetch !== "function" || !baseUrl) return Promise.resolve(false);
    var ctrl = typeof global.AbortController === "function" ? new global.AbortController() : null;
    var tid = ctrl ? global.setTimeout(function () { try { ctrl.abort(); } catch (_) {} }, timeoutMs || 2400) : null;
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

  function detectPortalApi() {
    var list = portalCandidatesOrdered();
    function dene(idx) {
      if (idx >= list.length) {
        cfg.PORTAL_CONNECTED = false;
        cfg.PORTAL_ACTIVE_URL = "";
        try { global.dispatchEvent(new CustomEvent("nx-portal-api-durum", { detail: { connected: false, url: "" } })); } catch (_) {}
        return Promise.resolve({ connected: false, url: "" });
      }
      var cand = list[idx];
      return probeHealth(cand, cfg.TIMEOUT_MS).then(function (ok) {
        if (ok) {
          cfg.PORTAL_API_BASE = cand;
          cfg.API_BASE = cand;
          cfg.PORTAL_CONNECTED = true;
          cfg.PORTAL_ACTIVE_URL = cand;
          try { global.dispatchEvent(new CustomEvent("nx-portal-api-durum", { detail: { connected: true, url: cand } })); } catch (_) {}
          return { connected: true, url: cand };
        }
        return dene(idx + 1);
      });
    }
    return dene(0);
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

  function fetchPortalApi(path, opts, timeoutMs) {
    var list = portalCandidatesOrdered();
    var p = String(path || "");
    if (p && p.charAt(0) !== "/") p = "/" + p;
    var i = 0;
    function next() {
      if (i >= list.length) return Promise.reject(new Error("API_OFFLINE"));
      var base = list[i++];
      var ctrl = typeof global.AbortController === "function" ? new global.AbortController() : null;
      var tid = ctrl ? global.setTimeout(function () { try { ctrl.abort(); } catch (_) {} }, timeoutMs || 3200) : null;
      var fOpts = Object.assign({ credentials: "include" }, opts || {});
      if (ctrl && !fOpts.signal) fOpts.signal = ctrl.signal;
      return global.fetch(base + p, fOpts).then(function (r) {
        if (tid) global.clearTimeout(tid);
        if (r && r.ok) {
          cfg.PORTAL_API_BASE = base;
          cfg.API_BASE = base;
          cfg.PORTAL_CONNECTED = true;
          cfg.PORTAL_ACTIVE_URL = base;
          return { response: r, base: base, url: base + p };
        }
        return next();
      }).catch(function () {
        if (tid) global.clearTimeout(tid);
        return next();
      });
    }
    return next();
  }

  cfg.detectActiveTunnel = detectActiveTunnel;
  cfg.detectPortalApi = detectPortalApi;
  cfg.getPortalApiCandidates = portalCandidatesOrdered;
  cfg.fetchPortalApi = fetchPortalApi;
  global.NEXTR_CONFIG = cfg;
  global.NexTRApiRouter = {
    isLocal: isLocalHost,
    getCandidates: portalCandidatesOrdered,
    getBase: function () { return cfg.PORTAL_ACTIVE_URL || cfg.PORTAL_API_BASE || portalCandidatesOrdered()[0]; },
    fetchApi: fetchPortalApi
  };
  if (cfg.AUTO_DETECT) {
    global.setTimeout(detectPortalApi, 90);
    global.setTimeout(detectActiveTunnel, 140);
  }
})(window);
