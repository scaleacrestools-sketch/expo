// 3D concept-room builder for the Ellington 86 prototype panoramas.
// Camera sits at the origin at eye height; "front" is -Z; +X is to the right.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

export const EYE = 1.55;
export const TIMES = ["morning", "afternoon", "sunset", "evening"];
const SKY = {
  morning: { top: "#8fb7e6", mid: "#cfe0f2", low: "#f6e7d4", sun: "#fff1dc", sunI: 2.4, amb: 0.75, lamp: 0.25, dir: [0.9, 0.55, -0.35] },
  afternoon: { top: "#6ea4e0", mid: "#b9d6f2", low: "#eef3f6", sun: "#fff7ea", sunI: 3.0, amb: 0.85, lamp: 0.2, dir: [0.7, 0.9, -0.2] },
  sunset: { top: "#5a6fa8", mid: "#f0a070", low: "#ffd09a", sun: "#ff9a55", sunI: 2.6, amb: 0.5, lamp: 0.7, dir: [1, 0.22, -0.25] },
  evening: { top: "#0a1230", mid: "#1c2a52", low: "#3a3f66", sun: "#6a7cc0", sunI: 0.25, amb: 0.3, lamp: 1.5, dir: [0.6, 0.5, -0.3] },
};

function canvasTex(w, h, draw, repeat) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  return t;
}
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const noise = (g, w, h, n, a, dark = true) => { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${dark ? "0,0,0" : "255,255,255"},${rnd() * a})`; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2, 1 + rnd() * 2); } };

export const TEX = {
  marble: (rx = 3, ry = 3) => canvasTex(1024, 1024, (g, w, h) => {
    g.fillStyle = "#dccfb9"; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) { g.strokeStyle = `rgba(150,128,100,${0.06 + rnd() * 0.12})`; g.lineWidth = 0.6 + rnd() * 2.5; g.beginPath(); let x = rnd() * w, y = rnd() * h; g.moveTo(x, y); for (let k = 0; k < 9; k++) { x += (rnd() - 0.3) * 190; y += (rnd() - 0.5) * 130; g.lineTo(x, y); } g.stroke(); }
    noise(g, w, h, 5000, 0.04); g.strokeStyle = "rgba(120,105,85,.35)"; g.lineWidth = 2; g.strokeRect(1, 1, w - 2, h - 2);
  }, [rx, ry]),
  travertine: (rx = 2, ry = 1) => canvasTex(1024, 1024, (g, w, h) => {
    g.fillStyle = "#d9c7a8"; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 1 + rnd() * 3) { g.fillStyle = `rgba(${rnd() > 0.5 ? "120,95,60" : "255,245,225"},${rnd() * 0.16})`; g.fillRect(0, y, w, 1 + rnd() * 2); }
    noise(g, w, h, 3000, 0.05); g.strokeStyle = "rgba(90,70,45,.45)"; g.lineWidth = 3; g.strokeRect(0, 0, w, h);
  }, [rx, ry]),
  slats: (rx = 6) => canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = "#6b4a2c"; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 64) { const gr = g.createLinearGradient(x, 0, x + 64, 0); gr.addColorStop(0, "#3a2614"); gr.addColorStop(0.18, "#9a7044"); gr.addColorStop(0.8, "#7c5630"); gr.addColorStop(1, "#2c1c0e"); g.fillStyle = gr; g.fillRect(x, 0, 64, h); }
    noise(g, w, h, 2500, 0.08);
  }, [rx, 1]),
  walnut: (rx = 1, ry = 1) => canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = "#5a3d24"; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 1 + rnd() * 4) { g.fillStyle = `rgba(${rnd() > 0.5 ? "30,18,8" : "160,115,70"},${rnd() * 0.22})`; g.fillRect(x, 0, 1 + rnd() * 3, h); }
  }, [rx, ry]),
  carpet: (r = 6) => canvasTex(512, 512, (g, w, h) => { g.fillStyle = "#4a4d50"; g.fillRect(0, 0, w, h); noise(g, w, h, 30000, 0.25); noise(g, w, h, 12000, 0.1, false); }, [r, r]),
  deck: (r = 5) => canvasTex(512, 512, (g, w, h) => { g.fillStyle = "#6f6a63"; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 64) { g.fillStyle = "rgba(0,0,0,.35)"; g.fillRect(0, y, w, 3); } noise(g, w, h, 9000, 0.12); }, [1, r]),
  plaster: () => canvasTex(256, 256, (g, w, h) => { g.fillStyle = "#efe7da"; g.fillRect(0, 0, w, h); noise(g, w, h, 2500, 0.03); }, [4, 4]),
  panel: (rx = 4) => canvasTex(512, 512, (g, w, h) => { g.fillStyle = "#d8c6ab"; g.fillRect(0, 0, w, h); noise(g, w, h, 5000, 0.04); g.fillStyle = "rgba(70,50,30,.5)"; g.fillRect(0, 0, 4, h); }, [rx, 1]),
  tile: (r = 4) => canvasTex(512, 512, (g, w, h) => { g.fillStyle = "#cfc6b8"; g.fillRect(0, 0, w, h); for (let i = 0; i < 10; i++) { g.strokeStyle = `rgba(120,110,95,${rnd() * 0.15})`; g.lineWidth = 1 + rnd() * 2; g.beginPath(); g.moveTo(rnd() * w, 0); g.bezierCurveTo(rnd() * w, h / 3, rnd() * w, h * 0.66, rnd() * w, h); g.stroke(); } g.strokeStyle = "rgba(90,80,70,.6)"; g.lineWidth = 3; g.strokeRect(0, 0, w, h); }, [r, r]),
  fabric: (hex) => canvasTex(256, 256, (g, w, h) => { g.fillStyle = hex; g.fillRect(0, 0, w, h); noise(g, w, h, 9000, 0.1); noise(g, w, h, 5000, 0.07, false); }, [3, 3]),
  portal: () => canvasTex(512, 1024, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#3a2a1a"); gr.addColorStop(0.55, "#8a6a44"); gr.addColorStop(1, "#b99a70"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = "#e9d2a6"; g.beginPath(); g.moveTo(w * 0.3, h * 0.2); g.lineTo(w * 0.7, h * 0.2); g.lineTo(w * 0.7, h * 0.8); g.lineTo(w * 0.3, h * 0.8); g.fill();
    g.fillStyle = "#caa873"; g.beginPath(); g.moveTo(0, h); g.lineTo(w * 0.3, h * 0.8); g.lineTo(w * 0.7, h * 0.8); g.lineTo(w, h); g.fill();
    g.fillStyle = "rgba(40,26,14,.55)"; g.beginPath(); g.moveTo(0, 0); g.lineTo(w * 0.3, h * 0.2); g.lineTo(w * 0.3, h * 0.8); g.lineTo(0, h); g.fill(); g.beginPath(); g.moveTo(w, 0); g.lineTo(w * 0.7, h * 0.2); g.lineTo(w * 0.7, h * 0.8); g.lineTo(w, h); g.fill();
    g.filter = "blur(6px)"; g.drawImage(g.canvas, 0, 0);
  }),
  art: (i) => canvasTex(256, 320, (g, w, h) => { g.fillStyle = "#efe6d6"; g.fillRect(0, 0, w, h); const cs = ["#c98a3c", "#3d3a36", "#d9b98c", "#8a5a2c"]; for (let k = 0; k < 5; k++) { g.fillStyle = cs[(k + i) % 4]; g.beginPath(); g.ellipse(60 + rnd() * 140, 70 + rnd() * 180, 20 + rnd() * 50, 30 + rnd() * 60, rnd() * 3, 0, 7); g.fill(); } }),
};

const M = (o) => new THREE.MeshStandardMaterial(o);
export function mats() {
  return {
    marble: M({ map: TEX.marble(4, 4), roughness: 0.42, metalness: 0 }), travertine: M({ map: TEX.travertine(2, 1), roughness: 0.75 }),
    slats: M({ map: TEX.slats(8), roughness: 0.6 }), walnut: M({ map: TEX.walnut(), roughness: 0.45 }), carpet: M({ map: TEX.carpet(), roughness: 1 }),
    deck: M({ map: TEX.deck(), roughness: 0.85 }), plaster: M({ map: TEX.plaster(), roughness: 0.95 }), panel: M({ map: TEX.panel(5), roughness: 0.8 }),
    tile: M({ map: TEX.tile(5), roughness: 0.3 }), cream: M({ map: TEX.fabric("#e6dccb"), roughness: 0.95 }), taupe: M({ map: TEX.fabric("#8a7868"), roughness: 0.95 }),
    charcoal: M({ map: TEX.fabric("#4a4540"), roughness: 0.95 }), white: M({ color: "#f4f1ec", roughness: 0.35 }), dark: M({ color: "#2a2623", roughness: 0.5 }),
    brass: M({ color: "#b8935a", roughness: 0.3, metalness: 0.9 }), steel: M({ color: "#9a9a98", roughness: 0.3, metalness: 0.9 }), stone: M({ color: "#d6cdbf", roughness: 0.25 }),
    mirror: M({ color: "#ffffff", roughness: 0.03, metalness: 1 }), glass: M({ color: "#cfe0e6", roughness: 0.05, metalness: 0, transparent: true, opacity: 0.22 }),
    linen: M({ map: TEX.fabric("#f1ece4"), roughness: 1 }), green: M({ color: "#5d7048", roughness: 0.9 }),
  };
}

export function build(cfg, time, loader) {
  seed = 7; const S = SKY[time]; const m = mats(); const scene = new THREE.Scene(); const hot = [];
  const add = (mesh, cast = true, recv = true) => { mesh.castShadow = cast; mesh.receiveShadow = recv; scene.add(mesh); return mesh; };
  const box = (w, h, d, mat, x, y, z, r = 0.03) => add(new THREE.Mesh(r ? new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)) : new THREE.BoxGeometry(w, h, d), mat)).translateX(x).translateY(y - EYE).translateZ(z);
  const Y = (y) => y - EYE; const { x0, x1, z0, z1, h } = cfg.box; const W = x1 - x0, D = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  // sky dome
  const sky = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { a: { value: new THREE.Color(S.top) }, b: { value: new THREE.Color(S.mid) }, c: { value: new THREE.Color(S.low) } }, vertexShader: "varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "uniform vec3 a,b,c;varying vec3 p;void main(){float t=normalize(p).y;vec3 col=t>0.?mix(b,a,smoothstep(0.,.7,t)):mix(b,c,smoothstep(0.,-.25,t));gl_FragColor=vec4(col,1.);}" }));
  scene.add(sky);
  const plane = (w, hh, mat, pos, rot, rep) => { const mm = mat.clone(); if (rep && mm.map) { mm.map = mm.map.clone(); mm.map.repeat.set(rep[0], rep[1]); mm.map.needsUpdate = true; } const p = new THREE.Mesh(new THREE.PlaneGeometry(w, hh), mm); p.position.set(pos[0], pos[1], pos[2]); p.rotation.set(rot[0], rot[1], rot[2]); p.receiveShadow = true; scene.add(p); return p; };
  if (!cfg.outdoor) {
    plane(W, D, m[cfg.floor], [cx, Y(0), cz], [-Math.PI / 2, 0, 0], [W / 1.2, D / 1.2]);
    plane(W, D, m.plaster, [cx, Y(h), cz], [Math.PI / 2, 0, 0]);
    const walls = { front: [W, [cx, Y(h / 2), z0], [0, 0, 0]], back: [W, [cx, Y(h / 2), z1], [0, Math.PI, 0]], left: [D, [x0, Y(h / 2), cz], [0, Math.PI / 2, 0]], right: [D, [x1, Y(h / 2), cz], [0, -Math.PI / 2, 0]] };
    for (const k in walls) { const [len, pos, rot] = walls[k]; const wm = cfg.walls[k] || cfg.walls.all; if (wm === "none") continue; plane(len, h, m[wm], pos, rot, wm === "slats" ? [len * 2.2, 1] : wm === "panel" ? [len / 0.9, 1] : wm === "tile" ? [len / 0.8, h / 0.8] : [len / 2.4, h / 1.2]); }
    // cove light strip around ceiling
    const cove = new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffd9a0").multiplyScalar(0.5 + S.lamp * 0.6) });
    for (const [w2, d2, x, z] of [[W - 0.6, 0.06, cx, z0 + 0.25], [W - 0.6, 0.06, cx, z1 - 0.25], [0.06, D - 0.6, x0 + 0.25, cz], [0.06, D - 0.6, x1 - 0.25, cz]]) { const s = new THREE.Mesh(new THREE.BoxGeometry(w2, 0.02, d2), cove); s.position.set(x, Y(h - 0.02), z); scene.add(s); }
  }
  // wall helper: returns position + rotation for something mounted on a wall at offset t (0..1 along wall) 
  const onWall = (wall, t, off = 0.02) => wall === "front" ? { p: [x0 + W * t, z0 + off], ry: 0 } : wall === "back" ? { p: [x1 - W * t, z1 - off], ry: Math.PI } : wall === "left" ? { p: [x0 + off, z1 - D * t], ry: Math.PI / 2 } : { p: [x1 - off, z0 + D * t], ry: -Math.PI / 2 };
  const yawOf = (x, z) => Math.atan2(x, -z) * 180 / Math.PI;
  const api = {
    m, scene, box, Y,
    portal(wall, t, to, label, w = 1.3, ph = 2.5) { const { p, ry } = onWall(wall, t); const g = new THREE.Group(); g.position.set(p[0], Y(0), p[1]); g.rotation.y = ry; scene.add(g);
      const pm = new THREE.Mesh(new THREE.PlaneGeometry(w, ph), new THREE.MeshBasicMaterial({ map: TEX.portal(), color: new THREE.Color(1, 1, 1).multiplyScalar(time === "evening" ? 0.8 : 1) })); pm.position.set(0, ph / 2, 0.01); g.add(pm);
      for (const [fw, fh, fx, fy] of [[0.1, ph + 0.1, -w / 2 - 0.05, ph / 2], [0.1, ph + 0.1, w / 2 + 0.05, ph / 2], [w + 0.2, 0.1, 0, ph + 0.05]]) { const f = new THREE.Mesh(new THREE.BoxGeometry(fw, fh, 0.12), m.walnut); f.position.set(fx, fy, 0.06); g.add(f); }
      hot.push({ to, label, yaw: +yawOf(p[0], p[1]).toFixed(1), pitch: -6 }); },
    window(wall, t0, t1, sill = 0.05, top = null) { top = top ?? h - 0.35; const n = Math.max(2, Math.round((t1 - t0) * (wall === "front" || wall === "back" ? W : D) / 1.5)); const len = (wall === "front" || wall === "back" ? W : D) * (t1 - t0); const { p, ry } = onWall(wall, (t0 + t1) / 2, 0.015); const g = new THREE.Group(); g.position.set(p[0], Y(0), p[1]); g.rotation.y = ry; scene.add(g);
      const pane = new THREE.Mesh(new THREE.PlaneGeometry(len, top - sill), sky.material.clone()); pane.material.side = THREE.FrontSide; pane.material.vertexShader = "varying vec3 p;void main(){p=vec3(0.,position.y*60.+40.,-100.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}"; pane.position.set(0, (sill + top) / 2, 0); g.add(pane);
      for (let i = 0; i <= n; i++) { const mu = new THREE.Mesh(new THREE.BoxGeometry(0.06, top - sill, 0.08), m.dark); mu.position.set(-len / 2 + (len * i) / n, (sill + top) / 2, 0.04); g.add(mu); }
      for (const yy of [sill, top]) { const tr = new THREE.Mesh(new THREE.BoxGeometry(len + 0.06, 0.07, 0.1), m.dark); tr.position.set(0, yy, 0.05); g.add(tr); }
      for (const sx of [-1, 1]) { const cu = new THREE.Mesh(new THREE.PlaneGeometry(0.7, top - sill + 0.2, 14, 1), m.linen.clone()); const pos = cu.geometry.attributes.position; for (let i = 0; i < pos.count; i++) pos.setZ(i, 0.12 + 0.05 * Math.sin(pos.getX(i) * 40)); cu.geometry.computeVertexNormals(); cu.position.set(sx * (len / 2 - 0.3), (sill + top) / 2, 0); cu.castShadow = true; g.add(cu); } },
    art(wall, t, y = 1.6, w = 0.7, hh = 0.9, i = 0) { const { p, ry } = onWall(wall, t, 0.03); const g = new THREE.Group(); g.position.set(p[0], Y(y), p[1]); g.rotation.y = ry; scene.add(g); const f = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, hh + 0.08, 0.04), m.dark); g.add(f); const a = new THREE.Mesh(new THREE.PlaneGeometry(w, hh), new THREE.MeshStandardMaterial({ map: TEX.art(i), roughness: 0.9 })); a.position.z = 0.025; g.add(a); },
    mirror(wall, t, y, w, hh) { const { p, ry } = onWall(wall, t, 0.03); const mm = new THREE.Mesh(new THREE.PlaneGeometry(w, hh), m.mirror); mm.position.set(p[0], Y(y), p[1]); mm.rotation.y = ry; scene.add(mm); const gl = new THREE.Mesh(new THREE.PlaneGeometry(w + 0.1, hh + 0.1), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffe2b0").multiplyScalar(0.6 + S.lamp * 0.4) })); gl.position.set(p[0], Y(y), p[1]); gl.rotation.y = ry; gl.translateZ(-0.01); scene.add(gl); },
    lamp(x, y, z, r = 0.12, power = 1) { const b = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffd8a0").multiplyScalar(0.75 + S.lamp * 0.5) })); b.position.set(x, Y(y), z); scene.add(b); const l = new THREE.PointLight("#ffc98a", (1.2 + S.lamp * 3.2) * power, 9, 1.8); l.position.copy(b.position); scene.add(l); },
    pendant(x, z, y = 2.1, n = 1) { for (let i = 0; i < n; i++) { const xx = x + (i - (n - 1) / 2) * 0.55; const c = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, h - y, 6), m.dark); c.position.set(xx, Y((h + y) / 2), z); scene.add(c); api.lamp(xx, y, z, 0.1, 1 / n); } },
    sofa(x, z, ry = 0, w = 2.4, mat = "cream") { const g = new THREE.Group(); g.position.set(x, Y(0), z); g.rotation.y = ry; scene.add(g); const part = (bw, bh, bd, px, py, pz, mm = mat) => { const b = new THREE.Mesh(new RoundedBoxGeometry(bw, bh, bd, 4, 0.08), m[mm]); b.position.set(px, py, pz); b.castShadow = b.receiveShadow = true; g.add(b); }; part(w, 0.38, 0.95, 0, 0.26, 0); part(w, 0.5, 0.25, 0, 0.6, -0.36); part(0.22, 0.5, 0.95, -w / 2 + 0.11, 0.48, 0); part(0.22, 0.5, 0.95, w / 2 - 0.11, 0.48, 0); const n = Math.round(w / 0.9); for (let i = 0; i < n; i++) part((w - 0.5) / n - 0.03, 0.16, 0.7, -w / 2 + 0.25 + ((w - 0.5) / n) * (i + 0.5), 0.5, 0.08); part(0.42, 0.36, 0.14, -w / 2 + 0.5, 0.72, -0.18, "taupe"); part(0.42, 0.36, 0.14, w / 2 - 0.5, 0.72, -0.18, "taupe"); },
    table(x, z, w, d, hh, top = "stone", leg = "dark", round = false) { const t = round ? new THREE.Mesh(new THREE.CylinderGeometry(w / 2, w / 2, 0.05, 40), m[top]) : new THREE.Mesh(new RoundedBoxGeometry(w, 0.05, d, 2, 0.02), m[top]); t.position.set(x, Y(hh), z); add(t); const b = new THREE.Mesh(round ? new THREE.CylinderGeometry(w * 0.18, w * 0.25, hh - 0.03, 24) : new THREE.BoxGeometry(w * 0.7, hh - 0.03, d * 0.5), m[leg]); b.position.set(x, Y((hh - 0.03) / 2), z); add(b); },
    chair(x, z, ry = 0, mat = "cream") { const g = new THREE.Group(); g.position.set(x, Y(0), z); g.rotation.y = ry; scene.add(g); const part = (bw, bh, bd, px, py, pz, mm = mat) => { const b = new THREE.Mesh(new RoundedBoxGeometry(bw, bh, bd, 3, 0.04), m[mm]); b.position.set(px, py, pz); b.castShadow = true; g.add(b); }; part(0.5, 0.1, 0.5, 0, 0.45, 0); part(0.5, 0.5, 0.08, 0, 0.72, -0.22); for (const [lx, lz] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) part(0.04, 0.42, 0.04, lx, 0.21, lz, "dark"); },
    rug(x, z, w, d, mat = "taupe") { const r = new THREE.Mesh(new THREE.BoxGeometry(w, 0.015, d), m[mat]); r.position.set(x, Y(0.008), z); r.receiveShadow = true; scene.add(r); },
    bed(x, z, ry = 0, w = 1.9) { const g = new THREE.Group(); g.position.set(x, Y(0), z); g.rotation.y = ry; scene.add(g); const part = (bw, bh, bd, px, py, pz, mm) => { const b = new THREE.Mesh(new RoundedBoxGeometry(bw, bh, bd, 4, 0.06), m[mm]); b.position.set(px, py, pz); b.castShadow = b.receiveShadow = true; g.add(b); }; part(w + 0.2, 0.3, 2.2, 0, 0.2, 0, "taupe"); part(w, 0.24, 2.05, 0, 0.47, 0.02, "linen"); part(w + 0.5, 1.25, 0.14, 0, 0.7, -1.12, "taupe"); part(w * 0.42, 0.14, 0.42, -w * 0.24, 0.66, -0.75, "linen"); part(w * 0.42, 0.14, 0.42, w * 0.24, 0.66, -0.75, "linen"); part(w + 0.04, 0.1, 0.9, 0, 0.6, 0.6, "charcoal"); },
    plant(x, z, s = 1) { box(0.34 * s, 0.4 * s, 0.34 * s, m.stone, x, 0.2 * s, z, 0.05); for (let i = 0; i < 9; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.16 * s, 8, 6), m.green); l.scale.set(0.5, 1.6, 0.5); l.position.set(x + (rnd() - 0.5) * 0.3 * s, Y(0.6 * s + rnd() * 0.5 * s), z + (rnd() - 0.5) * 0.3 * s); l.rotation.set(rnd() - 0.5, 0, rnd() - 0.5); add(l); } },
  };
  cfg.furnish(api, { x0, x1, z0, z1, h, W, D, cx, cz });
  // official render (or film frame) composited into the front of the room, feathered into the 3D surround
  if (cfg.image) { const im = cfg.image; const tex = loader.get(im.src); const aspect = tex.image.width / tex.image.height; const dist = 30; const w = 2 * dist * Math.tan((im.fov * Math.PI) / 360); const hh = w / aspect; const g = new THREE.PlaneGeometry(w, hh);
    const mat = new THREE.ShaderMaterial({ transparent: true, depthTest: false, uniforms: { t: { value: tex }, mode: { value: TIMES.indexOf(time) }, f: { value: new THREE.Vector4(...(im.feather || [0.12, 0.12, 0.14, 0.14])) } }, vertexShader: "varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: `uniform sampler2D t;uniform int mode;uniform vec4 f;varying vec2 u;
      void main(){vec3 c=texture2D(t,u).rgb;float l=dot(c,vec3(.299,.587,.114));float ext=smoothstep(-.02,.1,c.b-c.r+.03)*smoothstep(.4,.7,l);float lampm=smoothstep(.62,.92,l)*(1.-ext);
      if(mode==0){c=mix(c,c*vec3(.96,1.,1.07)*1.04,1.);c=mix(c,vec3(l)*vec3(.98,1.02,1.1),.12);}
      else if(mode==2){vec3 i=c*vec3(1.1,.9,.72);vec3 e=mix(vec3(1.,.55,.3),vec3(1.,.8,.55),u.y)*(.35+l*.85);c=mix(i,e,ext*.8);}
      else if(mode==3){vec3 i=c*vec3(.84,.76,.64)+lampm*c*vec3(1.,.82,.6)*.3;vec3 e=mix(vec3(.10,.12,.24),vec3(.03,.05,.14),u.y)+c*.06;c=mix(i,e,ext);}
      float a=smoothstep(0.,f.x,u.x)*smoothstep(0.,f.y,1.-u.x)*smoothstep(0.,f.z,u.y)*smoothstep(0.,f.w,1.-u.y);
      c=pow(c,vec3(2.2));gl_FragColor=vec4(c,a);}` });
    const p = new THREE.Mesh(g, mat); p.renderOrder = 10; const yawr = ((im.yaw || 0) * Math.PI) / 180; p.position.set(Math.sin(yawr) * dist, (0.5 - (im.horizon ?? 0.5)) * -hh, -Math.cos(yawr) * dist); p.rotation.y = -yawr; scene.add(p); }
  for (const hs of cfg.hot || []) hot.push(hs);
  // lights
  if (!cfg.outdoor) { const nx = Math.max(1, Math.round(W / 3)), nz = Math.max(1, Math.round(D / 3)); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const px = x0 + (W * (i + 0.5)) / nx, pz = z0 + (D * (j + 0.5)) / nz; const l = new THREE.PointLight("#ffd9a8", (0.45 + S.lamp * 1.5) * (cfg.down ?? 1), 8, 1.6); l.position.set(px, Y(h - 0.45), pz); scene.add(l); const d = new THREE.Mesh(new THREE.CircleGeometry(0.06, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffe6bf").multiplyScalar(0.7 + S.lamp * 0.5) })); d.rotation.x = Math.PI / 2; d.position.set(px, Y(h - 0.005), pz); scene.add(d); } }
  scene.add(new THREE.HemisphereLight(S.mid, "#d9cdbb", S.amb * (cfg.outdoor ? 1.6 : 1)));
  const sun = new THREE.DirectionalLight(S.sun, S.sunI * (cfg.sun ?? 1)); const sd = cfg.sunDir || S.dir; sun.position.set(sd[0] * 14, sd[1] * 14, sd[2] * 14); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); const sc = sun.shadow.camera; sc.left = sc.bottom = -12; sc.right = sc.top = 12; sc.far = 50; sun.shadow.bias = -0.0015; sun.shadow.radius = 6; scene.add(sun);
  return { scene, hot };
}
