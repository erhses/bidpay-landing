/* What a merchant sells, one object per business type, in the kit's clay. Each stands on y = 0, faces the camera and is
   about one unit across. They sit on the shop's roof (shop3d.js) and, as stills, on the form's buttons. */
import { T, DARK, ORANGE, WHITE, clay, disc, mesh, softbox } from './kit.js';

const PI = Math.PI;
const ball = r => new T.SphereGeometry(r, 36, 24);
const rod = (r, h) => new T.CylinderGeometry(r, r, h, 28);
/* turn a flat outline into a soft solid */
function solid(shape, depth, b) {
  const g = new T.ExtrudeGeometry(shape, { depth: depth - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 6, curveSegments: 18 });
  g.translate(0, 0, -(depth - 2 * b) / 2); return g;
}

const make = {
  tv(g, o, d, w) {
    g.add(mesh(softbox(1.36, .86, .13, .11, .045), d, 0, .66, 0));
    g.add(mesh(softbox(1.2, .7, .04, .06, .015), o, 0, .66, .06));
    const play = new T.Shape(); play.moveTo(-.1, -.14); play.lineTo(.15, 0); play.lineTo(-.1, .14); play.closePath();
    g.add(mesh(solid(play, .06, .025), w, 0, .66, .1));
    [-1, 1].forEach(s => { const l = mesh(rod(.035, .3), d, s * .36, .13, 0); l.rotation.z = s * .35; g.add(l); });
  },
  phone(g, o, d, w) {
    const p = new T.Group(); p.position.set(-.12, .66, 0); p.rotation.z = .1; g.add(p);
    p.add(mesh(softbox(.66, 1.3, .13, .15, .05), d)); p.add(mesh(softbox(.55, 1.17, .04, .1, .015), o, 0, 0, .06));
    p.add(mesh(softbox(.17, .05, .03, .024, .01), d, 0, .48, .09));
    const c = mesh(softbox(.42, .5, .3, .15, .09), w, .48, .25, .16); g.add(c);
    g.add(mesh(softbox(.29, .02, .305, .009, .004), d, .48, .34, .16));
  },
  shirt(g, o, d, w) {
    const s = new T.Shape();
    s.moveTo(-.36, 0); s.lineTo(.36, 0); s.lineTo(.36, .62); s.lineTo(.56, .5); s.lineTo(.74, .78); s.quadraticCurveTo(.5, 1.06, .2, 1.13);
    s.quadraticCurveTo(0, .92, -.2, 1.13); s.quadraticCurveTo(-.5, 1.06, -.74, .78); s.lineTo(-.56, .5); s.lineTo(-.36, .62); s.closePath();
    g.add(mesh(solid(s, .26, .07), o, 0, .07, 0));
    const collar = mesh(new T.TorusGeometry(.2, .04, 14, 40, PI), w, 0, 1.2, .1); collar.rotation.z = PI; collar.scale.y = .8; g.add(collar);
    g.add(mesh(softbox(.2, .2, .04, .05, .015), w, .17, .74, .14));
  },
  beauty(g, o, d, w) {
    g.add(mesh(softbox(.44, .56, .44, .09, .05), d, -.16, .28, 0));
    g.add(mesh(rod(.165, .2), w, -.16, .64, 0));
    const tip = rod(.13, .52), p = tip.attributes.position;
    for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setY(i, p.getY(i) + p.getX(i) * 1.1);
    tip.computeVertexNormals(); g.add(mesh(tip, o, -.16, .92, 0));
    const pot = mesh(disc(.27, .24, .06), o, .42, .12, .16); g.add(pot); g.add(mesh(disc(.28, .12, .05), w, .42, .29, .16));
  },
  home(g, o, d) {
    g.add(mesh(disc(.58, .56, .12), o, 0, .3, 0)); g.add(mesh(disc(.61, .08, .038), d, 0, .6, 0));
    const lid = mesh(ball(.55), o, 0, .61, 0); lid.scale.y = .32; g.add(lid);
    g.add(mesh(rod(.05, .12), d, 0, .81, 0)); g.add(mesh(ball(.1), d, 0, .9, 0));
    [-1, 1].forEach(s => { const h = mesh(new T.TorusGeometry(.13, .045, 14, 28), d, s * .62, .42, 0); h.rotation.x = PI / 2; g.add(h); });
  },
  sofa(g, o, d, w) {
    g.add(mesh(softbox(1.3, .3, .72, .1, .06), o, 0, .3, .04)); g.add(mesh(softbox(1.3, .74, .26, .14, .08), o, 0, .55, -.28));
    [-1, 1].forEach(s => { g.add(mesh(softbox(.26, .52, .8, .11, .07), o, s * .64, .4, .03)); [-.26, .3].forEach(z => g.add(mesh(rod(.045, .16), d, s * .6, .08, z))); });
    [-1, 1].forEach(s => g.add(mesh(softbox(.49, .15, .56, .07, .05), w, s * .255, .5, .12)));
    const c = mesh(softbox(.36, .36, .14, .09, .05), d, .27, .72, .02); c.rotation.set(-.25, -.1, .2); g.add(c);
  },
  car(g, o, d, w) {
    g.add(mesh(softbox(1.5, .36, .74, .16, .09), o, 0, .38, 0));
    const c = new T.Shape(); c.moveTo(-.5, 0); c.lineTo(.46, 0); c.lineTo(.24, .34); c.quadraticCurveTo(0, .4, -.32, .34); c.closePath();
    g.add(mesh(solid(c, .62, .06), o, -.06, .56, 0));
    const v = new T.Shape(); v.moveTo(-.38, 0); v.lineTo(.32, 0); v.lineTo(.17, .23); v.lineTo(-.26, .23); v.closePath();
    g.add(mesh(solid(v, .67, .02), d, -.06, .61, 0));
    [-.46, .46].forEach(x => [-.32, .32].forEach(z => { const t = mesh(disc(.2, .16, .05), d, x, .2, z); t.rotation.x = PI / 2; g.add(t); const h = mesh(disc(.09, .18, .03), w, x, .2, z); h.rotation.x = PI / 2; g.add(h); }));
    [-.2, .2].forEach(z => g.add(mesh(ball(.065), w, .73, .43, z)));
  },
  /* buuz: three on a plate, each with its pleats gathered at the top */
  food(g, o, d, w) {
    g.add(mesh(disc(.78, .1, .045), o, 0, .05, 0)); g.add(mesh(disc(.62, .04, .018), d, 0, .1, 0));
    const pts = []; for (let i = 0; i <= 22; i++) { const a = i / 22; pts.push(new T.Vector2(a < .92 ? .34 * Math.pow(Math.sin(PI * (.16 + a * .82)), .62) : .34 * .2 * (1 - a) / .08 + .035, a * .44)); }
    pts.unshift(new T.Vector2(0, 0));
    const b = new T.LatheGeometry(pts, 96), p = b.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), up = Math.max(0, (y - .12) / .32), t = Math.atan2(z, x) + up * .55, r = Math.hypot(x, z) * (1 + .1 * up * Math.cos(t * 14)); p.setX(i, Math.cos(t) * r); p.setZ(i, Math.sin(t) * r); }
    b.computeVertexNormals();
    [[-.31, .12], [.33, .16], [.02, -.32]].forEach((q, i) => { const m = mesh(b, w, q[0], .11, q[1]); m.rotation.y = i * 1.3; g.add(m); });
    [[-.31, .12], [.33, .16], [.02, -.32]].forEach(q => g.add(mesh(ball(.036), d, q[0], .545, q[1])));
  },
  service(g, o, d, w) {
    g.add(mesh(disc(.66, .16, .06), d, 0, .08, 0));
    const dome = mesh(new T.SphereGeometry(.56, 48, 24, 0, PI * 2, 0, PI / 2), o, 0, .2, 0); dome.scale.y = .92; g.add(dome);
    g.add(mesh(disc(.6, .09, .04), o, 0, .2, 0)); g.add(mesh(rod(.05, .16), d, 0, .77, 0)); g.add(mesh(disc(.14, .09, .04), w, 0, .87, 0));
  },
  other(g, o, d, w) {
    g.add(mesh(softbox(.96, .68, .8, .08, .05), o, 0, .34, 0)); g.add(mesh(softbox(1.06, .2, .9, .07, .05), o, 0, .74, 0));
    g.add(mesh(softbox(.18, .87, .93, .03, .015), w, 0, .43, 0));
    [-1, 1].forEach(s => { const l = mesh(new T.TorusGeometry(.17, .055, 14, 36), w, s * .17, .98, 0); l.scale.set(1.1, .8, 1); l.rotation.z = s * -.35; g.add(l); }); g.add(mesh(ball(.09), w, 0, .9, 0));
  },
};
export const GOODS = Object.keys(make);

export function good(id) {
  const g = new T.Group(); make[id](g, clay(ORANGE), clay(DARK), clay(WHITE)); return g;
}
