/* NexTR Arka Plan & Giriş Dalga Motoru — Giriş (2 Çizgi) / İç Sayfalar (1 Çizgi), 8 Ayarlı, Sıfır Kesişimli & Ses-Reaktif */
(function (global) {
  "use strict";

  var AYAR_KEY = "nx_dalga_ayar_v1";
  var VARSAYILAN_AYAR = {
    goster: true,
    konusmaTepkisi: true,
    derinlik: 50,
    yukseklik: 50,
    konum: 55,
    hiz: 105,
    cizgiSayisi: 0
  };

  var canvas = null;
  var ctx = null;
  var activeMode = "welcome";
  var rafId = 0;
  var calisiyor = false;
  var analyser = null;
  var freqData = null;
  var audioCtxRef = null;
  var bagliAudioEl = null;

  var konusuyor = false;
  var hariciSeviye = 0.0;
  var vurguAnlik = 0.0;
  var fftEnerji = 0.0;
  var zaman = 0.0;
  var sonTs = 0.0;
  var testKonusTimer = 0;

  var yumBass = 0.05;
  var yumMid = 0.07;
  var yumTreble = 0.02;
  var sesEnerji = 0.0;
  var bokehGorunurluk = 0.0;

  var sonXMin = 0.0;
  var sonXMax = 0.0;
  var sonKesismeSayisi = 0;
  var sonCizgiSayisi = 2;

  var bokehler = [];
  var globalDinleyicilerKuruldu = false;

  function _clamp(v, mn, mx) {
    var n = Number(v);
    if (!isFinite(n)) return mn;
    return Math.max(mn, Math.min(mx, n));
  }

  function ayarNormalize(ham) {
    var s = (ham && typeof ham === "object") ? ham : {};
    var cs = Math.round(Number(s.cizgiSayisi));
    if (!isFinite(cs) || cs < 0 || cs > 12) cs = VARSAYILAN_AYAR.cizgiSayisi;
    return {
      goster: s.goster === false ? false : true,
      konusmaTepkisi: s.konusmaTepkisi === false ? false : true,
      derinlik: _clamp(s.derinlik !== undefined ? s.derinlik : VARSAYILAN_AYAR.derinlik, 0, 100),
      yukseklik: _clamp(s.yukseklik !== undefined ? s.yukseklik : VARSAYILAN_AYAR.yukseklik, 10, 150),
      konum: _clamp(s.konum !== undefined ? s.konum : VARSAYILAN_AYAR.konum, 10, 90),
      hiz: _clamp(s.hiz !== undefined ? s.hiz : VARSAYILAN_AYAR.hiz, 10, 150),
      cizgiSayisi: cs
    };
  }

  function ayarOku() {
    try {
      var raw = global.localStorage ? global.localStorage.getItem(AYAR_KEY) : null;
      if (raw) return ayarNormalize(JSON.parse(raw));
    } catch (_) {}
    return ayarNormalize(VARSAYILAN_AYAR);
  }

  function ayarKaydet(kismi) {
    var mev = ayarOku();
    var yeni = ayarNormalize(Object.assign({}, mev, kismi || {}));
    try {
      if (global.localStorage) global.localStorage.setItem(AYAR_KEY, JSON.stringify(yeni));
    } catch (_) {}
    try {
      global.dispatchEvent(new CustomEvent("nx-dalga-ayar-degisti", { detail: yeni }));
    } catch (_) {}
    _ayaraGoreSenkronla(yeni);
    return yeni;
  }

  function aktifCizgiSayisi(mod, ayar) {
    var a = ayar || ayarOku();
    if (a.cizgiSayisi > 0) return a.cizgiSayisi;
    return mod === "page" ? 1 : 2;
  }

  function _fract(v) {
    return v - Math.floor(v);
  }

  /* Deterministik 2B taban hash (rastgelelik içermez) */
  function _hash2(ix, iz) {
    return _fract(Math.sin(ix * 127.1 + iz * 311.7) * 43758.5453123);
  }

  function _noise2D(x, z) {
    var ix = Math.floor(x);
    var iz = Math.floor(z);
    var fx = x - ix;
    var fz = z - iz;
    var ux = fx * fx * (3.0 - 2.0 * fx);
    var uz = fz * fz * (3.0 - 2.0 * fz);

    var a = _hash2(ix, iz);
    var b = _hash2(ix + 1, iz);
    var c = _hash2(ix, iz + 1);
    var d = _hash2(ix + 1, iz + 1);

    var ab = a + (b - a) * ux;
    var cd = c + (d - c) * ux;
    return ab + (cd - ab) * uz;
  }

  function _bantliAraziYukseklik(u, tDerin, t, kirisikFrek, sesGenlik, bassE, midE, trebleE) {
    var wx = _noise2D(u * 1.25 + t * 0.18, tDerin * 2.1 - t * 0.14) - 0.5;
    var su = u + wx * (0.30 + sesGenlik * 0.18);
    var sz = tDerin * 2.1 + wx * 0.22;

    var tabanBaz = (_noise2D(su * 1.4 + t * 0.22, sz * 1.4 - t * 0.16) - 0.5) * 1.15;
    var akisSin = Math.sin(su * (3.2 + midE * 1.4) - t * (1.05 + midE * 1.65) + tDerin * 3.8);

    if (tDerin < 0.32) {
      var basDalga = Math.sin(su * 2.1 - t * 0.65 + tDerin * 4.2) * (0.38 + bassE * 1.10);
      return (tabanBaz * (0.65 + bassE * 0.85) + basDalga) * 0.78;
    }
    if (tDerin <= 0.68) {
      var ortaAkis = akisSin * (0.34 + midE * 1.08);
      var titresim = (_noise2D(su * (4.8 * kirisikFrek) + t * 0.65 + 31.1, sz * 4.2 - t * 0.30 + 19.4) - 0.5) * (0.28 + midE * 0.85);
      return tabanBaz * 0.52 + ortaAkis + titresim;
    }
    var mikroTiz = Math.sin(su * (9.5 * kirisikFrek) + t * (2.2 + trebleE * 3.2) + tDerin * 6.5) * (0.16 + trebleE * 0.68);
    return tabanBaz * 0.45 + akisSin * 0.32 + mikroTiz;
  }

  function _parcacikHavuzuKur() {
    bokehler = [];
    for (var i = 0; i < 24; i++) {
      var r1 = _hash2(i * 1.3 + 3.1, 7.7);
      var r2 = _hash2(i * 2.7 + 11.4, 19.3);
      var r3 = _hash2(i * 4.1 + 29.8, 37.1);
      var r4 = _hash2(i * 5.9 + 47.2, 61.9);
      bokehler.push({
        nx: r1,
        ny: 0.22 + r2 * 0.64,
        yaricap: 1.0 + r3 * 1.5,
        hizX: (r4 - 0.5) * 0.012,
        hizY: 0.008 + r3 * 0.014,
        faz: r1 * Math.PI * 2.0,
        tonTipi: i % 5,
        opak: 0.08 + r3 * 0.14
      });
    }
  }

  function _boyutEsitle() {
    if (!canvas) return { w: 1280, h: 720, dpr: 1 };
    var dpr = Math.min(2, global.devicePixelRatio || 1);
    var w = Math.max(320, global.innerWidth || canvas.clientWidth || 1280);
    var h = Math.max(360, global.innerHeight || canvas.clientHeight || 720);
    var hedefW = Math.round(w * dpr);
    var hedefH = Math.round(h * dpr);
    if (canvas.width !== hedefW || canvas.height !== hedefH) {
      canvas.width = hedefW;
      canvas.height = hedefH;
    }
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { w: w, h: h, dpr: dpr };
  }

  function _hzBinAraligi(sampleRate, fftSize, binSay, fMin, fMax) {
    var hzPerBin = (sampleRate || 48000) / Math.max(64, fftSize || (binSay * 2));
    var b0 = Math.max(1, Math.floor(fMin / hzPerBin));
    var b1 = Math.min(binSay, Math.max(b0 + 1, Math.ceil(fMax / hzPerBin)));
    return [b0, b1];
  }

  function _bantEnerjisiOku(dt, ayar) {
    if (!ayar.konusmaTepkisi) {
      vurguAnlik = 0.0;
      hariciSeviye = 0.0;
      fftEnerji = 0.0;
      var yumPasif = Math.min(1.0, dt * 6.0);
      yumBass += (0.05 - yumBass) * yumPasif;
      yumMid += (0.06 - yumMid) * yumPasif;
      yumTreble += (0.02 - yumTreble) * yumPasif;
      sesEnerji += (0.0 - sesEnerji) * yumPasif;
      bokehGorunurluk += (0.0 - bokehGorunurluk) * yumPasif;
      return;
    }

    var hedefBass = 0.05;
    var hedefMid = 0.06;
    var hedefTreble = 0.02;
    var anlikFft = 0.0;

    if (analyser && typeof analyser.getByteFrequencyData === "function") {
      try {
        var binSay = analyser.frequencyBinCount || 128;
        if (!freqData || freqData.length !== binSay) freqData = new Uint8Array(binSay);
        analyser.getByteFrequencyData(freqData);
        var sr = (analyser.context && analyser.context.sampleRate) ? analyser.context.sampleRate : 48000;
        var fs = analyser.fftSize || (binSay * 2);

        var rBass = _hzBinAraligi(sr, fs, binSay, 60, 250);
        var rMid = _hzBinAraligi(sr, fs, binSay, 250, 2500);
        var rTreb = _hzBinAraligi(sr, fs, binSay, 2500, 8000);

        var bTop = 0, mTop = 0, tTop = 0;
        for (var i = rBass[0]; i < rBass[1]; i++) bTop += freqData[i];
        for (var j = rMid[0]; j < rMid[1]; j++) mTop += freqData[j];
        for (var k = rTreb[0]; k < rTreb[1]; k++) tTop += freqData[k];

        var fftB = bTop / (Math.max(1, rBass[1] - rBass[0]) * 255);
        var fftM = mTop / (Math.max(1, rMid[1] - rMid[0]) * 255);
        var fftT = tTop / (Math.max(1, rTreb[1] - rTreb[0]) * 255);
        anlikFft = Math.min(1.0, (fftB + fftM + fftT) * 0.65);
        if (anlikFft > 0.012) {
          hedefBass = Math.min(1.0, 0.08 + fftB * 1.55);
          hedefMid = Math.min(1.0, 0.10 + fftM * 1.65);
          hedefTreble = Math.min(1.0, 0.06 + fftT * 1.85);
        }
      } catch (_) {}
    }
    fftEnerji += (anlikFft - fftEnerji) * Math.min(1.0, dt * 10.0);

    var sesAktif = konusuyor || vurguAnlik > 0.04 || hariciSeviye > 0.04 || fftEnerji > 0.04;
    if (konusuyor || vurguAnlik > 0.03 || hariciSeviye > 0.03) {
      var heceZarf = 0.38 + 0.28 * Math.sin(zaman * 7.8) + 0.18 * Math.sin(zaman * 14.2 + 0.9);
      var kBass = Math.max(hariciSeviye * 0.85, (konusuyor ? 0.34 : 0.0) + heceZarf * 0.42 + vurguAnlik * 0.45);
      var kMid = Math.max(hariciSeviye, (konusuyor ? 0.44 : 0.0) + Math.abs(Math.cos(zaman * 9.8)) * 0.38 + vurguAnlik * 0.48);
      var kTreble = Math.max(hariciSeviye * 0.72, vurguAnlik * 0.92 + (konusuyor ? Math.max(0.0, Math.sin(zaman * 16.4)) * 0.38 : 0.0));
      hedefBass = Math.max(hedefBass, Math.min(1.0, kBass));
      hedefMid = Math.max(hedefMid, Math.min(1.0, kMid));
      hedefTreble = Math.max(hedefTreble, Math.min(1.0, kTreble));
    }

    vurguAnlik = Math.max(0.0, vurguAnlik - dt * 2.1);
    hariciSeviye = Math.max(0.0, hariciSeviye - dt * 1.8);

    var yumusama = Math.min(1.0, dt * (sesAktif ? 9.5 : 4.2));
    yumBass += (hedefBass - yumBass) * yumusama;
    yumMid += (hedefMid - yumMid) * yumusama;
    yumTreble += (hedefTreble - yumTreble) * yumusama;

    var hedefSes = sesAktif
      ? Math.min(1.0, Math.max(0.18, yumBass * 0.35 + yumMid * 0.45 + yumTreble * 0.30))
      : 0.0;
    sesEnerji += (hedefSes - sesEnerji) * Math.min(1.0, dt * (sesAktif ? 6.5 : 3.2));

    var hedefBokeh = (sesAktif && activeMode === "welcome") ? 1.0 : 0.0;
    bokehGorunurluk += (hedefBokeh - bokehGorunurluk) * Math.min(1.0, dt * (sesAktif ? 4.8 : 2.6));
  }

  function _satirEgrisiCiz(satir, bas, bit) {
    ctx.beginPath();
    ctx.moveTo(satir[bas].x, satir[bas].y);
    for (var i = bas + 1; i < bit; i++) {
      var xc = (satir[i].x + satir[i + 1].x) * 0.5;
      var yc = (satir[i].y + satir[i + 1].y) * 0.5;
      ctx.quadraticCurveTo(satir[i].x, satir[i].y, xc, yc);
    }
    ctx.lineTo(satir[bit].x, satir[bit].y);
  }

  function _koyuTemaMi() {
    try {
      return document.documentElement.getAttribute("data-theme") === "dark";
    } catch (_) {
      return false;
    }
  }

  function _sahneyiCiz(ts) {
    if (!calisiyor || !ctx || !canvas) return;
    var ayar = ayarOku();
    if (!ayar.goster) {
      durdur();
      return;
    }

    if (!sonTs) sonTs = ts;
    var dt = Math.min(0.05, Math.max(0.008, (ts - sonTs) / 1000.0));
    sonTs = ts;

    _bantEnerjisiOku(dt, ayar);
    var hizCarpan = Math.max(0.20, Math.min(3.0, ayar.hiz / 50.0));
    zaman += dt * hizCarpan * (0.38 + yumMid * 0.90 + sesEnerji * 0.45);

    var olcu = _boyutEsitle();
    var w = olcu.w;
    var h = olcu.h;
    var sayfaModu = (activeMode === "page");

    var mobilMi = w < 640;
    var cols = mobilMi ? 72 : 108;
    var rows = aktifCizgiSayisi(activeMode, ayar);
    sonCizgiSayisi = rows;

    var konumY = h * (ayar.konum / 100.0);
    var derinlikFaktor = ayar.derinlik / 100.0;
    var spanY = Math.max(16, h * (0.04 + derinlikFaktor * 0.34));
    var ustY = konumY - spanY * 0.5;
    var altY = konumY + spanY * 0.5;

    if (sayfaModu) {
      ctx.clearRect(0, 0, w, h);
    } else {
      ctx.fillStyle = "#dce4ee";
      ctx.fillRect(0, 0, w, h);

      var sisMerkezY = Math.max(h * 0.16, konumY - h * 0.12);
      var sisYaricap = Math.max(w, h) * 0.72;
      var sisGrad = ctx.createRadialGradient(w * 0.5, sisMerkezY, Math.min(w, h) * 0.04, w * 0.5, sisMerkezY, sisYaricap);
      sisGrad.addColorStop(0.0, "rgba(186, 230, 253, " + (0.68 + sesEnerji * 0.16).toFixed(3) + ")");
      sisGrad.addColorStop(0.45, "rgba(167, 243, 208, " + (0.32 + sesEnerji * 0.08).toFixed(3) + ")");
      sisGrad.addColorStop(1.0, "rgba(241, 245, 249, 0)");
      ctx.fillStyle = sisGrad;
      ctx.fillRect(0, 0, w, h);
    }

    var yukseklikCarpan = Math.max(0.20, Math.min(3.0, ayar.yukseklik / 50.0));
    var temelGenlik = ((h * (sayfaModu ? 0.032 : 0.045)) + sesEnerji * (h * 0.055)) * yukseklikCarpan;
    var kirisikFrek = 1.0 + yumMid * 0.35 + yumTreble * 0.45;
    var prevRowY = null;
    var buKareKesisme = 0;

    sonXMin = -0.25 * w;
    sonXMax = 1.25 * w;

    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    var koyuTema = _koyuTemaMi();

    for (var r = 0; r < rows; r++) {
      var tDerin = rows === 1 ? 0.50 : (r / (rows - 1));
      var yBaz = rows === 1 ? konumY : (ustY + tDerin * (altY - ustY));
      var minSep = Math.max(4.0, (h * 0.008) * (0.6 + derinlikFaktor));

      var odakUzak = Math.min(1.0, Math.abs(tDerin - 0.50) / 0.50);
      var netlik = rows === 1 ? 1.0 : Math.max(0.15, 1.0 - Math.pow(odakUzak, 1.35) * (0.45 + derinlikFaktor * 0.45));
      var derinlikOlcek = rows === 1 ? 1.0 : (0.68 + 0.48 * tDerin);

      var satir = [];
      var curRowY = new Array(cols);

      for (var c = 0; c < cols; c++) {
        var normX = c / (cols - 1);
        var x = (-0.25 * w) + normX * (1.50 * w);
        var u = normX - 0.5;
        var hDeger = _bantliAraziYukseklik(u, tDerin, zaman, kirisikFrek, sesEnerji, yumBass, yumMid, yumTreble);
        var y = yBaz - (hDeger * temelGenlik * derinlikOlcek);

        if (prevRowY !== null) {
          var esikY = prevRowY[c] + minSep;
          if (y < esikY) y = esikY;
          if (y < prevRowY[c]) buKareKesisme += 1;
        }
        curRowY[c] = y;
        var tepeNorm = Math.max(0.0, Math.min(1.0, (hDeger + 0.35) / 1.15));
        satir.push({ x: x, y: y, tepe: tepeNorm });
      }
      prevRowY = curRowY;

      var lineW = sayfaModu
        ? (1.25 + netlik * 0.45 + sesEnerji * 0.55)
        : (1.15 + (1.0 - netlik) * 0.85 * derinlikFaktor + sesEnerji * 0.35);

      var hGrad = ctx.createLinearGradient(0, yBaz - temelGenlik, w, yBaz + temelGenlik);
      if (sayfaModu) {
        var sayfaAlfa = (koyuTema ? 0.24 : 0.19) + sesEnerji * 0.18;
        var altAlfa = Math.min(0.45, sayfaAlfa * 0.65);
        var ortaAlfa = Math.min(0.55, sayfaAlfa);
        var tepeAlfa = Math.min(0.62, sayfaAlfa * 1.18);
        if (koyuTema) {
          hGrad.addColorStop(0.0, "rgba(16, 185, 129, " + altAlfa.toFixed(3) + ")");
          hGrad.addColorStop(0.5, "rgba(110, 231, 183, " + tepeAlfa.toFixed(3) + ")");
          hGrad.addColorStop(1.0, "rgba(16, 185, 129, " + altAlfa.toFixed(3) + ")");
        } else {
          hGrad.addColorStop(0.0, "rgba(13, 148, 136, " + altAlfa.toFixed(3) + ")");
          hGrad.addColorStop(0.5, "rgba(5, 150, 105, " + ortaAlfa.toFixed(3) + ")");
          hGrad.addColorStop(1.0, "rgba(13, 148, 136, " + altAlfa.toFixed(3) + ")");
        }
      } else {
        var bazAlpha = 0.72 + netlik * (0.34 + sesEnerji * 0.12);
        var rK = "rgba(13, 148, 136, " + Math.min(0.92, bazAlpha * 0.85).toFixed(3) + ")";
        var rO = "rgba(37, 99, 235, " + Math.min(0.95, bazAlpha).toFixed(3) + ")";
        var rT = "rgba(124, 58, 237, " + Math.min(0.98, bazAlpha).toFixed(3) + ")";
        hGrad.addColorStop(0.0, rK);
        hGrad.addColorStop(0.28, rO);
        hGrad.addColorStop(0.5, rT);
        hGrad.addColorStop(0.72, rO);
        hGrad.addColorStop(1.0, rK);
      }

      _satirEgrisiCiz(satir, 0, satir.length - 1);

      if (derinlikFaktor > 0.15) {
        var dofAlpha = sayfaModu
          ? Math.min(0.14, (0.04 + sesEnerji * 0.06) * (0.4 + derinlikFaktor * 0.6))
          : Math.max(0.08, (0.14 + (1.0 - netlik) * 0.18) * (0.4 + derinlikFaktor * 0.6));
        ctx.strokeStyle = koyuTema || !sayfaModu
          ? ("rgba(46, 125, 50, " + dofAlpha.toFixed(3) + ")")
          : ("rgba(13, 148, 136, " + dofAlpha.toFixed(3) + ")");
        ctx.lineWidth = lineW * (2.4 + derinlikFaktor * 1.4);
        ctx.stroke();
      }

      ctx.strokeStyle = hGrad;
      ctx.lineWidth = lineW;
      ctx.stroke();

      if (ayar.konusmaTepkisi && sesEnerji > 0.14) {
        var sBas = -1;
        for (var c2 = 0; c2 < satir.length; c2++) {
          var tepeAktif = satir[c2].tepe > 0.56;
          if (tepeAktif && sBas === -1) {
            sBas = Math.max(0, c2 - 1);
          } else if ((!tepeAktif || c2 === satir.length - 1) && sBas !== -1) {
            if (c2 - sBas >= 2) {
              var vurgAlfa = sayfaModu
                ? Math.min(0.45, sesEnerji * 0.42)
                : Math.min(0.88, (0.28 + sesEnerji * 0.58) * netlik);
              _satirEgrisiCiz(satir, sBas, c2);
              ctx.strokeStyle = sayfaModu && !koyuTema
                ? ("rgba(16, 185, 129, " + vurgAlfa.toFixed(3) + ")")
                : ("rgba(220, 231, 117, " + vurgAlfa.toFixed(3) + ")");
              ctx.lineWidth = lineW * 0.95;
              ctx.stroke();
            }
            sBas = -1;
          }
        }
      }
    }
    sonKesismeSayisi = buKareKesisme;

    if (!sayfaModu && bokehGorunurluk > 0.015) {
      for (var b = 0; b < bokehler.length; b++) {
        var bk = bokehler[b];
        var bx = ((bk.nx + zaman * bk.hizX + Math.sin(zaman * 0.6 + bk.faz) * 0.012 + 10.0) % 1.0) * w;
        var by = ((bk.ny - zaman * bk.hizY + 10.0) % 0.82 + 0.10) * h;
        var rDust = bk.yaricap * (0.95 + sesEnerji * 0.22);
        var bAlpha = bk.opak * bokehGorunurluk * (0.55 + sesEnerji * 0.45);
        var rgb = (bk.tonTipi === 0)
          ? "220, 231, 117"
          : (bk.tonTipi < 3 ? "174, 213, 129" : "102, 187, 106");

        var bGrad = ctx.createRadialGradient(bx, by, 0, bx, by, rDust * 1.45);
        bGrad.addColorStop(0.0, "rgba(" + rgb + ", " + Math.min(0.24, bAlpha).toFixed(3) + ")");
        bGrad.addColorStop(0.55, "rgba(" + rgb + ", " + (bAlpha * 0.42).toFixed(3) + ")");
        bGrad.addColorStop(1.0, "rgba(" + rgb + ", 0)");
        ctx.fillStyle = bGrad;
        ctx.beginPath();
        ctx.arc(bx, by, rDust * 1.45, 0, Math.PI * 2.0);
        ctx.fill();
      }
    }

    if (!sayfaModu) {
      var altVinyet = ctx.createLinearGradient(0, h * 0.82, 0, h);
      altVinyet.addColorStop(0.0, "rgba(241, 245, 249, 0)");
      altVinyet.addColorStop(1.0, "rgba(226, 232, 240, 0.65)");
      ctx.fillStyle = altVinyet;
      ctx.fillRect(0, h * 0.82, w, h * 0.18);
    }

    rafId = global.requestAnimationFrame(_sahneyiCiz);
  }

  function _ayaraGoreSenkronla(ayar) {
    var a = ayar || ayarOku();
    if (!a.goster) {
      if (canvas) {
        try {
          var ol = _boyutEsitle();
          if (ctx) ctx.clearRect(0, 0, ol.w, ol.h);
        } catch (_) {}
        canvas.style.display = "none";
      }
      durdur();
      return;
    }
    if (canvas) {
      canvas.style.display = "block";
      if (!calisiyor) baslat(canvas, { mode: activeMode });
    } else if (activeMode === "page") {
      sayfaArkaPlaniKur();
    }
  }

  function baslat(canvasEl, opts) {
    var o = (opts && typeof opts === "object") ? opts : {};
    if (o.mode === "page" || o.mode === "welcome") {
      activeMode = o.mode;
    } else if (canvasEl && canvasEl.id === "nxSayfaDalgaCanvas") {
      activeMode = "page";
    } else if (canvasEl && canvasEl.id === "nxGirisDalgaCanvas") {
      activeMode = "welcome";
    }

    var hedef = canvasEl || document.getElementById("nxGirisDalgaCanvas") || document.getElementById("nxSayfaDalgaCanvas");
    if (!hedef || !hedef.getContext) return false;
    var yeniCtx = hedef.getContext("2d", { alpha: true });
    if (!yeniCtx) return false;

    canvas = hedef;
    ctx = yeniCtx;

    var ayar = ayarOku();
    if (!ayar.goster) {
      canvas.style.display = "none";
      durdur();
      return true;
    }

    canvas.style.display = "block";
    if (!bokehler.length) _parcacikHavuzuKur();
    _boyutEsitle();
    if (!calisiyor) {
      calisiyor = true;
      sonTs = 0.0;
      rafId = global.requestAnimationFrame(_sahneyiCiz);
    }
    return true;
  }

  function sayfaArkaPlaniKur() {
    if (!document.body || global.self !== global.top) return false;
    if (document.getElementById("nxKarsilamaOverlay")) return false;
    var sc = document.getElementById("nxSayfaDalgaCanvas");
    if (!sc) {
      sc = document.createElement("canvas");
      sc.id = "nxSayfaDalgaCanvas";
      sc.className = "nx-page-wave-canvas";
      sc.setAttribute("aria-hidden", "true");
      if (document.body.firstChild) {
        document.body.insertBefore(sc, document.body.firstChild);
      } else {
        document.body.appendChild(sc);
      }
    }
    return baslat(sc, { mode: "page" });
  }

  function durdur() {
    calisiyor = false;
    if (rafId) {
      try { global.cancelAnimationFrame(rafId); } catch (_) {}
      rafId = 0;
    }
  }

  function baglaAnalyser(node) {
    if (node && typeof node.getByteFrequencyData === "function") {
      analyser = node;
      freqData = new Uint8Array(node.frequencyBinCount || 128);
      return true;
    }
    return false;
  }

  function baglaAudioElement(audioEl) {
    if (!audioEl || bagliAudioEl === audioEl) return Boolean(analyser);
    try {
      var AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) return false;
      if (!audioCtxRef) audioCtxRef = new AC();
      if (audioCtxRef.state === "suspended" && typeof audioCtxRef.resume === "function") {
        audioCtxRef.resume().catch(function () {});
      }
      var src = audioCtxRef.createMediaElementSource(audioEl);
      var an = audioCtxRef.createAnalyser();
      an.fftSize = 256;
      an.smoothingTimeConstant = 0.78;
      src.connect(an);
      an.connect(audioCtxRef.destination);
      bagliAudioEl = audioEl;
      return baglaAnalyser(an);
    } catch (_) {
      return false;
    }
  }

  function konusmaDurumuAyarla(aktif, seviye) {
    konusuyor = Boolean(aktif);
    if (typeof seviye === "number" && isFinite(seviye)) {
      hariciSeviye = Math.max(0.0, Math.min(1.0, seviye));
    }
    if (!konusuyor) {
      vurguAnlik = 0.0;
      hariciSeviye = 0.0;
    }
  }

  function konusmaVurguTetikle(enerji) {
    var val = (typeof enerji === "number" && isFinite(enerji)) ? enerji : 0.85;
    vurguAnlik = Math.max(vurguAnlik, Math.min(1.0, Math.max(0.25, val)));
  }

  function testKonus(metin) {
    if (testKonusTimer) {
      try { global.clearTimeout(testKonusTimer); } catch (_) {}
      testKonusTimer = 0;
    }
    var msg = String(metin || "NexTR dalga arka planı konuşma tepkisi testi çalışıyor.").trim();
    var ayar = ayarOku();
    if (ayar.konusmaTepkisi) {
      konusmaDurumuAyarla(true, 0.85);
      konusmaVurguTetikle(0.95);
    }
    var ttsBasladi = false;
    var ss = global.speechSynthesis;
    if (ss && typeof global.SpeechSynthesisUtterance === "function") {
      try {
        ss.cancel();
        var u = new global.SpeechSynthesisUtterance(msg);
        u.lang = "tr-TR";
        u.rate = 1.0;
        u.onstart = function () {
          ttsBasladi = true;
          if (ayarOku().konusmaTepkisi) konusmaDurumuAyarla(true, 0.85);
        };
        u.onboundary = function () {
          if (ayarOku().konusmaTepkisi) konusmaVurguTetikle(0.95);
        };
        u.onend = function () { konusmaDurumuAyarla(false); };
        u.onerror = function () { konusmaDurumuAyarla(false); };
        ss.speak(u);
      } catch (_) {}
    }
    testKonusTimer = global.setTimeout(function () {
      if (!ttsBasladi) konusmaDurumuAyarla(false);
    }, 3500);
    return true;
  }

  function ayarPaneliBagla(hostId) {
    var host = typeof hostId === "string" ? document.getElementById(hostId) : hostId;
    if (!host) return false;
    var a = ayarOku();
    host.innerHTML =
      '<div class="nx-ac-ctrl-ust"><span>Dalga Arka Plan Motoru (Giriş 2 / İç Sayfalar 1)</span><strong id="lblDalgaOzet"></strong></div>' +
      '<div class="nx-opt-ico-grid" style="margin-bottom:8px;" role="group" aria-label="Dalga Hızlı Kontroller">' +
        '<button type="button" class="nx-opt-ico-btn" id="btnDalgaGoster" aria-pressed="' + (a.goster ? "true" : "false") + '" title="Dalga Arka Planını Göster / Gizle">' +
          '<span class="nx-opt-ico-box"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z"/><circle cx="12" cy="12" r="3"/></svg></span>' +
          '<span>Göster</span>' +
        '</button>' +
        '<button type="button" class="nx-opt-ico-btn" id="btnDalgaKonus" title="Test Konuşması Başlat">' +
          '<span class="nx-opt-ico-box"><svg viewBox="0 0 24 24" aria-hidden="true"><polygon points="6 5 18 12 6 19 6 5"/></svg></span>' +
          '<span>Konuş</span>' +
        '</button>' +
        '<button type="button" class="nx-opt-ico-btn" id="btnDalgaKonusmaTepki" aria-pressed="' + (a.konusmaTepkisi ? "true" : "false") + '" title="Konuşma / Ses Tepkisi Aç / Kapat">' +
          '<span class="nx-opt-ico-box"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h3l2-5 4 10 3-8 2 3h4"/></svg></span>' +
          '<span>Tepki</span>' +
        '</button>' +
      '</div>' +
      '<div class="nx-slider-grid">' +
        '<label class="nx-slider-item">' +
          '<span class="nx-slider-head"><span>Derinlik</span><strong id="lblDalgaDerinlik">50%</strong></span>' +
          '<input class="nx-slider-range" type="range" id="rngDalgaDerinlik" min="0" max="100" step="1" value="' + a.derinlik + '">' +
        '</label>' +
        '<label class="nx-slider-item">' +
          '<span class="nx-slider-head"><span>Yükseklik / Genlik</span><strong id="lblDalgaYukseklik">50%</strong></span>' +
          '<input class="nx-slider-range" type="range" id="rngDalgaYukseklik" min="10" max="150" step="1" value="' + a.yukseklik + '">' +
        '</label>' +
        '<label class="nx-slider-item">' +
          '<span class="nx-slider-head"><span>Konum / Dikey Hiza</span><strong id="lblDalgaKonum">55%</strong></span>' +
          '<input class="nx-slider-range" type="range" id="rngDalgaKonum" min="10" max="90" step="1" value="' + a.konum + '">' +
        '</label>' +
        '<label class="nx-slider-item">' +
          '<span class="nx-slider-head"><span>Hız</span><strong id="lblDalgaHiz">50%</strong></span>' +
          '<input class="nx-slider-range" type="range" id="rngDalgaHiz" min="10" max="150" step="1" value="' + a.hiz + '">' +
        '</label>' +
        '<label class="nx-slider-item">' +
          '<span class="nx-slider-head"><span>Çizgi Sayısı</span><strong id="lblDalgaCizgiSayisi">Oto</strong></span>' +
          '<select class="nx-a5-input" id="selDalgaCizgiSayisi" style="height:32px;padding:3px 8px;">' +
            '<option value="0">Otomatik (Giriş 2 / İç 1)</option>' +
            '<option value="1">1 Çizgi</option>' +
            '<option value="2">2 Çizgi</option>' +
            '<option value="3">3 Çizgi</option>' +
            '<option value="4">4 Çizgi</option>' +
            '<option value="5">5 Çizgi</option>' +
            '<option value="8">8 Çizgi</option>' +
          '</select>' +
        '</label>' +
      '</div>';

    var bGos = document.getElementById("btnDalgaGoster");
    var bKon = document.getElementById("btnDalgaKonus");
    var bTep = document.getElementById("btnDalgaKonusmaTepki");
    var rDer = document.getElementById("rngDalgaDerinlik");
    var rYuk = document.getElementById("rngDalgaYukseklik");
    var rKon = document.getElementById("rngDalgaKonum");
    var rHiz = document.getElementById("rngDalgaHiz");
    var selCiz = document.getElementById("selDalgaCizgiSayisi");

    function uiGuncelle() {
      var cur = ayarOku();
      if (bGos) {
        bGos.classList.toggle("is-active", cur.goster);
        bGos.setAttribute("aria-pressed", cur.goster ? "true" : "false");
        var spG = bGos.querySelector("span:last-child");
        if (spG) spG.textContent = cur.goster ? "Göster" : "Gizli";
      }
      if (bTep) {
        bTep.classList.toggle("is-active", cur.konusmaTepkisi);
        bTep.setAttribute("aria-pressed", cur.konusmaTepkisi ? "true" : "false");
      }
      if (rDer) rDer.value = String(cur.derinlik);
      if (rYuk) rYuk.value = String(cur.yukseklik);
      if (rKon) rKon.value = String(cur.konum);
      if (rHiz) rHiz.value = String(cur.hiz);
      if (selCiz) selCiz.value = String(cur.cizgiSayisi);
      var lDer = document.getElementById("lblDalgaDerinlik");
      var lYuk = document.getElementById("lblDalgaYukseklik");
      var lKon = document.getElementById("lblDalgaKonum");
      var lHiz = document.getElementById("lblDalgaHiz");
      var lCiz = document.getElementById("lblDalgaCizgiSayisi");
      var lOz = document.getElementById("lblDalgaOzet");
      if (lDer) lDer.textContent = cur.derinlik + "%";
      if (lYuk) lYuk.textContent = cur.yukseklik + "%";
      if (lKon) lKon.textContent = cur.konum + "%";
      if (lHiz) lHiz.textContent = cur.hiz + "%";
      if (lCiz) lCiz.textContent = cur.cizgiSayisi === 0 ? "Oto" : (cur.cizgiSayisi + " Çizgi");
      if (lOz) lOz.textContent = (cur.goster ? "Aktif" : "Gizli") + " · " + (cur.cizgiSayisi === 0 ? "Oto (2/1)" : (cur.cizgiSayisi + " Çizgi"));
    }

    if (bGos) bGos.addEventListener("click", function () { ayarKaydet({ goster: !ayarOku().goster }); uiGuncelle(); });
    if (bKon) bKon.addEventListener("click", function () { testKonus(); });
    if (bTep) bTep.addEventListener("click", function () { ayarKaydet({ konusmaTepkisi: !ayarOku().konusmaTepkisi }); uiGuncelle(); });
    if (rDer) rDer.addEventListener("input", function () { ayarKaydet({ derinlik: Number(rDer.value) }); uiGuncelle(); });
    if (rYuk) rYuk.addEventListener("input", function () { ayarKaydet({ yukseklik: Number(rYuk.value) }); uiGuncelle(); });
    if (rKon) rKon.addEventListener("input", function () { ayarKaydet({ konum: Number(rKon.value) }); uiGuncelle(); });
    if (rHiz) rHiz.addEventListener("input", function () { ayarKaydet({ hiz: Number(rHiz.value) }); uiGuncelle(); });
    if (selCiz) selCiz.addEventListener("change", function () { ayarKaydet({ cizgiSayisi: Number(selCiz.value) }); uiGuncelle(); });

    uiGuncelle();
    return true;
  }

  function durum() {
    var a = ayarOku();
    return {
      calisiyor: calisiyor,
      mode: activeMode,
      goster: a.goster,
      konusmaTepkisi: a.konusmaTepkisi,
      konusuyor: konusuyor,
      analyserBagli: Boolean(analyser),
      bass: Number(yumBass.toFixed(3)),
      mid: Number(yumMid.toFixed(3)),
      treble: Number(yumTreble.toFixed(3)),
      sesEnerji: Number(sesEnerji.toFixed(3)),
      cizgiSayisi: calisiyor ? sonCizgiSayisi : aktifCizgiSayisi(activeMode, a),
      xMin: Number(sonXMin.toFixed(1)),
      xMax: Number(sonXMax.toFixed(1)),
      kesismeSayisi: sonKesismeSayisi,
      ayar: a
    };
  }

  if (!globalDinleyicilerKuruldu) {
    globalDinleyicilerKuruldu = true;
    try {
      global.addEventListener("storage", function (ev) {
        if (ev && ev.key === AYAR_KEY) _ayaraGoreSenkronla(ayarOku());
      });
    } catch (_) {}
  }

  global.NexTRGirisDalga = {
    ayarOku: ayarOku,
    ayarKaydet: ayarKaydet,
    ayarPaneliBagla: ayarPaneliBagla,
    baslat: baslat,
    sayfaArkaPlaniKur: sayfaArkaPlaniKur,
    durdur: durdur,
    baglaAnalyser: baglaAnalyser,
    baglaAudioElement: baglaAudioElement,
    konusmaDurumuAyarla: konusmaDurumuAyarla,
    konusmaVurguTetikle: konusmaVurguTetikle,
    testKonus: testKonus,
    durum: durum
  };
})(window);


/* === [NX-V135-OPAKLIK-VE-ASENKRON-DOKU-MOTORU] === */
(function () {
  if (window.__nxV135DokuMotoru) return;
  window.__nxV135DokuMotoru = true;

  var OPACITY_KEY = "nx_panel_opacity_v1";
  var DOKU_MOD_KEY = "nx_bg_doku_mod_v1";
  var bgDesenTimer = 0;

  function uygulaOpaklik(val) {
    var v = Math.max(0.35, Math.min(1.0, parseFloat(val) || 0.86));
    document.documentElement.style.setProperty("--nx-panel-opacity", v.toFixed(2));
    try { localStorage.setItem(OPACITY_KEY, v.toFixed(2)); } catch (_) {}
    var lbl = document.getElementById("nxOpaklikDegerLbl");
    if (lbl) lbl.textContent = "%" + Math.round(v * 100);
    var inp = document.getElementById("nxPanelOpaklikRange");
    if (inp && Math.abs(parseFloat(inp.value) - v) > 0.01) inp.value = v.toFixed(2);
  }

  function rastgeleBgDesenSec() {
    var arsiv = (Array.isArray(window.SUD_VITRIN_SVG_ARSIV) && window.SUD_VITRIN_SVG_ARSIV.length)
      ? window.SUD_VITRIN_SVG_ARSIV
      : ["circuit-board.svg", "graph-paper.svg", "bubbles.svg", "stripes.svg", "diagonal-lines.svg"];
    var sec = arsiv[Math.floor(Math.random() * arsiv.length)] || "graph-paper.svg";
    document.documentElement.style.setProperty("--nx-bg-svg-url", 'url("/static/img/vitrin_ikonlar/' + encodeURIComponent(sec) + '")');
    document.documentElement.style.setProperty("--nx-bg-svg-size", (sec.length > 18 ? 38 : 28) + "px");
  }

  function uygulaDokuModu(mod) {
    var m = (mod === "metal") ? "metal" : "oto";
    document.documentElement.setAttribute("data-nx-bg-doku", m);
    try { localStorage.setItem(DOKU_MOD_KEY, m); } catch (_) {}
    if (bgDesenTimer) { clearInterval(bgDesenTimer); bgDesenTimer = 0; }
    if (m === "oto") {
      rastgeleBgDesenSec();
      bgDesenTimer = setInterval(rastgeleBgDesenSec, 13000);
    }
    var sel = document.getElementById("nxBgDokuModSec");
    if (sel) {
      sel.setAttribute("data-value", m);
      sel.querySelectorAll(".nx-gs-opt").forEach(function (b) {
        b.classList.toggle("is-selected", b.getAttribute("data-value") === m);
      });
      var trig = sel.querySelector(".nx-gs-label");
      if (trig) trig.textContent = (m === "metal") ? "Sabit (Fırçalanmış Metal)" : "Otomatik (Asenkron Döngü)";
    }
  }

  window.NexTRGorunumDoku = {
    uygulaOpaklik: uygulaOpaklik,
    uygulaDokuModu: uygulaDokuModu
  };

  var kayitOp = "0.86", kayitMod = "oto";
  try {
    kayitOp = localStorage.getItem(OPACITY_KEY) || "0.86";
    kayitMod = localStorage.getItem(DOKU_MOD_KEY) || "oto";
  } catch (_) {}

  uygulaOpaklik(kayitOp);
  uygulaDokuModu(kayitMod);

  document.addEventListener("DOMContentLoaded", function () {
    var inp = document.getElementById("nxPanelOpaklikRange");
    if (inp) {
      inp.value = kayitOp;
      inp.addEventListener("input", function () { uygulaOpaklik(this.value); });
    }
    var sel = document.getElementById("nxBgDokuModSec");
    if (sel) {
      sel.querySelectorAll(".nx-gs-opt").forEach(function (btn) {
        btn.addEventListener("click", function () {
          uygulaDokuModu(this.getAttribute("data-value"));
        });
      });
    }
  });
})();
