/* NexTR Giriş Ekranı — Kenardan Kenara, Sıfır Kesişimli, Frekans Bandı Eşlemeli 3B Topografik Zümrüt Dalga Görselleştiricisi */
(function (global) {
  "use strict";

  var canvas = null;
  var ctx = null;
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

  var yumBass = 0.05;
  var yumMid = 0.07;
  var yumTreble = 0.02;
  var sesEnerji = 0.0;
  var bokehGorunurluk = 0.0;

  var sonXMin = 0.0;
  var sonXMax = 0.0;
  var sonKesismeSayisi = 0;

  var bokehler = [];

  function _fract(v) {
    return v - Math.floor(v);
  }

  /* Deterministik 2B taban hash (rastgelelik içermez) */
  function _hash2(ix, iz) {
    return _fract(Math.sin(ix * 127.1 + iz * 311.7) * 43758.5453123);
  }

  /* Hermite smoothstep ile sürekli 2B gürültü */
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

  /* Derinlik katmanına (Bas / İnsan Sesi Orta / Tiz Hece) göre 3B organik arazi yüksekliği */
  function _bantliAraziYukseklik(u, tDerin, t, kirisikFrek, sesGenlik, bassE, midE, trebleE) {
    var wx = _noise2D(u * 1.35 + t * 0.20, tDerin * 2.1 - t * 0.14) - 0.5;
    var su = u + wx * (0.34 + sesGenlik * 0.18);
    var sz = tDerin * 2.3 + wx * 0.24;

    var tabanBaz = (_noise2D(su * 1.5 + t * 0.24, sz * 1.5 - t * 0.18) - 0.5) * 1.35;
    var ortaKumaş = (_noise2D(su * 3.1 - t * 0.30 + 31.7, sz * 3.0 + t * 0.22 + 12.4) - 0.5) * 0.72;

    if (tDerin < 0.32) {
      /* Uzak arka hatlar: Bas (60–250 Hz) yavaş, geniş dalgalanma */
      var basDalga = Math.sin(su * 2.2 - t * 0.68 + tDerin * 4.5) * (0.36 + bassE * 1.15);
      return (tabanBaz * (0.65 + bassE * 0.95) + ortaKumaş * 0.45 + basDalga) * 0.78;
    }

    if (tDerin <= 0.68) {
      /* Orta odak bandı: İnsan sesi / orta frekans (250 Hz – 2.5 kHz) konuşma ritmi */
      var ortaAkis = Math.sin(su * (4.4 + midE * 1.6) - t * (1.25 + midE * 1.9) + tDerin * 6.2) * (0.28 + midE * 1.12);
      var titresim = (_noise2D(su * (5.8 * kirisikFrek) + t * 0.75 + 53.1, sz * 5.2 - t * 0.38 + 27.8) - 0.5) * (0.35 + midE * 0.95);
      return tabanBaz * 0.55 + ortaKumaş * (0.7 + midE * 0.6) + ortaAkis + titresim;
    }

    /* Ön plan hatlar: Tiz / hece vurguları (2.5 kHz – 8 kHz) yüksek frekanslı mikro titreşim */
    var mikroTiz = Math.sin(su * (12.5 * kirisikFrek) + t * (2.6 + trebleE * 3.8) + tDerin * 9.0) * (0.12 + trebleE * 0.72);
    var tizNoise = (_noise2D(su * (11.2 * kirisikFrek) - t * 0.95 + 79.4, sz * 9.5 + t * 0.52 + 41.2) - 0.5) * (0.25 + trebleE * 0.85);
    return tabanBaz * 0.48 + ortaKumaş * 0.55 + mikroTiz + tizNoise;
  }

  function _parcacikHavuzuKur() {
    bokehler = [];
    for (var i = 0; i < 40; i++) {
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

  function _bantEnerjisiOku(dt) {
    var hedefBass = 0.05;
    var hedefMid = 0.06;
    var hedefTreble = 0.02;
    var anlikFft = 0.0;

    if (analyser && typeof analyser.getByteFrequencyData === "function") {
      try {
        var binSay = analyser.frequencyBinCount || 128;
        if (!freqData || freqData.length !== binSay) {
          freqData = new Uint8Array(binSay);
        }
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

    var hedefBokeh = sesAktif ? 1.0 : 0.0;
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

  function _sahneyiCiz(ts) {
    if (!calisiyor || !ctx || !canvas) return;
    if (!sonTs) sonTs = ts;
    var dt = Math.min(0.05, Math.max(0.008, (ts - sonTs) / 1000.0));
    sonTs = ts;

    _bantEnerjisiOku(dt);
    zaman += dt * (0.34 + yumMid * 0.95 + sesEnerji * 0.45);

    var olcu = _boyutEsitle();
    var w = olcu.w;
    var h = olcu.h;

    var mobilMi = w < 640;
    var cols = mobilMi ? 68 : 100;
    var rows = 50;
    var ufukY = h * 0.22;
    var altY = h * 1.02;
    var odakT = 0.50;

    // 1. Zümrüt-siyah zemin (#020804)
    ctx.fillStyle = "#020804";
    ctx.fillRect(0, 0, w, h);

    // 2. Üst ufuk çizgisine yumuşak koyu yeşil sis / ışık bulutu (#0a2e12)
    var sisMerkezY = ufukY + h * 0.08;
    var sisYaricap = Math.max(w, h) * 0.72;
    var sisGrad = ctx.createRadialGradient(w * 0.5, sisMerkezY, Math.min(w, h) * 0.04, w * 0.5, sisMerkezY, sisYaricap);
    sisGrad.addColorStop(0.0, "rgba(10, 46, 18, " + (0.72 + sesEnerji * 0.14).toFixed(3) + ")");
    sisGrad.addColorStop(0.45, "rgba(6, 26, 11, " + (0.34 + sesEnerji * 0.08).toFixed(3) + ")");
    sisGrad.addColorStop(1.0, "rgba(2, 8, 4, 0)");
    ctx.fillStyle = sisGrad;
    ctx.fillRect(0, 0, w, h);

    // 3. Kenardan Kenara (-0.25w .. +1.25w), Sıfır Kesişimli 3B Dalga Yüzeyi
    var temelGenlik = (h * 0.036) + sesEnerji * (h * 0.052);
    var kirisikFrek = 1.0 + yumMid * 0.35 + yumTreble * 0.45;
    var prevRowY = null;
    var buKareKesisme = 0;

    sonXMin = -0.25 * w;
    sonXMax = 1.25 * w;

    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    for (var r = 0; r < rows; r++) {
      var tDerin = r / (rows - 1);
      var zPow = Math.pow(tDerin, 1.55);
      var yBaz = ufukY + zPow * (altY - ufukY);
      var minSep = Math.max(2.2, (h * 0.0045) * (0.55 + tDerin * 1.15));

      var odakUzak = Math.min(1.0, Math.abs(tDerin - odakT) / 0.50);
      var netlik = Math.max(0.0, 1.0 - Math.pow(odakUzak, 1.35));

      var derinlikOlcek = 0.48 + 0.72 * tDerin;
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
          if (y < esikY) {
            y = esikY;
          }
          if (y < prevRowY[c]) {
            buKareKesisme += 1;
          }
        }
        curRowY[c] = y;
        var tepeNorm = Math.max(0.0, Math.min(1.0, (hDeger + 0.25) / 1.15));
        satir.push({ x: x, y: y, tepe: tepeNorm });
      }
      prevRowY = curRowY;

      // Uzak ve ön hatlar (odak dışı) flu & hafif kalın; orta odak bandı jilet gibi keskin (0.85–1.15px)
      var odaktaMi = (tDerin >= 0.32 && tDerin <= 0.68);
      var lineW = odaktaMi
        ? (0.85 + netlik * 0.30)
        : (1.50 + (1.0 - netlik) * 0.75);
      var bazAlpha = 0.14 + netlik * (0.64 + sesEnerji * 0.16);
      var arkaKarisim = 1.0 - Math.min(1.0, tDerin * 1.45);

      var renkKoyu = "rgba(46, 125, 50, " + Math.min(0.88, bazAlpha * (0.80 + arkaKarisim * 0.20)).toFixed(3) + ")";
      var renkOrta = "rgba(102, 187, 106, " + Math.min(0.92, bazAlpha * (0.62 + netlik * 0.38)).toFixed(3) + ")";
      var renkTepe = "rgba(174, 213, 129, " + Math.min(0.94, bazAlpha * (0.50 + netlik * 0.50)).toFixed(3) + ")";

      var hGrad = ctx.createLinearGradient(0, yBaz - temelGenlik, w, yBaz + temelGenlik);
      hGrad.addColorStop(0.0, renkKoyu);
      hGrad.addColorStop(0.28, netlik > 0.32 ? renkOrta : renkKoyu);
      hGrad.addColorStop(0.5, netlik > 0.50 ? renkTepe : renkOrta);
      hGrad.addColorStop(0.72, netlik > 0.32 ? renkOrta : renkKoyu);
      hGrad.addColorStop(1.0, renkKoyu);

      _satirEgrisiCiz(satir, 0, satir.length - 1);

      // Odak dışı uzak/yakın hatlarda DOF flu hale
      if (!odaktaMi || netlik < 0.52) {
        var dofAlpha = Math.max(0.05, (1.0 - netlik) * 0.18);
        ctx.strokeStyle = "rgba(46, 125, 50, " + dofAlpha.toFixed(3) + ")";
        ctx.lineWidth = lineW * 2.5;
        ctx.stroke();
      }

      ctx.strokeStyle = hGrad;
      ctx.lineWidth = lineW;
      ctx.stroke();

      // Yüksek tepe kıvrımları + konuşma vurgularında ince sıcak sarı-yeşil (#dce775) parlama
      if (netlik > 0.30 && (sesEnerji > 0.16 || netlik > 0.56)) {
        var sBas = -1;
        for (var c2 = 0; c2 < satir.length; c2++) {
          var tepeAktif = satir[c2].tepe > (sesEnerji > 0.16 ? 0.56 : 0.68);
          if (tepeAktif && sBas === -1) {
            sBas = Math.max(0, c2 - 1);
          } else if ((!tepeAktif || c2 === satir.length - 1) && sBas !== -1) {
            if (c2 - sBas >= 2) {
              var vurgAlfa = Math.min(0.86, (0.26 + sesEnerji * 0.58) * netlik);
              _satirEgrisiCiz(satir, sBas, c2);
              ctx.strokeStyle = "rgba(220, 231, 117, " + vurgAlfa.toFixed(3) + ")";
              ctx.lineWidth = 0.85 + Math.min(0.30, sesEnerji * 0.30);
              ctx.stroke();
            }
            sBas = -1;
          }
        }
      }
    }
    sonKesismeSayisi = buKareKesisme;

    // 4. Yalnızca konuşma/ses aktifken 2px–5px flu ışık tozları (bokeh)
    if (bokehGorunurluk > 0.015) {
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

    // 5. Ön alt kenarda yumuşak zümrüt-siyah derinlik vinyeti
    var altVinyet = ctx.createLinearGradient(0, h * 0.82, 0, h);
    altVinyet.addColorStop(0.0, "rgba(2, 8, 4, 0)");
    altVinyet.addColorStop(1.0, "rgba(2, 8, 4, 0.78)");
    ctx.fillStyle = altVinyet;
    ctx.fillRect(0, h * 0.82, w, h * 0.18);

    rafId = global.requestAnimationFrame(_sahneyiCiz);
  }

  function baslat(canvasEl) {
    if (canvasEl) canvas = canvasEl;
    if (!canvas) canvas = document.getElementById("nxGirisDalgaCanvas");
    if (!canvas || !canvas.getContext) return false;
    ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return false;
    if (!bokehler.length) _parcacikHavuzuKur();
    _boyutEsitle();
    if (!calisiyor) {
      calisiyor = true;
      sonTs = 0.0;
      rafId = global.requestAnimationFrame(_sahneyiCiz);
    }
    return true;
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

  function durum() {
    return {
      calisiyor: calisiyor,
      konusuyor: konusuyor,
      analyserBagli: Boolean(analyser),
      bass: Number(yumBass.toFixed(3)),
      mid: Number(yumMid.toFixed(3)),
      treble: Number(yumTreble.toFixed(3)),
      sesEnerji: Number(sesEnerji.toFixed(3)),
      cizgiSayisi: 50,
      xMin: Number(sonXMin.toFixed(1)),
      xMax: Number(sonXMax.toFixed(1)),
      kesismeSayisi: sonKesismeSayisi
    };
  }

  global.NexTRGirisDalga = {
    baslat: baslat,
    durdur: durdur,
    baglaAnalyser: baglaAnalyser,
    baglaAudioElement: baglaAudioElement,
    konusmaDurumuAyarla: konusmaDurumuAyarla,
    konusmaVurguTetikle: konusmaVurguTetikle,
    durum: durum
  };
})(window);
