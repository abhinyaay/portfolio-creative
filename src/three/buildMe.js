import * as THREE from "three";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";

/**
 * Abhinay as a hand-painted-looking 3D character, modelled entirely in code.
 *
 * Units: the head is ~1 unit in radius, y = 0 is the top of the rock he sits
 * on, and he faces +z. Colours come from `look` in src/data/content.js.
 *
 * Returns { root, update(time, dt, gaze), wave(), dispose() }.
 */

const { sin, cos, sqrt, PI, max, min, abs } = Math;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const lerp = THREE.MathUtils.lerp;
const smooth = THREE.MathUtils.smoothstep;

// deterministic, so he looks the same on every visit
function seeded(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/* ── materials ─────────────────────────────────────────────── */

function makePaint() {
  // soft-edged cel shading: painted shadow, midtone and light
  const steps = new Uint8Array(64);
  for (let i = 0; i < 64; i++) {
    const t = i / 63;
    steps[i] = 255 * (0.42 + 0.3 * smooth(t, 0.42, 0.54) + 0.28 * smooth(t, 0.74, 0.86));
  }
  const ramp = new THREE.DataTexture(steps, 64, 1, THREE.RedFormat);
  ramp.minFilter = ramp.magFilter = THREE.LinearFilter;
  ramp.needsUpdate = true;

  const paint = (opts, rim = 0.35) => {
    const m = new THREE.MeshToonMaterial({ gradientMap: ramp, ...opts });
    // warm rim light, so dark hair and denim still read on a black page
    m.onBeforeCompile = (s) => {
      s.uniforms.uRim = { value: rim };
      s.fragmentShader = s.fragmentShader
        .replace("void main() {", "uniform float uRim;\nvoid main() {")
        .replace(
          "#include <opaque_fragment>",
          `float rimF = 1.0 - saturate(dot(normalize(vViewPosition), normal));
           outgoingLight += vec3(1.0, 0.62, 0.28) * smoothstep(0.58, 0.95, rimF) * uRim
                            * (0.45 + 0.55 * saturate(normal.y + 0.5));
           #include <opaque_fragment>`
        );
    };
    return m;
  };

  // ink line: the same mesh, pushed out along its normals and drawn inside-out
  const ink = new THREE.MeshBasicMaterial({ color: "#1c100b", side: THREE.BackSide });
  ink.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace(
      "#include <begin_vertex>",
      "vec3 transformed = position + normalize(normal) * 0.014;"
    );
  };
  const outlined = (geo, mat) => {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.add(new THREE.Mesh(geo, ink));
    return mesh;
  };
  return { paint, outlined };
}

function canvasTexture(w, h, draw) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/* ── geometry helpers ──────────────────────────────────────── */

/** A grid surface from fn(u, v) → Vector3, u and v in 0..1. */
function surface(fn, nu, nv, closed = false) {
  const pos = [];
  const uv = [];
  const idx = [];
  const cols = closed ? nu : nu + 1;
  for (let j = 0; j <= nv; j++)
    for (let i = 0; i < cols; i++) {
      const p = fn(i / nu, j / nv);
      pos.push(p.x, p.y, p.z);
      uv.push(i / nu, j / nv);
    }
  for (let j = 0; j < nv; j++)
    for (let i = 0; i < nu; i++) {
      const a = j * cols + i;
      const b = j * cols + ((i + 1) % cols);
      idx.push(a, b, a + cols, b, b + cols, a + cols);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** Point on the head: azimuth (0 = front, + = viewer's right) and height. */
function headPoint(az, y, r = 1) {
  const ring = sqrt(max(0, 1 - y * y));
  const low = max(0, -y);
  const jaw = 1 - 0.2 * low ** 1.6;
  const front = max(0, cos(az));
  return V(
    sin(az) * ring * 0.9 * jaw,
    y * (y < 0 ? 1.04 : 1),
    cos(az) * ring * 0.92 + front * low * 0.07
  ).multiplyScalar(r);
}

const headPatch = (az0, az1, y0, y1, r, nu = 40, nv = 30) =>
  surface((u, v) => headPoint(lerp(az0, az1, u), lerp(y0, y1, v), r), nu, nv);

/** A tapered, flattened lock of hair swept along points on the skull. */
function lock(points, width, thick = 0.4) {
  const curve = new THREE.CatmullRomCurve3(points);
  const rows = 14;
  const frames = Array.from({ length: rows + 1 }, (_, j) => {
    const t = j / rows;
    const c = curve.getPoint(t);
    const tan = curve.getTangent(t);
    const n = c.clone().normalize();
    n.addScaledVector(tan, -n.dot(tan)).normalize();
    const b = V(0, 0, 0).crossVectors(tan, n);
    const r = width * (t < 0.35 ? lerp(0.55, 1, t / 0.35) : cos(((t - 0.35) / 0.65) * PI * 0.5) ** 0.75);
    return { c, n, b, r: max(r, 0.002) };
  });
  return surface(
    (u, v) => {
      const f = frames[Math.round(v * rows)];
      const a = u * PI * 2;
      return f.c
        .clone()
        .addScaledVector(f.b, cos(a) * f.r)
        .addScaledVector(f.n, sin(a) * f.r * thick);
    },
    10,
    rows,
    true
  );
}

/* ── painted textures ──────────────────────────────────────── */

const FACE = 1024;
const fx = (x) => FACE / 2 + x * FACE * 0.5;
const fy = (y) => FACE / 2 - y * FACE * 0.5;

function drawFace(ctx, look, mood) {
  const L = "#1b100c";
  ctx.lineCap = ctx.lineJoin = "round";

  // warm blush
  for (const s of [-1, 1]) {
    const g = ctx.createRadialGradient(fx(s * 0.5), fy(-0.3), 0, fx(s * 0.5), fy(-0.3), 95);
    g.addColorStop(0, "rgba(214,84,52,.34)");
    g.addColorStop(1, "rgba(214,84,52,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, FACE, FACE);
  }

  for (const s of [-1, 1]) {
    ctx.save();
    ctx.translate(fx(s * 0.33), fy(-0.08));
    ctx.scale(s, 1); // +x is now always the outer corner

    // brow — thick, fairly straight, tapering outwards
    ctx.fillStyle = look.hair;
    const lift = mood === "happy" ? -14 : 0;
    ctx.beginPath();
    ctx.moveTo(-88, -126 + lift);
    ctx.quadraticCurveTo(14, -160 + lift, 112, -96 + lift);
    ctx.quadraticCurveTo(16, -124 + lift, -84, -92 + lift);
    ctx.closePath();
    ctx.fill();

    if (mood === "open") {
      const eye = () => {
        ctx.beginPath();
        ctx.moveTo(-82, 14);
        ctx.bezierCurveTo(-56, -62, 44, -76, 86, -8);
        ctx.bezierCurveTo(62, 56, -44, 62, -82, 14);
      };
      eye();
      ctx.fillStyle = "#fffaf0";
      ctx.fill();
      ctx.save();
      eye();
      ctx.clip();
      const g = ctx.createLinearGradient(0, -60, 0, 56);
      g.addColorStop(0, "#1a0d08");
      g.addColorStop(0.55, look.eyes);
      g.addColorStop(1, "#a8683a");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(0, -4, 47, 56, 0, 0, 7);
      ctx.fill();
      ctx.fillStyle = "#120805";
      ctx.beginPath();
      ctx.ellipse(0, -6, 22, 28, 0, 0, 7);
      ctx.fill();
      ctx.fillStyle = "rgba(60,30,20,.28)"; // shadow cast by the lid
      ctx.fillRect(-100, -80, 200, 42);
      ctx.fillStyle = "#fff"; // catchlights sit on the same side in both eyes
      ctx.beginPath();
      ctx.ellipse(-17 * s, -24, 15, 18, 0, 0, 7);
      ctx.ellipse(18 * s, 20, 7, 8, 0, 0, 7);
      ctx.fill();
      ctx.restore();
      ctx.strokeStyle = L;
      ctx.lineWidth = 15;
      ctx.beginPath();
      ctx.moveTo(-84, 14);
      ctx.bezierCurveTo(-56, -64, 44, -78, 92, -10);
      ctx.stroke();
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-40, 48);
      ctx.quadraticCurveTo(10, 60, 60, 34);
      ctx.stroke();
    } else {
      // closed: soft downward lid for a blink, upward arc for a smile
      ctx.strokeStyle = L;
      ctx.lineWidth = 15;
      ctx.beginPath();
      ctx.moveTo(-80, mood === "happy" ? 26 : 8);
      ctx.quadraticCurveTo(4, mood === "happy" ? -62 : 46, 88, mood === "happy" ? 22 : 0);
      ctx.stroke();
    }
    ctx.restore();
  }

  // one painted stroke for the bridge of the nose
  ctx.strokeStyle = "rgba(110,52,28,.5)";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(fx(0.055), fy(-0.1));
  ctx.quadraticCurveTo(fx(0.035), fy(-0.17), fx(0.06), fy(-0.23));
  ctx.stroke();

  // mouth
  if (mood === "happy") {
    ctx.beginPath();
    ctx.moveTo(fx(-0.15), fy(-0.545));
    ctx.quadraticCurveTo(fx(0), fy(-0.575), fx(0.15), fy(-0.545));
    ctx.quadraticCurveTo(fx(0.09), fy(-0.71), fx(0), fy(-0.71));
    ctx.quadraticCurveTo(fx(-0.09), fy(-0.71), fx(-0.15), fy(-0.545));
    ctx.fillStyle = "#7a2622";
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = "#fff8ee";
    ctx.fillRect(fx(-0.2), fy(-0.53), FACE * 0.2, 28);
    ctx.fillStyle = "#d9695c";
    ctx.beginPath();
    ctx.ellipse(fx(0), fy(-0.72), 46, 26, 0, 0, 7);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = L;
    ctx.lineWidth = 6;
    ctx.stroke();
  } else {
    // closed, easy smile over a soft lower lip
    ctx.fillStyle = "rgba(178,88,68,.8)";
    ctx.beginPath();
    ctx.moveTo(fx(-0.11), fy(-0.595));
    ctx.quadraticCurveTo(fx(0), fy(-0.635), fx(0.11), fy(-0.595));
    ctx.quadraticCurveTo(fx(0), fy(-0.7), fx(-0.11), fy(-0.595));
    ctx.fill();
    ctx.strokeStyle = "#4a1c14";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(fx(-0.185), fy(-0.55));
    ctx.quadraticCurveTo(fx(0), fy(-0.665), fx(0.185), fy(-0.55));
    ctx.stroke();
  }
}

// the beard patch wraps the jaw: x = azimuth over ±BEARD_AZ, y = height
const BEARD_AZ = 1.62;
const BEARD_Y = [-0.985, 0.12];

function drawBeard(ctx, W, H, look) {
  const px = (az) => W / 2 + (az / BEARD_AZ) * (W / 2);
  const py = (y) => H - ((y - BEARD_Y[0]) / (BEARD_Y[1] - BEARD_Y[0])) * H;
  const rand = seeded(11);
  ctx.fillStyle = look.hair;

  ctx.beginPath();
  ctx.moveTo(px(-BEARD_AZ), py(0.12));
  ctx.lineTo(px(-1.3), py(0.1));
  ctx.bezierCurveTo(px(-1.24), py(-0.3), px(-1.02), py(-0.5), px(-0.62), py(-0.6));
  ctx.bezierCurveTo(px(-0.46), py(-0.6), px(-0.36), py(-0.5), px(-0.06), py(-0.425));
  ctx.lineTo(px(0.06), py(-0.425));
  ctx.bezierCurveTo(px(0.36), py(-0.5), px(0.46), py(-0.6), px(0.62), py(-0.6));
  ctx.bezierCurveTo(px(1.02), py(-0.5), px(1.24), py(-0.3), px(1.3), py(0.1));
  ctx.lineTo(px(BEARD_AZ), py(0.12));
  ctx.lineTo(px(BEARD_AZ), H);
  ctx.lineTo(px(-BEARD_AZ), H);
  ctx.fill();

  // short brush strokes break up the cheek line
  ctx.strokeStyle = look.hair;
  ctx.lineCap = "round";
  ctx.lineWidth = 5;
  for (let i = 0; i < 90; i++) {
    const s = i % 2 ? 1 : -1;
    const t = rand();
    const az = lerp(0.62, 1.28, t);
    const y = -0.6 + 0.62 * t ** 2.6 + 0.03;
    ctx.beginPath();
    ctx.moveTo(px(s * az), py(y + 0.02 * rand()));
    ctx.lineTo(px(s * (az + 0.03)), py(y - 0.12));
    ctx.stroke();
  }

  // leave the lips clear
  ctx.globalCompositeOperation = "destination-out";
  ctx.beginPath();
  ctx.ellipse(px(0), py(-0.6), px(0.235) - px(0), py(-0.6) - py(-0.525), 0, 0, 7);
  ctx.fill();
}

function drawPlaid(ctx, W, H, look) {
  ctx.fillStyle = look.shirt;
  ctx.fillRect(0, 0, W, H);
  const band = (vertical) => {
    const g = vertical ? ctx.createLinearGradient(0, 0, W, 0) : ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "rgba(236,228,230,0)");
    g.addColorStop(0.3, "rgba(236,228,230,0)");
    g.addColorStop(0.46, "rgba(236,228,230,.62)");
    g.addColorStop(0.62, "rgba(236,228,230,.62)");
    g.addColorStop(0.78, "rgba(236,228,230,0)");
    g.addColorStop(1, "rgba(236,228,230,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  };
  band(true);
  band(false);
  ctx.fillStyle = "rgba(255,248,240,.75)";
  for (const p of [0.06, 0.54]) {
    ctx.fillRect(p * W, 0, 3, H);
    ctx.fillRect(0, p * H, W, 3);
  }
}

/* ── the character ─────────────────────────────────────────── */

export function buildMe(look) {
  const root = new THREE.Group();
  const { paint, outlined } = makePaint();
  const rand = seeded(7);

  const plaid = canvasTexture(256, 256, (c, w, h) => drawPlaid(c, w, h, look));
  plaid.wrapS = plaid.wrapT = THREE.RepeatWrapping;
  const plaidAt = (x, y) => {
    const t = plaid.clone();
    t.repeat.set(x, y);
    return t;
  };

  const skin = paint({ color: look.skin });
  const hairMat = paint({ color: look.hair, side: THREE.DoubleSide }, 0.5);
  const shirt = paint({ map: plaidAt(6, 2.6), side: THREE.DoubleSide });
  const shirtTrim = paint({ map: plaidAt(1, 1), side: THREE.DoubleSide });
  const sleeve = paint({ map: plaidAt(2.4, 1.1) });
  const denim = paint({ color: look.trousers }, 0.45);
  const thigh = paint({ color: look.trousers }, 0.06); // seen end-on, so barely any rim
  const denimCuff = paint({ color: look.trouserCuffs });
  const black = paint({ color: "#17161a" }, 0.6);

  /* ── body ── */
  const body = new THREE.Group();
  root.add(body);

  const profile = new THREE.CatmullRomCurve3(
    [[0.7, 0], [0.655, 0.35], [0.635, 0.75], [0.625, 1.02], [0.55, 1.26], [0.36, 1.42], [0.235, 1.5]].map(
      ([r, y]) => V(r, y, 0)
    )
  );
  const torsoPoint = (phi, t, off = 0) => {
    const p = profile.getPoint(min(1, max(0, t)));
    const r = p.x + off;
    return V(sin(phi) * r, p.y, cos(phi) * r * 0.76);
  };
  body.add(outlined(surface((u, v) => torsoPoint(u * PI * 2 - PI, v), 48, 26), shirt));

  // button placket and chest pocket, laid on the shirt's surface
  body.add(new THREE.Mesh(surface((u, v) => torsoPoint(lerp(-0.075, 0.075, u), v * 0.74, 0.014), 4, 20), shirtTrim));
  for (const t of [0.08, 0.24, 0.4, 0.56, 0.7]) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 8), black);
    b.position.copy(torsoPoint(0, t, 0.022));
    b.scale.z = 0.5;
    body.add(b);
  }
  body.add(
    outlined(surface((u, v) => torsoPoint(lerp(0.38, 0.8, u), lerp(0.4, 0.61, v), 0.012), 8, 8), shirtTrim)
  );

  // open collar: a V of skin, then the two folded flaps
  body.add(
    new THREE.Mesh(
      surface((u, v) => torsoPoint(lerp(-0.6, 0.6, u) * v ** 1.2, lerp(0.72, 1, v), 0.02), 14, 14),
      skin
    )
  );
  for (const s of [-1, 1]) {
    const flap = surface(
      (u, v) => {
        // u runs from the back of the neck to the collar point
        const phi = s * lerp(2.9, 0.3, u);
        const inner = torsoPoint(phi, 0.985, 0.05);
        inner.y += 0.12 - 0.14 * u ** 3;
        const outer = torsoPoint(phi + s * 0.12 * u, 0.9 - 0.13 * u ** 4, 0.075);
        return inner.lerp(outer, v);
      },
      18,
      5
    );
    if (s < 0) flap.index.array.reverse();
    flap.computeVertexNormals();
    body.add(outlined(flap, shirtTrim));
  }

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.235, 0.27, 0.6, 24), skin);
  neck.position.y = 1.62;
  body.add(neck);

  /* ── limbs ── */
  const Y = V(0, 1, 0);
  const between = (mesh, a, b) => {
    mesh.position.copy(a).lerp(b, 0.5);
    mesh.quaternion.setFromUnitVectors(Y, b.clone().sub(a).normalize());
    return mesh;
  };
  const tube = (r0, r1, len, mat) => outlined(new THREE.CylinderGeometry(r1, r0, len, 22, 4), mat);
  const ball = (r, mat) => outlined(new THREE.SphereGeometry(r, 22, 16), mat);

  const feet = [];
  for (const s of [-1, 1]) {
    const hip = V(s * 0.3, 0.2, 0.05);
    const knee = V(s * 0.44, 0.24, 1.0);
    const leg = new THREE.Group();
    body.add(between(tube(0.33, 0.28, hip.distanceTo(knee), thigh), hip, knee));

    // everything below the knee hangs from it and can swing
    leg.position.copy(knee);
    leg.add(ball(0.283, denim));
    const shin = tube(0.265, 0.283, 0.5, denim);
    shin.position.y = -0.25;
    const cuff = outlined(new THREE.CylinderGeometry(0.315, 0.3, 0.17, 24), denimCuff);
    cuff.position.y = -0.52;
    cuff.rotation.z = s * 0.06;
    const calf = tube(0.12, 0.17, 0.5, skin);
    calf.position.y = -0.78;
    leg.add(shin, cuff, calf);

    const foot = new THREE.Group();
    foot.position.set(0, -1.05, 0);
    foot.rotation.x = 0.35;
    const sole = ball(0.16, skin);
    sole.scale.set(0.92, 0.7, 1.55);
    sole.position.z = 0.12;
    foot.add(sole);
    for (let i = 0; i < 5; i++) {
      const toe = ball(i === 0 ? 0.052 : 0.04 - i * 0.002, skin);
      toe.position.set(s * (-0.09 + i * 0.047), -0.015, 0.35 - i * i * 0.006);
      foot.add(toe);
    }
    leg.add(foot);
    body.add(leg);

    // cargo pocket on the outside of the thigh
    const pocket = outlined(new THREE.BoxGeometry(0.06, 0.26, 0.34), denim);
    pocket.position.set(s * 0.68, 0.22, 0.58);
    pocket.rotation.y = s * 0.15;
    body.add(pocket);
    feet.push(leg);
  }

  const UP = 0.62;
  const LOW = 0.62;
  function makeArm(s) {
    const upper = new THREE.Group();
    const lower = new THREE.Group();
    const sh = ball(0.235, sleeve);
    sh.scale.y = 1.05;
    const up = tube(0.185, 0.225, UP, sleeve);
    up.position.y = -UP / 2;
    upper.add(sh, up);

    const slv = tube(0.17, 0.185, 0.3, sleeve);
    slv.position.y = -0.15;
    const roll = outlined(new THREE.CylinderGeometry(0.2, 0.19, 0.12, 22), shirtTrim);
    roll.position.y = -0.32;
    const fore = tube(0.085, 0.115, 0.32, skin);
    fore.position.y = -0.47;
    lower.add(ball(0.178, sleeve), slv, roll, fore);

    const hand = new THREE.Group();
    hand.position.y = -LOW;
    const palm = ball(0.13, skin);
    palm.scale.set(0.95, 1.05, 0.55);
    palm.position.y = -0.09;
    hand.add(palm);
    for (let i = 0; i < 4; i++) {
      const f = outlined(new THREE.CapsuleGeometry(0.033, [0.13, 0.16, 0.15, 0.11][i], 6, 12), skin);
      const spread = (i - 1.5) * -s;
      f.position.set(spread * 0.064, -0.27 + abs(i - 1.3) * 0.015, 0);
      f.rotation.z = spread * 0.13;
      hand.add(f);
    }
    const thumb = outlined(new THREE.CapsuleGeometry(0.038, 0.11, 6, 12), skin);
    thumb.position.set(s * 0.145, -0.1, 0.02);
    thumb.rotation.z = s * 0.75;
    hand.add(thumb);
    lower.add(hand);

    if (s > 0) {
      // black watch, left wrist
      const strap = outlined(new THREE.CylinderGeometry(0.112, 0.112, 0.08, 22), black);
      strap.position.y = -0.53;
      const face = outlined(new THREE.CylinderGeometry(0.075, 0.075, 0.035, 22), black);
      face.rotation.x = PI / 2;
      face.position.set(0, -0.53, 0.115);
      const dial = new THREE.Mesh(
        new THREE.CircleGeometry(0.055, 22),
        new THREE.MeshBasicMaterial({ color: "#ffb45c" })
      );
      dial.position.set(0, -0.53, 0.135);
      lower.add(strap, face, dial);
    } else {
      // red thread, right wrist
      const red = paint({ color: look.thread });
      for (const y of [-0.5, -0.535]) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.104, 0.016, 8, 24), red);
        ring.rotation.x = PI / 2;
        ring.position.y = y;
        lower.add(ring);
      }
    }
    body.add(upper, lower);
    return { s, upper, lower, hand, shoulder: V(s * 0.52, 1.2, 0) };
  }

  const basis = new THREE.Matrix4();
  const aim = (group, from, to, face) => {
    const y = from.clone().sub(to).normalize();
    const z = face.clone().addScaledVector(y, -face.dot(y)).normalize();
    basis.makeBasis(V(0, 0, 0).crossVectors(y, z), y, z);
    group.position.copy(from);
    group.quaternion.setFromRotationMatrix(basis);
  };
  // two-bone IK: put the wrist at `target`, bending the elbow towards `pole`
  function reach(arm, target, pole, face) {
    const dir = target.clone().sub(arm.shoulder);
    const d = min(dir.length(), UP + LOW - 0.002);
    dir.normalize();
    const along = (UP * UP - LOW * LOW + d * d) / (2 * d);
    const out = pole.clone().addScaledVector(dir, -pole.dot(dir)).normalize();
    const elbow = arm.shoulder
      .clone()
      .addScaledVector(dir, along)
      .addScaledVector(out, sqrt(max(0, UP * UP - along * along)));
    aim(arm.upper, arm.shoulder, elbow, face);
    aim(arm.lower, elbow, arm.shoulder.clone().addScaledVector(dir, d), face);
  }
  const armR = makeArm(-1);
  const armL = makeArm(1);

  /* ── head ── */
  const head = new THREE.Group(); // pivots at the top of the neck
  head.position.y = 1.72;
  const skull = new THREE.Group();
  skull.position.y = 0.8;
  head.add(skull);
  body.add(head);

  skull.add(
    outlined(surface((u, v) => headPoint(u * PI * 2 - PI, -cos(v * PI)), 56, 40), skin)
  );

  for (const s of [-1, 1]) {
    const ear = ball(0.17, skin);
    ear.scale.set(0.5, 1.15, 0.8);
    ear.position.set(s * 0.9, -0.1, -0.02);
    ear.rotation.z = s * -0.14;
    skull.add(ear);
  }
  const stud = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 10), new THREE.MeshBasicMaterial({ color: "#fff3d6" }));
  stud.position.set(-0.93, -0.25, 0.09);
  skull.add(stud);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.1, 24, 18), skin);
  nose.scale.set(1, 0.85, 1);
  nose.position.copy(headPoint(0, -0.31, 1.0));
  skull.add(nose);

  const beard = new THREE.Mesh(
    headPatch(-BEARD_AZ, BEARD_AZ, BEARD_Y[0], BEARD_Y[1], 1.018, 60, 36),
    paint({ map: canvasTexture(1024, 512, (c, w, h) => drawBeard(c, w, h, look)), transparent: true, alphaTest: 0.4 }, 0.3)
  );
  skull.add(beard);

  // the face is drawn in 2D and laid on the head, like an animation cel
  const moods = Object.fromEntries(
    ["open", "blink", "happy"].map((m) => [m, canvasTexture(FACE, FACE, (c) => drawFace(c, look, m))])
  );
  const faceGeo = headPatch(-1.1, 1.1, -0.86, 0.5, 1.022);
  {
    const p = faceGeo.attributes.position;
    const uv = faceGeo.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 2 + 0.5, p.getY(i) / 2 + 0.5);
  }
  const faceMat = new THREE.MeshBasicMaterial({ map: moods.open, transparent: true, depthWrite: false });
  const face = new THREE.Mesh(faceGeo, faceMat);
  face.renderOrder = 2;
  skull.add(face);

  /* ── hair: close-cropped sides, longer top swept forward and across ── */
  const at = (az, el, r) => headPoint(az, sin(el), r);
  skull.add(
    outlined(
      surface(
        (u, v) => {
          const az = u * PI * 2 - PI;
          const a = abs(az);
          // hairline: across the forehead, down in front of the ears, nape
          const edge = a < 1.05 ? 0.56 : a < 1.35 ? lerp(0.56, -0.02, smooth(a, 1.05, 1.35)) : lerp(-0.02, -0.62, smooth(a, 1.6, 2.2));
          const el = lerp(Math.asin(edge), PI / 2, v);
          return at(az, el, 1.045 + 0.09 * smooth(sin(el), 0.45, 1));
        },
        72,
        18
      ),
      hairMat
    )
  );
  const strand = (pts, w, th) => skull.add(outlined(lock(pts.map((p) => at(...p)), w, th), hairMat));

  // fringe — falls lower towards viewer's right
  for (let i = 0; i < 10; i++) {
    const k = i / 9;
    const az = lerp(-0.92, 1.02, k);
    const drop = lerp(0.5, 0.24, k) + (rand() - 0.5) * 0.07;
    strand(
      [
        [az - 0.75, 1.2, 1.1],
        [az - 0.4, 0.98, 1.26],
        [az - 0.12, 0.7, 1.22],
        [az + 0.12, drop, 1.06],
      ],
      0.18 + rand() * 0.05
    );
  }
  // crown — two rows of choppy texture
  for (let row = 0; row < 2; row++)
    for (let i = 0; i < 9; i++) {
      const az = lerp(-1.5, 1.5, i / 8) + (rand() - 0.5) * 0.2;
      const back = 0.25 + row * 0.35;
      strand(
        [
          [az - 0.5, 1.5 - back * 0.3, 1.1],
          [az - 0.25, 1.28 - row * 0.12, 1.25 + rand() * 0.04],
          [az, 1.0 - row * 0.12, 1.26 + rand() * 0.06],
          [az + 0.14, 0.82 - row * 0.12, 1.17 + rand() * 0.06],
        ],
        0.15 + rand() * 0.04
      );
    }
  // back of the head
  for (let i = 0; i < 9; i++) {
    const az = lerp(1.7, 4.58, i / 8);
    strand([[az, 1.3, 1.1], [az, 0.9, 1.15], [az, 0.5, 1.12], [az, 0.15, 1.06]], 0.2, 0.3);
  }

  /* ── the river rock he sits on ── */
  const scenery = new THREE.Group();
  root.add(scenery);

  // `floor` flattens the underside so nothing shows below the waterline
  const boulder = (r, seed, color, floor) => {
    // weld the facets so the shading (and the ink line) is smooth
    const facets = new THREE.IcosahedronGeometry(r, 5);
    facets.deleteAttribute("normal");
    facets.deleteAttribute("uv");
    const g = mergeVertices(facets);
    const p = g.attributes.position;
    const v = V(0, 0, 0);
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const n = v.clone().normalize();
      const w = sin(n.x * 3.1 + seed) * cos(n.z * 2.7 + seed * 2) + 0.5 * sin(n.y * 5 + n.x * 4 + seed);
      v.multiplyScalar(1 + 0.055 * w);
      p.setXYZ(i, v.x, max(v.y, floor), v.z);
    }
    g.computeVertexNormals();
    return outlined(g, paint({ color }, 0.25));
  };
  const seat = boulder(1.35, 1.3, "#8d7468", -0.4);
  seat.scale.set(1.12, 0.86, 0.84);
  seat.position.set(0, -1.13, -0.38);
  scenery.add(seat);
  for (const [x, z, r, c, s] of [
    [-1.75, 0.15, 0.42, "#7b6a66", 2],
    [1.7, -0.1, 0.5, "#9a7a68", 4],
    [1.35, 0.75, 0.24, "#75686a", 6],
    [-1.25, 0.9, 0.2, "#a3826e", 8],
  ]) {
    const b = boulder(r, s, c, -0.1);
    b.scale.y = 0.7;
    b.position.set(x, -1.38, z);
    scenery.add(b);
  }

  // turquoise water, fading out at its edge, with drifting painted ripples
  const water = new THREE.Mesh(
    new THREE.CircleGeometry(2.55, 72),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { uTime: { value: 0 }, uColor: { value: new THREE.Color(look.river) } },
      vertexShader: "varying vec2 p; void main(){ p = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `
        varying vec2 p; uniform float uTime; uniform vec3 uColor;
        void main(){
          float r = length(p);
          float wob = sin(p.x * 2.6 + uTime * 0.5) * 0.35 + sin(p.x * 5.1 - uTime * 0.7 + p.y * 2.0) * 0.16;
          float lines = smoothstep(0.86, 0.97, sin((p.y + wob * 0.35) * 13.0 + uTime * 0.6));
          lines *= smoothstep(0.1, 0.6, sin(p.x * 3.3 + floor(p.y * 2.07) * 2.4 + uTime * 0.35));
          vec3 c = mix(uColor * 0.5, uColor, 0.5 + 0.5 * sin(p.y * 2.0 + wob));
          c = mix(c, vec3(0.88, 1.0, 0.96), lines * 0.75);
          gl_FragColor = vec4(c, 0.92 * (1.0 - smoothstep(1.75, 2.5, r)));
          #include <colorspace_fragment>
        }`,
    })
  );
  water.rotation.x = -PI / 2;
  water.position.y = -1.42;
  scenery.add(water);

  // grass tufts tucked round the rock
  const blade = new THREE.ConeGeometry(0.035, 0.4, 5);
  blade.translate(0, 0.2, 0);
  const grass = new THREE.InstancedMesh(blade, paint({ color: "#7fa04a" }, 0.3), 54);
  const o = new THREE.Object3D();
  const tufts = [[-1.32, -0.62, 0.0], [1.3, -0.58, -0.25], [-1.12, -0.32, -0.7]];
  for (let i = 0; i < 54; i++) {
    const [x, y, z] = tufts[i % 3];
    o.position.set(x + (rand() - 0.5) * 0.36, y - 0.08, z + (rand() - 0.5) * 0.3);
    o.rotation.set((rand() - 0.5) * 0.8, rand() * 6, (rand() - 0.5) * 0.9);
    o.scale.setScalar(0.6 + rand() * 0.75);
    o.updateMatrix();
    grass.setMatrixAt(i, o.matrix);
  }
  scenery.add(grass);

  // fireflies
  const glow = canvasTexture(64, 64, (c) => {
    const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "rgba(255,232,170,1)");
    g.addColorStop(0.25, "rgba(255,180,80,.65)");
    g.addColorStop(1, "rgba(255,150,40,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 64, 64);
  });
  const flies = Array.from({ length: 14 }, () => {
    const f = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: glow, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })
    );
    const side = rand() < 0.5 ? -1 : 1;
    f.userData = { x: side * (1.2 + rand() * 1), y: -0.9 + rand() * 4, z: -0.6 + rand() * 1.4, k: rand() * 6 };
    f.scale.setScalar(0.1 + rand() * 0.1);
    scenery.add(f);
    return f;
  });

  /* ── light ── */
  const sun = new THREE.DirectionalLight("#ffe2b8", 2.6);
  sun.position.set(-3, 5, 5);
  const bounce = new THREE.DirectionalLight("#58c7b4", 0.5);
  bounce.position.set(2, -4, 2);
  root.add(new THREE.HemisphereLight("#ffe9d2", "#4a5a78", 1.35), sun, bounce);

  /* ── animation ── */
  const REST = V(0.93, 0.2, 0.2);
  const HELLO = V(1.12, 1.72, 0.42);
  const FRONT = V(0, 0, 1);
  const wrist = V(0, 0, 0);
  const pole = V(0, 0, 0);
  let waveStart = -100;
  let now = 0;
  let nextBlink = 2;
  let yaw = 0;
  let pitch = 0;

  function update(time, dt, gaze) {
    now = time;
    const breath = sin(time * 1.7);

    // the head follows, the torso leans a little after it
    const ease = 1 - Math.exp(-dt * 6);
    yaw += (gaze.x * 0.62 - yaw) * ease;
    pitch += (gaze.y * 0.32 - pitch) * ease;
    head.rotation.set(pitch + breath * 0.012, yaw, -yaw * 0.08 + sin(time * 0.8) * 0.018);
    body.rotation.y = yaw * 0.1;
    head.position.y = 1.72 + breath * 0.012;
    feet[0].rotation.x = -0.05 + sin(time * 1.5) * 0.13;
    feet[1].rotation.x = -0.05 + sin(time * 1.5 + 2.4) * 0.13;

    reach(armR, V(-0.93, 0.2, 0.2), V(-0.6, 0, -0.8), FRONT);
    const w = time - waveStart;
    const up = smooth(w, 0, 0.55) * (1 - smooth(w, 2.7, 3.4));
    wrist.copy(REST).lerp(HELLO, up);
    wrist.x += sin(w * 8.5) * 0.12 * up + up * (1 - up) * 0.5;
    reach(armL, wrist, pole.set(lerp(0.6, 0.75, up), lerp(0, -0.9, up), lerp(-0.8, -0.1, up)), FRONT);
    // forearms roll over: backs of the hands at rest, palm out for the wave
    armR.hand.rotation.y = PI;
    armL.hand.rotation.y = PI * (1 - up);
    armL.hand.rotation.z = -sin(w * 8.5 - 0.5) * 0.28 * up;

    if (time > nextBlink + 0.14) nextBlink = time + 2.2 + rand() * 3;
    const mood = up > 0.4 ? "happy" : time > nextBlink ? "blink" : "open";
    if (faceMat.map !== moods[mood]) faceMat.map = moods[mood];

    water.material.uniforms.uTime.value = time;
    for (const f of flies) {
      const { x, y, z, k } = f.userData;
      f.position.set(x + sin(time * 0.4 + k) * 0.22, y + sin(time * 0.55 + k * 2) * 0.25, z);
      f.material.opacity = 0.35 + 0.6 * max(0, sin(time * 1.1 + k * 3));
    }
  }

  return {
    root,
    update,
    wave() {
      if (now - waveStart > 3.4) waveStart = now;
    },
    dispose() {
      const seen = new Set(Object.values(moods).concat(plaid));
      root.traverse((n) => {
        n.geometry?.dispose();
        n.dispose?.();
        if (!n.material) return;
        for (const t of [n.material.map, n.material.gradientMap]) if (t) seen.add(t);
        n.material.dispose();
      });
      seen.forEach((t) => t.dispose());
    },
  };
}
