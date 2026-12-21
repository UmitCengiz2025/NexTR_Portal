/* NexTR v116 — MT5 Kokpit Doğruluk, US100->USTEC Eşitlemesi, Hızlı Filtreler & Sembol Detay Çekmecesi */
(function () {
  if (window.__nxMt5UnchainedKokpitV116) return;
  window.__nxMt5UnchainedKokpitV116 = true;

  var aktifSekme = "matris";
  var hizliFiltre = "tumu";
  var seciliDetaySembol = "";
  var sayfa = 1;
  var satirLimit = 50;
  var aramaMetni = "";
  var siralaTers = false;
  var sonPaket = null;
  var sonDenetim = null;

  function kanonikSembol(s) {
    var u = String(s || "").toUpperCase().trim();
    if (!u) return "";
    if (u.indexOf("USTEC") !== -1 || u.indexOf("US100") !== -1 || u.indexOf("NAS100") !== -1 || u.indexOf("NDX100") !== -1 || u.indexOf("NQ100") !== -1) return "USTEC";
    if (u.indexOf("DE40") !== -1 || u.indexOf("GER40") !== -1 || u.indexOf("GER30") !== -1 || u.indexOf("DAX40") !== -1) return "DE40";
    if (u.indexOf("US500") !== -1 || u.indexOf("SPX500") !== -1 || u.indexOf("SP500") !== -1) return "US500";
    if (u.indexOf("UK100") !== -1 || u.indexOf("FTSE100") !== -1) return "UK100";
    if (u.indexOf("XAU") !== -1 || u.indexOf("GOLD") !== -1) return "XAUUSD";
    if (u.indexOf("XAG") !== -1 || u.indexOf("SILVER") !== -1) return "XAGUSD";
    return u.slice(0, 6);
  }
  function dinamikRejimEsikleri(rej) {
    var r = String(rej || "").toUpperCase();
    if (r.indexOf("EKSTREM") !== -1) return { min: 7, max: 72 };
    if (r.indexOf("TREND") !== -1) return { min: 10, max: 78 };
    return { min: 14, max: 60 };
  }

  function esc(v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function fmtNum(v, dec) {
    var n = Number(v);
    return Number.isFinite(n) ? n.toFixed(dec) : "—";
  }
  function fmtUsd(v) {
    var n = Number(v);
    if (!Number.isFinite(n)) return "—";
    return (n >= 0 ? "+" : "") + "$" + Math.abs(n).toFixed(2);
  }
  function setTxt(id, val) {
    var el = document.getElementById(id);
    if (el) el.textContent = val;
  }
  function fmtFiyat(v, sem) {
    var n = Number(v);
    if (!Number.isFinite(n) || n <= 0) return "—";
    var s = kanonikSembol(sem);
    var hane = (s.indexOf("JPY") !== -1 || s.indexOf("XAG") !== -1) ? 3 : ((s.indexOf("XAU") !== -1 || s.indexOf("DE40") !== -1 || s.indexOf("USTEC") !== -1 || s.indexOf("US500") !== -1 || s.indexOf("UK100") !== -1 || n > 50) ? 2 : 5);
    return n.toFixed(hane);
  }

  function kararRozetSinifi(r) {
    var tip = String(r.karar_tip || "").toUpperCase();
    if (tip === "ACIK" || Number(r.acik_lot || 0) > 0) {
      return Number(r.anlik_net_usd || 0) < 0 ? "mk-badge-acik-neg" : "mk-badge-acik";
    }
    if (tip === "HAZIR") return "mk-badge-hazir";
    return "mk-badge-bekle";
  }

  function ustHayaletSeritGuncelle() {
    var hyMap = (sonPaket && sonPaket.hayalet_biletler) ? sonPaket.hayalet_biletler : {};
    var adaylar = [];
    if (sonPaket && Array.isArray(sonPaket.aktif_kuponlar) && sonPaket.aktif_kuponlar.length) {
      adaylar = sonPaket.aktif_kuponlar;
    } else if (sonPaket && Array.isArray(sonPaket.acik_pozisyonlar) && sonPaket.acik_pozisyonlar.length) {
      adaylar = sonPaket.acik_pozisyonlar;
    } else if (sonDenetim && Array.isArray(sonDenetim.pozisyonlar) && sonDenetim.pozisyonlar.length) {
      adaylar = sonDenetim.pozisyonlar;
    }
    if (!adaylar.length) {
      setTxt("mk-acik-ana", "0 Açık · $0.00");
      setTxt("mk-ust-hayalet-ozet", "Hayalet SL/TP: Beklemede | Broker SL/TP: 0.0 (Gizli)");
      return;
    }
    var topKar = 0;
    adaylar.forEach(function (x) {
      topKar += Number(x.net_kar != null ? x.net_kar : (x.net_usd != null ? x.net_usd : (x.kar || x.profit || 0)));
    });
    setTxt("mk-acik-ana", adaylar.length + " Açık Bilet · " + fmtUsd(topKar));
    var secSem = kanonikSembol(seciliDetaySembol || "");
    var p = adaylar.find(function (x) { return kanonikSembol(x.sembol || x.symbol) === secSem; }) || adaylar[0];
    var sem = kanonikSembol(p.sembol || p.symbol);
    var yon = String(p.yon || p.tip || p.type || "").toUpperCase();
    var hy = hyMap[String(p.ticket || "")] || {};
    var sl = Number(p.hayalet_sl || p.sanal_sl || hy.sanal_sl || 0);
    var tp = Number(p.hayalet_tp || hy.hayalet_tp || 0);
    var ek = adaylar.length > 1 ? (" (+" + (adaylar.length - 1) + ")") : "";
    setTxt("mk-ust-hayalet-ozet",
      (sem || "—") + " " + (yon || "—") + " · Hayalet SL: " + fmtFiyat(sl, sem) + " · TP: " + fmtFiyat(tp, sem) + ek + " | Broker SL/TP: 0.0 (Gizli)"
    );
  }

  function sekmeSec(ad) {
    aktifSekme = ad;
    sayfa = 1;
    document.querySelectorAll("#mk-sekmeler [data-mk-sekme]").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-mk-sekme") === ad);
    });
    ["matris", "pozisyonlar", "kalib", "denetim"].forEach(function (k) {
      var p = document.getElementById("mk-panel-" + k);
      if (p) p.classList.toggle("acik", k === ad);
    });
    var hf = document.getElementById("mk-hizli-filtreler");
    if (hf) hf.style.display = (ad === "matris") ? "flex" : "none";
    tabloyuCiz();
  }

  function detayCekmecesiAc(sem) {
    var kSem = kanonikSembol(sem);
    if (!kSem || !sonPaket || !Array.isArray(sonPaket.gecit_matris)) return;
    var row = sonPaket.gecit_matris.find(function (x) { return kanonikSembol(x.sembol) === kSem; });
    if (!row) return;
    seciliDetaySembol = kSem;
    var cek = document.getElementById("mk-detay-cekmece");
    if (cek) cek.classList.add("acik");
    setTxt("mk-detay-baslik", row.sembol + " (" + (row.varlik_tip || "Forex") + ")" + (row.broker_alias ? (" · Broker: " + row.broker_alias) : ""));
    var rEl = document.getElementById("mk-detay-karar-rozet");
    if (rEl) {
      rEl.textContent = row.gercek_karar || "BEKLE";
      rEl.className = "mk-badge " + kararRozetSinifi(row);
    }
    var hyTxt = Number(row.acik_lot || 0) > 0
      ? ("Hayalet SL: " + fmtFiyat(row.hayalet_sl, row.sembol) + " · TP: " + fmtFiyat(row.hayalet_tp, row.sembol) + " · Broker SL/TP: 0.0")
      : ("Aktif Rejim: " + (row.aktif_rejim === "EKSTREM_DONUS" ? "Ekstrem Dönüş" : "Trend Kilidi") + " · Dinamik Eşik: " + fmtNum(row.atr_esnek_carpan || 4.0, 2) + "×");
    setTxt("mk-detay-hayalet", hyTxt);
    var ol = document.getElementById("mk-detay-maddeler");
    if (ol) {
      var maddeler = Array.isArray(row.ozet_3_madde) && row.ozet_3_madde.length
        ? row.ozet_3_madde
        : [
            "Sinyal & Trend: " + (row.yon || "-") + " · AMA400 uzaklığı " + fmtNum(row.ama400_uzaklik_atr || 0, 2) + "× ATR.",
            "Getiri & Maliyet: EV=" + (row.ev_pct != null ? fmtNum(row.ev_pct, 1) + "%" : "—") + " · Spread=" + fmtNum(row.spread_pts || 0, 1) + " pt.",
            "Karar: " + (row.gercek_karar || row.sebep || "BEKLE"),
          ];
      ol.innerHTML = maddeler.map(function (m) { return "<li>" + esc(m) + "</li>"; }).join("");
    }
    ustHayaletSeritGuncelle();
    tabloyuCiz();
  }

  function ustRozetGuncelle(hm) {
    if (!hm) return;
    var mod = String(hm.mod || "DEMO").toUpperCase();
    var canli = Boolean(hm.canli_hesap);
    var rEl = document.getElementById("mt5-hesap-mod-rozet");
    if (rEl) {
      rEl.textContent = (canli ? "CANLI HESAP" : (mod + " HESAP")) + (hm.login && hm.login !== "-" ? (" #" + hm.login) : "");
      rEl.className = "mt5-pill " + (canli ? "is-live" : "is-demo");
    }
  }

  function cizPaket(d) {
    sonPaket = d;
    var h = d.hesap || {};
    var hm = d.hesap_modu || {};
    var pp = d.piramit_plani || {};
    ustRozetGuncelle(hm);

    var modAd = Boolean(h.canli_hesap) ? "CANLI" : (h.mod || "DEMO");
    var kalStr = "1:" + (h.kaldirac || 200);
    setTxt("mk-hesap-modu", modAd + " · " + kalStr);
    setTxt("mk-hesap-sunucu-detay", "Sunucu: " + (h.sunucu || "—") + " · Oto Tavan: " + fmtNum(h.kaldirac_lot_tavan || 0.01, 2) + "L");

    var pDurum = document.getElementById("mk-piyasa-durum");
    if (pDurum) {
      pDurum.textContent = d.piyasa_acik ? "Piyasa Açık" : "Piyasa Kapalı";
      pDurum.className = "mk-badge " + (d.piyasa_acik ? "mk-badge-acik" : "mk-badge-bekle");
    }

    var bazV = Number(h.baz_sermaye_usd != null ? h.baz_sermaye_usd : h.bakiye_usd);
    setTxt("mk-kasa-ana", "Bakiye: $" + fmtNum(bazV, 2));
    var mlTxt = Number(h.teminat_seviyesi_pct || 0) > 0 ? ("%" + fmtNum(h.teminat_seviyesi_pct, 0)) : "Serbest";
    setTxt("mk-kasa-alt", "Özvarlık: $" + fmtNum(h.ozvarlik_usd, 2) + " · Teminat: " + mlTxt);

    setTxt("mk-sistem-durum-ana", d.sistem_durum_ozet || "Sistem Aktif");
    var ik = d.ileri_kantitatif_ozet || {};
    var ikNot = ik.ornek_sayisi ? (" · Mutabakat: %" + fmtNum(ik.mutabakat_orani_pct || 100, 0) + " (" + fmtNum(ik.ort_uygulama_sapmasi_bps || 0, 1) + " bps)") : "";
    setTxt("mk-sistem-durum-alt", "Güncelleme: " + (d.tick_zaman || d.guncelleme_utc || "Anlık") + " · Kısmi Hasat: +$" + fmtNum(h.kismi_hasat_esik_usd || 150, 0) + ikNot);

    var gm = Array.isArray(d.gecit_matris) ? d.gecit_matris : [];
    var hazirSay = gm.filter(function (x) { return x.karar_tip === "HAZIR"; }).length;
    var acikSay = gm.filter(function (x) { return x.karar_tip === "ACIK" || Number(x.acik_lot || 0) > 0; }).length;
    var bekleSay = Math.max(0, gm.length - hazirSay - acikSay);
    setTxt("mk-cnt-tumu", String(gm.length));
    setTxt("mk-cnt-hazir", String(hazirSay));
    setTxt("mk-cnt-acik", String(acikSay));
    setTxt("mk-cnt-bekle", String(bekleSay));
    setTxt("mk-acik-sayac", String((d.acik_pozisyonlar || []).length));

    ustHayaletSeritGuncelle();
    tabloyuCiz();
    if (seciliDetaySembol) detayCekmecesiAc(seciliDetaySembol);
  }

  function cizDenetim(d) {
    sonDenetim = d;
    if (d.hesap_modu) ustRozetGuncelle({ mod: d.hesap_modu, canli_hesap: d.canli_hesap });
    setTxt("mk-denetim-ozet-satir", d.ozet_satir || "Denetim hazır");
    var pre = document.getElementById("mk-denetim-pre");
    if (pre) pre.textContent = d.rapor_metni || "Denetim metni alınamadı.";
    ustHayaletSeritGuncelle();
    tabloyuCiz();
  }

  var _nxOncekiFazHarita = {};
  function _nxSeansBilgisiHesapla(varlikTipi) {
    var simdi = new Date();
    var topDk = (simdi.getUTCHours() * 60) + simdi.getUTCMinutes();
    var gun = simdi.getUTCDay();
    if (gun === 0 || gun === 6) {
      return { yuzde: 0, cakBas: 54, cakGen: 13, etiket: "Hafta Sonu Kapalı", kalan: "Pazartesi açılış", renk: "#64748b" };
    }
    var acilisDk = 480;   // 08:00 UTC
    var kapanisDk = 1260; // 21:00 UTC
    var kalanAcilis = topDk < acilisDk ? (acilisDk - topDk) : (1440 - topDk + acilisDk);
    var kalanKapanis = topDk <= kapanisDk ? (kapanisDk - topDk) : 0;
    var oran = Math.max(2, Math.min(100, (topDk / 1440) * 100));
    return {
      yuzde: oran,
      cakBas: 54.1, // 13:00 UTC Ortak Cakisma Baslangic
      cakGen: 12.5, // 16:00 UTC Ortak Cakisma Bitis
      etiket: "Açılışa: " + kalanAcilis + " dk · Kapanışa: " + kalanKapanis + " dk",
      kalan: kalanKapanis > 0 ? ("Kapanışa " + kalanKapanis + " dk") : ("Açılışa " + kalanAcilis + " dk"),
      renk: (topDk >= 780 && topDk <= 960) ? "#10b981" : "#38bdf8"
    };
  }

  function fazHucresiHtml(r) {
    var yon = r.yon || "FLAT";
    var faz = r.faz_pct != null ? Math.max(0, Math.min(100, Number(r.faz_pct))) : 0;
    var esik = dinamikRejimEsikleri(r.aktif_rejim);
    var minK = r.min_konsensus_pct != null ? Number(r.min_konsensus_pct) : esik.min;
    var maxK = r.maks_faz_pct != null ? Number(r.maks_faz_pct) : esik.max;
    var sem = String(r.sembol || "");
    var onceki = Object.prototype.hasOwnProperty.call(_nxOncekiFazHarita, sem) ? _nxOncekiFazHarita[sem] : faz;
    _nxOncekiFazHarita[sem] = faz;
    var fark = faz - onceki;
    var ivme = fark > 0.2 ? "Artıyor (↗)" : (fark < -0.2 ? "Azalıyor (↘)" : "Sabit (→)");
    var barRenk = yon === "SELL" ? "#ef4444" : (yon === "BUY" ? "#10b981" : "#64748b");
    if (faz < minK) barRenk = "#f59e0b";
    else if (faz > maxK) barRenk = "#f97316";
    var genislik = Math.max(4, maxK - minK);
    var tip = yon + " | Dalga: %" + faz.toFixed(1) + " (" + ivme + ") | Limit: %" + minK + " - %" + maxK;

    return '<div title="' + esc(tip) + '" style="cursor:help;padding:4px 0;">'
      + '<div style="position:relative;height:8px;border-radius:4px;background:rgba(148,163,184,0.18);">'
      + '<div style="position:absolute;top:0;bottom:0;left:' + minK + '%;width:' + genislik + '%;background:rgba(16,185,129,0.16);"></div>'
      + '<div style="position:absolute;top:1px;bottom:1px;left:0;width:' + faz + '%;background:' + barRenk + ';border-radius:3px;"></div>'
      + '<div style="position:absolute;top:-3px;bottom:-3px;left:' + minK + '%;width:2px;background:#38bdf8;"></div>'
      + '<div style="position:absolute;top:-3px;bottom:-3px;left:' + maxK + '%;width:2px;background:#f43f5e;"></div>'
      + '</div></div>';
  }

  function tabloyuCiz() {
    var q = aramaMetni.trim().toLowerCase();
    var rows = [];
    if (aktifSekme === "pozisyonlar") {
      var pozlar = (sonPaket && Array.isArray(sonPaket.acik_pozisyonlar) && sonPaket.acik_pozisyonlar.length)
        ? sonPaket.acik_pozisyonlar.slice()
        : ((sonDenetim && Array.isArray(sonDenetim.pozisyonlar)) ? sonDenetim.pozisyonlar.slice() : []);
      var hyMap = (sonPaket && sonPaket.hayalet_biletler) ? sonPaket.hayalet_biletler : {};
      rows = pozlar.filter(function (p) {
        return !q || (String(p.ticket) + " " + (p.sembol || p.symbol || "") + " " + (p.yon || "")).toLowerCase().indexOf(q) !== -1;
      });
      if (siralaTers) rows.reverse();
      var topS = Math.max(1, Math.ceil(rows.length / satirLimit));
      if (sayfa > topS) sayfa = topS;
      var dilim = rows.slice((sayfa - 1) * satirLimit, sayfa * satirLimit);
      var tbP = document.getElementById("mk-tbody-poz");
      if (tbP) {
        if (!dilim.length) {
          tbP.innerHTML = '<tr><td colspan="9" class="mk-meta">Açık MT5 pozisyonu bulunmuyor.</td></tr>';
        } else {
          tbP.innerHTML = dilim.map(function (p) {
            var sem = kanonikSembol(p.sembol || p.symbol || "");
            var hy = hyMap[String(p.ticket)] || {};
            var net = Number(p.net_kar != null ? p.net_kar : (p.net_usd != null ? p.net_usd : (p.kar || p.profit || 0)));
            var hSl = p.hayalet_sl || p.sanal_sl || hy.sanal_sl || 0;
            var hTp = p.hayalet_tp || hy.hayalet_tp || 0;
            var bSl = Number(p.broker_sl != null ? p.broker_sl : (p.mt5_sl || 0));
            return "<tr data-sembol=\"" + esc(sem) + "\">"
              + "<td>#" + esc(p.ticket) + "</td>"
              + "<td><strong>" + esc(sem) + "</strong></td>"
              + '<td class="' + (p.yon === "BUY" ? "nx-pos" : "nx-neg") + '">' + esc(p.yon) + "</td>"
              + "<td>" + fmtNum(p.lot || p.volume, 2) + "</td>"
              + "<td>" + fmtFiyat(p.giris || p.acilis || p.price_open, sem) + "</td>"
              + "<td>" + fmtFiyat(hSl, sem) + "</td>"
              + "<td>" + fmtFiyat(hTp, sem) + "</td>"
              + "<td>" + (bSl === 0 ? "0.0 / 0.0 GİZLİ" : ("GÖRÜNÜR " + fmtFiyat(bSl, sem))) + "</td>"
              + '<td class="' + (net > 0 ? "nx-pos" : (net < 0 ? "nx-neg" : "")) + '">' + fmtUsd(net) + "</td>"
              + "</tr>";
          }).join("");
        }
      }
      setTxt("mk-sayfa-bilgi", "Sayfa " + sayfa + "/" + topS + " (" + rows.length + " kayıt)");
    } else if (aktifSekme === "matris") {
      var matris = (sonPaket && Array.isArray(sonPaket.gecit_matris)) ? sonPaket.gecit_matris.slice() : [];
      rows = matris.filter(function (r) {
        if (hizliFiltre === "hazir" && r.karar_tip !== "HAZIR") return false;
        if (hizliFiltre === "acik" && r.karar_tip !== "ACIK" && Number(r.acik_lot || 0) <= 0) return false;
        if (hizliFiltre === "bekle" && (r.karar_tip === "HAZIR" || r.karar_tip === "ACIK" || Number(r.acik_lot || 0) > 0)) return false;
        if (q) {
          var blob = (r.sembol + " " + (r.broker_alias || "") + " " + (r.varlik_tip || "") + " " + (r.yon || "") + " " + (r.gercek_karar || "") + " " + (r.sebep || "")).toLowerCase();
          if (blob.indexOf(q) === -1) return false;
        }
        return true;
      });
      rows.sort(function (a, b) {
        var ea = a.ev_pct != null ? Number(a.ev_pct) : -999;
        var eb = b.ev_pct != null ? Number(b.ev_pct) : -999;
        return siralaTers ? (ea - eb) : (eb - ea);
      });
      var topM = Math.max(1, Math.ceil(rows.length / satirLimit));
      if (sayfa > topM) sayfa = topM;
      var dM = rows.slice((sayfa - 1) * satirLimit, sayfa * satirLimit);
      var tbM = document.getElementById("mk-tbody-matris");
      if (tbM) {
        if (!dM.length) {
          tbM.innerHTML = '<tr><td colspan="6" class="mk-meta">Bu filtreye uyan varlık bulunamadı.</td></tr>';
        } else {
          tbM.innerHTML = dM.map(function (r) {
            var sp = r.spread_koruma || {};
            var hamRej = String(r.aktif_rejim || "TREND_KILIDI");
            var rejKod = hamRej.indexOf("FLAT") !== -1
              ? hamRej
              : (hamRej === "EKSTREM_DONUS" ? "Ekstrem Dönüş" : "Trend Kilidi");
            var evNum = r.ev_pct != null ? Number(r.ev_pct) : null;
            var evHalfW = evNum == null ? 0 : Math.min(50, Math.round(Math.abs(evNum) * 1.1));
            var evPos = (evNum != null && evNum >= 0);
            var evLeft = evPos ? 50 : (50 - evHalfW);
            var evClr = evPos ? "#10b981" : "#ef4444";
            var evTip = evNum == null ? "EV Ölçülmedi" : ("Beklenen Getiri (EV): " + (evNum >= 0 ? "+" : "") + evNum.toFixed(1) + "%");
            var evHtml = evNum == null ? '<span class="mk-meta">—</span>' : ('<div title="' + evTip + '" style="cursor:help;padding:4px 0;"><div style="position:relative;height:8px;border-radius:4px;background:rgba(148,163,184,0.18);"><div style="position:absolute;top:1px;bottom:1px;left:' + evLeft + '%;width:' + evHalfW + '%;background:' + evClr + ';border-radius:2px;"></div><div style="position:absolute;top:-3px;bottom:-3px;left:50%;width:2px;background:#94a3b8;"></div></div></div>');
            var aliasSub = r.broker_alias ? (" · Broker: " + r.broker_alias) : "";
            var selCls = kanonikSembol(r.sembol) === seciliDetaySembol ? "is-selected" : "";
            var spAtrPct = r.spread_h4_atr_pct != null ? Number(r.spread_h4_atr_pct) : null;
            var swp10Pct = r.swap_10g_tp_pct != null ? Number(r.swap_10g_tp_pct) : null;
            var malAlt = "Sp/ATR: " + (spAtrPct != null ? ("%" + spAtrPct.toFixed(1)) : "—") + " · 10G Swp: " + (swp10Pct != null ? ("%" + swp10Pct.toFixed(1)) : "—");
            var malBad = Boolean(sp.erken_stop_dondur) || (r.spread_atr_izin === false) || (r.swap_10g_izin === false);
            return '<tr data-sembol="' + esc(r.sembol) + '" class="' + selCls + '">'
              + "<td><strong>" + esc(r.sembol) + '</strong><div class="mk-meta" style="font-size:10.5px;">' + esc((r.varlik_tip || "Forex") + aliasSub) + "</div></td>"
              + "<td>" + fazHucresiHtml(r) + "</td>"
              + "<td><strong>" + fmtNum(r.ama400_uzaklik_atr || 0, 2) + "×</strong> / " + fmtNum(r.atr_esnek_carpan || 4.0, 2) + '×<div class="mk-meta" style="font-size:10.5px;">' + esc(rejKod) + "</div></td>"
              + '<td class="' + (malBad ? "nx-neg" : "") + '">' + fmtNum(r.spread_pts || 0, 0) + " / " + fmtNum(r.spread_esik_pts || 70, 0) + ' pt<div class="mk-meta" style="font-size:10.5px;">' + esc(malAlt) + "</div></td>"
              + "<td>" + evHtml + "</td>"
              + '<td title="' + esc(r.gercek_karar || r.sebep || "BEKLE") + '"><span class="mk-badge ' + kararRozetSinifi(r) + '">' + esc(String(r.gercek_karar || r.sebep || "BEKLE").replace(" (Negatif EV)", "")) + "</span></td>"
              + "</tr>";
          }).join("");
        }
      }
      setTxt("mk-sayfa-bilgi", "Sayfa " + sayfa + "/" + topM + " (" + rows.length + " varlık)");
    } else if (aktifSekme === "kalib") {
      var kalib = (sonPaket && sonPaket.atr_kalibrasyon_matrisi) ? sonPaket.atr_kalibrasyon_matrisi : {};
      var oz = kalib.ozet || {};
      var ozMetin = "Önerilen Eşik: " + (kalib.onerilen_carpan || "4.0x")
        + (oz["3.5x"] ? (" · 3.5× Ort PF:" + oz["3.5x"].ort_kar_faktoru + " DD:%" + oz["3.5x"].ort_max_dd_pct) : "")
        + (oz["4.0x"] ? (" · 4.0× Ort PF:" + oz["4.0x"].ort_kar_faktoru + " DD:%" + oz["4.0x"].ort_max_dd_pct) : "")
        + (oz["5.0x"] ? (" · 5.0× Ort PF:" + oz["5.0x"].ort_kar_faktoru + " DD:%" + oz["5.0x"].ort_max_dd_pct) : "");
      setTxt("mk-kalib-ozet", ozMetin);
      var kListe = Array.isArray(kalib.liste) ? kalib.liste.slice() : [];
      rows = kListe.filter(function (k) {
        return !q || (k.sembol + " " + k.aktif_rejim + " " + (k.en_iyi_carpan || "")).toLowerCase().indexOf(q) !== -1;
      });
      if (siralaTers) rows.reverse();
      var topK = Math.max(1, Math.ceil(rows.length / satirLimit));
      if (sayfa > topK) sayfa = topK;
      var dK = rows.slice((sayfa - 1) * satirLimit, sayfa * satirLimit);
      var tbK = document.getElementById("mk-tbody-kalib");
      if (tbK) {
        if (!dK.length) {
          tbK.innerHTML = '<tr><td colspan="8" class="mk-meta">ATR kalibrasyon kaydı yok.</td></tr>';
        } else {
          tbK.innerHTML = dK.map(function (k) {
            var cs = k.carpanlar || {};
            function huc(key) {
              var m = cs[key];
              return m ? (fmtNum(m.kar_faktoru, 2) + " / %" + fmtNum(m.max_dd_pct, 1) + " / " + fmtNum(m.kar_risk_orani, 2)) : "—";
            }
            var rejTxt = k.aktif_rejim === "EKSTREM_DONUS" ? "Ekstrem Dönüş" : "Trend Kilidi";
            return '<tr data-sembol="' + esc(k.sembol) + '">'
              + "<td><strong>" + esc(k.sembol) + "</strong></td>"
              + "<td>" + fmtNum(k.ama400_uzaklik_atr, 2) + "× ATR</td>"
              + "<td>" + fmtNum(k.atr_esnek_carpan, 2) + "×</td>"
              + '<td class="' + (k.aktif_rejim === "EKSTREM_DONUS" ? "nx-pos" : "") + '"><strong>' + esc(rejTxt) + "</strong></td>"
              + "<td>" + huc("3.5x") + "</td>"
              + "<td>" + huc("4.0x") + "</td>"
              + "<td>" + huc("5.0x") + "</td>"
              + "<td><strong>" + esc(k.en_iyi_carpan || "4.0x") + "</strong></td>"
              + "</tr>";
          }).join("");
        }
      }
      setTxt("mk-sayfa-bilgi", "Sayfa " + sayfa + "/" + topK + " (" + rows.length + " kayıt)");
    } else {
      setTxt("mk-sayfa-bilgi", "Denetim Raporu");
    }
  }

  async function tumunuYenile() {
    await Promise.allSettled([
      fetch("/api/mt5/kokpit-paket", { credentials: "same-origin", cache: "no-store" }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) { if (d) cizPaket(d); }),
      fetch("/api/mt5/canli-denetim", { credentials: "same-origin", cache: "no-store" }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) { if (d) cizDenetim(d); }),
    ]);
  }

  var skEl = document.getElementById("mk-sekmeler");
  if (skEl) skEl.addEventListener("click", function (ev) {
    var b = ev.target.closest("[data-mk-sekme]");
    if (b) sekmeSec(b.getAttribute("data-mk-sekme"));
  });
  var hfEl = document.getElementById("mk-hizli-filtreler");
  if (hfEl) hfEl.addEventListener("click", function (ev) {
    var b = ev.target.closest("[data-mk-hizli]");
    if (!b) return;
    hizliFiltre = b.getAttribute("data-mk-hizli") || "tumu";
    sayfa = 1;
    document.querySelectorAll("#mk-hizli-filtreler [data-mk-hizli]").forEach(function (x) {
      x.classList.toggle("is-active", x === b);
    });
    tabloyuCiz();
  });
  ["mk-tbody-matris", "mk-tbody-poz", "mk-tbody-kalib"].forEach(function (tid) {
    var el = document.getElementById(tid);
    if (!el) return;
    el.addEventListener("click", function (ev) {
      var tr = ev.target.closest("tr[data-sembol]");
      if (tr) detayCekmecesiAc(tr.getAttribute("data-sembol"));
    });
  });
  var dkEl = document.getElementById("mk-detay-kapat");
  if (dkEl) dkEl.addEventListener("click", function () {
    seciliDetaySembol = "";
    var cek = document.getElementById("mk-detay-cekmece");
    if (cek) cek.classList.remove("acik");
    tabloyuCiz();
  });

  var byEl = document.getElementById("mk-btn-yenile");
  if (byEl) byEl.addEventListener("click", tumunuYenile);
  var araEl = document.getElementById("mk-ara-input");
  if (araEl) araEl.addEventListener("input", function (ev) { aramaMetni = ev.target.value || ""; sayfa = 1; tabloyuCiz(); });
  var limEl = document.getElementById("mk-satir-limit");
  if (limEl) limEl.addEventListener("change", function (ev) { satirLimit = Number(ev.target.value || 50); sayfa = 1; tabloyuCiz(); });
  var sirEl = document.getElementById("mk-sirala-btn");
  if (sirEl) sirEl.addEventListener("click", function () { siralaTers = !siralaTers; tabloyuCiz(); });
  var prvEl = document.getElementById("mk-prev-btn");
  if (prvEl) prvEl.addEventListener("click", function () { if (sayfa > 1) { sayfa--; tabloyuCiz(); } });
  var nxtEl = document.getElementById("mk-next-btn");
  if (nxtEl) nxtEl.addEventListener("click", function () { sayfa++; tabloyuCiz(); });
  var kopEl = document.getElementById("mk-btn-kopyala");
  if (kopEl) kopEl.addEventListener("click", function () {
    var pre = document.getElementById("mk-denetim-pre");
    if (pre && navigator.clipboard) navigator.clipboard.writeText(pre.textContent || "").catch(function () {});
  });

  tumunuYenile();
  setInterval(function () { if (document.visibilityState === "visible") tumunuYenile(); }, 3000);
})();


/* [NEXTR_MT5_TABLO_SUZ_SIRALA_V1] */
(function(){
  if (window.__nxMt5TabloSuzSiralama) return;
  window.__nxMt5TabloSuzSiralama = true;

  var seciliTarih = "TUMU";
  var seciliParite = "TUMU";
  var seciliKaynak = "TUMU";
  var seciliSirala = "TARIH_DESC";

  function parseTrNum(s) {
    var m = String(s || "").replace(/[^0-9.\-+]/g, "");
    var v = parseFloat(m);
    return isNaN(v) ? 0 : v;
  }

  function gunFarki(tarihStr) {
    var m = String(tarihStr || "").match(/(\d{4}-\d{2}-\d{2})/);
    if (!m) return 9999;
    var d = new Date(m[1] + "T00:00:00");
    var now = new Date();
    now.setHours(0,0,0,0);
    return Math.round((now - d) / 86400000);
  }

  function cubukOlustur(tablo) {
    if (document.getElementById("nx-mt5-sonuc-filtre-cubugu")) return;
    var bar = document.createElement("div");
    bar.id = "nx-mt5-sonuc-filtre-cubugu";
    bar.style.cssText = "display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:10px 0 12px;padding:10px 12px;background:rgba(15,23,42,0.04);border:1px solid rgba(148,163,184,0.28);border-radius:10px;font-size:12px;";

    var tarihBtnler = [
      ["TUMU", "Tüm Tarihler"],
      ["BUGUN", "Bugün"],
      ["7G", "Son 7 Gün"],
      ["30G", "Son 30 Gün"]
    ].map(function(x){
      return '<button type="button" data-nx-t="' + x[0] + '" style="padding:4px 9px;border-radius:6px;border:1px solid #cbd5e1;background:#fff;cursor:pointer;font-weight:600;">' + x[1] + '</button>';
    }).join("");

    var pariteBtnler = ["TUMU","XAUUSD","USTEC","DE40","US500","USDCAD","EURUSD","GBPUSD","USDJPY","GBPJPY"].map(function(p){
      return '<button type="button" data-nx-p="' + p + '" style="padding:4px 8px;border-radius:6px;border:1px solid #cbd5e1;background:#fff;cursor:pointer;font-weight:600;">' + (p === "TUMU" ? "Tüm Pariteler" : p) + '</button>';
    }).join("");

    bar.innerHTML =
      '<div style="display:flex;gap:4px;flex-wrap:wrap;align-items:center;"><strong style="margin-right:3px;">Tarih:</strong>' + tarihBtnler + '</div>' +
      '<div style="display:flex;gap:4px;flex-wrap:wrap;align-items:center;"><strong style="margin-right:3px;">Parite:</strong>' + pariteBtnler + '</div>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-left:auto;">' +
        '<select id="nx-mt5-kaynak-suz" style="padding:4px 8px;border-radius:6px;border:1px solid #cbd5e1;background:#fff;font-weight:600;">' +
          '<option value="TUMU">Süz: Tüm İşlemler (Bot + Manuel)</option>' +
          '<option value="BOT">Sadece Bot (204000 / 204200)</option>' +
          '<option value="MANUEL">Sadece Manuel (0)</option>' +
          '<option value="KAZANDI">Sadece Kazanan (+)</option>' +
          '<option value="KAYBETTI">Sadece Kaybeden (-)</option>' +
        '</select>' +
        '<select id="nx-mt5-sirala-sec" style="padding:4px 8px;border-radius:6px;border:1px solid #cbd5e1;background:#fff;font-weight:600;">' +
          '<option value="TARIH_DESC">Sırala: Tarih (Yeni → Eski)</option>' +
          '<option value="TARIH_ASC">Sırala: Tarih (Eski → Yeni)</option>' +
          '<option value="NET_DESC">Sırala: Net K/Z (Yüksek → Düşük)</option>' +
          '<option value="NET_ASC">Sırala: Net K/Z (Düşük → Yüksek)</option>' +
          '<option value="LOT_DESC">Sırala: Lot (Büyük → Küçük)</option>' +
        '</select>' +
        '<span id="nx-mt5-suz-ozet" style="font-weight:700;padding:4px 8px;border-radius:6px;background:#e2e8f0;color:#0f172a;"></span>' +
      '</div>';

    tablo.parentNode.insertBefore(bar, tablo);

    function butonlariVurgula() {
      bar.querySelectorAll("[data-nx-t]").forEach(function(b){
        var ak = b.getAttribute("data-nx-t") === seciliTarih;
        b.style.background = ak ? "#1e3a8a" : "#ffffff";
        b.style.color = ak ? "#ffffff" : "#0f172a";
      });
      bar.querySelectorAll("[data-nx-p]").forEach(function(b){
        var ak = b.getAttribute("data-nx-p") === seciliParite;
        b.style.background = ak ? "#1e3a8a" : "#ffffff";
        b.style.color = ak ? "#ffffff" : "#0f172a";
      });
    }

    bar.querySelectorAll("[data-nx-t]").forEach(function(b){
      b.addEventListener("click", function(){ seciliTarih = b.getAttribute("data-nx-t"); butonlariVurgula(); uygula(tablo); });
    });
    bar.querySelectorAll("[data-nx-p]").forEach(function(b){
      b.addEventListener("click", function(){ seciliParite = b.getAttribute("data-nx-p"); butonlariVurgula(); uygula(tablo); });
    });
    document.getElementById("nx-mt5-kaynak-suz").addEventListener("change", function(e){ seciliKaynak = e.target.value; uygula(tablo); });
    document.getElementById("nx-mt5-sirala-sec").addEventListener("change", function(e){ seciliSirala = e.target.value; uygula(tablo); });
    butonlariVurgula();
  }

  function uygula(tablo) {
    var tbody = tablo.querySelector("tbody");
    if (!tbody) return;
    var satirlar = Array.prototype.slice.call(tbody.querySelectorAll("tr"));
    if (!satirlar.length) return;

    satirlar.sort(function(a, b){
      var ca = a.children, cb = b.children;
      if (ca.length < 7 || cb.length < 7) return 0;
      if (seciliSirala === "TARIH_ASC") return String(ca[1].textContent).localeCompare(String(cb[1].textContent));
      if (seciliSirala === "TARIH_DESC") return String(cb[1].textContent).localeCompare(String(ca[1].textContent));
      if (seciliSirala === "NET_DESC") return parseTrNum(cb[5].textContent) - parseTrNum(ca[5].textContent);
      if (seciliSirala === "NET_ASC") return parseTrNum(ca[5].textContent) - parseTrNum(cb[5].textContent);
      if (seciliSirala === "LOT_DESC") return parseTrNum(cb[3].textContent) - parseTrNum(ca[3].textContent);
      return 0;
    });
    satirlar.forEach(function(tr){ tbody.appendChild(tr); });

    var gorunen = 0, topNet = 0;
    satirlar.forEach(function(tr){
      var tds = tr.children;
      if (tds.length < 7) return;
      var kuponTxt = (tds[0].textContent || "").toUpperCase();
      var tarihTxt = (tds[1].textContent || "").trim();
      var islemTxt = (tds[2].textContent || "").toUpperCase();
      var netVal = parseTrNum(tds[5].textContent);
      var sonucTxt = (tds[6].textContent || "").toUpperCase();

      var ok = true;
      var gf = gunFarki(tarihTxt);
      if (seciliTarih === "BUGUN" && gf > 0) ok = false;
      if (seciliTarih === "7G" && gf > 7) ok = false;
      if (seciliTarih === "30G" && gf > 30) ok = false;

      if (ok && seciliParite !== "TUMU" && islemTxt.indexOf(seciliParite) === -1) ok = false;
      if (ok && seciliKaynak === "BOT" && kuponTxt.indexOf("MANUEL") !== -1) ok = false;
      if (ok && seciliKaynak === "MANUEL" && kuponTxt.indexOf("MANUEL") === -1) ok = false;
      if (ok && seciliKaynak === "KAZANDI" && sonucTxt.indexOf("KAZANDI") === -1 && netVal <= 0) ok = false;
      if (ok && seciliKaynak === "KAYBETTI" && sonucTxt.indexOf("KAYBETT") === -1 && netVal >= 0) ok = false;

      tr.style.display = ok ? "" : "none";
      if (ok) { gorunen++; topNet += netVal; }
    });

    var oz = document.getElementById("nx-mt5-suz-ozet");
    if (oz) {
      oz.textContent = "Süzülen: " + gorunen + " işlem | Net: " + (topNet >= 0 ? "+" : "") + "$" + topNet.toFixed(2);
      oz.style.color = topNet >= 0 ? "#065f46" : "#991b1b";
    }
  }

  var _sonTabloImza = "";
  setInterval(function(){
    if (document.hidden) return;
    var tablolar = document.querySelectorAll("table");
    for (var i = 0; i < tablolar.length; i++) {
      var thTxt = (tablolar[i].querySelector("thead") ? tablolar[i].querySelector("thead").textContent : tablolar[i].textContent) || "";
      if (thTxt.indexOf("Kupon / Bilet") !== -1 && thTxt.indexOf("Net K/Z") !== -1) {
        cubukOlustur(tablolar[i]);
        var tb = tablolar[i].querySelector("tbody");
        var yeniImza = (tb ? tb.rows.length : 0) + "|" + seciliTarih + "|" + seciliParite + "|" + seciliKaynak + "|" + seciliSirala;
        if (yeniImza !== _sonTabloImza) {
          _sonTabloImza = yeniImza;
          uygula(tablolar[i]);
        }
        break;
      }
    }
  }, 1500);
})();
/* === [NEXTR_WEB_PISAGOR_HUD_33_V1] === */
window.__nxHudCache = null;
window.__nxHudSatirHtml = function (r, tatilMi) {
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  var sym = String(r.sembol || r.mac_kodu || ""), u = sym.toUpperCase();
  var sw = { o: 65, c1: 900, c2: 1110, k: 1380 };
  if (u.indexOf("DE40") !== -1) sw = { o: 540, c1: 600, c2: 1110, k: 1380 };
  else if (u.indexOf("UK100") !== -1) sw = { o: 540, c1: 600, c2: 1110, k: 1320 };
  else if (u.indexOf("USTEC") !== -1 || u.indexOf("US500") !== -1) sw = { o: 930, c1: 990, c2: 1260, k: 1380 };
  else if (u.indexOf("XAU") !== -1 || u.indexOf("XAG") !== -1) sw = { o: 60, c1: 920, c2: 1170, k: 1380 };
  else if (u.indexOf("JPY") !== -1 || u.indexOf("AUD") !== -1 || u.indexOf("NZD") !== -1) sw = { o: 65, c1: 540, c2: 1020, k: 1380 };
  else if (u.indexOf("CAD") !== -1) sw = { o: 65, c1: 930, c2: 1140, k: 1380 };

  var yon = String(r.yon || "-"), faz = Math.max(0, Math.min(100, Number(r.faz_pct || 0)));
  var minK = Number(r.min_konsensus_pct || 18), maxK = Number(r.maks_faz_pct || 45), ev = Number(r.ev_pct || 0);
  var spPct = Number(r.spread_h4_atr_pct || 0), spLim = (sym === "EURNZD" || sym === "GBPNZD" || sym === "NZDCAD") ? 3.0 : 5.0;
  var spBad = (r.spread_atr_izin === false || spPct > spLim);
  var poz = Number(r.acik_lot || 0) > 0 ? 1 : 0, kar = Number(r.anlik_net_usd || 0);
  var karar = String(r.karar || "BEKLE"), durum = String(r.durum_metin || "");

  var tri = yon === "BUY" ? "▲" : (yon === "SELL" ? "▼" : "◆");
  var triClr = yon === "BUY" ? "#0284c7" : (yon === "SELL" ? "#ea580c" : "#94a3b8");
  var fazClr = faz < minK ? "#d97706" : (faz > maxK ? "#ea580c" : (yon === "SELL" ? "#dc2626" : (yon === "BUY" ? "#059669" : "#64748b")));
  var evW = Math.min(48, Math.round(Math.abs(ev) * 0.65)), evLeft = ev >= 0 ? 50 : (50 - evW);
  var sprHalf = Math.max(2, Math.min(11, Math.round((spPct / Math.max(1, spLim)) * 6))), sprClr = spBad ? "#dc2626" : "#64748b";
  var karW = poz > 0 ? Math.max(3, Math.min(45 - sprHalf, Math.round((Math.abs(kar) / 150) * (45 - sprHalf)))) : 0;
  var karLeft = kar >= 0 ? (50 + sprHalf) : (50 - sprHalf - karW);
  var oPct = (sw.o / 1440) * 100, kPct = (sw.k / 1440) * 100, c1Pct = (sw.c1 / 1440) * 100, c2Pct = (sw.c2 / 1440) * 100;
  var haberEngel = (karar.toUpperCase().indexOf("MAKRO") !== -1 || durum.toUpperCase().indexOf("ENGEL") !== -1 || spBad);
  var tip = sym + " | " + karar + " | Faz:%" + faz.toFixed(0) + "(%" + minK + "-%" + maxK + ") | EV:" + (ev >= 0 ? "+" : "") + ev.toFixed(1) + "% | SPR:%" + spPct.toFixed(1);

  return '<div title="' + esc(tip) + '" style="display:grid;grid-template-columns:56px 14px 1fr 64px 76px 1fr;align-items:center;gap:5px;padding:2px 6px;border-bottom:1px solid #cbd5e1;cursor:help;font-size:11px;line-height:1.25;">' +
    '<strong style="color:#111111;font-weight:700;">' + esc(sym) + '</strong><span style="color:' + triClr + ';text-align:center;font-size:10px;">' + tri + '</span>' +
    '<div style="position:relative;height:8px;background:#e2e8f0;border-radius:2px;"><div style="position:absolute;top:1.5px;bottom:1.5px;left:0;width:' + faz + '%;background:' + fazClr + ';"></div><div style="position:absolute;top:-1px;bottom:-1px;left:' + minK + '%;width:1.5px;background:#0284c7;"></div><div style="position:absolute;top:-1px;bottom:-1px;left:' + maxK + '%;width:1.5px;background:#e11d48;"></div></div>' +
    '<div style="position:relative;height:8px;background:#e2e8f0;border-radius:2px;">' + (evW > 0 ? '<div style="position:absolute;top:1.5px;bottom:1.5px;left:' + evLeft + '%;width:' + evW + '%;background:' + (ev >= 0 ? '#059669' : '#dc2626') + ';"></div>' : '') + '<div style="position:absolute;top:-1px;bottom:-1px;left:50%;width:1px;background:#64748b;"></div></div>' +
    '<div style="position:relative;height:8px;background:#e2e8f0;border-radius:2px;">' + (karW > 0 ? '<div style="position:absolute;top:1.5px;bottom:1.5px;left:' + karLeft + '%;width:' + karW + '%;background:' + (kar >= 0 ? '#059669' : '#dc2626') + ';"></div>' : '') + '<div style="position:absolute;top:-1px;bottom:-1px;left:' + (50 - sprHalf) + '%;width:' + (sprHalf * 2) + '%;background:' + sprClr + ';"></div></div>' +
    '<div style="position:relative;height:8px;background:#e2e8f0;border-radius:2px;overflow:hidden;"><div style="position:absolute;top:1px;bottom:1px;left:0;width:' + oPct + '%;background:#94a3b8;"></div><div style="position:absolute;top:1px;bottom:1px;left:' + kPct + '%;right:0;background:#94a3b8;"></div><div style="position:absolute;top:1.5px;bottom:1.5px;left:' + c1Pct + '%;width:' + Math.max(2, c2Pct - c1Pct) + '%;background:#10b981;"></div>' + (haberEngel && !tatilMi ? '<div style="position:absolute;top:1px;bottom:1px;left:' + c1Pct + '%;width:8%;background:#dc2626;"></div>' : '') + '<div style="position:absolute;top:0;bottom:0;left:' + c1Pct + '%;width:1.5px;background:#ea580c;"></div><div style="position:absolute;top:0;bottom:0;left:' + c2Pct + '%;width:1.5px;background:#ea580c;"></div></div></div>';
};
window.__nxHudCiz = function (veri) {
  var grid = document.getElementById("nx-hud-grid");
  if (!grid || !veri) return;
  var liste = Array.isArray(veri.canli_maclar) ? veri.canli_maclar : (Array.isArray(veri.gecit_matris) ? veri.gecit_matris : []);
  if (!liste.length) return;
  var hd = veri.hesap_detay || veri.hesap || {};
  var ust = document.getElementById("nx-hud-ust-ozet");
  if (ust) {
    ust.textContent = "[" + (veri._hud_kaynak || "MT5 RAPOR") + "] BAKIYE: $" + Number(hd.bakiye_usd || 0).toFixed(2) + " | HAVUZ: " + liste.length + " VARLIK | " + (veri.tick_zaman || veri.guncelleme_utc || "Güncel");
    ust.style.color = "#059669";
  }
  var simdi = new Date(), tatilMi = (simdi.getUTCDay() === 0 || simdi.getUTCDay() === 6);
  var topDk = ((simdi.getUTCHours() + 2) % 24) * 60 + simdi.getUTCMinutes();
  var srvSaat = String(Math.floor(topDk / 60)).padStart(2, "0") + ":" + String(topDk % 60).padStart(2, "0");
  var nowPct = Math.min(98, Math.max(1, (topDk / 1440) * 100));
  var tSira = Array.isArray(veri.tsv_sira) ? veri.tsv_sira : [];
  var sirali = liste.slice().sort(function (a, b) {
    if (tSira.length) {
      var ia = tSira.indexOf(String(a.sembol || a.mac_kodu || "").toUpperCase());
      var ib = tSira.indexOf(String(b.sembol || b.mac_kodu || "").toUpperCase());
      return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
    }
    return Number(b.ev_pct || -999) - Number(a.ev_pct || -999);
  });
  var sol = sirali.slice(0, 17), sag = sirali.slice(17, 33);
  var baslik = '<div style="display:grid;grid-template-columns:56px 14px 1fr 64px 76px 1fr;gap:5px;padding:4px 6px;background:rgba(15,23,42,0.04);color:#4b5563;font-weight:700;font-size:10px;border-bottom:1px solid #cbd5e1;"><span>SEMBOL</span><span></span><span>SINYAL &amp; FAZ</span><span>EV %</span><span>KAR / SPR</span><span>SEANS (24S)</span></div>';
  function vl() {
    if (tatilMi) return "";
    return '<div style="position:absolute;top:24px;bottom:16px;left:0;right:0;pointer-events:none;display:grid;grid-template-columns:56px 14px 1fr 64px 76px 1fr;gap:5px;padding:0 6px;"><span></span><span></span><span></span><span></span><span></span><div style="position:relative;height:100%;"><div style="position:absolute;top:0;bottom:0;left:' + nowPct + '%;width:1px;background:#0f172a;"></div><span style="position:absolute;bottom:-15px;left:' + Math.min(82, Math.max(0, nowPct - 8)) + '%;font-size:9.5px;font-weight:700;color:#0f172a;background:#f8fafc;padding:0 2px;">' + srvSaat + '</span></div></div>';
  }
  try {
    var altTbody = document.querySelector("#mk-panel-matris tbody") || document.querySelector("table tbody");
    var siraSel = Array.from(document.querySelectorAll("select")).find(function (s) { return s.innerHTML.indexOf("EV / Kâr") !== -1; });
    if (siraSel && !siraSel.querySelector('option[value="mt5_hud"]')) {
      var opt = document.createElement("option");
      opt.value = "mt5_hud"; opt.textContent = "MT5 HUD Sırası (1-33)";
      siraSel.insertBefore(opt, siraSel.firstChild);
      siraSel.value = "mt5_hud";
      siraSel.addEventListener("change", function () { if (window.__nxHudCache) window.__nxHudCiz(window.__nxHudCache); });
    }
    if (altTbody && (!siraSel || siraSel.value === "mt5_hud")) {
      altTbody.innerHTML = sirali.map(function (r) {
        var s = String(r.sembol || r.mac_kodu || ""), y = String(r.yon || "-"), f = Number(r.faz_pct || 0).toFixed(0);
        var mn = Number(r.min_konsensus_pct || 18), mx = Number(r.maks_faz_pct || 45), ev = Number(r.ev_pct || 0);
        var sp = Number(r.spread_h4_atr_pct || 0).toFixed(1), swp = Number(r.swap_10g_atr_pct || 0).toFixed(1);
        var yClr = y === "BUY" ? "#059669" : (y === "SELL" ? "#dc2626" : "#64748b");
        var evClr = ev >= 0 ? "#059669" : "#dc2626";
        return '<tr><td><strong>' + s + '</strong><br><small style="color:#64748b;">' + (r.sinif || "") + '</small></td>' +
          '<td><strong style="color:' + yClr + ';">' + y + ' · %' + f + '</strong> <small style="color:#64748b;">(%' + mn + '-%' + mx + ')</small></td>' +
          '<td>' + Number(r.mesafe_atr || 0).toFixed(2) + '× / ' + Number(r.esik_atr || 0).toFixed(2) + '×<br><small style="color:#64748b;">' + (r.rejim || "") + '</small></td>' +
          '<td>' + Number(r.spread_pt || 0).toFixed(0) + ' / ' + Number(r.max_spread_pt || 0).toFixed(0) + ' pt<br><small style="color:#64748b;">Sp/ATR: %' + sp + ' · 10G Swp: %' + swp + '</small></td>' +
          '<td><strong style="color:' + evClr + ';">' + (ev >= 0 ? '+' : '') + ev.toFixed(1) + '%</strong></td>' +
          '<td><span style="padding:2px 8px;border:1px solid #cbd5e1;border-radius:999px;font-size:11px;">' + (r.karar || "BEKLE") + '</span></td></tr>';
      }).join("");
    }
  } catch (_) {}
  grid.innerHTML =
    '<div style="position:relative;border:1px solid #cbd5e1;border-radius:8px;padding-bottom:16px;overflow:hidden;background:#ffffff;">' + baslik + sol.map(function (r) { return window.__nxHudSatirHtml(r, tatilMi); }).join("") + vl() + '</div>' +
    '<div style="position:relative;border:1px solid #cbd5e1;border-radius:8px;padding-bottom:16px;overflow:hidden;background:#ffffff;">' + baslik + sag.map(function (r) { return window.__nxHudSatirHtml(r, tatilMi); }).join("") + vl() + '</div>';
};

window.__nxHudGetir = function () {
  if (window.__nxHudCache) window.__nxHudCiz(window.__nxHudCache);
  var ts = "?t=" + Math.floor(Date.now() / 15000);
  var adaylar = [{ url: "mt5_hud_rapor.json" + ts, kaynak: "MT5 RAPOR" }, { url: "mt5/mt5_hud_rapor.json" + ts, kaynak: "MT5 RAPOR" }, { url: "../mt5/mt5_hud_rapor.json" + ts, kaynak: "MT5 RAPOR" }, { url: "mt5_snapshot.json" + ts, kaynak: "SNAPSHOT" }];
  var i = 0;
  function dene() {
    if (i >= adaylar.length) return;
    var it = adaylar[i++];
    fetch(it.url, { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); }).then(function (d) {
      if (d && (Array.isArray(d.canli_maclar) || Array.isArray(d.gecit_matris))) { d._hud_kaynak = it.kaynak; window.__nxHudCache = d; window.__nxHudCiz(d); } else dene();
    }).catch(function () { dene(); });
  }
  dene();
};
(function () {
  function panelKur() {
    var panel = document.getElementById("mk-panel-pisagorhud");
    if (!panel) {
      panel = document.createElement("div");
      panel.id = "mk-panel-pisagorhud";
      panel.style.cssText = "display:none;width:100%;box-sizing:border-box;margin:12px 0;background:#ffffff;color:#111111;border:1px solid #cbd5e1;border-radius:10px;padding:10px 12px;font-family:Consolas,monospace;font-size:11px;";
      panel.innerHTML =
        '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;padding-bottom:8px;border-bottom:1px solid #cbd5e1;">' +
          '<div style="color:#1e3a8a;font-weight:700;font-size:12px;">NexTR v33.18 | 33 VARLIK (1-33) MUTABAKAT HUD</div>' +
          '<div style="display:flex;gap:10px;align-items:center;"><span id="nx-hud-ust-ozet" style="color:#4b5563;font-weight:600;">Rapor okunuyor...</span><button type="button" id="nx-hud-kapat-btn" style="background:rgba(15,23,42,0.06);color:#111111;border:1px solid #cbd5e1;border-radius:6px;padding:2px 8px;cursor:pointer;font-weight:600;">Kapat</button></div>' +
        '</div>' +
        '<div id="nx-hud-grid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(440px,1fr));gap:10px;margin-top:8px;width:100%;"></div>' +
        '<div style="margin-top:8px;padding-top:6px;border-top:1px solid #cbd5e1;display:flex;flex-wrap:wrap;justify-content:space-between;gap:6px;font-size:10.5px;">' +
          '<span style="color:#4b5563;">KAR ORTASI: SPREAD (GR=NORMAL, KIRMIZI=AŞIM) | SEANS: TURUNCU=ORTAK</span>' +
          '<span style="color:#1e3a8a;font-weight:600;">FAZ BANDI: Ekstrem %7-%72 | Trend %10-%78 | FLAT %18-%45</span>' +
        '</div>' +
        '<div style="margin-top:6px;padding:6px 8px;background:#f8fafc;border:1px solid #cbd5e1;border-radius:6px;font-size:10.5px;">' +
          '<div style="color:#b45309;font-weight:600;">Kritik Takvim: FOMC / NFP / TÜFE T-60/+30 dk otomatik likidite kalkanı devrede.</div>' +
          '<div style="color:#1e3a8a;margin-top:2px;">AI Piyasa Yorumu: 33 Varlık H4 AMA(400/50) + EV/Faz &amp; NZD Çapraz Kalkanı aktif.</div>' +
        '</div>';
      var hedef = document.getElementById("mk-panel-matris") || document.querySelector("table");
      if (hedef && hedef.parentNode) hedef.parentNode.insertBefore(panel, hedef); else document.body.appendChild(panel);
      var kBtn = document.getElementById("nx-hud-kapat-btn");
      if (kBtn) kBtn.onclick = function () { panel.style.display = "none"; if (location.hash === "#pisagor-hud") history.replaceState(null, "", location.pathname); };
    }
    return panel;
  }
  function hudAc(kaydir) { var p = panelKur(); p.style.display = "block"; if (window.__nxHudGetir) window.__nxHudGetir(); if (kaydir) p.scrollIntoView({ behavior: "smooth", block: "start" }); }
  function bagla() {
    panelKur();
    var ustBar = Array.from(document.querySelectorAll("a, button")).find(function (el) { return (el.textContent || "").trim().indexOf("Pozisyon & Risk") !== -1; });
    if (ustBar && ustBar.parentElement && !document.getElementById("nx-ust-pisagor-hud")) {
      var uLink = document.createElement("a"); uLink.id = "nx-ust-pisagor-hud"; uLink.href = "#pisagor-hud"; uLink.className = ustBar.className.replace("is-active", "").trim(); uLink.textContent = "Pisagor HUD (33)";
      uLink.addEventListener("click", function (ev) { ev.preventDefault(); history.replaceState(null, "", "#pisagor-hud"); hudAc(true); }); ustBar.parentElement.appendChild(uLink);
    }
    var altSec = Array.from(document.querySelectorAll("button, a")).find(function (el) { return (el.textContent || "").trim().indexOf("Sonuçlanan şlemler") !== -1; });
    if (altSec && altSec.parentElement && !document.getElementById("nx-btn-pisagor-hud")) {
      var aBtn = document.createElement("button"); aBtn.type = "button"; aBtn.id = "nx-btn-pisagor-hud"; aBtn.className = altSec.className.replace("is-active", "").trim(); aBtn.textContent = "Pisagor HUD (33 Varlık)";
      aBtn.addEventListener("click", function () { history.replaceState(null, "", "#pisagor-hud"); hudAc(true); }); altSec.parentElement.appendChild(aBtn);
    }
    if (location.hash === "#pisagor-hud" && !window.__nxHudIlkAcildi) { window.__nxHudIlkAcildi = true; hudAc(true); }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bagla); else bagla();
  setTimeout(bagla, 200);
  setInterval(function () { bagla(); var p = document.getElementById("mk-panel-pisagorhud"); if (p && p.style.display === "block" && !document.hidden && window.__nxHudGetir) window.__nxHudGetir(); else if (window.__nxHudCache) window.__nxHudCiz(window.__nxHudCache); }, 15000);
})();

window.__nxAltTabloKilitle = function () {
  var v = window.__nxHudCache;
  if (!v) return;
  var liste = Array.isArray(v.canli_maclar) ? v.canli_maclar : [];
  if (!liste.length) return;
  var tSira = Array.isArray(v.tsv_sira) ? v.tsv_sira : [];
  var sirali = liste.slice().sort(function (a, b) {
    if (tSira.length) {
      var ia = tSira.indexOf(String(a.sembol || a.mac_kodu || "").toUpperCase());
      var ib = tSira.indexOf(String(b.sembol || b.mac_kodu || "").toUpperCase());
      return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
    }
    return 0;
  });
  var tbody = document.querySelector("#mk-panel-matris tbody") || document.querySelector("table tbody");
  if (!tbody) return;
  var ilkHucre = tbody.querySelector("tr td strong");
  var beklenenIlk = String(sirali[0].sembol || sirali[0].mac_kodu || "");
  if (ilkHucre && ilkHucre.textContent.trim() === beklenenIlk && tbody.getAttribute("data-nx-locked") === "1") return;
  tbody.setAttribute("data-nx-locked", "1");
  tbody.innerHTML = sirali.map(function (r) {
    var s = String(r.sembol || r.mac_kodu || ""), y = String(r.yon || "-"), f = Number(r.faz_pct || 0).toFixed(0);
    var mn = Number(r.min_konsensus_pct || 18), mx = Number(r.maks_faz_pct || 45), ev = Number(r.ev_pct || 0);
    var sp = Number(r.spread_h4_atr_pct || 0).toFixed(1), swp = Number(r.swap_10g_atr_pct || 0).toFixed(1);
    var yClr = y === "BUY" ? "#059669" : (y === "SELL" ? "#dc2626" : "#64748b");
    var evClr = ev >= 0 ? "#059669" : "#dc2626";
    return '<tr><td><strong>' + s + '</strong><br><small style="color:#64748b;">' + (r.sinif || "") + '</small></td>' +
      '<td><strong style="color:' + yClr + ';">' + y + ' · %' + f + '</strong> <small style="color:#64748b;">(%' + mn + '-%' + mx + ')</small></td>' +
      '<td>' + Number(r.mesafe_atr || 0).toFixed(2) + '× / ' + Number(r.esik_atr || 0).toFixed(2) + '×<br><small style="color:#64748b;">' + (r.rejim || "") + '</small></td>' +
      '<td>' + Number(r.spread_pt || 0).toFixed(0) + ' / ' + Number(r.max_spread_pt || 0).toFixed(0) + ' pt<br><small style="color:#64748b;">Sp/ATR: %' + sp + ' · 10G Swp: %' + swp + '</small></td>' +
      '<td><strong style="color:' + evClr + ';">' + (ev >= 0 ? '+' : '') + ev.toFixed(1) + '%</strong></td>' +
      '<td><span style="padding:2px 8px;border:1px solid #cbd5e1;border-radius:999px;font-size:11px;">' + (r.karar || "BEKLE") + '</span></td></tr>';
  }).join("");
};
setInterval(window.__nxAltTabloKilitle, 600);