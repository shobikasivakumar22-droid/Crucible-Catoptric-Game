/**
 * ============================================================================
 * CRUCIBLE CATOPTRIC — Phase 01: Core Engine & Foundry Environment
 * Modular Vanilla JavaScript Architecture (HTML5 Canvas)
 * ============================================================================
 */

"use strict";

/* --------------------------------------------------------------------------
   1. Configuration, States & Foundry Theme
   -------------------------------------------------------------------------- */
const GameState = Object.freeze({
  MENU: "MENU",
  LEVEL_SELECT: "LEVEL_SELECT",
  PLAYING: "PLAYING",
  PAUSED: "PAUSED",
});

const THEME = Object.freeze({
  bgFloor: "#120e0f",
  bgTile: "#181314",
  tileStroke: "#261e1f",
  rivet: "#3b2f2d",
  lavaDeep: "#9e1f00",
  lavaMid: "#ff4800",
  lavaBright: "#ffae38",
  sunCore: "#fff7d6",
  sunGold: "#ffd45e",
  sunGlow: "rgba(255, 212, 94, 0.16)",
  brassDark: "#5e431c",
  brassMid: "#b8863b",
  brassBright: "#f0c26c",
  mirrorSilver: "#e8eef5",
  obsidian: "#201b1c",
  obsidianEdge: "#4a3e3c",
});

/* --------------------------------------------------------------------------
   2. Level Architecture (5 Playable Foundry Chambers Prepared)
   Coordinates are normalized (0.0 – 1.0) relative to the chamber bounds
   so every chamber scales cleanly across any canvas resolution.
   -------------------------------------------------------------------------- */
const LEVELS = [
  {
    id: 1,
    code: "CHAMBER I",
    name: "Hearth of Dawn",
    subtitle: "Single parabolic mirror alignment",
    difficulty: "Apprentice",
    lavaChannels: [
      { x1: 0.08, y1: 0.86, x2: 0.92, y2: 0.86, width: 22 },
    ],
    emitter: { x: 0.12, y: 0.50, angle: 0 },
    receivers: [{ id: "R1", x: 0.82, y: 0.24, radius: 24 }],
    obstacles: [{ x: 0.48, y: 0.24, w: 0.06, h: 0.18 }],
    reflectors: [
      { id: "M1", x: 0.50, y: 0.54, angle: -Math.PI / 4, radius: 34, movable: true },
    ],
  },
  {
    id: 2,
    code: "CHAMBER II",
    name: "Twin Bellows",
    subtitle: "Dual-mirror relay over molten trench",
    difficulty: "Apprentice",
    lavaChannels: [
      { x1: 0.50, y1: 0.10, x2: 0.50, y2: 0.90, width: 24 },
    ],
    emitter: { x: 0.12, y: 0.26, angle: 0.15 },
    receivers: [{ id: "R1", x: 0.86, y: 0.72, radius: 24 }],
    obstacles: [{ x: 0.30, y: 0.56, w: 0.08, h: 0.14 }],
    reflectors: [
      { id: "M1", x: 0.32, y: 0.28, angle: Math.PI / 3, radius: 34, movable: true },
      { id: "M2", x: 0.70, y: 0.70, angle: -Math.PI / 3, radius: 34, movable: true },
    ],
  },
  {
    id: 3,
    code: "CHAMBER III",
    name: "Slag Conduit",
    subtitle: "Navigate around cast-iron baffles",
    difficulty: "Journeyman",
    lavaChannels: [
      { x1: 0.10, y1: 0.18, x2: 0.90, y2: 0.18, width: 18 },
      { x1: 0.10, y1: 0.82, x2: 0.90, y2: 0.82, width: 18 },
    ],
    emitter: { x: 0.14, y: 0.50, angle: -0.35 },
    receivers: [
      { id: "R1", x: 0.86, y: 0.36, radius: 22 },
      { id: "R2", x: 0.86, y: 0.66, radius: 22 },
    ],
    obstacles: [
      { x: 0.45, y: 0.36, w: 0.06, h: 0.28 },
    ],
    reflectors: [
      { id: "M1", x: 0.30, y: 0.36, angle: 0.6, radius: 32, movable: true },
      { id: "M2", x: 0.64, y: 0.64, angle: -0.5, radius: 32, movable: true },
      { id: "M3", x: 0.64, y: 0.34, angle: 2.4, radius: 32, movable: true },
    ],
  },
  {
    id: 4,
    code: "CHAMBER IV",
    name: "Crucible Crown",
    subtitle: "Cross-chamber solar convergence",
    difficulty: "Artificer",
    lavaChannels: [
      { x1: 0.25, y1: 0.12, x2: 0.75, y2: 0.88, width: 20 },
    ],
    emitter: { x: 0.50, y: 0.14, angle: Math.PI / 2 },
    receivers: [{ id: "R1", x: 0.50, y: 0.84, radius: 24 }],
    obstacles: [
      { x: 0.44, y: 0.44, w: 0.12, h: 0.12 },
    ],
    reflectors: [
      { id: "M1", x: 0.24, y: 0.40, angle: 0.4, radius: 32, movable: true },
      { id: "M2", x: 0.76, y: 0.40, angle: 2.7, radius: 32, movable: true },
      { id: "M3", x: 0.24, y: 0.72, angle: -0.6, radius: 32, movable: true },
    ],
  },
  {
    id: 5,
    code: "CHAMBER V",
    name: "Solar Zenith",
    subtitle: "Masterwork four-mirror foundry array",
    difficulty: "Grandmaster",
    lavaChannels: [
      { x1: 0.12, y1: 0.14, x2: 0.88, y2: 0.14, width: 18 },
      { x1: 0.12, y1: 0.86, x2: 0.88, y2: 0.86, width: 18 },
      { x1: 0.50, y1: 0.14, x2: 0.50, y2: 0.86, width: 16 },
    ],
    emitter: { x: 0.12, y: 0.50, angle: 0 },
    receivers: [
      { id: "R1", x: 0.88, y: 0.30, radius: 22 },
      { id: "R2", x: 0.88, y: 0.70, radius: 22 },
    ],
    obstacles: [
      { x: 0.33, y: 0.42, w: 0.05, h: 0.16 },
      { x: 0.65, y: 0.42, w: 0.05, h: 0.16 },
    ],
    reflectors: [
      { id: "M1", x: 0.22, y: 0.32, angle: 0.75, radius: 30, movable: true },
      { id: "M2", x: 0.22, y: 0.68, angle: -0.75, radius: 30, movable: true },
      { id: "M3", x: 0.76, y: 0.32, angle: 2.35, radius: 30, movable: true },
      { id: "M4", x: 0.76, y: 0.68, angle: -2.35, radius: 30, movable: true },
    ],
  },
];

/* --------------------------------------------------------------------------
   3. Ambient Ember Particle System
   -------------------------------------------------------------------------- */
class ParticleSystem {
  constructor(count = 42) {
    this.particles = [];
    this.maxCount = count;
  }

  seed(width, height) {
    this.particles = [];
    for (let i = 0; i < this.maxCount; i++) {
      this.particles.push(this._createParticle(width, height, true));
    }
  }

  _createParticle(width, height, randomY = false) {
    return {
      x: Math.random() * width,
      y: randomY ? Math.random() * height : height + 10,
      vx: (Math.random() - 0.5) * 18,
      vy: -(16 + Math.random() * 28),
      size: 1.2 + Math.random() * 2.4,
      alpha: 0.3 + Math.random() * 0.6,
      life: Math.random() * 4 + 2,
      maxLife: 6,
    };
  }

  update(dt, width, height) {
    if (width <= 0 || height <= 0) return;
    if (this.particles.length === 0) this.seed(width, height);

    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      p.x += p.vx * dt + Math.sin(p.life * 2.2) * 6 * dt;
      p.y += p.vy * dt;
      p.life -= dt;

      if (p.y < -12 || p.life <= 0) {
        this.particles[i] = this._createParticle(width, height, false);
      }
    }
  }

  render(ctx) {
    ctx.save();
    for (const p of this.particles) {
      const fade = Math.max(0, Math.min(1, p.life / 1.5));
      ctx.globalAlpha = p.alpha * fade;
      ctx.fillStyle = p.size > 2.4 ? THEME.sunGold : THEME.lavaBright;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

/* --------------------------------------------------------------------------
   4. Input Manager (Keyboard + Mouse + Wheel)
   -------------------------------------------------------------------------- */
class InputManager {
  constructor(canvas, callbacks) {
    this.canvas = canvas;
    this.callbacks = callbacks;
    this.keys = new Set();
    this.pointer = { x: 0, y: 0, isDown: false, inside: false };

    this._bindEvents();
  }

  _bindEvents() {
    window.addEventListener("keydown", (e) => this._onKeyDown(e));
    window.addEventListener("keyup", (e) => this._onKeyUp(e));

    this.canvas.addEventListener("mousemove", (e) => this._onMouseMove(e));
    this.canvas.addEventListener("mousedown", (e) => this._onMouseDown(e));
    window.addEventListener("mouseup", (e) => this._onMouseUp(e));
    this.canvas.addEventListener("mouseleave", () => {
      this.pointer.inside = false;
    });
    this.canvas.addEventListener(
      "wheel",
      (e) => this._onWheel(e),
      { passive: false }
    );
  }

  _getCanvasPoint(e) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  }

  _onKeyDown(e) {
    const key = e.key.toLowerCase();
    this.keys.add(key);

    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) {
      e.preventDefault();
    }

    this.callbacks.onKeyPress?.(key, e);
  }

  _onKeyUp(e) {
    this.keys.delete(e.key.toLowerCase());
  }

  _onMouseMove(e) {
    const pt = this._getCanvasPoint(e);
    this.pointer.x = pt.x;
    this.pointer.y = pt.y;
    this.pointer.inside = true;
    this.callbacks.onPointerMove?.(pt.x, pt.y);
  }

  _onMouseDown(e) {
    if (e.button !== 0) return;
    const pt = this._getCanvasPoint(e);
    this.pointer.x = pt.x;
    this.pointer.y = pt.y;
    this.pointer.isDown = true;
    this.callbacks.onPointerDown?.(pt.x, pt.y);
  }

  _onMouseUp(e) {
    if (!this.pointer.isDown) return;
    const pt = this._getCanvasPoint(e);
    this.pointer.isDown = false;
    this.callbacks.onPointerUp?.(pt.x, pt.y);
  }

  _onWheel(e) {
    e.preventDefault();
    const delta = Math.sign(e.deltaY);
    this.callbacks.onWheel?.(delta);
  }

  isKeyHeld(key) {
    return this.keys.has(key.toLowerCase());
  }
}

/* --------------------------------------------------------------------------
   5. Modular 2D Canvas Foundry Renderer
   -------------------------------------------------------------------------- */
class FoundryRenderer {
  constructor(ctx) {
    this.ctx = ctx;
  }

  renderFrame(scene, timeSec, width, height, particles) {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, width, height);

    this.drawFoundryFloor(width, height);

    if (scene) {
      this.drawLavaChannels(scene.lavaChannels, timeSec, width, height);
      this.drawObstacles(scene.obstacles, width, height);
      this.drawSunEmitter(scene.emitter, timeSec, width, height);
      this.drawReceivers(scene.receivers, timeSec, width, height);
      this.drawReflectors(
        scene.reflectors,
        scene.selectedReflectorId,
        scene.hoveredReflectorId,
        width,
        height
      );
    }

    particles.render(ctx);
    this.drawVignette(width, height);
  }

  drawFoundryFloor(width, height) {
    const ctx = this.ctx;
    ctx.fillStyle = THEME.bgFloor;
    ctx.fillRect(0, 0, width, height);

    const tileSize = 56;
    ctx.strokeStyle = THEME.tileStroke;
    ctx.lineWidth = 1;

    ctx.beginPath();
    for (let x = 0; x <= width; x += tileSize) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
    }
    for (let y = 0; y <= height; y += tileSize) {
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
    }
    ctx.stroke();

    // Subtle cast-iron corner rivets
    ctx.fillStyle = THEME.rivet;
    for (let x = tileSize; x < width; x += tileSize * 2) {
      for (let y = tileSize; y < height; y += tileSize * 2) {
        ctx.fillRect(x - 1.5, y - 1.5, 3, 3);
      }
    }
  }

  drawLavaChannels(channels, timeSec, width, height) {
    const ctx = this.ctx;
    const pulse = 0.82 + Math.sin(timeSec * 2.4) * 0.18;

    for (const ch of channels) {
      const x1 = ch.x1 * width;
      const y1 = ch.y1 * height;
      const x2 = ch.x2 * width;
      const y2 = ch.y2 * height;

      ctx.save();
      ctx.lineCap = "round";

      // Outer molten glow
      ctx.strokeStyle = `rgba(255, 72, 0, ${0.22 * pulse})`;
      ctx.lineWidth = ch.width + 22;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      // Recessed iron trench
      ctx.strokeStyle = THEME.lavaDeep;
      ctx.lineWidth = ch.width;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      // Molten core stream
      ctx.strokeStyle = THEME.lavaMid;
      ctx.lineWidth = ch.width * 0.58;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      // Bright incandescent filament
      ctx.strokeStyle = THEME.lavaBright;
      ctx.globalAlpha = 0.65 * pulse;
      ctx.lineWidth = ch.width * 0.22;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      ctx.restore();
    }
  }

  drawObstacles(obstacles, width, height) {
    const ctx = this.ctx;
    for (const obs of obstacles) {
      const x = obs.x * width;
      const y = obs.y * height;
      const w = obs.w * width;
      const h = obs.h * height;

      ctx.save();
      ctx.fillStyle = THEME.obsidian;
      ctx.strokeStyle = THEME.obsidianEdge;
      ctx.lineWidth = 2;
      ctx.fillRect(x, y, w, h);
      ctx.strokeRect(x, y, w, h);

      // Inner bevel
      ctx.strokeStyle = "rgba(255, 255, 255, 0.05)";
      ctx.strokeRect(x + 4, y + 4, Math.max(0, w - 8), Math.max(0, h - 8));
      ctx.restore();
    }
  }

  drawSunEmitter(emitter, timeSec, width, height) {
    const ctx = this.ctx;
    const x = emitter.x * width;
    const y = emitter.y * height;
    const pulse = 1 + Math.sin(timeSec * 3.1) * 0.06;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(emitter.angle);

    // Golden sunlight aperture cone (visual preview for Phase 01)
    const coneLen = Math.min(width, height) * 0.34;
    const grad = ctx.createLinearGradient(0, 0, coneLen, 0);
    grad.addColorStop(0, "rgba(255, 240, 180, 0.38)");
    grad.addColorStop(1, "rgba(255, 212, 94, 0)");

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(14, -10);
    ctx.lineTo(coneLen, -42);
    ctx.lineTo(coneLen, 42);
    ctx.lineTo(14, 10);
    ctx.closePath();
    ctx.fill();

    // Brass emitter housing
    ctx.fillStyle = THEME.brassDark;
    ctx.strokeStyle = THEME.brassBright;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Radiant solar core
    ctx.fillStyle = THEME.sunGold;
    ctx.beginPath();
    ctx.arc(0, 0, 11 * pulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = THEME.sunCore;
    ctx.beginPath();
    ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  drawReceivers(receivers, timeSec, width, height) {
    const ctx = this.ctx;
    const shimmer = 0.75 + Math.sin(timeSec * 2.8) * 0.25;

    for (const rec of receivers) {
      const x = rec.x * width;
      const y = rec.y * height;
      const r = rec.radius;

      ctx.save();
      ctx.translate(x, y);

      // Outer crucible ring
      ctx.fillStyle = "#1a1412";
      ctx.strokeStyle = THEME.brassMid;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Solar crystal socket
      ctx.strokeStyle = `rgba(255, 212, 94, ${0.45 * shimmer})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = `rgba(255, 190, 72, ${0.25 * shimmer})`;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.42, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  }

  drawReflectors(reflectors, selectedId, hoveredId, width, height) {
    const ctx = this.ctx;

    for (const ref of reflectors) {
      const x = ref.x * width;
      const y = ref.y * height;
      const isSelected = ref.id === selectedId;
      const isHovered = ref.id === hoveredId;

      ctx.save();
      ctx.translate(x, y);

      // Selection or hover halo
      if (isSelected || isHovered) {
        ctx.strokeStyle = isSelected ? THEME.sunGold : "rgba(255, 212, 94, 0.45)";
        ctx.lineWidth = isSelected ? 2 : 1.5;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.arc(0, 0, ref.radius + 8, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      ctx.rotate(ref.angle);

      // Parabolic brass backing
      ctx.strokeStyle = THEME.brassMid;
      ctx.lineWidth = 7;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(-8, 0, ref.radius, -0.78, 0.78);
      ctx.stroke();

      // Reflective silver-gold inner face
      ctx.strokeStyle = THEME.mirrorSilver;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(-6, 0, ref.radius - 1, -0.74, 0.74);
      ctx.stroke();

      // Focal normal indicator
      ctx.strokeStyle = isSelected ? THEME.sunGold : "rgba(240, 194, 108, 0.45)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(ref.radius - 8, 0);
      ctx.lineTo(ref.radius + 10, 0);
      ctx.stroke();

      // Center pivot stud
      ctx.fillStyle = isSelected ? THEME.sunGold : THEME.brassBright;
      ctx.beginPath();
      ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  }

  drawVignette(width, height) {
    const ctx = this.ctx;
    const grad = ctx.createRadialGradient(
      width * 0.5,
      height * 0.5,
      Math.min(width, height) * 0.3,
      width * 0.5,
      height * 0.5,
      Math.max(width, height) * 0.75
    );
    grad.addColorStop(0, "rgba(0, 0, 0, 0)");
    grad.addColorStop(1, "rgba(6, 4, 5, 0.58)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
  }
}

/* --------------------------------------------------------------------------
   5B. Full-Screen Steampunk Menu Backdrop Renderer
   -------------------------------------------------------------------------- */
class MenuBackdropRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.width = 0;
    this.height = 0;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.particles = new ParticleSystem(85);
  }

  resize() {
    this.width = Math.max(1, window.innerWidth);
    this.height = Math.max(1, window.innerHeight);
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.particles.seed(this.width, this.height);
    this.menuBackdrop.resize();
  }

  setEmberMode(mode) {
    const target = mode === "off" ? 0 : mode === "low" ? 30 : 85;
    this.particles.maxCount = target;
    this.particles.seed(this.width, this.height);
    this.menuBackdrop.resize();
  }

  render(dt, timeSec, settings) {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    if (w <= 0 || h <= 0) return;

    ctx.clearRect(0, 0, w, h);

    // 1. Deep foundry vault gradient
    const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
    bgGrad.addColorStop(0, "#0b0809");
    bgGrad.addColorStop(0.55, "#140e0f");
    bgGrad.addColorStop(1, "#260e05");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // 2. Subtle overhead golden catoptric sunbeam
    if (settings.glow) {
      const beamGrad = ctx.createLinearGradient(w * 0.5, 0, w * 0.5, h * 0.85);
      beamGrad.addColorStop(0, "rgba(255, 224, 120, 0.22)");
      beamGrad.addColorStop(0.55, "rgba(255, 180, 60, 0.07)");
      beamGrad.addColorStop(1, "rgba(255, 120, 20, 0)");
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(w * 0.43, 0);
      ctx.lineTo(w * 0.57, 0);
      ctx.lineTo(w * 0.74, h * 0.9);
      ctx.lineTo(w * 0.26, h * 0.9);
      ctx.closePath();
      ctx.fill();
    }

    // 3. Foundry iron structural trusses
    ctx.strokeStyle = "rgba(58, 44, 40, 0.42)";
    ctx.lineWidth = 3;
    for (let i = 1; i <= 4; i++) {
      const x = (w / 5) * i;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }

    // 4. Animated Steampunk Machinery (Gears & Pistons)
    const machTime = settings.machinery ? timeSec : 0;
    this._drawGear(w * 0.08, h * 0.24, 78, 14, machTime * 0.35, "#3d2d1c", "#b8863b");
    this._drawGear(w * 0.16, h * 0.37, 52, 10, -machTime * 0.52 + 0.2, "#2b211e", "#8f6528");
    this._drawGear(w * 0.91, h * 0.22, 86, 16, -machTime * 0.3, "#38291a", "#b8863b");
    this._drawGear(w * 0.83, h * 0.38, 48, 10, machTime * 0.54, "#2b211e", "#8f6528");
    this._drawGear(w * 0.06, h * 0.68, 62, 12, machTime * 0.42, "#2c221d", "#9a6d2c");
    this._drawGear(w * 0.94, h * 0.66, 66, 12, -machTime * 0.38, "#2c221d", "#9a6d2c");

    this._drawPiston(w * 0.11, h * 0.78, machTime, 1);
    this._drawPiston(w * 0.89, h * 0.78, machTime + 1.4, -1);

    // 5. Animated Molten Lava River at the base
    this._drawMoltenLava(w, h, timeSec, settings.glow);

    // 6. Floating Sparks & Embers
    if (this.particles.maxCount > 0) {
      this.particles.update(dt, w, h);
      this.particles.render(ctx);
    }
  }

  _drawGear(cx, cy, radius, teeth, angle, fillColor, strokeColor) {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.globalAlpha = 0.55;

    const innerR = radius * 0.82;
    const toothDepth = radius * 0.16;

    ctx.fillStyle = fillColor;
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 2;

    ctx.beginPath();
    for (let i = 0; i < teeth; i++) {
      const a0 = (i / teeth) * Math.PI * 2;
      const a1 = ((i + 0.35) / teeth) * Math.PI * 2;
      const a2 = ((i + 0.5) / teeth) * Math.PI * 2;
      const a3 = ((i + 0.85) / teeth) * Math.PI * 2;

      const rOut = innerR + toothDepth;
      if (i === 0) ctx.moveTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
      ctx.lineTo(Math.cos(a1) * rOut, Math.sin(a1) * rOut);
      ctx.lineTo(Math.cos(a2) * rOut, Math.sin(a2) * rOut);
      ctx.lineTo(Math.cos(a3) * innerR, Math.sin(a3) * innerR);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner spokes ring
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.54, 0, Math.PI * 2);
    ctx.stroke();

    for (let s = 0; s < 4; s++) {
      const sa = (s * Math.PI) / 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(sa) * radius * 0.18, Math.sin(sa) * radius * 0.18);
      ctx.lineTo(Math.cos(sa) * radius * 0.54, Math.sin(sa) * radius * 0.54);
      ctx.stroke();
    }

    ctx.fillStyle = strokeColor;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.14, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  _drawPiston(x, baseY, timeSec, dir) {
    const ctx = this.ctx;
    const stroke = Math.sin(timeSec * 2.1) * 18;
    ctx.save();
    ctx.globalAlpha = 0.45;
    ctx.fillStyle = "#261d1c";
    ctx.strokeStyle = "#8c652c";
    ctx.lineWidth = 2;

    // Cylinder housing
    ctx.fillRect(x - 16, baseY - 70, 32, 70);
    ctx.strokeRect(x - 16, baseY - 70, 32, 70);

    // Moving rod
    ctx.fillStyle = "#b8863b";
    ctx.fillRect(x - 5, baseY - 115 + stroke, 10, 52);
    ctx.fillRect(x - 14 * dir, baseY - 122 + stroke, 28 * dir, 10);
    ctx.restore();
  }

  _drawMoltenLava(w, h, timeSec, glowEnabled) {
    const ctx = this.ctx;
    const baseY = h * 0.87;

    if (glowEnabled) {
      const glow = ctx.createLinearGradient(0, baseY - 90, 0, h);
      glow.addColorStop(0, "rgba(255, 72, 0, 0)");
      glow.addColorStop(0.6, "rgba(255, 85, 0, 0.28)");
      glow.addColorStop(1, "rgba(255, 145, 30, 0.52)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, baseY - 90, w, h - (baseY - 90));
    }

    // Back magma wave
    ctx.fillStyle = "#9e1f00";
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w; x += 24) {
      const y = baseY + Math.sin(x * 0.012 + timeSec * 1.4) * 9;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    // Bright molten stream
    const lavaGrad = ctx.createLinearGradient(0, baseY, 0, h);
    lavaGrad.addColorStop(0, "#ff8c1a");
    lavaGrad.addColorStop(0.45, "#ff4500");
    lavaGrad.addColorStop(1, "#7a1400");
    ctx.fillStyle = lavaGrad;
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w; x += 20) {
      const y = baseY + 12 + Math.cos(x * 0.016 - timeSec * 1.9) * 7;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();
  }
}

/* --------------------------------------------------------------------------
   6. Game Engine & State Management
   -------------------------------------------------------------------------- */
class GameEngine {
  constructor() {
    this.canvas = document.getElementById("game-canvas");
    this.stage = document.getElementById("stage-container");
    this.ctx = this.canvas.getContext("2d");

    this.renderer = new FoundryRenderer(this.ctx);
    this.menuBackdrop = new MenuBackdropRenderer(document.getElementById("menu-canvas"));
    this.particles = new ParticleSystem(45);

    this.settings = {
      embers: "high",
      machinery: true,
      glow: true,
    };

    this.state = GameState.MENU;
    this.currentLevelIndex = 0;
    this.scene = null;

    this.width = 0;
    this.height = 0;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.draggingReflectorId = null;
    this.dragOffset = { x: 0, y: 0 };

    this.lastTime = 0;
    this.elapsedTime = 0;

    this._cacheDOM();
    this._buildLevelCards();
    this._bindUI();

    this.input = new InputManager(this.canvas, {
      onKeyPress: (key) => this._handleKeyPress(key),
      onPointerMove: (x, y) => this._handlePointerMove(x, y),
      onPointerDown: (x, y) => this._handlePointerDown(x, y),
      onPointerUp: () => this._handlePointerUp(),
      onWheel: (delta) => this._handleWheel(delta),
    });

    window.addEventListener("resize", () => this.resize());
    this.resize();
    this.loadLevel(0);
    this.setState(GameState.MENU);

    requestAnimationFrame((ts) => this._loop(ts));
  }

  _cacheDOM() {
    this.ui = {
      overlayMenu: document.getElementById("overlay-menu"),
      overlayLevels: document.getElementById("overlay-levels"),
      overlayPause: document.getElementById("overlay-pause"),
      overlayHowTo: document.getElementById("overlay-howto"),
      overlaySettings: document.getElementById("overlay-settings"),
      overlayCredits: document.getElementById("overlay-credits"),
      levelsGrid: document.getElementById("levels-grid"),
      hudLevelLabel: document.getElementById("hud-level-label"),
      hudStateValue: document.getElementById("hud-state-value"),
      hudSelectedValue: document.getElementById("hud-selected-value"),
      hudAngleValue: document.getElementById("hud-angle-value"),
      pauseChamberName: document.getElementById("pause-chamber-name"),
      statusHint: document.getElementById("status-hint"),
    };
  }

  _buildLevelCards() {
    this.ui.levelsGrid.innerHTML = "";
    LEVELS.forEach((lvl, index) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "level-card";
      card.dataset.index = String(index);
      card.innerHTML = `
        <span class="level-card-num">${lvl.code} &bull; ${lvl.difficulty.toUpperCase()}</span>
        <span class="level-card-title">${lvl.name}</span>
        <span class="level-card-meta">${lvl.subtitle}</span>
      `;
      card.addEventListener("click", () => {
        this.loadLevel(index);
        this.setState(GameState.PLAYING);
      });
      this.ui.levelsGrid.appendChild(card);
    });
  }

  _bindUI() {
    document.getElementById("btn-start").addEventListener("click", () => {
      this.setState(GameState.PLAYING);
    });
    document.getElementById("btn-open-levels").addEventListener("click", () => {
      this.setState(GameState.LEVEL_SELECT);
    });
    document.getElementById("btn-levels").addEventListener("click", () => {
      this.setState(GameState.LEVEL_SELECT);
    });
    document.getElementById("btn-close-levels").addEventListener("click", () => {
      this.setState(this._returnToMenuOnLevelClose ? GameState.MENU : GameState.PLAYING);
    });
    document.getElementById("btn-reset").addEventListener("click", () => {
      this.loadLevel(this.currentLevelIndex);
    });
    document.getElementById("btn-pause").addEventListener("click", () => {
      this.togglePause();
    });
    document.getElementById("btn-resume").addEventListener("click", () => {
      this.setState(GameState.PLAYING);
    });
    document.getElementById("btn-pause-reset").addEventListener("click", () => {
      this.loadLevel(this.currentLevelIndex);
      this.setState(GameState.PLAYING);
    });
    document.getElementById("btn-to-menu").addEventListener("click", () => {
      this.setState(GameState.MENU);
    });

    // Main Menu secondary modals (How To Play, Settings, Credits)
    document.getElementById("btn-how-to-play").addEventListener("click", () => {
      this._openMenuModal(this.ui.overlayHowTo);
    });
    document.getElementById("btn-close-howto").addEventListener("click", () => {
      this._closeMenuModals();
    });

    document.getElementById("btn-settings").addEventListener("click", () => {
      this._openMenuModal(this.ui.overlaySettings);
    });
    document.getElementById("btn-close-settings").addEventListener("click", () => {
      this._closeMenuModals();
    });

    document.getElementById("btn-credits").addEventListener("click", () => {
      this._openMenuModal(this.ui.overlayCredits);
    });
    document.getElementById("btn-close-credits").addEventListener("click", () => {
      this._closeMenuModals();
    });

    // Live Settings Controls
    document.getElementById("setting-embers").addEventListener("change", (e) => {
      this.settings.embers = e.target.value;
      this.menuBackdrop.setEmberMode(this.settings.embers);
      this.particles.maxCount =
        this.settings.embers === "off" ? 0 : this.settings.embers === "low" ? 18 : 45;
      this.particles.seed(this.width, this.height);
    });
    document.getElementById("setting-machinery").addEventListener("change", (e) => {
      this.settings.machinery = e.target.checked;
    });
    document.getElementById("setting-glow").addEventListener("change", (e) => {
      this.settings.glow = e.target.checked;
      this.ui.overlayMenu.classList.toggle("no-glow", !this.settings.glow);
    });
  }

  _openMenuModal(modalEl) {
    this._closeMenuModals();
    modalEl?.classList.remove("hidden");
  }

  _closeMenuModals() {
    this.ui.overlayHowTo.classList.add("hidden");
    this.ui.overlaySettings.classList.add("hidden");
    this.ui.overlayCredits.classList.add("hidden");
  }

  resize() {
    const rect = this.stage.getBoundingClientRect();
    this.width = Math.max(1, rect.width);
    this.height = Math.max(1, rect.height);
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    this.particles.seed(this.width, this.height);
    this.menuBackdrop.resize();
  }

  loadLevel(index) {
    const safeIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
    this.currentLevelIndex = safeIndex;
    const blueprint = LEVELS[safeIndex];

    // Deep clone mutable chamber entities
    this.scene = {
      id: blueprint.id,
      code: blueprint.code,
      name: blueprint.name,
      lavaChannels: blueprint.lavaChannels.map((c) => ({ ...c })),
      emitter: { ...blueprint.emitter },
      receivers: blueprint.receivers.map((r) => ({ ...r })),
      obstacles: blueprint.obstacles.map((o) => ({ ...o })),
      reflectors: blueprint.reflectors.map((m) => ({ ...m })),
      selectedReflectorId: blueprint.reflectors[0]?.id ?? null,
      hoveredReflectorId: null,
    };

    this._syncLevelCards();
    this._syncHUD();
  }

  setState(nextState) {
    this.state = nextState;
    this._closeMenuModals();

    const showMenuBackdrop =
      nextState === GameState.MENU ||
      (nextState === GameState.LEVEL_SELECT && this._returnToMenuOnLevelClose);

    if (nextState === GameState.MENU) {
      this._returnToMenuOnLevelClose = true;
    } else if (nextState === GameState.PLAYING) {
      this._returnToMenuOnLevelClose = false;
    }

    this.ui.overlayMenu.classList.toggle("hidden", !showMenuBackdrop);
    this.ui.overlayLevels.classList.toggle("hidden", nextState !== GameState.LEVEL_SELECT);
    this.ui.overlayPause.classList.toggle("hidden", nextState !== GameState.PAUSED);

    this._syncHUD();
  }

  togglePause() {
    if (this.state === GameState.PLAYING) {
      this.setState(GameState.PAUSED);
    } else if (this.state === GameState.PAUSED) {
      this.setState(GameState.PLAYING);
    }
  }

  _syncLevelCards() {
    const cards = this.ui.levelsGrid.querySelectorAll(".level-card");
    cards.forEach((card, idx) => {
      card.classList.toggle("is-active", idx === this.currentLevelIndex);
    });
  }

  _syncHUD() {
    if (!this.scene) return;
    this.ui.hudLevelLabel.textContent = `${this.scene.code}: ${this.scene.name}`;
    this.ui.pauseChamberName.textContent = `${this.scene.code} — ${this.scene.name}`;
    this.ui.hudStateValue.textContent = this.state;

    const selected = this._getSelectedReflector();
    if (selected) {
      this.ui.hudSelectedValue.textContent = selected.id;
      const deg = Math.round(((selected.angle * 180) / Math.PI) % 360);
      this.ui.hudAngleValue.textContent = `${deg < 0 ? deg + 360 : deg}°`;
    } else {
      this.ui.hudSelectedValue.textContent = "None";
      this.ui.hudAngleValue.textContent = "—";
    }
  }

  _getSelectedReflector() {
    if (!this.scene || !this.scene.selectedReflectorId) return null;
    return this.scene.reflectors.find((r) => r.id === this.scene.selectedReflectorId) || null;
  }

  _hitTestReflector(px, py) {
    if (!this.scene) return null;
    for (let i = this.scene.reflectors.length - 1; i >= 0; i--) {
      const ref = this.scene.reflectors[i];
      const rx = ref.x * this.width;
      const ry = ref.y * this.height;
      const dist = Math.hypot(px - rx, py - ry);
      if (dist <= ref.radius + 10) {
        return ref;
      }
    }
    return null;
  }

  _handleKeyPress(key) {
    if (key === "escape" || key === "p") {
      if (
        !this.ui.overlayHowTo.classList.contains("hidden") ||
        !this.ui.overlaySettings.classList.contains("hidden") ||
        !this.ui.overlayCredits.classList.contains("hidden")
      ) {
        this._closeMenuModals();
      } else if (this.state === GameState.LEVEL_SELECT) {
        this.setState(this._returnToMenuOnLevelClose ? GameState.MENU : GameState.PLAYING);
      } else {
        this.togglePause();
      }
      return;
    }

    if (this.state !== GameState.PLAYING) return;

    if (key === "r") {
      this.loadLevel(this.currentLevelIndex);
      return;
    }

    if (key === "tab" && this.scene?.reflectors.length) {
      const list = this.scene.reflectors;
      const idx = list.findIndex((r) => r.id === this.scene.selectedReflectorId);
      const next = list[(idx + 1) % list.length];
      this.scene.selectedReflectorId = next.id;
      this._syncHUD();
    }

    // Quick chamber switch keys 1–5
    const num = parseInt(key, 10);
    if (num >= 1 && num <= LEVELS.length) {
      this.loadLevel(num - 1);
    }
  }

  _handlePointerMove(x, y) {
    if (this.state !== GameState.PLAYING || !this.scene) return;

    if (this.draggingReflectorId) {
      const ref = this.scene.reflectors.find((r) => r.id === this.draggingReflectorId);
      if (ref && ref.movable) {
        const nx = (x - this.dragOffset.x) / this.width;
        const ny = (y - this.dragOffset.y) / this.height;
        ref.x = Math.max(0.06, Math.min(0.94, nx));
        ref.y = Math.max(0.08, Math.min(0.92, ny));
      }
      return;
    }

    const hit = this._hitTestReflector(x, y);
    this.scene.hoveredReflectorId = hit ? hit.id : null;
    this.canvas.style.cursor = hit ? "grab" : "crosshair";
  }

  _handlePointerDown(x, y) {
    if (this.state !== GameState.PLAYING || !this.scene) return;

    const hit = this._hitTestReflector(x, y);
    if (hit) {
      this.scene.selectedReflectorId = hit.id;
      if (hit.movable) {
        this.draggingReflectorId = hit.id;
        this.dragOffset.x = x - hit.x * this.width;
        this.dragOffset.y = y - hit.y * this.height;
        this.canvas.style.cursor = "grabbing";
      }
    } else {
      this.scene.selectedReflectorId = null;
    }
    this._syncHUD();
  }

  _handlePointerUp() {
    this.draggingReflectorId = null;
    if (this.state === GameState.PLAYING) {
      this.canvas.style.cursor = this.scene?.hoveredReflectorId ? "grab" : "crosshair";
    }
  }

  _handleWheel(delta) {
    if (this.state !== GameState.PLAYING) return;
    const selected = this._getSelectedReflector();
    if (!selected) return;
    selected.angle += delta * 0.1;
    this._syncHUD();
  }

  _updateControls(dt) {
    if (this.state !== GameState.PLAYING) return;
    const selected = this._getSelectedReflector();
    if (!selected) return;

    let changed = false;
    const moveSpeed = 0.28 * dt;
    const rotSpeed = 2.1 * dt;

    if (selected.movable) {
      if (this.input.isKeyHeld("w") || this.input.isKeyHeld("arrowup")) {
        selected.y = Math.max(0.08, selected.y - moveSpeed);
        changed = true;
      }
      if (this.input.isKeyHeld("s") || this.input.isKeyHeld("arrowdown")) {
        selected.y = Math.min(0.92, selected.y + moveSpeed);
        changed = true;
      }
      if (this.input.isKeyHeld("a") || this.input.isKeyHeld("arrowleft")) {
        selected.x = Math.max(0.06, selected.x - moveSpeed);
        changed = true;
      }
      if (this.input.isKeyHeld("d") || this.input.isKeyHeld("arrowright")) {
        selected.x = Math.min(0.94, selected.x + moveSpeed);
        changed = true;
      }
    }

    if (this.input.isKeyHeld("q")) {
      selected.angle -= rotSpeed;
      changed = true;
    }
    if (this.input.isKeyHeld("e")) {
      selected.angle += rotSpeed;
      changed = true;
    }

    if (changed) {
      this._syncHUD();
    }
  }

  _loop(timestamp) {
    if (!this.lastTime) this.lastTime = timestamp;
    const dt = Math.min(0.05, (timestamp - this.lastTime) / 1000);
    this.lastTime = timestamp;

    if (this.state !== GameState.PAUSED) {
      this.elapsedTime += dt;
      this.particles.update(dt, this.width, this.height);
    }

    if (!this.ui.overlayMenu.classList.contains("hidden")) {
      this.menuBackdrop.render(dt, this.elapsedTime, this.settings);
    }

    this._updateControls(dt);
    this.renderer.renderFrame(
      this.scene,
      this.elapsedTime,
      this.width,
      this.height,
      this.particles
    );

    requestAnimationFrame((ts) => this._loop(ts));
  }
}

/* --------------------------------------------------------------------------
   7. Bootstrap
   -------------------------------------------------------------------------- */
window.addEventListener("DOMContentLoaded", () => {
  window.crucibleGame = new GameEngine();
});
