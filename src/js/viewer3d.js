// Lightweight software 3D renderer + ASCII/Binary STL parser for Beej 3D

function buildSpiralVaseMesh() {
  const triangles = [];
  const rings = 30;
  const segs = 32;
  const height = 128;

  const radiusAt = (t, theta) => {
    const profile =
      26 +
      16 * Math.sin(t * Math.PI * 0.92) -
      5 * Math.sin(t * Math.PI * 2.2) +
      (t > 0.85 ? (t - 0.85) * 32 : 0);
    const twist = t * Math.PI * 2.4;
    const ribs = 4.2 * Math.sin(segs * 0.25 * (theta + twist));
    return profile + ribs;
  };

  const ringPoints = [];
  for (let i = 0; i <= rings; i++) {
    const t = i / rings;
    const y = (t - 0.5) * height;
    const row = [];
    for (let j = 0; j < segs; j++) {
      const theta = (j / segs) * Math.PI * 2;
      const r = radiusAt(t, theta);
      row.push([r * Math.cos(theta), y, r * Math.sin(theta)]);
    }
    ringPoints.push(row);
  }

  for (let i = 0; i < rings; i++) {
    for (let j = 0; j < segs; j++) {
      const next = (j + 1) % segs;
      const a = ringPoints[i][j];
      const b = ringPoints[i][next];
      const c = ringPoints[i + 1][next];
      const d = ringPoints[i + 1][j];
      triangles.push([a, b, c], [a, c, d]);
    }
  }
  return {
    name: 'Spiral Planter (Sample)',
    triangles,
    dims: { x: 84, y: 84, z: 128 },
    volumeCm3: 92,
  };
}

function addBox(triangles, cx, cy, cz, sx, sy, sz) {
  const hx = sx / 2;
  const hy = sy / 2;
  const hz = sz / 2;
  const v = [
    [cx - hx, cy - hy, cz - hz],
    [cx + hx, cy - hy, cz - hz],
    [cx + hx, cy + hy, cz - hz],
    [cx - hx, cy + hy, cz - hz],
    [cx - hx, cy - hy, cz + hz],
    [cx + hx, cy - hy, cz + hz],
    [cx + hx, cy + hy, cz + hz],
    [cx - hx, cy + hy, cz + hz],
  ];
  const faces = [
    [0, 2, 1], [0, 3, 2],
    [4, 5, 6], [4, 6, 7],
    [0, 1, 5], [0, 5, 4],
    [2, 3, 7], [2, 7, 6],
    [0, 4, 7], [0, 7, 3],
    [1, 2, 6], [1, 6, 5],
  ];
  for (const [a, b, c] of faces) {
    triangles.push([v[a], v[b], v[c]]);
  }
}

function buildBracketMesh() {
  const triangles = [];
  addBox(triangles, 0, -24, 0, 96, 12, 56);
  addBox(triangles, -38, 14, 0, 20, 64, 56);
  addBox(triangles, -8, -4, 0, 44, 28, 12);
  return {
    name: 'L-Bracket Mount',
    triangles,
    dims: { x: 96, y: 56, z: 76 },
    volumeCm3: 74,
  };
}

function buildEnclosureMesh() {
  const triangles = [];
  addBox(triangles, 0, 0, 0, 118, 44, 78);
  addBox(triangles, 0, 24, 0, 110, 6, 70);
  addBox(triangles, 36, 0, 40, 22, 18, 6);
  addBox(triangles, -34, 0, 40, 16, 14, 6);
  return {
    name: 'ESP32 Sensor Enclosure',
    triangles,
    dims: { x: 118, y: 78, z: 48 },
    volumeCm3: 116,
  };
}

export const PRESET_MODELS = {
  vase: buildSpiralVaseMesh,
  bracket: buildBracketMesh,
  enclosure: buildEnclosureMesh,
};

export function parseSTLBuffer(buffer, filename = 'Uploaded Model') {
  const view = new DataView(buffer);
  const decoder = new TextDecoder('ascii');
  const headerText = decoder.decode(new Uint8Array(buffer, 0, Math.min(256, buffer.byteLength)));
  const looksAscii = headerText.trimStart().startsWith('solid') && headerText.includes('facet');

  let triangles = [];
  if (looksAscii && buffer.byteLength < 25 * 1024 * 1024) {
    const text = new TextDecoder().decode(buffer);
    const vertexRe = /vertex\s+([-+]?\d*\.?\d+(?:[eE][-+]?\d+)?)\s+([-+]?\d*\.?\d+(?:[eE][-+]?\d+)?)\s+([-+]?\d*\.?\d+(?:[eE][-+]?\d+)?)/g;
    const verts = [];
    let match;
    while ((match = vertexRe.exec(text)) !== null) {
      verts.push([parseFloat(match[1]), parseFloat(match[2]), parseFloat(match[3])]);
      if (verts.length === 3) {
        triangles.push([verts[0], verts[1], verts[2]]);
        verts.length = 0;
      }
    }
  }

  if (triangles.length === 0 && buffer.byteLength >= 84) {
    const triCount = view.getUint32(80, true);
    const expectedSize = 84 + triCount * 50;
    if (triCount > 0 && expectedSize <= buffer.byteLength) {
      let offset = 84;
      for (let i = 0; i < triCount; i++) {
        offset += 12;
        const v1 = [view.getFloat32(offset, true), view.getFloat32(offset + 4, true), view.getFloat32(offset + 8, true)];
        const v2 = [view.getFloat32(offset + 12, true), view.getFloat32(offset + 16, true), view.getFloat32(offset + 20, true)];
        const v3 = [view.getFloat32(offset + 24, true), view.getFloat32(offset + 28, true), view.getFloat32(offset + 32, true)];
        triangles.push([v1, v2, v3]);
        offset += 38;
      }
    }
  }

  if (triangles.length === 0) {
    throw new Error('Could not parse triangles from STL file.');
  }

  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  let signedVol = 0;

  for (const [a, b, c] of triangles) {
    for (const p of [a, b, c]) {
      if (p[0] < minX) minX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[2] < minZ) minZ = p[2];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] > maxY) maxY = p[1];
      if (p[2] > maxZ) maxZ = p[2];
    }
    signedVol +=
      (a[0] * (b[1] * c[2] - b[2] * c[1]) -
        a[1] * (b[0] * c[2] - b[2] * c[0]) +
        a[2] * (b[0] * c[1] - b[1] * c[0])) /
      6;
  }

  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  const cz = (minZ + maxZ) / 2;
  const dx = Math.max(1, Math.round(maxX - minX));
  const dy = Math.max(1, Math.round(maxY - minY));
  const dz = Math.max(1, Math.round(maxZ - minZ));
  const maxDim = Math.max(dx, dy, dz, 1);
  const scale = 120 / maxDim;

  const stride = Math.max(1, Math.ceil(triangles.length / 2600));
  const sampled = [];
  for (let i = 0; i < triangles.length; i += stride) {
    const [a, b, c] = triangles[i];
    sampled.push([
      [(a[0] - cx) * scale, (a[1] - cy) * scale, (a[2] - cz) * scale],
      [(b[0] - cx) * scale, (b[1] - cy) * scale, (b[2] - cz) * scale],
      [(c[0] - cx) * scale, (c[1] - cy) * scale, (c[2] - cz) * scale],
    ]);
  }

  const volumeCm3 = Math.max(4, Math.round(Math.abs(signedVol) / 1000));
  return {
    name: filename,
    triangles: sampled,
    dims: { x: dx, y: dy, z: dz },
    volumeCm3,
  };
}

export class MeshViewer {
  constructor(canvases, { onRotationChange } = {}) {
    this.canvases = canvases.filter(Boolean);
    this.onRotationChange = onRotationChange;
    this.model = PRESET_MODELS.vase();
    this.yaw = 0.55;
    this.pitch = 0.34;
    this.zoom = 1;
    this.autoRotate = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.dragging = false;
    this.lastPos = null;
    this.rafId = null;

    this.#bindEvents();
    this.#renderAll();
    if (this.autoRotate) this.#startLoop();
    this.onRotationChange?.(this.autoRotate);
  }

  setModel(modelData) {
    this.model = modelData;
    this.#renderAll();
  }

  resetView() {
    this.yaw = 0.55;
    this.pitch = 0.34;
    this.zoom = 1;
    this.#renderAll();
  }

  redraw() {
    this.#renderAll();
  }

  toggleAutoRotate() {
    this.autoRotate = !this.autoRotate;
    if (this.autoRotate) {
      this.#startLoop();
    } else if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
      this.#renderAll();
    }
    this.onRotationChange?.(this.autoRotate);
    return this.autoRotate;
  }

  #startLoop() {
    if (this.rafId) return;
    const tick = () => {
      if (!this.autoRotate) {
        this.rafId = null;
        return;
      }
      if (!this.dragging) {
        this.yaw += 0.008;
      }
      this.#renderAll();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  #bindEvents() {
    for (const canvas of this.canvases) {
      canvas.addEventListener('pointerdown', (e) => {
        this.dragging = true;
        this.lastPos = { x: e.clientX, y: e.clientY };
        canvas.setPointerCapture(e.pointerId);
      });

      canvas.addEventListener('pointermove', (e) => {
        if (!this.dragging || !this.lastPos) return;
        const dx = e.clientX - this.lastPos.x;
        const dy = e.clientY - this.lastPos.y;
        this.lastPos = { x: e.clientX, y: e.clientY };
        this.yaw += dx * 0.01;
        this.pitch = Math.max(-1.2, Math.min(1.2, this.pitch + dy * 0.01));
        this.#renderAll();
      });

      const endDrag = () => {
        this.dragging = false;
        this.lastPos = null;
      };
      canvas.addEventListener('pointerup', endDrag);
      canvas.addEventListener('pointercancel', endDrag);

      canvas.addEventListener('keydown', (e) => {
        const step = 0.14;
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          this.yaw -= step;
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          this.yaw += step;
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          this.pitch = Math.max(-1.2, this.pitch - step);
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          this.pitch = Math.min(1.2, this.pitch + step);
        } else if (e.key === 'r' || e.key === 'R') {
          this.resetView();
          return;
        } else {
          return;
        }
        this.#renderAll();
      });
    }

    window.addEventListener('resize', () => this.#renderAll());
  }

  #renderAll() {
    for (const canvas of this.canvases) {
      if (canvas.offsetParent === null && !canvas.closest('dialog[open]')) continue;
      this.#drawCanvas(canvas);
    }
  }

  #drawCanvas(canvas) {
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.round(rect.width * dpr);
    const height = Math.round(rect.height * dpr);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }

    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const w = rect.width;
    const h = rect.height;
    ctx.clearRect(0, 0, w, h);

    const isLight =
      document.documentElement.dataset.theme === 'light' ||
      document.querySelector('meta[name="color-scheme"]')?.content === 'light';

    // Drafting grid lines adapted to active theme
    ctx.strokeStyle = isLight ? 'rgba(24, 24, 27, 0.08)' : 'rgba(248, 247, 244, 0.08)';
    ctx.lineWidth = 1;
    const step = 28;
    for (let gx = (w % step) / 2; gx < w; gx += step) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, h);
      ctx.stroke();
    }
    for (let gy = (h % step) / 2; gy < h; gy += step) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(w, gy);
      ctx.stroke();
    }

    const cosY = Math.cos(this.yaw);
    const sinY = Math.sin(this.yaw);
    const cosP = Math.cos(this.pitch);
    const sinP = Math.sin(this.pitch);
    const scale = (Math.min(w, h) / 215) * this.zoom;
    const cx = w / 2;
    const cy = h / 2 + 6;
    const dist = 360;

    const project = ([x, y, z]) => {
      const rx = x * cosY - z * sinY;
      const rz = x * sinY + z * cosY;
      const ry = y * cosP - rz * sinP;
      const fz = y * sinP + rz * cosP;
      const p = dist / (dist + fz);
      return [cx + rx * scale * p, cy - ry * scale * p, fz, rx, ry];
    };

    const drawList = [];
    for (const tri of this.model.triangles) {
      const p0 = project(tri[0]);
      const p1 = project(tri[1]);
      const p2 = project(tri[2]);

      const ux = p1[3] - p0[3];
      const uy = p1[4] - p0[4];
      const uz = p1[2] - p0[2];
      const vx = p2[3] - p0[3];
      const vy = p2[4] - p0[4];
      const vz = p2[2] - p0[2];

      const nx = uy * vz - uz * vy;
      const ny = uz * vx - ux * vz;
      const nz = ux * vy - uy * vx;
      const len = Math.hypot(nx, ny, nz) || 1;
      const l = Math.max(0.2, Math.min(1, (nx * -0.45 + ny * 0.55 - nz * 0.7) / len));

      drawList.push({
        depth: (p0[2] + p1[2] + p2[2]) / 3,
        p0,
        p1,
        p2,
        light: l,
      });
    }

    drawList.sort((a, b) => b.depth - a.depth);

    for (const face of drawList) {
      if (isLight) {
        const v = Math.round(46 + face.light * 155);
        ctx.fillStyle = `rgb(${Math.min(248, v + 12)}, ${Math.min(242, v + 4)}, ${Math.min(234, v - 6)})`;
        ctx.strokeStyle = 'rgba(24, 24, 27, 0.28)';
      } else {
        const v = Math.round(38 + face.light * 170);
        ctx.fillStyle = `rgb(${Math.min(248, v + 18)}, ${Math.min(238, v + 4)}, ${Math.min(226, v - 10)})`;
        ctx.strokeStyle = 'rgba(17, 17, 19, 0.48)';
      }
      ctx.lineWidth = 0.6;
      ctx.beginPath();
      ctx.moveTo(face.p0[0], face.p0[1]);
      ctx.lineTo(face.p1[0], face.p1[1]);
      ctx.lineTo(face.p2[0], face.p2[1]);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }
}
