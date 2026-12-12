(function (global) {
  "use strict";

  // NexTR & Argon Hibrit Canlı Ses Görselleştirici ve Merkezi Ses Yönlendirici (Sıfır-Simülasyon)
  // Tüm çizimler yalnızca gerçek AudioContext + AnalyserNode (FFT & RMS) verileriyle sürülür.

  var MODLAR = ["orb", "waveform", "spectrum", "butterchurn"];
  var MOD_ETIKETLERI = {
    orb: "Küre",
    waveform: "Dalga",
    spectrum: "Spektrum",
    butterchurn: "Akış"
  };

  function clamp(v, mn, mx) {
    return v < mn ? mn : v > mx ? mx : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  // RGB / Hex / CSS renk ayrıştırıcı (tema değişkenlerini dinamik okur)
  function renkAyristir(renkStr, yedek) {
    var s = String(renkStr || "").trim();
    if (!s) return yedek || [15, 23, 42];
    if (s[0] === "#") {
      var h = s.slice(1);
      if (h.length === 3) {
        h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
      }
      if (h.length === 6 || h.length === 8) {
        var r = parseInt(h.slice(0, 2), 16);
        var g = parseInt(h.slice(2, 4), 16);
        var b = parseInt(h.slice(4, 6), 16);
        if (!isNaN(r) && !isNaN(g) && !isNaN(b)) return [r, g, b];
      }
    }
    var m = s.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/i);
    if (m) {
      return [
        clamp(Math.round(Number(m[1])), 0, 255),
        clamp(Math.round(Number(m[2])), 0, 255),
        clamp(Math.round(Number(m[3])), 0, 255)
      ];
    }
    return yedek || [15, 23, 42];
  }

  function rgbaStr(rgb, a) {
    return "rgba(" + rgb[0] + "," + rgb[1] + "," + rgb[2] + "," + clamp(a, 0, 1).toFixed(3) + ")";
  }

  function cssDegiskenOku(stiller, isimler, yedek) {
    for (var i = 0; i < isimler.length; i++) {
      var v = stiller.getPropertyValue(isimler[i]);
      if (v && v.trim()) return v.trim();
    }
    return yedek;
  }

  // ============================================================================
  // 1. MERKEZİ SES YÖNLENDİRİCİSİ (NexTRAudioRouter)
  // Aynı HTMLAudioElement için ikinci kez createMediaElementSource() çağrılmasını önler.
  // ============================================================================
  function createAudioRouter() {
    var kaynaklar = Object.create(null);
    var elementHaritasi = typeof WeakMap !== "undefined" ? new WeakMap() : null;
    var ctxCikisHaritasi = typeof WeakMap !== "undefined" ? new WeakMap() : null;
    var dinleyiciler = [];
    var siraNo = 0;

    function bildir(olay, detay) {
      for (var i = 0; i < dinleyiciler.length; i++) {
        try {
          dinleyiciler[i](olay, detay);
        } catch (_) {}
      }
    }

    function oncelikPuani(tur) {
      if (tur === "argon" || tur === "tts") return 40;
      if (tur === "buffer") return 30;
      if (tur === "mic" || tur === "stream") return 20;
      return 10;
    }

    function registerAnalyser(id, analyser, audioCtx, tur) {
      if (!analyser) return null;
      var anahtar = String(id || "kaynak_" + (++siraNo));
      var onceki = kaynaklar[anahtar];
      kaynaklar[anahtar] = {
        id: anahtar,
        analyser: analyser,
        ctx: audioCtx || analyser.context || null,
        tur: tur || (onceki && onceki.tur) || "tts",
        aktif: onceki ? !!onceki.aktif : false,
        guncellemeMs: Date.now(),
        akisiKapat: onceki && onceki.akisiKapat ? onceki.akisiKapat : null
      };
      bildir("register", kaynaklar[anahtar]);
      return kaynaklar[anahtar];
    }

    function connectAudioElement(el, id, tur) {
      if (!el) return null;
      var mevcut = elementHaritasi ? elementHaritasi.get(el) : null;
      if (mevcut && mevcut.analyser) {
        return registerAnalyser(id || mevcut.id, mevcut.analyser, mevcut.ctx, tur || "tts");
      }
      var AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) return null;
      try {
        var ctx = new AC();
        var src = ctx.createMediaElementSource(el);
        var analyser = ctx.createAnalyser();
        analyser.fftSize = 512;
        analyser.smoothingTimeConstant = 0.72;
        src.connect(analyser);
        analyser.connect(ctx.destination);
        var anahtar = String(id || el.id || "audio_el_" + (++siraNo));
        var kayit = { id: anahtar, analyser: analyser, ctx: ctx, src: src };
        if (elementHaritasi) elementHaritasi.set(el, kayit);
        registerAnalyser(anahtar, analyser, ctx, tur || "tts");
        var baslatDinle = function () { notifyActive(anahtar, true); };
        var durdurDinle = function () { notifyActive(anahtar, false); };
        el.addEventListener("play", baslatDinle);
        el.addEventListener("playing", baslatDinle);
        el.addEventListener("ended", durdurDinle);
        el.addEventListener("pause", durdurDinle);
        return kaynaklar[anahtar];
      } catch (_) {
        return null;
      }
    }

    function connectStream(stream, id) {
      if (!stream) return null;
      var AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) return null;
      var anahtar = String(id || "stream_" + (++siraNo));
      disconnectStream(anahtar);
      try {
        var ctx = new AC();
        var src = ctx.createMediaStreamSource(stream);
        var analyser = ctx.createAnalyser();
        analyser.fftSize = 512;
        analyser.smoothingTimeConstant = 0.68;
        // Mikrofon akışı yankı oluşturmaması için doğrudan hoparlöre bağlanmaz
        src.connect(analyser);
        if (ctx.state === "suspended") {
          try { ctx.resume(); } catch (_) {}
        }
        var kapat = function () {
          try { src.disconnect(); } catch (_) {}
          try { analyser.disconnect(); } catch (_) {}
          try { if (ctx.state !== "closed") ctx.close(); } catch (_) {}
        };
        kaynaklar[anahtar] = {
          id: anahtar,
          analyser: analyser,
          ctx: ctx,
          tur: "mic",
          aktif: true,
          guncellemeMs: Date.now(),
          akisiKapat: kapat
        };
        bildir("active", kaynaklar[anahtar]);
        return kaynaklar[anahtar];
      } catch (_) {
        return null;
      }
    }

    function disconnectStream(id) {
      var anahtar = String(id || "");
      var k = kaynaklar[anahtar];
      if (!k) return;
      k.aktif = false;
      if (typeof k.akisiKapat === "function") {
        k.akisiKapat();
      }
      delete kaynaklar[anahtar];
      bildir("inactive", { id: anahtar, aktif: false });
    }

    function tapBufferSource(ctx, sourceNode, id) {
      if (!ctx || !sourceNode) return null;
      try {
        var anahtar = String(id || "buffer_tts");
        var tutucu = ctxCikisHaritasi ? ctxCikisHaritasi.get(ctx) : null;
        if (!tutucu) {
          var analyser = ctx.createAnalyser();
          analyser.fftSize = 512;
          analyser.smoothingTimeConstant = 0.7;
          analyser.connect(ctx.destination);
          tutucu = { analyser: analyser, ctx: ctx };
          if (ctxCikisHaritasi) ctxCikisHaritasi.set(ctx, tutucu);
        }
        sourceNode.connect(tutucu.analyser);
        registerAnalyser(anahtar, tutucu.analyser, ctx, "buffer");
        notifyActive(anahtar, true);
        if (typeof sourceNode.addEventListener === "function") {
          sourceNode.addEventListener("ended", function () {
            notifyActive(anahtar, false);
          });
        }
        return tutucu.analyser;
      } catch (_) {
        return null;
      }
    }

    function notifyActive(id, aktifMi) {
      var anahtar = String(id || "");
      var k = kaynaklar[anahtar];
      if (!k) return;
      k.aktif = !!aktifMi;
      k.guncellemeMs = Date.now();
      if (aktifMi && k.ctx && k.ctx.state === "suspended") {
        try { k.ctx.resume(); } catch (_) {}
      }
      bildir(aktifMi ? "active" : "inactive", k);
    }

    function resumeAll() {
      var anahtarlar = Object.keys(kaynaklar);
      for (var i = 0; i < anahtarlar.length; i++) {
        var k = kaynaklar[anahtarlar[i]];
        if (k && k.ctx && k.ctx.state === "suspended") {
          try { k.ctx.resume(); } catch (_) {}
        }
      }
    }

    function getActiveSource() {
      var anahtarlar = Object.keys(kaynaklar);
      var enIyi = null;
      var enYuksekPuan = -1;
      for (var i = 0; i < anahtarlar.length; i++) {
        var k = kaynaklar[anahtarlar[i]];
        if (!k || !k.analyser) continue;
        var puan = oncelikPuani(k.tur) + (k.aktif ? 100 : 0);
        if (k.aktif && puan > enYuksekPuan) {
          enYuksekPuan = puan;
          enIyi = k;
        }
      }
      if (enIyi) return enIyi;
      // Aktif bayrağı henüz set edilmediyse öncelik sırasına göre hazır analizörü döndür
      for (var j = 0; j < anahtarlar.length; j++) {
        var aday = kaynaklar[anahtarlar[j]];
        if (!aday || !aday.analyser) continue;
        var p = oncelikPuani(aday.tur);
        if (p > enYuksekPuan) {
          enYuksekPuan = p;
          enIyi = aday;
        }
      }
      return enIyi;
    }

    function onChange(cb) {
      if (typeof cb !== "function") return function () {};
      dinleyiciler.push(cb);
      return function () {
        var idx = dinleyiciler.indexOf(cb);
        if (idx !== -1) dinleyiciler.splice(idx, 1);
      };
    }

    return {
      registerAnalyser: registerAnalyser,
      connectAudioElement: connectAudioElement,
      connectStream: connectStream,
      disconnectStream: disconnectStream,
      tapBufferSource: tapBufferSource,
      notifyActive: notifyActive,
      resumeAll: resumeAll,
      getActiveSource: getActiveSource,
      onChange: onChange
    };
  }

  var Router = global.NexTRAudioRouter || createAudioRouter();
  global.NexTRAudioRouter = Router;

  // İlk kullanıcı etkileşiminde askıdaki tüm AudioContext nesnelerini uyandır
  var jestKuruldu = false;
  function kullaniciJestiKur() {
    if (jestKuruldu || typeof document === "undefined") return;
    jestKuruldu = true;
    var uyandir = function () {
      Router.resumeAll();
    };
    document.addEventListener("pointerdown", uyandir, { passive: true });
    document.addEventListener("keydown", uyandir, { passive: true });
  }
  kullaniciJestiKur();

  // ============================================================================
  // 2. BUTTERCHURN LAZY YÜKLEYİCİ & GERÇEK-FFT WEBGL SHADER YEDEĞİ
  // ============================================================================
  var bcDurum = {
    yukleniyor: false,
    hazir: false,
    hata: false,
    butterchurn: null,
    presets: null,
    vaat: null
  };

  function hariciScriptYukle(url) {
    return new Promise(function (resolve, reject) {
      if (typeof document === "undefined") return reject(new Error("no-dom"));
      var mevcut = document.querySelector('script[data-nx-src="' + url + '"]');
      if (mevcut && mevcut.getAttribute("data-nx-loaded") === "1") return resolve();
      var sc = document.createElement("script");
      sc.src = url;
      sc.async = true;
      sc.setAttribute("data-nx-src", url);
      sc.onload = function () {
        sc.setAttribute("data-nx-loaded", "1");
        resolve();
      };
      sc.onerror = function () { reject(new Error("script-load-error:" + url)); };
      document.head.appendChild(sc);
    });
  }

  function butterchurnYukle() {
    if (bcDurum.hazir) return Promise.resolve(bcDurum);
    if (bcDurum.vaat) return bcDurum.vaat;
    bcDurum.yukleniyor = true;
    bcDurum.vaat = (function () {
      // Öncelik: global ya da dinamik ESM import, ardından güvenli CDN UMD fallback
      if (global.butterchurn && global.butterchurnPresets) {
        bcDurum.butterchurn = global.butterchurn.default || global.butterchurn;
        bcDurum.presets = global.butterchurnPresets.default || global.butterchurnPresets;
        bcDurum.hazir = true;
        bcDurum.yukleniyor = false;
        return Promise.resolve(bcDurum);
      }
      return hariciScriptYukle("https://unpkg.com/butterchurn@2.6.7/lib/butterchurn.min.js")
        .then(function () {
          return hariciScriptYukle("https://unpkg.com/butterchurn-presets@2.4.7/lib/butterchurnPresets.min.js");
        })
        .then(function () {
          var bc = global.butterchurn && (global.butterchurn.default || global.butterchurn);
          var pr = global.butterchurnPresets && (global.butterchurnPresets.default || global.butterchurnPresets);
          if (bc && pr) {
            bcDurum.butterchurn = bc;
            bcDurum.presets = pr;
            bcDurum.hazir = true;
          } else {
            bcDurum.hata = true;
          }
          bcDurum.yukleniyor = false;
          return bcDurum;
        })
        .catch(function () {
          bcDurum.hata = true;
          bcDurum.yukleniyor = false;
          return bcDurum;
        });
    })();
    return bcDurum.vaat;
  }

  // Sıfır-Simülasyon WebGL GLSL Fraktal Akış Katmanı (Butterchurn kütüphanesi erişilemezse GPU üzerinde gerçek FFT ile çalışır)
  function WebGLAkisMotoru(glCanvas) {
    this.canvas = glCanvas;
    this.gl = null;
    this.program = null;
    this.uniforms = null;
    this.fftTex = null;
    this.hazir = false;
    this._kur();
  }

  WebGLAkisMotoru.prototype._kur = function () {
    var canvas = this.canvas;
    if (!canvas) return;
    var gl = null;
    try {
      gl = canvas.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: false }) ||
           canvas.getContext("experimental-webgl", { alpha: true, antialias: true });
    } catch (_) { gl = null; }
    if (!gl) return;

    var vsSrc = [
      "attribute vec2 a_pos;",
      "varying vec2 v_uv;",
      "void main(){",
      "  v_uv = a_pos * 0.5 + 0.5;",
      "  gl_Position = vec4(a_pos, 0.0, 1.0);",
      "}"
    ].join("\n");

    var fsSrc = [
      "precision mediump float;",
      "varying vec2 v_uv;",
      "uniform float u_time;",
      "uniform float u_energy;",
      "uniform float u_low;",
      "uniform float u_mid;",
      "uniform float u_high;",
      "uniform float u_aspect;",
      "uniform vec3 u_accent;",
      "uniform vec3 u_accent2;",
      "uniform vec3 u_bg;",
      "uniform sampler2D u_fft;",
      "void main(){",
      "  vec2 p = (v_uv - 0.5) * 2.0;",
      "  p.x *= u_aspect;",
      "  float r = length(p);",
      "  float ang = atan(p.y, p.x);",
      "  float bandIdx = clamp(abs(ang) / 3.14159265, 0.0, 1.0);",
      "  float fftVal = texture2D(u_fft, vec2(bandIdx, 0.5)).r;",
      "  float radialFft = texture2D(u_fft, vec2(clamp(r * 0.8, 0.0, 1.0), 0.5)).r;",
      "  float f = 0.0;",
      "  vec2 z = p;",
      "  for(int i = 0; i < 4; i++){",
      "    float fi = float(i) + 1.0;",
      "    z = vec2(z.x * z.x - z.y * z.y, 2.0 * z.x * z.y) * 0.52 + vec2(cos(u_time * 0.45 * fi + u_mid * 3.0), sin(u_time * 0.35 * fi + u_low * 3.2)) * (0.28 + u_energy * 0.45);",
      "    f += exp(-1.8 * length(z - p * (0.5 + fftVal * 0.4)));",
      "  }",
      "  float halo = smoothstep(0.95, 0.05, r) * (0.18 + radialFft * 0.65 + u_energy * 0.85);",
      "  float ring = exp(-18.0 * abs(r - (0.34 + u_low * 0.22 + fftVal * 0.16)));",
      "  vec3 col = mix(u_bg, u_accent, clamp(f * 0.22 * (0.3 + u_energy * 1.4), 0.0, 0.85));",
      "  col = mix(col, u_accent2, clamp(ring * (0.4 + u_high * 1.1) + halo * 0.35, 0.0, 0.9));",
      "  float alpha = clamp((halo + ring * 0.8 + f * 0.14 * u_energy) * smoothstep(1.05, 0.55, r), 0.0, 0.92);",
      "  gl_FragColor = vec4(col, alpha);",
      "}"
    ].join("\n");

    function derle(tip, kaynak) {
      var sh = gl.createShader(tip);
      gl.shaderSource(sh, kaynak);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    }

    var vs = derle(gl.VERTEX_SHADER, vsSrc);
    var fs = derle(gl.FRAGMENT_SHADER, fsSrc);
    if (!vs || !fs) return;

    var prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;

    var buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var posLoc = gl.getAttribLocation(prog, "a_pos");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    var tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    this.gl = gl;
    this.program = prog;
    this.fftTex = tex;
    this.fftBytes = new Uint8Array(64);
    this.uniforms = {
      time: gl.getUniformLocation(prog, "u_time"),
      energy: gl.getUniformLocation(prog, "u_energy"),
      low: gl.getUniformLocation(prog, "u_low"),
      mid: gl.getUniformLocation(prog, "u_mid"),
      high: gl.getUniformLocation(prog, "u_high"),
      aspect: gl.getUniformLocation(prog, "u_aspect"),
      accent: gl.getUniformLocation(prog, "u_accent"),
      accent2: gl.getUniformLocation(prog, "u_accent2"),
      bg: gl.getUniformLocation(prog, "u_bg"),
      fft: gl.getUniformLocation(prog, "u_fft")
    };
    this.hazir = true;
  };

  WebGLAkisMotoru.prototype.ciz = function (zamanSn, vokal, tema, fftVeri) {
    if (!this.hazir || !this.gl) return false;
    var gl = this.gl;
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(this.program);

    var n = Math.min(64, fftVeri ? fftVeri.length : 0);
    for (var i = 0; i < 64; i++) {
      this.fftBytes[i] = i < n ? fftVeri[i] : 0;
    }
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.fftTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, 64, 1, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, this.fftBytes);

    gl.uniform1f(this.uniforms.time, zamanSn);
    gl.uniform1f(this.uniforms.energy, vokal.smoothEnergy);
    gl.uniform1f(this.uniforms.low, vokal.low);
    gl.uniform1f(this.uniforms.mid, vokal.mid);
    gl.uniform1f(this.uniforms.high, vokal.high);
    gl.uniform1f(this.uniforms.aspect, this.canvas.width / Math.max(1, this.canvas.height));
    gl.uniform3f(this.uniforms.accent, tema.accent[0] / 255, tema.accent[1] / 255, tema.accent[2] / 255);
    gl.uniform3f(this.uniforms.accent2, tema.accent2[0] / 255, tema.accent2[1] / 255, tema.accent2[2] / 255);
    gl.uniform3f(this.uniforms.bg, tema.bg[0] / 255, tema.bg[1] / 255, tema.bg[2] / 255);
    gl.uniform1i(this.uniforms.fft, 0);

    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    return true;
  };

  // ============================================================================
  // 3. STİL ENJEKSİYONU (Kenarlıksız 0xCF Minimalist Stil + CSS Değişken Uyumlu)
  // ============================================================================
  function stilEnjekteEt() {
    if (typeof document === "undefined" || document.getElementById("nx-ses-vis-style")) return;
    var st = document.createElement("style");
    st.id = "nx-ses-vis-style";
    st.textContent = [
      ".nx-vis-kokpit{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;width:100%;max-width:460px;margin:4px auto;padding:2px 0;background:transparent;border:none;outline:none;user-select:none;transition:opacity .28s ease;}",
      ".nx-vis-kokpit.is-hidden .nx-vis-sahne{display:none;}",
      ".nx-vis-sahne{position:relative;width:100%;height:var(--nx-vis-h,132px);display:flex;align-items:center;justify-content:center;background:transparent;border:none;overflow:hidden;}",
      ".nx-vis-canvas,.nx-vis-gl-canvas{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;background:transparent;border:none;}",
      ".nx-vis-gl-canvas{display:none;}",
      ".nx-vis-kokpit[data-mode='butterchurn'] .nx-vis-gl-canvas.is-gl-active{display:block;}",
      ".nx-vis-kokpit[data-mode='butterchurn'] .nx-vis-canvas.is-2d-suppressed{opacity:0;}",
      ".nx-vis-durum-iz{position:static;transform:none;margin:2px 0 0;font-size:10px;letter-spacing:.03em;color:var(--nx-muted,#64748b);opacity:.78;text-align:center;pointer-events:none;white-space:nowrap;}",
      ".nx-vis-bar{display:inline-flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:4px;margin-top:4px;padding:2px 6px;border-radius:999px;background:color-mix(in srgb,var(--nx-surface,#ffffff) 64%,transparent);border:1px solid color-mix(in srgb,var(--nx-border,#cbd5e1) 55%,transparent);}",
      ".nx-vis-btn{appearance:none;background:transparent;border:none;border-radius:999px;padding:3px 8px;font-size:11px;font-weight:500;line-height:1.2;color:var(--nx-muted,#475569);cursor:pointer;display:inline-flex;align-items:center;gap:4px;transition:background .16s ease,color .16s ease;}",
      ".nx-vis-btn:hover{color:var(--nx-text,#0f172a);background:color-mix(in srgb,var(--nx-accent,#1d4ed8) 8%,transparent);}",
      ".nx-vis-btn.is-active{color:var(--nx-accent,#1d4ed8);background:color-mix(in srgb,var(--nx-accent,#1d4ed8) 12%,transparent);}",
      ".nx-vis-btn.is-mic-on{color:#b45309;background:rgba(180,83,9,.12);}",
      ".nx-vis-btn-preset{display:none;}",
      ".nx-vis-kokpit[data-mode='butterchurn'] .nx-vis-btn-preset{display:inline-flex;}",
      ".nx-vis-kokpit.is-compact .nx-vis-sahne{height:84px;}"
    ].join("");
    document.head.appendChild(st);
  }

  // ============================================================================
  // 4. HİBRİT SES GÖRSELLEŞTİRİCİ SINIFI (NexTRAudioVisualizer)
  // ============================================================================
  function NexTRAudioVisualizer(ayarlar) {
    ayarlar = ayarlar || {};
    stilEnjekteEt();

    this.container = typeof ayarlar.container === "string"
      ? document.querySelector(ayarlar.container)
      : (ayarlar.container || ayarlar.host || null);
    this.mode = MODLAR.indexOf(ayarlar.mode) !== -1 ? ayarlar.mode : "orb";
    this.visible = ayarlar.visible !== false;
    this.height = Number(ayarlar.height) > 40 ? Number(ayarlar.height) : (ayarlar.compact ? 88 : 132);
    this.showControls = ayarlar.showControls !== false;
    this.autoBindRouter = ayarlar.autoBindRouter !== false;

    this.analyser = null;
    this.audioCtx = null;
    this.freqData = null;
    this.timeData = null;

    this.isRunning = false;
    this.externalActive = false;
    this.rafId = 0;
    this.lastDrawMs = 0;
    this.yokEdildi = false;

    // Vokal dinamik durumları (Sıfır-Simülasyon: gerçek FFT + asimetrik attack/decay)
    this.vokal = {
      rawEnergy: 0,
      smoothEnergy: 0,
      low: 0,
      mid: 0,
      high: 0,
      rms: 0,
      sessizlikSayaci: 0
    };
    this.peakHold = new Float32Array(48);
    this.peakVel = new Float32Array(48);

    // Butterchurn ve WebGL durumu
    this.bcVis = null;
    this.bcPresetKeys = [];
    this.bcPresetIdx = 0;
    this.bcLastCtx = null;
    this.glMotor = null;

    // Mikrofon durumu (Medya/Mikrofon modu)
    this.micStream = null;
    this.micAktif = false;

    this.tema = this._temaOku();
    this._domKur();
    this._temaGozlemciKur();
    this._boyutGozlemciKur();

    if (this.autoBindRouter) {
      this._routerBagla();
    }

    this._idleCiz();
  }

  NexTRAudioVisualizer.prototype._temaOku = function () {
    var koyuMu = false;
    if (typeof document !== "undefined") {
      var kok = document.documentElement;
      var body = document.body;
      var dt = (kok && kok.getAttribute("data-theme")) || (body && body.getAttribute("data-theme")) || "";
      if (dt === "dark" || (kok && kok.classList.contains("dark")) || (body && body.classList.contains("dark"))) {
        koyuMu = true;
      } else if (dt !== "light" && global.matchMedia && global.matchMedia("(prefers-color-scheme: dark)").matches) {
        koyuMu = true;
      }
    }
    var stiller = typeof getComputedStyle !== "undefined" && typeof document !== "undefined"
      ? getComputedStyle(document.documentElement)
      : null;

    var bgStr = stiller ? cssDegiskenOku(stiller, ["--nx-bg", "--bg", "--nx-surface"], koyuMu ? "#0f172a" : "#f8fafc") : (koyuMu ? "#0f172a" : "#f8fafc");
    var textStr = stiller ? cssDegiskenOku(stiller, ["--nx-text", "--text", "--ink"], koyuMu ? "#f1f5f9" : "#0f172a") : (koyuMu ? "#f1f5f9" : "#0f172a");
    var mutedStr = stiller ? cssDegiskenOku(stiller, ["--nx-muted", "--muted"], koyuMu ? "#94a3b8" : "#64748b") : (koyuMu ? "#94a3b8" : "#64748b");
    var accentStr = stiller ? cssDegiskenOku(stiller, ["--nx-accent", "--accent"], koyuMu ? "#60a5fa" : "#1d4ed8") : (koyuMu ? "#60a5fa" : "#1d4ed8");
    var goldStr = stiller ? cssDegiskenOku(stiller, ["--accent-gold", "--nx-gold"], koyuMu ? "#d4af37" : "#9a7620") : (koyuMu ? "#d4af37" : "#9a7620");

    return {
      dark: koyuMu,
      bg: renkAyristir(bgStr, koyuMu ? [15, 23, 42] : [248, 250, 252]),
      text: renkAyristir(textStr, koyuMu ? [241, 245, 249] : [15, 23, 42]),
      muted: renkAyristir(mutedStr, koyuMu ? [148, 163, 184] : [100, 116, 139]),
      accent: renkAyristir(accentStr, koyuMu ? [96, 165, 250] : [29, 78, 216]),
      accent2: renkAyristir(goldStr, koyuMu ? [212, 175, 55] : [154, 118, 32])
    };
  };

  NexTRAudioVisualizer.prototype._domKur = function () {
    if (typeof document === "undefined") return;
    var kok = document.createElement("div");
    kok.className = "nx-vis-kokpit" + (this.visible ? "" : " is-hidden");
    kok.setAttribute("data-mode", this.mode);
    kok.style.setProperty("--nx-vis-h", this.height + "px");

    var sahne = document.createElement("div");
    sahne.className = "nx-vis-sahne";

    var canvas2d = document.createElement("canvas");
    canvas2d.className = "nx-vis-canvas";

    var canvasGl = document.createElement("canvas");
    canvasGl.className = "nx-vis-gl-canvas";

    var durumIz = document.createElement("span");
    durumIz.className = "nx-vis-durum-iz";
    durumIz.textContent = "Argon Ses Beklemede";

    sahne.appendChild(canvasGl);
    sahne.appendChild(canvas2d);
    kok.appendChild(sahne);
    kok.appendChild(durumIz);

    this.rootEl = kok;
    this.sahneEl = sahne;
    this.canvas = canvas2d;
    this.ctx2d = canvas2d.getContext("2d");
    this.glCanvas = canvasGl;
    this.durumEl = durumIz;
    this.modBtnMap = Object.create(null);

    if (this.showControls) {
      var bar = document.createElement("div");
      bar.className = "nx-vis-bar";
      var self = this;

      for (var i = 0; i < MODLAR.length; i++) {
        (function (modAdi) {
          var b = document.createElement("button");
          b.type = "button";
          b.className = "nx-vis-btn" + (modAdi === self.mode ? " is-active" : "");
          b.textContent = MOD_ETIKETLERI[modAdi];
          b.setAttribute("data-vis-mode", modAdi);
          b.title = MOD_ETIKETLERI[modAdi] + " görselleştirme modu";
          b.addEventListener("click", function () {
            Router.resumeAll();
            self.setMode(modAdi);
          });
          self.modBtnMap[modAdi] = b;
          bar.appendChild(b);
        })(MODLAR[i]);
      }

      var presetBtn = document.createElement("button");
      presetBtn.type = "button";
      presetBtn.className = "nx-vis-btn nx-vis-btn-preset";
      presetBtn.textContent = "Sonraki Akış";
      presetBtn.title = "Butterchurn görsel akış şablonunu değiştir";
      presetBtn.addEventListener("click", function () {
        Router.resumeAll();
        self.nextPreset();
      });
      this.presetBtn = presetBtn;
      bar.appendChild(presetBtn);

      var micBtn = document.createElement("button");
      micBtn.type = "button";
      micBtn.className = "nx-vis-btn";
      micBtn.textContent = "Mik";
      micBtn.title = "Canlı mikrofon spektrum analizini aç/kapat";
      micBtn.addEventListener("click", function () {
        Router.resumeAll();
        self._mikrofonDegistir();
      });
      this.micBtn = micBtn;
      bar.appendChild(micBtn);

      var gizleBtn = document.createElement("button");
      gizleBtn.type = "button";
      gizleBtn.className = "nx-vis-btn";
      gizleBtn.textContent = this.visible ? "Gizle" : "Göster";
      gizleBtn.title = "Ses görselleştiriciyi gizle veya göster";
      gizleBtn.addEventListener("click", function () {
        self.setVisible(!self.visible);
      });
      this.gizleBtn = gizleBtn;
      bar.appendChild(gizleBtn);

      kok.appendChild(bar);
    }

    if (this.container) {
      this.container.innerHTML = "";
      this.container.appendChild(kok);
    }

    this.resize();
  };

  NexTRAudioVisualizer.prototype._temaGozlemciKur = function () {
    if (typeof MutationObserver === "undefined" || typeof document === "undefined") return;
    var self = this;
    this.temaObserver = new MutationObserver(function () {
      self.tema = self._temaOku();
      if (!self.isRunning) self._idleCiz();
    });
    this.temaObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme", "class", "style"]
    });
    if (document.body) {
      this.temaObserver.observe(document.body, {
        attributes: true,
        attributeFilter: ["data-theme", "class"]
      });
    }
  };

  NexTRAudioVisualizer.prototype._boyutGozlemciKur = function () {
    if (typeof ResizeObserver === "undefined" || !this.sahneEl) return;
    var self = this;
    this.resizeObserver = new ResizeObserver(function () {
      self.resize();
    });
    this.resizeObserver.observe(this.sahneEl);
  };

  NexTRAudioVisualizer.prototype._routerBagla = function () {
    var self = this;
    var ilk = Router.getActiveSource();
    if (ilk && ilk.analyser) {
      this.connectAnalyser(ilk.analyser, ilk.ctx);
    }
    this.routerUnsub = Router.onChange(function (olay, kayit) {
      if (self.yokEdildi) return;
      if (olay === "active" && kayit && kayit.analyser) {
        self.connectAnalyser(kayit.analyser, kayit.ctx);
        self.notifyStart();
      } else if (olay === "register" && kayit && kayit.analyser && !self.analyser) {
        self.connectAnalyser(kayit.analyser, kayit.ctx);
      } else if (olay === "inactive") {
        var baska = Router.getActiveSource();
        if (baska && baska.aktif && baska.analyser) {
          self.connectAnalyser(baska.analyser, baska.ctx);
        } else {
          self.notifyEnd();
        }
      }
    });
  };

  NexTRAudioVisualizer.prototype.resize = function () {
    if (!this.canvas || !this.sahneEl) return;
    var rect = this.sahneEl.getBoundingClientRect();
    var w = Math.max(160, Math.round(rect.width || this.sahneEl.clientWidth || 320));
    var h = Math.max(60, Math.round(rect.height || this.sahneEl.clientHeight || this.height));
    var dpr = clamp(global.devicePixelRatio || 1, 1, 2.5);

    this.cssWidth = w;
    this.cssHeight = h;
    this.dpr = dpr;

    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    if (this.ctx2d) {
      this.ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    if (this.glCanvas) {
      this.glCanvas.width = Math.round(w * dpr);
      this.glCanvas.height = Math.round(h * dpr);
    }
    if (this.bcVis && typeof this.bcVis.setRendererSize === "function") {
      try {
        this.bcVis.setRendererSize(this.glCanvas.width, this.glCanvas.height);
      } catch (_) {}
    }

    if (!this.isRunning) {
      this._idleCiz();
    }
  };

  NexTRAudioVisualizer.prototype.connectAnalyser = function (analyser, audioCtx) {
    if (!analyser) return this;
    this.analyser = analyser;
    this.audioCtx = audioCtx || analyser.context || this.audioCtx;
    var fLen = analyser.frequencyBinCount || 256;
    var tLen = analyser.fftSize || 512;
    if (!this.freqData || this.freqData.length !== fLen) {
      this.freqData = new Uint8Array(fLen);
    }
    if (!this.timeData || this.timeData.length !== tLen) {
      this.timeData = new Uint8Array(tLen);
    }
    if (this.bcVis && typeof this.bcVis.connectAudio === "function") {
      try {
        this.bcVis.connectAudio(this.analyser);
      } catch (_) {}
    }
    return this;
  };

  NexTRAudioVisualizer.prototype.connectAudioElement = function (el, id) {
    var kayit = Router.connectAudioElement(el, id, "tts");
    if (kayit && kayit.analyser) {
      this.connectAnalyser(kayit.analyser, kayit.ctx);
    }
    return this;
  };

  NexTRAudioVisualizer.prototype.connectStream = function (stream, id) {
    var kayit = Router.connectStream(stream, id || "vis_stream");
    if (kayit && kayit.analyser) {
      this.connectAnalyser(kayit.analyser, kayit.ctx);
      this.notifyStart();
    }
    return this;
  };

  NexTRAudioVisualizer.prototype._mikrofonDegistir = function () {
    var self = this;
    if (this.micAktif) {
      this._mikrofonDurdur();
      return;
    }
    if (!global.navigator || !global.navigator.mediaDevices || !global.navigator.mediaDevices.getUserMedia) {
      if (this.durumEl) this.durumEl.textContent = "Mikrofon API desteklenmiyor";
      return;
    }
    global.navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }
    }).then(function (stream) {
      if (self.yokEdildi) {
        stream.getTracks().forEach(function (t) { t.stop(); });
        return;
      }
      self.micStream = stream;
      self.micAktif = true;
      if (self.micBtn) self.micBtn.classList.add("is-mic-on");
      var kayit = Router.connectStream(stream, "vis_canli_mik");
      if (kayit && kayit.analyser) {
        self.connectAnalyser(kayit.analyser, kayit.ctx);
        self.notifyStart();
      }
    }).catch(function () {
      if (self.durumEl) self.durumEl.textContent = "Mikrofon izni verilmedi";
    });
  };

  NexTRAudioVisualizer.prototype._mikrofonDurdur = function () {
    this.micAktif = false;
    if (this.micBtn) this.micBtn.classList.remove("is-mic-on");
    if (this.micStream) {
      try {
        this.micStream.getTracks().forEach(function (t) { t.stop(); });
      } catch (_) {}
      this.micStream = null;
    }
    Router.disconnectStream("vis_canli_mik");
    this.notifyEnd();
  };

  NexTRAudioVisualizer.prototype.setMode = function (yeniMod) {
    if (MODLAR.indexOf(yeniMod) === -1) return this;
    this.mode = yeniMod;
    if (this.rootEl) this.rootEl.setAttribute("data-mode", yeniMod);

    var anahtarlar = Object.keys(this.modBtnMap || {});
    for (var i = 0; i < anahtarlar.length; i++) {
      var m = anahtarlar[i];
      if (this.modBtnMap[m]) {
        this.modBtnMap[m].classList.toggle("is-active", m === yeniMod);
      }
    }

    if (yeniMod === "butterchurn") {
      this._butterchurnHazirla();
    } else {
      if (this.glCanvas) this.glCanvas.classList.remove("is-gl-active");
      if (this.canvas) this.canvas.classList.remove("is-2d-suppressed");
    }

    if (!this.isRunning) {
      this._idleCiz();
    }
    return this;
  };

  NexTRAudioVisualizer.prototype.setVisible = function (acikMi) {
    this.visible = !!acikMi;
    if (this.rootEl) {
      this.rootEl.classList.toggle("is-hidden", !this.visible);
    }
    if (this.gizleBtn) {
      this.gizleBtn.textContent = this.visible ? "Gizle" : "Göster";
    }
    if (!this.visible) {
      this._rafDurdur();
    } else {
      this.resize();
      if (this.externalActive || this.vokal.smoothEnergy > 0.002) {
        this._rafBaslat();
      } else {
        this._idleCiz();
      }
    }
    return this;
  };

  NexTRAudioVisualizer.prototype._butterchurnHazirla = function () {
    var self = this;
    if (!this.glCanvas) return;

    if (!this.glMotor) {
      this.glMotor = new WebGLAkisMotoru(this.glCanvas);
    }
    if (this.glMotor && this.glMotor.hazir) {
      this.glCanvas.classList.add("is-gl-active");
      if (this.canvas) this.canvas.classList.add("is-2d-suppressed");
    }

    butterchurnYukle().then(function (sonuc) {
      if (self.yokEdildi || self.mode !== "butterchurn") return;
      if (!sonuc.hazir || !sonuc.butterchurn || !self.audioCtx) {
        return;
      }
      try {
        if (!self.bcVis || self.bcLastCtx !== self.audioCtx) {
          self.bcVis = sonuc.butterchurn.createVisualizer(self.audioCtx, self.glCanvas, {
            width: self.glCanvas.width || 400,
            height: self.glCanvas.height || 160,
            pixelRatio: self.dpr || 1
          });
          self.bcLastCtx = self.audioCtx;
          var pObj = sonuc.presets.getPresets ? sonuc.presets.getPresets() : sonuc.presets;
          self.bcPresetKeys = Object.keys(pObj || {});
          self._presetObj = pObj || {};
          if (self.bcPresetKeys.length > 0) {
            self.bcVis.loadPreset(self._presetObj[self.bcPresetKeys[self.bcPresetIdx % self.bcPresetKeys.length]], 0.0);
          }
          if (self.analyser && typeof self.bcVis.connectAudio === "function") {
            self.bcVis.connectAudio(self.analyser);
          }
        }
        self.glCanvas.classList.add("is-gl-active");
        if (self.canvas) self.canvas.classList.add("is-2d-suppressed");
      } catch (_) {
        self.bcVis = null;
      }
    });
  };

  NexTRAudioVisualizer.prototype.nextPreset = function () {
    if (!this.bcVis || !this.bcPresetKeys || this.bcPresetKeys.length === 0) return false;
    this.bcPresetIdx = (this.bcPresetIdx + 1) % this.bcPresetKeys.length;
    var p = this._presetObj[this.bcPresetKeys[this.bcPresetIdx]];
    if (p) {
      try {
        this.bcVis.loadPreset(p, 1.2);
        return true;
      } catch (_) {}
    }
    return false;
  };

  NexTRAudioVisualizer.prototype.notifyStart = function () {
    if (this.yokEdildi) return;
    this.externalActive = true;
    this.vokal.sessizlikSayaci = 0;
    if (this.durumEl) {
      this.durumEl.textContent = this.micAktif ? "Canlı Mikrofon Analizi" : "Argon Ses Aktif";
    }
    if (this.visible) {
      this._rafBaslat();
    }
  };

  NexTRAudioVisualizer.prototype.notifyEnd = function () {
    if (this.micAktif) return;
    this.externalActive = false;
    if (this.durumEl) {
      this.durumEl.textContent = "Argon Ses Beklemede";
    }
  };

  NexTRAudioVisualizer.prototype._vokalAnalizGuncelle = function (dtSec) {
    var v = this.vokal;
    var dt = clamp(Number(dtSec) || 0.0167, 0.008, 0.08);
    var atk = 1 - Math.exp(-dt * 28.0);
    var dec = 1 - Math.exp(-dt * 7.2);
    if (!this.analyser || !this.freqData || !this.timeData) {
      v.rawEnergy = 0;
      v.low = lerp(v.low, 0, dec);
      v.mid = lerp(v.mid, 0, dec);
      v.high = lerp(v.high, 0, dec);
      v.rms = lerp(v.rms, 0, dec);
      v.smoothEnergy = lerp(v.smoothEnergy, 0, dec);
      return;
    }

    this.analyser.getByteFrequencyData(this.freqData);
    this.analyser.getByteTimeDomainData(this.timeData);

    var ctx = this.audioCtx || this.analyser.context;
    var sr = (ctx && ctx.sampleRate) ? ctx.sampleRate : 48000;
    var fftSize = this.analyser.fftSize || 512;
    var hzPerBin = sr / fftSize;

    // İnsan sesi aralığı (85 Hz - 3500 Hz) frekans ağırlıklandırması
    var iLow1 = Math.max(1, Math.floor(85 / hzPerBin));
    var iLow2 = Math.max(iLow1 + 1, Math.floor(300 / hzPerBin));
    var iMid2 = Math.max(iLow2 + 1, Math.floor(2200 / hzPerBin));
    var iHigh2 = Math.min(this.freqData.length - 1, Math.max(iMid2 + 1, Math.floor(3500 / hzPerBin)));

    var lowSum = 0, lowCnt = 0;
    var midSum = 0, midCnt = 0;
    var highSum = 0, highCnt = 0;

    for (var i = iLow1; i <= iHigh2; i++) {
      var val = this.freqData[i] / 255;
      if (i <= iLow2) {
        lowSum += val;
        lowCnt++;
      } else if (i <= iMid2) {
        midSum += val;
        midCnt++;
      } else {
        highSum += val;
        highCnt++;
      }
    }

    var rawLow = lowCnt > 0 ? lowSum / lowCnt : 0;
    var rawMid = midCnt > 0 ? midSum / midCnt : 0;
    var rawHigh = highCnt > 0 ? highSum / highCnt : 0;

    // Zaman domeni RMS hesabı
    var sumSq = 0;
    for (var t = 0; t < this.timeData.length; t++) {
      var centered = (this.timeData[t] - 128) / 128;
      sumSq += centered * centered;
    }
    var rms = Math.sqrt(sumSq / this.timeData.length);

    // Ağırlıklı vokal enerji (konuşma orta bandı 1.35x vurgulu)
    var vocalWeighted = clamp(rawLow * 0.25 + rawMid * 1.35 * 0.55 + rawHigh * 0.20 + rms * 0.55, 0, 1);
    v.rawEnergy = vocalWeighted;

    // Asimetrik saldırı/sönümleme (kare hızından bağımsız dt tabanlı akıcı geçiş)
    v.smoothEnergy = lerp(v.smoothEnergy, vocalWeighted, vocalWeighted > v.smoothEnergy ? atk : dec);
    v.low = lerp(v.low, rawLow, rawLow > v.low ? atk : dec);
    v.mid = lerp(v.mid, rawMid, rawMid > v.mid ? atk : dec);
    v.high = lerp(v.high, rawHigh, rawHigh > v.high ? atk : dec);
    v.rms = lerp(v.rms, rms, rms > v.rms ? atk : dec);
  };

  NexTRAudioVisualizer.prototype._rafBaslat = function () {
    if (this.isRunning || this.yokEdildi || !this.visible) return;
    this.isRunning = true;
    this.lastDrawMs = 0;
    var self = this;
    function adim(ts) {
      if (!self.isRunning || self.yokEdildi || !self.visible) return;
      self._kareCiz(ts);
      if (!self.externalActive && self.vokal.rawEnergy < 0.004 && self.vokal.smoothEnergy < 0.002) {
        self.vokal.sessizlikSayaci++;
        if (self.vokal.sessizlikSayaci > 6) {
          self._rafDurdur();
          self._idleCiz();
          return;
        }
      } else {
        self.vokal.sessizlikSayaci = 0;
      }
      self.rafId = global.requestAnimationFrame(adim);
    }
    this.rafId = global.requestAnimationFrame(adim);
  };

  NexTRAudioVisualizer.prototype._rafDurdur = function () {
    if (this.rafId) {
      global.cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
    this.isRunning = false;
  };

  NexTRAudioVisualizer.prototype._idleCiz = function () {
    if (!this.ctx2d || !this.cssWidth || !this.cssHeight) return;
    var ctx = this.ctx2d;
    var w = this.cssWidth;
    var h = this.cssHeight;
    ctx.clearRect(0, 0, w, h);

    if (this.mode === "butterchurn" && this.glMotor && this.glMotor.hazir && this.glCanvas.classList.contains("is-gl-active")) {
      this.glMotor.ciz(0, this.vokal, this.tema, this.freqData);
      return;
    }

    var cx = w * 0.5;
    var cy = h * 0.5;
    if (this.mode === "orb") {
      var r = Math.min(w, h) * 0.22;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = rgbaStr(this.tema.muted, 0.24);
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = rgbaStr(this.tema.accent, 0.45);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.moveTo(w * 0.14, cy);
      ctx.lineTo(w * 0.86, cy);
      ctx.strokeStyle = rgbaStr(this.tema.muted, 0.22);
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  };

  NexTRAudioVisualizer.prototype._kareCiz = function (ts) {
    if (!this.ctx2d) return;
    var simdi = ts || performance.now();
    var dtSec = this.lastDrawMs ? clamp((simdi - this.lastDrawMs) / 1000, 0.008, 0.08) : 0.0167;
    this.lastDrawMs = simdi;
    this._vokalAnalizGuncelle(dtSec);
    var zamanSn = simdi * 0.001;

    if (this.mode === "butterchurn") {
      if (this.bcVis && typeof this.bcVis.render === "function") {
        try {
          this.bcVis.render();
          if (this.glCanvas) this.glCanvas.classList.add("is-gl-active");
          if (this.canvas) this.canvas.classList.add("is-2d-suppressed");
          return;
        } catch (_) {}
      }
      if (this.glMotor && this.glMotor.hazir) {
        if (this.glCanvas) this.glCanvas.classList.add("is-gl-active");
        if (this.canvas) this.canvas.classList.add("is-2d-suppressed");
        this.glMotor.ciz(zamanSn, this.vokal, this.tema, this.freqData);
        return;
      }
      // WebGL yoksa 2D organik spektrum katmanına düş (sıfır simülasyon)
      if (this.canvas) this.canvas.classList.remove("is-2d-suppressed");
      this._orbCiz(zamanSn);
      return;
    }

    if (this.mode === "orb") {
      this._orbCiz(zamanSn);
    } else if (this.mode === "waveform") {
      this._waveformCiz();
    } else if (this.mode === "spectrum") {
      this._spectrumCiz();
    }
  };

  // MOD 1: Organik Ses Küresi / Akışkan Halo (Varsayılan - Argon Modu)
  NexTRAudioVisualizer.prototype._orbCiz = function (zamanSn) {
    var ctx = this.ctx2d;
    var w = this.cssWidth;
    var h = this.cssHeight;
    var cx = w * 0.5;
    var cy = h * 0.5;
    var v = this.vokal;
    var t = this.tema;
    var baseR = Math.min(w, h) * 0.23;

    ctx.clearRect(0, 0, w, h);

    // Yumuşak nefes halosu (gerçek RMS + orta band enerjisi)
    var disR = baseR * (1.28 + v.smoothEnergy * 0.85 + v.low * 0.35);
    var grad = ctx.createRadialGradient(cx, cy, baseR * 0.12, cx, cy, disR);
    grad.addColorStop(0, rgbaStr(t.accent, 0.24 + v.smoothEnergy * 0.36));
    grad.addColorStop(0.55, rgbaStr(t.accent2, 0.10 + v.mid * 0.24));
    grad.addColorStop(1, rgbaStr(t.bg, 0));
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, disR, 0, Math.PI * 2);
    ctx.fill();

    // Çok katmanlı organik vektör halkaları (gerçek FFT bin'leri ile şekillenir)
    var noktalar = 64;
    var fLen = this.freqData ? this.freqData.length : 0;
    var katmanlar = [
      { oran: 1.0 + v.mid * 0.36, alfa: 0.78, kalinlik: 1.6, renk: t.accent, faz: 0 },
      { oran: 0.82 + v.low * 0.32, alfa: 0.52, kalinlik: 1.15, renk: t.accent2, faz: 1.1 },
      { oran: 1.16 + v.high * 0.28, alfa: 0.30, kalinlik: 0.9, renk: t.text, faz: 2.2 }
    ];

    for (var k = 0; k < katmanlar.length; k++) {
      var kat = katmanlar[k];
      ctx.beginPath();
      for (var i = 0; i <= noktalar; i++) {
        var idx = i % noktalar;
        var aci = (idx / noktalar) * Math.PI * 2 + kat.faz * 0.15;
        var binIdx = fLen > 0 ? Math.min(fLen - 1, Math.floor((idx / noktalar) * Math.min(fLen, 72))) : 0;
        var binNorm = fLen > 0 ? (this.freqData[binIdx] / 255) : 0;
        var tBin = this.timeData ? ((this.timeData[idx % this.timeData.length] - 128) / 128) : 0;
        var mod = binNorm * (8 + v.smoothEnergy * 18) + tBin * (4 + v.rms * 10);
        var r = baseR * kat.oran + mod;
        var px = cx + Math.cos(aci + zamanSn * 0.25 * (k === 1 ? -1 : 1)) * r;
        var py = cy + Math.sin(aci + zamanSn * 0.25 * (k === 1 ? -1 : 1)) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.strokeStyle = rgbaStr(kat.renk, kat.alfa);
      ctx.lineWidth = kat.kalinlik;
      ctx.stroke();
    }

    // Merkez Argon çekirdek halkası
    ctx.beginPath();
    ctx.arc(cx, cy, Math.max(3, 4.5 + v.smoothEnergy * 7.5), 0, Math.PI * 2);
    ctx.fillStyle = rgbaStr(t.accent, 0.55 + v.smoothEnergy * 0.4);
    ctx.fill();
  };

  // MOD 2: İnce Vokal Dalga Formu (Silk Waveform)
  NexTRAudioVisualizer.prototype._waveformCiz = function () {
    var ctx = this.ctx2d;
    var w = this.cssWidth;
    var h = this.cssHeight;
    var cy = h * 0.5;
    var t = this.tema;
    var td = this.timeData;

    ctx.clearRect(0, 0, w, h);
    if (!td || td.length === 0) {
      this._idleCiz();
      return;
    }

    var ornekSayisi = 96;
    var adim = Math.max(1, Math.floor(td.length / ornekSayisi));
    var xBas = w * 0.06;
    var gen = w * 0.88;
    var ampMax = h * (0.38 + this.vokal.smoothEnergy * 0.22);

    var katmanlar = [
      { carp: 1.0, kayma: 0, alfa: 0.86, kalinlik: 1.6, renk: t.accent },
      { carp: 0.68, kayma: 4, alfa: 0.45, kalinlik: 1.1, renk: t.accent2 },
      { carp: -0.45, kayma: 8, alfa: 0.24, kalinlik: 0.9, renk: t.muted }
    ];

    // Yatay kenarlarda incelerek kaybolan sönüm maskesi için parça çizimi
    for (var k = 0; k < katmanlar.length; k++) {
      var kat = katmanlar[k];
      var grad = ctx.createLinearGradient(xBas, cy, xBas + gen, cy);
      grad.addColorStop(0, rgbaStr(kat.renk, 0));
      grad.addColorStop(0.14, rgbaStr(kat.renk, kat.alfa));
      grad.addColorStop(0.5, rgbaStr(kat.renk, Math.min(1, kat.alfa * 1.15)));
      grad.addColorStop(0.86, rgbaStr(kat.renk, kat.alfa));
      grad.addColorStop(1, rgbaStr(kat.renk, 0));

      ctx.beginPath();
      var prevX = xBas;
      var prevY = cy;
      for (var i = 0; i <= ornekSayisi; i++) {
        var frac = i / ornekSayisi;
        // Hanning penceresi ile uçları incelerek sıfıra bağla
        var pencere = 0.5 * (1 - Math.cos(Math.PI * 2 * frac));
        var idx = Math.min(td.length - 1, (i * adim + kat.kayma) % td.length);
        var norm = (td[idx] - 128) / 128;
        var x = xBas + frac * gen;
        var y = cy + norm * ampMax * kat.carp * pencere;
        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          var midX = (prevX + x) * 0.5;
          var midY = (prevY + y) * 0.5;
          ctx.quadraticCurveTo(prevX, prevY, midX, midY);
        }
        prevX = x;
        prevY = y;
      }
      ctx.lineTo(prevX, prevY);
      ctx.strokeStyle = grad;
      ctx.lineWidth = kat.kalinlik;
      ctx.stroke();
    }
  };

  // MOD 3: Hassas Spektrum Analizörü (20 Hz - 20 kHz Logaritmik FFT + Peak Hold)
  NexTRAudioVisualizer.prototype._spectrumCiz = function () {
    var ctx = this.ctx2d;
    var w = this.cssWidth;
    var h = this.cssHeight;
    var cy = h * 0.5;
    var t = this.tema;
    var fd = this.freqData;

    ctx.clearRect(0, 0, w, h);
    if (!fd || fd.length === 0) {
      this._idleCiz();
      return;
    }

    var bantSayisi = 48;
    var yarim = bantSayisi / 2;
    var marginX = w * 0.08;
    var kullanilabilirW = w - marginX * 2;
    var slotW = kullanilabilirW / bantSayisi;
    var barW = Math.max(1.4, slotW * 0.52);

    var sr = (this.audioCtx && this.audioCtx.sampleRate) ? this.audioCtx.sampleRate : 48000;
    var fftSize = this.analyser ? (this.analyser.fftSize || 512) : 512;
    var hzPerBin = sr / fftSize;

    // 20 Hz -> 20 kHz logaritmik örnekleme
    var logMin = Math.log(20);
    var logMax = Math.log(Math.min(20000, sr * 0.48));

    for (var b = 0; b < yarim; b++) {
      var frac = b / (yarim - 1);
      var freq = Math.exp(logMin + frac * (logMax - logMin));
      var bin = clamp(Math.round(freq / hzPerBin), 0, fd.length - 1);
      var norm = fd[bin] / 255;

      // Peak-hold yerçekimi düşüşü
      if (norm >= this.peakHold[b]) {
        this.peakHold[b] = norm;
        this.peakVel[b] = 0;
      } else {
        this.peakVel[b] += 0.0022;
        this.peakHold[b] = Math.max(0, this.peakHold[b] - this.peakVel[b]);
      }

      var barYarimH = Math.max(1.5, norm * (h * 0.42));
      var peakYarimH = Math.max(2.0, this.peakHold[b] * (h * 0.42));

      // Merkezden simetrik sol ve sağ çubuklar
      var sagX = w * 0.5 + b * slotW + (slotW - barW) * 0.5;
      var solX = w * 0.5 - (b + 1) * slotW + (slotW - barW) * 0.5;

      ctx.fillStyle = rgbaStr(t.accent, 0.35 + norm * 0.62);
      ctx.fillRect(sagX, cy - barYarimH, barW, barYarimH * 2);
      ctx.fillRect(solX, cy - barYarimH, barW, barYarimH * 2);

      // Tepe noktası ince çizgisi
      ctx.fillStyle = rgbaStr(t.accent2, 0.72);
      ctx.fillRect(sagX, cy - peakYarimH - 1.5, barW, 1.5);
      ctx.fillRect(sagX, cy + peakYarimH, barW, 1.5);
      ctx.fillRect(solX, cy - peakYarimH - 1.5, barW, 1.5);
      ctx.fillRect(solX, cy + peakYarimH, barW, 1.5);
    }
  };

  NexTRAudioVisualizer.prototype.getState = function () {
    return {
      mode: this.mode,
      visible: this.visible,
      isRunning: this.isRunning,
      externalActive: this.externalActive,
      smoothEnergy: this.vokal.smoothEnergy,
      hasAnalyser: !!this.analyser,
      micAktif: this.micAktif
    };
  };

  NexTRAudioVisualizer.prototype.destroy = function () {
    this.yokEdildi = true;
    this._rafDurdur();
    if (this.micAktif) this._mikrofonDurdur();
    if (this.routerUnsub) {
      try { this.routerUnsub(); } catch (_) {}
      this.routerUnsub = null;
    }
    if (this.temaObserver) {
      try { this.temaObserver.disconnect(); } catch (_) {}
      this.temaObserver = null;
    }
    if (this.resizeObserver) {
      try { this.resizeObserver.disconnect(); } catch (_) {}
      this.resizeObserver = null;
    }
    if (this.rootEl && this.rootEl.parentNode) {
      this.rootEl.parentNode.removeChild(this.rootEl);
    }
    this.bcVis = null;
    this.glMotor = null;
    this.analyser = null;
  };

  global.NexTRAudioVisualizer = NexTRAudioVisualizer;

  // Yardımcı tekil host bağlayıcısı (Base, Index, Üst Bar kolayca bağlanır)
  global.nxArgonGorsellestiriciBagla = function (secenekler) {
    secenekler = secenekler || {};
    var hedef = typeof secenekler.container === "string"
      ? document.querySelector(secenekler.container)
      : secenekler.container;
    if (!hedef) return null;
    if (hedef.__nxVisInstance && !hedef.__nxVisInstance.yokEdildi) {
      return hedef.__nxVisInstance;
    }
    var inst = new NexTRAudioVisualizer(secenekler);
    hedef.__nxVisInstance = inst;
    global.__nxAktifArgonVis = inst;
    return inst;
  };
})(typeof window !== "undefined" ? window : globalThis);
