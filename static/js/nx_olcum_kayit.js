/* NexTR Sudeloji Ölçüm Kayıt, Lokal Adres, JSON/CSV Dışa Aktarma ve Google Drive Yedekleme Motoru */
(function (global) {
  "use strict";

  var KAYIT_ANAHTAR = "sud_olcum_kayitlari_v1";
  var AYAR_ANAHTAR = "sud_kayit_ayarlari_v1";
  var ESKI_ODYO_ANAHTAR = "sud_static_audiograms_v1";

  var VARSAYILAN_AYAR = {
    aktifVaka: "VK-2026-001",
    lokalAktif: false,
    lokalUrl: "http://127.0.0.1:5055/api/trials",
    lokalKlasorAd: "",
    driveAktif: false,
    driveClientId: "",
    driveDosyaAd: "sudeloji_olcum_yedek.json",
    driveEmail: ""
  };

  var secilenKlasorTutucu = null;
  var gsiToken = null;

  function kopya(o) {
    try { return JSON.parse(JSON.stringify(o)); } catch (_) { return {}; }
  }

  function ayarlariOku() {
    var obj = kopya(VARSAYILAN_AYAR);
    try {
      var raw = global.localStorage.getItem(AYAR_ANAHTAR);
      if (raw) {
        var p = JSON.parse(raw);
        if (p && typeof p === "object") {
          for (var k in p) {
            if (Object.prototype.hasOwnProperty.call(p, k)) obj[k] = p[k];
          }
        }
      }
    } catch (_) {}
    if (!obj.aktifVaka) obj.aktifVaka = VARSAYILAN_AYAR.aktifVaka;
    if (!obj.lokalUrl) obj.lokalUrl = VARSAYILAN_AYAR.lokalUrl;
    if (!obj.driveDosyaAd) obj.driveDosyaAd = VARSAYILAN_AYAR.driveDosyaAd;
    return obj;
  }

  function ayarlariKaydet(yeni) {
    var mevcut = ayarlariOku();
    for (var k in yeni) {
      if (Object.prototype.hasOwnProperty.call(yeni, k)) mevcut[k] = yeni[k];
    }
    try {
      global.localStorage.setItem(AYAR_ANAHTAR, JSON.stringify(mevcut));
    } catch (_) {}
    return mevcut;
  }

  function listele() {
    try {
      var raw = global.localStorage.getItem(KAYIT_ANAHTAR);
      var arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (_) {
      return [];
    }
  }

  function tumunuYaz(liste) {
    var temiz = Array.isArray(liste) ? liste : [];
    try {
      global.localStorage.setItem(KAYIT_ANAHTAR, JSON.stringify(temiz));
    } catch (_) {}
    return temiz;
  }

  function yerelKlasoreYaz(kayit) {
    if (!secilenKlasorTutucu || typeof secilenKlasorTutucu.getFileHandle !== "function") {
      return Promise.resolve(false);
    }
    var ad = "sudeloji_" + String(kayit.vaka || "vaka").replace(/[^a-zA-Z0-9_-]/g, "_") + "_" + kayit.id + ".json";
    return secilenKlasorTutucu.getFileHandle(ad, { create: true }).then(function (fh) {
      return fh.createWritable();
    }).then(function (w) {
      return w.write(JSON.stringify(kayit, null, 2)).then(function () { return w.close(); });
    }).then(function () { return true; }).catch(function () { return false; });
  }

  function lokalAdreseGonder(kayit, ayar) {
    if (!ayar.lokalAktif || !ayar.lokalUrl) {
      return Promise.resolve({ gonderildi: false, neden: "pasif" });
    }
    var govde = {
      session_code: kayit.vaka,
      module: kayit.cihazSlug,
      device_name: kayit.cihazAd,
      ear: kayit.kulak,
      mode: kayit.mod,
      summary: kayit.ozet,
      lcd_main: kayit.lcdAna,
      lcd_detail: kayit.lcdDetay,
      values: kayit.degerler,
      points: kayit.noktalar,
      recorded_at: kayit.tarih
    };
    return fetch(ayar.lokalUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(govde)
    }).then(function (res) {
      return { gonderildi: res.ok, durum: res.status };
    }).catch(function (err) {
      return { gonderildi: false, hata: err && err.message ? err.message : "bağlantı yok" };
    });
  }

  function ac40UyumKaydi(kayit) {
    if (kayit.cihazSlug !== "ac40") return;
    try {
      var raw = global.localStorage.getItem(ESKI_ODYO_ANAHTAR);
      var arr = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(arr)) arr = [];
      arr.unshift({
        id: kayit.id,
        case_code: kayit.vaka,
        created_at: kayit.tarih,
        notes: kayit.ozet,
        points: kayit.noktalar || []
      });
      global.localStorage.setItem(ESKI_ODYO_ANAHTAR, JSON.stringify(arr.slice(0, 200)));
    } catch (_) {}
  }

  function kaydet(ham) {
    var ayar = ayarlariOku();
    var simdi = new Date();
    var vaka = String((ham && ham.vaka) || ayar.aktifVaka || "VK-2026-001").trim() || "VK-2026-001";
    ayarlariKaydet({ aktifVaka: vaka });

    var kayit = {
      id: "OLC-" + simdi.getTime() + "-" + Math.floor(100 + Math.random() * 900),
      tarih: simdi.toISOString(),
      tarihYerel: simdi.toLocaleString("tr-TR"),
      vaka: vaka,
      cihazSlug: String((ham && ham.cihazSlug) || "cihaz"),
      cihazAd: String((ham && ham.cihazAd) || "Ölçüm Modülü"),
      kulak: String((ham && ham.kulak) || "Genel"),
      mod: String((ham && ham.mod) || "Standart"),
      lcdAna: String((ham && ham.lcdAna) || ""),
      lcdDetay: String((ham && ham.lcdDetay) || ""),
      ozet: String((ham && ham.ozet) || ""),
      degerler: (ham && ham.degerler) || {},
      noktalar: Array.isArray(ham && ham.noktalar) ? ham.noktalar : []
    };

    var liste = listele();
    liste.unshift(kayit);
    tumunuYaz(liste);
    ac40UyumKaydi(kayit);

    return Promise.all([
      lokalAdreseGonder(kayit, ayar),
      yerelKlasoreYaz(kayit)
    ]).then(function (sonuclar) {
      var lokalSonuc = sonuclar[0];
      var klasorOk = sonuclar[1];
      if (ayar.driveAktif && ayar.driveClientId && gsiToken) {
        driveKaydet(true).catch(function () {});
      }
      return {
        ok: true,
        kayit: kayit,
        toplam: liste.length,
        lokal: lokalSonuc,
        klasorOk: klasorOk
      };
    });
  }

  function sil(id) {
    var liste = listele().filter(function (x) { return x.id !== id; });
    tumunuYaz(liste);
    return liste;
  }

  function csvHucre(v) {
    var s = String(v == null ? "" : v).replace(/"/g, '""');
    return '"' + s + '"';
  }

  function indirDosya(icerik, ad, tip) {
    var blob = new Blob([icerik], { type: tip });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = ad;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      URL.revokeObjectURL(url);
      if (a.parentNode) a.parentNode.removeChild(a);
    }, 300);
  }

  function disaAktarJSON(filtreliListe) {
    var veri = {
      uygulama: "Sudeloji",
      surum: 1,
      ihracTarihi: new Date().toISOString(),
      ayarlar: ayarlariOku(),
      kayitlar: Array.isArray(filtreliListe) ? filtreliListe : listele()
    };
    var gun = new Date().toISOString().slice(0, 10);
    indirDosya(JSON.stringify(veri, null, 2), "sudeloji_olcumler_" + gun + ".json", "application/json;charset=utf-8");
  }

  function disaAktarCSV(filtreliListe) {
    var liste = Array.isArray(filtreliListe) ? filtreliListe : listele();
    var satirlar = [
      ["ID", "Tarih", "Vaka Kodu", "Cihaz Kodu", "Cihaz Adı", "Kulak", "Mod", "LCD Değer", "LCD Detay", "Klinik Özet"].map(csvHucre).join(";")
    ];
    for (var i = 0; i < liste.length; i++) {
      var r = liste[i];
      satirlar.push([
        r.id,
        r.tarihYerel || r.tarih,
        r.vaka,
        r.cihazSlug,
        r.cihazAd,
        r.kulak,
        r.mod,
        r.lcdAna,
        r.lcdDetay,
        r.ozet
      ].map(csvHucre).join(";"));
    }
    var gun = new Date().toISOString().slice(0, 10);
    indirDosya("\uFEFF" + satirlar.join("\r\n"), "sudeloji_olcumler_" + gun + ".csv", "text/csv;charset=utf-8");
  }

  function iceAktarJSON(metin) {
    var parsed = JSON.parse(String(metin || "{}"));
    var gelen = Array.isArray(parsed) ? parsed : (Array.isArray(parsed.kayitlar) ? parsed.kayitlar : []);
    var mevcut = listele();
    var varOlanId = {};
    for (var i = 0; i < mevcut.length; i++) varOlanId[mevcut[i].id] = true;
    var eklenen = 0;
    for (var j = 0; j < gelen.length; j++) {
      var item = gelen[j];
      if (!item || !item.id || varOlanId[item.id]) continue;
      mevcut.push(item);
      varOlanId[item.id] = true;
      eklenen++;
    }
    mevcut.sort(function (a, b) {
      return String(b.tarih || "").localeCompare(String(a.tarih || ""));
    });
    tumunuYaz(mevcut);
    return { eklenen: eklenen, toplam: mevcut.length };
  }

  function yerelKlasorSec() {
    if (typeof global.showDirectoryPicker !== "function") {
      return Promise.reject(new Error("Bu tarayıcı doğrudan yerel klasör seçmeyi desteklemiyor; Lokal HTTP Adresi veya JSON indirmeyi kullanabilirsiniz."));
    }
    return global.showDirectoryPicker({ mode: "readwrite" }).then(function (dir) {
      secilenKlasorTutucu = dir;
      ayarlariKaydet({ lokalKlasorAd: dir.name || "Seçilen Klasör" });
      return dir.name || "Seçilen Klasör";
    });
  }

  function driveTokenAl(clientId) {
    return new Promise(function (resolve, reject) {
      if (gsiToken) { resolve(gsiToken); return; }
      if (!clientId) {
        reject(new Error("Google Drive Client ID girilmemiş. Kendi Google Cloud OAuth Client ID bilginizi Ayarlar > Kayıt & Drive ekranına girin veya JSON dışa aktar kullanın."));
        return;
      }
      if (!global.google || !global.google.accounts || !global.google.accounts.oauth2) {
        reject(new Error("Google kimlik servisi yüklenemedi. İnternet bağlantısını kontrol edin."));
        return;
      }
      var client = global.google.accounts.oauth2.initTokenClient({
        client_id: clientId,
        scope: "https://www.googleapis.com/auth/drive.file https://www.googleapis.com/auth/userinfo.email",
        callback: function (resp) {
          if (resp && resp.error) {
            reject(new Error("Google yetkilendirme hatası: " + resp.error));
            return;
          }
          gsiToken = resp.access_token;
          fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
            headers: { Authorization: "Bearer " + gsiToken }
          }).then(function (r) { return r.json(); }).then(function (u) {
            if (u && u.email) ayarlariKaydet({ driveEmail: u.email });
            resolve(gsiToken);
          }).catch(function () { resolve(gsiToken); });
        }
      });
      client.requestAccessToken({ prompt: "" });
    });
  }

  function driveKaydet(sessiz) {
    var ayar = ayarlariOku();
    if (!ayar.driveAktif && !sessiz) {
      return Promise.reject(new Error("Google Drive yedekleme kutucuğu işaretli değil."));
    }
    var dosyaAdi = String(ayar.driveDosyaAd || "sudeloji_olcum_yedek.json").replace(/[^a-zA-Z0-9_.-]/g, "_");
    return driveTokenAl(ayar.driveClientId).then(function (token) {
      var q = encodeURIComponent("name='" + dosyaAdi + "' and trashed=false");
      return fetch("https://www.googleapis.com/drive/v3/files?q=" + q + "&fields=files(id,name,modifiedTime)", {
        headers: { Authorization: "Bearer " + token }
      }).then(function (r) { return r.json(); }).then(function (listData) {
        var mevcut = listData && listData.files && listData.files[0] ? listData.files[0] : null;
        var paket = JSON.stringify({
          uygulama: "Sudeloji",
          guncelleme: new Date().toISOString(),
          ayarlar: ayar,
          kayitlar: listele()
        }, null, 2);
        var meta = mevcut ? { name: dosyaAdi } : { name: dosyaAdi };
        var form = new FormData();
        form.append("metadata", new Blob([JSON.stringify(meta)], { type: "application/json" }));
        form.append("file", new Blob([paket], { type: "application/json" }));
        var url = mevcut
          ? "https://www.googleapis.com/upload/drive/v3/files/" + mevcut.id + "?uploadType=multipart"
          : "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart";
        return fetch(url, {
          method: mevcut ? "PATCH" : "POST",
          headers: { Authorization: "Bearer " + token },
          body: form
        }).then(function (upRes) {
          if (!upRes.ok) throw new Error("Google Drive yükleme hatası (" + upRes.status + ").");
          return { ok: true, dosyaAdi: dosyaAdi, hesap: ayarlariOku().driveEmail, toplam: listele().length };
        });
      });
    });
  }

  function driveOku() {
    var ayar = ayarlariOku();
    var dosyaAdi = String(ayar.driveDosyaAd || "sudeloji_olcum_yedek.json").replace(/[^a-zA-Z0-9_.-]/g, "_");
    return driveTokenAl(ayar.driveClientId).then(function (token) {
      var q = encodeURIComponent("name='" + dosyaAdi + "' and trashed=false");
      return fetch("https://www.googleapis.com/drive/v3/files?q=" + q + "&fields=files(id,name,modifiedTime)", {
        headers: { Authorization: "Bearer " + token }
      }).then(function (r) { return r.json(); }).then(function (listData) {
        var mevcut = listData && listData.files && listData.files[0] ? listData.files[0] : null;
        if (!mevcut) throw new Error("Google Drive hesabınızda '" + dosyaAdi + "' dosyası bulunamadı.");
        return fetch("https://www.googleapis.com/drive/v3/files/" + mevcut.id + "?alt=media", {
          headers: { Authorization: "Bearer " + token }
        }).then(function (dl) {
          if (!dl.ok) throw new Error("Google Drive indirme hatası.");
          return dl.text();
        }).then(function (txt) {
          var sonuc = iceAktarJSON(txt);
          return { ok: true, dosyaAdi: dosyaAdi, eklenen: sonuc.eklenen, toplam: sonuc.toplam };
        });
      });
    });
  }

  function baglaCihazKayitSeridi() {
    var bar = document.getElementById("nxOlcumKayitBar");
    if (!bar || bar.getAttribute("data-bagli") === "1") return;
    bar.setAttribute("data-bagli", "1");

    var ayar = ayarlariOku();
    var toplam = listele().length;
    bar.innerHTML =
      '<div class="nx-save-bar-sol">' +
        '<span class="nx-a5-label" style="margin:0;">Vaka:</span>' +
        '<input type="text" id="nxKayitVakaInp" class="nx-a5-input" value="' + String(ayar.aktifVaka).replace(/"/g, "&quot;") + '" placeholder="VK-2026-001">' +
        '<button type="button" id="btnOlcumKaydet" class="nx-a5-btn nx-a5-btn-primary" style="padding:5px 12px;font-size:12.5px;">Ölçümü Kaydet</button>' +
        '<a href="/cihaz/kayitlar/index.html" id="nxKayitListeLink" class="nx-a5-btn" style="padding:5px 10px;font-size:12.5px;text-decoration:none;">Kayıtlar (' + toplam + ')</a>' +
      '</div>' +
      '<span class="nx-save-status" id="nxKayitDurum">' +
        (ayar.lokalAktif ? "Lokal adres açık" : "Tarayıcı belleği") + (ayar.driveAktif ? " + Drive" : "") +
      '</span>';

    var vakaInp = document.getElementById("nxKayitVakaInp");
    var kaydetBtn = document.getElementById("btnOlcumKaydet");
    var durumEl = document.getElementById("nxKayitDurum");
    var linkEl = document.getElementById("nxKayitListeLink");

    vakaInp.addEventListener("change", function () {
      ayarlariKaydet({ aktifVaka: vakaInp.value.trim() || "VK-2026-001" });
    });

    kaydetBtn.addEventListener("click", function () {
      var snap = {};
      if (typeof global.NX_CIHAZ_SNAPSHOT === "function") {
        try { snap = global.NX_CIHAZ_SNAPSHOT() || {}; } catch (_) {}
      } else {
        snap = {
          cihazSlug: document.body.getAttribute("data-cihaz-slug") || "cihaz",
          cihazAd: (document.querySelector(".nx-a5-brand") || {}).textContent || document.title,
          lcdAna: (document.getElementById("lcdMain") || {}).textContent || "",
          lcdDetay: (document.getElementById("lcdSub") || {}).textContent || "",
          ozet: (document.getElementById("panelYorum") || document.getElementById("acYorum") || {}).textContent || ""
        };
      }
      snap.vaka = vakaInp.value.trim() || "VK-2026-001";
      durumEl.textContent = "Kaydediliyor...";
      kaydet(snap).then(function (r) {
        if (linkEl) linkEl.textContent = "Kayıtlar (" + r.toplam + ")";
        var ek = [];
        if (r.lokal && r.lokal.gonderildi) ek.push("Lokal OK");
        else if (r.lokal && r.lokal.hata) ek.push("Lokal kapalı (tarayıcıya kaydedildi)");
        if (r.klasorOk) ek.push("Klasör OK");
        durumEl.textContent = "Kaydedildi (" + r.kayit.vaka + ")" + (ek.length ? " · " + ek.join(", ") : "");
      });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", baglaCihazKayitSeridi);
  } else {
    baglaCihazKayitSeridi();
  }

  global.NexTROlcumKayit = {
    ayarlariOku: ayarlariOku,
    ayarlariKaydet: ayarlariKaydet,
    listele: listele,
    kaydet: kaydet,
    sil: sil,
    disaAktarJSON: disaAktarJSON,
    disaAktarCSV: disaAktarCSV,
    iceAktarJSON: iceAktarJSON,
    yerelKlasorSec: yerelKlasorSec,
    driveKaydet: driveKaydet,
    driveOku: driveOku,
    baglaCihazKayitSeridi: baglaCihazKayitSeridi
  };
})(window);
