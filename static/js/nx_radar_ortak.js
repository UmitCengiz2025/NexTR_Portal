(function (global) {
  "use strict";

  var YASAL_UYARI = "YASAL UYARI: Yatırım veya bahis tavsiyesi değildir; istatistiksel analiz ve sanal takip kaydıdır. Tüm yasal ve finansal sorumluluk kullanıcıya aittir.";

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function trNorm(s) {
    return String(s || "").toLocaleLowerCase("tr-TR").replace(/\u0307/g, "");
  }

  function num(v, fallback) {
    var n = Number(v);
    return Number.isFinite(n) ? n : (fallback == null ? null : fallback);
  }

  function fmtOran(v) {
    var n = num(v, null);
    return (n !== null && n > 0) ? n.toFixed(2) : "-";
  }

  function fmtPct(v) {
    var n = num(v, null);
    if (n === null) return "-";
    if (Math.abs(n) <= 1.0 && Math.abs(n) > 0) n = n * 100.0;
    return "%" + n.toFixed(1);
  }

  function fmtPara(v, birim) {
    var n = num(v, 0);
    var br = birim || "₺";
    return n.toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " " + br;
  }

  function telNorm(raw) {
    var d = String(raw || "").replace(/\D/g, "");
    if (!d) return "";
    if (d.indexOf("00") === 0) d = d.slice(2);
    if (d.length === 10 && d[0] === "5") d = "90" + d;
    else if (d.length === 11 && d.indexOf("05") === 0) d = "9" + d;
    return (d.length >= 10 && d.length <= 15) ? ("+" + d) : "";
  }

  function durumSatirSinifi(drm) {
    var u = String(drm || "").toUpperCase();
    if (u === "KAZANDI" || u === "TUTTU" || u === "KAR") return "nx-row-kazandi";
    if (u === "KAYBETTI" || u === "TUTMADI" || u === "ZARAR") return "nx-row-kaybetti";
    if (u === "IADE" || u === "IPTAL_IADE" || u === "PAS") return "nx-row-iade";
    return "";
  }

  function durumRozeti(drm) {
    var u = String(drm || "").toUpperCase();
    if (u === "KAZANDI" || u === "TUTTU") return '<span class="nx-pill nx-pill-ok">KAZANDI</span>';
    if (u === "KAYBETTI" || u === "TUTMADI") return '<span class="nx-pill nx-pill-bad">KAYBETTİ</span>';
    if (u === "IADE" || u === "IPTAL_IADE") return '<span class="nx-pill">İADE</span>';
    if (u === "ACIK" || u === "TEVZI_BEKLIYOR") return '<span class="nx-pill nx-pill-warn">' + esc(u) + "</span>";
    return '<span class="nx-pill">' + esc(u || "-") + "</span>";
  }

  function indirDosya(ad, icerik, tip) {
    var blob = new Blob([icerik], { type: tip });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = ad;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      URL.revokeObjectURL(a.href);
      a.remove();
    }, 500);
  }

  function mount(cfg) {
    var modul = String((cfg && cfg.modul) || "iddaa").toLowerCase();
    var host = document.getElementById("nxRadarAppHost");
    if (!host) return;

    var state = {
      data: null,
      tab: "canli",
      canliFiltre: "tumu",
      bransFiltre: "tumu",
      canliAra: "",
      canliSira: "ev_desc",
      gecmisDurum: "tumu",
      gecmisAra: "",
      gecmisSira: "tarih_desc",
      sepet: [],
      alicilar: [],
      manuelKayitlar: [],
      apiBase: (localStorage.getItem("nx_lokal_sunucu_url") || "http://127.0.0.1:5000").replace(/\/+$/, ""),
      kullanilanUrl: "",
    };

    var ALICI_KEY = "nx_radar_wa_alicilar_" + modul;
    var MANUEL_KEY = "nx_mod_" + modul + "_manuel_v2";
    try {
      var savedAl = JSON.parse(localStorage.getItem(ALICI_KEY) || "[]");
      if (Array.isArray(savedAl)) state.alicilar = savedAl;
    } catch (_) {}
    try {
      var savedMn = JSON.parse(localStorage.getItem(MANUEL_KEY) || "[]");
      if (Array.isArray(savedMn)) state.manuelKayitlar = savedMn;
    } catch (_) {}

    function aliciKaydetLocal() {
      try { localStorage.setItem(ALICI_KEY, JSON.stringify(state.alicilar)); } catch (_) {}
    }
    function manuelKaydetLocal() {
      try { localStorage.setItem(MANUEL_KEY, JSON.stringify(state.manuelKayitlar)); } catch (_) {}
    }

    host.innerHTML = [
      '<div class="nx-rad-kpis" id="nxRadKpis"></div>',
      '<div class="nx-rad-tabs" role="tablist" aria-label="Modül Sekmeleri">',
      '  <button type="button" class="nx-rad-tab is-active" data-rad-tab="canli">Canlı Radar &amp; AI</button>',
      '  <button type="button" class="nx-rad-tab" data-rad-tab="aktif">Aktif Kuponlar / İşlemler</button>',
      '  <button type="button" class="nx-rad-tab" data-rad-tab="gecmis">Geçmiş &amp; Kasa</button>',
      '  <button type="button" class="nx-rad-tab" data-rad-tab="wa">Toplu WhatsApp, Lisans &amp; Sepet</button>',
      '  <button type="button" class="nx-a5-btn" id="nxRadYenileBtn" style="margin-left:auto;">Yenile</button>',
      '</div>',
      '<div id="nxPaneCanli" class="nx-rad-pane is-active"></div>',
      '<div id="nxPaneAktif" class="nx-rad-pane"></div>',
      '<div id="nxPaneGecmis" class="nx-rad-pane"></div>',
      '<div id="nxPaneWa" class="nx-rad-pane"></div>',
      '<div class="nx-rad-legal">' + esc(YASAL_UYARI) + '</div>',
      '<div id="nxRadModalBg" class="nx-rad-modal-bg" role="dialog" aria-modal="true" aria-label="Kupon Fiş Önizleme">',
      '  <div class="nx-rad-modal-card">',
      '    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">',
      '      <strong id="nxRadModalBaslik" style="font-size:13px;">Kupon Fişi (Code-128B &amp; QR)</strong>',
      '      <button type="button" class="nx-a5-btn" id="nxRadModalKapat">Kapat</button>',
      '    </div>',
      '    <div id="nxRadModalIcerik" style="text-align:center;"></div>',
      '  </div>',
      '</div>'
    ].join("\n");

    var modalBg = document.getElementById("nxRadModalBg");
    document.getElementById("nxRadModalKapat").addEventListener("click", function () {
      modalBg.classList.remove("is-open");
    });
    modalBg.addEventListener("click", function (ev) {
      if (ev.target === modalBg) modalBg.classList.remove("is-open");
    });

    function fisModalAc(kuponNo) {
      var icerik = document.getElementById("nxRadModalIcerik");
      var mApi = (modul === "tjk") ? "/api/tjk/kupon-fis/" : "/api/iddaa/kupon-fis/";
      var url = state.apiBase + mApi + encodeURIComponent(kuponNo) + ".png?t=" + Date.now();
      document.getElementById("nxRadModalBaslik").textContent = "Fiş Önizleme • " + kuponNo;
      icerik.innerHTML = '<div style="font-size:12px;color:var(--nx-muted);margin-bottom:6px;">Code-128B barkod + QR kodlu 640×760 resmi takip fişi (:5000 üzerinden yüklenir)</div>' +
        '<img src="' + esc(url) + '" alt="Kupon Fişi" style="max-width:100%;height:auto;border:1px solid var(--nx-border);border-radius:6px;" onerror="this.outerHTML=\'<div class=nx-a5-result>Lokal sunucu (:5000) kapalıyken PNG önizleme üretilemez; seçimleri Tab 4 Sepetten paylaşabilirsiniz.</div>\'">' +
        '<div style="margin-top:8px;"><a class="nx-a5-btn" href="' + esc(url) + '" download="' + esc(kuponNo) + '.png">PNG İndir</a></div>';
      modalBg.classList.add("is-open");
    }

    function sekmeSec(ad) {
      state.tab = ad;
      host.querySelectorAll("[data-rad-tab]").forEach(function (b) {
        b.classList.toggle("is-active", b.getAttribute("data-rad-tab") === ad);
      });
      var map = { canli: "nxPaneCanli", aktif: "nxPaneAktif", gecmis: "nxPaneGecmis", wa: "nxPaneWa" };
      Object.keys(map).forEach(function (k) {
        var el = document.getElementById(map[k]);
        if (el) el.classList.toggle("is-active", k === ad);
      });
      if (global.NexTRUstBar && typeof global.NexTRUstBar.otomatikEkranaSigdir === "function") {
        setTimeout(global.NexTRUstBar.otomatikEkranaSigdir, 60);
      }
    }

    host.querySelectorAll("[data-rad-tab]").forEach(function (b) {
      b.addEventListener("click", function () { sekmeSec(b.getAttribute("data-rad-tab")); });
    });

    function kpiCiz() {
      var d = state.data || {};
      var kz = d.kasa_ozeti || {};
      var birim = kz.birim || "₺";
      var net = num(kz.net_kar_tl, 0);
      var kpiEl = document.getElementById("nxRadKpis");
      var kpiSinif = net > 0 ? "color:#047857" : (net < 0 ? "color:#b91c1c" : "");
      kpiEl.innerHTML = [
        '<div class="nx-rad-kpi"><div class="nx-rad-kpi-lbl">Sanal Kasa</div><div class="nx-rad-kpi-val">' + esc(fmtPara(kz.bakiye_tl || 0, birim)) + '</div></div>',
        '<div class="nx-rad-kpi"><div class="nx-rad-kpi-lbl">Net Kâr / Zarar</div><div class="nx-rad-kpi-val" style="' + kpiSinif + '">' + (net >= 0 ? "+" : "") + esc(fmtPara(net, birim)) + '</div></div>',
        '<div class="nx-rad-kpi"><div class="nx-rad-kpi-lbl">Açık İşlem</div><div class="nx-rad-kpi-val">' + esc(String(kz.acik_kupon_sayisi || (d.aktif_kuponlar || []).length || 0)) + '</div></div>',
        '<div class="nx-rad-kpi"><div class="nx-rad-kpi-lbl">Sonuç (K / T / İ)</div><div class="nx-rad-kpi-val">' + esc(String(kz.kazanan_sayisi || 0) + " / " + String(kz.kaybeden_sayisi || 0) + " / " + String(kz.iade_sayisi || 0)) + '</div></div>'
      ].join("");

      var kaynakRoz = document.getElementById("idVeriKaynakRozet");
      var sayiRoz = document.getElementById("modSayiRozet");
      if (kaynakRoz) {
        kaynakRoz.textContent = (d.kaynak === "canli_api" ? "Canlı Sunucu (:5000)" : "Güncel Snapshot") + (d.guncelleme_utc ? " · " + String(d.guncelleme_utc).replace("T", " ").slice(11, 16) : "");
      }
      if (sayiRoz) {
        sayiRoz.textContent = String((d.canli_maclar || []).length) + " Kayıt";
      }
    }

    function canliCiz() {
      var pane = document.getElementById("nxPaneCanli");
      var tum = (state.data && state.data.canli_maclar) || [];
      var branslar = [];
      tum.forEach(function (m) {
        var b = String(m.brans || "").trim();
        if (b && branslar.indexOf(b) === -1) branslar.push(b);
      });

      var q = trNorm(state.canliAra);
      var suz = tum.filter(function (m) {
        if (state.canliFiltre === "canli" && !m.canli_mi) return false;
        if (state.canliFiltre === "bulten" && m.canli_mi) return false;
        if (state.canliFiltre === "degerli" && !(num(m.ev_pct, -99) >= 2.0 || num(m.konsensus_p, 0) >= 58 || String(m.karar || "").indexOf("AL") !== -1 || String(m.karar || "").indexOf("DEGER") !== -1 || String(m.karar || "").indexOf("BUY") !== -1 || String(m.karar || "").indexOf("SELL") !== -1)) return false;
        if (state.bransFiltre !== "tumu" && String(m.brans || "") !== state.bransFiltre) return false;
        if (q) {
          var hay = trNorm((m.mac_kodu || "") + " " + (m.mac || "") + " " + (m.turnuva || "") + " " + (m.brans || "") + " " + (m.market || ""));
          if (hay.indexOf(q) === -1) return false;
        }
        return true;
      }).slice();

      suz.sort(function (a, b) {
        if (state.canliSira === "ai_desc") return (num(b.konsensus_p, 0) - num(a.konsensus_p, 0));
        if (state.canliSira === "ev_desc") return (num(b.ev_pct, -99) - num(a.ev_pct, -99));
        if (state.canliSira === "oran_desc") return (num(b.oran, 0) - num(a.oran, 0));
        if (state.canliSira === "mbs_asc") return (num(a.mbs, 9) - num(b.mbs, 9));
        return String(a.saat_dk || a.saat || "").localeCompare(String(b.saat_dk || b.saat || ""));
      });

      var brHtml = ['<button type="button" class="nx-rad-chip' + (state.bransFiltre === "tumu" ? " is-active" : "") + '" data-brans="tumu">Tüm Branş/Grup (' + tum.length + ')</button>']
        .concat(branslar.slice(0, 8).map(function (b) {
          return '<button type="button" class="nx-rad-chip' + (state.bransFiltre === b ? " is-active" : "") + '" data-brans="' + esc(b) + '">' + esc(b) + '</button>';
        })).join("");

      var oranBaslik = (modul === "tjk") ? "Skor / Seçim" : ((modul === "kripto" || modul === "mt5") ? "Fiyat / Makas" : "Oranlar (1/X/2 · Ü/A · KG)");
      var rowsHtml = suz.length ? suz.slice(0, 120).map(function (m, idx) {
        var secKey = String(m.mac_kodu || idx);
        var sepette = state.sepet.some(function (x) { return String(x.mac_kodu) === secKey; });
        var oranHucre = "-";
        if (modul === "iddaa") {
          var p1 = m.ms1 ? "1:" + fmtOran(m.ms1) : "";
          var px = m.msx ? " X:" + fmtOran(m.msx) : "";
          var p2 = m.ms2 ? " 2:" + fmtOran(m.ms2) : "";
          var u25 = (m.ust_25 || m.alt_25) ? ("Ü/A:" + fmtOran(m.ust_25) + "/" + fmtOran(m.alt_25)) : "";
          var kgv = m.kg_var ? ("KG:" + fmtOran(m.kg_var)) : "";
          oranHucre = '<div style="line-height:1.35;">' + esc((p1 + px + p2).trim() || ("@" + fmtOran(m.oran))) + '</div>' +
            ((u25 || kgv) ? '<div style="font-size:10.5px;color:var(--nx-muted);">' + esc((u25 + " " + kgv).trim()) + '</div>' : '');
        } else if (modul === "kripto" || modul === "mt5") {
          oranHucre = '<div>' + esc(fmtOran(m.ms1 || m.oran)) + ' / ' + esc(fmtOran(m.ms2 || m.oran)) + '</div>' +
            '<div style="font-size:10.5px;color:var(--nx-muted);">Spr: ' + esc(String(m.msx != null ? m.msx : "-")) + '</div>';
        } else {
          oranHucre = '<strong>' + esc(String(m.oran || "-")) + '</strong>';
        }

        var evVal = num(m.ev_pct, 0);
        var evCls = evVal > 0 ? "nx-pill nx-pill-ok" : (evVal < 0 ? "nx-pill nx-pill-bad" : "nx-pill");
        var dkCls = m.canli_mi ? "nx-row-canli" : "";
        var mbsEt = (modul === "iddaa") ? ' <span class="nx-pill">MBS ' + esc(String(m.mbs || 1)) + '</span>' : '';
        var aiSatir = '<div><strong>' + esc(m.market || "-") + '</strong>' + (num(m.oran, 0) > 0 && modul === "iddaa" ? ' <span style="font-weight:700;">@' + fmtOran(m.oran) + '</span>' : '') + '</div>' +
          '<div style="font-size:10.5px;margin-top:2px;">AI: <strong>' + fmtPct(m.konsensus_p) + '</strong> · <span class="' + evCls + '">EV ' + (evVal >= 0 ? "+" : "") + evVal.toFixed(1) + '%</span> · <span class="nx-pill">' + esc(m.karar || "-") + '</span></div>';

        return '<tr class="' + dkCls + '">' +
          '<td><strong>' + esc(m.mac || "-") + '</strong><div style="font-size:10.5px;color:var(--nx-muted);">Kod: ' + esc(secKey) + mbsEt + '</div></td>' +
          '<td><div>' + esc(m.brans || "-") + '</div><div style="font-size:10.5px;color:var(--nx-muted);">' + esc(m.turnuva || "-") + '</div></td>' +
          '<td><span class="' + (m.canli_mi ? "nx-pill nx-pill-live" : "nx-pill") + '">' + esc(m.saat_dk || m.saat || "-") + '</span></td>' +
          '<td>' + oranHucre + '</td>' +
          '<td>' + aiSatir + '</td>' +
          '<td><button type="button" class="nx-a5-btn' + (sepette ? " nx-a5-btn-primary" : "") + '" data-sepet-ekle="' + esc(secKey) + '">' + (sepette ? "✓ Sepette" : "+ Sepet") + '</button></td>' +
          '</tr>';
      }).join("") : '<tr><td colspan="6" style="text-align:center;color:var(--nx-muted);padding:16px;">Filtreye uygun canlı/bülten kaydı yok.</td></tr>';

      pane.innerHTML = [
        '<div class="nx-rad-toolbar">',
        '  <div class="nx-rad-chips">',
        '    <input type="search" id="nxCanliAra" class="nx-a5-input" value="' + esc(state.canliAra) + '" placeholder="Maç, kod, lig, sembol ara..." style="width:170px;padding:4px 8px;">',
        '    <button type="button" class="nx-rad-chip' + (state.canliFiltre === "tumu" ? " is-active" : "") + '" data-cf="tumu">Tümü</button>',
        '    <button type="button" class="nx-rad-chip' + (state.canliFiltre === "canli" ? " is-active" : "") + '" data-cf="canli">Canlı (15\u2032+)</button>',
        '    <button type="button" class="nx-rad-chip' + (state.canliFiltre === "bulten" ? " is-active" : "") + '" data-cf="bulten">Maç Öncesi</button>',
        '    <button type="button" class="nx-rad-chip' + (state.canliFiltre === "degerli" ? " is-active" : "") + '" data-cf="degerli">Değerli / AI Onay</button>',
        '  </div>',
        '  <div class="nx-rad-sorts">',
        '    <span style="font-size:11px;color:var(--nx-muted);">Sırala:</span>',
        '    <button type="button" class="nx-rad-sort' + (state.canliSira === "ev_desc" ? " is-active" : "") + '" data-cs="ev_desc">EV % ↓</button>',
        '    <button type="button" class="nx-rad-sort' + (state.canliSira === "ai_desc" ? " is-active" : "") + '" data-cs="ai_desc">AI % ↓</button>',
        '    <button type="button" class="nx-rad-sort' + (state.canliSira === "oran_desc" ? " is-active" : "") + '" data-cs="oran_desc">Oran ↓</button>',
        '    <button type="button" class="nx-rad-sort' + (state.canliSira === "saat_asc" ? " is-active" : "") + '" data-cs="saat_asc">Saat ↑</button>',
        '    <button type="button" class="nx-rad-sort' + (state.canliSira === "mbs_asc" ? " is-active" : "") + '" data-cs="mbs_asc">MBS ↑</button>',
        '  </div>',
        '</div>',
        '<div class="nx-rad-chips" style="margin-bottom:8px;">' + brHtml + '</div>',
        '<div class="nx-rad-tbl-wrap"><table class="nx-rad-tbl"><thead><tr>',
        '  <th>Kayıt / Kod</th><th>Lig / Grup</th><th>Zaman / Dk</th><th>' + esc(oranBaslik) + '</th><th>AI Tahmin &amp; % / EV / Karar</th><th>İşlem</th>',
        '</tr></thead><tbody>' + rowsHtml + '</tbody></table></div>'
      ].join("\n");

      var araInp = document.getElementById("nxCanliAra");
      if (araInp) araInp.addEventListener("input", function () {
        state.canliAra = araInp.value;
        canliCiz();
        var el = document.getElementById("nxCanliAra");
        if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
      });
      pane.querySelectorAll("[data-cf]").forEach(function (b) {
        b.addEventListener("click", function () { state.canliFiltre = b.getAttribute("data-cf"); canliCiz(); });
      });
      pane.querySelectorAll("[data-cs]").forEach(function (b) {
        b.addEventListener("click", function () { state.canliSira = b.getAttribute("data-cs"); canliCiz(); });
      });
      pane.querySelectorAll("[data-brans]").forEach(function (b) {
        b.addEventListener("click", function () { state.bransFiltre = b.getAttribute("data-brans"); canliCiz(); });
      });
      pane.querySelectorAll("[data-sepet-ekle]").forEach(function (b) {
        b.addEventListener("click", function () {
          var k = b.getAttribute("data-sepet-ekle");
          var ex = state.sepet.findIndex(function (x) { return String(x.mac_kodu) === k; });
          if (ex !== -1) state.sepet.splice(ex, 1);
          else {
            var item = tum.find(function (m, i) { return String(m.mac_kodu || i) === k; });
            if (item) state.sepet.push(item);
          }
          canliCiz();
          waCiz();
        });
      });
    }

    function kuponSecimMetniHtml(k) {
      if (Array.isArray(k.secimler) && k.secimler.length) {
        return k.secimler.map(function (s) {
          var mp = fmtPct(s.kalibre_p || s.konsensus_p);
          return '<div>[' + esc(s.brans || "Futbol") + '] <strong>' + esc(s.mac || s.mac_adi || "-") + '</strong> (' + esc(s.market || "-") + ' @' + esc(fmtOran(s.oran)) + ' · Olasılık ' + esc(mp) + ') ' + durumRozeti(s.durum || "ACIK") + '</div>';
        }).join("");
      }
      if (Array.isArray(k.ayaklar) && k.ayaklar.length) {
        return k.ayaklar.map(function (a) {
          return '<div>' + esc(String(a.ayak_no || "")) + '. Ayak: ' + esc((a.secilen_atlar || []).join(", ")) + ' (' + esc(fmtPct(a.benter_p)) + ')</div>';
        }).join("");
      }
      return esc(k.mac || ((k.sembol || "") + " " + (k.yon || "") + " " + (k.net_ret_pct != null ? (k.net_ret_pct + "%") : ""))) || "-";
    }

    function aktifCiz() {
      var pane = document.getElementById("nxPaneAktif");
      var list = (state.data && state.data.aktif_kuponlar) || [];
      var birim = (state.data && state.data.kasa_ozeti && state.data.kasa_ozeti.birim) || "₺";
      var rows = list.length ? list.map(function (k) {
        var kno = String(k.kupon_no || k.islem_no || k.ticket || "-");
        var oranStr = k.toplam_oran ? "@" + fmtOran(k.toplam_oran) : (k.kombinasyon_sayisi ? (k.kombinasyon_sayisi + " Komb") : "-");
        var pYuz = k.birlesik_model_p || k.kupon_tutma_pct || k.kalibre_p;
        var tut = k.yatirilan_tl != null ? k.yatirilan_tl : (k.yatirim_usdt || 0);
        return '<tr>' +
          '<td><strong>' + esc(kno) + '</strong><div style="font-size:10.5px;color:var(--nx-muted);">' + esc(k.tarih_str || "") + '</div></td>' +
          '<td>' + kuponSecimMetniHtml(k) + '</td>' +
          '<td><strong>' + esc(oranStr) + '</strong><div style="font-size:10.5px;color:var(--nx-muted);">AI ' + esc(fmtPct(pYuz)) + '</div></td>' +
          '<td>' + esc(fmtPara(tut, birim)) + '</td>' +
          '<td>' + durumRozeti(k.durum || "ACIK") + '</td>' +
          '<td style="white-space:nowrap;">' +
          ((modul === "iddaa" || modul === "tjk") ? '<button type="button" class="nx-a5-btn" data-fis-no="' + esc(kno) + '">Fiş PNG</button> ' : '') +
          '<button type="button" class="nx-a5-btn" data-wa-yukle="' + esc(kno) + '">WA Hazırla</button>' +
          '</td></tr>';
      }).join("") : '<tr><td colspan="6" style="text-align:center;color:var(--nx-muted);padding:16px;">Şu anda açık kupon/işlem yok.</td></tr>';

      pane.innerHTML = '<div class="nx-rad-tbl-wrap"><table class="nx-rad-tbl"><thead><tr><th>Kupon / İşlem</th><th>Seçimler &amp; Olasılık %</th><th>Oran / AI %</th><th>Tutar</th><th>Durum</th><th>İşlem</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
      pane.querySelectorAll("[data-fis-no]").forEach(function (b) {
        b.addEventListener("click", function () { fisModalAc(b.getAttribute("data-fis-no")); });
      });
      pane.querySelectorAll("[data-wa-yukle]").forEach(function (b) {
        b.addEventListener("click", function () {
          var kno = b.getAttribute("data-wa-yukle");
          var kp = list.find(function (x) { return String(x.kupon_no || x.islem_no || "") === kno; });
          if (kp) {
            state.aktifWaMetin = "@Nextr.tr • " + modul.toUpperCase() + " Kuponu (" + kno + ")\n" +
              "Oran/Komb: " + (kp.toplam_oran ? "@" + fmtOran(kp.toplam_oran) : (kp.kombinasyon_sayisi || "-")) +
              " | Misli: " + fmtPara(kp.yatirilan_tl || kp.yatirim_usdt || 0, birim) + "\n" +
              YASAL_UYARI;
            sekmeSec("wa");
            waCiz();
          }
        });
      });
    }

    function gecmisCiz() {
      var pane = document.getElementById("nxPaneGecmis");
      var list = (state.data && state.data.kupon_gecmisi) || [];
      var birim = (state.data && state.data.kasa_ozeti && state.data.kasa_ozeti.birim) || "₺";
      var q = trNorm(state.gecmisAra);
      var suz = list.filter(function (k) {
        var u = String(k.durum || "").toUpperCase();
        if (state.gecmisDurum === "kazandi" && u !== "KAZANDI") return false;
        if (state.gecmisDurum === "kaybetti" && u !== "KAYBETTI") return false;
        if (state.gecmisDurum === "iade" && u !== "IADE" && u !== "IPTAL_IADE") return false;
        if (q) {
          var hay = trNorm(JSON.stringify(k));
          if (hay.indexOf(q) === -1) return false;
        }
        return true;
      }).slice();

      suz.sort(function (a, b) {
        if (state.gecmisSira === "net_desc") return (num(b.net_kar_tl != null ? b.net_kar_tl : b.net_pnl_usdt, 0) - num(a.net_kar_tl != null ? a.net_kar_tl : a.net_pnl_usdt, 0));
        if (state.gecmisSira === "oran_desc") return (num(b.toplam_oran, 0) - num(a.toplam_oran, 0));
        return (num(b.olusturma_ts, 0) - num(a.olusturma_ts, 0));
      });

      var rows = suz.length ? suz.slice(0, 80).map(function (k) {
        var kno = String(k.kupon_no || k.islem_no || "-");
        var drm = String(k.durum || "").toUpperCase();
        var netVal = num(k.net_kar_tl != null ? k.net_kar_tl : k.net_pnl_usdt, 0);
        var tutVal = num(k.yatirilan_tl != null ? k.yatirilan_tl : k.yatirim_usdt, 0);
        var oranStr = k.toplam_oran ? "@" + fmtOran(k.toplam_oran) : (k.kombinasyon_sayisi ? (k.kombinasyon_sayisi + " Komb") : "-");
        return '<tr class="' + durumSatirSinifi(drm) + '">' +
          '<td><strong>' + esc(kno) + '</strong><div style="font-size:10.5px;">' + esc(k.tarih_str || "") + '</div></td>' +
          '<td>' + kuponSecimMetniHtml(k) + '</td>' +
          '<td>' + esc(oranStr) + '</td>' +
          '<td>' + esc(fmtPara(tutVal, birim)) + '</td>' +
          '<td><strong>' + (netVal >= 0 ? "+" : "") + esc(fmtPara(netVal, birim)) + '</strong></td>' +
          '<td>' + durumRozeti(drm) + '</td>' +
          '<td>' + ((modul === "iddaa" || modul === "tjk") ? '<button type="button" class="nx-a5-btn" data-gfis="' + esc(kno) + '">Fiş</button>' : '-') + '</td>' +
          '</tr>';
      }).join("") : '<tr><td colspan="7" style="text-align:center;color:var(--nx-muted);padding:16px;">Geçmiş kayıt bulunamadı.</td></tr>';

      pane.innerHTML = [
        '<div class="nx-rad-toolbar">',
        '  <div class="nx-rad-chips">',
        '    <input type="search" id="nxGecmisAra" class="nx-a5-input" value="' + esc(state.gecmisAra) + '" placeholder="Geçmişte ara (takım, kupon no...)" style="width:180px;padding:4px 8px;">',
        '    <button type="button" class="nx-rad-chip' + (state.gecmisDurum === "tumu" ? " is-active" : "") + '" data-gd="tumu">Tümü (' + list.length + ')</button>',
        '    <button type="button" class="nx-rad-chip' + (state.gecmisDurum === "kazandi" ? " is-active" : "") + '" data-gd="kazandi">Kazandı</button>',
        '    <button type="button" class="nx-rad-chip' + (state.gecmisDurum === "kaybetti" ? " is-active" : "") + '" data-gd="kaybetti">Kaybetti</button>',
        '    <button type="button" class="nx-rad-chip' + (state.gecmisDurum === "iade" ? " is-active" : "") + '" data-gd="iade">İade</button>',
        '  </div>',
        '  <div class="nx-rad-sorts">',
        '    <span style="font-size:11px;color:var(--nx-muted);">Sırala:</span>',
        '    <button type="button" class="nx-rad-sort' + (state.gecmisSira === "tarih_desc" ? " is-active" : "") + '" data-gs="tarih_desc">Tarih ↓</button>',
        '    <button type="button" class="nx-rad-sort' + (state.gecmisSira === "net_desc" ? " is-active" : "") + '" data-gs="net_desc">Net K/Z ↓</button>',
        '    <button type="button" class="nx-rad-sort' + (state.gecmisSira === "oran_desc" ? " is-active" : "") + '" data-gs="oran_desc">Oran ↓</button>',
        '  </div>',
        '</div>',
        '<div class="nx-rad-tbl-wrap"><table class="nx-rad-tbl"><thead><tr><th>Kupon No / Tarih</th><th>Seçimler</th><th>Oran</th><th>Misli</th><th>Net K/Z</th><th>Sonuç</th><th>Fiş</th></tr></thead><tbody>' + rows + '</tbody></table></div>'
      ].join("\n");

      var ga = document.getElementById("nxGecmisAra");
      if (ga) ga.addEventListener("input", function () {
        state.gecmisAra = ga.value;
        gecmisCiz();
        var el = document.getElementById("nxGecmisAra");
        if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
      });
      pane.querySelectorAll("[data-gd]").forEach(function (b) {
        b.addEventListener("click", function () { state.gecmisDurum = b.getAttribute("data-gd"); gecmisCiz(); });
      });
      pane.querySelectorAll("[data-gs]").forEach(function (b) {
        b.addEventListener("click", function () { state.gecmisSira = b.getAttribute("data-gs"); gecmisCiz(); });
      });
      pane.querySelectorAll("[data-gfis]").forEach(function (b) {
        b.addEventListener("click", function () { fisModalAc(b.getAttribute("data-gfis")); });
      });
    }

    function sepetMesajKur() {
      if (state.aktifWaMetin) return state.aktifWaMetin;
      var lines = ["@Nextr.tr • " + modul.toUpperCase() + " Otonom Takip Sepeti"];
      var topOran = 1.0;
      state.sepet.forEach(function (m, i) {
        var o = num(m.oran, 1.0);
        if (o && o > 1.0) topOran *= o;
        lines.push((i + 1) + ". [" + (m.brans || modul) + "] " + (m.mac || "-") + " (" + (m.market || "-") + " @" + fmtOran(m.oran) + " | AI " + fmtPct(m.konsensus_p) + ")");
      });
      if (!state.sepet.length) lines.push("(Canlı Radar tablosundan '+ Sepet' ile seçim ekleyin veya altta manuel yazın)");
      else lines.push("Birleşik Oran: @" + topOran.toFixed(2) + " • Kodlu Takip: https://nextr.tr/" + modul + "/");
      lines.push(YASAL_UYARI);
      return lines.join("\n");
    }

    function sunucudanAlicilariYukle() {
      fetch(state.apiBase + "/api/admin/bildirim-listesi?modul=" + encodeURIComponent(modul), { credentials: "include" })
        .then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); })
        .then(function (d) {
          if (d && Array.isArray(d.alicilar)) {
            state.alicilar = d.alicilar;
            aliciKaydetLocal();
            waCiz();
          }
        })
        .catch(function () {});
    }

    function waCiz() {
      var pane = document.getElementById("nxPaneWa");
      var mevcutMesaj = sepetMesajKur();
      var manuelTelStr = state.manuelTelStr || "";

      var alRows = state.alicilar.length ? state.alicilar.map(function (a, i) {
        var idStr = String(a.id || ("loc-" + i));
        var aktif = a.aktif !== false;
        return '<tr class="' + (aktif ? "nx-row-kazandi" : "nx-row-iade") + '">' +
          '<td><strong>' + esc(a.ad_soyad || "Üye") + '</strong></td>' +
          '<td>' + esc(a.telefon || "-") + '</td>' +
          '<td>' + esc(a.bitis_tarihi || "Süresiz") + '</td>' +
          '<td><button type="button" class="nx-a5-btn" data-al-toggle="' + esc(idStr) + '">' + (aktif ? "✓ Aktif" : "Pasif") + '</button></td>' +
          '<td><button type="button" class="nx-a5-btn" data-al-sil="' + esc(idStr) + '">Sil</button></td>' +
          '</tr>';
      }).join("") : '<tr><td colspan="5" style="text-align:center;color:var(--nx-muted);">Kayıtlı alıcı yok. Yukarıdaki formu veya CSV Yükle butonunu kullanın.</td></tr>';

      var manRows = state.manuelKayitlar.length ? state.manuelKayitlar.map(function (r) {
        return '<tr><td><strong>' + esc(r.kod) + '</strong></td><td>' + esc(r.baslik) + '</td><td>' + esc(r.detay) + '</td><td>' + esc(r.durum) + '</td><td><button type="button" class="nx-a5-btn" data-mn-sil="' + esc(String(r.id)) + '">Sil</button></td></tr>';
      }).join("") : '<tr><td colspan="5" style="color:var(--nx-muted);text-align:center;">Özel kayıt yok.</td></tr>';

      pane.innerHTML = [
        '<!-- UST PANEL: MANUEL WHATSAPP + JSON/CSV + SEPET -->',
        '<div class="nx-rad-wa-top">',
        '  <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">',
        '    <strong style="font-size:13px;">@Nextr.tr Toplu WhatsApp, JSON/CSV &amp; Manuel Kupon Gönderimi (Üst Panel)</strong>',
        '    <div style="display:flex;gap:6px;flex-wrap:wrap;">',
        '      <button type="button" class="nx-a5-btn" id="nxWaJsonIndir">JSON İndir</button>',
        '      <button type="button" class="nx-a5-btn" id="nxWaCsvIndir">CSV İndir</button>',
        '      <label class="nx-a5-btn" style="cursor:pointer;">CSV Alıcı Yükle<input type="file" id="nxWaCsvYukle" accept=".csv,.txt" style="display:none;"></label>',
        '      <button type="button" class="nx-a5-btn" id="nxWaSepetTemizle">Sepeti Temizle (' + state.sepet.length + ')</button>',
        '    </div>',
        '  </div>',
        '  <div style="display:grid;grid-template-columns:1fr;gap:6px;margin-bottom:8px;">',
        '    <input type="text" id="nxWaManuelTelListe" class="nx-a5-input" value="' + esc(manuelTelStr) + '" placeholder="Sıralı alıcı numaraları (; ile ayırın, ör: 05413863819;054233xxxxx)">',
        '    <textarea id="nxWaMesajMetni" class="nx-a5-input" rows="4">' + esc(mevcutMesaj) + '</textarea>',
        '  </div>',
        '  <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">',
        '    <button type="button" class="nx-a5-btn nx-a5-btn-primary" id="nxWaOtoTekTekBtn">@Nextr.tr Aktif + Sıralı Listeye Otomatik Tek Tek Gönder (:5000)</button>',
        '    <button type="button" class="nx-a5-btn" id="nxWaMeKuyrukBtn">wa.me Sıralı Kuyruk Oluştur (Tek Tek)</button>',
        '    <span id="nxWaDurumMsg" style="font-size:11.5px;color:var(--nx-muted);"></span>',
        '  </div>',
        '  <div id="nxWaKuyrukHost" style="margin-top:8px;"></div>',
        '</div>',

        '<!-- ORTA: MANUEL KAYIT & TAHMIN EKLE -->',
        '<form id="nxMnForm" class="nx-a5-actions" style="margin-bottom:8px;flex-wrap:wrap;gap:6px;">',
        '  <input type="text" id="nxMnKod" class="nx-a5-input" placeholder="Kod (ör. BJK)" style="width:110px;" required>',
        '  <input type="text" id="nxMnBaslik" class="nx-a5-input" placeholder="Tahmin / Oran" style="width:160px;" required>',
        '  <input type="text" id="nxMnDetay" class="nx-a5-input" placeholder="Açıklama / değer" style="flex:1 1 160px;">',
        '  <button type="submit" class="nx-a5-btn nx-a5-btn-primary">+ Kayıt Ekle</button>',
        '</form>',
        '<div class="nx-rad-tbl-wrap" style="margin-bottom:12px;"><table class="nx-rad-tbl"><thead><tr><th>Kod</th><th>Başlık</th><th>Detay</th><th>Durum</th><th>İşlem</th></tr></thead><tbody>' + manRows + '</tbody></table></div>',

        '<!-- ALT PANEL: LISANSLI ALICI LISTESI (AKTIF / PASIF / MANUEL EKLE) -->',
        '<div style="border:1px solid var(--nx-border);border-radius:8px;padding:10px 12px;">',
        '  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:6px;">',
        '    <strong style="font-size:13px;">' + esc(modul.toUpperCase()) + ' WhatsApp Bildirim &amp; Lisanslı Alıcı Listesi</strong>',
        '    <button type="button" class="nx-a5-btn" id="nxAlSunucuSync">Sunucu Listesini Çek (:5000)</button>',
        '  </div>',
        '  <form id="nxAlEkleForm" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:6px;margin-bottom:8px;">',
        '    <input type="text" id="nxAlAd" class="nx-a5-input" placeholder="Ad Soyad" required>',
        '    <input type="text" id="nxAlTel" class="nx-a5-input" placeholder="WhatsApp Tel (05xx)" required>',
        '    <input type="date" id="nxAlBitis" class="nx-a5-input" title="Lisans Bitiş Tarihi">',
        '    <button type="submit" class="nx-a5-btn nx-a5-btn-primary">+ Alıcı Ekle (Aktif)</button>',
        '  </form>',
        '  <div class="nx-rad-tbl-wrap"><table class="nx-rad-tbl"><thead><tr><th>Ad Soyad</th><th>Telefon</th><th>Lisans Bitiş</th><th>Durum</th><th>Sil</th></tr></thead><tbody>' + alRows + '</tbody></table></div>',
        '</div>'
      ].join("\n");

      document.getElementById("nxWaManuelTelListe").addEventListener("input", function (ev) {
        state.manuelTelStr = ev.target.value;
      });
      document.getElementById("nxWaMesajMetni").addEventListener("input", function (ev) {
        state.aktifWaMetin = ev.target.value;
      });
      document.getElementById("nxWaSepetTemizle").addEventListener("click", function () {
        state.sepet = [];
        state.aktifWaMetin = "";
        canliCiz();
        waCiz();
      });
      document.getElementById("nxWaJsonIndir").addEventListener("click", function () {
        indirDosya("nextr_" + modul + "_durum.json", JSON.stringify(state.data || {}, null, 2), "application/json;charset=utf-8");
      });
      document.getElementById("nxWaCsvIndir").addEventListener("click", function () {
        var sat = ["kod;ad;grup;zaman;market;oran;ai_pct;ev_pct;karar"];
        ((state.data && state.data.canli_maclar) || []).forEach(function (m) {
          sat.push([m.mac_kodu, m.mac, m.brans, m.saat_dk, m.market, m.oran, m.konsensus_p, m.ev_pct, m.karar].map(function (v) { return '"' + String(v == null ? "" : v).replace(/"/g, '""') + '"'; }).join(";"));
        });
        indirDosya("nextr_" + modul + "_radar.csv", "\uFEFF" + sat.join("\n"), "text/csv;charset=utf-8");
      });
      document.getElementById("nxWaCsvYukle").addEventListener("change", function (ev) {
        var f = ev.target.files && ev.target.files[0];
        if (!f) return;
        var rd = new FileReader();
        rd.onload = function () {
          String(rd.result || "").split(/\r?\n/).forEach(function (ln) {
            var p = ln.split(/[;,\t]+/);
            if (p.length >= 2) {
              var t = telNorm(p[1]);
              if (t && !state.alicilar.some(function (a) { return telNorm(a.telefon) === t; })) {
                state.alicilar.unshift({ id: "loc-" + Date.now() + "-" + Math.random().toString(16).slice(2, 6), ad_soyad: p[0].trim() || "CSV Üye", telefon: t, moduller: [modul], aktif: true, bitis_tarihi: (p[2] || "").trim() });
              }
            } else if (p.length === 1) {
              var t1 = telNorm(p[0]);
              if (t1 && !state.alicilar.some(function (a) { return telNorm(a.telefon) === t1; })) {
                state.alicilar.unshift({ id: "loc-" + Date.now(), ad_soyad: "CSV Üye", telefon: t1, moduller: [modul], aktif: true, bitis_tarihi: "" });
              }
            }
          });
          aliciKaydetLocal();
          waCiz();
        };
        rd.readAsText(f, "utf-8");
      });

      function tumHedefNumaralar() {
        var list = [];
        var seen = {};
        state.alicilar.forEach(function (a) {
          if (a.aktif === false) return;
          var t = telNorm(a.telefon);
          if (t && !seen[t]) { seen[t] = true; list.push({ ad: a.ad_soyad || "Lisanslı Üye", tel: t }); }
        });
        String(document.getElementById("nxWaManuelTelListe").value || "").split(/[;,\n]+/).forEach(function (raw) {
          var t = telNorm(raw);
          if (t && !seen[t]) { seen[t] = true; list.push({ ad: "Manuel Liste", tel: t }); }
        });
        return list;
      }

      document.getElementById("nxWaMeKuyrukBtn").addEventListener("click", function () {
        var txt = document.getElementById("nxWaMesajMetni").value.trim() || sepetMesajKur();
        var targets = tumHedefNumaralar();
        var hostK = document.getElementById("nxWaKuyrukHost");
        if (!targets.length) {
          hostK.innerHTML = '<div style="font-size:12px;color:#b91c1c;">En az bir aktif alıcı veya `;` ile ayrılmış numara girin.</div>';
          return;
        }
        hostK.innerHTML = '<div style="font-size:11.5px;margin-bottom:5px;color:var(--nx-muted);">WhatsApp tek linkte birden çok kişiye otomatik gönderime izin vermediği için <strong>' + targets.length + '</strong> numara sıralı tek-tık kuyruğa alındı:</div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:6px;">' +
          targets.map(function (tg, i) {
            var d = tg.tel.replace(/\D/g, "");
            return '<a class="nx-a5-btn" href="https://wa.me/' + esc(d) + '?text=' + encodeURIComponent(txt) + '" target="_blank" rel="noopener noreferrer">' + (i + 1) + '. ' + esc(tg.ad) + ' (' + esc(tg.tel) + ')</a>';
          }).join("") + '</div>';
      });

      document.getElementById("nxWaOtoTekTekBtn").addEventListener("click", function () {
        var txt = document.getElementById("nxWaMesajMetni").value.trim() || sepetMesajKur();
        var manuelList = String(document.getElementById("nxWaManuelTelListe").value || "").split(/[;,\n]+/).map(telNorm).filter(Boolean);
        var stEl = document.getElementById("nxWaDurumMsg");
        stEl.textContent = "Gönderiliyor...";
        fetch(state.apiBase + "/api/admin/bildirim-gonder", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ modul: modul, mesaj: txt, manuel_telefonlar: manuelList, lisansli_dahil: true, gecikme_aktif: true })
        })
          .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
          .then(function (res) {
            if (res.ok && res.j && res.j.ok) {
              stEl.textContent = "Tamamlandı: " + (res.j.gonderilen || 0) + " kişiye tek tek @Nextr.tr adıyla gönderildi.";
              stEl.style.color = "#047857";
            } else {
              stEl.textContent = (res.j && res.j.hata) || "Sunucu hatası veya Admin oturumu gerekli; 'wa.me Sıralı Kuyruk' butonunu kullanabilirsiniz.";
              stEl.style.color = "#b91c1c";
            }
          })
          .catch(function () {
            stEl.textContent = "Lokal :5000 köprüsü kapalı; 'wa.me Sıralı Kuyruk' butonundan tek tek gönderebilirsiniz.";
            stEl.style.color = "#b91c1c";
          });
      });

      document.getElementById("nxAlSunucuSync").addEventListener("click", sunucudanAlicilariYukle);
      document.getElementById("nxAlEkleForm").addEventListener("submit", function (ev) {
        ev.preventDefault();
        var ad = document.getElementById("nxAlAd").value.trim();
        var tel = telNorm(document.getElementById("nxAlTel").value.trim());
        var bit = document.getElementById("nxAlBitis").value.trim();
        if (!ad || !tel) return;
        var row = { id: "loc-" + Date.now(), ad_soyad: ad, telefon: tel, moduller: [modul], bitis_tarihi: bit, aktif: true };
        state.alicilar.unshift(row);
        aliciKaydetLocal();
        fetch(state.apiBase + "/api/admin/bildirim-listesi", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ad_soyad: ad, telefon: tel, moduller: [modul], bitis_tarihi: bit, aktif: true })
        }).then(sunucudanAlicilariYukle).catch(function () {});
        waCiz();
      });

      document.getElementById("nxMnForm").addEventListener("submit", function (ev) {
        ev.preventDefault();
        var k = document.getElementById("nxMnKod").value.trim();
        var b = document.getElementById("nxMnBaslik").value.trim();
        var d = document.getElementById("nxMnDetay").value.trim();
        if (!k || !b) return;
        state.manuelKayitlar.unshift({ id: Date.now(), kod: k, baslik: b, detay: d, durum: "Aktif" });
        manuelKaydetLocal();
        waCiz();
      });

      pane.querySelectorAll("[data-mn-sil]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var id = btn.getAttribute("data-mn-sil");
          state.manuelKayitlar = state.manuelKayitlar.filter(function (x) { return String(x.id) !== String(id); });
          manuelKaydetLocal();
          waCiz();
        });
      });

      pane.querySelectorAll("[data-al-toggle]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var id = btn.getAttribute("data-al-toggle");
          var target = state.alicilar.find(function (x, idx) { return String(x.id || ("loc-" + idx)) === id; });
          if (target) {
            target.aktif = !(target.aktif !== false);
            aliciKaydetLocal();
            fetch(state.apiBase + "/api/admin/bildirim-listesi", {
              method: "POST",
              credentials: "include",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ id: target.id, ad_soyad: target.ad_soyad, telefon: target.telefon, moduller: target.moduller || [modul], bitis_tarihi: target.bitis_tarihi || "", aktif: target.aktif })
            }).catch(function () {});
            waCiz();
          }
        });
      });

      pane.querySelectorAll("[data-al-sil]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var id = btn.getAttribute("data-al-sil");
          state.alicilar = state.alicilar.filter(function (x, idx) { return String(x.id || ("loc-" + idx)) !== id; });
          aliciKaydetLocal();
          if (id.indexOf("loc-") !== 0) {
            fetch(state.apiBase + "/api/admin/bildirim-listesi/" + encodeURIComponent(id), { method: "DELETE", credentials: "include" }).catch(function () {});
          }
          waCiz();
        });
      });
    }

    function veriYukle() {
      var canliUrl = state.apiBase + "/api/" + modul + "/durum";
      var snapAd = modul + "_snapshot.json?t=" + Date.now();
      var adaylar = [canliUrl, snapAd, "../" + snapAd, "../../" + snapAd];
      var i = 0;
      function dene() {
        if (i >= adaylar.length) return;
        var u = adaylar[i++];
        var ctrl = (typeof AbortController !== "undefined") ? new AbortController() : null;
        var timer = ctrl ? setTimeout(function () { try { ctrl.abort(); } catch (_) {} }, 2600) : null;
        fetch(u, ctrl ? { signal: ctrl.signal, credentials: "include" } : {})
          .then(function (r) { if (timer) clearTimeout(timer); return r.ok ? r.json() : Promise.reject(r.status); })
          .then(function (d) {
            if (d && d.ok) {
              state.data = d;
              state.kullanilanUrl = u;
              kpiCiz();
              canliCiz();
              aktifCiz();
              gecmisCiz();
              waCiz();
              if (global.NexTRUstBar && typeof global.NexTRUstBar.otomatikEkranaSigdir === "function") {
                setTimeout(global.NexTRUstBar.otomatikEkranaSigdir, 80);
              }
            } else {
              dene();
            }
          })
          .catch(function () { if (timer) clearTimeout(timer); dene(); });
      }
      dene();
    }

    document.getElementById("nxRadYenileBtn").addEventListener("click", veriYukle);
    sunucudanAlicilariYukle();
    veriYukle();
  }

  global.NexTRRadarOrtak = { mount: mount };
})(window);
