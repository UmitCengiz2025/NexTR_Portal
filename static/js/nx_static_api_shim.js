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
        kur_alt: "Kasa için kasa.nextr.tr kullanılabilir",
        kanallar: "3 Alan Adı Hazır",
        bildirim_alt: "nextr.tr · kasa.nextr.tr · odyoloji.nextr.tr"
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
          return origFetch.call(this, base + raw, nextOpts).catch(function () {
            if (raw.indexOf("/api/") === 0) {
              var cp = raw.split("?")[0];
              var pl = PREVIEW_DATA[cp] || { ok: true, mod: "STATIK_ONIZLEME", endpoint: cp };
              return new Response(JSON.stringify(pl), { status: 200, headers: { "Content-Type": "application/json; charset=utf-8" } });
            }
            return new Response("", { status: 404 });
          });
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
