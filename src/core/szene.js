// 3D-Ansicht des Versuchstischs. Kennt keine Prüflogik, zeigt nur den übergebenen Zustand.
(function () {
'use strict';
const KABEL = [0xd7263d, 0x1746d1, 0x222222, 0xf2b705, 0x7a3fb0, 0x0b8a8f];

window.baueSzene = function (canvas, { teile, weg: plan, beiBuchse, beiSchieber, bereich = { U: 15, I: 150 }, stoffe = [], stoffnamen = {} }) {
  const { ORT, wege3d } = plan;
  const T = window.THREE;
  if (!T) return null;
  let renderer;
  try { renderer = new T.WebGLRenderer({ canvas, antialias: true }); } catch { return null; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.outputEncoding = T.sRGBEncoding;
  const szene = new T.Scene(), kamera = new T.PerspectiveCamera(36, 1, 0.1, 100);
  szene.background = new T.Color(0xcfdcf7);
  szene.add(new T.HemisphereLight(0xffffff, 0xd8c8b0, 0.7));
  const sonne = new T.DirectionalLight(0xffffff, 0.65); sonne.position.set(-5, 10, 6); szene.add(sonne);

  const lin = c => new T.Color(c).convertSRGBToLinear(); // Farben sind als sRGB notiert
  const mat = (c, x) => new T.MeshStandardMaterial({ color: lin(c), roughness: 0.6, ...x });
  const box = (g, b, h, t, x, y, z, m) => { const o = new T.Mesh(new T.BoxGeometry(b, h, t), m); o.position.set(x, y, z); g.add(o); return o; };
  const tisch = new T.Group(); szene.add(tisch);
  box(tisch, 13.4, 0.35, 9.6, 0, -0.18, 0, mat(0xe3bd86));
  box(tisch, 13.4, 0.5, 0.2, 0, -0.5, 4.7, mat(0xc79a5f));

  const tafel = (w, h, malen) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4;
    const neu = (...a) => { malen(c.getContext('2d'), w, h, ...a); t.needsUpdate = true; };
    return { t, neu };
  };
  const schild = (g, text, x, y, z, s = 0.42, farbe = '#fff', grund = '#14204a') => {
    const { t, neu } = tafel(512, 96, (k, w, h) => {
      k.font = 'bold 54px "Atkinson Hyperlegible Next",Arial,sans-serif';
      const b = Math.min(w, k.measureText(text).width + 50);
      k.fillStyle = grund; k.beginPath(); k.rect((w - b) / 2, 6, b, h - 12); k.fill();
      k.fillStyle = farbe; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText(text, w / 2, h / 2 + 3);
    });
    neu();
    const sp = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true }));
    sp.scale.set(s * 512 / 96, s, 1); sp.position.set(x, y, z); g.add(sp);
  };
  const zeichneSkala = (k, w, h, max, wert, ein) => {
    k.fillStyle = '#fff'; k.fillRect(0, 0, w, h);
    const cx = w / 2, cy = h * 0.92, r = h * 0.72, wi = v => Math.PI * (1.17 + 0.66 * v / max);
    k.strokeStyle = k.fillStyle = '#111'; k.textAlign = 'center'; k.font = 'bold 22px Arial';
    for (let i = 0; i <= 15; i++) {
      const a = wi(max * i / 15), l = i % 5 ? 10 : 22;
      k.lineWidth = i % 5 ? 2 : 4; k.beginPath();
      k.moveTo(cx + r * Math.cos(a), cy + r * Math.sin(a)); k.lineTo(cx + (r - l) * Math.cos(a), cy + (r - l) * Math.sin(a)); k.stroke();
      if (i % 5 === 0) k.fillText(max * i / 15, cx + (r + 16) * Math.cos(a), cy + (r + 16) * Math.sin(a) + 6);
    }
    k.font = 'bold 34px Arial'; k.fillText(ein, cx, cy - 34);
    const a = wi(Math.max(-0.05 * max, Math.min(max * 1.04, wert)));
    k.strokeStyle = '#d7263d'; k.lineWidth = 5; k.beginPath(); k.moveTo(cx, cy); k.lineTo(cx + (r - 4) * Math.cos(a), cy + (r - 4) * Math.sin(a)); k.stroke();
  };

  const birne = g => { // liefert Funktion zum Einstellen der Helligkeit 0…1
    const kopf = new T.Group(); g.add(kopf);
    const fass = new T.Mesh(new T.CylinderGeometry(0.24, 0.28, 0.4, 24), mat(0xb08d2e, { metalness: 0.7, roughness: 0.35 })); fass.position.y = 0.55; kopf.add(fass);
    const glueh = new T.MeshStandardMaterial({ color: lin(0x9fc3e0), transparent: true, opacity: 0.45, roughness: 0.15, emissive: lin(0xffc020), emissiveIntensity: 0 });
    const glas = new T.Mesh(new T.SphereGeometry(0.42, 28, 20), glueh); glas.position.y = 1.08; kopf.add(glas);
    const draht = mat(0x555555, { emissive: 0xffa020, emissiveIntensity: 0 });
    const dr = new T.Mesh(new T.TorusGeometry(0.15, 0.025, 8, 24, Math.PI), draht); dr.position.y = 1.02; kopf.add(dr);
    const licht = new T.PointLight(0xffc860, 0, 7); licht.position.y = 1.3; kopf.add(licht);
    return { kopf, hell(h) { glueh.emissiveIntensity = h; glueh.opacity = 0.45 + h * 0.5; draht.emissiveIntensity = Math.min(1, h * 6); licht.intensity = h * 0.8; } };
  };
  const widerstand = (g, l) => {
    const zy = new T.Mesh(new T.CylinderGeometry(0.2, 0.2, l, 24), mat(0xd8b27a)); zy.rotation.z = Math.PI / 2; zy.position.y = 0.72; g.add(zy);
    [[-0.25, 0x7a4a20], [0, 0x222222], [0.25, 0x7a4a20]].forEach(([dx, c]) => {
      const r = new T.Mesh(new T.CylinderGeometry(0.207, 0.207, 0.09, 24), mat(c)); r.rotation.z = Math.PI / 2; r.position.set(dx, 0.72, 0); g.add(r);
    });
    for (const s of [-1, 1]) box(g, 0.05, 0.36, 0.05, s * l / 2, 0.55, 0, mat(0x999999));
  };
  const DRAHT = 9; // Länge von 1 m Messdraht auf dem Tisch
  let schieber = null; // unsichtbarer Greifpunkt am Schieber
  const messing = () => mat(0xb08d2e, { metalness: 0.6 });
  // Jeder Gerätetyp baut sich in g auf und liefert eine Funktion (Zustand s, Anzeige a), die ihn aktualisiert.
  const BAU = {
    netz(g, t) {
      box(g, 3.4, 1.7, 1.5, 0, 0.85, 0, mat(0x1746d1)); box(g, 3.1, 1.35, 0.06, 0, 0.9, 0.76, mat(0xf4f6fb)); box(g, 3.0, 0.4, 0.7, 0, 0.2, 1.0, mat(0x14204a));
      const knopf = new T.Group(); knopf.position.set(0.75, 1.05, 0.85); g.add(knopf);
      const kn = new T.Mesh(new T.CylinderGeometry(0.34, 0.38, 0.24, 28), mat(0x222222)); kn.rotation.x = Math.PI / 2; knopf.add(kn);
      box(knopf, 0.06, 0.3, 0.05, 0, 0.17, 0.13, mat(0xffffff));
      const warn = mat(0x33aa55, { emissive: 0x33aa55, emissiveIntensity: 0.6 });
      const wl = new T.Mesh(new T.SphereGeometry(0.1, 16, 12), warn); wl.position.set(-1.1, 1.15, 0.8); g.add(wl);
      schild(g, teile[t].name, 0, 2.1, 0);
      return (s, a) => { knopf.rotation.z = 2.3 - 4.6 * s.regler / 100; const w = a.sicherung ? 0xff2020 : 0x33aa55; warn.color.setHex(w); warn.emissive.setHex(w); };
    },
    messgeraet(g, t) {
      box(g, 2.3, 1.9, 0.7, 0, 0.95, 0, mat(t === 'ampere' ? 0x1746d1 : 0xd7263d)); box(g, 2.3, 0.3, 0.9, 0, 0.15, 0.75, mat(0x222222));
      const sk = tafel(384, 256, zeichneSkala);
      const p = new T.Mesh(new T.PlaneGeometry(2.0, 1.33), new T.MeshBasicMaterial({ map: sk.t })); p.position.set(0, 1.08, 0.36); g.add(p);
      schild(g, teile[t].name, 0, 2.25, 0);
      return (s, a) => t === 'ampere' ? sk.neu(bereich.I, a.I, 'mA') : sk.neu(bereich.U, a.U, 'V');
    },
    halter(g) {
      box(g, 3.3, 0.38, 1.1, 0, 0.19, 0, mat(0xf4f6fb));
      const r = new T.Group(), l = new T.Group(); g.add(r); g.add(l); widerstand(r, 1.1); const b = birne(l);
      return (s, a) => { r.visible = s.prueffling === 'R'; l.visible = s.prueffling === 'L'; b.hell(l.visible ? Math.min(1, a.P / 1.2) : 0); };
    },
    // Messdraht über einem Lineal, 0 bis 100 cm. Der Schieber verbindet den Draht mit der Kupferschiene zur rechten Buchse.
    draht(g, t) {
      box(g, 10.6, 0.38, 1.2, 0, 0.19, 0, mat(0xf4f6fb));
      const { t: skala, neu } = tafel(2048, 96, (k, w, h) => {
        k.fillStyle = '#ffd84d'; k.fillRect(0, 0, w, h); k.fillStyle = '#1a1a1a'; k.font = 'bold 46px Arial'; k.textAlign = 'center';
        for (let i = 0; i <= 100; i++) { const x = 48 + i * (w - 96) / 100, l = i % 10 ? i % 5 ? 14 : 24 : 34; k.fillRect(x - 2, 0, i % 10 ? 3 : 5, l); if (i % 10 === 0) k.fillText(i, x, 82); }
      });
      neu();
      const lineal = new T.Mesh(new T.PlaneGeometry(DRAHT * 2048 / 1952, 0.46), new T.MeshBasicMaterial({ map: skala })); lineal.rotation.x = -Math.PI / 2; lineal.position.set(0, 0.386, 0.3); g.add(lineal);
      const stab = (r, y, z, m) => { const o = new T.Mesh(new T.CylinderGeometry(r, r, 1, 14), m); o.rotation.z = Math.PI / 2; o.position.set(0, y, z); g.add(o); return o; };
      const lege = (o, von, bis) => { o.scale.y = Math.max(0.001, bis - von); o.position.x = (von + bis) / 2; };
      const an = stab(0.035, 0.6, 0, mat(0xc01530, { emissive: 0xc01530, emissiveIntensity: 0.35 })), aus = stab(0.022, 0.6, 0, mat(0x8d959e));
      const schiene = stab(0.06, 0.6, -0.36, mat(0xc8682e, { metalness: 0.3, roughness: 0.35 })), rechts = DRAHT / 2;
      lege(schiene, -rechts, 4.95); for (const x of [-rechts, rechts]) { box(g, 0.08, 0.3, 0.16, x, 0.5, 0, messing()); box(g, 0.08, 0.3, 0.16, x, 0.5, -0.36, messing()); }
      box(g, 0.5, 0.05, 0.05, -4.68, 0.5, 0, messing());
      const reiter = new T.Group(); g.add(reiter); box(reiter, 0.16, 0.2, 0.62, 0, 0.66, -0.18, mat(0x14204a)); box(reiter, 0.05, 0.03, 0.5, 0, 0.4, 0.26, mat(0xc01530));
      const kopf = new T.Mesh(new T.CylinderGeometry(0.16, 0.2, 0.26, 20), mat(0x1746d1)); kopf.position.set(0, 0.88, -0.18); reiter.add(kopf);
      schieber = new T.Mesh(new T.SphereGeometry(0.55, 10, 8), new T.MeshBasicMaterial({ visible: false })); schieber.position.set(0, 0.75, -0.1); reiter.add(schieber);
      schild(g, teile[t].name, 0, 1.5, -0.3);
      return s => { const x = -rechts + DRAHT * s.laenge / 100; reiter.position.x = x; lege(an, -rechts, x); lege(aus, x, rechts); };
    },
    schalter(g, t) {
      box(g, 2.6, 0.38, 1.1, 0, 0.19, 0, mat(0xf4f6fb));
      const h = new T.Group(); h.position.set(-0.4, 0.45, 0); g.add(h); box(h, 0.95, 0.09, 0.2, 0.42, 0, 0, messing());
      schild(g, teile[t].name, 0, 1.35, 0);
      return s => { h.rotation.z = (s.schalter ? s.schalter[t] : s.schalterZu) ? 0 : 0.6; };
    },
    wechsel(g, t) {
      box(g, 2.6, 0.38, 1.5, 0, 0.19, 0, mat(0xf4f6fb));
      const h = new T.Group(); h.position.set(-0.45, 0.45, 0); g.add(h); box(h, 1.0, 0.09, 0.18, 0.5, 0, 0, messing());
      schild(g, teile[t].name, 0, 1.35, 0);
      return s => { h.rotation.y = s.schalter[t] ? -0.34 : 0.34; };
    },
    zusatz(g, t) { box(g, 2.6, 0.38, 1.1, 0, 0.19, 0, mat(0xf4f6fb)); widerstand(g, 1.0); schild(g, teile[t].name, 0, 1.4, 0); },
    batterie(g, t) {
      box(g, 2.2, 1.6, 0.8, 0, 0.8, -0.1, mat(0xd7263d)); box(g, 2.22, 0.5, 0.82, 0, 1.0, -0.1, mat(0xf4f6fb)); box(g, 2.2, 0.38, 0.9, 0, 0.19, 0.75, mat(0x222222));
      schild(g, '4,5 V', 0, 1.0, 0.62, 0.4, '#14204a', '#f4f6fb'); schild(g, teile[t].name, 0, 2.0, 0);
    },
    lampe(g, t) {
      box(g, 2.6, 0.38, 1.1, 0, 0.19, 0, mat(0xf4f6fb)); const b = birne(g); schild(g, teile[t].name, 0, 1.85, 0);
      return (s, a) => { const raus = !!s.entfernt[t]; b.hell(raus ? 0 : a.hell[t] || 0); b.kopf.position.set(0, raus ? 0.05 : 0, raus ? 1.15 : 0); b.kopf.rotation.x = raus ? 1.35 : 0; };
    },
    probe(g, t) {
      box(g, 3.8, 0.38, 1.1, 0, 0.19, 0, mat(0xf4f6fb)); for (const s of [-1, 1]) box(g, 0.12, 0.42, 0.36, s * 0.78, 0.55, 0, messing());
      const m = stoffe.map(k => { const x = stoffModell(k); x.g.position.y = 0.88; g.add(x.g); return [k, x]; }); schild(g, teile[t].name, 0, 2.0, 0);
      return (s, a) => { for (const [k, x] of m) { x.g.visible = a.stoff === k; if (x.g.visible) x.neu?.(a); } };
    },
  };
  // Proben als erkennbare Gegenstände, Länge 2 entlang x
  const rohr = (g, r1, r2, l, x, m, n = 24) => { const o = new T.Mesh(new T.CylinderGeometry(r1, r2, l, n), m); o.rotation.z = -Math.PI / 2; o.position.x = x; g.add(o); return o; };
  const GEGENSTAND = {
    schluessel(g) { const m = mat(0xd0a63a, { metalness: 0.35, roughness: 0.35 }), r = new T.Mesh(new T.TorusGeometry(0.17, 0.05, 10, 28), m); r.position.x = -0.32; g.add(r); rohr(g, 0.045, 0.045, 0.62, 0.14, m); box(g, 0.07, 0.18, 0.05, 0.3, -0.1, 0, m); box(g, 0.07, 0.14, 0.05, 0.42, -0.08, 0, m); },
    muenze(g) { const o = new T.Mesh(new T.CylinderGeometry(0.27, 0.27, 0.06, 36), mat(0xd9b04a, { metalness: 0.35, roughness: 0.35 })); o.rotation.x = Math.PI / 2; g.add(o); const i = new T.Mesh(new T.CylinderGeometry(0.19, 0.19, 0.07, 36), mat(0xc9ced6, { metalness: 0.35 })); i.rotation.x = Math.PI / 2; g.add(i); },
    radiergummi(g) { box(g, 0.42, 0.24, 0.26, -0.18, 0, 0, mat(0xe2566a)); box(g, 0.32, 0.24, 0.26, 0.19, 0, 0, mat(0x3f6fd1)); },
    korken(g) { rohr(g, 0.17, 0.2, 0.55, 0, mat(0xc79a68, { roughness: 1 })); for (let i = 0; i < 9; i++) box(g, 0.05, 0.03, 0.03, -0.22 + i * 0.055, 0.13 + i % 3 * 0.02, 0.13 - i % 4 * 0.05, mat(0x8a6238)); },
  };
  const STOFFBAU = {
    kupfer(g) {
      const p = [[-1, 0, 0], [-0.6, 0, 0]]; for (let i = 0; i <= 60; i++) { const w = i / 60 * 10 * Math.PI; p.push([-0.5 + i / 60, 0.2 * Math.sin(w), 0.2 * Math.cos(w)]); } p.push([0.6, 0, 0], [1, 0, 0]);
      g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p.map(q => new T.Vector3(...q))), 260, 0.045, 8), mat(0xc8682e, { metalness: 0.3, roughness: 0.35 })));
    },
    eisen(g) { const m = mat(0x8d959e, { metalness: 0.35, roughness: 0.4 }); rohr(g, 0.075, 0.075, 1.6, -0.12, m); rohr(g, 0.21, 0.21, 0.07, -0.95, m); rohr(g, 0, 0.075, 0.36, 0.86, m); },
    alu(g) {
      const f = new T.PlaneGeometry(2, 0.75, 18, 7), v = f.attributes.position;
      for (let i = 0; i < v.count; i++) v.setZ(i, 0.075 * Math.sin(i * 12.9898) + 0.05 * Math.sin(i * 4.1));
      f.computeVertexNormals(); const o = new T.Mesh(f, mat(0xdfe5ec, { metalness: 0.4, roughness: 0.3, flatShading: true, side: T.DoubleSide })); o.rotation.x = -1.0; g.add(o);
    },
    holz(g) {
      const { t, neu } = tafel(256, 128, (k, w, h) => { k.fillStyle = '#c08a4e'; k.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) { k.strokeStyle = i % 3 ? '#a8733b' : '#8a5a2b'; k.lineWidth = 1 + i % 3; k.beginPath(); const x = i * 10; k.moveTo(x, 0); k.bezierCurveTo(x + 8, h / 3, x - 8, h * 2 / 3, x + 3, h); k.stroke(); } });
      neu(); rohr(g, 0.15, 0.15, 2, 0, new T.MeshStandardMaterial({ map: t, roughness: 0.9 })); for (const x of [-1, 1]) for (const r of [0.15, 0.09]) rohr(g, r, r, 0.012, x * (1.001 + (0.15 - r) / 10), mat(r > 0.1 ? 0xe0b67c : 0xb07b42));
    },
    kunststoff(g) {
      const { t, neu } = tafel(1024, 256, (k, w, h) => { k.fillStyle = '#ffd84d'; k.fillRect(0, 0, w, h); k.fillStyle = k.strokeStyle = '#1a1a1a'; k.font = 'bold 64px Arial'; k.textAlign = 'center'; for (let i = 0; i <= 50; i++) { const x = 32 + i * 19.2, l = i % 5 ? 45 : 85; k.lineWidth = i % 5 ? 3 : 6; k.beginPath(); k.moveTo(x, 0); k.lineTo(x, l); k.stroke(); if (i % 10 === 0) k.fillText(i / 5, Math.max(30, Math.min(w - 30, x)), 160); } });
      neu(); const seite = mat(0xe0b52e), o = new T.Mesh(new T.BoxGeometry(2, 0.05, 0.55), [seite, seite, new T.MeshStandardMaterial({ map: t, roughness: 0.4 }), seite, seite, seite]); o.rotation.x = 0.45; g.add(o);
    },
    glas(g) { rohr(g, 0.14, 0.14, 2, 0, new T.MeshStandardMaterial({ color: lin(0x8fd3e8), transparent: true, opacity: 0.45, roughness: 0.05 })); rohr(g, 0.02, 0.02, 1.9, 0, new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 })).position.set(0, 0.09, 0.06); for (const x of [-1, 1]) rohr(g, 0.14, 0.14, 0.02, x, mat(0x5fb5cf)); },
    graphit(g) { rohr(g, 0.17, 0.17, 1.0, 0, mat(0xf2b705), 6); for (const x of [-1, 1]) { const k = rohr(g, 0.06, 0.17, 0.26, x * 0.63, mat(0xe0b67c), 6); if (x < 0) k.rotation.z = Math.PI / 2; } rohr(g, 0.06, 0.06, 2, 0, mat(0x2e3136, { roughness: 0.35 })); },
    kiste(g, k) {
      const { t, neu } = tafel(256, 160, (c, w, h) => { c.fillStyle = '#b98b57'; c.fillRect(0, 0, w, h); c.fillStyle = '#3a2611'; c.font = 'bold 120px Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(k.slice(-1) + '?', w / 2, h / 2 + 6); });
      neu(); const p = mat(0xb98b57), vorn = new T.MeshStandardMaterial({ map: t, roughness: 0.8 });
      const wand = new T.Mesh(new T.BoxGeometry(1.1, 0.56, 0.6), [p, p, mat(0x5b3f1f), p, vorn, p]); wand.position.y = 0.14; g.add(wand);
      const deckel = new T.Group(); g.add(deckel); box(deckel, 1.16, 0.08, 0.66, 0, 0, 0, mat(0xa37745));
      for (const x of [-1, 1]) rohr(g, 0.06, 0.06, 0.5, x * 0.78, mat(0xc9ced6, { metalness: 0.35 }));
      const dinge = Object.keys(GEGENSTAND).map(n => { const d = new T.Group(); GEGENSTAND[n](d); d.position.y = 0.66; d.rotation.x = -0.25; g.add(d); return [n, d]; });
      return a => { const offen = !!a.offen?.[k]; deckel.position.set(0, offen ? 0.3 : 0.45, offen ? -0.42 : 0); deckel.rotation.x = offen ? -1.75 : 0; for (const [n, d] of dinge) d.visible = offen && a.inhalt[k] === n; };
    },
  };
  function stoffModell(k) { const g = new T.Group(); return { g, neu: (STOFFBAU[k] || STOFFBAU.kiste)(g, k) }; }
  const gruppen = {}, buchsen = {}, treffer = [], neuern = [];
  for (const t in ORT) {
    const { x, z, b, typ } = ORT[t], g = gruppen[t] = new T.Group(); g.position.set(x, 0, z); szene.add(g);
    const f = BAU[typ](g, t); if (f) neuern.push([t, f]);
    b.forEach((p, i) => {
      const id = teile[t].buchsen[i], rot = i === 0;
      const m = mat(rot ? 0xd7263d : 0x1d3f9e, { emissive: 0x000000 });
      const z = new T.Mesh(new T.CylinderGeometry(0.17, 0.2, 0.24, 20), m); z.position.set(p[0], p[1] + 0.05, p[2]); g.add(z);
      const loch = new T.Mesh(new T.CylinderGeometry(0.08, 0.08, 0.02, 16), mat(0x111111)); loch.position.set(p[0], p[1] + 0.175, p[2]); g.add(loch);
      const h = new T.Mesh(new T.SphereGeometry(0.42, 10, 8), new T.MeshBasicMaterial({ visible: false })); h.position.copy(z.position); h.userData.id = id; g.add(h); treffer.push(h);
      if (ORT[t].vorn) schild(g, rot ? '+' : '–', p[0], p[1] - 0.17, p[2] + (typ === 'netz' ? 0.35 : 0.5), 0.26, '#fff', rot ? '#a5142a' : '#1d3f9e');
      buchsen[id] = { m, pos: new T.Vector3(x + p[0], p[1] + 0.15, ORT[t].z + p[2]) };
    });
  }
  // Vorrat: alle Proben liegen rechts auf dem Tisch und lassen sich antippen
  const vorrat = new T.Group(); szene.add(vorrat); const vorratStuecke = {};
  if (stoffe.length) box(vorrat, 5.7, 0.05, 5.5, 3.75, 0.02, 1.3, mat(0x7d93c9));
  stoffe.forEach((k, i) => {
    const m = stoffModell(k), g = new T.Group(); g.position.set(1.95 + i % 3 * 1.8, 0.24, -0.55 + Math.floor(i / 3) * 1.75); vorrat.add(g);
    m.g.scale.setScalar(0.76); g.add(m.g); schild(g, stoffnamen[k], 0, k.startsWith('kiste') ? 1.05 : 0.62, 0, 0.27);
    const h = new T.Mesh(new T.SphereGeometry(0.72, 10, 8), new T.MeshBasicMaterial({ visible: false })); h.userData.id = 'stoff:' + k; g.add(h); treffer.push(h); vorratStuecke[k] = { g, m, pos: g.position };
  });
  const kabelGruppe = new T.Group(); szene.add(kabelGruppe);

  const mitDraht = Object.values(ORT).some(o => o.typ === 'draht'), VORN = mitDraht ? 1.1 : 0; // der lange Draht liegt vorn und braucht mehr Platz
  const SCHRAEG = mitDraht ? [-0.05, 0.86, 15.5] : [-0.25, 0.95, 14.5];
  let [th, ph, rad] = SCHRAEG, geplant = false, breite = 0, hoehe = 0;
  const ziel = new T.Vector3(0, 0.3, VORN);
  let beendet = false;
  function male() {
    geplant = false; if (beendet) return;
    const f = Math.max(1, 1.45 / (kamera.aspect || 1)), r = rad * f;
    kamera.position.set(ziel.x + r * Math.sin(ph) * Math.sin(th), ziel.y + r * Math.cos(ph), ziel.z + r * Math.sin(ph) * Math.cos(th));
    kamera.lookAt(ziel); renderer.render(szene, kamera);
  }
  const plane = () => { if (!geplant) { geplant = true; requestAnimationFrame(male); } };
  const groesse = new ResizeObserver(() => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h || (w === breite && h === hoehe)) return;
    breite = w; hoehe = h; renderer.setSize(w, h, false); kamera.aspect = w / h; kamera.updateProjectionMatrix(); plane();
  });
  groesse.observe(canvas);
  const zoom = f => { rad = Math.max(4, Math.min(24, rad * f)); plane(); };
  const drehe = (a, b) => { th += a; ph = Math.max(0.08, Math.min(1.45, ph + b)); plane(); };

  const finger = new Map(), strahl = new T.Raycaster(); let weg = 0, abstand = 0, greift = false;
  const ziele = e => { const r = canvas.getBoundingClientRect(); strahl.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), kamera); };
  const hoehe0 = new T.Plane(new T.Vector3(0, 1, 0), -0.75), treffpunkt = new T.Vector3();
  const schiebe = e => { ziele(e); if (strahl.ray.intersectPlane(hoehe0, treffpunkt)) beiSchieber((treffpunkt.x - gruppen.halter.position.x + DRAHT / 2) / DRAHT * 100); };
  const amSchieber = e => { ziele(e); return !!schieber && !!beiSchieber && gruppen.halter.visible && strahl.intersectObject(schieber).length > 0; };
  canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture(e.pointerId); finger.set(e.pointerId, [e.clientX, e.clientY]); if (finger.size === 1) { weg = 0; greift = amSchieber(e); } else { weg = 99; abstand = 0; greift = false; } });
  canvas.addEventListener('pointermove', e => {
    const f = finger.get(e.pointerId); if (!f) return;
    if (greift) { weg = 99; schiebe(e); return; }
    const dx = e.clientX - f[0], dy = e.clientY - f[1]; f[0] = e.clientX; f[1] = e.clientY;
    if (finger.size === 2) {
      const [a, b] = [...finger.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (abstand) zoom(abstand / d); abstand = d;
    } else { weg += Math.abs(dx) + Math.abs(dy); if (weg > 6) drehe(-dx * 0.008, -dy * 0.006); }
  });
  canvas.addEventListener('pointerup', e => {
    finger.delete(e.pointerId); greift = false; if (weg > 6) return;
    ziele(e);
    const t = strahl.intersectObjects(treffer.filter(h => h.parent.visible && (h.parent.parent !== vorrat || vorrat.visible)))[0];
    if (t) beiBuchse(t.object.userData.id);
  });
  canvas.addEventListener('pointercancel', e => { finger.delete(e.pointerId); greift = false; });
  canvas.addEventListener('wheel', e => { e.preventDefault(); zoom(e.deltaY > 0 ? 1.08 : 0.93); }, { passive: false });

  let kabelStand = '';
  return {
    // Grafikspeicher freigeben: Browser erlauben nur wenige 3D-Ansichten gleichzeitig
    beende() { beendet = true; groesse.disconnect(); szene.traverse(o => { o.geometry?.dispose(); for (const m of [o.material].flat()) { m?.map?.dispose(); m?.dispose(); } }); renderer.dispose(); renderer.forceContextLoss(); },
    zoom, drehe,
    blick(art) {
      [th, ph, rad] = { schraeg: SCHRAEG, oben: [0, 0.08, 14.5], vorn: [0, 1.32, 13], probe: [-0.1, 0.95, 5] }[art];
      if (art === 'probe') ziel.set(ORT.probe.x, 0.8, ORT.probe.z);
      else if (vorrat.visible) { ziel.set(0.55, 0.3, 0.2); rad *= 1.13; } else ziel.set(0, 0.3, VORN); // Platz für den Vorrat rechts
      plane();
    },
    bild() { male(); try { return canvas.toDataURL('image/jpeg', 0.8); } catch { return ''; } },
    // Für Tests: Bildschirmposition einer Buchse
    punkt(id) { const v = (buchsen[id] || vorratStuecke[id.slice(6)]).pos.clone().project(kamera), r = canvas.getBoundingClientRect(); return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height]; },
    schieberpunkt() { const v = schieber.getWorldPosition(new T.Vector3()).project(kamera), r = canvas.getBoundingClientRect(); return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height]; },
    zeige(s, a, wahl) {
      for (const t in gruppen) gruppen[t].visible = s.teile.includes(t);
      vorrat.visible = stoffe.length > 0 && s.teile.includes('probe');
      if (vorrat.visible) for (const k in vorratStuecke) { const v = vorratStuecke[k]; v.g.visible = a.vorrat.includes(k) && a.stoff !== k; if (v.g.visible) v.m.neu?.(a); }
      for (const [t, f] of neuern) if (gruppen[t].visible) f(s, a);
      for (const id in buchsen) buchsen[id].m.emissive.setHex(id === wahl ? 0xffc400 : 0);
      const neu = JSON.stringify([s.teile, s.kabel]);
      if (neu !== kabelStand) {
        kabelStand = neu;
        while (kabelGruppe.children.length) { const k = kabelGruppe.children[0]; k.geometry.dispose(); k.material.dispose(); kabelGruppe.remove(k); }
        wege3d(s.teile, s.kabel).forEach(({ punkte, stecker }, i) => {
          const farbe = KABEL[i % KABEL.length], kurve = new T.CatmullRomCurve3(punkte.map(p => new T.Vector3(...p)));
          kabelGruppe.add(new T.Mesh(new T.TubeGeometry(kurve, punkte.length * 2, 0.055, 8), mat(farbe)));
          for (const e of stecker) { const st = new T.Mesh(new T.CylinderGeometry(0.1, 0.1, 0.34, 12), mat(farbe)); st.position.set(e[0], e[1] + 0.18, e[2]); kabelGruppe.add(st); }
        });
      }
      plane();
    },
  };
};
window.KABELFARBEN = KABEL.map(c => '#' + c.toString(16).padStart(6, '0'));
})();
