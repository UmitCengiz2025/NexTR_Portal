/* Sudeloji — 27 Klinik Cihaz İçin Etkileşimli 3B Donanım Simülasyonu (0xCF Endüstriyel Minimalist) */
(function (global) {
  "use strict";

  const CUBE_3D_SVG = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.5L20 7v10l-8 4.5L4 17V7l8-4.5z"/><path d="M12 21.5V12"/><path d="M20 7l-8 5-8-5"/></svg>';

  const DEVICE_META = {
    "ac40":             { ad: "AC40 Saf Ses Odyometresi", family: "audiometer", model: "Klinik 2 Kanallı Odyometre" },
    "hood":             { ad: "Hood Maskeleme Konsolu", family: "audiometer", model: "Plateau Maskeleme Modülü" },
    "konusma":          { ad: "Konuşma Odyometrisi (SRT/WRS)", family: "audiometer", model: "Konuşma & PB-25 Matrisi" },
    "sisi":             { ad: "SISI · Tone Decay · ABLB", family: "audiometer", model: "Koklear / Retrokoklear Batarya" },
    "ten":              { ad: "TEN (HL) Ölü Bölge Testi", family: "audiometer", model: "Moore Eşik Eşitleme Gürültüsü" },
    "ling6":            { ad: "Ling-6 Konuşma Doğrulama", family: "audiometer", model: "6 Fonem Bant Spektrumu" },
    "snr":              { ad: "Gürültüde Konuşma (SNR-50)", family: "audiometer", model: "TR-Matrix Adaptif SNR" },
    "tinnitus":         { ad: "Tinnitus Eşleştirme & Notch", family: "audiometer", model: "Pitch Match & Çentik Filtre" },
    "rgdt":             { ad: "RGDT Rastgele Aralık Tespiti", family: "audiometer", model: "Zamansal Çözünürlük (ms)" },
    "capd":             { ad: "CAPD Merkezi İşlemleme", family: "audiometer", model: "GIN · FPT · Dikotik Rakam" },
    "timpanometri":     { ad: "Klinik Timpanometri & Refleks", family: "immittance", model: "226 / 1000 Hz İmmitans" },
    "wbt":              { ad: "Geniş Bant Timpanometri (WBT)", family: "immittance", model: "226–8000 Hz 3B Absorbans" },
    "oae":              { ad: "OAE Otoakustik Emisyon", family: "immittance", model: "DPOAE f2/f1=1.22 & TEOAE" },
    "yenidogan-tarama": { ad: "Yenidoğan İşitme Taraması", family: "immittance", model: "Otomatik OAE + AABR Tarama" },
    "otoskop":          { ad: "Dijital Video Otoskop", family: "immittance", model: "Pnömatik Kulak Zarı Optik Prob" },
    "abr":              { ad: "ABR / BERA İşitsel Beyinsapı", family: "electrophys", model: "Dalga I–III–V Elektrofizyoloji" },
    "assr":             { ad: "ASSR Çoklu-Frekans Analizi", family: "electrophys", model: "80 Hz AM/FM Faz Kilitli" },
    "vemp":             { ad: "cVEMP · oVEMP & ECochG", family: "electrophys", model: "SCM EMG Tonus + P13/N23" },
    "koklear-implant":  { ad: "Koklear İmplant Programlama", family: "electrophys", model: "NRT Telemetri & M-Level Harita" },
    "vokoder":          { ad: "CI 4–16 Kanal Vokoder", family: "electrophys", model: "Spektral Zarflama Simülatörü" },
    "rem-fit":          { ad: "REM-FIT Gerçek Kulak Ölçümü", family: "vestibular_acoustic", model: "NAL-NL2 / DSL v5 Prob Tüp" },
    "vhit":             { ad: "vHIT Video Baş Savurma", family: "vestibular_acoustic", model: "6 Kanal VOR Kazancı & Sakkad" },
    "vng":              { ad: "VNG Videonistagmografi", family: "vestibular_acoustic", model: "Okülomotor & Kalorik SPV" },
    "vestibuler":       { ad: "Vestibüler Denge Laboratuvarı", family: "vestibular_acoustic", model: "Dinamik Postürografi & VOR" },
    "rt60":             { ad: "RT60 Akustik Yankılanma", family: "vestibular_acoustic", model: "T30/EDT Oda Akustik Analizi" },
    "hit":              { ad: "HIT Akustik Test Kutusu", family: "vestibular_acoustic", model: "IEC 60118-7 OSPL90/FOG" },
    "coupler-box":      { ad: "2cc Akustik Coupler Kutusu", family: "vestibular_acoustic", model: "ANSI S3.7 RETSPL Referans" },
    "monolitik_akustik_mercek_3b": { ad: "3 Bölgeli Monolitik Pasif Akustik Mercek", family: "monolitik_lens", model: "Concha + Esnek Boğaz + 3B Helmholtz + Mini IEM" },
  };

  function normSlug(raw) {
    const k = String(raw || "").trim().toLowerCase().replace(/_/g, "-");
    if (k === "tymp" || k === "tympanometry") return "timpanometri";
    if (k === "speech") return "konusma";
    if (k === "vocoder") return "vokoder";
    if (k === "vestibular") return "vestibuler";
    if (k === "rem_fit") return "rem-fit";
    if (k === "coupler_box") return "coupler-box";
    if (k === "yenidogan") return "yenidogan-tarama";
    if (k === "koklear" || k === "ci") return "koklear-implant";
    if (
      k === "monolitik-akustik-mercek-3b"
      || k === "akustik-mercek"
      || k === "akustik-mercek-3b"
      || k === "pasif-akustik-mercek"
      || k === "monolitik-mercek"
    ) return "monolitik_akustik_mercek_3b";
    return DEVICE_META[k] ? k : "";
  }

  function resolveSlug() {
    const bSlug = normSlug(document.body && (document.body.dataset.cihazSlug || document.body.getAttribute("data-cihaz-slug")));
    if (bSlug) return bSlug;
    const path = String((global.location && global.location.pathname) || "").toLowerCase();
    const parts = path.split("/").filter(Boolean);
    const ix = parts.indexOf("cihaz");
    if (ix >= 0 && parts[ix + 1] && parts[ix + 1] !== "index.html") {
      const s = normSlug(parts[ix + 1].replace(".html", ""));
      if (s) return s;
    }
    for (const seg of parts) {
      const s = normSlug(seg.replace(".html", ""));
      if (s) return s;
    }
    return "ac40";
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  const state = {
    slug: "ac40",
    open: false,
    modalMode: false,
    yaw: -14,
    pitch: 12,
    zoom: 1.0,
    // Aile 1: Odyometre
    ear: "R",
    freq: 1000,
    dbR: 25,
    dbL: 30,
    transducer: "TDH39",
    toneActive: false,
    // Aile 2: Immitans / Emisyon / Otoskop
    probeSealPct: 25,
    probeToneHz: 226,
    pumpRan: false,
    pressureDapa: 0,
    peakComplianceMl: 0.72,
    resonanceHz: 920,
    // Aile 3: Elektrofizyoloji
    electrodes: {
      cz: { label: "Cz Verteks", placed: false, kOhm: 17.8 },
      mast: { label: "A1/A2 Mastoid", placed: false, kOhm: 19.4 },
      fpz: { label: "Fpz Alın (Toprak)", placed: false, kOhm: 16.2 },
    },
    stimRateHz: 21.1,
    stimIntensityDb: 70,
    // Aile 4: REM-FIT / Vestibuler / Akustik
    probeTubeMm: 12,
    vhitCanal: "Lateral",
    vhitTriggered: false,
    vorGain: 0.94,
    rt60Sec: 0.44,
    calRan: false,
    lastStatus: "3B Konsol Hazır",
  };

  let imgCache = {};
  let audioCtx = null;
  let audioOsc = null;
  let audioGain = null;
  let draggingScene = false;
  let lastPtr = { x: 0, y: 0 };
  let activeKnobDrag = null;

  function loadDeviceImg(slug) {
    if (imgCache[slug]) return imgCache[slug];
    const im = new Image();
    im.crossOrigin = "anonymous";
    im.src = "/static/resimler/" + slug + ".png?v=20261247";
    im.onerror = () => {
      if (!im.dataset_fb) {
        im.dataset_fb = "1";
        im.src = "/static/img/devices/" + slug + ".svg";
      }
    };
    im.onload = () => {
      drawActiveScene();
    };
    imgCache[slug] = im;
    return im;
  }

  function injectStyles() {
    if (document.getElementById("sud3dSimStyles")) return;
    const st = document.createElement("style");
    st.id = "sud3dSimStyles";
    st.textContent = `
      .sud-3d-wrap{width:100%;max-width:100%;box-sizing:border-box;margin:6px 0 10px;border:1px solid var(--nx-border,#cbd5e1);border-radius:10px;background:var(--nx-surface,#ffffff);color:var(--nx-text,#0f172a);overflow:hidden;}
      .sud-3d-head{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 10px;border-bottom:1px solid var(--nx-border,#cbd5e1);background:var(--nx-surface-alt,#f8fafc);flex-wrap:wrap;}
      .sud-3d-title{display:flex;align-items:center;gap:6px;font-size:12.5px;font-weight:600;min-width:0;overflow-wrap:break-word;}
      .sud-3d-actions{display:flex;align-items:center;gap:5px;flex-wrap:wrap;}
      .sud-3d-btn{display:inline-flex;align-items:center;justify-content:center;gap:4px;min-height:26px;padding:3px 8px;border:1px solid var(--nx-border,#cbd5e1);border-radius:6px;background:var(--nx-surface,#ffffff);color:var(--nx-text,#0f172a);font-size:11.5px;font-weight:500;cursor:pointer;line-height:1.2;}
      .sud-3d-btn:hover{border-color:var(--nx-accent,#0284c7);color:var(--nx-accent,#0284c7);}
      .sud-3d-btn.is-on{border-color:var(--nx-accent,#0284c7);background:rgba(2,132,199,0.10);color:var(--nx-accent,#0284c7);font-weight:600;}
      .sud-3d-grid{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:10px;padding:10px;box-sizing:border-box;width:100%;}
      .sud-3d-stage-box{position:relative;border:1px solid var(--nx-border,#cbd5e1);border-radius:8px;background:var(--nx-surface-alt,#f1f5f9);overflow:hidden;min-width:0;touch-action:none;}
      .sud-3d-canvas{display:block;width:100%;height:240px;cursor:grab;touch-action:none;}
      .sud-3d-canvas:active{cursor:grabbing;}
      .sud-3d-hud{position:absolute;left:7px;right:7px;bottom:6px;display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:10.5px;color:var(--nx-muted,#475569);pointer-events:none;flex-wrap:wrap;}
      .sud-3d-pill{display:inline-flex;align-items:center;gap:5px;padding:2px 7px;border-radius:999px;border:1px solid var(--nx-border,#cbd5e1);background:var(--nx-surface,#ffffff);font-size:10.5px;font-weight:600;pointer-events:auto;}
      .sud-3d-led{width:7px;height:7px;border-radius:999px;background:#ef4444;display:inline-block;}
      .sud-3d-led.is-ok{background:#16a34a;}
      .sud-3d-ctrl-box{display:flex;flex-direction:column;gap:8px;min-width:0;border:1px solid var(--nx-border,#cbd5e1);border-radius:8px;padding:9px;background:var(--nx-surface,#ffffff);box-sizing:border-box;}
      .sud-3d-row{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;min-width:0;}
      .sud-3d-lbl{font-size:11px;color:var(--nx-muted,#64748b);font-weight:500;}
      .sud-3d-val{font-size:12px;font-weight:600;font-variant-numeric:tabular-nums;}
      .sud-3d-dials{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;}
      .sud-3d-dial{display:flex;flex-direction:column;align-items:center;gap:4px;padding:7px 6px;border:1px solid var(--nx-border,#cbd5e1);border-radius:8px;background:var(--nx-surface-alt,#f8fafc);cursor:ns-resize;user-select:none;touch-action:none;}
      .sud-3d-dial-ring{width:54px;height:54px;border-radius:999px;border:1.5px solid var(--nx-text,#0f172a);position:relative;background:var(--nx-surface,#ffffff);display:flex;align-items:center;justify-content:center;}
      .sud-3d-dial-ptr{position:absolute;top:5px;left:50%;width:2px;height:14px;background:var(--nx-accent,#0284c7);transform-origin:50% 21px;margin-left:-1px;border-radius:1px;}
      .sud-3d-freq-row{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:4px;}
      .sud-3d-mini-btn{padding:4px 2px;font-size:10.5px;border:1px solid var(--nx-border,#cbd5e1);border-radius:5px;background:var(--nx-surface-alt,#f8fafc);color:var(--nx-text,#0f172a);cursor:pointer;text-align:center;}
      .sud-3d-mini-btn.is-on{border-color:var(--nx-accent,#0284c7);background:rgba(2,132,199,0.12);color:var(--nx-accent,#0284c7);font-weight:600;}
      .sud-3d-wave{display:block;width:100%;height:76px;border:1px solid var(--nx-border,#cbd5e1);border-radius:6px;background:var(--nx-surface-alt,#f8fafc);}
      .sud-3d-status{font-size:11px;padding:5px 7px;border:1px solid var(--nx-border,#cbd5e1);border-radius:6px;background:var(--nx-surface-alt,#f8fafc);color:var(--nx-text,#0f172a);line-height:1.35;overflow-wrap:break-word;}
      .sud-3d-elec-list{display:flex;flex-direction:column;gap:5px;}
      .sud-3d-elec-item{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:5px 7px;border:1px solid var(--nx-border,#cbd5e1);border-radius:6px;background:var(--nx-surface-alt,#f8fafc);font-size:11.5px;cursor:pointer;}
      .sud-3d-modal-bg{position:fixed;inset:0;z-index:10060;background:rgba(15,23,42,0.52);display:flex;align-items:center;justify-content:center;padding:10px;box-sizing:border-box;}
      .sud-3d-modal-card{width:100%;max-width:780px;max-height:92vh;overflow-y:auto;overflow-x:hidden;border-radius:10px;background:var(--nx-surface,#ffffff);box-sizing:border-box;}
      .sud-3d-vit-btn{display:inline-flex;align-items:center;justify-content:center;gap:3px;height:26px;padding:0 7px;border-radius:999px;border:1px solid var(--nx-border,#cbd5e1);background:rgba(255,255,255,0.92);color:#0f172a;font-size:10.5px;font-weight:600;cursor:pointer;line-height:1;}
      .sud-3d-vit-btn:hover{border-color:#0284c7;color:#0284c7;}
      .sud-3d-head-btn{display:inline-flex;align-items:center;gap:4px;padding:3px 8px;border:1px solid var(--nx-border,#cbd5e1);border-radius:6px;background:var(--nx-surface,#ffffff);color:var(--nx-text,#0f172a);font-size:11.5px;font-weight:600;cursor:pointer;line-height:1.2;}
      .sud-3d-head-btn:hover,.sud-3d-head-btn.is-on{border-color:var(--nx-accent,#0284c7);color:var(--nx-accent,#0284c7);}
      html[data-theme="dark"] .sud-3d-wrap,html[data-theme="dark"] .sud-3d-ctrl-box,html[data-theme="dark"] .sud-3d-btn,html[data-theme="dark"] .sud-3d-pill{background:#111827;color:#f3f4f6;border-color:#334155;}
      html[data-theme="dark"] .sud-3d-head,html[data-theme="dark"] .sud-3d-stage-box,html[data-theme="dark"] .sud-3d-dial,html[data-theme="dark"] .sud-3d-mini-btn,html[data-theme="dark"] .sud-3d-wave,html[data-theme="dark"] .sud-3d-status,html[data-theme="dark"] .sud-3d-elec-item{background:#0f172a;color:#e2e8f0;border-color:#334155;}
      html[data-theme="dark"] .sud-3d-dial-ring{background:#1e293b;border-color:#e2e8f0;}
      html[data-theme="dark"] .sud-3d-vit-btn{background:rgba(15,23,42,0.9);color:#f3f4f6;border-color:#475569;}
      @media (max-width: 720px){
        .sud-3d-grid{grid-template-columns:minmax(0,1fr);gap:8px;padding:8px;}
        .sud-3d-canvas{height:205px;}
        .sud-3d-freq-row{grid-template-columns:repeat(3,minmax(0,1fr));}
      }
      @media (max-width: 400px){
        .sud-3d-head{padding:6px 8px;}
        .sud-3d-grid{padding:6px;}
        .sud-3d-canvas{height:185px;}
        .sud-3d-dial-ring{width:46px;height:46px;}
        .sud-3d-dial-ptr{height:11px;transform-origin:50% 18px;}
      }
    `;
    document.head.appendChild(st);
  }

  function themePalette() {
    const dark = document.documentElement.getAttribute("data-theme") === "dark";
    return dark
      ? { bg: "#0b1220", panel: "#1e293b", side: "#0f172a", top: "#334155", stroke: "#64748b", text: "#f1f5f9", muted: "#94a3b8", accent: "#38bdf8", ok: "#22c55e", warn: "#f59e0b" }
      : { bg: "#f4f6f9", panel: "#ffffff", side: "#cbd5e1", top: "#e2e8f0", stroke: "#64748b", text: "#0f172a", muted: "#475569", accent: "#0284c7", ok: "#16a34a", warn: "#d97706" };
  }

  function proj3D(x, y, z, yawDeg, pitchDeg, cx, cy, scale) {
    const ry = (yawDeg * Math.PI) / 180;
    const rx = (pitchDeg * Math.PI) / 180;
    const cosY = Math.cos(ry), sinY = Math.sin(ry);
    const cosX = Math.cos(rx), sinX = Math.sin(rx);
    const x1 = x * cosY + z * sinY;
    const z1 = -x * sinY + z * cosY;
    const y2 = y * cosX - z1 * sinX;
    const z2 = y * sinX + z1 * cosX;
    const dist = 520;
    const f = dist / Math.max(140, dist - z2);
    return { x: cx + x1 * f * scale, y: cy + y2 * f * scale, z: z2, f };
  }

  function drawPoly(ctx, pts, fill, stroke, lineW) {
    if (!pts.length) return;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lineW || 1; ctx.stroke(); }
  }

  function drawSceneOnCanvas(canvas) {
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(240, Math.round(rect.width || 360));
    const h = Math.max(170, Math.round(rect.height || 220));
    const dpr = Math.min(2, global.devicePixelRatio || 1);
    if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
      canvas.width = w * dpr;
      canvas.height = h * dpr;
    }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const pal = themePalette();
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, w, h);

    // Zemin izgarasi (perspektif referansi)
    ctx.strokeStyle = pal.stroke;
    ctx.globalAlpha = 0.14;
    ctx.lineWidth = 1;
    const cy = h * 0.50;
    const cx = w * 0.50;
    for (let gx = -160; gx <= 160; gx += 40) {
      const a = proj3D(gx, 72, -110, state.yaw, state.pitch, cx, cy, state.zoom);
      const b = proj3D(gx, 72, 110, state.yaw, state.pitch, cx, cy, state.zoom);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // 3B Cihaz Govde Kutu Koordinatlari
    const hw = 105, hh = 56, hd = 52;
    const V = [
      [-hw, -hh, hd], [hw, -hh, hd], [hw, hh, hd], [-hw, hh, hd],      // 0..3 On
      [-hw, -hh, -hd], [hw, -hh, -hd], [hw, hh, -hd], [-hw, hh, -hd],  // 4..7 Arka
    ];
    const P = V.map((v) => proj3D(v[0], v[1], v[2], state.yaw, state.pitch, cx, cy, state.zoom));

    const faces = [
      { idx: [4, 5, 6, 7], name: "back", fill: pal.side },
      { idx: [0, 3, 7, 4], name: "left", fill: pal.side },
      { idx: [1, 5, 6, 2], name: "right", fill: pal.side },
      { idx: [4, 5, 1, 0], name: "top", fill: pal.top },
      { idx: [3, 2, 6, 7], name: "bottom", fill: pal.side },
      { idx: [0, 1, 2, 3], name: "front", fill: pal.panel },
    ];
    faces.forEach((f) => {
      f.avgZ = f.idx.reduce((acc, k) => acc + P[k].z, 0) / 4;
    });
    faces.sort((a, b) => a.avgZ - b.avgZ);

    const meta = DEVICE_META[state.slug] || DEVICE_META.ac40;
    const im = loadDeviceImg(state.slug);

    faces.forEach((f) => {
      const pts = f.idx.map((k) => P[k]);
      drawPoly(ctx, pts, f.fill, pal.stroke, 1.1);
      if (f.name === "front" && Math.abs(state.yaw) < 88) {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
        ctx.closePath();
        ctx.clip();

        // Afin haritalama ile cihaz PNG dokusunu 3B on yuze projekte et
        const p0 = pts[0], p1 = pts[1], p3 = pts[3];
        if (im && im.complete && im.naturalWidth > 0) {
          const pad = 0.08;
          const ox = p0.x + (p1.x - p0.x) * pad + (p3.x - p0.x) * pad;
          const oy = p0.y + (p1.y - p0.y) * pad + (p3.y - p0.y) * pad;
          const ux = (p1.x - p0.x) * (1 - pad * 2);
          const uy = (p1.y - p0.y) * (1 - pad * 2);
          const vx = (p3.x - p0.x) * (1 - pad * 2);
          const vy = (p3.y - p0.y) * (1 - pad * 2);
          ctx.save();
          ctx.transform(ux / im.naturalWidth, uy / im.naturalWidth, vx / im.naturalHeight, vy / im.naturalHeight, ox, oy);
          ctx.drawImage(im, 0, 0);
          ctx.restore();
        }

        // Etkilesimli 3B donanim katmani (aileye gore LED + hotspotlar)
        drawFrontHardwareOverlay(ctx, P[0], P[1], P[3], meta.family, pal);
        ctx.restore();
      }
    });

    // Ust kose model rozeti
    ctx.fillStyle = pal.muted;
    ctx.font = "600 10.5px sans-serif";
    ctx.fillText(meta.model + " · Açı " + Math.round(state.yaw) + "°", 10, 17);
  }

  function drawFrontHardwareOverlay(ctx, p0, p1, p3, family, pal) {
    const pt = (u, v) => ({
      x: p0.x + (p1.x - p0.x) * u + (p3.x - p0.x) * v,
      y: p0.y + (p1.y - p0.y) * u + (p3.y - p0.y) * v,
    });
    const ledColor = (ok) => (ok ? pal.ok : pal.warn);

    // Guc LED (sol ust)
    const pwr = pt(0.08, 0.11);
    ctx.beginPath();
    ctx.arc(pwr.x, pwr.y, 4 * p0.f, 0, Math.PI * 2);
    ctx.fillStyle = pal.ok;
    ctx.fill();

    if (family === "audiometer") {
      // Iki doner kadran + TON LED
      [
        { u: 0.22, v: 0.78, val: state.dbL, active: state.ear === "L", lbl: "L" },
        { u: 0.78, v: 0.78, val: state.dbR, active: state.ear === "R", lbl: "R" },
      ].forEach((d) => {
        const c = pt(d.u, d.v);
        const r = Math.max(9, 14 * p0.f);
        ctx.beginPath();
        ctx.arc(c.x, c.y, r, 0, Math.PI * 2);
        ctx.fillStyle = pal.panel;
        ctx.fill();
        ctx.lineWidth = d.active ? 2 : 1;
        ctx.strokeStyle = d.active ? pal.accent : pal.stroke;
        ctx.stroke();
        const ang = ((-135 + ((d.val + 10) / 120) * 270) - 90) * (Math.PI / 180);
        ctx.beginPath();
        ctx.moveTo(c.x, c.y);
        ctx.lineTo(c.x + Math.cos(ang) * (r - 2), c.y + Math.sin(ang) * (r - 2));
        ctx.strokeStyle = pal.accent;
        ctx.lineWidth = 2;
        ctx.stroke();
      });
      const tLed = pt(0.50, 0.80);
      ctx.beginPath();
      ctx.arc(tLed.x, tLed.y, 5 * p0.f, 0, Math.PI * 2);
      ctx.fillStyle = state.toneActive ? pal.accent : pal.stroke;
      ctx.fill();
    } else if (family === "immittance") {
      // Prob sizdirmazlik LED'i + kanal halkasi
      const sealed = state.probeSealPct >= 78;
      const probPt = pt(0.20 + (state.probeSealPct / 100) * 0.56, 0.80);
      ctx.beginPath();
      ctx.arc(probPt.x, probPt.y, 6 * p0.f, 0, Math.PI * 2);
      ctx.fillStyle = ledColor(sealed);
      ctx.fill();
      ctx.strokeStyle = pal.text;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    } else if (family === "electrophys") {
      const keys = ["cz", "mast", "fpz"];
      keys.forEach((k, idx) => {
        const ep = state.electrodes[k];
        const cp = pt(0.22 + idx * 0.28, 0.82);
        ctx.beginPath();
        ctx.arc(cp.x, cp.y, 5.5 * p0.f, 0, Math.PI * 2);
        ctx.fillStyle = ep.placed ? pal.ok : pal.warn;
        ctx.fill();
        ctx.strokeStyle = pal.text;
        ctx.lineWidth = 1;
        ctx.stroke();
      });
    } else {
      const calPt = pt(0.82, 0.80);
      ctx.beginPath();
      ctx.arc(calPt.x, calPt.y, 5.5 * p0.f, 0, Math.PI * 2);
      ctx.fillStyle = (state.vhitTriggered || state.calRan || state.probeTubeMm >= 25) ? pal.ok : pal.accent;
      ctx.fill();
    }
  }

  function drawWaveCanvas(waveCanvas) {
    if (!waveCanvas) return;
    const rect = waveCanvas.getBoundingClientRect();
    const w = Math.max(200, Math.round(rect.width || 300));
    const h = Math.max(64, Math.round(rect.height || 76));
    const dpr = Math.min(2, global.devicePixelRatio || 1);
    if (waveCanvas.width !== w * dpr || waveCanvas.height !== h * dpr) {
      waveCanvas.width = w * dpr;
      waveCanvas.height = h * dpr;
    }
    const ctx = waveCanvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const pal = themePalette();
    ctx.fillStyle = pal.top;
    ctx.globalAlpha = 0.28;
    ctx.fillRect(0, 0, w, h);
    ctx.globalAlpha = 1;

    ctx.strokeStyle = pal.stroke;
    ctx.globalAlpha = 0.25;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.5); ctx.lineTo(w, h * 0.5);
    ctx.stroke();
    ctx.globalAlpha = 1;

    const meta = DEVICE_META[state.slug] || DEVICE_META.ac40;
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 1.8;
    ctx.beginPath();

    if (meta.family === "audiometer") {
      const db = state.ear === "R" ? state.dbR : state.dbL;
      const amp = Math.max(3, Math.min(h * 0.42, ((db + 10) / 120) * (h * 0.40)));
      const cyc = Math.max(2, Math.min(18, Math.log2(state.freq / 125) * 2.5));
      for (let x = 0; x <= w; x += 2) {
        const t = x / w;
        const y = h * 0.5 + Math.sin(t * Math.PI * 2 * cyc) * amp * (state.toneActive ? 1.0 : 0.42);
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    } else if (meta.family === "immittance") {
      // Tip A timpanogram / Absorbans egrisi (deterministik Gaussian tepe)
      const peakX = w * 0.65;
      const q = state.probeSealPct >= 78 ? (state.pumpRan ? 1.0 : 0.55) : 0.18;
      for (let x = 0; x <= w; x += 2) {
        const dx = (x - peakX) / (w * 0.12);
        const y = h * 0.86 - Math.exp(-dx * dx) * (h * 0.68) * q;
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    } else if (meta.family === "electrophys") {
      // ABR I-III-V Dalga Formu (deterministik 3 tepe)
      const allReady = Object.values(state.electrodes).every((e) => e.placed);
      const g = allReady ? 1.0 : 0.22;
      const peaks = [0.22, 0.42, 0.64];
      for (let x = 0; x <= w; x += 2) {
        const t = x / w;
        let val = 0;
        peaks.forEach((pk, ix) => {
          const d = (t - pk) / 0.045;
          val += Math.exp(-d * d) * (ix === 2 ? 1.0 : 0.68);
        });
        const y = h * 0.78 - val * (h * 0.58) * g;
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    } else {
      // vHIT / REM-FIT / RT60 egrisi
      const act = (state.vhitTriggered || state.calRan || state.probeTubeMm >= 25) ? 1.0 : 0.35;
      for (let x = 0; x <= w; x += 2) {
        const t = x / w;
        const dx = (t - 0.38) / 0.13;
        const y = h * 0.84 - Math.exp(-dx * dx) * (h * 0.64) * act;
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }

  function playAudiometerTone(on) {
    try {
      if (!on) {
        if (audioGain && audioCtx) {
          audioGain.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.02);
        }
        return;
      }
      const AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
      if (!audioOsc) {
        audioOsc = audioCtx.createOscillator();
        audioGain = audioCtx.createGain();
        audioGain.gain.value = 0.0001;
        audioOsc.connect(audioGain);
        audioGain.connect(audioCtx.destination);
        audioOsc.start();
      }
      audioOsc.frequency.setTargetAtTime(state.freq, audioCtx.currentTime, 0.01);
      const db = state.ear === "R" ? state.dbR : state.dbL;
      const g = Math.max(0.004, Math.min(0.18, ((db + 10) / 120) * 0.14));
      audioGain.gain.setTargetAtTime(g, audioCtx.currentTime, 0.02);
    } catch {}
  }

  function syncToDevicePage(action) {
    const db = state.ear === "R" ? state.dbR : state.dbL;
    const slider = document.getElementById("acDbSlider");
    if (slider) {
      slider.value = String(db);
      slider.dispatchEvent(new Event("input", { bubbles: true }));
    }
    const earSel = document.getElementById("acEarSel");
    if (earSel && earSel.value !== state.ear) {
      earSel.value = state.ear;
      earSel.dispatchEvent(new Event("change", { bubbles: true }));
    }
    const freqBtn = document.querySelector(`.nx-ac-freq-btn[data-freq="${state.freq}"]`);
    if (freqBtn && !freqBtn.classList.contains("is-active")) {
      freqBtn.click();
    }
    if (action === "mark") {
      const btnMark = document.getElementById("btnIsaretle");
      if (btnMark) btnMark.click();
    } else if (action === "tone") {
      const btnTon = document.getElementById("btnTon");
      if (btnTon) btnTon.click();
    }
    try {
      global.dispatchEvent(new CustomEvent("sud:3d-update", {
        detail: {
          slug: state.slug,
          action: action || "sync",
          ear: state.ear,
          freq: state.freq,
          dbR: state.dbR,
          dbL: state.dbL,
          transducer: state.transducer,
          probeSealPct: state.probeSealPct,
          vorGain: state.vorGain,
          rt60Sec: state.rt60Sec,
        },
      }));
    } catch {}
  }

  function familyControlsHtml(family) {
    if (family === "audiometer") {
      const angL = -135 + ((state.dbL + 10) / 120) * 270;
      const angR = -135 + ((state.dbR + 10) / 120) * 270;
      const freqs = [250, 500, 1000, 2000, 4000, 8000];
      return `
        <div class="sud-3d-row">
          <span class="sud-3d-lbl">Kulak &amp; Kablo Soketi</span>
          <div class="sud-3d-actions">
            <button type="button" class="sud-3d-btn ${state.ear === "L" ? "is-on" : ""}" data-3d-ear="L">Sol (L)</button>
            <button type="button" class="sud-3d-btn ${state.ear === "R" ? "is-on" : ""}" data-3d-ear="R">Sağ (R)</button>
            <button type="button" class="sud-3d-btn" data-3d-cycle-tr="1">${esc(state.transducer)}</button>
          </div>
        </div>
        <div class="sud-3d-dials">
          <div class="sud-3d-dial" data-3d-dial="L" title="Yukarı/aşağı sürükleyerek Sol dB ayarlayın">
            <span class="sud-3d-lbl">SOL POTANSİYOMETRE</span>
            <div class="sud-3d-dial-ring"><div class="sud-3d-dial-ptr" style="transform:rotate(${angL.toFixed(1)}deg)"></div><span class="sud-3d-val">${state.dbL}</span></div>
            <div class="sud-3d-actions"><button type="button" class="sud-3d-mini-btn" data-3d-step="L:-5">-5</button><button type="button" class="sud-3d-mini-btn" data-3d-step="L:5">+5</button></div>
          </div>
          <div class="sud-3d-dial" data-3d-dial="R" title="Yukarı/aşağı sürükleyerek Sağ dB ayarlayın">
            <span class="sud-3d-lbl">SAĞ POTANSİYOMETRE</span>
            <div class="sud-3d-dial-ring"><div class="sud-3d-dial-ptr" style="transform:rotate(${angR.toFixed(1)}deg)"></div><span class="sud-3d-val">${state.dbR}</span></div>
            <div class="sud-3d-actions"><button type="button" class="sud-3d-mini-btn" data-3d-step="R:-5">-5</button><button type="button" class="sud-3d-mini-btn" data-3d-step="R:5">+5</button></div>
          </div>
        </div>
        <div class="sud-3d-freq-row">
          ${freqs.map((f) => `<button type="button" class="sud-3d-mini-btn ${state.freq === f ? "is-on" : ""}" data-3d-freq="${f}">${f >= 1000 ? (f / 1000) + "k" : f}</button>`).join("")}
        </div>
        <div class="sud-3d-row">
          <button type="button" class="sud-3d-btn ${state.toneActive ? "is-on" : ""}" data-3d-tone="1" style="flex:1;">${state.toneActive ? "TON AKTİF (DURDUR)" : "TON VER (UYARAN)"}</button>
          <button type="button" class="sud-3d-btn" data-3d-mark="1" style="flex:1;">Eşiği İşaretle</button>
        </div>`;
    }

    if (family === "immittance") {
      const sealed = state.probeSealPct >= 78;
      return `
        <div class="sud-3d-row">
          <span class="sud-3d-lbl">Kulak Kanalı Prob Yerleşimi</span>
          <span class="sud-3d-pill"><span class="sud-3d-led ${sealed ? "is-ok" : ""}"></span>${sealed ? "Sızdırmazlık OK" : "Prob Açık"}</span>
        </div>
        <input type="range" min="0" max="100" value="${state.probeSealPct}" data-3d-probe-seal="1" style="width:100%;">
        <div class="sud-3d-row">
          <span class="sud-3d-lbl">Prob Tonu</span>
          <div class="sud-3d-actions">
            <button type="button" class="sud-3d-btn ${state.probeToneHz === 226 ? "is-on" : ""}" data-3d-ptone="226">226 Hz</button>
            <button type="button" class="sud-3d-btn ${state.probeToneHz === 1000 ? "is-on" : ""}" data-3d-ptone="1000">1000 Hz</button>
          </div>
        </div>
        <button type="button" class="sud-3d-btn ${state.pumpRan ? "is-on" : ""}" data-3d-pump="1">Basınç Pompası (+200 → -400 daPa) &amp; Ölçüm</button>`;
    }

    if (family === "electrophys") {
      const allPlaced = Object.values(state.electrodes).every((e) => e.placed);
      return `
        <div class="sud-3d-row">
          <span class="sud-3d-lbl">Yüzey Elektrot Yerleşimi (&lt; 5 kΩ)</span>
          <span class="sud-3d-pill"><span class="sud-3d-led ${allPlaced ? "is-ok" : ""}"></span>${allPlaced ? "Empedans Hazır" : "Elektrot Yerleştir"}</span>
        </div>
        <div class="sud-3d-elec-list">
          ${Object.entries(state.electrodes).map(([k, ep]) => `
            <div class="sud-3d-elec-item" data-3d-elec="${k}">
              <span>${esc(ep.label)}</span>
              <span><strong>${ep.kOhm.toFixed(1)} kΩ</strong> · ${ep.placed ? "Takılı" : "Tıkla / Tak"}</span>
            </div>`).join("")}
        </div>
        <button type="button" class="sud-3d-btn" data-3d-run-ep="1">Tüm Elektrotları Sabitle &amp; Kayıt Al</button>`;
    }

    // vestibular_acoustic
    return `
      <div class="sud-3d-row">
        <span class="sud-3d-lbl">Prob Tüpü Derinliği (mm)</span>
        <span class="sud-3d-val">${state.probeTubeMm} mm</span>
      </div>
      <input type="range" min="0" max="32" value="${state.probeTubeMm}" data-3d-tube="1" style="width:100%;">
      <div class="sud-3d-row">
        <span class="sud-3d-lbl">Test Kanalı</span>
        <div class="sud-3d-actions">
          ${["Lateral", "RALP", "LARP"].map((c) => `<button type="button" class="sud-3d-mini-btn ${state.vhitCanal === c ? "is-on" : ""}" data-3d-canal="${c}">${c}</button>`).join("")}
        </div>
      </div>
      <div class="sud-3d-row">
        <button type="button" class="sud-3d-btn ${state.vhitTriggered ? "is-on" : ""}" data-3d-impulse="1" style="flex:1;">Baş Savurma / Darbe Testi</button>
        <button type="button" class="sud-3d-btn ${state.calRan ? "is-on" : ""}" data-3d-cal="1" style="flex:1;">Kalibrasyon Ölç</button>
      </div>`;
  }

  function renderPanelHtml(slug, isModal) {
    const meta = DEVICE_META[slug] || DEVICE_META.ac40;
    const ledOk = (meta.family === "audiometer" && state.toneActive)
      || (meta.family === "immittance" && state.probeSealPct >= 78)
      || (meta.family === "electrophys" && Object.values(state.electrodes).every((e) => e.placed))
      || (meta.family === "vestibular_acoustic" && (state.vhitTriggered || state.calRan || state.probeTubeMm >= 25));

    return `
      <div class="sud-3d-head">
        <div class="sud-3d-title">${CUBE_3D_SVG}<span>${esc(meta.ad)} · 3B Simülasyon</span></div>
        <div class="sud-3d-actions">
          <button type="button" class="sud-3d-btn" data-3d-zoom="-0.15" title="Uzaklaştır">-</button>
          <button type="button" class="sud-3d-btn" data-3d-zoom="0.15" title="Yakınlaştır">+</button>
          <button type="button" class="sud-3d-btn" data-3d-reset="1" title="Açıyı Sıfırla">Sıfırla</button>
          <button type="button" class="sud-3d-btn" data-3d-close="1" title="3B Konsolu Kapat">Kapat</button>
        </div>
      </div>
      <div class="sud-3d-grid">
        <div class="sud-3d-stage-box" data-no-swipe="1">
          <canvas class="sud-3d-canvas" id="sud3dCanvas" data-no-swipe="1"></canvas>
          <div class="sud-3d-hud">
            <span class="sud-3d-pill"><span class="sud-3d-led ${ledOk ? "is-ok" : ""}"></span>${ledOk ? "Aktif" : "Hazır"}</span>
            <span class="sud-3d-pill">360° Sürükle · Tekerlek Yakınlaştır</span>
          </div>
        </div>
        <div class="sud-3d-ctrl-box" data-no-swipe="1">
          ${familyControlsHtml(meta.family)}
          <canvas class="sud-3d-wave" id="sud3dWaveCanvas" data-no-swipe="1"></canvas>
          <div class="sud-3d-status" id="sud3dStatusTxt">${esc(state.lastStatus)}</div>
        </div>
      </div>
      ${isModal ? `<div style="padding:0 10px 10px;display:flex;justify-content:flex-end;gap:6px;"><a class="sud-3d-btn is-on" href="/cihaz/${esc(slug)}${global.location.pathname.endsWith(".html") ? "/index.html" : ""}">Tam Cihaz Ekranına Geç</a></div>` : ""}
    `;
  }

  function drawActiveScene() {
    drawSceneOnCanvas(document.getElementById("sud3dCanvas"));
    drawWaveCanvas(document.getElementById("sud3dWaveCanvas"));
  }

  function refreshHostContents() {
    if (state.slug === "monolitik_akustik_mercek_3b") {
      const wrap = document.getElementById("sud3dConsoleWrap");
      if (wrap) mountMonolitikAkustikMercek3B(wrap, { onClose: close });
      const modalCard = document.getElementById("sud3dModalCard");
      if (modalCard) mountMonolitikAkustikMercek3B(modalCard, { onClose: close });
      return;
    }
    const wrap = document.getElementById("sud3dConsoleWrap");
    if (wrap) {
      wrap.innerHTML = renderPanelHtml(state.slug, false);
      bindContainerEvents(wrap);
      drawActiveScene();
    }
    const modalCard = document.getElementById("sud3dModalCard");
    if (modalCard) {
      modalCard.innerHTML = renderPanelHtml(state.slug, true);
      bindContainerEvents(modalCard);
      drawActiveScene();
    }
  }

  function bindContainerEvents(root) {
    if (!root) return;
    const canvas = root.querySelector("#sud3dCanvas");
    if (canvas) {
      canvas.addEventListener("pointerdown", (ev) => {
        ev.stopPropagation();
        draggingScene = true;
        lastPtr = { x: ev.clientX, y: ev.clientY };
        try { canvas.setPointerCapture(ev.pointerId); } catch {}
      });
      canvas.addEventListener("pointermove", (ev) => {
        if (!draggingScene) return;
        ev.stopPropagation();
        const dx = ev.clientX - lastPtr.x;
        const dy = ev.clientY - lastPtr.y;
        lastPtr = { x: ev.clientX, y: ev.clientY };
        state.yaw = ((state.yaw + dx * 0.65 + 180) % 360) - 180;
        if (state.yaw < -180) state.yaw += 360;
        state.pitch = Math.max(-42, Math.min(42, state.pitch + dy * 0.45));
        drawActiveScene();
      });
      const stopSceneDrag = () => { draggingScene = false; };
      canvas.addEventListener("pointerup", stopSceneDrag);
      canvas.addEventListener("pointercancel", stopSceneDrag);
      canvas.addEventListener("wheel", (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        state.zoom = Math.max(0.75, Math.min(1.85, state.zoom + (ev.deltaY < 0 ? 0.08 : -0.08)));
        drawActiveScene();
      }, { passive: false });
    }

    root.querySelectorAll("[data-3d-dial]").forEach((dial) => {
      dial.addEventListener("pointerdown", (ev) => {
        if (ev.target && ev.target.closest && ev.target.closest("button")) return;
        ev.preventDefault();
        ev.stopPropagation();
        const side = dial.getAttribute("data-3d-dial");
        activeKnobDrag = { side, y: ev.clientY, baseVal: side === "L" ? state.dbL : state.dbR };
        try { dial.setPointerCapture(ev.pointerId); } catch {}
      });
      dial.addEventListener("pointermove", (ev) => {
        if (!activeKnobDrag) return;
        ev.stopPropagation();
        const deltaSteps = Math.round((activeKnobDrag.y - ev.clientY) / 6) * 5;
        const nextVal = Math.max(-10, Math.min(110, activeKnobDrag.baseVal + deltaSteps));
        if (activeKnobDrag.side === "L") state.dbL = nextVal;
        else state.dbR = nextVal;
        state.ear = activeKnobDrag.side;
        state.lastStatus = `${state.ear === "R" ? "Sağ" : "Sol"} Kadran: ${nextVal} dB HL (${state.freq} Hz · ${state.transducer})`;
        if (state.toneActive) playAudiometerTone(true);
        syncToDevicePage("dial");
        const valEl = dial.querySelector(".sud-3d-val");
        if (valEl) valEl.textContent = String(nextVal);
        const ptrEl = dial.querySelector(".sud-3d-dial-ptr");
        if (ptrEl) ptrEl.style.transform = `rotate(${(-135 + ((nextVal + 10) / 120) * 270).toFixed(1)}deg)`;
        const stEl = root.querySelector("#sud3dStatusTxt");
        if (stEl) stEl.textContent = state.lastStatus;
        drawActiveScene();
      });
      const stopKnob = () => { activeKnobDrag = null; };
      dial.addEventListener("pointerup", stopKnob);
      dial.addEventListener("pointercancel", stopKnob);
    });

    root.querySelectorAll("[data-3d-probe-seal]").forEach((inp) => {
      inp.addEventListener("input", (ev) => {
        ev.stopPropagation();
        state.probeSealPct = Number(inp.value || 0);
        state.lastStatus = state.probeSealPct >= 78
          ? `Kulak probu sızdırmaz oturdu (%${state.probeSealPct}) — Ölçüme hazır.`
          : `Prob kanala yaklaştırılıyor (%${state.probeSealPct}) — Hedef >= %78.`;
        drawActiveScene();
        const stEl = root.querySelector("#sud3dStatusTxt");
        if (stEl) stEl.textContent = state.lastStatus;
      });
    });

    root.querySelectorAll("[data-3d-tube]").forEach((inp) => {
      inp.addEventListener("input", (ev) => {
        ev.stopPropagation();
        state.probeTubeMm = Number(inp.value || 0);
        state.lastStatus = `Prob tüp derinliği: ${state.probeTubeMm} mm${state.probeTubeMm >= 25 ? " (Kulak zarı referans mesafesi OK)" : " (Hedef: 25–28 mm)"}`;
        refreshHostContents();
      });
    });

    root.addEventListener("click", (ev) => {
      const btn = ev.target && ev.target.closest ? ev.target.closest("[data-3d-zoom], [data-3d-reset], [data-3d-close], [data-3d-ear], [data-3d-cycle-tr], [data-3d-step], [data-3d-freq], [data-3d-tone], [data-3d-mark], [data-3d-ptone], [data-3d-pump], [data-3d-elec], [data-3d-run-ep], [data-3d-canal], [data-3d-impulse], [data-3d-cal]") : null;
      if (!btn) return;
      ev.stopPropagation();

      if (btn.hasAttribute("data-3d-close")) { close(); return; }
      if (btn.hasAttribute("data-3d-reset")) {
        state.yaw = -14; state.pitch = 12; state.zoom = 1.0;
        drawActiveScene(); return;
      }
      if (btn.hasAttribute("data-3d-zoom")) {
        state.zoom = Math.max(0.75, Math.min(1.85, state.zoom + Number(btn.getAttribute("data-3d-zoom"))));
        drawActiveScene(); return;
      }
      if (btn.hasAttribute("data-3d-ear")) {
        state.ear = btn.getAttribute("data-3d-ear");
        state.lastStatus = `Aktif test kulağı: ${state.ear === "R" ? "Sağ" : "Sol"}`;
        syncToDevicePage("ear"); refreshHostContents(); return;
      }
      if (btn.hasAttribute("data-3d-cycle-tr")) {
        const order = ["TDH39", "ER-3A Insert", "B71 Kemik"];
        state.transducer = order[(order.indexOf(state.transducer) + 1) % order.length];
        state.lastStatus = `Transdüser kablosu bağlandı: ${state.transducer}`;
        syncToDevicePage("transducer"); refreshHostContents(); return;
      }
      if (btn.hasAttribute("data-3d-step")) {
        const [side, deltaStr] = btn.getAttribute("data-3d-step").split(":");
        const d = Number(deltaStr || 0);
        if (side === "L") state.dbL = Math.max(-10, Math.min(110, state.dbL + d));
        else state.dbR = Math.max(-10, Math.min(110, state.dbR + d));
        state.ear = side;
        const val = side === "L" ? state.dbL : state.dbR;
        state.lastStatus = `${side === "R" ? "Sağ" : "Sol"} Şiddet: ${val} dB HL (${state.freq} Hz)`;
        if (state.toneActive) playAudiometerTone(true);
        syncToDevicePage("dial"); refreshHostContents(); return;
      }
      if (btn.hasAttribute("data-3d-freq")) {
        state.freq = Number(btn.getAttribute("data-3d-freq"));
        state.lastStatus = `Frekans seçildi: ${state.freq} Hz`;
        if (state.toneActive) playAudiometerTone(true);
        syncToDevicePage("freq"); refreshHostContents(); return;
      }
      if (btn.hasAttribute("data-3d-tone")) {
        state.toneActive = !state.toneActive;
        playAudiometerTone(state.toneActive);
        state.lastStatus = state.toneActive ? `Ton uyaranı veriliyor: ${state.freq} Hz · ${state.ear === "R" ? state.dbR : state.dbL} dB HL` : "Ton uyaranı durduruldu.";
        syncToDevicePage("tone"); refreshHostContents(); return;
      }
      if (btn.hasAttribute("data-3d-mark")) {
        const db = state.ear === "R" ? state.dbR : state.dbL;
        state.lastStatus = `Eşik işaretlendi: ${state.ear === "R" ? "Sağ" : "Sol"} ${state.freq} Hz = ${db} dB HL`;
        syncToDevicePage("mark"); refreshHostContents(); return;
      }
      if (btn.hasAttribute("data-3d-ptone")) {
        state.probeToneHz = Number(btn.getAttribute("data-3d-ptone"));
        state.lastStatus = `Prob tonu ayarlandı: ${state.probeToneHz} Hz`;
        refreshHostContents(); return;
      }
      if (btn.hasAttribute("data-3d-pump")) {
        if (state.probeSealPct < 78) state.probeSealPct = 88;
        state.pumpRan = true;
        state.pressureDapa = state.probeToneHz === 1000 ? 12 : 4;
        state.peakComplianceMl = state.probeToneHz === 1000 ? 0.64 : 0.78;
        state.lastStatus = `Tip A Timpanogram (${state.probeToneHz} Hz) · Tepe: ${state.pressureDapa} daPa · Kompliyans: ${state.peakComplianceMl} ml`;
        syncToDevicePage("pump"); refreshHostContents(); return;
      }
      if (btn.hasAttribute("data-3d-elec")) {
        const k = btn.getAttribute("data-3d-elec");
        const ep = state.electrodes[k];
        if (ep) {
          ep.placed = !ep.placed;
          ep.kOhm = ep.placed ? (k === "cz" ? 2.1 : (k === "mast" ? 2.4 : 1.9)) : 17.5;
          state.lastStatus = `${ep.label}: ${ep.placed ? "Yerleştirildi" : "Çıkarıldı"} (${ep.kOhm} kΩ)`;
          syncToDevicePage("electrode"); refreshHostContents();
        }
        return;
      }
      if (btn.hasAttribute("data-3d-run-ep")) {
        state.electrodes.cz.placed = true; state.electrodes.cz.kOhm = 2.1;
        state.electrodes.mast.placed = true; state.electrodes.mast.kOhm = 2.4;
        state.electrodes.fpz.placed = true; state.electrodes.fpz.kOhm = 1.9;
        state.lastStatus = "Tüm elektrot empedansları < 2.5 kΩ · Dalga I (1.58 ms), III (3.72 ms), V (5.64 ms) · I–V IPL: 4.06 ms";
        syncToDevicePage("ep-record"); refreshHostContents(); return;
      }
      if (btn.hasAttribute("data-3d-canal")) {
        state.vhitCanal = btn.getAttribute("data-3d-canal");
        state.lastStatus = `Seçili yarım daire kanalı: ${state.vhitCanal}`;
        refreshHostContents(); return;
      }
      if (btn.hasAttribute("data-3d-impulse")) {
        state.vhitTriggered = true;
        state.vorGain = state.vhitCanal === "Lateral" ? 0.94 : (state.vhitCanal === "RALP" ? 0.89 : 0.91);
        state.lastStatus = `${state.vhitCanal} Kanal Baş Savurma · Baş Hızı 182°/sn · VOR Kazancı: ${state.vorGain.toFixed(2)} (Normal)`;
        syncToDevicePage("impulse"); refreshHostContents(); return;
      }
      if (btn.hasAttribute("data-3d-cal")) {
        state.calRan = true;
        state.probeTubeMm = Math.max(state.probeTubeMm, 28);
        state.lastStatus = `Kalibrasyon tamamlandı · Prob: ${state.probeTubeMm} mm · RT60: ${state.rt60Sec} sn · IEC Tolerans OK`;
        syncToDevicePage("calibrate"); refreshHostContents(); return;
      }
    });
  }

  function findInlineMountPoint() {
    const pane = document.getElementById("paneKontrol");
    if (pane) return { parent: pane, ref: pane.firstChild };
    const k2 = document.getElementById("sudK2DeviceHeroHost");
    if (k2) return { parent: k2, ref: k2.firstChild };
    const sec = document.querySelector(".nx-a5-sec");
    if (sec) return { parent: sec, ref: sec.firstChild };
    return { parent: document.body, ref: document.body.firstChild };
  }

  function open(slugArg) {
    injectStyles();
    const s = normSlug(slugArg) || resolveSlug();
    state.slug = s || "ac40";
    state.open = true;
    state.modalMode = false;

    const exModal = document.getElementById("sud3dModal");
    if (exModal) exModal.remove();

    let wrap = document.getElementById("sud3dConsoleWrap");
    if (!wrap) {
      wrap = document.createElement("section");
      wrap.id = "sud3dConsoleWrap";
      wrap.className = "sud-3d-wrap";
      wrap.setAttribute("data-no-swipe", "1");
      wrap.setAttribute("aria-label", "Etkileşimli 3B Cihaz Simülasyonu");
      const mp = findInlineMountPoint();
      mp.parent.insertBefore(wrap, mp.ref);
    }
    refreshHostContents();
    updateToggleButtons();
    try { wrap.scrollIntoView({ behavior: "smooth", block: "nearest" }); } catch {}
  }

  function openModal(slugArg) {
    injectStyles();
    const s = normSlug(slugArg) || resolveSlug();
    state.slug = s || "ac40";
    state.open = true;
    state.modalMode = true;

    const exModal = document.getElementById("sud3dModal");
    if (exModal) exModal.remove();

    const bg = document.createElement("div");
    bg.id = "sud3dModal";
    bg.className = "sud-3d-modal-bg";
    bg.setAttribute("data-no-swipe", "1");
    bg.innerHTML = `<div id="sud3dModalCard" class="sud-3d-modal-card sud-3d-wrap" data-no-swipe="1"></div>`;
    bg.addEventListener("click", (ev) => {
      if (ev.target === bg) close();
    });
    document.body.appendChild(bg);
    refreshHostContents();
  }

  function close() {
    state.open = false;
    if (state.toneActive) {
      state.toneActive = false;
      playAudiometerTone(false);
    }
    const wrap = document.getElementById("sud3dConsoleWrap");
    if (wrap) wrap.remove();
    const mod = document.getElementById("sud3dModal");
    if (mod) mod.remove();
    updateToggleButtons();
  }

  function toggle(slugArg) {
    if (state.open && (!slugArg || normSlug(slugArg) === state.slug)) {
      close();
    } else {
      open(slugArg);
    }
  }

  function updateToggleButtons() {
    document.querySelectorAll("[data-sud-3d-toggle], #sudLcd3dBtn").forEach((b) => {
      b.classList.toggle("is-on", state.open);
      b.setAttribute("aria-pressed", state.open ? "true" : "false");
    });
  }

  function ensureHeadToggleButton() {
    injectStyles();
    const isDevicePage = Boolean(
      document.body && (document.body.dataset.cihazSlug || document.getElementById("paneKontrol") || /^\/cihaz\//i.test(global.location.pathname || ""))
    );
    if (!isDevicePage) return;
    if (document.getElementById("sud3dToggleBtn")) return;

    const headCenter = document.querySelector(".nx-dev-head-bar") || document.querySelector(".nx-a5-sec-head");
    if (headCenter) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.id = "sud3dToggleBtn";
      btn.className = "sud-3d-head-btn";
      btn.setAttribute("data-sud-3d-toggle", "1");
      btn.setAttribute("data-no-translate", "1");
      btn.setAttribute("aria-label", "3B Simülasyon");
      btn.title = "3B Simülasyon";
      btn.innerHTML = `${CUBE_3D_SVG}<span>3B Simülasyon</span>`;
      btn.addEventListener("click", (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        toggle();
      });
      headCenter.appendChild(btn);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", ensureHeadToggleButton);
  } else {
    ensureHeadToggleButton();
  }

  global.addEventListener("resize", () => {
    if (state.open) drawActiveScene();
  });

  function project3DTo2D(x, y, z, yawDeg, pitchDeg, cx, cy, scale) {
    return proj3D(x, y, z, yawDeg, pitchDeg, cx, cy, scale);
  }

  const MONOLITIK_PARTS = [
    {
      id: "zone1",
      step: 1,
      side: "left",
      shortLabel: "1 · Concha",
      title: "Bölge 1 · Dış Kulak Çukuru (Concha) Toplayıcısı",
      spec: "Kapaksız şeffaf huni (+12 dB pasif toplama); kulak arkası boş, gözlükle çakışmaz.",
      color: "#38bdf8",
      imgAnchor3B: { nx: 0.30, ny: 0.38 },
      imgAnchorExpl: { nx: 0.18, ny: 0.50 },
    },
    {
      id: "zone4",
      step: 4,
      side: "left",
      shortLabel: "4 · Mini IEM",
      title: "Bölge 4 · Takılabilir Mini IEM Kulaklık Ünitesi",
      spec: "Çok sürücülü şeffaf IEM; Ortam Modunda ayrılır, Dijital Modda 2. bölgeye kilitlenir.",
      color: "#a78bfa",
      imgAnchor3B: { nx: 0.43, ny: 0.63 },
      imgAnchorExpl: { nx: 0.83, ny: 0.50 },
    },
    {
      id: "zone2",
      step: 2,
      side: "right",
      shortLabel: "2 · Esnek Boğaz",
      title: "Bölge 2 · Esnek Geçiş Boğazı & Döner Halka",
      spec: "Sızdırmaz elastomer yaka + döner halkayla -18 dB pasif kısma ve tiz/bas dengesi.",
      color: "#22d3ee",
      imgAnchor3B: { nx: 0.51, ny: 0.65 },
      imgAnchorExpl: { nx: 0.38, ny: 0.49 },
    },
    {
      id: "zone3",
      step: 3,
      side: "right",
      shortLabel: "3A/3B · Kanal",
      title: "Bölge 3A & 3B · Ayrılabilir Kanal İçi 3B Mercek",
      spec: "Yıkanabilir ikili kabuk içinde 2.5–4 kHz Helmholtz odacıkları ve 1.2 mm vent tüpü.",
      color: "#34d399",
      imgAnchor3B: { nx: 0.70, ny: 0.56 },
      imgAnchorExpl: { nx: 0.60, ny: 0.31 },
    },
  ];

  function evalMonolitikAcousticResponse(params) {
    const p = Object.assign({
      conchaDb: 12.0,
      helmholtzHz: 3150,
      helmholtzGainDb: 6.5,
      attenuationDb: 0.0,
      tiltDb: 0.0,
      ventMm: 1.2,
      workMode: "passive",
    }, params || {});

    const freqs = [125, 250, 500, 750, 1000, 1500, 2000, 2500, 3000, 3500, 4000, 6000, 8000];
    const f0 = Math.max(2500, Math.min(4000, Number(p.helmholtzHz) || 3150));
    const conchaMax = Math.max(10, Math.min(16, Number(p.conchaDb) || 12));
    const attDb = Math.max(-18, Math.min(0, Number(p.attenuationDb) || 0));
    const tiltDb = Math.max(-4, Math.min(4, Number(p.tiltDb) || 0));
    const ventMm = Math.max(0.4, Math.min(2.4, Number(p.ventMm) || 1.2));
    const isDigital = p.workMode === "digital";

    const points = freqs.map((f) => {
      const logRConcha = (Math.log2(f) - Math.log2(2600)) / 1.45;
      const conchaGain = conchaMax * Math.exp(-logRConcha * logRConcha * 0.72);
      const qH = 1.65;
      const dH = (f / f0) - (f0 / f);
      const helmGain = (Number(p.helmholtzGainDb) || 6.5) / (1 + dH * dH * qH * qH);
      const ventCut = 110 + ventMm * 145;
      const ventLoss = f < ventCut ? -Math.min(8.5, ((ventCut - f) / ventCut) * ventMm * 3.0) : 0;
      const tiltWeight = Math.max(-1, Math.min(1, (Math.log2(f) - Math.log2(1200)) / 2.2));
      const digitalBoost = isDigital ? (2.2 * Math.exp(-Math.pow((Math.log2(f) - Math.log2(2200)) / 1.9, 2))) : 0;
      const totalDb = conchaGain + helmGain + ventLoss + attDb + tiltDb * tiltWeight + digitalBoost;
      return {
        freqHz: f,
        conchaDb: Math.round(conchaGain * 10) / 10,
        helmholtzDb: Math.round(helmGain * 10) / 10,
        totalDb: Math.round(totalDb * 10) / 10,
      };
    });

    const peakPt = points.reduce((best, cur) => (cur.totalDb > best.totalDb ? cur : best), points[0]);
    return {
      freqs,
      points,
      peakFreqHz: peakPt.freqHz,
      peakGainDb: peakPt.totalDb,
      conchaDb: conchaMax,
      helmholtzHz: f0,
      attenuationDb: attDb,
      tiltDb,
      ventMm,
      workMode: p.workMode,
    };
  }

  function injectMonolitikStyles() {
    if (document.getElementById("sudMl3dStyles")) return;
    const st = document.createElement("style");
    st.id = "sudMl3dStyles";
    st.textContent = `
      .ml3d-root{width:100%;max-width:100%;box-sizing:border-box;border:1px solid var(--nx-border,#cbd5e1);border-radius:10px;background:var(--nx-surface,#ffffff);color:var(--nx-text,#0f172a);overflow:hidden;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;}
      .ml3d-root:fullscreen,.ml3d-root:-webkit-full-screen{width:100vw;height:100vh;display:flex;flex-direction:column;border-radius:0;overflow:auto;background:var(--nx-surface,#f8fafc);}
      .ml3d-head{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 12px;border-bottom:1px solid var(--nx-border,#cbd5e1);background:var(--nx-surface-alt,#f8fafc);flex-wrap:wrap;}
      .ml3d-brand{display:flex;align-items:center;gap:8px;min-width:0;}
      .ml3d-title{font-size:13px;font-weight:600;color:var(--nx-text,#0f172a);line-height:1.25;}
      .ml3d-sub{font-size:11px;color:var(--nx-muted,#64748b);line-height:1.25;}
      .ml3d-actions{display:flex;align-items:center;gap:5px;flex-wrap:wrap;}
      .ml3d-btn{display:inline-flex;align-items:center;justify-content:center;gap:4px;min-height:28px;padding:4px 9px;border:1px solid var(--nx-border,#cbd5e1);border-radius:6px;background:var(--nx-surface,#ffffff);color:var(--nx-text,#0f172a);font-size:11.5px;font-weight:500;cursor:pointer;line-height:1.2;white-space:nowrap;}
      .ml3d-btn:hover{border-color:#0284c7;color:#0284c7;}
      .ml3d-btn.is-on{border-color:#0284c7;background:rgba(2,132,199,0.10);color:#0284c7;font-weight:600;}
      .ml3d-bar{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 12px;border-bottom:1px solid var(--nx-border,#cbd5e1);background:var(--nx-surface,#ffffff);flex-wrap:wrap;}
      .ml3d-seg{display:inline-flex;align-items:center;gap:3px;padding:2px;border:1px solid var(--nx-border,#cbd5e1);border-radius:7px;background:var(--nx-surface-alt,#f8fafc);flex-wrap:wrap;}
      .ml3d-seg-btn{border:1px solid transparent;background:transparent;color:var(--nx-muted,#475569);padding:4px 9px;border-radius:5px;font-size:11.5px;font-weight:500;cursor:pointer;}
      .ml3d-seg-btn.is-on{background:var(--nx-surface,#ffffff);color:#0284c7;border-color:var(--nx-border,#cbd5e1);font-weight:600;}
      .ml3d-body{display:grid;grid-template-columns:minmax(0,1.65fr) minmax(260px,0.85fr);gap:10px;padding:10px;box-sizing:border-box;width:100%;align-items:stretch;}
      .ml3d-root:fullscreen .ml3d-body{flex:1;min-height:0;}
      .ml3d-stage{position:relative;border:1px solid #1e293b;border-radius:9px;background:#0b0f19;overflow:hidden;min-height:390px;touch-action:none;user-select:none;}
      .ml3d-root:fullscreen .ml3d-stage{min-height:500px;}
      .ml3d-canvas{display:block;width:100%;height:100%;min-height:390px;cursor:grab;touch-action:none;}
      .ml3d-canvas:active{cursor:grabbing;}
      .ml3d-banana-wrap{position:absolute;inset:0;display:none;align-items:center;justify-content:center;background:#0b0f19;padding:14px;box-sizing:border-box;}
      .ml3d-banana-wrap.is-on{display:flex;}
      .ml3d-banana-img{max-width:74%;max-height:84%;width:auto;height:auto;object-fit:contain;border-radius:8px;display:block;pointer-events:none;transition:transform 0.16s ease-out;}
      .ml3d-svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible;}
      .ml3d-card{cursor:pointer;pointer-events:auto;}
      .ml3d-hud-top{position:absolute;left:10px;top:9px;display:flex;align-items:center;gap:6px;flex-wrap:wrap;pointer-events:none;z-index:2;}
      .ml3d-pill{display:inline-flex;align-items:center;gap:5px;padding:3px 8px;border-radius:999px;border:1px solid rgba(148,163,184,0.28);background:rgba(11,15,25,0.82);color:#e2e8f0;font-size:10.5px;font-weight:500;}
      .ml3d-hud-bot{position:absolute;left:10px;right:10px;bottom:9px;display:flex;align-items:center;justify-content:space-between;gap:8px;pointer-events:none;z-index:2;flex-wrap:wrap;}
      .ml3d-side{display:flex;flex-direction:column;gap:8px;min-width:0;}
      .ml3d-box{border:1px solid var(--nx-border,#cbd5e1);border-radius:8px;padding:9px 10px;background:var(--nx-surface-alt,#f8fafc);display:flex;flex-direction:column;gap:6px;min-width:0;}
      .ml3d-box-title{font-size:11.5px;font-weight:600;color:var(--nx-text,#0f172a);display:flex;align-items:center;justify-content:space-between;gap:6px;}
      .ml3d-slider-row{display:flex;flex-direction:column;gap:3px;}
      .ml3d-slider-head{display:flex;justify-content:space-between;align-items:center;font-size:11px;color:var(--nx-muted,#475569);}
      .ml3d-slider-val{font-weight:600;color:var(--nx-text,#0f172a);font-variant-numeric:tabular-nums;}
      .ml3d-range{width:100%;accent-color:#0284c7;cursor:pointer;margin:0;}
      .ml3d-tour-nav{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px;}
      .ml3d-tour-btn{padding:4px 3px;font-size:11px;border:1px solid var(--nx-border,#cbd5e1);border-radius:5px;background:var(--nx-surface,#ffffff);color:var(--nx-text,#0f172a);cursor:pointer;text-align:center;font-weight:500;}
      .ml3d-tour-btn.is-on{border-color:#0284c7;background:rgba(2,132,199,0.12);color:#0284c7;font-weight:600;}
      .ml3d-kpi-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;}
      .ml3d-kpi{border:1px solid var(--nx-border,#cbd5e1);border-radius:6px;padding:5px 7px;background:var(--nx-surface,#ffffff);}
      .ml3d-kpi-lbl{font-size:10px;color:var(--nx-muted,#64748b);}
      .ml3d-kpi-val{font-size:12px;font-weight:600;font-variant-numeric:tabular-nums;color:var(--nx-text,#0f172a);}
      .ml3d-freq-svg{display:block;width:100%;height:112px;border:1px solid var(--nx-border,#cbd5e1);border-radius:6px;background:var(--nx-surface,#ffffff);}
      .ml3d-tour-detail{font-size:11.5px;line-height:1.4;color:var(--nx-text,#0f172a);padding:6px 8px;border:1px solid var(--nx-border,#cbd5e1);border-radius:6px;background:var(--nx-surface,#ffffff);}
      html[data-theme="dark"] .ml3d-root,html[data-theme="dark"] .ml3d-bar,html[data-theme="dark"] .ml3d-btn,html[data-theme="dark"] .ml3d-tour-btn,html[data-theme="dark"] .ml3d-kpi,html[data-theme="dark"] .ml3d-freq-svg,html[data-theme="dark"] .ml3d-tour-detail{background:#111827;color:#f1f5f9;border-color:#334155;}
      html[data-theme="dark"] .ml3d-head,html[data-theme="dark"] .ml3d-box,html[data-theme="dark"] .ml3d-seg{background:#0f172a;color:#e2e8f0;border-color:#334155;}
      html[data-theme="dark"] .ml3d-seg-btn.is-on{background:#1e293b;color:#38bdf8;border-color:#475569;}
      @media (max-width: 960px){
        .ml3d-body{grid-template-columns:minmax(0,1fr);}
        .ml3d-stage,.ml3d-canvas{min-height:330px;}
      }
      @media (max-width: 480px){
        .ml3d-head,.ml3d-bar{padding:6px 8px;}
        .ml3d-body{padding:7px;gap:8px;}
        .ml3d-stage,.ml3d-canvas{min-height:280px;}
        .ml3d-banana-img{max-width:92%;max-height:74%;}
      }
    `;
    document.head.appendChild(st);
  }

  function mountMonolitikAkustikMercek3B(hostEl, options) {
    if (!hostEl) return null;
    injectMonolitikStyles();
    const opts = options || {};
    const onClose = typeof opts.onClose === "function" ? opts.onClose : null;

    const st = {
      yaw: -24,
      pitch: 14,
      zoom: Number(opts.zoom || 1.0),
      explodePct: Number(opts.explodePct != null ? opts.explodePct : 0),
      workMode: opts.workMode === "digital" ? "digital" : "passive",
      viewMode: opts.viewMode || "scene3d", // scene3d | banana_cross | banana_exploded
      showLabels: opts.showLabels !== false,
      activeStep: Number(opts.activeStep || 0), // 0 = tumu, 1..4 = odak adimi
      conchaDb: Number(opts.conchaDb != null ? opts.conchaDb : 12.0),
      helmholtzHz: Number(opts.helmholtzHz != null ? opts.helmholtzHz : 3150),
      helmholtzGainDb: Number(opts.helmholtzGainDb != null ? opts.helmholtzGainDb : 6.5),
      attenuationDb: Number(opts.attenuationDb != null ? opts.attenuationDb : 0.0),
      tiltDb: Number(opts.tiltDb != null ? opts.tiltDb : 0.0),
      ventMm: Number(opts.ventMm != null ? opts.ventMm : 1.2),
    };

    hostEl.innerHTML = `
      <div class="ml3d-root" id="ml3dRoot" data-no-swipe="1">
        <div class="ml3d-head">
          <div class="ml3d-brand">
            ${CUBE_3D_SVG}
            <div>
              <div class="ml3d-title">3 Bölgeli Monolitik Pasif Akustik Mercek · Etkileşimli 3B &amp; Patlatılmış Sunum</div>
              <div class="ml3d-sub">Bölge 1 (Concha) · Bölge 2 (Esnek Boğaz + Döner Halka) · Bölge 3A/3B (Helmholtz + 1.2 mm Vent) · Bölge 4 (Mini IEM)</div>
            </div>
          </div>
          <div class="ml3d-actions">
            <button type="button" class="ml3d-btn ${st.showLabels ? "is-on" : ""}" id="ml3dLabelsBtn" title="Lider çizgili açıklamaları aç/kapat">Etiketleri ${st.showLabels ? "Gizle" : "Göster"}</button>
            <button type="button" class="ml3d-btn" id="ml3dTourNextBtn" title="Adım adım parça sunum turu">Sunum Turu (1→4)</button>
            <button type="button" class="ml3d-btn" id="ml3dZoomOutBtn" title="Uzaklaştır">−</button>
            <button type="button" class="ml3d-btn" id="ml3dZoomInBtn" title="Yakınlaştır">+</button>
            <button type="button" class="ml3d-btn" id="ml3dResetBtn" title="360° açıyı sıfırla">Sıfırla</button>
            <button type="button" class="ml3d-btn" id="ml3dFsBtn" title="Tam Ekran Sunum">Tam Ekran</button>
            ${onClose ? `<button type="button" class="ml3d-btn" id="ml3dCloseBtn">Kapat</button>` : ""}
          </div>
        </div>

        <div class="ml3d-bar">
          <div class="ml3d-seg" role="tablist" aria-label="Görünüm Sekmesi">
            <button type="button" class="ml3d-seg-btn ${st.viewMode === "scene3d" ? "is-on" : ""}" data-ml3d-view="scene3d">Etkileşimli 3B Sahne</button>
            <button type="button" class="ml3d-seg-btn ${st.viewMode === "banana_cross" ? "is-on" : ""}" data-ml3d-view="banana_cross">Banana Studio Kesit</button>
            <button type="button" class="ml3d-seg-btn ${st.viewMode === "banana_exploded" ? "is-on" : ""}" data-ml3d-view="banana_exploded">Banana Patlatılmış</button>
          </div>
          <div class="ml3d-seg" role="group" aria-label="Çalışma Modu">
            <button type="button" class="ml3d-seg-btn ${st.workMode === "passive" ? "is-on" : ""}" data-ml3d-mode="passive">Pasif Ortam Modu</button>
            <button type="button" class="ml3d-seg-btn ${st.workMode === "digital" ? "is-on" : ""}" data-ml3d-mode="digital">Dijital Yayın / Müzik Modu</button>
          </div>
        </div>

        <div class="ml3d-body">
          <div class="ml3d-stage" id="ml3dStage" data-no-swipe="1">
            <canvas class="ml3d-canvas" id="ml3dCanvas"></canvas>
            <div class="ml3d-banana-wrap" id="ml3dBananaWrap">
              <img class="ml3d-banana-img" id="ml3dBananaImg" alt="3 Bölgeli Monolitik Pasif Akustik Mercek Stüdyo Kesiti" src="/static/img/devices/akustik_mercek_3bolge.png" />
            </div>
            <svg class="ml3d-svg" id="ml3dCalloutSvg" aria-label="Dinamik SVG Parça Açıklamaları"></svg>
            <div class="ml3d-hud-top">
              <span class="ml3d-pill" id="ml3dModePill">Pasif Ortam Modu</span>
              <span class="ml3d-pill" id="ml3dExplodePill">Bütünleşik %0</span>
            </div>
            <div class="ml3d-hud-bot">
              <span class="ml3d-pill" id="ml3dAnglePill">360° Sürükle · Tekerlek Yakınlaştır</span>
              <span class="ml3d-pill" id="ml3dStepPill">Tüm Bileşenler</span>
            </div>
          </div>

          <div class="ml3d-side">
            <div class="ml3d-box">
              <div class="ml3d-box-title">
                <span>Parça Ayırma &amp; Kalibrasyon</span>
                <span id="ml3dQuickBadge" style="font-size:10.5px;color:#0284c7;">3B Eksen</span>
              </div>
              <div class="ml3d-slider-row">
                <div class="ml3d-slider-head"><span>Bütünleşik %0 ↔ Patlatılmış Görünüm %100</span><span class="ml3d-slider-val" id="ml3dExplodeVal">%${st.explodePct}</span></div>
                <input class="ml3d-range" id="ml3dExplodeSlider" type="range" min="0" max="100" step="1" value="${st.explodePct}" />
              </div>
              <div class="ml3d-slider-row">
                <div class="ml3d-slider-head"><span>2. Bölge Döner Halka Kısma (0 ↔ -18 dB)</span><span class="ml3d-slider-val" id="ml3dAttenVal">${st.attenuationDb.toFixed(0)} dB</span></div>
                <input class="ml3d-range" id="ml3dAttenSlider" type="range" min="-18" max="0" step="1" value="${st.attenuationDb}" />
              </div>
              <div class="ml3d-slider-row">
                <div class="ml3d-slider-head"><span>Concha Toplayıcı Kazancı (+10 ↔ +16 dB)</span><span class="ml3d-slider-val" id="ml3dConchaVal">+${st.conchaDb.toFixed(1)} dB</span></div>
                <input class="ml3d-range" id="ml3dConchaSlider" type="range" min="10" max="16" step="0.5" value="${st.conchaDb}" />
              </div>
              <div class="ml3d-slider-row">
                <div class="ml3d-slider-head"><span>Tiz / Bas Döner Denge Halkası</span><span class="ml3d-slider-val" id="ml3dTiltVal">${st.tiltDb >= 0 ? "+" : ""}${st.tiltDb.toFixed(1)} dB</span></div>
                <input class="ml3d-range" id="ml3dTiltSlider" type="range" min="-4" max="4" step="0.5" value="${st.tiltDb}" />
              </div>
            </div>

            <div class="ml3d-box">
              <div class="ml3d-box-title">
                <span>Adım Adım Sunum Turu</span>
                <button type="button" class="ml3d-btn" id="ml3dTourPrevBtn" style="min-height:22px;padding:2px 6px;font-size:10.5px;">← Önceki</button>
              </div>
              <div class="ml3d-tour-nav">
                <button type="button" class="ml3d-tour-btn ${st.activeStep === 0 ? "is-on" : ""}" data-ml3d-step="0">Tümü</button>
                <button type="button" class="ml3d-tour-btn ${st.activeStep === 1 ? "is-on" : ""}" data-ml3d-step="1">1·Concha</button>
                <button type="button" class="ml3d-tour-btn ${st.activeStep === 2 ? "is-on" : ""}" data-ml3d-step="2">2·Boğaz</button>
                <button type="button" class="ml3d-tour-btn ${st.activeStep === 3 ? "is-on" : ""}" data-ml3d-step="3">3·Kanal</button>
                <button type="button" class="ml3d-tour-btn ${st.activeStep === 4 ? "is-on" : ""}" data-ml3d-step="4">4·IEM</button>
              </div>
              <div class="ml3d-tour-detail" id="ml3dTourDetail"></div>
            </div>

            <div class="ml3d-box">
              <div class="ml3d-box-title">
                <span>Deterministik Akustik Fizik Eğrisi</span>
                <span style="font-size:10.5px;color:var(--nx-muted,#64748b);">1.2 mm Vent · 2.5–4 kHz</span>
              </div>
              <div class="ml3d-kpi-grid">
                <div class="ml3d-kpi"><div class="ml3d-kpi-lbl">Tepe Yanıt / Frekans</div><div class="ml3d-kpi-val" id="ml3dKpiPeak">—</div></div>
                <div class="ml3d-kpi"><div class="ml3d-kpi-lbl">Mod &amp; Dalga Yolu</div><div class="ml3d-kpi-val" id="ml3dKpiPath">—</div></div>
              </div>
              <svg class="ml3d-freq-svg" id="ml3dFreqSvg" viewBox="0 0 320 112"></svg>
            </div>
          </div>
        </div>
      </div>
    `;

    const rootEl = hostEl.querySelector("#ml3dRoot");
    const stageEl = hostEl.querySelector("#ml3dStage");
    const canvas = hostEl.querySelector("#ml3dCanvas");
    const bananaWrap = hostEl.querySelector("#ml3dBananaWrap");
    const bananaImg = hostEl.querySelector("#ml3dBananaImg");
    const calloutSvg = hostEl.querySelector("#ml3dCalloutSvg");
    const freqSvg = hostEl.querySelector("#ml3dFreqSvg");

    const anchors2D = {};
    let dragActive = false;
    let lastPt = { x: 0, y: 0 };

    function renderStepDetail() {
      const box = hostEl.querySelector("#ml3dTourDetail");
      const pill = hostEl.querySelector("#ml3dStepPill");
      const part = MONOLITIK_PARTS.find((x) => x.step === st.activeStep);
      if (part) {
        if (box) box.innerHTML = `<strong style="color:${part.color};">${esc(part.title)}</strong><br><span style="opacity:0.85;">${esc(part.spec)}</span>`;
        if (pill) pill.textContent = `Adım ${part.step}/4 · ${part.shortLabel}`;
      } else {
        if (box) box.innerHTML = `<strong>Tam Bütünleşik Sistem (1 → 4)</strong><br><span style="opacity:0.85;">Concha pasif toplaması (${st.conchaDb.toFixed(1)} dB), esnek seri ayar halkası (${st.attenuationDb.toFixed(0)} dB) ve 3B Helmholtz çekirdeği eşzamanlı çalışır.</span>`;
        if (pill) pill.textContent = "Tüm Bileşenler (1–4)";
      }
      hostEl.querySelectorAll("[data-ml3d-step]").forEach((b) => {
        b.classList.toggle("is-on", Number(b.getAttribute("data-ml3d-step")) === st.activeStep);
      });
    }

    function drawCylinderRing(ctx, centerX, y0, zOff, rOuter, rInner, lenX, rotYaw, rotPitch, cx, cy, zoom, strokeCol, fillCol, alpha) {
      const segs = 16;
      const ptsF = [];
      const ptsB = [];
      const x1 = centerX - lenX * 0.5;
      const x2 = centerX + lenX * 0.5;
      for (let i = 0; i < segs; i++) {
        const th = (i / segs) * Math.PI * 2;
        const py = y0 + Math.cos(th) * rOuter;
        const pz = zOff + Math.sin(th) * rOuter;
        ptsF.push(project3DTo2D(x1, py, pz, rotYaw, rotPitch, cx, cy, zoom));
        ptsB.push(project3DTo2D(x2, py, pz, rotYaw, rotPitch, cx, cy, zoom));
      }
      ctx.save();
      ctx.globalAlpha = alpha;
      for (let i = 0; i < segs; i++) {
        const j = (i + 1) % segs;
        ctx.beginPath();
        ctx.moveTo(ptsF[i].x, ptsF[i].y);
        ctx.lineTo(ptsB[i].x, ptsB[i].y);
        ctx.lineTo(ptsB[j].x, ptsB[j].y);
        ctx.lineTo(ptsF[j].x, ptsF[j].y);
        ctx.closePath();
        ctx.fillStyle = fillCol;
        ctx.fill();
        if (i % 2 === 0) {
          ctx.strokeStyle = strokeCol;
          ctx.lineWidth = 0.85;
          ctx.stroke();
        }
      }
      if (rInner > 0) {
        const inPts = [];
        for (let i = 0; i < segs; i++) {
          const th = (i / segs) * Math.PI * 2;
          inPts.push(project3DTo2D(x1, y0 + Math.cos(th) * rInner, zOff + Math.sin(th) * rInner, rotYaw, rotPitch, cx, cy, zoom));
        }
        ctx.beginPath();
        ctx.moveTo(inPts[0].x, inPts[0].y);
        for (let i = 1; i < inPts.length; i++) ctx.lineTo(inPts[i].x, inPts[i].y);
        ctx.closePath();
        ctx.strokeStyle = strokeCol;
        ctx.lineWidth = 1.1;
        ctx.stroke();
      }
      ctx.restore();
    }

    function drawSplitCanalShell(ctx, baseX, splitSign, expRatio, cx, cy, alpha) {
      const yShift = splitSign * expRatio * 34;
      const segs = 12;
      const arcStart = splitSign < 0 ? Math.PI * 0.06 : Math.PI * 1.06;
      const arcEnd = splitSign < 0 ? Math.PI * 0.94 : Math.PI * 1.94;
      const profile = [
        { x: baseX - 36, r: 28 },
        { x: baseX - 10, r: 24 },
        { x: baseX + 18, r: 19 },
        { x: baseX + 42, r: 14 },
      ];
      ctx.save();
      ctx.globalAlpha = alpha;
      for (let s = 0; s < profile.length - 1; s++) {
        const pA = profile[s];
        const pB = profile[s + 1];
        for (let i = 0; i < segs; i++) {
          const th1 = arcStart + ((arcEnd - arcStart) * i) / segs;
          const th2 = arcStart + ((arcEnd - arcStart) * (i + 1)) / segs;
          const q = [
            project3DTo2D(pA.x, yShift - Math.sin(th1) * pA.r, Math.cos(th1) * pA.r, st.yaw, st.pitch, cx, cy, st.zoom),
            project3DTo2D(pB.x, yShift - Math.sin(th1) * pB.r, Math.cos(th1) * pB.r, st.yaw, st.pitch, cx, cy, st.zoom),
            project3DTo2D(pB.x, yShift - Math.sin(th2) * pB.r, Math.cos(th2) * pB.r, st.yaw, st.pitch, cx, cy, st.zoom),
            project3DTo2D(pA.x, yShift - Math.sin(th2) * pA.r, Math.cos(th2) * pA.r, st.yaw, st.pitch, cx, cy, st.zoom),
          ];
          ctx.beginPath();
          ctx.moveTo(q[0].x, q[0].y);
          ctx.lineTo(q[1].x, q[1].y);
          ctx.lineTo(q[2].x, q[2].y);
          ctx.lineTo(q[3].x, q[3].y);
          ctx.closePath();
          ctx.fillStyle = splitSign < 0 ? "rgba(52, 211, 153, 0.16)" : "rgba(16, 185, 129, 0.13)";
          ctx.fill();
          if (i % 3 === 0 || s === 0 || s === profile.length - 2) {
            ctx.strokeStyle = "rgba(110, 231, 183, 0.52)";
            ctx.lineWidth = 0.85;
            ctx.stroke();
          }
        }
      }
      // Eksenel tırnak çizgisi
      const t1 = project3DTo2D(baseX - 30, yShift, 22, st.yaw, st.pitch, cx, cy, st.zoom);
      const t2 = project3DTo2D(baseX + 34, yShift, 15, st.yaw, st.pitch, cx, cy, st.zoom);
      ctx.beginPath();
      ctx.moveTo(t1.x, t1.y);
      ctx.lineTo(t2.x, t2.y);
      ctx.strokeStyle = "rgba(255,255,255,0.45)";
      ctx.setLineDash([4, 3]);
      ctx.lineWidth = 1.0;
      ctx.stroke();
      ctx.restore();
    }

    function drawMonolitik3DScene() {
      const rect = stageEl.getBoundingClientRect();
      const w = Math.max(280, Math.round(rect.width || 620));
      const h = Math.max(260, Math.round(rect.height || 390));
      const dpr = Math.min(2, global.devicePixelRatio || 1);
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }
      const ctx = canvas.getContext("2d");
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Koyu obsidyen stüdyo arka planı
      const gradBg = ctx.createRadialGradient(w * 0.5, h * 0.45, 24, w * 0.5, h * 0.5, Math.max(w, h) * 0.65);
      gradBg.addColorStop(0, "#111a2e");
      gradBg.addColorStop(1, "#0b0f19");
      ctx.fillStyle = gradBg;
      ctx.fillRect(0, 0, w, h);

      const cx = w * 0.50;
      const cy = h * 0.51;
      const expRatio = st.explodePct / 100;

      // Perspektif zemin izgarasi + eksen cizgisi
      ctx.save();
      ctx.strokeStyle = "rgba(56, 189, 248, 0.14)";
      ctx.lineWidth = 1;
      for (let gx = -180; gx <= 180; gx += 45) {
        const a = project3DTo2D(gx, 78, -110, st.yaw, st.pitch, cx, cy, st.zoom);
        const b = project3DTo2D(gx, 78, 110, st.yaw, st.pitch, cx, cy, st.zoom);
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
      const axL = project3DTo2D(-175, 0, 0, st.yaw, st.pitch, cx, cy, st.zoom);
      const axR = project3DTo2D(175, 0, 0, st.yaw, st.pitch, cx, cy, st.zoom);
      ctx.strokeStyle = "rgba(56, 189, 248, 0.28)";
      ctx.setLineDash([6, 4]);
      ctx.beginPath(); ctx.moveTo(axL.x, axL.y); ctx.lineTo(axR.x, axR.y); ctx.stroke();
      ctx.restore();

      // 4 parcanin eksenel X pozisyonlari (butunlesik -> patlatilmis)
      const z1X = -78 - expRatio * 68;
      const z2X = -22 - expRatio * 18;
      const z3X = 48 + expRatio * 16;
      const passiveExtraSep = st.workMode === "passive" ? 42 : 0;
      const z4X = (st.workMode === "passive" ? -28 : -54) - expRatio * 48 - passiveExtraSep;
      const z4Y = st.workMode === "passive" ? (-36 - expRatio * 14) : 0;

      const alphaFor = (stepNo) => (st.activeStep === 0 || st.activeStep === stepNo ? 1.0 : 0.25);

      const p1 = project3DTo2D(z1X, -4, 0, st.yaw, st.pitch, cx, cy, st.zoom);
      const p2 = project3DTo2D(z2X, 0, 0, st.yaw, st.pitch, cx, cy, st.zoom);
      const p3 = project3DTo2D(z3X, 0, 0, st.yaw, st.pitch, cx, cy, st.zoom);
      const p4 = project3DTo2D(z4X, z4Y, 0, st.yaw, st.pitch, cx, cy, st.zoom);

      anchors2D.zone1 = { x: p1.x, y: p1.y };
      anchors2D.zone2 = { x: p2.x, y: p2.y };
      anchors2D.zone3 = { x: p3.x, y: p3.y };
      anchors2D.zone4 = { x: p4.x, y: p4.y };

      const drawOrder = [
        {
          id: "zone1",
          z: p1.z,
          draw: () => {
            const al = alphaFor(1);
            // Bölge 1: Kapaksız Concha Toplayıcı Huni (şeffaf biyouyumlu reçine)
            const ringSpecs = [
              { x: z1X - 24, r: 44 },
              { x: z1X - 8, r: 39 },
              { x: z1X + 10, r: 28 },
              { x: z1X + 24, r: 21 },
            ];
            const segs = 18;
            ctx.save();
            ctx.globalAlpha = al;
            for (let s = 0; s < ringSpecs.length - 1; s++) {
              const rA = ringSpecs[s];
              const rB = ringSpecs[s + 1];
              for (let i = 0; i < segs; i++) {
                const th1 = (i / segs) * Math.PI * 2;
                const th2 = ((i + 1) / segs) * Math.PI * 2;
                const pts = [
                  project3DTo2D(rA.x, Math.cos(th1) * rA.r, Math.sin(th1) * rA.r * 0.85, st.yaw, st.pitch, cx, cy, st.zoom),
                  project3DTo2D(rB.x, Math.cos(th1) * rB.r, Math.sin(th1) * rB.r * 0.85, st.yaw, st.pitch, cx, cy, st.zoom),
                  project3DTo2D(rB.x, Math.cos(th2) * rB.r, Math.sin(th2) * rB.r * 0.85, st.yaw, st.pitch, cx, cy, st.zoom),
                  project3DTo2D(rA.x, Math.cos(th2) * rA.r, Math.sin(th2) * rA.r * 0.85, st.yaw, st.pitch, cx, cy, st.zoom),
                ];
                ctx.beginPath();
                ctx.moveTo(pts[0].x, pts[0].y);
                ctx.lineTo(pts[1].x, pts[1].y);
                ctx.lineTo(pts[2].x, pts[2].y);
                ctx.lineTo(pts[3].x, pts[3].y);
                ctx.closePath();
                ctx.fillStyle = "rgba(56, 189, 248, 0.13)";
                ctx.fill();
                if (i % 3 === 0 || s === 0) {
                  ctx.strokeStyle = "rgba(125, 211, 252, 0.56)";
                  ctx.lineWidth = 0.85;
                  ctx.stroke();
                }
              }
            }
            // Akustik odaklama dalga yayları (Pasif toplama)
            for (let k = 0; k < 3; k++) {
              const wx = z1X - 36 - k * 11;
              const wr = 20 + k * 7;
              const wTop = project3DTo2D(wx, -wr, 0, st.yaw, st.pitch, cx, cy, st.zoom);
              const wMid = project3DTo2D(wx + 5, 0, wr * 0.3, st.yaw, st.pitch, cx, cy, st.zoom);
              const wBot = project3DTo2D(wx, wr, 0, st.yaw, st.pitch, cx, cy, st.zoom);
              ctx.beginPath();
              ctx.moveTo(wTop.x, wTop.y);
              ctx.quadraticCurveTo(wMid.x, wMid.y, wBot.x, wBot.y);
              ctx.strokeStyle = `rgba(56, 189, 248, ${(0.55 - k * 0.12).toFixed(2)})`;
              ctx.lineWidth = 1.25;
              ctx.stroke();
            }
            ctx.restore();
          },
        },
        {
          id: "zone4",
          z: p4.z,
          draw: () => {
            const al = alphaFor(4);
            // Bölge 4: Şeffaf Mini IEM Kulaklık Ünitesi + Sürücüler + Nozul
            ctx.save();
            ctx.globalAlpha = al;
            drawCylinderRing(ctx, z4X - 6, z4Y, 0, 17, 10, 20, st.yaw, st.pitch, cx, cy, st.zoom, "rgba(196, 181, 253, 0.72)", "rgba(167, 139, 250, 0.24)", al);
            drawCylinderRing(ctx, z4X + 12, z4Y, 0, 9.5, 5, 16, st.yaw, st.pitch, cx, cy, st.zoom, "rgba(221, 214, 254, 0.85)", "rgba(139, 92, 246, 0.32)", al);
            // İç çoklu sürücü çekirdekleri
            [-5, 4].forEach((dy) => {
              const drv = project3DTo2D(z4X - 7, z4Y + dy, 0, st.yaw, st.pitch, cx, cy, st.zoom);
              ctx.beginPath();
              ctx.arc(drv.x, drv.y, 4.5 * drv.f * st.zoom, 0, Math.PI * 2);
              ctx.fillStyle = st.workMode === "digital" ? "#c084fc" : "rgba(148,163,184,0.75)";
              ctx.fill();
            });
            // Dijital mod bağlantı ışığı
            if (st.workMode === "digital") {
              const linkA = project3DTo2D(z4X + 18, z4Y, 0, st.yaw, st.pitch, cx, cy, st.zoom);
              const linkB = project3DTo2D(z2X - 10, 0, 0, st.yaw, st.pitch, cx, cy, st.zoom);
              ctx.beginPath();
              ctx.moveTo(linkA.x, linkA.y);
              ctx.lineTo(linkB.x, linkB.y);
              ctx.strokeStyle = "rgba(192, 132, 252, 0.8)";
              ctx.lineWidth = 1.6;
              ctx.stroke();
            }
            ctx.restore();
          },
        },
        {
          id: "zone2",
          z: p2.z,
          draw: () => {
            const al = alphaFor(2);
            // Bölge 2: Esnek Silikon-Elastomer Boğaz + Gömülü Döner Ayar Halkası
            drawCylinderRing(ctx, z2X, 0, 0, 22, 14, 26, st.yaw, st.pitch, cx, cy, st.zoom, "rgba(165, 243, 252, 0.62)", "rgba(34, 211, 238, 0.16)", al);
            // Döner ayar halkası (kısma açısına göre gösterge çentikleri)
            const ringRot = ((Math.abs(st.attenuationDb) / 18) * 140 + st.tiltDb * 12) * (Math.PI / 180);
            ctx.save();
            ctx.globalAlpha = al;
            const ringPts = [];
            for (let i = 0; i < 18; i++) {
              const th = (i / 18) * Math.PI * 2 + ringRot;
              ringPts.push(project3DTo2D(z2X + 2, Math.cos(th) * 25.5, Math.sin(th) * 25.5, st.yaw, st.pitch, cx, cy, st.zoom));
            }
            ctx.beginPath();
            ctx.moveTo(ringPts[0].x, ringPts[0].y);
            for (let i = 1; i < ringPts.length; i++) ctx.lineTo(ringPts[i].x, ringPts[i].y);
            ctx.closePath();
            ctx.strokeStyle = "#22d3ee";
            ctx.lineWidth = 3.2;
            ctx.stroke();
            // Ayar referans pini
            const pin = project3DTo2D(z2X + 2, Math.cos(ringRot) * 27, Math.sin(ringRot) * 27, st.yaw, st.pitch, cx, cy, st.zoom);
            ctx.beginPath();
            ctx.arc(pin.x, pin.y, 3.6, 0, Math.PI * 2);
            ctx.fillStyle = "#f59e0b";
            ctx.fill();
            ctx.restore();
          },
        },
        {
          id: "zone3",
          z: p3.z,
          draw: () => {
            const al = alphaFor(3);
            // Bölge 3 Çekirdeği: 3B Spiral Helmholtz Rezonatör Odacıkları + 1.2 mm Vent Tüpü
            ctx.save();
            ctx.globalAlpha = al;
            // Üst 3B Kabuk (3A) & Alt 3B Kabuk (3B)
            drawSplitCanalShell(ctx, z3X, 1, expRatio, cx, cy, al);
            // İçteki 3B spiral Helmholtz yolu (ayrıldıkça daha net parlar)
            const spiralPts = [];
            for (let i = 0; i <= 36; i++) {
              const t = i / 36;
              const ang = t * Math.PI * 4.2;
              const rad = 11.5 - t * 4.5;
              const sx = (z3X - 24) + t * 56;
              const sy = Math.cos(ang) * rad;
              const sz = Math.sin(ang) * rad;
              spiralPts.push(project3DTo2D(sx, sy, sz, st.yaw, st.pitch, cx, cy, st.zoom));
            }
            ctx.beginPath();
            ctx.moveTo(spiralPts[0].x, spiralPts[0].y);
            for (let i = 1; i < spiralPts.length; i++) ctx.lineTo(spiralPts[i].x, spiralPts[i].y);
            ctx.strokeStyle = "#34d399";
            ctx.lineWidth = expRatio > 0.15 ? 2.4 : 1.7;
            ctx.stroke();

            // 41A & 41B Rezonatör odacıkları
            [
              { dx: -6, dy: -5, r: 6.2, col: "#34d399" },
              { dx: 18, dy: 4, r: 4.8, col: "#38bdf8" },
            ].forEach((c) => {
              const cp = project3DTo2D(z3X + c.dx, c.dy, 0, st.yaw, st.pitch, cx, cy, st.zoom);
              ctx.beginPath();
              ctx.arc(cp.x, cp.y, c.r * cp.f * st.zoom, 0, Math.PI * 2);
              ctx.fillStyle = "rgba(16, 185, 129, 0.25)";
              ctx.fill();
              ctx.strokeStyle = c.col;
              ctx.lineWidth = 1.4;
              ctx.stroke();
            });

            // Paralel 1.2 mm Oklüzyon Vent Kanalı
            const vA = project3DTo2D(z3X - 32, 13, 6, st.yaw, st.pitch, cx, cy, st.zoom);
            const vB = project3DTo2D(z3X + 40, 9, 5, st.yaw, st.pitch, cx, cy, st.zoom);
            ctx.beginPath();
            ctx.moveTo(vA.x, vA.y);
            ctx.lineTo(vB.x, vB.y);
            ctx.strokeStyle = "#fbbf24";
            ctx.lineWidth = 1.6;
            ctx.stroke();

            // Üst yarım kabuk (3A) ön katman
            drawSplitCanalShell(ctx, z3X, -1, expRatio, cx, cy, al);
            ctx.restore();
          },
        },
      ];

      drawOrder.sort((a, b) => a.z - b.z);
      drawOrder.forEach((item) => item.draw());
    }

    function updateBananaViewAnchors() {
      const sRect = stageEl.getBoundingClientRect();
      const iRect = bananaImg.getBoundingClientRect();
      const sw = Math.max(240, sRect.width || 620);
      const sh = Math.max(220, sRect.height || 390);
      const isExpl = st.viewMode === "banana_exploded";
      if (iRect.width > 40 && iRect.height > 40) {
        const offX = iRect.left - sRect.left;
        const offY = iRect.top - sRect.top;
        MONOLITIK_PARTS.forEach((part) => {
          const anc = isExpl ? part.imgAnchorExpl : part.imgAnchor3B;
          anchors2D[part.id] = {
            x: offX + iRect.width * anc.nx,
            y: offY + iRect.height * anc.ny,
          };
        });
      } else {
        MONOLITIK_PARTS.forEach((part) => {
          const anc = isExpl ? part.imgAnchorExpl : part.imgAnchor3B;
          anchors2D[part.id] = { x: sw * anc.nx, y: sh * anc.ny };
        });
      }
    }

    function renderCalloutSvg() {
      if (!calloutSvg) return;
      if (!st.showLabels) {
        calloutSvg.innerHTML = "";
        return;
      }
      const rect = stageEl.getBoundingClientRect();
      const w = Math.max(280, Math.round(rect.width || 620));
      const h = Math.max(240, Math.round(rect.height || 390));
      calloutSvg.setAttribute("viewBox", `0 0 ${w} ${h}`);

      const compact = w < 500;
      const cardW = compact ? Math.min(148, Math.round(w * 0.42)) : Math.min(224, Math.round(w * 0.34));
      const cardH = compact ? 42 : 46;
      const margin = 8;

      const leftParts = MONOLITIK_PARTS.filter((p) => p.side === "left").sort((a, b) => (anchors2D[a.id]?.y || 0) - (anchors2D[b.id]?.y || 0));
      const rightParts = MONOLITIK_PARTS.filter((p) => p.side === "right").sort((a, b) => (anchors2D[a.id]?.y || 0) - (anchors2D[b.id]?.y || 0));

      const placedCards = [];
      function placeGroup(parts, isLeft) {
        const ySlots = [Math.round(h * 0.16), Math.round(h * 0.67)];
        parts.forEach((part, idx) => {
          const anc = anchors2D[part.id] || { x: w * 0.5, y: h * 0.5 };
          const x = isLeft ? margin : Math.max(margin, w - cardW - margin);
          const targetY = Math.max(36, Math.min(h - cardH - 36, ySlots[idx] || Math.round(h * 0.4)));
          const elbowX = isLeft ? x + cardW + (compact ? 8 : 16) : x - (compact ? 8 : 16);
          const edgeX = isLeft ? x + cardW : x;
          const edgeY = targetY + cardH * 0.5;
          placedCards.push({ part, anc, x, y: targetY, w: cardW, h: cardH, edgeX, edgeY, elbowX });
        });
      }
      placeGroup(leftParts, true);
      placeGroup(rightParts, false);

      let svgOut = "";
      placedCards.forEach((c) => {
        const isActive = st.activeStep === 0 || st.activeStep === c.part.step;
        const op = isActive ? 1.0 : 0.30;
        const ptsStr = `${c.anc.x.toFixed(1)},${c.anc.y.toFixed(1)} ${c.elbowX.toFixed(1)},${c.edgeY.toFixed(1)} ${c.edgeX.toFixed(1)},${c.edgeY.toFixed(1)}`;
        const titleTxt = compact ? c.part.shortLabel : c.part.title;
        const subTxt = compact
          ? (c.part.id === "zone1" ? "+12 dB Concha · Kapaksız" : c.part.id === "zone2" ? "Esnek Boğaz + -18 dB Halka" : c.part.id === "zone3" ? "3A/3B · Helmholtz + 1.2mm" : "Takılabilir Mini IEM")
          : c.part.spec.slice(0, 44) + (c.part.spec.length > 44 ? "…" : "");

        svgOut += `
          <g class="ml3d-card" data-ml3d-card-step="${c.part.step}" opacity="${op}">
            <polyline points="${ptsStr}" fill="none" stroke="${c.part.color}" stroke-width="${st.activeStep === c.part.step ? 1.8 : 1.1}" stroke-dasharray="${isActive ? "" : "3 3"}" />
            <circle cx="${c.anc.x.toFixed(1)}" cy="${c.anc.y.toFixed(1)}" r="4" fill="${c.part.color}" stroke="#0b0f19" stroke-width="1.5" />
            <rect x="${c.x}" y="${c.y}" width="${c.w}" height="${c.h}" rx="6" fill="rgba(11,15,25,0.90)" stroke="${st.activeStep === c.part.step ? c.part.color : "rgba(148,163,184,0.38)"}" stroke-width="${st.activeStep === c.part.step ? 1.5 : 1}" />
            <text x="${c.x + 8}" y="${c.y + 17}" font-size="${compact ? 10 : 10.5}" font-weight="600" fill="${c.part.color}">${esc(titleTxt)}</text>
            <text x="${c.x + 8}" y="${c.y + 33}" font-size="${compact ? 9 : 9.5}" fill="#cbd5e1">${esc(subTxt)}</text>
          </g>
        `;
      });
      calloutSvg.innerHTML = svgOut;
      calloutSvg.querySelectorAll("[data-ml3d-card-step]").forEach((gEl) => {
        gEl.addEventListener("click", (ev) => {
          ev.stopPropagation();
          const clickedStep = Number(gEl.getAttribute("data-ml3d-card-step") || 0);
          st.activeStep = st.activeStep === clickedStep ? 0 : clickedStep;
          renderStepDetail();
          redrawAll();
        });
      });
    }

    function renderFreqGraph() {
      if (!freqSvg) return;
      const resp = evalMonolitikAcousticResponse({
        conchaDb: st.conchaDb,
        helmholtzHz: st.helmholtzHz,
        helmholtzGainDb: st.helmholtzGainDb,
        attenuationDb: st.attenuationDb,
        tiltDb: st.tiltDb,
        ventMm: st.ventMm,
        workMode: st.workMode,
      });

      const peakEl = hostEl.querySelector("#ml3dKpiPeak");
      const pathEl = hostEl.querySelector("#ml3dKpiPath");
      if (peakEl) peakEl.textContent = `${resp.peakGainDb >= 0 ? "+" : ""}${resp.peakGainDb.toFixed(1)} dB @ ${resp.peakFreqHz} Hz`;
      if (pathEl) pathEl.textContent = st.workMode === "digital" ? "Dijital IEM + 3B Mercek" : "Pasif Ortam (IEM Ayrık)";

      const W = 320, H = 112, pL = 28, pR = 10, pT = 10, pB = 20;
      const pw = W - pL - pR, ph = H - pT - pB;
      const xOf = (f) => pL + ((Math.log2(f) - Math.log2(125)) / (Math.log2(8000) - Math.log2(125))) * pw;
      const yOf = (db) => pT + ((26 - Math.max(-22, Math.min(26, db))) / 48) * ph;

      let out = "";
      [-15, 0, 15].forEach((db) => {
        const y = yOf(db).toFixed(1);
        out += `<line x1="${pL}" y1="${y}" x2="${W - pR}" y2="${y}" stroke="currentColor" opacity="${db === 0 ? 0.35 : 0.14}" /><text x="${pL - 4}" y="${Number(y) + 3}" text-anchor="end" font-size="8.5" fill="currentColor" opacity="0.65">${db > 0 ? "+" + db : db}</text>`;
      });
      [250, 1000, 3000, 8000].forEach((f) => {
        const x = xOf(f).toFixed(1);
        out += `<line x1="${x}" y1="${pT}" x2="${x}" y2="${H - pB}" stroke="currentColor" opacity="0.12" /><text x="${x}" y="${H - 5}" text-anchor="middle" font-size="8.5" fill="currentColor" opacity="0.65">${f >= 1000 ? (f / 1000) + "k" : f}</text>`;
      });

      const conchaLine = resp.points.map((pt) => `${xOf(pt.freqHz).toFixed(1)},${yOf(pt.conchaDb).toFixed(1)}`).join(" ");
      const totalLine = resp.points.map((pt) => `${xOf(pt.freqHz).toFixed(1)},${yOf(pt.totalDb).toFixed(1)}`).join(" ");
      out += `<polyline points="${conchaLine}" fill="none" stroke="#94a3b8" stroke-width="1.2" stroke-dasharray="3 3" />`;
      out += `<polyline points="${totalLine}" fill="none" stroke="${st.workMode === "digital" ? "#a78bfa" : "#0ea5e9"}" stroke-width="2.1" />`;
      freqSvg.innerHTML = out;
    }

    function redrawAll() {
      const modePill = hostEl.querySelector("#ml3dModePill");
      const expPill = hostEl.querySelector("#ml3dExplodePill");
      const angPill = hostEl.querySelector("#ml3dAnglePill");
      if (modePill) modePill.textContent = st.workMode === "digital" ? "Dijital Yayın / Müzik Modu (IEM Kilitli)" : "Pasif Ortam Modu (IEM Ayrık)";
      if (expPill) expPill.textContent = st.explodePct === 0 ? "Bütünleşik %0" : `Patlatılmış %${st.explodePct}`;
      if (angPill) angPill.textContent = st.viewMode === "scene3d" ? `Açı ${Math.round(st.yaw)}° · Zoom ${st.zoom.toFixed(2)}x` : "Banana Studio Kesit Modu";

      if (st.viewMode === "scene3d") {
        canvas.style.display = "block";
        bananaWrap.classList.remove("is-on");
        drawMonolitik3DScene();
      } else {
        canvas.style.display = "none";
        bananaWrap.classList.add("is-on");
        const hedefSrc = st.viewMode === "banana_exploded"
          ? "/static/img/devices/akustik_mercek_patlatilmis.png"
          : "/static/img/devices/akustik_mercek_3bolge.png";
        if (!bananaImg.getAttribute("src") || !bananaImg.getAttribute("src").endsWith(hedefSrc)) {
          bananaImg.src = hedefSrc;
        }
        bananaImg.style.transform = `scale(${Math.max(0.75, Math.min(1.6, st.zoom)).toFixed(2)})`;
        updateBananaViewAnchors();
      }
      renderCalloutSvg();
      renderFreqGraph();
    }

    bananaImg.addEventListener("load", () => {
      if (st.viewMode !== "scene3d") {
        updateBananaViewAnchors();
        renderCalloutSvg();
      }
    });

    canvas.addEventListener("pointerdown", (ev) => {
      ev.stopPropagation();
      dragActive = true;
      lastPt = { x: ev.clientX, y: ev.clientY };
      try { canvas.setPointerCapture(ev.pointerId); } catch {}
    });
    canvas.addEventListener("pointermove", (ev) => {
      if (!dragActive) return;
      ev.stopPropagation();
      const dx = ev.clientX - lastPt.x;
      const dy = ev.clientY - lastPt.y;
      lastPt = { x: ev.clientX, y: ev.clientY };
      st.yaw = ((st.yaw + dx * 0.65 + 180) % 360) - 180;
      if (st.yaw < -180) st.yaw += 360;
      st.pitch = Math.max(-44, Math.min(44, st.pitch + dy * 0.45));
      redrawAll();
    });
    const stopDrag = () => { dragActive = false; };
    canvas.addEventListener("pointerup", stopDrag);
    canvas.addEventListener("pointercancel", stopDrag);

    stageEl.addEventListener("wheel", (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      st.zoom = Math.max(0.7, Math.min(1.85, st.zoom + (ev.deltaY < 0 ? 0.08 : -0.08)));
      redrawAll();
    }, { passive: false });

    const expSlider = hostEl.querySelector("#ml3dExplodeSlider");
    const attenSlider = hostEl.querySelector("#ml3dAttenSlider");
    const conchaSlider = hostEl.querySelector("#ml3dConchaSlider");
    const tiltSlider = hostEl.querySelector("#ml3dTiltSlider");

    expSlider.addEventListener("input", () => {
      st.explodePct = Number(expSlider.value || 0);
      hostEl.querySelector("#ml3dExplodeVal").textContent = `%${st.explodePct}`;
      redrawAll();
    });
    attenSlider.addEventListener("input", () => {
      st.attenuationDb = Number(attenSlider.value || 0);
      hostEl.querySelector("#ml3dAttenVal").textContent = `${st.attenuationDb.toFixed(0)} dB`;
      redrawAll();
    });
    conchaSlider.addEventListener("input", () => {
      st.conchaDb = Number(conchaSlider.value || 12);
      hostEl.querySelector("#ml3dConchaVal").textContent = `+${st.conchaDb.toFixed(1)} dB`;
      redrawAll();
    });
    tiltSlider.addEventListener("input", () => {
      st.tiltDb = Number(tiltSlider.value || 0);
      hostEl.querySelector("#ml3dTiltVal").textContent = `${st.tiltDb >= 0 ? "+" : ""}${st.tiltDb.toFixed(1)} dB`;
      redrawAll();
    });

    hostEl.querySelectorAll("[data-ml3d-view]").forEach((btn) => {
      btn.addEventListener("click", () => {
        st.viewMode = btn.getAttribute("data-ml3d-view");
        hostEl.querySelectorAll("[data-ml3d-view]").forEach((x) => x.classList.toggle("is-on", x === btn));
        redrawAll();
      });
    });

    hostEl.querySelectorAll("[data-ml3d-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        st.workMode = btn.getAttribute("data-ml3d-mode");
        hostEl.querySelectorAll("[data-ml3d-mode]").forEach((x) => x.classList.toggle("is-on", x === btn));
        redrawAll();
      });
    });

    hostEl.querySelectorAll("[data-ml3d-step]").forEach((btn) => {
      btn.addEventListener("click", () => {
        st.activeStep = Number(btn.getAttribute("data-ml3d-step") || 0);
        renderStepDetail();
        redrawAll();
      });
    });

    hostEl.querySelector("#ml3dTourNextBtn").addEventListener("click", () => {
      st.activeStep = (st.activeStep + 1) % 5;
      if (st.activeStep === 3 && st.explodePct < 45) {
        st.explodePct = 75;
        expSlider.value = "75";
        hostEl.querySelector("#ml3dExplodeVal").textContent = "%75";
      }
      renderStepDetail();
      redrawAll();
    });

    hostEl.querySelector("#ml3dTourPrevBtn").addEventListener("click", () => {
      st.activeStep = (st.activeStep + 4) % 5;
      renderStepDetail();
      redrawAll();
    });

    hostEl.querySelector("#ml3dLabelsBtn").addEventListener("click", (ev) => {
      st.showLabels = !st.showLabels;
      const b = ev.currentTarget;
      b.classList.toggle("is-on", st.showLabels);
      b.textContent = `Etiketleri ${st.showLabels ? "Gizle" : "Göster"}`;
      renderCalloutSvg();
    });

    hostEl.querySelector("#ml3dZoomInBtn").addEventListener("click", () => {
      st.zoom = Math.min(1.85, st.zoom + 0.15);
      redrawAll();
    });
    hostEl.querySelector("#ml3dZoomOutBtn").addEventListener("click", () => {
      st.zoom = Math.max(0.7, st.zoom - 0.15);
      redrawAll();
    });
    hostEl.querySelector("#ml3dResetBtn").addEventListener("click", () => {
      st.yaw = -24;
      st.pitch = 14;
      st.zoom = 1.0;
      st.explodePct = 0;
      st.activeStep = 0;
      expSlider.value = "0";
      hostEl.querySelector("#ml3dExplodeVal").textContent = "%0";
      renderStepDetail();
      redrawAll();
    });

    hostEl.querySelector("#ml3dFsBtn").addEventListener("click", () => {
      if (document.fullscreenElement) {
        if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
      } else if (rootEl.requestFullscreen) {
        rootEl.requestFullscreen().catch(() => {});
      }
    });

    const closeBtn = hostEl.querySelector("#ml3dCloseBtn");
    if (closeBtn && onClose) {
      closeBtn.addEventListener("click", onClose);
    }

    const onResize = () => { redrawAll(); };
    global.addEventListener("resize", onResize);

    renderStepDetail();
    redrawAll();

    return {
      getState: () => Object.assign({}, st),
      setParams: (np) => {
        if (!np || typeof np !== "object") return;
        if (np.conchaDb != null) st.conchaDb = Number(np.conchaDb);
        if (np.helmholtzHz != null) st.helmholtzHz = Number(np.helmholtzHz);
        if (np.helmholtzGainDb != null) st.helmholtzGainDb = Number(np.helmholtzGainDb);
        if (np.ventMm != null) st.ventMm = Number(np.ventMm);
        if (np.explodePct != null) {
          st.explodePct = Number(np.explodePct);
          expSlider.value = String(st.explodePct);
          hostEl.querySelector("#ml3dExplodeVal").textContent = `%${st.explodePct}`;
        }
        renderStepDetail();
        redrawAll();
      },
      destroy: () => {
        global.removeEventListener("resize", onResize);
      },
    };
  }

  global.SudDeviceSim3D = {
    open,
    openModal,
    close,
    toggle,
    isOpen: () => state.open,
    getState: () => Object.assign({}, state),
    mountMonolitikAkustikMercek3B,
    project3DTo2D,
    evalMonolitikAcousticResponse,
  };
})(window);
