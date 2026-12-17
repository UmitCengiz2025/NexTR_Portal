/* NexTR Statik Portal API Yönlendirici ve Önizleme Katmanı */
(function (global) {
  "use strict";
  function getBaseUrl() {
    var cfg = global.NEXTR_CONFIG || {};
    if (cfg.PREVIEW_MODE && !cfg.CONNECTED) return "";
    return String(cfg.API_BASE_URL || "").trim().replace(/\/+$/, "");
  }
  function isLive() {
    var cfg = global.NEXTR_CONFIG || {};
    return Boolean(cfg.CONNECTED && getBaseUrl());
  }
  function durum() {
    var cfg = global.NEXTR_CONFIG || {};
    return { connected: Boolean(cfg.CONNECTED), url: cfg.ACTIVE_URL || getBaseUrl(), lastCheckUtc: cfg.LAST_CHECK_UTC || "" };
  }
  function yenidenBaglan() {
    var cfg = global.NEXTR_CONFIG || {};
    if (typeof cfg.detectActiveTunnel === "function") return cfg.detectActiveTunnel();
    return Promise.resolve(durum());
  }
  function apiUrl(path) {
    var base = getBaseUrl();
    var p = String(path || "");
    if (p.indexOf("/") !== 0) p = "/" + p;
    return base ? (base + p) : p;
  }

  function _hesGet() {
    try {
      var m = global.localStorage.getItem("sud_static_device_hes_v1");
      if (m) return m;
      var t = Date.now().toString(16).toUpperCase().slice(-8);
      m = "HES-NXT-" + t.slice(0, 4) + "-" + t.slice(4, 8);
      global.localStorage.setItem("sud_static_device_hes_v1", m);
      return m;
    } catch (_) {
      return "HES-NXT-2026-PORT";
    }
  }

  function _readJson(key, fb) {
    try {
      var r = global.localStorage.getItem(key);
      return r ? JSON.parse(r) : fb;
    } catch (_) { return fb; }
  }
  function _saveJson(key, v) {
    try { global.localStorage.setItem(key, JSON.stringify(v)); } catch (_) {}
  }

  function _authFallback(rawPath, init) {
    var cp = String(rawPath || "").split("?")[0];
    var method = String((init && init.method) || "GET").toUpperCase();
    var body = {};
    if (init && typeof init.body === "string" && init.body.trim().charAt(0) === "{") {
      try { body = JSON.parse(init.body); } catch (_) {}
    }
    var hes = _hesGet();
    var uye = _readJson("sud_static_member_v1", null);
    var stamp = _readJson("nx_sozlesme_kalici_damga_v1", null);
    var otpStore = _readJson("nx_static_otp_store_v1", {});
    var qrStore = _readJson("nx_static_qr_store_v1", {});

    if (cp === "/api/health") {
      return { ok: true, status: "ok", device_hes: hes, env: "production_pwa", app_mode: "commercial", sqlite_journal_mode: "localStorage", https_detected: global.location.protocol === "https:" };
    }
    if (cp === "/api/public/contact-channels") {
      return { ok: true, email_ready: true, whatsapp_ready: true };
    }
    if (cp === "/api/auth/me") {
      return uye ? { ok: true, authenticated: true, member_id: uye.member_id || "NXT-YEREL", role: uye.role || "uye", is_admin: String(uye.role || "").toLowerCase() === "admin", full_name: uye.full_name || "Üye", email: uye.email || "", device_hes: hes, modules: [], allowed_sections: ["cihazlar", "tanitim", "uyelik"] }
                 : { ok: true, authenticated: false, member_id: "", role: "misafir", is_admin: false, full_name: "Misafir (Üyeliksiz Deneme)", email: "", device_hes: hes, modules: [], allowed_sections: ["cihazlar", "tanitim", "uyelik"] };
    }
    if (cp === "/api/public/verify-contact/request" && method === "POST") {
      var vid = "VRF-" + Date.now().toString(36).toUpperCase();
      var code = String(100000 + (Date.now() % 899999));
      otpStore[vid] = { code: code, target: body.target || "", channel: body.channel || "email" };
      _saveJson("nx_static_otp_store_v1", otpStore);
      return { ok: true, verify_id: vid, target: body.target || "", delivery_status: "demo", demo_code: code, delivery_note: "Çevrimdışı doğrulama kodu üretildi." };
    }
    if (cp === "/api/public/verify-contact/confirm" && method === "POST") {
      var rec = otpStore[body.verify_id];
      if (!rec || String(rec.code) !== String(body.code || "").trim()) {
        return { _status: 400, error: "Doğrulama kodu geçersiz." };
      }
      return { ok: true, verified: true, target: rec.target };
    }
    if (cp === "/api/public/register" && method === "POST") {
      var mObj = {
        member_id: "NXT-" + Date.now().toString(36).toUpperCase(),
        full_name: body.full_name || "NexTR Üyesi",
        email: body.email || "",
        phone: body.phone || "",
        account_type: body.account_type || "clinical",
        org_name: body.org_name || "",
        city: body.city || "",
        status: "trial",
        role: "uye",
        email_verified: Boolean(body.email_verified),
        phone_verified: Boolean(body.phone_verified),
        consents: body.consents || {}
      };
      _saveJson("sud_static_member_v1", mObj);
      var newSt = { stamped: true, stamp_id: "NXT-DMP-" + Date.now().toString(36).toUpperCase(), stamped_at_utc: new Date().toISOString().replace(/\.\d+Z$/, "Z"), device_hes: hes };
      _saveJson("nx_sozlesme_kalici_damga_v1", newSt);
      return { ok: true, member: mObj, session_token: "NXT-TOK-" + Date.now().toString(36), contract_stamp: newSt };
    }
    if (cp === "/api/public/member/update" && method === "POST") {
      var gunc = Object.assign({}, uye || { member_id: body.member_id || ("NXT-" + Date.now().toString(36).toUpperCase()), status: "trial", role: "uye" }, body);
      _saveJson("sud_static_member_v1", gunc);
      return { ok: true, member: gunc };
    }
    if (cp === "/api/public/recognize") {
      return uye ? { ok: true, recognized: true, member: uye } : { ok: true, recognized: false, member: null };
    }
    if (cp === "/api/public/contract/status") {
      return stamp || { ok: true, stamped: false, device_hes: hes };
    }
    if (cp === "/api/public/contract/stamp" && method === "POST") {
      var st2 = { ok: true, stamped: true, stamp_id: "NXT-DMP-" + Date.now().toString(36).toUpperCase(), stamped_at_utc: new Date().toISOString().replace(/\.\d+Z$/, "Z"), device_hes: hes };
      _saveJson("nx_sozlesme_kalici_damga_v1", st2);
      return { ok: true, stamp: st2 };
    }
    if (cp === "/api/auth/hes-login" && method === "POST") {
      return uye ? { ok: true, member: uye, session_token: "NXT-HES-" + Date.now().toString(36) } : { _status: 404, error: "Cihaz HES kaydı bulunamadı." };
    }
    if (cp === "/api/auth/passwordless/request-otp" && method === "POST") {
      if (!uye) return { _status: 404, not_registered: true, error: "Kayıtlı üyelik bulunamadı." };
      if (body.check_only) return { ok: true, resolved_channel: body.channel || "phone", resolved_target: body.target || uye.phone || uye.email, member_name: uye.full_name || "" };
      var lvid = "LVF-" + Date.now().toString(36).toUpperCase();
      var lcode = String(100000 + (Date.now() % 899999));
      otpStore[lvid] = { code: lcode, target: body.target || "", channel: body.channel || "phone" };
      _saveJson("nx_static_otp_store_v1", otpStore);
      return { ok: true, verify_id: lvid, resolved_target: body.target || "", resolved_channel: body.channel || "phone", delivery_status: "demo", demo_code: lcode, delivery_note: "Yerel giriş kodu üretildi." };
    }
    if (cp === "/api/auth/passwordless/verify" && method === "POST") {
      var lrec = otpStore[body.verify_id];
      if (!lrec || String(lrec.code) !== String(body.code || "").trim()) return { _status: 400, error: "Giriş kodu hatalı." };
      return { ok: true, member: uye || { member_id: "NXT-YEREL", full_name: "Üye", role: "uye" }, role: (uye && uye.role) || "uye", session_token: "NXT-OTP-" + Date.now().toString(36) };
    }
    if (cp === "/api/auth/qr-challenge" && method === "POST") {
      var cid = "QR-" + Date.now().toString(36).toUpperCase();
      qrStore[cid] = { status: "pending", expires_in: 60 };
      _saveJson("nx_static_qr_store_v1", qrStore);
      return { ok: true, challenge_id: cid, expires_in: 60, qr_svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="110" height="110"><rect width="100" height="100" fill="#fff"/><rect x="8" y="8" width="24" height="24" fill="#111"/><rect x="68" y="8" width="24" height="24" fill="#111"/><rect x="8" y="68" width="24" height="24" fill="#111"/><rect x="42" y="42" width="16" height="16" fill="#111"/></svg>' };
    }
    if (cp === "/api/auth/qr-approve" && method === "POST") {
      var acId = String(body.challenge_id || "").trim().toUpperCase();
      qrStore[acId] = { status: "approved", session_token: "NXT-QR-" + Date.now().toString(36), member_id: (uye && uye.member_id) || "NXT-YEREL" };
      _saveJson("nx_static_qr_store_v1", qrStore);
      return { ok: true, challenge_id: acId, status: "approved" };
    }
    if (cp.indexOf("/api/auth/qr-status/") === 0) {
      var qid = decodeURIComponent(cp.slice("/api/auth/qr-status/".length));
      return qrStore[qid] || { ok: true, status: "pending" };
    }
    if (cp === "/api/auth/logout" || cp === "/api/auth/forget-device") {
      try { global.localStorage.removeItem("sud_auth_session_token"); } catch (_) {}
      return { ok: true };
    }
    return null;
  }

  var PREVIEW_DATA = {
    "/api/oturum/durum": {
      ok: true,
      giris_yapildi: false,
      mod: "STATIK_ONIZLEME",
      mesaj: "Statik önizleme modu aktif. Canlı oturum için config.js içindeki API_BASE_URL alanını yapılandırın."
    },
    "/api/sistem/ust-bar-durum": {
      ok: true,
      mod: "STATIK_ONIZLEME",
      aktif_profil: "0-RH+",
      bildirim_sayisi: 0
    },
    "/api/sistem/canli-ozet": {
      ok: true,
      mod: "STATIK_ONIZLEME",
      kpi: {
        mt5_varlik: "Önizleme (Bağlı Değil)",
        mt5_alt: "TürkTicaret.net / MT5 köprüsü bekleniyor",
        net_kz: "—",
        kz_alt: "Canlı API bağlantısı ile etkinleşir",
        portfoy_try: "Önizleme Modu",
        kur_alt: "Yerel API ile güncellenir",
        kanallar: "İzole Alan Adı",
        bildirim_alt: "nextr.tr · Yerel Portal & Telemetri"
      },
      moduller: {
        mt5: { durum: "Önizleme", deger: "ZZ200 & AMA", kar: "Çoklu Sembol", not: "Canlı MT5 IPC köprüsü ile beslenir" },
        iddaa: { durum: "Önizleme", deger: "Dixon-Coles", kar: "Bayes Konsensüs", not: "Canlı oran ve kasa eşiği motoru" },
        kripto: { durum: "Önizleme", deger: "L2 Derinlik", kar: "Arbitraj İzleme", not: "Binance TR / BtcTurk akış katmanı" },
        tjk: { durum: "Önizleme", deger: "Bill Benter", kar: "Overlay Analizi", not: "Koşu bülteni ve bütçe optimizasyonu" }
      }
    }
  };

  var origFetch = global.fetch;
  if (typeof origFetch === "function") {
    global.fetch = function (input, init) {
      var raw = typeof input === "string" ? input : (input && input.url ? input.url : "");
      if (raw.indexOf("/api/") === 0 || raw.indexOf("/static/audio_cache/") === 0) {
        var base = getBaseUrl();
        if (base) {
          var nextOpts = Object.assign({ mode: "cors" }, init || {});
          return origFetch.call(this, base + raw, nextOpts).then(function (resp) {
            if (resp && resp.status === 404 && raw.indexOf("/api/") === 0) {
              var af404 = _authFallback(raw, init);
              if (af404) {
                var st404 = af404._status || 200;
                return new Response(JSON.stringify(af404), { status: st404, headers: { "Content-Type": "application/json; charset=utf-8" } });
              }
            }
            return resp;
          }).catch(function () {
            if (raw.indexOf("/api/") === 0) {
              var af = _authFallback(raw, init);
              if (af) {
                var st = af._status || 200;
                return new Response(JSON.stringify(af), { status: st, headers: { "Content-Type": "application/json; charset=utf-8" } });
              }
              var cp = raw.split("?")[0];
              var pl = PREVIEW_DATA[cp] || { ok: true, mod: "STATIK_ONIZLEME", endpoint: cp };
              return new Response(JSON.stringify(pl), { status: 200, headers: { "Content-Type": "application/json; charset=utf-8" } });
            }
            return new Response("", { status: 404 });
          });
        }
        var af2 = _authFallback(raw, init);
        if (af2) {
          var st2 = af2._status || 200;
          return Promise.resolve(new Response(JSON.stringify(af2), { status: st2, headers: { "Content-Type": "application/json; charset=utf-8" } }));
        }
        var cleanPath = raw.split("?")[0];
        var payload = PREVIEW_DATA[cleanPath] || { ok: true, mod: "STATIK_ONIZLEME", endpoint: cleanPath };
        return Promise.resolve(new Response(JSON.stringify(payload), {
          status: 200,
          headers: { "Content-Type": "application/json; charset=utf-8" }
        }));
      }
      return origFetch.apply(this, arguments);
    };
  }

  global.NexTRPortalApi = { getBaseUrl: getBaseUrl, isLive: isLive, apiUrl: apiUrl, durum: durum, yenidenBaglan: yenidenBaglan };
})(window);
