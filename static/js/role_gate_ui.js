/* NexTR / Sudeloji Rol Bazlı Ekran İzolasyonu & Oturum Kapısı (role_gate_ui.js) */
(function (global) {
  "use strict";
  if (global.__nxRoleGateYuklendi) return;
  global.__nxRoleGateYuklendi = true;

  var SESSION_LS = "sud_auth_session_token";
  var HES_LS = "sud_hes_v1";
  var ADMIN_PIN_SS = "sudeloji_admin_pin";
  var DURUM_LS = "nx_auth_me_cache";
  var REMEMBER_LS = "nx_auth_remember_me";
  var KOTA_ROLLER = { admin: 1, akademi_yoneticisi: 1, klinik_yoneticisi: 1, akademisyen: 1 };

  var sonDurum = {
    authenticated: false,
    member_id: "",
    role: "misafir",
    is_admin: false,
    full_name: "Misafir",
    device_hes: "",
    modules: [],
    allowed_sections: ["cihazlar", "tanitim", "uyelik"]
  };

  function adminGizlemeStiliEkle() {
    if (document.getElementById("nx-role-gate-css")) return;
    var st = document.createElement("style");
    st.id = "nx-role-gate-css";
    st.textContent =
      'html:not([data-nx-admin="1"]) [data-admin-only="1"],' +
      'html:not([data-nx-admin="1"]) a[href="/admin"],' +
      'html:not([data-nx-admin="1"]) a[href^="/admin/"],' +
      'html:not([data-nx-admin="1"]) #nxAdminBtn { display: none !important; }' +
      'html:not([data-nx-kota="1"]) [data-quota-only="1"] { display: none !important; }';
    (document.head || document.documentElement).appendChild(st);
  }
  adminGizlemeStiliEkle();

  function apiTabanBul() {
    var ham = "";
    try {
      ham = global.SUDELOJI_API_BASE || global.NexTR_API_BASE || global.localStorage.getItem("nx_odyoloji_api_url") || "";
    } catch (_) {}
    if (!ham && global.location) {
      var h = String(global.location.hostname || "").toLowerCase();
      var p = String(global.location.port || "");
      if ((h === "127.0.0.1" || h === "localhost") && (p === "5055" || p === "5000")) {
        ham = global.location.origin;
      }
    }
    if (!ham) ham = "https://odyoloji-api.nextr.tr";
    return String(ham).replace(/\/+$/, "");
  }

  function tokenOku() {
    try {
      var lt = String(global.localStorage.getItem(SESSION_LS) || "").trim();
      if (lt) return lt;
    } catch (_) {}
    try {
      return String(global.sessionStorage.getItem(SESSION_LS) || "").trim();
    } catch (_) { return ""; }
  }

  function beniHatirlaDurumu() {
    try { return global.localStorage.getItem(REMEMBER_LS) !== "0"; } catch (_) { return true; }
  }

  function oturumSakla(token, rememberMe) {
    var tok = String(token || "").trim();
    var hatirla = (rememberMe !== false);
    try {
      global.localStorage.setItem(REMEMBER_LS, hatirla ? "1" : "0");
    } catch (_) {}
    if (!tok) return;
    if (hatirla) {
      try { global.localStorage.setItem(SESSION_LS, tok); } catch (_) {}
      try { global.sessionStorage.removeItem(SESSION_LS); } catch (_) {}
    } else {
      try { global.sessionStorage.setItem(SESSION_LS, tok); } catch (_) {}
      try { global.localStorage.removeItem(SESSION_LS); } catch (_) {}
    }
  }

  function hesOku() {
    try {
      return String(global.localStorage.getItem(HES_LS) || global.localStorage.getItem("sud_device_hes") || "").trim().toUpperCase();
    } catch (_) { return ""; }
  }

  function pinOku() {
    try { return String(global.sessionStorage.getItem(ADMIN_PIN_SS) || "").trim(); } catch (_) { return ""; }
  }

  function oturumBasliklari(ek) {
    var h = Object.assign({}, ek || {});
    var t = tokenOku();
    var hes = hesOku();
    var pin = pinOku();
    if (t) h["X-Sudeloji-Session"] = t;
    if (hes) h["X-Device-HES"] = hes;
    if (pin) h["X-Sudeloji-Admin-Pin"] = pin;
    return h;
  }

  function domIzolasyonuUygula(durum) {
    var d = durum || sonDurum;
    var rol = String(d.role || "misafir").toLowerCase();
    var adminMi = Boolean(d.authenticated && (d.is_admin || rol === "admin"));
    var kotaMi = Boolean(d.authenticated && KOTA_ROLLER[rol]);

    if (document.documentElement) {
      document.documentElement.setAttribute("data-nx-role", rol);
      document.documentElement.setAttribute("data-nx-admin", adminMi ? "1" : "0");
      document.documentElement.setAttribute("data-nx-kota", kotaMi ? "1" : "0");
    }

    var adminEl = document.querySelectorAll('[data-admin-only="1"], a[href="/admin"], a[href^="/admin/"], #nxAdminBtn');
    for (var i = 0; i < adminEl.length; i++) {
      if (adminMi) {
        adminEl[i].removeAttribute("hidden");
        if (adminEl[i].style.display === "none") adminEl[i].style.display = "";
      } else {
        adminEl[i].setAttribute("hidden", "");
        adminEl[i].style.display = "none";
      }
    }

    var kotaEl = document.querySelectorAll('[data-quota-only="1"]');
    for (var k = 0; k < kotaEl.length; k++) {
      if (kotaMi) {
        kotaEl[k].removeAttribute("hidden");
        if (kotaEl[k].style.display === "none") kotaEl[k].style.display = "";
      } else {
        kotaEl[k].setAttribute("hidden", "");
        kotaEl[k].style.display = "none";
      }
    }

    var rolEl = document.querySelectorAll("[data-allowed-roles]");
    for (var r = 0; r < rolEl.length; r++) {
      var izin = String(rolEl[r].getAttribute("data-allowed-roles") || "").toLowerCase().split(/[\s,]+/).filter(Boolean);
      var uygun = !izin.length || izin.indexOf(rol) !== -1 || (adminMi && izin.indexOf("admin") !== -1);
      if (uygun) {
        rolEl[r].removeAttribute("hidden");
        if (rolEl[r].style.display === "none") rolEl[r].style.display = "";
      } else {
        rolEl[r].setAttribute("hidden", "");
        rolEl[r].style.display = "none";
      }
    }

    var mods = Array.isArray(d.modules) ? d.modules : [];
    var modEl = document.querySelectorAll("[data-required-module]");
    for (var m = 0; m < modEl.length; m++) {
      var reqMod = String(modEl[m].getAttribute("data-required-module") || "").trim();
      var okMod = adminMi || !reqMod || mods.indexOf(reqMod) !== -1;
      if (okMod) {
        modEl[m].removeAttribute("hidden");
      } else {
        modEl[m].setAttribute("hidden", "");
        modEl[m].style.display = "none";
      }
    }
  }

  function sayfaErisimLogla(durum) {
    if (!durum || !durum.authenticated || typeof global.fetch !== "function") return;
    if (global.__nxSonLogYol === global.location.pathname) return;
    global.__nxSonLogYol = global.location.pathname;
    global.fetch(apiTabanBul() + "/api/auth/page-access", {
      method: "POST",
      credentials: "include",
      headers: oturumBasliklari({ "Content-Type": "application/json" }),
      body: JSON.stringify({ path: global.location.pathname || "/" })
    }).catch(function () {});
  }

  function yenile() {
    try {
      var cached = global.localStorage.getItem(DURUM_LS);
      if (cached) {
        var cp = JSON.parse(cached);
        if (cp && cp.role) {
          sonDurum = cp;
          domIzolasyonuUygula(sonDurum);
          try { global.dispatchEvent(new CustomEvent("nx-role-guncellendi", { detail: sonDurum })); } catch (_) {}
        }
      }
    } catch (_) {}

    if (typeof global.fetch !== "function") {
      domIzolasyonuUygula(sonDurum);
      return Promise.resolve(sonDurum);
    }

    return global.fetch(apiTabanBul() + "/api/auth/me", {
      method: "GET",
      credentials: "include",
      headers: oturumBasliklari()
    }).then(function (r) {
      if (!r || !r.ok) return null;
      return r.json();
    }).then(function (data) {
      if (data && data.role) {
        sonDurum = data;
        try { global.localStorage.setItem(DURUM_LS, JSON.stringify(data)); } catch (_) {}
        if (!data.authenticated && tokenOku()) {
          try { global.localStorage.removeItem(SESSION_LS); } catch (_) {}
          try { global.sessionStorage.removeItem(SESSION_LS); } catch (_) {}
        }
      }
      domIzolasyonuUygula(sonDurum);
      sayfaErisimLogla(sonDurum);
      try { global.dispatchEvent(new CustomEvent("nx-role-guncellendi", { detail: sonDurum })); } catch (_) {}
      return sonDurum;
    }).catch(function () {
      domIzolasyonuUygula(sonDurum);
      return sonDurum;
    });
  }

  function cikisYap() {
    var hdrs = oturumBasliklari({ "Content-Type": "application/json" });
    try {
      global.localStorage.removeItem(SESSION_LS);
      global.sessionStorage.removeItem(SESSION_LS);
      global.localStorage.removeItem(DURUM_LS);
      global.sessionStorage.removeItem(ADMIN_PIN_SS);
    } catch (_) {}
    sonDurum = { authenticated: false, member_id: "", role: "misafir", is_admin: false, full_name: "Misafir", device_hes: "", modules: [] };
    domIzolasyonuUygula(sonDurum);
    try { global.dispatchEvent(new CustomEvent("nx-role-guncellendi", { detail: sonDurum })); } catch (_) {}
    if (typeof global.fetch !== "function") return Promise.resolve(true);
    return global.fetch(apiTabanBul() + "/api/auth/logout", {
      method: "POST",
      credentials: "include",
      headers: hdrs
    }).then(function () {
      try { global.dispatchEvent(new CustomEvent("nx-role-guncellendi", { detail: sonDurum })); } catch (_) {}
      return true;
    }).catch(function () { return true; });
  }

  function beniUnut() {
    var hdrs = oturumBasliklari({ "Content-Type": "application/json" });
    var hes = hesOku();
    try {
      global.localStorage.removeItem(SESSION_LS);
      global.localStorage.removeItem(DURUM_LS);
      global.localStorage.removeItem("sud_static_member_v1");
      global.localStorage.removeItem(REMEMBER_LS);
      global.sessionStorage.removeItem(SESSION_LS);
      global.sessionStorage.removeItem(ADMIN_PIN_SS);
      global.sessionStorage.removeItem("nx_karsilama_gecildi");
    } catch (_) {}
    sonDurum = { authenticated: false, member_id: "", role: "misafir", is_admin: false, full_name: "Misafir", device_hes: hes, modules: [] };
    domIzolasyonuUygula(sonDurum);
    try { global.dispatchEvent(new CustomEvent("nx-role-guncellendi", { detail: sonDurum })); } catch (_) {}
    if (typeof global.fetch !== "function") return Promise.resolve(true);
    return global.fetch(apiTabanBul() + "/api/auth/forget-device", {
      method: "POST",
      credentials: "include",
      headers: hdrs,
      body: JSON.stringify({ device_hes: hes })
    }).then(function () {
      try { global.dispatchEvent(new CustomEvent("nx-role-guncellendi", { detail: sonDurum })); } catch (_) {}
      return true;
    }).catch(function () { return true; });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { yenile(); });
  } else {
    yenile();
  }

  global.NexTRRoleGate = {
    durumAl: function () { return sonDurum; },
    yenile: yenile,
    cikisYap: cikisYap,
    beniUnut: beniUnut,
    oturumSakla: oturumSakla,
    beniHatirlaDurumu: beniHatirlaDurumu,
    domIzolasyonuUygula: domIzolasyonuUygula,
    oturumBasliklari: oturumBasliklari,
    adminMi: function () { return Boolean(sonDurum.authenticated && sonDurum.is_admin); },
    kotaYonetebilirMi: function () { return Boolean(sonDurum.authenticated && KOTA_ROLLER[sonDurum.role]); }
  };
})(window);
