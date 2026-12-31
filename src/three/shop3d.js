/* The merchant page's scene: a small clay shop that acts out what the page says and comes to life as the visitor fills
   in the form. The page only says what is true (set({...})); everything here eases toward it.
   Built from kit.js, like every other object on the site; what the shop sells comes from goods.js. */
import { T, C, DARK, DAY, DAY_EXPOSURE, DAY_GLOW, ORANGE, WHITE, canvasTex, clamp, clay, disc, fitFont, ink, markTex, mesh, printed, setFont, setup, shadow, softbox } from './kit.js';
import { GOODS, good } from './goods.js';

const W = 2.5, H = 1.86, D = 1.3, FRONT = D / 2, UPPER = 1.16;
const lerp = (a, b, k) => a + (b - a) * k;
const GLASS = 0xffe3c4, WARM = 0xffb469;

/* a value on a spring; `to` is where it is heading */
function spring(v, k = 90, c = 12) {
  return { v, to: v, s: 0, step(dt) { this.s += ((this.to - this.v) * k - this.s * c) * dt; this.v += this.s * dt; return this.v; } };
}

export default function shopScene(canvas, opt) {
  opt = opt || {};
  setFont(opt.font);
  const { renderer, scene, camera } = setup(canvas, { keep: opt.keep });
  const key = scene.children.find(o => o.isDirectionalLight);
  const rig = new T.Group(); scene.add(rig);
  const state = { view: 'home', good: 'shirt', sign: opt.sign || '', floors: 1, branches: 1, night: false, lights: 3, open: false };

  /* ---- the building ---- */
  const cream = clay(WHITE), dark = clay(DARK), orange = clay(ORANGE);
  const glow = [0, 1, 2].map(() => clay(GLASS, { roughness: .35, emissive: C(WARM), emissiveIntensity: 0 }));   /* window, upstairs, doorway */
  const floor = shadow(6.6, 3.8, .26); floor.position.set(0, .002, .2); rig.add(floor);
  /* the ground they all stand on; it widens as branches arrive */
  const RX = 2.72, RZ = 1.98, ground = mesh(disc(1, .14, .022), clay(0xe6e2d9), .06, .07, .2); ground.scale.set(RX, 1, RZ); rig.add(ground);
  const shop = new T.Group(); shop.position.y = .14; rig.add(shop);
  const add = (parent, geo, mat, x, y, z) => { const m = mesh(geo, mat, x, y, z); parent.add(m); return m; };
  add(shop, softbox(W, H, D, .13, .06), cream, 0, H / 2, 0);
  add(shop, softbox(W + .06, .2, D + .06, .09, .05), dark, 0, .1, 0);
  add(shop, softbox(1.22, .84, .08, .09, .03), dark, -.46, .86, FRONT - .005); add(shop, softbox(1.08, .7, .08, .07, .03), glow[0], -.46, .86, FRONT + .012);
  add(shop, softbox(.045, .7, .05, .02, .012), dark, -.46, .86, FRONT + .045);
  add(shop, softbox(1.38, .1, .26, .045, .03), orange, -.46, .4, FRONT + .09);
  [[-.86, .2], [-.62, .15], [-.3, .22], [-.06, .16]].forEach(([x, h], i) => add(shop, i % 2 ? disc(.075, h, .03) : softbox(.15, h, .12, .035, .025), i % 3 ? (i === 1 ? orange : cream) : dark, x, .455 + h / 2, FRONT + .11));
  /* the doorway glows behind a door hinged on its left */
  add(shop, softbox(.68, 1.13, .06, .08, .02), dark, .74, .61, FRONT - .004); add(shop, softbox(.56, 1.01, .06, .06, .02), glow[2], .74, .59, FRONT + .008);
  const door = new T.Group(); door.position.set(.45, 0, FRONT + .05); shop.add(door);
  add(door, softbox(.58, 1.03, .07, .08, .03), orange, .29, .59, 0); add(door, softbox(.36, .42, .05, .06, .02), glow[0], .29, .79, .02); add(door, new T.SphereGeometry(.04, 20, 14), cream, .48, .5, .06);
  /* awning */
  const n = 7, aw = W + .34, sw = aw / n, run = .6, drop = .32, len = Math.hypot(run, drop), top = H - .1;
  for (let i = 0; i < n; i++) {
    const m = i % 2 ? cream : orange, x = (i - (n - 1) / 2) * sw;
    add(shop, softbox(sw - .006, len + .06, .08, .06, .03), m, x, top - drop / 2, FRONT + run / 2).rotation.x = -Math.atan2(run, drop);
    add(shop, softbox(sw - .006, .34, .07, .16, .03), m, x, top - drop - .09, FRONT + run);
  }
  /* upstairs, which a company gets; the roof rides on top of it */
  const upper = new T.Group(); upper.position.y = H; shop.add(upper);
  add(upper, softbox(W - .1, UPPER, D - .1, .12, .06), cream, 0, UPPER / 2 - .04, 0);
  [-.76, 0, .76].forEach(x => { add(upper, softbox(.5, .46, .08, .07, .025), dark, x, .76, FRONT - .06); add(upper, softbox(.4, .36, .08, .05, .02), glow[1], x, .76, FRONT - .04); });
  const roof = new T.Group(); shop.add(roof);
  add(roof, softbox(W + .14, .17, D + .14, .075, .05), dark, 0, .02, 0);
  /* the sign over the awning, with the shop's name on it */
  const sign = new T.Group(); sign.position.set(0, H + .24, FRONT + .1); shop.add(sign);
  add(sign, softbox(2.06, .5, .13, .15, .05), dark); [-.7, .7].forEach(x => add(sign, softbox(.07, .3, .07, .03, .02), dark, x, -.3, -.03));
  const nameTex = canvasTex(1024, 220), name = printed(1.92, .4125, .1, nameTex); name.position.z = .068; sign.add(name);
  function paint() {
    const c = nameTex.image.getContext('2d'), text = state.sign.trim() || opt.sign || '';
    c.clearRect(0, 0, 1024, 220); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle';
    /* one line if it reads well, else two; what still does not fit ends in an ellipsis */
    const px = () => parseFloat(c.font.split(' ')[1]); fitFont(c, text, 600, 132, 930);
    if (px() >= 84 || !text.includes(' ')) c.fillText(text, 512, 116, 930);
    else {
      const words = text.split(/\s+/), rows = words.slice(1).map((_, n) => [words.slice(0, n + 1).join(' '), words.slice(n + 1).join(' ')]);
      c.font = '600 84px ' + c.font.split('px ')[1]; const wide = q => Math.max(...q.map(x => c.measureText(x).width));
      const best = rows.sort((a, b) => wide(a) - wide(b))[0].map(x => { while (c.measureText(x).width > 930 * 84 / 66) x = x.replace(/…?$/, '').slice(0, -1).trimEnd() + '…'; return x; });
      const size = Math.min(84, 84 * 930 / wide(best)); c.font = '600 ' + size + 'px ' + c.font.split('px ')[1]; best.forEach((x, n) => c.fillText(x, 512, 116 + (n - .5) * size * 1.1));
    }
    nameTex.needsUpdate = true;
  }

  /* ---- the pay stand by the door ---- */
  const stand = new T.Group(); stand.position.set(1.72, .14, FRONT + .34); stand.rotation.y = .1; rig.add(stand);
  add(stand, disc(.25, .08, .035), dark, 0, .04, 0); add(stand, softbox(.09, .6, .09, .04, .03), dark, 0, .34, 0);
  const plate = new T.Group(); plate.position.set(0, .93, .02); plate.rotation.x = -.12; stand.add(plate);
  add(plate, softbox(.7, .88, .1, .12, .04), orange); add(plate, softbox(.56, .56, .03, .06, .012), cream, 0, -.08, .05);
  const code = canvasTex(330, 330, (c, w) => {
    const q = opt.qr || []; if (!q.length) return; const m = w / q.length; c.fillStyle = '#fff';
    q.forEach((row, y) => [...row].forEach((on, x) => { if (on === '1') c.fillRect(Math.floor(x * m), Math.floor(y * m), Math.ceil(m), Math.ceil(m)); }));
  });
  code.magFilter = T.NearestFilter;
  const qr = new T.Mesh(new T.PlaneGeometry(.48, .48), ink(code, 0x16181d)); qr.position.set(0, -.08, .068); plate.add(qr);
  const prints = [name.material]; let mark = null;
  if (opt.logo) { mark = printed(.17, .17, .085, markTex(opt.logo)); mark.position.set(0, .32, .053); plate.add(mark); prints.push(mark.material); }

  /* ---- props for what the page tells: a phone that scans, the shop in the app, sales stacking up ---- */
  const scan = new T.Group(); rig.add(scan);
  add(scan, softbox(.44, .88, .08, .1, .035), dark); add(scan, softbox(.37, .8, .03, .075, .012), cream, 0, 0, .035);
  const finder = printed(.33, .74, .06, canvasTex(330, 740, c => { c.strokeStyle = '#fff'; c.lineWidth = 16; c.lineCap = c.lineJoin = 'round'; [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(([a, b]) => { const x = 165 - a * 105, y = 340 - b * 105; c.beginPath(); c.moveTo(x, y + b * 52); c.lineTo(x, y); c.lineTo(x + a * 52, y); c.stroke(); }); c.fillStyle = '#fff'; c.globalAlpha = .3; c.beginPath(); c.arc(165, 640, 38, 0, 7); c.fill(); }));
  finder.material.color.copy(C(0x16181d)); finder.position.z = .053; scan.add(finder);
  const tick = printed(.2, .2, .1, canvasTex(128, 128, c => { c.strokeStyle = '#fff'; c.lineWidth = 17; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(28, 68); c.lineTo(54, 94); c.lineTo(102, 38); c.stroke(); }));
  const badge = new T.Group(); badge.position.set(0, .03, .07); badge.add(mesh(new T.CylinderGeometry(.17, .17, .05, 40).rotateX(Math.PI / 2), orange)); tick.position.z = .03; badge.add(tick); scan.add(badge);
  const app = new T.Group(); rig.add(app);
  add(app, softbox(1.36, 2.72, .15, .25, .055), dark);
  const listing = canvasTex(620, 1290); const page = printed(1.24, 2.58, .19, listing); page.material.color.set(0xffffff); page.position.z = .08; app.add(page);
  function paintListing() {
    const c = listing.image.getContext('2d'), w = 620, box = (x, y, bw, bh, r, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + bw, y, x + bw, y + bh, r); c.arcTo(x + bw, y + bh, x, y + bh, r); c.arcTo(x, y + bh, x, y, r); c.arcTo(x, y, x + bw, y, r); c.fill(); };
    c.fillStyle = '#f3f4f6'; c.fillRect(0, 0, w, 1290); c.fillStyle = '#f67420'; c.fillRect(0, 0, w, 470);
    c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle';
    /* the shop's awning as its cover */
    for (let i = 0; i < 7; i++) { c.fillStyle = i % 2 ? '#fff' : '#e96710'; c.fillRect(60 + i * 71.5, 150, 71.5, 130); c.beginPath(); c.arc(60 + (i + .5) * 71.5, 280, 35.7, 0, Math.PI); c.fill(); }
    box(40, 390, 540, 250, 40, '#fff'); c.fillStyle = '#16181d'; const t = state.sign.trim() || opt.sign || ''; fitFont(c, t, 600, 58, 470); c.fillText(t, 310, 470);
    box(170, 530, 280, 22, 11, '#d6d9df'); box(215, 572, 190, 22, 11, '#e6e8ec');
    [690, 860, 1030].forEach((y, i) => { box(40, y, 540, 146, 34, '#fff'); box(68, y + 32, 82, 82, 26, i ? '#2a2c33' : '#f67420'); box(182, y + 42, [260, 310, 220][i], 24, 12, '#c9ccd3'); box(182, y + 84, [180, 140, 250][i], 20, 10, '#e2e4e8'); });
    listing.needsUpdate = true;
  }
  const sales = new T.Group(); rig.add(sales); const coin = disc(.27, .1, .035), coins = [];
  [3, 5, 8].forEach((k, s) => { for (let i = 0; i < k; i++) { const m = add(sales, coin, (i + s) % 4 === 3 ? cream : orange, (s - 1) * .62 + Math.sin(i * 7.1 + s) * .014, 0, (s - 1) * .1); m.userData = { y: .05 + i * .105, wait: .08 * i + s * .16 }; coins.push(m); } });

  /* ---- other branches: smaller shops behind, up to four ---- */
  const minis = [[2.5, -.55, -.1], [-2.5, -.2, .24], [3.62, .1, -.22], [-3.6, .42, .4]].map(([x, z, r]) => {
    const g = new T.Group(); g.position.set(x, .13, z); g.rotation.y = r; rig.add(g);
    const lit = clay(GLASS, { emissive: C(WARM), emissiveIntensity: 0 });
    add(g, softbox(1.1, .86, .7, .09, .045), cream, 0, .43, 0); add(g, softbox(1.2, .11, .8, .05, .035), dark, 0, .89, 0); add(g, softbox(.44, .34, .06, .05, .02), lit, -.22, .4, .34); add(g, softbox(.26, .52, .06, .05, .02), orange, .28, .28, .34);
    for (let i = 0; i < 5; i++) add(g, softbox(.236, .3, .06, .07, .025), i % 2 ? cream : orange, (i - 2) * .24, .7, .45).rotation.x = -.7;
    return { g, lit, pop: spring(0, 110, 11) };
  });

  /* ---- festoon lights, switched on last ---- */
  const bulbMat = clay(0xffe9cf, { emissive: C(0xffc27a), emissiveIntensity: 0 }), bulbs = new T.Group(); rig.add(bulbs);
  const wire = []; for (let i = 0; i <= 12; i++) { const k = i / 12, x = lerp(-2.02, 2.2, k), y = 2.5 - Math.sin(Math.PI * k) * .5, z = lerp(1.02, .7, k) + Math.sin(Math.PI * k) * .55; wire.push(new T.Vector3(x, y, z)); if (i && i < 12) add(bulbs, new T.SphereGeometry(.074, 18, 12), bulbMat, x, y - .07, z); }
  /* a soft halo around each bulb after dark */
  const haloMat = new T.SpriteMaterial({ map: canvasTex(64, 64, c => { const g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,190,110,.95)'); g.addColorStop(.3, 'rgba(255,160,70,.35)'); g.addColorStop(1, 'rgba(255,140,50,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); }), transparent: true, depthWrite: false, opacity: 0, blending: T.AdditiveBlending });
  wire.slice(1, 12).forEach(v => { const h = new T.Sprite(haloMat); h.position.set(v.x, v.y - .07, v.z + .02); h.scale.setScalar(.42); bulbs.add(h); });
  add(bulbs, new T.TubeGeometry(new T.CatmullRomCurve3(wire), 40, .012, 6), dark);

  /* ---- lamps: two street lamps, which also hold the festoon, and mushrooms that stay on all night ---- */
  /* profiles run from the bottom up, or the shape comes out inside out */
  const lathe = (pts, seg = 40) => new T.LatheGeometry(pts.map(([x, y]) => new T.Vector2(x, y)), seg);
  const own = { transparent: true, depthWrite: false, opacity: 0, blending: T.AdditiveBlending, map: haloMat.map };
  const streetGlow = new T.SpriteMaterial(own), capGlow = new T.SpriteMaterial(own), streetPool = new T.MeshBasicMaterial(own), capPool = new T.MeshBasicMaterial(own);
  const globeMat = clay(GLASS, { roughness: .35, emissive: C(WARM), emissiveIntensity: 0 }), capMat = clay(ORANGE), stemMat = clay(WHITE, { emissive: C(WARM), emissiveIntensity: 0 });
  /* the warm patch a lamp throws on the ground */
  const pool = (parent, mat, size) => { const m = mesh(new T.PlaneGeometry(size, size), mat, 0, .012, 0); m.rotation.x = -Math.PI / 2; m.renderOrder = 1; parent.add(m); };
  const halo = (parent, mat, size, y) => { const h = new T.Sprite(mat); h.position.y = y; h.scale.setScalar(size); parent.add(h); };
  const street = [[-2.02, 1.02], [2.2, .7]].map(([x, z]) => {
    const g = new T.Group(); g.position.set(x, .14, z); rig.add(g);
    add(g, lathe([[0, 0], [.15, 0], [.17, .03], [.16, .07], [.09, .1], [.065, .16], [.045, .24], [.036, .4], [.032, 2.3], [.05, 2.34], [.1, 2.37], [.11, 2.4], [.09, 2.43], [0, 2.43]]), dark);
    add(g, new T.SphereGeometry(.21, 36, 24), globeMat, 0, 2.6, 0);
    /* a small round hat with a bobble */
    add(g, lathe([[0, 0], [.15, -.012], [.18, -.012], [.19, .01], [.175, .055], [.13, .1], [.07, .125], [0, .13]]), orange, 0, 2.735, 0); add(g, new T.SphereGeometry(.042, 20, 14), cream, 0, 2.885, 0);
    pool(g, streetPool, 1.7); halo(g, streetGlow, 1.15, 2.6); return g;
  });
  const CAP = [[0, .025], [.1, .02], [.22, -.004], [.27, -.008], [.298, .015], [.305, .06], [.292, .135], [.25, .208], [.18, .262], [.09, .292], [0, .3]], dome = lathe(CAP);
  /* a point on the cap, `out` from its middle, and the way it faces there */
  const onCap = (a, out) => { const i = CAP.findIndex(([x], n) => n > 5 && x <= out), [x0, y0] = CAP[i - 1], [x1, y1] = CAP[i], y = lerp(y0, y1, (x0 - out) / (x0 - x1)), l = Math.hypot(y1 - y0, x0 - x1); return [new T.Vector3(Math.sin(a) * out, .36 + y, Math.cos(a) * out), new T.Vector3(Math.sin(a) * (y1 - y0) / l, (x0 - x1) / l, Math.cos(a) * (y1 - y0) / l)]; };
  [[-1.54, .94, 1, .08], [-1.55, 1.46, .6, -.1], [1.27, 1.02, .66, .1]].forEach(([x, z, size, lean]) => {
    const g = new T.Group(); g.position.set(x, .14, z); g.scale.setScalar(size); rig.add(g); const top = new T.Group(); top.rotation.z = lean; g.add(top);
    add(top, lathe([[0, 0], [.13, 0], [.15, .03], [.14, .1], [.1, .2], [.085, .32], [.09, .4], [0, .4]]), stemMat); add(top, dome, capMat, 0, .36, 0);
    /* spots, lying flat on the cap */
    [[.35, .235, .058], [-.75, .2, .046], [1.35, .225, .046], [-.1, .1, .04], [-.25, .29, .034], [2.5, .2, .055], [-2.1, .21, .05]].forEach(([a, out, rad]) => { const [at, face] = onCap(a, out), m = add(top, new T.SphereGeometry(rad, 20, 14), cream, at.x, at.y, at.z); m.scale.z = .3; m.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), face); });
    pool(g, capPool, 1.5); halo(g, capGlow, 1.25, .46);
  });

  /* ---- the shop's cat: naps in the dark, wakes with the first light, hops when the shop opens ---- */
  const cat = new T.Group(); cat.position.set(.82, .14, 1.68); cat.rotation.y = .12; cat.scale.setScalar(1.12); rig.add(cat);
  const body = add(cat, lathe([[0, 0], [.13, 0], [.165, .04], [.17, .1], [.145, .19], [.1, .27], [0, .31]]), cream); body.scale.z = .92;
  [-.065, .065].forEach(x => { const m = add(cat, new T.SphereGeometry(.05, 20, 14), cream, x, .035, .145); m.scale.set(1, .7, 1.15); });
  const collar = add(cat, new T.TorusGeometry(.098, .02, 12, 32), orange, 0, .275, .005); collar.rotation.x = Math.PI / 2;
  const tail = new T.Group(); tail.position.set(.12, .05, -.06); cat.add(tail);
  const curl = new T.CatmullRomCurve3([[0, 0, 0], [.12, .0, .02], [.2, .08, .03], [.2, .2, .02], [.26, .27, .02]].map(q => new T.Vector3(...q))); add(tail, new T.TubeGeometry(curl, 24, .034, 12), cream); add(tail, new T.SphereGeometry(.042, 18, 12), orange, .26, .27, .02);
  const head = new T.Group(); head.position.set(0, .41, .02); cat.add(head); add(head, new T.SphereGeometry(.185, 36, 24), cream).scale.set(1.12, .92, .92);
  [-1, 1].forEach(d => { const e = add(head, new T.ConeGeometry(.075, .13, 24), d > 0 ? orange : cream, d * .125, .165, 0); e.rotation.z = -d * .42; e.scale.z = .6; const cheek = add(head, new T.SphereGeometry(.03, 16, 10), orange, d * .118, -.045, .134); cheek.scale.set(1, .7, .4); });
  const pupil = clay(0x16181d), eyes = [-1, 1].map(d => add(head, new T.SphereGeometry(.023, 16, 12), pupil, d * .07, .0, .162)); add(head, new T.SphereGeometry(.014, 14, 10), orange, 0, -.034, .172).scale.set(1.3, .8, .7);

  /* ---- what it sells, on the roof, larger than life ---- */
  const perch = new T.Group(); roof.add(perch); add(roof, softbox(1.9, .26, 1.08, .1, .05), dark, .05, .2, -.12); const made = {}; let shown = null, drop0 = 1;
  const swap = spring(1, 120, 13), squash = spring(1, 160, 9);
  function show(id) {
    if (!made[id]) { made[id] = good(id); made[id].rotation.y = .1; register(made[id]); }
    if (shown) perch.remove(shown); shown = made[id]; perch.add(shown); drop0 = 1; swap.v = .4; swap.to = 1; swap.s = 0;
  }

  /* ---- coins thrown when the shop opens ---- */
  const party = []; for (let i = 0; i < 18; i++) { const m = add(rig, coin, i % 3 ? orange : cream, 0, -9, 0); m.visible = false; party.push({ m, i }); }
  function celebrate() { party.forEach(({ m, i }) => { const a = i * 2.4; m.visible = true; m.scale.setScalar(1); m.position.set(.74 + Math.cos(a) * .2, .9, 1.62); m.userData = { v: [Math.cos(a) * (1.5 + i % 4 * .6), 5.2 + i % 5 * .7, 1 + Math.abs(Math.sin(a)) * 2], r: [i * .7, i * 1.1], life: -i * .035 }; }); }

  /* ---- light ---- */
  const lamp = new T.PointLight(WARM, 0, 5.5, 1.4); lamp.position.set(-.3, 1.05, FRONT + 1.1); rig.add(lamp);
  const moon = new T.DirectionalLight(0x9db4ff, 0); moon.position.set(5, 6, 2); scene.add(moon);
  const mats = new Set();
  function register(o) { o.traverse(m => { const k = m.material; if (k && k.isMeshPhysicalMaterial && !mats.has(k)) { k.userData.env = k.envMapIntensity; const tone = [ORANGE, DARK].find(h => k.color.getHex() === C(h).getHex()); if (tone) k.userData.tones = [C(tone), C(DAY[tone])]; k.userData.warm = k.color.getHex() === C(ORANGE).getHex(); if (k.userData.warm) k.emissive = C(0xf06a14); mats.add(k); } }); }
  register(rig);

  /* ---- easing between states ---- */
  const E = { day: 1, awake: 1, lit: 0, up: 0, sgn: 0, fest: 0, door: 0, scan: 0, app: 0, sales: 0, x: 0, y: 1.7, h: 4.6, w: 4.9, turn: -.4 };
  const wide = spring(RX, 60, 12), floors = spring(0, 70, 10), pop = { scan: spring(0, 80, 12), app: spring(0, 60, 11) };
  let hop = 9, t = 0, salesT = 0, last = 0, raf = 0, on = false, px = 0, py = 0, tx = 0, ty = 0, size = [1, 1];

  /* where the camera looks: centre, and the height and width that must fit */
  function aim() {
    const tall = state.floors > 1 ? UPPER : 0, more = Math.min(4, state.branches - 1);
    if (state.view === 'qr') return { x: .32, y: 1.62, h: 4.9, w: 6.5, turn: -.52 };
    if (state.view === 'app') return { x: .15, y: 1.58, h: 5.1, w: 6.2, turn: -.3 };
    if (state.view === 'sales') return { x: 0, y: 1.58, h: 5.1, w: 6.2, turn: -.46 };
    return { x: 0, y: 1.64 + tall * .5, h: 5.2 + tall, w: more > 2 ? 9 : more ? 7.3 : 6.2, turn: state.open ? -.3 : -.4 };
  }
  function fit() {
    const r = canvas.getBoundingClientRect(); if (!r.width) return; size = [r.width, r.height];
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); renderer.setSize(r.width, r.height, false); if (!on) draw(0);
  }
  function draw(dt) {
    t += dt; const k = r => dt ? 1 - Math.exp(-dt * r) : 1, a = aim(), night = state.night ? 1 : 0;
    E.day = lerp(E.day, 1 - night, k(2.6));
    E.lit = lerp(E.lit, state.lights > 0 ? 1 : 0, k(5)); E.sgn = lerp(E.sgn, state.lights > 1 ? 1 : 0, k(5)); E.up = lerp(E.up, state.lights > 1 ? 1 : 0, k(3)); E.fest = lerp(E.fest, state.lights > 2 ? 1 : 0, k(4));
    ['x', 'y', 'h', 'w', 'turn'].forEach(p => { E[p] = lerp(E[p], a[p], k(3.2)); });
    E.door = lerp(E.door, state.open ? 1 : 0, k(4));
    const dusk = 1 - E.day;
    /* light: the studio dims to a blue evening, and the shop's own lamps take over */
    renderer.toneMappingExposure = lerp(1.05, DAY_EXPOSURE, E.day);
    mats.forEach(m => { if (m.userData.tones) m.color.copy(m.userData.tones[0]).lerp(m.userData.tones[1], E.day); m.envMapIntensity = m.userData.env * lerp(.15 + .05 * (E.lit + E.sgn + E.fest), 1, E.day); if (m.userData.warm) m.emissiveIntensity = (.27 + .05 * (E.lit + E.sgn + E.fest)) * dusk + DAY_GLOW * E.day; });
    /* unlit windows are dark, not pale */
    [E.lit, E.up, E.fest].forEach((v, i) => glow[i].color.copy(C(0x353945)).lerp(C(GLASS), Math.max(E.day, v))); bulbMat.color.copy(C(0x6b6a6c)).lerp(C(0xffe9cf), Math.max(E.day, E.fest));
    key.intensity = .5 * E.day; moon.intensity = .32 * dusk; lamp.intensity = 1.9 * dusk * E.lit;
    glow[0].emissiveIntensity = .25 * E.day + 1.15 * dusk * E.lit; glow[2].emissiveIntensity = .3 * E.day + 1.2 * dusk * E.fest; glow[1].emissiveIntensity = .2 * E.day + 1.05 * dusk * E.up;
    bulbMat.emissiveIntensity = .35 * E.day + 1.7 * dusk * E.fest; haloMat.opacity = dusk * E.fest;
    /* lamps: the mushrooms are night lights, the street lamps come on with the first answer */
    const hum = 1 + Math.sin(t * 1.7) * .05;
    globeMat.color.copy(C(0x6b6a6c)).lerp(C(GLASS), Math.max(E.day, E.lit)); globeMat.emissiveIntensity = .2 * E.day + 1.35 * dusk * E.lit; streetGlow.opacity = .8 * dusk * E.lit * hum; streetPool.opacity = .42 * dusk * E.lit;
    capMat.emissiveIntensity = .5 * dusk * hum + DAY_GLOW * E.day; stemMat.emissiveIntensity = .7 * dusk * hum; capGlow.opacity = .3 * dusk * hum; capPool.opacity = .5 * dusk * hum;
    prints.forEach(m => m.color.copy(C(WHITE)).multiplyScalar(lerp(.22 + .78 * E.sgn, 1, E.day))); page.material.color.setScalar(1); floor.material.opacity = .26 * E.day;
    /* the building */
    floors.to = state.floors > 1 ? 1 : 0; const f = dt ? floors.step(dt) : (floors.v = floors.to);
    upper.visible = f > .02; upper.scale.set(1, Math.max(.001, f), 1); roof.position.y = H + Math.max(0, f) * (UPPER - .04);
    sign.position.z = FRONT + .1;
    const q = dt ? squash.step(dt) : 1; shop.scale.set(1 + (1 - q) * .5, q, 1 + (1 - q) * .5);
    door.rotation.y = -.72 * E.door;
    /* what it sells drops onto the roof, and the roof gives a little */
    const was = drop0; drop0 = Math.max(0, drop0 - dt * 3.4); if (was > 0 && drop0 === 0) squash.s = -1.1;
    const g = dt ? swap.step(dt) : 1; perch.position.set(.05, .33 + (dt ? drop0 * drop0 * 1.3 : 0), -.1); perch.scale.setScalar(1.12 * g); perch.rotation.y = .12 + Math.sin(t * .7) * .16;
    /* branches, and the ground widening for them */
    wide.to = state.branches > 3 ? 4.45 : state.branches > 1 ? 3.4 : RX; ground.scale.x = dt ? wide.step(dt) : (wide.v = wide.to); floor.scale.x = 6.6 * ground.scale.x / RX;
    minis.forEach((m, i) => { m.pop.to = i < state.branches - 1 ? 1 : 0; const s = dt ? m.pop.step(dt) : (m.pop.v = m.pop.to); m.g.visible = s > .02; m.g.scale.setScalar(Math.max(.001, s)); m.lit.color.copy(C(0x353945)).lerp(C(GLASS), Math.max(E.day, E.lit)); m.lit.emissiveIntensity = .2 * E.day + 1.1 * dusk * E.lit; });
    /* props */
    pop.scan.to = state.view === 'qr' ? 1 : 0; pop.app.to = state.view === 'app' ? 1 : 0;
    /* they arrive with a bounce and leave at once, so that no tiny phone is left hanging in the air */
    const come = p => { if (!dt) return p.v = p.to; if (p.to) return p.step(dt); p.s = 0; return p.v *= Math.exp(-14 * dt); };
    const sc = come(pop.scan), ap = come(pop.app);
    scan.visible = sc > (pop.scan.to ? .02 : .3); scan.scale.setScalar(Math.max(.001, 1.45 * sc)); scan.position.set(2.86, 1.3 + Math.sin(t * 1.6) * .035 - (1 - sc) * .5, .85); scan.rotation.set(-.06, .2 + Math.sin(t * .9) * .05, -.1);
    const ok = clamp((Math.sin(t * 1.25) + .3) * 4); badge.scale.setScalar(Math.max(.001, ok));
    app.visible = ap > (pop.app.to ? .02 : .3); app.scale.setScalar(Math.max(.001, .92 * ap)); app.position.set(2.02, .28 + 1.26 * ap + Math.sin(t * 1.1) * .03, FRONT + .6); app.rotation.set(-.04, .1 + Math.sin(t * .6) * .06, .03);
    street[1].visible = ap < .5; street[1].scale.setScalar(Math.max(.001, 1 - clamp(ap * 2))); stand.visible = ap < .5; stand.scale.setScalar(Math.max(.001, 1 - clamp(ap * 2)));
    salesT = state.view === 'sales' ? salesT + dt : 0; sales.visible = state.view === 'sales'; sales.position.set(-.45, .14, FRONT + .86);
    coins.forEach(c => { const p = clamp((salesT - c.userData.wait - .15) / .4); c.visible = p > 0 || !dt; c.position.y = c.userData.y + (dt ? (1 - p) * (1 - p) * .34 : 0); c.scale.setScalar(dt ? Math.max(.001, Math.min(1, p * 1.6)) : 1); });
    /* the cat: breathes, blinks, swings its tail and follows the pointer */
    E.awake = lerp(E.awake, !state.night || state.lights > 0 ? 1 : 0, k(4)); hop += dt;
    const blink = dt && ((t + 1) % 3.7 < .13 || (t + 1) % 9.1 < .12) ? .12 : 1, jump = hop < 1.5 ? Math.abs(Math.sin(hop * Math.PI * 2)) * (1 - hop / 1.5) : 0;
    eyes.forEach(e => e.scale.set(1, Math.max(.14, Math.min(blink, E.awake) * 1.25), .6)); cat.position.y = .14 + jump * .3; body.scale.y = 1 + Math.sin(t * 2) * .018 + jump * .06;
    head.position.y = lerp(.36, .41, E.awake) + Math.sin(t * 2) * .004; head.rotation.set(lerp(.3, 0, E.awake) + py * .12, px * .5 * E.awake, lerp(.14, Math.sin(t * .6) * .07, E.awake)); tail.rotation.set(0, Math.sin(t * 1.4) * .22 * E.awake, Math.sin(t * 1.4 + .6) * .12 * E.awake);
    bulbs.visible = E.day < .98 || state.open;
    /* coins in the air */
    party.forEach(({ m }) => { if (!m.visible) return; const u = m.userData; u.life += dt; if (u.life < 0) return; u.v[1] -= 9.5 * dt; m.position.x += u.v[0] * dt; m.position.y += u.v[1] * dt; m.position.z += u.v[2] * dt * .5; m.rotation.set(u.r[0] + u.life * 6, 0, u.r[1] + u.life * 4);
      const x = m.position.x - .06, z = m.position.z - .2, on = (x / (ground.scale.x - .25)) ** 2 + (z / (RZ - .25)) ** 2 < 1; if (!on && m.position.y < .1) m.scale.setScalar(Math.max(.001, 1 + (m.position.y - .1) * 1.4));
      if (on && m.position.y < .2 && m.position.y > -.1 && u.v[1] < 0) { m.position.y = .2; u.v[1] *= -.42; u.v[0] *= .6; u.v[2] *= .6; if (Math.abs(u.v[1]) < .5) { u.v[1] = 0; m.rotation.set(0, 0, 0); } } if (u.life > 3.4) { m.scale.setScalar(Math.max(.001, 1 - (u.life - 3.4) * 3)); if (u.life > 3.8) { m.visible = false; m.scale.setScalar(1); } } });
    /* turn, sway, pointer */
    px += (tx - px) * k(3); py += (ty - py) * k(3); rig.rotation.y = E.turn + px * .22 + Math.sin(t * .45) * .035;
    const c = new T.Vector3(E.x, E.y, 0).applyAxisAngle(new T.Vector3(0, 1, 0), E.turn), as = size[0] / size[1], dist = Math.max(E.h, E.w / as) / (2 * Math.tan(Math.PI / 12)) + .6;
    const dir = new T.Vector3(0, .24 + py * .05, 1).normalize(); camera.aspect = as; camera.position.copy(c).addScaledVector(dir, dist); camera.lookAt(c); camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  }
  function loop(now) { raf = requestAnimationFrame(loop); const dt = Math.min(.033, (now - last) / 1000 || 0); last = now; draw(dt || .001); }

  const api = {
    /* any of: view 'home' | 'qr' | 'app' | 'sales'; good; sign; floors 1-2; branches; night; lights 0-3; open */
    set(next) {
      const old = Object.assign({}, state); Object.assign(state, next);
      if (state.good !== old.good && GOODS.includes(state.good)) show(state.good);
      if (state.sign !== old.sign) { paint(); paintListing(); if (state.sign.length !== old.sign.length) sign.scale.setScalar(1); }
      if (state.open && !old.open) { celebrate(); hop = 0; }
      if (state.floors !== old.floors) squash.s = -.8;
      if (!on) draw(0);
    },
    start() { if (on) return; on = true; last = performance.now(); raf = requestAnimationFrame(loop); },
    stop() { on = false; cancelAnimationFrame(raf); },
    /* pointer position over the scene, each axis from -1 to 1 */
    point(x, y) { tx = x; ty = y; },
    /* one settled frame, for the still image */
    pose(next) { api.stop(); Object.assign(state, next); show(state.good); drop0 = 0; paint(); paintListing(); fit(); draw(0); },
    fit,
    dispose() { api.stop(); window.removeEventListener('resize', fit); renderer.dispose(); },
  };
  show(state.good); paint(); paintListing(); fit(); window.addEventListener('resize', fit); draw(0);
  return api;
}
