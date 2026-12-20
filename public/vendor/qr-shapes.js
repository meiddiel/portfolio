/*!
 * qr-shapes.js — Rendu SVG de QR codes avec formes personnalisées
 * (corps, cadres des yeux, centres des yeux, dégradés, logo).
 * Dépendance : qrcode-generator (MIT, Kazuhiko Arase) pour la matrice.
 *
 * Usage :
 *   const svg = QRShapes.render("https://exemple.com", {
 *     body: "rounded", eyeFrame: "rounded", eyeBall: "circle",
 *     color: "#000", gradient: { type: "linear", colors: ["#000", "#2f6fed"], rotation: 45 },
 *     eyeFrameColor: "#2f6fed", eyeBallColor: "#2f6fed", background: "#fff",
 *     logo: "data:image/png;base64,...", logoSize: 0.22, size: 1000
 *   });
 *   QRShapes.download(svg, "qr", "png", 1000);
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    let qr;
    try { qr = require("qrcode-generator"); } catch (e) { qr = require("./vendor/qrcode-generator.js"); }
    module.exports = factory(qr);
  }
  else root.QRShapes = factory(root.qrcode);
})(typeof self !== "undefined" ? self : this, function (qrcode) {
  "use strict";

  /* ================= Primitives géométriques ================= */
  const f = (n) => +n.toFixed(3);
  const SQ = ["s", 0];

  // Rectangle avec un traitement par coin : [tl, tr, br, bl], chacun [type, taille]
  // types : s = carré, r = arrondi, c = coupé (biseau), i = concave
  function rect(x, y, w, h, c) {
    const z = c.map((k) => (k[0] === "s" ? 0 : k[1]));
    const turn = (k, ex, ey) => {
      if (k[0] === "r" && k[1]) return `A${f(k[1])},${f(k[1])} 0 0 1 ${f(ex)},${f(ey)}`;
      if (k[0] === "i" && k[1]) return `A${f(k[1])},${f(k[1])} 0 0 0 ${f(ex)},${f(ey)}`;
      return `L${f(ex)},${f(ey)}`;
    };
    return (
      `M${f(x + z[0])},${f(y)}H${f(x + w - z[1])}` + turn(c[1], x + w, y + z[1]) +
      `V${f(y + h - z[2])}` + turn(c[2], x + w - z[2], y + h) +
      `H${f(x + z[3])}` + turn(c[3], x, y + h - z[3]) +
      `V${f(y + z[0])}` + turn(c[0], x + z[0], y) + "Z"
    );
  }
  const circle = (cx, cy, r) =>
    `M${f(cx - r)},${f(cy)}a${f(r)},${f(r)} 0 1 1 ${f(2 * r)},0a${f(r)},${f(r)} 0 1 1 ${f(-2 * r)},0Z`;
  const poly = (pts) => "M" + pts.map((p) => f(p[0]) + "," + f(p[1])).join("L") + "Z";
  const rotSquare = (cx, cy, half, a) => {
    const pts = [];
    for (let i = 0; i < 4; i++) {
      const t = a + Math.PI / 4 + (i * Math.PI) / 2;
      pts.push([cx + Math.cos(t) * half * Math.SQRT2, cy + Math.sin(t) * half * Math.SQRT2]);
    }
    return poly(pts);
  };
  // pseudo-aléatoire déterministe (même QR = même rendu)
  const rnd = (a, b, s = 0) => {
    const v = Math.sin(a * 127.1 + b * 311.7 + s * 74.7) * 43758.5453;
    return v - Math.floor(v);
  };
  const all = (k) => [k, k, k, k];

  /* ================= Formes du corps (modules) ================= */
  // nb = voisins {t, r, b, l} ; coin "libre" = aucun voisin sur ses deux côtés
  const freeC = (nb, k, mask = [1, 1, 1, 1]) => [
    mask[0] && !nb.t && !nb.l ? k : SQ,
    mask[1] && !nb.t && !nb.r ? k : SQ,
    mask[2] && !nb.b && !nb.r ? k : SQ,
    mask[3] && !nb.b && !nb.l ? k : SQ,
  ];
  const cell = (x, y, c) => rect(x, y, 1, 1, c);

  const BODY = [
    { id: "square", label: "Carré", draw: (x, y) => cell(x, y, all(SQ)) },
    { id: "mosaic", label: "Mosaïque", draw: (x, y) => rotSquare(x + 0.5, y + 0.5, 0.42, (rnd(x, y) - 0.5) * 0.5) },
    { id: "dots-small", label: "Petits points", sparse: true, draw: (x, y) => circle(x + 0.5, y + 0.5, 0.41) },
    { id: "dots", label: "Points", draw: (x, y) => circle(x + 0.5, y + 0.5, 0.48) },
    { id: "h-bars", label: "Barres horizontales",
      draw: (x, y, nb) => rect(x, y + 0.1, 1, 0.8, [nb.l ? SQ : ["r", 0.4], nb.r ? SQ : ["r", 0.4], nb.r ? SQ : ["r", 0.4], nb.l ? SQ : ["r", 0.4]]) },
    { id: "v-bars", label: "Barres verticales",
      draw: (x, y, nb) => rect(x + 0.1, y, 0.8, 1, [nb.t ? SQ : ["r", 0.4], nb.t ? SQ : ["r", 0.4], nb.b ? SQ : ["r", 0.4], nb.b ? SQ : ["r", 0.4]]) },
    { id: "rounded", label: "Arrondi", draw: (x, y, nb) => cell(x, y, freeC(nb, ["r", 0.5])) },
    { id: "rounded-soft", label: "Arrondi doux", draw: (x, y, nb) => cell(x, y, freeC(nb, ["r", 0.3])) },
    { id: "liquid", label: "Liquide", fillets: true, draw: (x, y, nb) => cell(x, y, freeC(nb, ["r", 0.5])) },
    { id: "classy", label: "Élégant", draw: (x, y, nb) => cell(x, y, freeC(nb, ["r", 0.5], [1, 0, 1, 0])) },
    { id: "classy-reverse", label: "Élégant inversé", draw: (x, y, nb) => cell(x, y, freeC(nb, ["r", 0.5], [0, 1, 0, 1])) },
    { id: "round-tl", label: "Coin haut-gauche", draw: (x, y, nb) => cell(x, y, freeC(nb, ["r", 0.5], [1, 0, 0, 0])) },
    { id: "round-tr", label: "Coin haut-droit", draw: (x, y, nb) => cell(x, y, freeC(nb, ["r", 0.5], [0, 1, 0, 0])) },
    { id: "round-br", label: "Coin bas-droit", draw: (x, y, nb) => cell(x, y, freeC(nb, ["r", 0.5], [0, 0, 1, 0])) },
    { id: "round-bl", label: "Coin bas-gauche", draw: (x, y, nb) => cell(x, y, freeC(nb, ["r", 0.5], [0, 0, 0, 1])) },
    { id: "cut", label: "Biseauté", draw: (x, y, nb) => cell(x, y, freeC(nb, ["c", 0.35])) },
    { id: "cut-classy", label: "Biseau élégant", draw: (x, y, nb) => cell(x, y, freeC(nb, ["c", 0.5], [1, 0, 1, 0])) },
    { id: "arrow", label: "Flèche", draw: (x, y, nb) => cell(x, y, freeC(nb, ["c", 0.5], [0, 1, 1, 0])) },
    { id: "mixed", label: "Mixte", draw: (x, y, nb) => { const c = freeC(nb, ["r", 0.5], [1, 0, 1, 0]); const d = freeC(nb, ["c", 0.4], [0, 1, 0, 1]); return cell(x, y, [c[0], d[1], c[2], d[3]]); } },
    { id: "pinched", label: "Pincé", draw: (x, y, nb) => cell(x, y, freeC(nb, ["i", 0.3])) },
    { id: "sparkle", label: "Étoiles", sparse: true, draw: (x, y) => { const cx = x + 0.5, cy = y + 0.5, R = 0.64, k = 0.27;
        return `M${cx},${f(cy - R)}Q${f(cx + k)},${f(cy - k)} ${f(cx + R)},${cy}Q${f(cx + k)},${f(cy + k)} ${cx},${f(cy + R)}Q${f(cx - k)},${f(cy + k)} ${f(cx - R)},${cy}Q${f(cx - k)},${f(cy - k)} ${cx},${f(cy - R)}Z`; } },
    { id: "diamond", label: "Losanges", sparse: true, draw: (x, y) => poly([[x + 0.5, y - 0.12], [x + 1.12, y + 0.5], [x + 0.5, y + 1.12], [x - 0.12, y + 0.5]]) },
  ];

  // Congé concave dans une case vide entourée de 2 modules (style "liquide")
  function fillets(m, n, isBody) {
    let d = "";
    const k = 0.5;
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      if (isBody(r, c)) continue;
      const t = isBody(r - 1, c), b = isBody(r + 1, c), l = isBody(r, c - 1), rt = isBody(r, c + 1);
      if (t && l && isBody(r - 1, c - 1)) d += `M${c},${r}H${c + k}A${k},${k} 0 0 0 ${c},${r + k}Z`;
      if (t && rt && isBody(r - 1, c + 1)) d += `M${c + 1},${r}V${r + k}A${k},${k} 0 0 0 ${c + 1 - k},${r}Z`;
      if (b && rt && isBody(r + 1, c + 1)) d += `M${c + 1},${r + 1}H${c + 1 - k}A${k},${k} 0 0 0 ${c + 1},${r + 1 - k}Z`;
      if (b && l && isBody(r + 1, c - 1)) d += `M${c},${r + 1}V${r + 1 - k}A${k},${k} 0 0 0 ${c + k},${r + 1}Z`;
    }
    return d;
  }

  /* ================= Cadres des yeux (7×7) ================= */
  // Chaque forme est dessinée pour l'œil haut-gauche, avec le coin pointu en bas à droite
  // (vers le centre du QR). Les deux autres yeux sont des miroirs, donc pointent aussi vers le centre.
  // ring : forme extérieure 7×7 + forme intérieure 5×5, rendues en evenodd
  const ring = (o, i) => ({ d: rect(0, 0, 7, 7, o) + rect(1, 1, 5, 5, i), evenodd: true });
  const rr = (type, radii) => ring(
    radii.map((r) => (r ? [type, r] : SQ)),
    radii.map((r) => (r ? [type, Math.max(r - (type === "c" ? 0.6 : 1), 0.2)] : SQ))
  );
  const perimeter = (() => { const p = []; for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) if (i === 0 || j === 0 || i === 6 || j === 6) p.push([j, i]); return p; })();
  const ringPath = (step) => { // points le long de l'axe central de l'anneau (carré 0.5→6.5)
    const pts = [];
    for (let t = 0; t < 24; t += step) {
      const s = t % 6, side = Math.floor(t / 6);
      pts.push(side === 0 ? [0.5 + s, 0.5] : side === 1 ? [6.5, 0.5 + s] : side === 2 ? [6.5 - s, 6.5] : [0.5, 6.5 - s]);
    }
    return pts;
  };

  // anneau plein de a à 7-a (extérieur horaire, intérieur antihoraire) : garde des lignes continues pour les scanners
  const core = (a, b) => rect(a, a, 7 - 2 * a, 7 - 2 * a, all(SQ)) + poly([[b, b], [b, 7 - b], [7 - b, 7 - b], [7 - b, b]]);

  const EYE_FRAME = [
    { id: "square", label: "Carré", draw: () => rr("r", [0, 0, 0, 0]) },
    { id: "rounded", label: "Arrondi", draw: () => rr("r", [2, 2, 0, 2]) },
    { id: "leaf", label: "Feuille", draw: () => rr("r", [2.5, 2.5, 0, 2.5]) },
    { id: "corner", label: "Un coin", draw: () => rr("r", [2.5, 0, 0, 0]) },
    { id: "dots", label: "Points", draw: () => ({ d: perimeter.map(([x, y]) => circle(x + 0.5, y + 0.5, 0.55)).join("") }) },
    { id: "bubble", label: "Bulle", draw: () => rr("r", [2.5, 1.5, 0.6, 1.5]) },
    { id: "octagon", label: "Octogone", draw: () => rr("c", [1.6, 1.6, 1.6, 1.6]) },
    { id: "stitched", label: "Cousu", draw: () => ({ d: core(0.25, 0.75) + perimeter.map(([x, y]) => rect(x + 0.06, y + 0.06, 0.88, 0.88, all(SQ))).join("") }) },
    { id: "rough", label: "Brut", draw: () => ({ d: ringPath(0.5).map(([x, y], k) => rotSquare(x, y, 0.5, (rnd(x, y, 3) - 0.5) * 0.6)).join("") }) },
    { id: "scalloped", label: "Festonné", draw: () => ({ d: ringPath(0.5).map(([x, y]) => circle(x, y, 0.55)).join("") }) },
    { id: "beaded", label: "Perlé", draw: () => ({ d: rect(0.12, 0.12, 6.76, 6.76, all(SQ)) + rect(0.88, 0.88, 5.24, 5.24, all(SQ)), evenodd: true, extra: perimeter.map(([x, y]) => circle(x + 0.5, y + 0.5, 0.5)).join("") }) },
    { id: "circle", label: "Cercle", draw: () => ({ d: circle(3.5, 3.5, 3.5) + circle(3.5, 3.5, 2.5), evenodd: true }) },
    { id: "squircle", label: "Très arrondi", draw: () => rr("r", [3, 3, 3, 3]) },
    { id: "skewed", label: "Penché", draw: () => ({ d: poly([[0.7, 0], [7, 0.4], [7, 7], [0, 6.6]]) + poly([[1.6, 1], [6, 1.35], [6, 6], [1, 5.68]]), evenodd: true }) },
    { id: "dashed", label: "Tirets", draw: () => ({ d: core(0.2, 0.8) + perimeter.map(([x, y]) => rotSquare(x + 0.5, y + 0.5, 0.4, (rnd(x, y, 7) - 0.5) * 0.4)).join("") }) },
  ];

  /* ================= Centres des yeux (3×3) ================= */
  const r3 = (c) => rect(0, 0, 3, 3, c);
  const EYE_BALL = [
    { id: "square", label: "Carré", draw: () => r3(all(SQ)) },
    { id: "rounded", label: "Arrondi", draw: () => r3([["r", 0.9], ["r", 0.9], SQ, ["r", 0.9]]) },
    { id: "leaf", label: "Feuille", draw: () => r3([SQ, ["r", 1.3], SQ, ["r", 1.3]]) },
    { id: "corner", label: "Un coin", draw: () => r3([["r", 1.3], SQ, SQ, SQ]) },
    { id: "dots", label: "Grille de points", draw: () => { let d = rect(0.5, 0.5, 2, 2, all(SQ)); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) d += circle(j + 0.5, i + 0.5, 0.6); return d; } },
    { id: "octagon", label: "Biseauté", draw: () => r3([["c", 0.7], ["c", 0.7], SQ, ["c", 0.7]]) },
    { id: "grainy", label: "Granuleux", draw: () => { let d = ""; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) d += rotSquare(j * 0.5 + 0.25, i * 0.5 + 0.25, 0.3, (rnd(i, j, 9) - 0.5) * 0.8); return d; } },
    { id: "stamp", label: "Tampon", draw: () => { let d = r3(all(SQ)); for (let t = 0; t < 12; t++) { const s = (t % 3) + 0.5; const side = Math.floor(t / 3); const [x, y] = side === 0 ? [s, 0] : side === 1 ? [3, s] : side === 2 ? [s, 3] : [0, s]; d += rotSquare(x, y, 0.22, rnd(x, y, 2) * 1.5); } return d; } },
    { id: "clover", label: "Trèfle", draw: () => circle(0.85, 0.85, 0.85) + circle(2.15, 0.85, 0.85) + circle(0.85, 2.15, 0.85) + circle(2.15, 2.15, 0.85) + rect(0.6, 0.6, 1.8, 1.8, all(SQ)) },
    { id: "bubble", label: "Bulle", draw: () => r3([["r", 1.3], ["r", 0.8], ["r", 0.3], ["r", 0.8]]) },
    { id: "v-pills", label: "Pilules verticales", draw: () => rect(0.3, 0.3, 2.4, 2.4, all(SQ)) + [0, 1, 2].map((j) => rect(j, 0, 1, 3, all(["r", 0.5]))).join("") },
    { id: "h-pills", label: "Pilules horizontales", draw: () => rect(0.3, 0.3, 2.4, 2.4, all(SQ)) + [0, 1, 2].map((i) => rect(0, i, 3, 1, all(["r", 0.5]))).join("") },
    { id: "circle", label: "Rond", draw: () => circle(1.5, 1.5, 1.5) },
    { id: "squircle", label: "Très arrondi", draw: () => r3(all(["r", 0.9])) },
    { id: "skewed", label: "Penché", draw: () => poly([[0, 0.25], [2.8, 0], [3, 3], [0.3, 3]]) },
    { id: "diagonal", label: "Diagonale", draw: () => r3([SQ, ["c", 0.9], SQ, ["c", 0.9]]) },
    { id: "pinched", label: "Concave", draw: () => "M0,0Q1.5,0.45 3,0Q2.55,1.5 3,3Q1.5,2.55 0,3Q0.45,1.5 0,0Z" },
    { id: "burst", label: "Éclat", draw: () => { const p = []; for (let k = 0; k < 16; k++) { const a = (k * Math.PI) / 8, R = (k % 2 ? 1.25 : 1.75) * (0.92 + rnd(k, 1, 5) * 0.16); p.push([1.5 + Math.cos(a) * R, 1.5 + Math.sin(a) * R]); } return poly(p); } },
  ];

  /* ================= Motifs d'alignement ================= */
  // Avec les corps clairsemés (petits points, étoiles…), les scanners ne retrouvent plus
  // les motifs d'alignement : on les dessine alors pleins (anneau 5×5 + point central).
  const ALIGN = [[], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50],
    [6, 30, 54], [6, 32, 58], [6, 34, 62], [6, 26, 46, 66], [6, 26, 48, 70], [6, 26, 50, 74], [6, 30, 54, 78], [6, 30, 56, 82],
    [6, 30, 58, 86], [6, 34, 62, 90], [6, 28, 50, 72, 94], [6, 26, 50, 74, 98], [6, 30, 54, 78, 102], [6, 28, 54, 80, 106],
    [6, 32, 58, 84, 110], [6, 30, 58, 86, 114], [6, 34, 62, 90, 118], [6, 26, 50, 74, 98, 122], [6, 30, 54, 78, 102, 126],
    [6, 26, 52, 78, 104, 130], [6, 30, 56, 82, 108, 134], [6, 34, 60, 86, 112, 138], [6, 30, 58, 86, 114, 142],
    [6, 34, 62, 90, 118, 146], [6, 30, 54, 78, 102, 126, 150], [6, 24, 50, 76, 102, 128, 154], [6, 28, 54, 80, 106, 132, 158],
    [6, 32, 58, 84, 110, 136, 162], [6, 26, 54, 82, 110, 138, 166], [6, 30, 58, 86, 114, 142, 170]];
  function alignCenters(n) {
    const pos = ALIGN[(n - 17) / 4 - 1] || [], last = n - 7, out = [];
    for (const r of pos) for (const c of pos)
      if (!((r === 6 && c === 6) || (r === 6 && c === last) || (r === last && c === 6))) out.push([r, c]);
    return out;
  }

  /* ================= Rendu ================= */
  const byId = (list, id) => list.find((s) => s.id === id) || list[0];
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

  function matrix(data, ecl) {
    qrcode.stringToBytes = qrcode.stringToBytesFuncs["UTF-8"];
    const qr = qrcode(0, ecl);
    qr.addData(data, "Byte");
    qr.make();
    const n = qr.getModuleCount();
    return { n, dark: (r, c) => r >= 0 && c >= 0 && r < n && c < n && qr.isDark(r, c) };
  }

  function gradientDef(id, g, n) {
    const stops = g.colors.map((c, i) => `<stop offset="${i / (g.colors.length - 1)}" stop-color="${esc(c)}"/>`).join("");
    if (g.type === "radial")
      return `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${n / 2}" cy="${n / 2}" r="${f(n * 0.7)}">${stops}</radialGradient>`;
    const a = ((g.rotation || 0) * Math.PI) / 180, h = n / 2;
    const dx = Math.cos(a) * h, dy = Math.sin(a) * h;
    return `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${f(h - dx)}" y1="${f(h - dy)}" x2="${f(h + dx)}" y2="${f(h + dy)}">${stops}</linearGradient>`;
  }

  function render(data, o = {}) {
    o = Object.assign({ ecl: "M", margin: 4, size: 1000, body: "square", eyeFrame: "square", eyeBall: "square",
      color: "#000000", background: "#ffffff", logoSize: 0.22 }, o);
    const ecl = o.logo ? "H" : o.ecl; // logo = correction 30 % obligatoire
    const { n, dark } = matrix(data || " ", ecl);
    const uid = "q" + Math.random().toString(36).slice(2, 8);

    const inEye = (r, c) => (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7);
    // zone libérée derrière le logo
    const L = n * o.logoSize, a0 = (n - L) / 2 - 0.5, a1 = (n + L) / 2 + 0.5;
    const inLogo = (r, c) => o.logo && c + 1 > a0 && c < a1 && r + 1 > a0 && r < a1;
    const body = byId(BODY, o.body);
    const aligns = body.sparse ? alignCenters(n).filter(([r, c]) => !inLogo(r, c)) : [];
    const inAlign = (r, c) => aligns.some(([ar, ac]) => Math.abs(r - ar) <= 2 && Math.abs(c - ac) <= 2);
    const isBody = (r, c) => dark(r, c) && !inEye(r, c) && !inLogo(r, c) && !inAlign(r, c);

    let d = "";
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      if (!isBody(r, c)) continue;
      d += body.draw(c, r, { t: isBody(r - 1, c), r: isBody(r, c + 1), b: isBody(r + 1, c), l: isBody(r, c - 1) });
    }
    if (body.fillets) d += fillets(null, n, isBody);
    const alignD = aligns.map(([r, c]) =>
      rect(c - 2, r - 2, 5, 5, all(["r", 1.2])) + rect(c - 1, r - 1, 3, 3, all(["r", 0.6])) + circle(c + 0.5, r + 0.5, 0.6)).join("");

    let defs = "";
    let fill = esc(o.color);
    if (o.gradient && o.gradient.colors && o.gradient.colors.length > 1) {
      defs += gradientDef(uid + "g", o.gradient, n);
      fill = `url(#${uid}g)`;
    }
    const frameFill = o.eyeFrameColor ? esc(o.eyeFrameColor) : fill;
    const ballFill = o.eyeBallColor ? esc(o.eyeBallColor) : fill;

    // Yeux : haut-gauche normal, haut-droit miroir horizontal, bas-gauche miroir vertical
    const fr = byId(EYE_FRAME, o.eyeFrame).draw();
    const ball = byId(EYE_BALL, o.eyeBall).draw();
    const eye = (tf) =>
      `<g transform="${tf}"><path d="${fr.d}" fill="${frameFill}"${fr.evenodd ? ' fill-rule="evenodd"' : ""}/>` +
      (fr.extra ? `<path d="${fr.extra}" fill="${frameFill}"/>` : "") +
      `<path d="${ball}" fill="${ballFill}" transform="translate(2 2)"/></g>`;
    const eyes = eye("") + eye(`translate(${n} 0) scale(-1 1)`) + eye(`translate(0 ${n}) scale(1 -1)`);

    const m = o.margin, vb = n + 2 * m;
    const bg = o.background && o.background !== "transparent" ? `<rect x="${-m}" y="${-m}" width="${vb}" height="${vb}" fill="${esc(o.background)}"/>` : "";
    const logo = o.logo
      ? `<image href="${esc(o.logo)}" x="${f((n - L) / 2)}" y="${f((n - L) / 2)}" width="${f(L)}" height="${f(L)}" preserveAspectRatio="xMidYMid meet"/>`
      : "";

    return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${o.size}" height="${o.size}" viewBox="${-m} ${-m} ${vb} ${vb}">` +
      (defs ? `<defs>${defs}</defs>` : "") + bg + `<path d="${d}" fill="${fill}"/>` +
      (alignD ? `<path d="${alignD}" fill="${fill}" fill-rule="evenodd"/>` : "") + eyes + logo + "</svg>";
  }

  /* ================= Aperçus (vignettes de sélection) ================= */
  const SAMPLE = ["1101101", "1011010", "0110111", "1100100", "1011011", "0010110", "1101101"];
  function previewBody(id, px = 64) {
    const s = byId(BODY, id), n = SAMPLE.length;
    const on = (r, c) => r >= 0 && c >= 0 && r < n && c < n && SAMPLE[r][c] === "1";
    let d = "";
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++)
      if (on(r, c)) d += s.draw(c, r, { t: on(r - 1, c), r: on(r, c + 1), b: on(r + 1, c), l: on(r, c - 1) });
    if (s.fillets) d += fillets(null, n, on);
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="-0.5 -0.5 ${n + 1} ${n + 1}"><path d="${d}"/></svg>`;
  }
  function previewFrame(id, px = 64) {
    const fr = byId(EYE_FRAME, id).draw();
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="-0.6 -0.6 8.2 8.2"><path d="${fr.d}"${fr.evenodd ? ' fill-rule="evenodd"' : ""}/>${fr.extra ? `<path d="${fr.extra}"/>` : ""}</svg>`;
  }
  function previewBall(id, px = 64) {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="-0.4 -0.4 3.8 3.8"><path d="${byId(EYE_BALL, id).draw()}"/></svg>`;
  }

  /* ================= Export ================= */
  function toBlob(svg, format = "png", px = 1000) {
    if (format === "svg") return Promise.resolve(new Blob([svg], { type: "image/svg+xml" }));
    return new Promise((resolve, reject) => {
      const img = new Image();
      const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
      img.onload = () => {
        const cv = document.createElement("canvas");
        cv.width = cv.height = px;
        const ctx = cv.getContext("2d");
        if (format === "jpeg") { ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, px, px); }
        ctx.drawImage(img, 0, 0, px, px);
        URL.revokeObjectURL(url);
        cv.toBlob((b) => (b ? resolve(b) : reject(new Error("export échoué"))), "image/" + format, 0.95);
      };
      img.onerror = reject;
      img.src = url;
    });
  }
  async function download(svg, name = "qr-code", format = "png", px = 1000) {
    const blob = await toBlob(svg, format, px);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${name}.${format === "jpeg" ? "jpg" : format}`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  const list = (L) => L.map(({ id, label }) => ({ id, label }));
  return {
    render, toBlob, download, previewBody, previewFrame, previewBall,
    BODY: list(BODY), EYE_FRAME: list(EYE_FRAME), EYE_BALL: list(EYE_BALL),
  };
});
