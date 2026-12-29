// 3D-Bühne für Versuche aus dem Baukasten: Tisch, Kamera, Plätze zum Aufbauen und ein Werkzeugkasten k für die Modelle.
// Ein Versuch beschreibt seine Modelle in def.szene(k) und liefert dort eine Funktion, die sie an den Zustand z anpasst.
export function baueBuehne(canvas, def, { beiPlatz, beiZiehen }) {
  const T = window.THREE;
  if (!T) return null;
  let renderer;
  try { renderer = new T.WebGLRenderer({ canvas, antialias: true }); } catch { return null; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.outputEncoding = T.sRGBEncoding;
  const szene = new T.Scene(), kamera = new T.PerspectiveCamera(36, 1, 0.1, 200);
  szene.background = new T.Color(0xcfdcf7);
  const himmel = new T.HemisphereLight(0xffffff, 0xd8c8b0, 0.7), sonne = new T.DirectionalLight(0xffffff, 0.65);
  sonne.position.set(-5, 10, 6);
  szene.add(himmel, sonne);

  // ---------- Werkzeugkasten ----------
  const lin = c => new T.Color(c).convertSRGBToLinear();
  const mat = (c, x = {}) => (c?.isMaterial ? c : new T.MeshStandardMaterial({ color: lin(c), roughness: 0.6, ...x, ...(x.emissive !== undefined && { emissive: lin(x.emissive) }) }));
  const setze = (o, [x, y, z] = [0, 0, 0], wohin = szene) => { o.position.set(x, y, z); wohin.add(o); return o; };
  const neuGezeichnet = []; // Tafeln, die mit der richtigen Schrift noch einmal gemalt werden
  const SCHRIFT = '"Atkinson Hyperlegible Next",Arial,sans-serif';
  function leinwand(w, h, malen) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const karte = new T.CanvasTexture(c);
    karte.encoding = T.sRGBEncoding; karte.anisotropy = 4;
    let letzte = [];
    const neu = (...werte) => { letzte = werte; const s = c.getContext('2d'); s.clearRect(0, 0, w, h); malen(s, w, h, ...werte); karte.needsUpdate = true; };
    neuGezeichnet.push(() => neu(...letzte));
    return { karte, neu };
  }
  const plaetze = {}, teile = {}, treffer = [], griffe = [];
  const k = {
    T, szene, mat, SCHRIFT,
    gruppe: (ort, wohin) => setze(new T.Group(), ort, wohin),
    box: (b, h, t, farbe, ort, wohin) => setze(new T.Mesh(new T.BoxGeometry(b, h, t), mat(farbe)), ort, wohin),
    kugel: (r, farbe, ort, wohin) => setze(new T.Mesh(new T.SphereGeometry(r, 32, 24), mat(farbe)), ort, wohin),
    // liegend: 'x' oder 'z', sonst stehend. r2: Radius oben (Kegel: 0)
    zylinder(r, h, farbe, ort, wohin, { liegend, r2 = r, ecken = 32, offen = false } = {}) {
      const o = setze(new T.Mesh(new T.CylinderGeometry(r2, r, h, ecken, 1, offen), mat(farbe)), ort, wohin);
      if (liegend === 'x') o.rotation.z = -Math.PI / 2;
      if (liegend === 'z') o.rotation.x = Math.PI / 2;
      return o;
    },
    ring: (r, dicke, farbe, ort, wohin) => setze(new T.Mesh(new T.TorusGeometry(r, dicke, 12, 48), mat(farbe)), ort, wohin),
    // glatter Schlauch durch Punkte [[x, y, z], …], zum Beispiel ein Kabel
    kabel(punkte, farbe = 0x222222, dicke = 0.055, wohin = szene) {
      const kurve = new T.CatmullRomCurve3(punkte.map(p => new T.Vector3(...p)));
      const o = new T.Mesh(new T.TubeGeometry(kurve, punkte.length * 12, dicke, 8), mat(farbe));
      wohin.add(o);
      return o;
    },
    // gerader Stab oder Lichtstrahl, mit .setze(von, bis) verschiebbar. leuchtet: ohne Schatten in voller Farbe
    strahl(von, bis, farbe = 0xffd400, dicke = 0.03, { leuchtet = true, wohin = szene, deckkraft = 1 } = {}) {
      const m = leuchtet ? new T.MeshBasicMaterial({ color: farbe, transparent: deckkraft < 1, opacity: deckkraft }) : mat(farbe);
      const o = new T.Mesh(new T.CylinderGeometry(dicke, dicke, 1, 10), m), hoch = new T.Vector3(0, 1, 0);
      o.setze = (a, b) => {
        const v = new T.Vector3(...a), w = new T.Vector3(...b), l = v.distanceTo(w);
        o.visible = l > 1e-4;
        if (!o.visible) return o;
        o.scale.y = l;
        o.position.copy(v).add(w).multiplyScalar(0.5);
        o.quaternion.setFromUnitVectors(hoch, w.sub(v).normalize());
        return o;
      };
      wohin.add(o);
      return o.setze(von, bis);
    },
    // Pfeil für Kräfte, Geschwindigkeit, Feldlinien, mit .setze(von, bis)
    pfeil(von, bis, farbe = 0xc01530, dicke = 0.05, wohin = szene) {
      const g = new T.Group(), m = new T.MeshBasicMaterial({ color: farbe }), hoch = new T.Vector3(0, 1, 0);
      const schaft = new T.Mesh(new T.CylinderGeometry(dicke, dicke, 1, 12), m), spitze = new T.Mesh(new T.ConeGeometry(dicke * 2.8, dicke * 7, 16), m);
      g.add(schaft, spitze);
      g.setze = (a, b) => {
        const v = new T.Vector3(...a), w = new T.Vector3(...b), l = v.distanceTo(w);
        g.visible = l > 1e-3;
        if (!g.visible) return g;
        const kopf = Math.min(dicke * 7, l * 0.6);
        spitze.scale.setScalar(kopf / (dicke * 7));
        schaft.scale.y = Math.max(1e-3, l - kopf);
        schaft.position.y = (l - kopf) / 2;
        spitze.position.y = l - kopf / 2;
        g.position.copy(v);
        g.quaternion.setFromUnitVectors(hoch, w.sub(v).normalize());
        return g;
      };
      wohin.add(g);
      return g.setze(von, bis);
    },
    // Fläche, auf die gemalt wird: malen(c, breite, hoehe, …werte), danach .neu(…werte). liegt: flach auf dem Tisch
    tafel(b, h, malen, ort, wohin, { px = 128, liegt = false, durchsichtig = false } = {}) {
      const { karte, neu } = leinwand(Math.min(2048, Math.round(b * px)), Math.min(2048, Math.round(h * px)), malen);
      const o = setze(new T.Mesh(new T.PlaneGeometry(b, h), new T.MeshBasicMaterial({ map: karte, transparent: durchsichtig, side: T.DoubleSide })), ort, wohin);
      if (liegt) o.rotation.x = -Math.PI / 2;
      let stand;
      o.neu = (...werte) => { const jetzt = JSON.stringify(werte); if (jetzt !== stand) { stand = jetzt; neu(...werte); } return o; };
      return o;
    },
    // Beschriftung, die immer zur Kamera schaut, mit .text(neuer Text)
    schild(text, ort, { hoehe = 0.42, farbe = '#fff', grund = '#14204a', wohin = szene } = {}) {
      const { karte, neu } = leinwand(768, 96, (s, w, h, wort) => {
        s.font = `bold 54px ${SCHRIFT}`;
        const b = Math.min(w, s.measureText(wort).width + 50);
        s.fillStyle = grund; s.fillRect((w - b) / 2, 6, b, h - 12);
        s.fillStyle = farbe; s.textAlign = 'center'; s.textBaseline = 'middle'; s.fillText(wort, w / 2, h / 2 + 3, w - 20);
      });
      neu(text);
      const o = setze(new T.Sprite(new T.SpriteMaterial({ map: karte, transparent: true, depthTest: false })), ort, wohin);
      o.scale.set(hoehe * 8, hoehe, 1);
      o.renderOrder = 5;
      let alt = text;
      o.text = wort => { if (wort !== alt) { alt = wort; neu(wort); } return o; };
      return o;
    },
    // Digitales Messgerät, etwa 2 × 1,3 groß, Anzeige mit .zeige('12,3 V')
    messgeraet(name, ort, wohin, farbe = 0x1746d1) {
      const g = k.gruppe(ort, wohin);
      k.box(2.1, 1.3, 0.6, farbe, [0, 0.65, 0], g);
      const feld = k.tafel(1.8, 0.75, (s, w, h, text) => {
        s.fillStyle = '#dfe9d2'; s.fillRect(0, 0, w, h); s.fillStyle = '#10200f'; s.font = `bold 58px ${SCHRIFT}`; s.textAlign = 'center'; s.textBaseline = 'middle'; s.fillText(text, w / 2, h / 2 + 3, w - 16);
      }, [0, 0.75, 0.31], g);
      feld.neu('–');
      k.schild(name, [0, 1.62, 0], { hoehe: 0.34, wohin: g });
      g.zeige = text => { feld.neu(text); };
      return g;
    },
    // Lineal von 0 bis laengeCm, 1 cm = massstab Einheiten, liegt entlang x und beginnt am Ort
    lineal(laengeCm, massstab, ort, wohin, { alle = 10, tiefe = 0.5 } = {}) {
      const l = laengeCm * massstab, o = k.tafel(l + 0.3, tiefe, (s, w, h) => {
        s.fillStyle = '#ffd84d'; s.fillRect(0, 0, w, h); s.fillStyle = '#1a1a1a'; s.font = `bold ${Math.round(h * 0.42)}px ${SCHRIFT}`; s.textAlign = 'center';
        const px = w / (l + 0.3), rand = 0.15 * px, eins = massstab * px > 5 ? 1 : 5;
        for (let i = 0; i <= laengeCm; i += eins) { const x = rand + i * massstab * px, gross = i % alle === 0; s.fillRect(x - 1, 0, gross ? 3 : 2, h * (gross ? 0.4 : i % 5 ? 0.16 : 0.28)); if (gross) s.fillText(i, x, h * 0.88); }
      }, [ort[0] + l / 2, ort[1], ort[2]], wohin, { px: Math.min(160, 2040 / (l + 0.3)), liegt: true });
      return o.neu();
    },
    // Glühlampe mit .hell(0…1)
    lampe(ort, wohin, groesse = 1) {
      const g = k.gruppe(ort, wohin);
      g.scale.setScalar(groesse);
      k.zylinder(0.5, 0.2, 0xf4f6fb, [0, 0.1, 0], g);
      k.zylinder(0.28, 0.4, mat(0xb08d2e, { metalness: 0.6, roughness: 0.35 }), [0, 0.4, 0], g, { r2: 0.24 });
      const glas = mat(0x9fc3e0, { transparent: true, opacity: 0.45, roughness: 0.15, emissive: 0xffc020, emissiveIntensity: 0 });
      k.kugel(0.42, glas, [0, 0.93, 0], g);
      const licht = setze(new T.PointLight(0xffc860, 0, 7), [0, 1.1, 0], g);
      g.hell = h => { glas.emissiveIntensity = h; glas.opacity = 0.45 + h * 0.5; licht.intensity = h * 0.8; };
      return g;
    },
    /** Modell eines Teils aus def.aufbau.teile. Baue es um den Ursprung (steht bei y = 0). Es erscheint an dem Platz, an dem es steckt. */
    teil(id) {
      if (!teile[id]) { teile[id] = new T.Group(); teile[id].visible = false; szene.add(teile[id]); }
      return teile[id];
    },
    /** Ort eines Platzes aus def.aufbau.plaetze. dreh: Drehung um die senkrechte Achse, marke: Größe der gelben Markierung */
    platz(id, ort, { dreh = 0, marke = 1 } = {}) {
      const g = k.gruppe(ort), m = new T.MeshBasicMaterial({ color: 0xffc400, transparent: true, opacity: 0.75 });
      const ring = new T.Mesh(new T.TorusGeometry(0.5 * marke, 0.07, 10, 40), m);
      ring.rotation.x = Math.PI / 2; ring.position.y = 0.05; g.add(ring);
      const name = def.aufbau.plaetze.find(p => p.id === id)?.name[0] || id;
      const schild = k.schild(name, [0, 0.45, 0], { hoehe: 0.34, farbe: '#141a2e', grund: '#ffc400', wohin: g });
      const flaeche = new T.Mesh(new T.CylinderGeometry(0.75 * marke, 0.75 * marke, 1.2 * marke * marke, 12), new T.MeshBasicMaterial({ visible: false }));
      flaeche.position.y = 0.6 * marke * marke; flaeche.userData.platz = id; g.add(flaeche); treffer.push(flaeche);
      plaetze[id] = { ort, dreh, ring, schild, m, g };
    },
    /** objekt lässt sich entlang einer Achse ziehen und stellt damit den Regler ein. wert(position) rechnet um. */
    ziehbar(objekt, regler, { achse = 'x', wert, hoehe = 0.5, radius = 0.7 }) {
      const h = new T.Mesh(new T.SphereGeometry(radius, 10, 8), new T.MeshBasicMaterial({ visible: false }));
      objekt.add(h);
      griffe.push({ h, regler, achse, wert, hoehe });
    },
    tisch(b = 13.4, t = 9.6, farbe = 0xe3bd86) { k.box(b, 0.35, t, farbe, [0, -0.18, 0]); k.box(b - 0.06, 0.5, 0.2, 0xc79a5f, [0, -0.6, t / 2 - 0.13]); },
    // Dunkler Raum, zum Beispiel für Optik. 0: normal, 1: fast dunkel
    dunkel(wie) { himmel.intensity = 0.7 - 0.45 * wie; sonne.intensity = 0.65 - 0.55 * wie; szene.background.set(wie > 0.5 ? 0x232a3d : 0xcfdcf7); },
  };

  // ---------- Kamera ----------
  const BLICK = { schraeg: [-0.25, 0.95, 14.5], oben: [0, 0.08, 14.5], vorn: [0, 1.32, 13], ziel: [0, 0.3, 0], ...def.kamera }; // [Drehung, Neigung, Abstand]
  let [th, ph, rad] = BLICK.schraeg, geplant = false, beendet = false, breite = 0, hoehe = 0;
  const ziel = new T.Vector3(...BLICK.ziel);
  function male() {
    geplant = false;
    if (beendet) return;
    const r = rad * Math.max(1, 1.45 / (kamera.aspect || 1));
    kamera.position.set(ziel.x + r * Math.sin(ph) * Math.sin(th), ziel.y + r * Math.cos(ph), ziel.z + r * Math.sin(ph) * Math.cos(th));
    kamera.lookAt(ziel);
    renderer.render(szene, kamera);
  }
  const plane = () => { if (!geplant) { geplant = true; requestAnimationFrame(male); } };
  const groesse = new ResizeObserver(() => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h || (w === breite && h === hoehe)) return;
    breite = w; hoehe = h;
    renderer.setSize(w, h, false); kamera.aspect = w / h; kamera.updateProjectionMatrix(); plane();
  });
  groesse.observe(canvas);
  const zoom = f => { rad = Math.max(3, Math.min(40, rad * f)); plane(); };
  const drehe = (a, b) => { th += a; ph = Math.max(0.05, Math.min(1.5, ph + b)); plane(); };

  // ---------- Finger und Maus ----------
  const finger = new Map(), sicht = new T.Raycaster(), punkt = new T.Vector3();
  let weg = 0, abstand = 0, griff = null;
  const ziele = e => { const r = canvas.getBoundingClientRect(); sicht.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), kamera); };
  const sichtbar = o => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
  function ziehe(e) {
    ziele(e);
    const ebene = griff.achse === 'y' ? new T.Plane().setFromNormalAndCoplanarPoint(new T.Vector3(Math.sin(th), 0, Math.cos(th)), griff.h.getWorldPosition(new T.Vector3())) : new T.Plane(new T.Vector3(0, 1, 0), -griff.hoehe);
    if (sicht.ray.intersectPlane(ebene, punkt)) beiZiehen(griff.regler, griff.wert(punkt[griff.achse]));
  }
  canvas.addEventListener('pointerdown', e => {
    canvas.setPointerCapture(e.pointerId); finger.set(e.pointerId, [e.clientX, e.clientY]);
    if (finger.size > 1) { weg = 99; abstand = 0; griff = null; return; }
    weg = 0; ziele(e);
    const t = sicht.intersectObjects(griffe.filter(g => sichtbar(g.h.parent)).map(g => g.h))[0];
    griff = t ? griffe.find(g => g.h === t.object) : null;
  });
  canvas.addEventListener('pointermove', e => {
    const f = finger.get(e.pointerId);
    if (!f) return;
    const dx = e.clientX - f[0], dy = e.clientY - f[1];
    f[0] = e.clientX; f[1] = e.clientY;
    if (finger.size === 2) {
      const [a, b] = [...finger.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (abstand) zoom(abstand / d);
      abstand = d;
      return;
    }
    weg += Math.abs(dx) + Math.abs(dy);
    if (weg <= 6) return;
    if (griff) ziehe(e);
    else drehe(-dx * 0.008, -dy * 0.006);
  });
  canvas.addEventListener('pointerup', e => {
    finger.delete(e.pointerId); griff = null;
    if (weg > 6) return;
    ziele(e);
    const t = sicht.intersectObjects(treffer.filter(h => sichtbar(h.parent)))[0];
    if (t) beiPlatz(t.object.userData.platz);
  });
  canvas.addEventListener('pointercancel', e => { finger.delete(e.pointerId); griff = null; });
  canvas.addEventListener('wheel', e => { e.preventDefault(); zoom(e.deltaY > 0 ? 1.08 : 0.93); }, { passive: false });

  const aendere = def.szene(k) || (() => {});
  return {
    // Grafikspeicher freigeben: Browser erlauben nur wenige 3D-Ansichten gleichzeitig
    beende() {
      beendet = true; groesse.disconnect();
      szene.traverse(o => { o.geometry?.dispose(); for (const m of [o.material].flat()) { m?.map?.dispose(); m?.dispose(); } });
      renderer.dispose(); renderer.forceContextLoss();
    },
    zoom, drehe,
    blick(art) { [th, ph, rad] = BLICK[art]; ziel.set(...BLICK.ziel); plane(); },
    bild() { male(); try { return canvas.toDataURL('image/jpeg', 0.8); } catch { return ''; } },
    schriftDa() { for (const f of neuGezeichnet) f(); },
    punkt(id) { const v = new T.Vector3(...plaetze[id].ort); v.y += 0.05; v.project(kamera); const r = canvas.getBoundingClientRect(); return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height]; }, // für Tests
    zeige(z, gewaehlt) {
      for (const id in teile) teile[id].visible = false;
      for (const id in plaetze) {
        const p = plaetze[id], g = teile[z.plaetze[id]];
        p.ring.visible = p.schild.visible = !g;
        p.m.color.setHex(gewaehlt === id ? 0xff7a00 : 0xffc400);
        if (g) { g.visible = true; g.position.set(...p.ort); g.rotation.set(0, p.dreh, 0); }
      }
      aendere(z);
      plane();
    },
  };
}
