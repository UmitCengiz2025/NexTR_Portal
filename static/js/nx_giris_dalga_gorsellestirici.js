/* NexTR Giriş Ekranı — Ses-Reaktif 3B Tel Kafes (Wireframe) Dalga & Bokeh Görselleştiricisi */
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
  var zaman = 0.0;
  var sonTs = 0.0;

  var yumBass = 0.08;
  var yumMid = 0.12;
  var yumTreble = 0.04;

  var bokehler = [];
  var kivilcimlar = [];

  function _sozdeRastgele(seed) {
    var x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
    return x - Math.floor(x);
  }

  function _parcacikHavuzuKur() {
    bokehler = [];
    for (var i = 0; i < 56; i++) {
      var r1 = _sozdeRastgele(i + 1.1);
      var r2 = _sozdeRastgele(i + 9.7);
      var r3 = _sozdeRastgele(i + 23.4);
      var r4 = _sozdeRastgele(i + 41.2);
      bokehler.push({
        nx: r1,
        ny: 0.16 + r2 * 0.72,
        yaricap: 1.4 + r3 * 4.8,
        hizX: (r4 - 0.5) * 0.014,
        faz: r1 * Math.PI * 2,
        altinMi: (i % 4 === 0),
        opak: 0.18 + r3 * 0.45
      });
    }
    kivilcimlar = [];
    for (var j = 0; j < 28; j++) {
      var s1 = _sozdeRastgele(j + 101.3);
      var s2 = _sozdeRastgele(j + 217.9);
      kivilcimlar.push({
        nx: s1,
        ny: 0.35 + s2 * 0.5,
        hizY: 0.045 + s2 * 0.075,
        boyut: 1.2 + (j % 3) * 0.9,
        faz: s1 * 6.28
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

  function _bantEnerjisiOku(dt) {
    var hedefBass = 0.08;
    var hedefMid = 0.11;
    var hedefTreble = 0.04;

    if (analyser && typeof analyser.getByteFrequencyData === "function") {
      try {
        var binSay = analyser.frequencyBinCount || 128;
        if (!freqData || freqData.length !== binSay) {
          freqData = new Uint8Array(binSay);
        }
        analyser.getByteFrequencyData(freqData);
        var bTop = 0, mTop = 0, tTop = 0;
        var bLim = Math.min(8, binSay);
        var mLim = Math.min(36, binSay);
        var tLim = Math.min(96, binSay);
        for (var i = 1; i < bLim; i++) bTop += freqData[i];
        for (var j = bLim; j < mLim; j++) mTop += freqData[j];
        for (var k = mLim; k < tLim; k++) tTop += freqData[k];
        var fftB = (bLim > 1) ? (bTop / ((bLim - 1) * 255)) : 0;
        var fftM = (mLim > bLim) ? (mTop / ((mLim - bLim) * 255)) : 0;
        var fftT = (tLim > mLim) ? (tTop / ((tLim - mLim) * 255)) : 0;
        if (fftB + fftM + fftT > 0.015) {
          hedefBass = Math.min(1.0, 0.12 + fftB * 1.45);
          hedefMid = Math.min(1.0, 0.14 + fftM * 1.55);
          hedefTreble = Math.min(1.0, 0.08 + fftT * 1.75);
        }
      } catch (_) {}
    }

    if (konusuyor || vurguAnlik > 0.03 || hariciSeviye > 0.03) {
      var zarf = 0.34 + 0.24 * Math.sin(zaman * 5.8) + 0.16 * Math.sin(zaman * 11.4 + 0.9);
      var kBass = Math.max(hariciSeviye, (konusuyor ? 0.36 : 0.0) + zarf * 0.42 + vurguAnlik * 0.46);
      var kMid = Math.max(hariciSeviye, (konusuyor ? 0.44 : 0.0) + Math.abs(Math.cos(zaman * 8.2)) * 0.34 + vurguAnlik * 0.42);
      var kTreble = Math.max(hariciSeviye * 0.7, vurguAnlik * 0.92 + (konusuyor ? Math.max(0, Math.sin(zaman * 14.5)) * 0.35 : 0.0));
      hedefBass = Math.max(hedefBass, Math.min(1.0, kBass));
      hedefMid = Math.max(hedefMid, Math.min(1.0, kMid));
      hedefTreble = Math.max(hedefTreble, Math.min(1.0, kTreble));
    }

    vurguAnlik = Math.max(0.0, vurguAnlik - dt * 2.2);
    hariciSeviye = Math.max(0.0, hariciSeviye - dt * 1.8);

    var hiz = Math.min(1.0, dt * 8.5);
    yumBass += (hedefBass - yumBass) * hiz;
    yumMid += (hedefMid - yumMid) * hiz;
    yumTreble += (hedefTreble - yumTreble) * hiz;
  }

  function _sahneyiCiz(ts) {
    if (!calisiyor || !ctx || !canvas) return;
    if (!sonTs) sonTs = ts;
    var dt = Math.min(0.05, Math.max(0.008, (ts - sonTs) / 1000.0));
    sonTs = ts;

    _bantEnerjisiOku(dt);
    zaman += dt * (0.85 + yumMid * 2.15);

    var olcu = _boyutEsitle();
    var w = olcu.w;
    var h = olcu.h;

    // 1. Derin koyu stüdyo arka planı + ortadan yayılan hafif yeşil/altın atmosfer
    var arkaGrad = ctx.createRadialGradient(w * 0.5, h * 0.56, Math.min(w, h) * 0.05, w * 0.5, h * 0.56, Math.max(w, h) * 0.78);
    arkaGrad.addColorStop(0, "rgba(18, 46, 22, 0.98)");
    arkaGrad.addColorStop(0.45, "rgba(7, 20, 12, 0.99)");
    arkaGrad.addColorStop(1, "rgba(2, 5, 4, 1)");
    ctx.fillStyle = arkaGrad;
    ctx.fillRect(0, 0, w, h);

    // 2. Arka plan DOF bokeh küreleri
    for (var b = 0; b < bokehler.length; b++) {
      var bk = bokehler[b];
      var bx = ((bk.nx + zaman * bk.hizX + 10) % 1) * w;
      var by = bk.ny * h + Math.sin(zaman * 0.9 + bk.faz) * (8 + yumBass * 16);
      var br = bk.yaricap * (1.0 + yumBass * 0.45 + (bk.altinMi ? yumTreble * 0.8 : 0));
      var bAlpha = bk.opak * (0.55 + yumMid * 0.45);
      var bGrad = ctx.createRadialGradient(bx, by, 0, bx, by, br * 2.8);
      if (bk.altinMi && (yumTreble > 0.16 || yumBass > 0.35)) {
        bGrad.addColorStop(0, "rgba(255, 225, 64, " + Math.min(0.85, bAlpha + 0.18).toFixed(3) + ")");
        bGrad.addColorStop(0.45, "rgba(255, 196, 0, " + (bAlpha * 0.45).toFixed(3) + ")");
        bGrad.addColorStop(1, "rgba(255, 171, 0, 0)");
      } else {
        bGrad.addColorStop(0, "rgba(198, 255, 0, " + bAlpha.toFixed(3) + ")");
        bGrad.addColorStop(0.5, "rgba(118, 255, 3, " + (bAlpha * 0.36).toFixed(3) + ")");
        bGrad.addColorStop(1, "rgba(118, 255, 3, 0)");
      }
      ctx.fillStyle = bGrad;
      ctx.beginPath();
      ctx.arc(bx, by, br * 2.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. 3B Perspektif Yatay Tel Kafes (Wireframe) Dalga Yüzeyi
    var mobilMi = w < 640;
    var cols = mobilMi ? 38 : 58;
    var rows = mobilMi ? 16 : 24;
    var ufukY = h * 0.46;
    var altY = h * 0.96;
    var odakRow = Math.floor(rows * 0.56);
    var genlik = (h * 0.048) + yumBass * (h * 0.135);
    var kirilma = yumTreble * (h * 0.032);

    var izgaralar = [];
    for (var r = 0; r < rows; r++) {
      var tDerin = r / (rows - 1); // 0 = ufuk (uzak), 1 = ön plan (yakın)
      var persp = 0.32 + Math.pow(tDerin, 1.35) * 1.18;
      var yBaz = ufukY + Math.pow(tDerin, 1.12) * (altY - ufukY);
      var satirNokta = [];
      for (var c = 0; c < cols; c++) {
        var u = (c / (cols - 1)) - 0.5;
        var x = (w * 0.5) + u * w * 1.36 * persp;
        var faz1 = u * (5.2 + yumMid * 2.8) + zaman * 1.15 - r * 0.34;
        var faz2 = u * 9.5 - zaman * 0.78 + r * 0.52;
        var dalgaY = Math.sin(faz1) * genlik * (0.45 + 0.55 * persp)
          + Math.cos(faz2) * (genlik * 0.38) * (0.4 + yumMid * 0.9);
        if (kirilma > 1.2) {
          dalgaY += Math.sin(u * 26.0 + zaman * 4.2 + r * 1.7) * kirilma * (0.35 + tDerin * 0.65);
        }
        var enerjiNorm = Math.min(1.0, Math.abs(dalgaY) / Math.max(12.0, h * 0.13));
        satirNokta.push({ x: x, y: yBaz - dalgaY, e: enerjiNorm });
      }
      izgaralar.push(satirNokta);
    }

    // Dikey derinlik çizgileri (ince wireframe çapraz ağ)
    ctx.lineCap = "round";
    for (var c2 = 0; c2 < cols; c2 += 2) {
      ctx.beginPath();
      for (var r2 = 0; r2 < rows; r2++) {
        var ptV = izgaralar[r2][c2];
        if (r2 === 0) ctx.moveTo(ptV.x, ptV.y);
        else ctx.lineTo(ptV.x, ptV.y);
      }
      ctx.strokeStyle = "rgba(118, 255, 3, " + (0.045 + yumMid * 0.08).toFixed(3) + ")";
      ctx.lineWidth = 0.75;
      ctx.stroke();
    }

    // Yatay dalga tel kafes hatları (DOF + altın zirve geçişi)
    for (var r3 = 0; r3 < rows; r3++) {
      var satir = izgaralar[r3];
      var uzaklikOdak = Math.abs(r3 - odakRow) / Math.max(1, rows * 0.6);
      var netlik = Math.max(0.16, 1.0 - uzaklikOdak * 0.85);
      var lineW = 0.7 + netlik * (1.25 + yumBass * 1.15);
      var alfa = 0.14 + netlik * (0.58 + yumMid * 0.25);
      var altinOran = Math.min(1.0, Math.max(0.0, (yumTreble * 0.85 + yumBass * 0.35) * netlik));

      var hGrad = ctx.createLinearGradient(0, satir[0].y, w, satir[satir.length - 1].y);
      var yesilRenk = "rgba(118, 255, 3, " + Math.min(0.95, alfa).toFixed(3) + ")";
      var limonRenk = "rgba(198, 255, 0, " + Math.min(0.98, alfa + 0.1).toFixed(3) + ")";
      var altinRenk = "rgba(255, 214, 0, " + Math.min(0.98, 0.35 + altinOran * 0.62).toFixed(3) + ")";

      hGrad.addColorStop(0.0, yesilRenk);
      hGrad.addColorStop(0.32, altinOran > 0.28 ? altinRenk : limonRenk);
      hGrad.addColorStop(0.5, altinOran > 0.22 ? "rgba(255, 214, 0, 0.92)" : limonRenk);
      hGrad.addColorStop(0.68, altinOran > 0.28 ? altinRenk : limonRenk);
      hGrad.addColorStop(1.0, yesilRenk);

      ctx.beginPath();
      ctx.moveTo(satir[0].x, satir[0].y);
      for (var c3 = 1; c3 < satir.length - 1; c3++) {
        var xc = (satir[c3].x + satir[c3 + 1].x) * 0.5;
        var yc = (satir[c3].y + satir[c3 + 1].y) * 0.5;
        ctx.quadraticCurveTo(satir[c3].x, satir[c3].y, xc, yc);
      }
      var sonPt = satir[satir.length - 1];
      ctx.lineTo(sonPt.x, sonPt.y);

      if (netlik > 0.68) {
        ctx.shadowColor = altinOran > 0.35 ? "rgba(255, 214, 0, 0.58)" : "rgba(118, 255, 3, 0.52)";
        ctx.shadowBlur = 8 + yumBass * 12;
      } else {
        ctx.shadowBlur = 0;
      }
      ctx.strokeStyle = hGrad;
      ctx.lineWidth = lineW;
      ctx.stroke();

      // Zirvelerde parlayan düğüm kıvılcımları
      if (netlik > 0.55) {
        ctx.shadowBlur = 0;
        for (var c4 = 2; c4 < satir.length - 2; c4 += 4) {
          var np = satir[c4];
          if (np.e > 0.42 || yumTreble > 0.22) {
            ctx.fillStyle = (np.e > 0.62 || yumTreble > 0.32) ? "rgba(255, 214, 0, 0.88)" : "rgba(198, 255, 0, 0.72)";
            ctx.beginPath();
            ctx.arc(np.x, np.y, 1.3 + np.e * 1.9, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    }
    ctx.shadowBlur = 0;

    // 4. Altın sarısı yükselen enerji kıvılcımları (yüksek enerji / tiz anlarında yoğunlaşır)
    var kivilcimHiz = 1.0 + yumTreble * 3.4 + yumBass * 1.6;
    for (var m = 0; m < kivilcimlar.length; m++) {
      var kv = kivilcimlar[m];
      kv.ny -= dt * kv.hizY * kivilcimHiz;
      if (kv.ny < 0.06) kv.ny = 0.88;
      var kx = ((kv.nx + Math.sin(zaman * 0.7 + kv.faz) * 0.025 + 1) % 1) * w;
      var ky = kv.ny * h;
      var kAlpha = Math.min(0.95, 0.16 + yumTreble * 0.75 + yumBass * 0.32);
      ctx.fillStyle = (m % 3 === 0 && yumTreble < 0.25)
        ? "rgba(198, 255, 0, " + (kAlpha * 0.85).toFixed(3) + ")"
        : "rgba(255, 214, 0, " + kAlpha.toFixed(3) + ")";
      ctx.beginPath();
      ctx.arc(kx, ky, kv.boyut * (0.9 + yumTreble * 0.9), 0, Math.PI * 2);
      ctx.fill();
    }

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
      treble: Number(yumTreble.toFixed(3))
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
