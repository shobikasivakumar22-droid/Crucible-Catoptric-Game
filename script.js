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
  LEVEL_COMPLETE: "LEVEL_COMPLETE",
  GAME_OVER: "GAME_OVER",
  SETTINGS: "SETTINGS",
});

const THEME = Object.freeze({
  bgFloor: "#061026",
  bgTile: "#0b1a3b",
  tileStroke: "#19336b",
  rivet: "#3b65b8",
  lavaDeep: "#9e1f00",
  lavaMid: "#ff4800",
  lavaBright: "#ffae38",
  sunCore: "#fff9e0",
  sunGold: "#ffd45e",
  sunGlow: "rgba(255, 212, 94, 0.22)",
  cyanGlow: "rgba(56, 189, 248, 0.26)",
  brassDark: "#5e431c",
  brassMid: "#d49b42",
  brassBright: "#ffd46e",
  mirrorSilver: "#e8f4ff",
  obsidian: "#0e1f47",
  obsidianEdge: "#4a78c9",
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
    name: "THE FIRST SPARK",
    subtitle: "Learn reflection & switch basics",
    objective: "Direct sunlight onto the Solar Crucible",
    difficulty: "Tutorial",
    parTime: 25,
    tutorial: true,
    celebration: {
      icon: "☀",
      kicker: "FIRST SPARK IGNITED",
      message: "You awakened the First Spark! The ancient solar forge stirs to life.",
      burstColor: "#ffd45e",
    },
    lavaChannels: [
      { x1: 0.08, y1: 0.88, x2: 0.92, y2: 0.88, width: 22 },
    ],
    slagAreas: [
      { x: 0.22, y: 0.82, rx: 0.07, ry: 0.04, rot: -0.2 },
      { x: 0.78, y: 0.83, rx: 0.075, ry: 0.04, rot: 0.15 },
    ],
    slagHazards: [],
    platforms: [
      { x: 0.06, y: 0.42, w: 0.14, h: 0.26 },
      { x: 0.28, y: 0.46, w: 0.34, h: 0.30 },
      { x: 0.43, y: 0.11, w: 0.18, h: 0.18 },
    ],
    pipes: [
      { points: [[0.03, 0.14], [0.28, 0.14], [0.28, 0.22]], radius: 8, valves: [{ x: 0.16, y: 0.14 }] },
      { points: [[0.97, 0.62], [0.84, 0.62], [0.84, 0.82]], radius: 7, valves: [{ x: 0.84, y: 0.70 }] },
    ],
    furnaces: [
      { x: 0.14, y: 0.14, scale: 0.9 },
      { x: 0.88, y: 0.74, scale: 0.82 },
    ],
    machinery: [
      { x: 0.78, y: 0.20, r: 26, teeth: 10, speed: 0.35 },
      { x: 0.84, y: 0.26, r: 18, teeth: 8, speed: -0.52 },
    ],
    braziers: [
      { x: 0.09, y: 0.76 },
      { x: 0.91, y: 0.16 },
    ],
    emitter: { x: 0.12, y: 0.56, angle: 0 },
    receivers: [{ id: "R1", x: 0.52, y: 0.20, radius: 28, locked: false }],
    obstacles: [{ id: "B1", x: 0.46, y: 0.34, w: 0.12, h: 0.06, retracted: false }],
    switches: [
      { id: "S1", type: "lever", x: 0.24, y: 0.32, active: false, targetId: "B1", label: "Baffle Gate" },
    ],
    reflectors: [
      { id: "M1", x: 0.34, y: 0.66, angle: -2.2, radius: 36, movable: true },
    ],
  },
  {
    id: 2,
    code: "CHAMBER II",
    name: "THE ROTATING CHAMBER",
    subtitle: "Dual-receiver relay & 45° gear switches",
    objective: "Align M1 & M2 via Gear Switch S2, open B1, and energize R1 & R2",
    difficulty: "Apprentice",
    parTime: 45,
    celebration: {
      icon: "⚙",
      kicker: "GEARWORK SYNCHRONIZED",
      message: "Masterful gearwork! Synchronized mirrors now channel twin crucibles.",
      burstColor: "#ffb84d",
    },
    lavaChannels: [
      { x1: 0.44, y1: 0.10, x2: 0.44, y2: 0.90, width: 22 },
      { x1: 0.10, y1: 0.90, x2: 0.90, y2: 0.90, width: 18 },
    ],
    slagAreas: [
      { x: 0.44, y: 0.20, rx: 0.05, ry: 0.055, rot: 0.3 },
      { x: 0.56, y: 0.84, rx: 0.055, ry: 0.04, rot: -0.2 },
    ],
    slagHazards: [
      { id: "H1", x: 0.84, y: 0.48, rx: 0.052, ry: 0.052, cycle: 12, offset: 2 },
    ],
    platforms: [
      { x: 0.06, y: 0.16, w: 0.35, h: 0.20 },
      { x: 0.28, y: 0.62, w: 0.14, h: 0.20 },
      { x: 0.58, y: 0.62, w: 0.32, h: 0.20 },
      { x: 0.76, y: 0.12, w: 0.16, h: 0.20 },
    ],
    pipes: [
      { points: [[0.03, 0.78], [0.22, 0.78], [0.22, 0.90]], radius: 8, valves: [{ x: 0.14, y: 0.78 }] },
      { points: [[0.56, 0.08], [0.94, 0.08], [0.94, 0.36]], radius: 8, valves: [{ x: 0.70, y: 0.08 }] },
    ],
    furnaces: [
      { x: 0.12, y: 0.82, scale: 0.92 },
      { x: 0.64, y: 0.14, scale: 0.88 },
    ],
    machinery: [
      { x: 0.20, y: 0.82, r: 26, teeth: 10, speed: 0.5 },
      { x: 0.56, y: 0.18, r: 26, teeth: 10, speed: -0.5 },
      { x: 0.61, y: 0.24, r: 18, teeth: 8, speed: 0.72 },
    ],
    braziers: [
      { x: 0.39, y: 0.14 },
      { x: 0.91, y: 0.82 },
    ],
    emitter: { x: 0.12, y: 0.26, angle: 0 },
    receivers: [
      { id: "R1", x: 0.66, y: 0.72, radius: 24, locked: false },
      { id: "R2", x: 0.84, y: 0.22, radius: 26, locked: true },
    ],
    obstacles: [{ id: "B1", x: 0.50, y: 0.62, w: 0.05, h: 0.20, retracted: false }],
    switches: [
      { id: "S1", type: "lever", x: 0.52, y: 0.44, active: false, targetId: "B1", label: "Relay Gate" },
      { id: "S2", type: "gear", x: 0.20, y: 0.48, active: false, targetReflectors: ["M1", "M2"], label: "Rotate M1/M2 +45°" },
      { id: "S3", type: "plate", x: 0.84, y: 0.72, active: false, unlockReceivers: ["R2"], label: "Unlock R2" },
    ],
    reflectors: [
      { id: "M1", x: 0.36, y: 0.26, angle: Math.PI * 0.5, radius: 34, movable: false },
      { id: "M2", x: 0.36, y: 0.72, angle: -Math.PI * 0.5, radius: 34, movable: false },
      { id: "M3", x: 0.74, y: 0.42, angle: -Math.PI * 0.75, radius: 34, movable: true },
    ],
  },
  {
    id: 3,
    code: "CHAMBER III",
    name: "THE MOLTEN MAZE",
    subtitle: "Three receivers, maze walls & moving sunlight",
    objective: "Route the sweeping sunbeam through the molten maze to energize R1, R2 & R3",
    difficulty: "Journeyman",
    parTime: 65,
    celebration: {
      icon: "◈",
      kicker: "LABYRINTH CONQUERED",
      message: "The Molten Maze yields to your precision through fire and shifting light.",
      burstColor: "#ff8c29",
    },
    lavaChannels: [
      { x1: 0.08, y1: 0.12, x2: 0.92, y2: 0.12, width: 18 },
      { x1: 0.08, y1: 0.88, x2: 0.92, y2: 0.88, width: 18 },
      { x1: 0.20, y1: 0.34, x2: 0.20, y2: 0.88, width: 16 },
      { x1: 0.50, y1: 0.12, x2: 0.50, y2: 0.64, width: 16 },
      { x1: 0.72, y1: 0.32, x2: 0.72, y2: 0.64, width: 16 },
    ],
    slagAreas: [
      { x: 0.26, y: 0.18, rx: 0.05, ry: 0.035, rot: 0.15 },
      { x: 0.68, y: 0.84, rx: 0.06, ry: 0.035, rot: -0.1 },
    ],
    slagHazards: [
      { id: "H1", x: 0.50, y: 0.76, rx: 0.048, ry: 0.048, cycle: 11, offset: 0 },
      { id: "H2", x: 0.84, y: 0.42, rx: 0.048, ry: 0.048, cycle: 11, offset: 5.5 },
    ],
    platforms: [
      { x: 0.06, y: 0.15, w: 0.34, h: 0.15 },
      { x: 0.28, y: 0.36, w: 0.13, h: 0.48 },
      { x: 0.56, y: 0.66, w: 0.34, h: 0.18 },
      { x: 0.55, y: 0.15, w: 0.35, h: 0.15 },
    ],
    pipes: [
      { points: [[0.04, 0.06], [0.96, 0.06]], radius: 7, valves: [{ x: 0.50, y: 0.06 }] },
      { points: [[0.04, 0.94], [0.96, 0.94]], radius: 7, valves: [{ x: 0.50, y: 0.94 }] },
    ],
    furnaces: [
      { x: 0.12, y: 0.82, scale: 0.85 },
      { x: 0.91, y: 0.14, scale: 0.82 },
    ],
    machinery: [
      { x: 0.44, y: 0.30, r: 22, teeth: 10, speed: 0.55 },
      { x: 0.64, y: 0.50, r: 24, teeth: 10, speed: -0.48 },
    ],
    braziers: [
      { x: 0.14, y: 0.46 },
      { x: 0.92, y: 0.62 },
    ],
    emitter: { x: 0.10, y: 0.22, angle: 0, oscillateAngle: { amp: 0.042, speed: 0.65 } },
    receivers: [
      { id: "R1", x: 0.34, y: 0.44, radius: 22, locked: false },
      { id: "R2", x: 0.62, y: 0.76, radius: 22, locked: true },
      { id: "R3", x: 0.60, y: 0.22, radius: 22, locked: true },
    ],
    obstacles: [
      { id: "B1", x: 0.29, y: 0.56, w: 0.10, h: 0.04, retracted: false },
      { id: "B2", x: 0.79, y: 0.54, w: 0.10, h: 0.04, retracted: false },
      { id: "B3", x: 0.48, y: 0.16, w: 0.04, h: 0.42, retracted: false },
      { id: "B4", x: 0.64, y: 0.34, w: 0.04, h: 0.28, retracted: false },
    ],
    switches: [
      { id: "S1", type: "lever", x: 0.23, y: 0.56, active: false, targetId: "B1", label: "West Gate" },
      { id: "S2", type: "gear", x: 0.12, y: 0.62, active: false, targetReflectors: ["M1", "M3"], label: "Rotate M1/M3 +45°" },
      { id: "S3", type: "plate", x: 0.84, y: 0.76, active: false, unlockReceivers: ["R2", "R3"], label: "Unlock R2 & R3" },
      { id: "S4", type: "lever", x: 0.74, y: 0.54, active: false, targetId: "B2", label: "East Gate" },
    ],
    reflectors: [
      { id: "M1", x: 0.34, y: 0.22, angle: Math.PI * 0.5, radius: 31, movable: false },
      { id: "M2", x: 0.22, y: 0.76, angle: -Math.PI * 0.25, radius: 31, movable: true },
      { id: "M3", x: 0.84, y: 0.22, angle: Math.PI * 0.5, radius: 31, movable: false },
      { id: "M4", x: 0.72, y: 0.66, angle: -Math.PI * 0.75, radius: 31, movable: true },
    ],
  },
  {
    id: 4,
    code: "CHAMBER IV",
    name: "FURNACE OF REFLECTIONS",
    subtitle: "Four receivers, motorized mirror & triple slag hazards",
    objective: "Route sunlight through all 4 Solar Crucibles (R1–R4) past active slag hazards",
    difficulty: "Artificer",
    parTime: 85,
    celebration: {
      icon: "🔥",
      kicker: "BLAST FURNACES TAMED",
      message: "Four roaring crucibles blaze! Even the blast furnaces bow to your aim.",
      burstColor: "#ff661a",
    },
    lavaChannels: [
      { x1: 0.08, y1: 0.10, x2: 0.92, y2: 0.10, width: 18 },
      { x1: 0.08, y1: 0.90, x2: 0.92, y2: 0.90, width: 18 },
      { x1: 0.48, y1: 0.10, x2: 0.48, y2: 0.90, width: 20 },
    ],
    slagAreas: [
      { x: 0.16, y: 0.84, rx: 0.06, ry: 0.04, rot: 0.2 },
      { x: 0.80, y: 0.84, rx: 0.06, ry: 0.04, rot: -0.2 },
    ],
    slagHazards: [
      { id: "H1", x: 0.44, y: 0.78, rx: 0.046, ry: 0.046, cycle: 10, offset: 0 },
      { id: "H2", x: 0.70, y: 0.32, rx: 0.046, ry: 0.046, cycle: 10, offset: 3.3 },
      { id: "H3", x: 0.88, y: 0.46, rx: 0.046, ry: 0.046, cycle: 10, offset: 6.6 },
    ],
    platforms: [
      { x: 0.06, y: 0.13, w: 0.30, h: 0.16 },
      { x: 0.24, y: 0.34, w: 0.12, h: 0.50 },
      { x: 0.50, y: 0.68, w: 0.26, h: 0.18 },
      { x: 0.64, y: 0.13, w: 0.30, h: 0.16 },
      { x: 0.82, y: 0.58, w: 0.12, h: 0.22 },
    ],
    pipes: [
      { points: [[0.04, 0.28], [0.04, 0.78], [0.16, 0.78]], radius: 8, valves: [{ x: 0.04, y: 0.52 }] },
      { points: [[0.96, 0.28], [0.96, 0.82], [0.84, 0.82]], radius: 8, valves: [{ x: 0.96, y: 0.55 }] },
    ],
    furnaces: [
      { x: 0.12, y: 0.48, scale: 0.95 },
      { x: 0.54, y: 0.14, scale: 0.92 },
      { x: 0.54, y: 0.86, scale: 0.92 },
    ],
    machinery: [
      { x: 0.42, y: 0.32, r: 26, teeth: 12, speed: 0.45 },
      { x: 0.48, y: 0.38, r: 18, teeth: 8, speed: -0.68 },
      { x: 0.78, y: 0.38, r: 24, teeth: 10, speed: 0.52 },
    ],
    braziers: [
      { x: 0.18, y: 0.34 },
      { x: 0.18, y: 0.62 },
      { x: 0.94, y: 0.14 },
    ],
    emitter: { x: 0.10, y: 0.20, angle: 0 },
    receivers: [
      { id: "R1", x: 0.30, y: 0.42, radius: 22, locked: false },
      { id: "R2", x: 0.54, y: 0.78, radius: 22, locked: true },
      { id: "R3", x: 0.70, y: 0.44, radius: 22, locked: false },
      { id: "R4", x: 0.88, y: 0.70, radius: 23, locked: true },
    ],
    obstacles: [
      { id: "B1", x: 0.25, y: 0.56, w: 0.10, h: 0.04, retracted: false },
      { id: "B2", x: 0.65, y: 0.58, w: 0.10, h: 0.04, retracted: false },
      { id: "B3", x: 0.46, y: 0.20, w: 0.04, h: 0.20, retracted: false },
    ],
    switches: [
      { id: "S1", type: "lever", x: 0.18, y: 0.52, active: false, targetId: "B1", label: "West Furnace Gate" },
      { id: "S2", type: "gear", x: 0.18, y: 0.74, active: false, targetReflectors: ["M1", "M4"], label: "Rotate M1/M4 +45°" },
      { id: "S3", type: "plate", x: 0.70, y: 0.78, active: false, unlockReceivers: ["R2"], label: "Unlock R2" },
      { id: "S4", type: "lever", x: 0.60, y: 0.58, active: false, targetId: "B2", label: "East Furnace Gate" },
      { id: "S5", type: "lever", x: 0.52, y: 0.46, active: false, unlockReceivers: ["R4"], label: "Unlock R4" },
    ],
    reflectors: [
      { id: "M1", x: 0.30, y: 0.20, angle: Math.PI * 0.5, radius: 30, movable: false },
      { id: "M2", x: 0.16, y: 0.78, angle: -Math.PI * 0.25, radius: 30, movable: true },
      { id: "M3", x: 0.58, y: 0.64, angle: -Math.PI * 0.75, radius: 30, movable: true },
      { id: "M4", x: 0.70, y: 0.20, angle: 0, radius: 30, movable: false },
      { id: "M5", x: 0.88, y: 0.20, angle: Math.PI * 0.75, radius: 30, movable: false, oscillateX: { amp: 0.014, speed: 0.85 } },
    ],
  },
  {
    id: 5,
    code: "CHAMBER V",
    name: "THE GRAND CRUCIBLE",
    subtitle: "Six reflectors, five receivers & master gear array",
    objective: "Align the Grand Gear Array (S3 & S4), unlock all crucibles, and awaken R1–R5",
    difficulty: "Grandmaster",
    parTime: 110,
    isFinalLevel: true,
    celebration: {
      icon: "👑",
      kicker: "MASTER ARTIFICER • ALL CHAMBERS CONQUERED",
      message: "All five crucibles converge in blinding solar harmony. The Great Foundry is restored!",
      burstColor: "#fff0a8",
    },
    lavaChannels: [
      { x1: 0.08, y1: 0.10, x2: 0.92, y2: 0.10, width: 18 },
      { x1: 0.08, y1: 0.90, x2: 0.92, y2: 0.90, width: 18 },
      { x1: 0.18, y1: 0.10, x2: 0.18, y2: 0.90, width: 16 },
      { x1: 0.52, y1: 0.10, x2: 0.52, y2: 0.90, width: 18 },
    ],
    slagAreas: [
      { x: 0.42, y: 0.18, rx: 0.05, ry: 0.038, rot: 0.2 },
      { x: 0.62, y: 0.84, rx: 0.055, ry: 0.038, rot: -0.2 },
    ],
    slagHazards: [
      { id: "H1", x: 0.42, y: 0.78, rx: 0.044, ry: 0.044, cycle: 10.5, offset: 0 },
      { id: "H2", x: 0.70, y: 0.42, rx: 0.044, ry: 0.044, cycle: 10.5, offset: 3.5 },
      { id: "H3", x: 0.88, y: 0.66, rx: 0.044, ry: 0.044, cycle: 10.5, offset: 7.0 },
    ],
    platforms: [
      { x: 0.06, y: 0.13, w: 0.29, h: 0.15 },
      { x: 0.24, y: 0.30, w: 0.12, h: 0.54 },
      { x: 0.46, y: 0.40, w: 0.12, h: 0.16 },
      { x: 0.46, y: 0.70, w: 0.30, h: 0.16 },
      { x: 0.64, y: 0.13, w: 0.30, h: 0.15 },
      { x: 0.82, y: 0.44, w: 0.12, h: 0.42 },
    ],
    pipes: [
      { points: [[0.04, 0.28], [0.04, 0.82], [0.16, 0.82]], radius: 8, valves: [{ x: 0.04, y: 0.52 }] },
      { points: [[0.96, 0.24], [0.96, 0.82]], radius: 8, valves: [{ x: 0.96, y: 0.54 }] },
    ],
    furnaces: [
      { x: 0.10, y: 0.48, scale: 0.95 },
      { x: 0.52, y: 0.14, scale: 0.95 },
      { x: 0.52, y: 0.86, scale: 0.95 },
      { x: 0.94, y: 0.14, scale: 0.85 },
    ],
    machinery: [
      { x: 0.40, y: 0.30, r: 28, teeth: 12, speed: 0.48 },
      { x: 0.46, y: 0.36, r: 19, teeth: 8, speed: -0.72 },
      { x: 0.78, y: 0.34, r: 24, teeth: 10, speed: 0.55 },
      { x: 0.62, y: 0.62, r: 22, teeth: 10, speed: -0.5 },
    ],
    braziers: [
      { x: 0.14, y: 0.34 },
      { x: 0.14, y: 0.62 },
      { x: 0.42, y: 0.48 },
      { x: 0.62, y: 0.48 },
    ],
    emitter: { x: 0.10, y: 0.20, angle: 0 },
    receivers: [
      { id: "R1", x: 0.30, y: 0.38, radius: 21, locked: false },
      { id: "R2", x: 0.52, y: 0.78, radius: 21, locked: true },
      { id: "R3", x: 0.70, y: 0.58, radius: 21, locked: false },
      { id: "R4", x: 0.88, y: 0.52, radius: 21, locked: true },
      { id: "R5", x: 0.52, y: 0.48, radius: 27, locked: true },
    ],
    obstacles: [
      { id: "B1", x: 0.25, y: 0.54, w: 0.10, h: 0.04, retracted: false },
      { id: "B2", x: 0.83, y: 0.36, w: 0.10, h: 0.04, retracted: false },
      { id: "B3", x: 0.48, y: 0.22, w: 0.04, h: 0.14, retracted: false },
    ],
    switches: [
      { id: "S1", type: "lever", x: 0.18, y: 0.54, active: false, targetId: "B1", label: "West Gate" },
      { id: "S2", type: "lever", x: 0.78, y: 0.36, active: false, targetId: "B2", label: "East Gate" },
      { id: "S3", type: "gear", x: 0.14, y: 0.74, active: false, targetReflectors: ["M1", "M3"], label: "Rotate M1/M3 +45°" },
      { id: "S4", type: "gear", x: 0.58, y: 0.30, active: false, targetReflectors: ["M3", "M5"], label: "Rotate M3/M5 +45°" },
      { id: "S5", type: "plate", x: 0.70, y: 0.78, active: false, unlockReceivers: ["R2"], label: "Unlock R2" },
      { id: "S6", type: "plate", x: 0.88, y: 0.80, active: false, unlockReceivers: ["R4", "R5"], label: "Unlock R4 & Core" },
    ],
    reflectors: [
      { id: "M1", x: 0.30, y: 0.20, angle: Math.PI * 0.5, radius: 29, movable: false },
      { id: "M2", x: 0.16, y: 0.78, angle: -Math.PI * 0.25, radius: 29, movable: true },
      { id: "M3", x: 0.70, y: 0.20, angle: -Math.PI * 0.25, radius: 29, movable: false },
      { id: "M4", x: 0.60, y: 0.64, angle: -Math.PI * 0.75, radius: 29, movable: true },
      { id: "M5", x: 0.88, y: 0.20, angle: Math.PI * 0.5, radius: 29, movable: false },
      { id: "M6", x: 0.78, y: 0.66, angle: -2.42, radius: 29, movable: true },
    ],
  },
];

/* --------------------------------------------------------------------------
   3. Ambient Ember Particle System
   -------------------------------------------------------------------------- */
class ParticleSystem {
  constructor(count = 42) {
    this.particles = [];
    this.sparks = [];
    this.bursts = [];
    this.maxCount = count;
  }

  seed(width, height) {
    this.particles = [];
    for (let i = 0; i < this.maxCount; i++) {
      this.particles.push(this._createParticle(width, height, true));
    }
  }

  spawnSparkBurst(x, y, count = 14, color = THEME.sunGold) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 40 + Math.random() * 110;
      this.sparks.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        size: 1.5 + Math.random() * 2.2,
        color,
        life: 0.35 + Math.random() * 0.35,
        maxLife: 0.7,
      });
    }
  }

  spawnLightBurst(x, y, maxRadius = 64, color = "rgba(255, 224, 120, 0.85)") {
    this.bursts.push({
      x,
      y,
      radius: 8,
      maxRadius,
      color,
      life: 0.48,
      maxLife: 0.48,
    });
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
    if (this.particles.length === 0 && this.maxCount > 0) this.seed(width, height);

    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      p.x += p.vx * dt + Math.sin(p.life * 2.2) * 6 * dt;
      p.y += p.vy * dt;
      p.life -= dt;

      if (p.y < -12 || p.life <= 0) {
        this.particles[i] = this._createParticle(width, height, false);
      }
    }

    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vx *= 0.94;
      s.vy *= 0.94;
      s.life -= dt;
      if (s.life <= 0) this.sparks.splice(i, 1);
    }

    for (let i = this.bursts.length - 1; i >= 0; i--) {
      const b = this.bursts[i];
      b.life -= dt;
      const t = 1 - Math.max(0, b.life / b.maxLife);
      b.radius = 8 + (b.maxRadius - 8) * (1 - (1 - t) * (1 - t));
      if (b.life <= 0) this.bursts.splice(i, 1);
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

    for (const s of this.sparks) {
      ctx.globalAlpha = Math.max(0, s.life / s.maxLife);
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const b of this.bursts) {
      const alpha = Math.max(0, b.life / b.maxLife);
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = b.color;
      ctx.lineWidth = 3 * alpha + 1;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
      ctx.stroke();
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
   4B. Catoptric Optics & Ray-Tracing Engine (Phase 05)
   -------------------------------------------------------------------------- */
class CatoptricEngine {
  constructor(maxBounces = 12) {
    this.maxBounces = maxBounces;
  }

  trace(scene, width, height) {
    if (!scene || width <= 0 || height <= 0) return;

    // Reset receiver energized flags before tracing
    for (const rec of scene.receivers) {
      rec.energized = false;
    }

    const segments = [];
    const impacts = [];

    let ox = scene.emitter.x * width;
    let oy = scene.emitter.y * height;
    let dx = Math.cos(scene.emitter.angle);
    let dy = Math.sin(scene.emitter.angle);
    let lastReceiver = null;

    // Start ray just outside emitter housing
    ox += dx * 22;
    oy += dy * 22;

    for (let bounce = 0; bounce < this.maxBounces; bounce++) {
      let closest = this._intersectBounds(ox, oy, dx, dy, width, height);

      // 1. Check active (non-retracted) obsidian-iron obstacles
      for (const obs of scene.obstacles) {
        if (obs.retracted) continue;
        const hit = this._intersectAABB(
          ox,
          oy,
          dx,
          dy,
          obs.x * width,
          obs.y * height,
          obs.w * width,
          obs.h * height
        );
        if (hit && hit.t < closest.t) {
          closest = { ...hit, type: "block" };
        }
      }

      // 1B. Check crusted cooling slag hazards (obstruct sunbeams when solidified)
      for (const haz of scene.slagHazards || []) {
        if (haz.state !== "CRUSTED" && haz.state !== "WARNING_MELT") continue;
        const hit = this._intersectCircle(
          ox,
          oy,
          dx,
          dy,
          haz.x * width,
          haz.y * height,
          Math.min(width, height) * (haz.rx || 0.05) * 0.92
        );
        if (hit && hit.t < closest.t) {
          closest = { ...hit, type: "block" };
        }
      }

      // 2. Check solar receivers (locked receivers block light; unlocked crystal receivers transmit it)
      for (const rec of scene.receivers) {
        if (rec === lastReceiver) continue;
        const hit = this._intersectCircle(
          ox,
          oy,
          dx,
          dy,
          rec.x * width,
          rec.y * height,
          rec.radius * 0.85
        );
        if (hit && hit.t < closest.t) {
          closest = {
            ...hit,
            type: rec.locked ? "block" : "receive",
            receiver: rec,
          };
        }
      }

      // 3. Check parabolic reflectors (skip if temporarily obstructed by slag crust)
      for (const ref of scene.reflectors) {
        if (ref.obstructed) continue;
        const hit = this._intersectParabolicMirror(ox, oy, dx, dy, ref, width, height);
        if (hit && hit.t < closest.t) {
          closest = hit;
        }
      }

      segments.push({
        x1: ox,
        y1: oy,
        x2: closest.x,
        y2: closest.y,
        bounce,
      });

      if (closest.type === "receive") {
        closest.receiver.energized = true;
        impacts.push({ x: closest.x, y: closest.y, type: "receive" });
        lastReceiver = closest.receiver;
        ox = closest.x + dx * 2;
        oy = closest.y + dy * 2;
        continue;
      }

      lastReceiver = null;

      if (closest.type === "reflect") {
        impacts.push({ x: closest.x, y: closest.y, type: "reflect" });
        // Specular reflection: R = D - 2 * (D · N) * N
        const dot = dx * closest.nx + dy * closest.ny;
        const rx = dx - 2 * dot * closest.nx;
        const ry = dy - 2 * dot * closest.ny;
        const len = Math.hypot(rx, ry) || 1;
        dx = rx / len;
        dy = ry / len;
        ox = closest.x + dx * 1.5;
        oy = closest.y + dy * 1.5;
        continue;
      }

      // Blocked by obstacle, mirror back, or chamber wall
      if (closest.type === "block") {
        impacts.push({ x: closest.x, y: closest.y, type: "block" });
      }
      break;
    }

    scene.beamSegments = segments;
    scene.beamImpacts = impacts;
  }

  _intersectBounds(ox, oy, dx, dy, width, height) {
    let minT = Infinity;
    if (dx > 1e-6) minT = Math.min(minT, (width - ox) / dx);
    else if (dx < -1e-6) minT = Math.min(minT, -ox / dx);
    if (dy > 1e-6) minT = Math.min(minT, (height - oy) / dy);
    else if (dy < -1e-6) minT = Math.min(minT, -oy / dy);

    if (!Number.isFinite(minT) || minT < 0) minT = 2000;
    return {
      t: minT,
      x: ox + dx * minT,
      y: oy + dy * minT,
      type: "wall",
    };
  }

  _intersectAABB(ox, oy, dx, dy, rx, ry, rw, rh) {
    const invX = Math.abs(dx) > 1e-8 ? 1 / dx : 1e8;
    const invY = Math.abs(dy) > 1e-8 ? 1 / dy : 1e8;

    const t1 = (rx - ox) * invX;
    const t2 = (rx + rw - ox) * invX;
    const t3 = (ry - oy) * invY;
    const t4 = (ry + rh - oy) * invY;

    const tmin = Math.max(Math.min(t1, t2), Math.min(t3, t4));
    const tmax = Math.min(Math.max(t1, t2), Math.max(t3, t4));

    if (tmax < 0 || tmin > tmax || tmin <= 0.5) return null;
    return {
      t: tmin,
      x: ox + dx * tmin,
      y: oy + dy * tmin,
    };
  }

  _intersectCircle(ox, oy, dx, dy, cx, cy, r) {
    const fx = ox - cx;
    const fy = oy - cy;
    const b = 2 * (fx * dx + fy * dy);
    const c = fx * fx + fy * fy - r * r;
    const disc = b * b - 4 * c;
    if (disc < 0) return null;

    const sqrtD = Math.sqrt(disc);
    const t1 = (-b - sqrtD) / 2;
    const t2 = (-b + sqrtD) / 2;
    const t = t1 > 0.5 ? t1 : t2 > 0.5 ? t2 : -1;
    if (t <= 0.5) return null;

    return {
      t,
      x: ox + dx * t,
      y: oy + dy * t,
    };
  }

  _intersectParabolicMirror(ox, oy, dx, dy, ref, width, height) {
    // Mirror arc center is offset forward along ref.angle by ref.radius
    // so the parabolic dish vertex sits exactly at the pivot (mx, my).
    const mx = ref.x * width;
    const my = ref.y * height;
    const R = ref.radius;
    const arcCenterOffset = R;
    const cx = mx + Math.cos(ref.angle) * arcCenterOffset;
    const cy = my + Math.sin(ref.angle) * arcCenterOffset;

    const fx = ox - cx;
    const fy = oy - cy;
    const b = 2 * (fx * dx + fy * dy);
    const c = fx * fx + fy * fy - R * R;
    const disc = b * b - 4 * c;
    if (disc < 0) return null;

    const sqrtD = Math.sqrt(disc);
    const candidates = [(-b - sqrtD) / 2, (-b + sqrtD) / 2].filter((t) => t > 0.5);

    const backAngle = ref.angle + Math.PI;
    const halfSpan = 0.80;

    for (const t of candidates) {
      const hx = ox + dx * t;
      const hy = oy + dy * t;
      const angFromCenter = Math.atan2(hy - cy, hx - cx);
      const diff = Math.atan2(Math.sin(angFromCenter - backAngle), Math.cos(angFromCenter - backAngle));

      if (Math.abs(diff) <= halfSpan) {
        // Inward concave normal points from hit point toward arc center (cx, cy)
        const nx = (cx - hx) / R;
        const ny = (cy - hy) / R;
        const facing = dx * nx + dy * ny;

        if (facing < -0.02) {
          return { t, x: hx, y: hy, nx, ny, type: "reflect" };
        }
        return { t, x: hx, y: hy, type: "block" };
      }
    }
    return null;
  }
}

function drawGearShape(ctx, cx, cy, radius, teeth, angle, fillColor, strokeColor, hubColor, alpha = 1) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.globalAlpha = alpha;

  const innerR = radius * 0.81;
  const outerR = radius * 0.98;

  ctx.fillStyle = fillColor;
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = 1.9;

  ctx.beginPath();
  for (let i = 0; i < teeth; i++) {
    const a0 = (i / teeth) * Math.PI * 2;
    const a1 = ((i + 0.35) / teeth) * Math.PI * 2;
    const a2 = ((i + 0.52) / teeth) * Math.PI * 2;
    const a3 = ((i + 0.87) / teeth) * Math.PI * 2;
    if (i === 0) ctx.moveTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
    ctx.lineTo(Math.cos(a1) * outerR, Math.sin(a1) * outerR);
    ctx.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
    ctx.lineTo(Math.cos(a3) * innerR, Math.sin(a3) * innerR);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.53, 0, Math.PI * 2);
  ctx.stroke();

  for (let s = 0; s < 4; s++) {
    const sa = (s * Math.PI) / 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(sa) * radius * 0.14, Math.sin(sa) * radius * 0.14);
    ctx.lineTo(Math.cos(sa) * radius * 0.53, Math.sin(sa) * radius * 0.53);
    ctx.stroke();
  }

  ctx.fillStyle = hubColor;
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(3.5, radius * 0.14), 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/* --------------------------------------------------------------------------
   5. Modular 2D Canvas Foundry Renderer
   -------------------------------------------------------------------------- */
class FoundryRenderer {
  constructor(ctx) {
    this.ctx = ctx;
  }

  renderFrame(
    scene,
    timeSec,
    width,
    height,
    particles,
    settings = { machinery: true, glow: true },
    isVictory = false
  ) {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, width, height);

    // Layer 1: Cast-iron foundry floor & ambient lighting
    this.drawFoundryFloor(width, height, settings.glow);

    if (scene) {
      // Layer 2: Sub-floor cooling slag, dynamic slag hazards & molten lava trenches
      this.drawSlagAreas(scene.slagAreas || [], timeSec, width, height);
      this.drawSlagHazards(scene.slagHazards || [], timeSec, width, height, settings.glow);
      this.drawLavaChannels(scene.lavaChannels || [], timeSec, width, height, settings.glow);

      // Layer 3: Industrial pipes & elevated metallic platforms
      this.drawPipes(scene.pipes || [], width, height);
      this.drawPlatforms(scene.platforms || [], width, height);

      // Layer 4: Brass machinery & giant furnace structures
      this.drawMachinery(scene.machinery || [], settings.machinery ? timeSec : 0, width, height);
      this.drawFurnaces(scene.furnaces || [], timeSec, width, height, settings.glow);
      this.drawBraziers(scene.braziers || [], timeSec, width, height, settings.glow);

      // Layer 5: Foundry baffles, switches, solar receivers, sun emitter & parabolic stations
      this.drawObstacles(scene.obstacles || [], width, height);
      this.drawSwitches(
        scene.switches || [],
        scene.obstacles || [],
        scene.reflectors || [],
        scene.receivers || [],
        scene.selectedSwitchId,
        scene.hoveredSwitchId,
        timeSec,
        width,
        height
      );
      this.drawSunbeams(scene.beamSegments || [], timeSec, settings.glow);
      this.drawBeamImpacts(scene.beamImpacts || [], timeSec, settings.glow);
      this.drawSunEmitter(scene.emitter, timeSec, width, height, settings.glow);
      this.drawReceivers(scene.receivers || [], timeSec, width, height, settings.glow);
      this.drawReflectors(
        scene.reflectors || [],
        scene.selectedReflectorId,
        scene.hoveredReflectorId,
        timeSec,
        width,
        height
      );
    }

    // Layer 6: Floating sparks, celebratory foundry illumination & vignette
    particles.render(ctx);
    if (isVictory) {
      this.drawFoundryIllumination(timeSec, width, height);
    }
    this.drawVignette(width, height);
  }

  drawFoundryIllumination(timeSec, width, height) {
    const ctx = this.ctx;
    const pulse = 0.78 + Math.sin(timeSec * 3.5) * 0.22;
    const grad = ctx.createRadialGradient(
      width * 0.5,
      height * 0.5,
      Math.min(width, height) * 0.08,
      width * 0.5,
      height * 0.5,
      Math.max(width, height) * 0.72
    );
    grad.addColorStop(0, `rgba(255, 224, 120, ${0.26 * pulse})`);
    grad.addColorStop(0.55, `rgba(255, 175, 50, ${0.14 * pulse})`);
    grad.addColorStop(1, "rgba(255, 140, 20, 0)");
    ctx.save();
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  drawFoundryFloor(width, height, glowEnabled) {
    const ctx = this.ctx;
    ctx.fillStyle = THEME.bgFloor;
    ctx.fillRect(0, 0, width, height);

    if (glowEnabled) {
      const wash = ctx.createRadialGradient(
        width * 0.5,
        height * 0.5,
        Math.min(width, height) * 0.1,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.72
      );
      wash.addColorStop(0, "rgba(32, 72, 158, 0.42)");
      wash.addColorStop(0.6, "rgba(14, 34, 84, 0.22)");
      wash.addColorStop(1, "rgba(5, 13, 33, 0)");
      ctx.fillStyle = wash;
      ctx.fillRect(0, 0, width, height);
    }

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

    // Cast-iron corner rivets
    ctx.fillStyle = THEME.rivet;
    for (let x = tileSize; x < width; x += tileSize * 2) {
      for (let y = tileSize; y < height; y += tileSize * 2) {
        ctx.beginPath();
        ctx.arc(x, y, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  drawSlagAreas(slagAreas, timeSec, width, height) {
    const ctx = this.ctx;
    const crackPulse = 0.55 + Math.sin(timeSec * 1.9) * 0.25;

    for (const slag of slagAreas) {
      const cx = slag.x * width;
      const cy = slag.y * height;
      const rx = slag.rx * width;
      const ry = slag.ry * height;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(slag.rot || 0);

      // Cooled basalt crust mound
      const crustGrad = ctx.createRadialGradient(0, 0, rx * 0.15, 0, 0, Math.max(rx, ry));
      crustGrad.addColorStop(0, "#2f2728");
      crustGrad.addColorStop(0.7, "#1a1516");
      crustGrad.addColorStop(1, "#0e0b0c");

      ctx.fillStyle = crustGrad;
      ctx.strokeStyle = "#463735";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Glowing cooling magma fissures
      ctx.strokeStyle = `rgba(255, 102, 20, ${crackPulse})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-rx * 0.55, -ry * 0.15);
      ctx.lineTo(-rx * 0.1, ry * 0.12);
      ctx.lineTo(rx * 0.45, -ry * 0.2);
      ctx.moveTo(-rx * 0.1, ry * 0.12);
      ctx.lineTo(rx * 0.12, ry * 0.52);
      ctx.stroke();

      ctx.restore();
    }
  }

  drawSlagHazards(hazards, timeSec, width, height, glowEnabled) {
    if (!hazards.length) return;
    const ctx = this.ctx;
    const baseScale = Math.min(width, height);

    for (const haz of hazards) {
      const cx = haz.x * width;
      const cy = haz.y * height;
      const r = baseScale * (haz.rx || 0.05);
      const state = haz.state || "MOLTEN";
      const progress = haz.stateProgress || 0;
      const pulse = 0.5 + Math.sin(timeSec * 8) * 0.5;

      ctx.save();
      ctx.translate(cx, cy);

      if (state === "MOLTEN" || state === "WARNING_CRUST") {
        // Molten slag pool base
        if (glowEnabled) {
          const glow = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 1.45);
          glow.addColorStop(0, "rgba(255, 100, 20, 0.35)");
          glow.addColorStop(1, "rgba(255, 60, 0, 0)");
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(0, 0, r * 1.45, 0, Math.PI * 2);
          ctx.fill();
        }

        const poolGrad = ctx.createRadialGradient(0, 0, r * 0.1, 0, 0, r);
        poolGrad.addColorStop(0, "#ffae38");
        poolGrad.addColorStop(0.55, "#ff4800");
        poolGrad.addColorStop(1, "#5c1400");
        ctx.fillStyle = poolGrad;
        ctx.strokeStyle = "#3a1a12";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else {
        // Solidified Crusted Slag Spire/Dome (blocks sunbeams & jams mirrors)
        ctx.fillStyle = "rgba(0, 0, 0, 0.6)";
        ctx.beginPath();
        ctx.arc(5, 6, r * 1.02, 0, Math.PI * 2);
        ctx.fill();

        const crustGrad = ctx.createRadialGradient(-r * 0.2, -r * 0.2, r * 0.1, 0, 0, r);
        crustGrad.addColorStop(0, "#473b3a");
        crustGrad.addColorStop(0.65, "#261f20");
        crustGrad.addColorStop(1, "#141011");

        ctx.fillStyle = crustGrad;
        ctx.strokeStyle = state === "WARNING_MELT" ? "#ff9233" : "#6e5852";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        const spikes = 10;
        for (let i = 0; i < spikes; i++) {
          const a = (i / spikes) * Math.PI * 2;
          const rad = r * (i % 2 === 0 ? 1.02 : 0.86);
          if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
          else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Fissure cracks (brighten during WARNING_MELT)
        ctx.strokeStyle =
          state === "WARNING_MELT"
            ? `rgba(255, 195, 80, ${0.55 + 0.45 * pulse})`
            : "rgba(255, 90, 20, 0.45)";
        ctx.lineWidth = state === "WARNING_MELT" ? 2.2 : 1.4;
        ctx.beginPath();
        ctx.moveTo(-r * 0.5, -r * 0.2);
        ctx.lineTo(0, r * 0.1);
        ctx.lineTo(r * 0.48, -r * 0.25);
        ctx.moveTo(0, r * 0.1);
        ctx.lineTo(-r * 0.1, r * 0.55);
        ctx.stroke();
      }

      // Clear visual warning ring + countdown arc before state changes
      if (state === "WARNING_CRUST" || state === "WARNING_MELT") {
        const isCrusting = state === "WARNING_CRUST";
        ctx.strokeStyle = isCrusting
          ? `rgba(255, 90, 40, ${0.4 + 0.6 * pulse})`
          : `rgba(255, 210, 80, ${0.4 + 0.6 * pulse})`;
        ctx.lineWidth = 2.5;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.arc(0, 0, r + 7, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        // Countdown progress arc
        ctx.strokeStyle = isCrusting ? "#ff6a2b" : "#ffd45e";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, r + 11, -Math.PI / 2, -Math.PI / 2 + progress * Math.PI * 2);
        ctx.stroke();

        // Warning label
        ctx.font = "700 9px 'JetBrains Mono', monospace";
        ctx.textAlign = "center";
        ctx.fillStyle = isCrusting ? "#ff9b70" : "#ffe694";
        ctx.fillText(isCrusting ? "COOLING!" : "MELTING!", 0, -r - 15);
      }

      ctx.restore();
    }
  }

  drawLavaChannels(channels, timeSec, width, height, glowEnabled) {
    const ctx = this.ctx;
    const pulse = 0.82 + Math.sin(timeSec * 2.4) * 0.18;

    for (const ch of channels) {
      const x1 = ch.x1 * width;
      const y1 = ch.y1 * height;
      const x2 = ch.x2 * width;
      const y2 = ch.y2 * height;

      ctx.save();
      ctx.lineCap = "round";

      // Outer molten heat bloom
      if (glowEnabled) {
        ctx.strokeStyle = `rgba(255, 72, 0, ${0.24 * pulse})`;
        ctx.lineWidth = ch.width + 28;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }

      // Stone/iron channel rim
      ctx.strokeStyle = "#2b1d19";
      ctx.lineWidth = ch.width + 8;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      // Recessed lava bed
      ctx.strokeStyle = THEME.lavaDeep;
      ctx.lineWidth = ch.width;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      // Molten core stream
      ctx.strokeStyle = THEME.lavaMid;
      ctx.lineWidth = ch.width * 0.62;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      // Animated incandescent current
      ctx.strokeStyle = THEME.lavaBright;
      ctx.globalAlpha = 0.72 * pulse;
      ctx.lineWidth = ch.width * 0.24;
      ctx.setLineDash([18, 12]);
      ctx.lineDashOffset = -timeSec * 28;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.restore();
    }
  }

  drawPlatforms(platforms, width, height) {
    const ctx = this.ctx;
    for (const plat of platforms) {
      const x = plat.x * width;
      const y = plat.y * height;
      const w = plat.w * width;
      const h = plat.h * height;

      ctx.save();

      // Drop shadow for elevation depth
      ctx.fillStyle = "rgba(0, 0, 0, 0.52)";
      ctx.fillRect(x + 6, y + 7, w, h);

      // Steel deck base (navy-blue industrial plating)
      const deckGrad = ctx.createLinearGradient(x, y, x, y + h);
      deckGrad.addColorStop(0, "#152d63");
      deckGrad.addColorStop(1, "#0b1a3d");
      ctx.fillStyle = deckGrad;
      ctx.fillRect(x, y, w, h);

      // Grated catwalk bars
      ctx.save();
      ctx.beginPath();
      ctx.rect(x + 4, y + 4, Math.max(0, w - 8), Math.max(0, h - 8));
      ctx.clip();
      ctx.strokeStyle = "rgba(255, 220, 165, 0.055)";
      ctx.lineWidth = 1;
      for (let gx = x - h; gx < x + w + h; gx += 12) {
        ctx.beginPath();
        ctx.moveTo(gx, y);
        ctx.lineTo(gx + h, y + h);
        ctx.stroke();
      }
      ctx.restore();

      // Brushed brass trim border
      ctx.strokeStyle = "#7a5827";
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, w, h);

      // Corner bolts
      ctx.fillStyle = THEME.brassMid;
      const b = 5;
      ctx.fillRect(x + b, y + b, 3, 3);
      ctx.fillRect(x + w - b - 3, y + b, 3, 3);
      ctx.fillRect(x + b, y + h - b - 3, 3, 3);
      ctx.fillRect(x + w - b - 3, y + h - b - 3, 3, 3);

      ctx.restore();
    }
  }

  drawPipes(pipes, width, height) {
    const ctx = this.ctx;
    for (const pipe of pipes) {
      if (!pipe.points || pipe.points.length < 2) continue;
      const r = pipe.radius || 7;

      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      // Pipe shadow
      ctx.strokeStyle = "rgba(0, 0, 0, 0.55)";
      ctx.lineWidth = r * 2 + 4;
      this._tracePolyline(ctx, pipe.points, width, height, 3, 4);
      ctx.stroke();

      // Dark iron outer casing
      ctx.strokeStyle = "#3b2c26";
      ctx.lineWidth = r * 2;
      this._tracePolyline(ctx, pipe.points, width, height, 0, 0);
      ctx.stroke();

      // Copper/brass highlight core
      ctx.strokeStyle = "#7d5432";
      ctx.lineWidth = r * 1.1;
      this._tracePolyline(ctx, pipe.points, width, height, -1, -1);
      ctx.stroke();

      ctx.strokeStyle = "rgba(240, 194, 108, 0.35)";
      ctx.lineWidth = r * 0.35;
      this._tracePolyline(ctx, pipe.points, width, height, -2, -2);
      ctx.stroke();

      // Flanged joints at vertices
      ctx.fillStyle = THEME.brassMid;
      ctx.strokeStyle = "#241914";
      ctx.lineWidth = 1.5;
      for (const pt of pipe.points) {
        ctx.beginPath();
        ctx.arc(pt[0] * width, pt[1] * height, r + 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Brass pressure valve wheels
      for (const v of pipe.valves || []) {
        const vx = v.x * width;
        const vy = v.y * height;
        ctx.strokeStyle = THEME.brassBright;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(vx, vy, r + 5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(vx - r - 4, vy);
        ctx.lineTo(vx + r + 4, vy);
        ctx.moveTo(vx, vy - r - 4);
        ctx.lineTo(vx, vy + r + 4);
        ctx.stroke();
      }

      ctx.restore();
    }
  }

  _tracePolyline(ctx, points, width, height, ox, oy) {
    ctx.beginPath();
    ctx.moveTo(points[0][0] * width + ox, points[0][1] * height + oy);
    for (let i = 1; i < points.length; i++) {
      ctx.lineTo(points[i][0] * width + ox, points[i][1] * height + oy);
    }
  }

  drawMachinery(gears, timeSec, width, height) {
    for (const g of gears) {
      drawGearShape(
        this.ctx,
        g.x * width,
        g.y * height,
        g.r,
        g.teeth || 10,
        timeSec * (g.speed || 0.4),
        "#2e221b",
        THEME.brassMid,
        THEME.brassBright,
        1
      );
    }
  }

  drawFurnaces(furnaces, timeSec, width, height, glowEnabled) {
    const ctx = this.ctx;
    for (const f of furnaces) {
      const cx = f.x * width;
      const cy = f.y * height;
      const s = f.scale || 1;
      const w = 68 * s;
      const h = 58 * s;

      ctx.save();
      ctx.translate(cx, cy);

      // Warm furnace radial bloom
      if (glowEnabled) {
        const bloom = ctx.createRadialGradient(0, 8 * s, 4, 0, 8 * s, 72 * s);
        bloom.addColorStop(0, "rgba(255, 115, 20, 0.32)");
        bloom.addColorStop(1, "rgba(255, 60, 0, 0)");
        ctx.fillStyle = bloom;
        ctx.beginPath();
        ctx.arc(0, 8 * s, 72 * s, 0, Math.PI * 2);
        ctx.fill();
      }

      // Chimney stack
      ctx.fillStyle = "#1c1616";
      ctx.strokeStyle = "#4d3c36";
      ctx.lineWidth = 2;
      ctx.fillRect(-14 * s, -h * 0.72, 28 * s, 22 * s);
      ctx.strokeRect(-14 * s, -h * 0.72, 28 * s, 22 * s);

      // Arched blast-furnace body
      const bodyGrad = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
      bodyGrad.addColorStop(0, "#211918");
      bodyGrad.addColorStop(0.5, "#362825");
      bodyGrad.addColorStop(1, "#1c1514");

      ctx.fillStyle = bodyGrad;
      ctx.strokeStyle = THEME.brassMid;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-w / 2, h * 0.42);
      ctx.lineTo(-w / 2, -h * 0.12);
      ctx.arc(0, -h * 0.12, w / 2, Math.PI, 0);
      ctx.lineTo(w / 2, h * 0.42);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Glowing arched furnace mouth + animated flames
      ctx.fillStyle = "#ff4500";
      ctx.beginPath();
      ctx.arc(0, h * 0.22, 16 * s, Math.PI, 0);
      ctx.lineTo(16 * s, h * 0.40);
      ctx.lineTo(-16 * s, h * 0.40);
      ctx.closePath();
      ctx.fill();

      this._drawFlameCluster(0, h * 0.38, 12 * s, timeSec + cx * 0.01);

      // Iron grate bars across furnace mouth
      ctx.strokeStyle = "#171110";
      ctx.lineWidth = 2.2;
      for (let bx = -10 * s; bx <= 10 * s; bx += 6.5 * s) {
        ctx.beginPath();
        ctx.moveTo(bx, h * 0.12);
        ctx.lineTo(bx, h * 0.41);
        ctx.stroke();
      }

      ctx.restore();
    }
  }

  drawBraziers(braziers, timeSec, width, height, glowEnabled) {
    const ctx = this.ctx;
    for (const b of braziers) {
      const cx = b.x * width;
      const cy = b.y * height;

      ctx.save();
      ctx.translate(cx, cy);

      if (glowEnabled) {
        const glow = ctx.createRadialGradient(0, -4, 2, 0, -4, 34);
        glow.addColorStop(0, "rgba(255, 145, 30, 0.35)");
        glow.addColorStop(1, "rgba(255, 72, 0, 0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, -4, 34, 0, Math.PI * 2);
        ctx.fill();
      }

      // Cast-iron brazier bowl
      ctx.fillStyle = "#221a19";
      ctx.strokeStyle = THEME.brassMid;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      this._drawFlameCluster(0, 2, 10, timeSec + cx * 0.02);

      ctx.restore();
    }
  }

  _drawFlameCluster(x, baseY, size, phase) {
    const ctx = this.ctx;
    const flicker1 = Math.sin(phase * 7.5) * size * 0.2;
    const flicker2 = Math.cos(phase * 9.2) * size * 0.18;

    // Outer orange tongue
    ctx.fillStyle = "#ff6a00";
    ctx.beginPath();
    ctx.moveTo(x - size * 0.65, baseY);
    ctx.quadraticCurveTo(x - size * 0.25, baseY - size * 1.15, x + flicker1, baseY - size * 1.45);
    ctx.quadraticCurveTo(x + size * 0.35, baseY - size * 1.0, x + size * 0.65, baseY);
    ctx.closePath();
    ctx.fill();

    // Inner golden core
    ctx.fillStyle = "#ffd86b";
    ctx.beginPath();
    ctx.moveTo(x - size * 0.35, baseY);
    ctx.quadraticCurveTo(x, baseY - size * 0.75, x + flicker2, baseY - size * 0.95);
    ctx.quadraticCurveTo(x + size * 0.2, baseY - size * 0.6, x + size * 0.35, baseY);
    ctx.closePath();
    ctx.fill();
  }

  drawObstacles(obstacles, width, height) {
    const ctx = this.ctx;
    for (const obs of obstacles) {
      const x = obs.x * width;
      const y = obs.y * height;
      const w = obs.w * width;
      const h = obs.h * height;

      ctx.save();

      if (obs.retracted) {
        // Recessed open gate slot
        ctx.fillStyle = "rgba(10, 8, 8, 0.45)";
        ctx.strokeStyle = "rgba(102, 224, 146, 0.35)";
        ctx.lineWidth = 1.5;
        ctx.setLineDash([5, 5]);
        ctx.fillRect(x, y, w, h);
        ctx.strokeRect(x, y, w, h);
        ctx.setLineDash([]);
        ctx.restore();
        continue;
      }

      // Drop shadow
      ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
      ctx.fillRect(x + 5, y + 6, w, h);

      // Beveled navy-steel pylon
      const grad = ctx.createLinearGradient(x, y, x + w, y + h);
      grad.addColorStop(0, "#1b3675");
      grad.addColorStop(0.5, "#112452");
      grad.addColorStop(1, "#091533");

      ctx.fillStyle = grad;
      ctx.strokeStyle = "#4d7bd1";
      ctx.lineWidth = 2;
      ctx.fillRect(x, y, w, h);
      ctx.strokeRect(x, y, w, h);

      // Brass corner brackets
      ctx.strokeStyle = THEME.brassMid;
      ctx.lineWidth = 2;
      const c = Math.min(10, w * 0.28, h * 0.28);
      ctx.beginPath();
      ctx.moveTo(x, y + c); ctx.lineTo(x, y); ctx.lineTo(x + c, y);
      ctx.moveTo(x + w - c, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + c);
      ctx.moveTo(x, y + h - c); ctx.lineTo(x, y + h); ctx.lineTo(x + c, y + h);
      ctx.moveTo(x + w - c, y + h); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w, y + h - c);
      ctx.stroke();

      ctx.restore();
    }
  }

  drawSwitches(switches, obstacles, reflectors, receivers, selectedId, hoveredId, timeSec, width, height) {
    const ctx = this.ctx;
    for (const sw of switches) {
      const sx = sw.x * width;
      const sy = sw.y * height;
      const isSelected = sw.id === selectedId;
      const isHovered = sw.id === hoveredId;
      const anim = typeof sw.animProgress === "number" ? sw.animProgress : sw.active ? 1 : 0;

      // Conduit line to linked baffle target
      if (sw.targetId && (isSelected || isHovered || sw.active)) {
        const target = obstacles.find((o) => o.id === sw.targetId);
        if (target) {
          this._drawConduitLine(
            sx,
            sy,
            (target.x + target.w * 0.5) * width,
            (target.y + target.h * 0.5) * height,
            sw.active ? "rgba(102, 224, 146, 0.55)" : "rgba(255, 190, 82, 0.35)",
            timeSec,
            1.7
          );
        }
      }

      // Conduit lines to linked 45-degree mirror targets
      if (sw.targetReflectors?.length && (isSelected || isHovered || sw.active)) {
        for (const refId of sw.targetReflectors) {
          const ref = reflectors.find((r) => r.id === refId);
          if (!ref) continue;
          this._drawConduitLine(
            sx,
            sy,
            ref.x * width,
            ref.y * height,
            ref.isRotating ? "rgba(255, 224, 110, 0.85)" : "rgba(255, 190, 82, 0.4)",
            timeSec,
            ref.isRotating ? 2.2 : 1.6
          );
        }
      }

      // Conduit lines to locked/unlocked receiver targets
      if (sw.unlockReceivers?.length && (isSelected || isHovered || sw.active)) {
        for (const recId of sw.unlockReceivers) {
          const rec = receivers.find((r) => r.id === recId);
          if (!rec) continue;
          this._drawConduitLine(
            sx,
            sy,
            rec.x * width,
            rec.y * height,
            sw.active ? "rgba(102, 224, 146, 0.65)" : "rgba(255, 120, 70, 0.45)",
            timeSec,
            1.8
          );
        }
      }

      ctx.save();
      ctx.translate(sx, sy);

      if (isSelected || isHovered) {
        ctx.strokeStyle = isSelected ? THEME.sunGold : "rgba(255, 212, 94, 0.55)";
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.arc(0, 0, 25, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      const swType = sw.type || "lever";
      if (swType === "plate") {
        // Stepped Pressure Plate Switch
        const press = anim * 2.5;
        ctx.fillStyle = "#171211";
        ctx.strokeStyle = sw.active ? "#66e092" : "#5e4a38";
        ctx.lineWidth = 2;
        ctx.fillRect(-18, -18, 36, 36);
        ctx.strokeRect(-18, -18, 36, 36);

        ctx.fillStyle = sw.active ? "#21382a" : "#261d1b";
        ctx.strokeStyle = sw.active ? "#8bffb5" : THEME.brassMid;
        ctx.lineWidth = 1.8;
        ctx.fillRect(-13 + press * 0.4, -13 + press * 0.4, 26 - press * 0.8, 26 - press * 0.8);
        ctx.strokeRect(-13 + press * 0.4, -13 + press * 0.4, 26 - press * 0.8, 26 - press * 0.8);

        ctx.fillStyle = sw.active ? "#66e092" : "#ff6b35";
        ctx.beginPath();
        ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (swType === "gear") {
        // Rotating Brass Gear Switch
        const gearAngle = sw.gearAngle || 0;
        ctx.save();
        ctx.rotate(gearAngle);
        ctx.fillStyle = "#2b2019";
        ctx.strokeStyle = sw.active ? "#66e092" : THEME.brassBright;
        ctx.lineWidth = 1.8;
        const teeth = 8;
        ctx.beginPath();
        for (let i = 0; i < teeth; i++) {
          const a0 = (i / teeth) * Math.PI * 2;
          const a1 = ((i + 0.32) / teeth) * Math.PI * 2;
          const a2 = ((i + 0.52) / teeth) * Math.PI * 2;
          const a3 = ((i + 0.84) / teeth) * Math.PI * 2;
          if (i === 0) ctx.moveTo(Math.cos(a0) * 14, Math.sin(a0) * 14);
          ctx.lineTo(Math.cos(a1) * 19, Math.sin(a1) * 19);
          ctx.lineTo(Math.cos(a2) * 19, Math.sin(a2) * 19);
          ctx.lineTo(Math.cos(a3) * 14, Math.sin(a3) * 14);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Cross spokes
        ctx.beginPath();
        ctx.moveTo(-10, 0); ctx.lineTo(10, 0);
        ctx.moveTo(0, -10); ctx.lineTo(0, 10);
        ctx.stroke();
        ctx.restore();

        ctx.fillStyle = sw.active ? "#66e092" : "#ff5a26";
        ctx.beginPath();
        ctx.arc(0, 0, 4, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Mechanical Lever Switch
        ctx.fillStyle = "#1b1413";
        ctx.strokeStyle = sw.active ? "#66e092" : THEME.brassMid;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, 0, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = sw.active ? "#66e092" : "#ff5a26";
        ctx.beginPath();
        ctx.arc(0, -7, 3.2, 0, Math.PI * 2);
        ctx.fill();

        const leverAngle = -0.6 + anim * 1.2;
        ctx.save();
        ctx.rotate(leverAngle);
        ctx.strokeStyle = THEME.brassBright;
        ctx.lineWidth = 3;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(0, 3);
        ctx.lineTo(0, -13);
        ctx.stroke();
        ctx.fillStyle = sw.active ? "#9effc0" : THEME.sunGold;
        ctx.beginPath();
        ctx.arc(0, -13, 3.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Clear ON / OFF state badge
      ctx.font = "600 9px 'JetBrains Mono', monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const badgeText = sw.active ? "ON" : "OFF";
      ctx.fillStyle = "rgba(10, 8, 9, 0.85)";
      ctx.fillRect(-13, 21, 26, 13);
      ctx.strokeStyle = sw.active ? "rgba(102, 224, 146, 0.7)" : "rgba(255, 110, 64, 0.6)";
      ctx.lineWidth = 1;
      ctx.strokeRect(-13, 21, 26, 13);
      ctx.fillStyle = sw.active ? "#8cffb8" : "#ff9d7a";
      ctx.fillText(badgeText, 0, 27.5);

      ctx.restore();
    }
  }

  _drawConduitLine(x1, y1, x2, y2, color, timeSec, lineWidth) {
    const ctx = this.ctx;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.setLineDash([6, 6]);
    ctx.lineDashOffset = -timeSec * 24;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.restore();
  }

  drawSunbeams(segments, timeSec, glowEnabled) {
    if (!segments.length) return;
    const ctx = this.ctx;
    const pulse = 0.85 + Math.sin(timeSec * 5.2) * 0.15;

    ctx.save();
    ctx.lineCap = "round";

    for (const seg of segments) {
      // 1. Soft wide golden + cyan outer bloom
      if (glowEnabled) {
        ctx.strokeStyle = `rgba(255, 200, 72, ${0.24 * pulse})`;
        ctx.lineWidth = 22;
        ctx.beginPath();
        ctx.moveTo(seg.x1, seg.y1);
        ctx.lineTo(seg.x2, seg.y2);
        ctx.stroke();
      }

      // 2. Warm amber sunbeam body
      ctx.strokeStyle = `rgba(255, 218, 102, ${0.62 * pulse})`;
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.moveTo(seg.x1, seg.y1);
      ctx.lineTo(seg.x2, seg.y2);
      ctx.stroke();

      // 3. Incandescent solar core
      ctx.strokeStyle = "#fff9e2";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(seg.x1, seg.y1);
      ctx.lineTo(seg.x2, seg.y2);
      ctx.stroke();

      // 4. Animated photon stream travelling along ray direction
      ctx.strokeStyle = "#ffffff";
      ctx.globalAlpha = 0.78;
      ctx.lineWidth = 2;
      ctx.setLineDash([10, 24]);
      ctx.lineDashOffset = -timeSec * 140;
      ctx.beginPath();
      ctx.moveTo(seg.x1, seg.y1);
      ctx.lineTo(seg.x2, seg.y2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;
    }

    ctx.restore();
  }

  drawBeamImpacts(impacts, timeSec, glowEnabled) {
    if (!impacts.length) return;
    const ctx = this.ctx;
    const pulse = 1 + Math.sin(timeSec * 7) * 0.18;

    for (const imp of impacts) {
      ctx.save();
      ctx.translate(imp.x, imp.y);

      const isBlock = imp.type === "block";
      const radius = (isBlock ? 10 : 15) * pulse;

      if (glowEnabled) {
        const grad = ctx.createRadialGradient(0, 0, 1, 0, 0, radius * 1.8);
        grad.addColorStop(0, isBlock ? "rgba(255, 130, 50, 0.85)" : "rgba(255, 245, 195, 0.95)");
        grad.addColorStop(0.5, isBlock ? "rgba(255, 72, 0, 0.35)" : "rgba(255, 205, 75, 0.45)");
        grad.addColorStop(1, "rgba(255, 200, 60, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, radius * 1.8, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = isBlock ? "#ffb066" : "#fffbe8";
      ctx.beginPath();
      ctx.arc(0, 0, isBlock ? 3.5 : 4.8, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  }

  drawSunEmitter(emitter, timeSec, width, height, glowEnabled) {
    const ctx = this.ctx;
    const x = emitter.x * width;
    const y = emitter.y * height;
    const pulse = 1 + Math.sin(timeSec * 3.1) * 0.06;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(emitter.angle);

    // Golden sunlight aperture cone
    const coneLen = Math.min(width, height) * 0.34;
    const grad = ctx.createLinearGradient(0, 0, coneLen, 0);
    grad.addColorStop(0, glowEnabled ? "rgba(255, 240, 180, 0.42)" : "rgba(255, 240, 180, 0.2)");
    grad.addColorStop(1, "rgba(255, 212, 94, 0)");

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(14, -10);
    ctx.lineTo(coneLen, -44);
    ctx.lineTo(coneLen, 44);
    ctx.lineTo(14, 10);
    ctx.closePath();
    ctx.fill();

    // Brass emitter housing & aperture fins
    ctx.fillStyle = THEME.brassDark;
    ctx.strokeStyle = THEME.brassBright;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, 23, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Radiant solar core
    ctx.fillStyle = THEME.sunGold;
    ctx.beginPath();
    ctx.arc(0, 0, 11.5 * pulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = THEME.sunCore;
    ctx.beginPath();
    ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  drawReceivers(receivers, timeSec, width, height, glowEnabled) {
    const ctx = this.ctx;
    const shimmer = 0.75 + Math.sin(timeSec * 2.8) * 0.25;

    for (const rec of receivers) {
      const x = rec.x * width;
      const y = rec.y * height;
      const r = rec.radius;
      const charge = rec.charge || 0;
      const lit = rec.energized || charge > 0.05;

      ctx.save();
      ctx.translate(x, y);

      if (glowEnabled) {
        const auraRadius = r * (1.8 + charge * 1.4);
        const aura = ctx.createRadialGradient(0, 0, r * 0.25, 0, 0, auraRadius);
        aura.addColorStop(
          0,
          lit
            ? `rgba(255, 240, 160, ${0.45 + 0.4 * charge})`
            : `rgba(255, 212, 94, ${0.24 * shimmer})`
        );
        aura.addColorStop(1, "rgba(255, 212, 94, 0)");
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(0, 0, auraRadius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Four brass collector fins
      ctx.fillStyle = lit ? "#5c421e" : "#3a2b18";
      ctx.strokeStyle = lit ? THEME.sunGold : THEME.brassMid;
      ctx.lineWidth = 1.8;
      for (let i = 0; i < 4; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI) / 2 + Math.PI / 4);
        ctx.fillRect(-4, -r - 6, 8, 9);
        ctx.strokeRect(-4, -r - 6, 8, 9);
        ctx.restore();
      }

      // Outer crucible ring
      ctx.fillStyle = "#1a1412";
      ctx.strokeStyle = lit ? "#fff0a8" : THEME.brassBright;
      ctx.lineWidth = lit ? 3.2 : 2.8;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Rotating solar rune ring (accelerates when energized)
      ctx.save();
      ctx.rotate(timeSec * (0.45 + charge * 2.2));
      ctx.strokeStyle = lit
        ? `rgba(255, 245, 190, ${0.75 + 0.25 * shimmer})`
        : `rgba(255, 212, 94, ${0.5 * shimmer})`;
      ctx.lineWidth = lit ? 2.6 : 2;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.66, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Crystal core
      ctx.fillStyle = lit
        ? `rgba(255, 245, 195, ${0.65 + 0.35 * charge})`
        : `rgba(255, 198, 82, ${0.35 * shimmer})`;
      ctx.beginPath();
      ctx.arc(0, 0, r * (0.42 + charge * 0.14), 0, Math.PI * 2);
      ctx.fill();

      // Locked receiver brass shackle cage
      const lockAmt = typeof rec.lockProgress === "number" ? rec.lockProgress : rec.locked ? 1 : 0;
      if (lockAmt > 0.02) {
        ctx.save();
        ctx.globalAlpha = lockAmt;
        ctx.strokeStyle = "#d95b38";
        ctx.lineWidth = 3;
        const spread = (1 - lockAmt) * 14;
        ctx.beginPath();
        ctx.moveTo(-r * 0.72 - spread, -r * 0.72 - spread);
        ctx.lineTo(r * 0.72 + spread, r * 0.72 + spread);
        ctx.moveTo(r * 0.72 + spread, -r * 0.72 - spread);
        ctx.lineTo(-r * 0.72 - spread, r * 0.72 + spread);
        ctx.stroke();

        ctx.fillStyle = "#241917";
        ctx.strokeStyle = "#ff7a4d";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(0, 0, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      ctx.restore();
    }
  }

  drawReflectors(reflectors, selectedId, hoveredId, timeSec, width, height) {
    const ctx = this.ctx;
    const pulse = 0.7 + Math.sin(timeSec * 4) * 0.3;

    for (const ref of reflectors) {
      const x = ref.x * width;
      const y = ref.y * height;
      const isSelected = ref.id === selectedId;
      const isHovered = ref.id === hoveredId;

      ctx.save();
      ctx.translate(x, y);

      // Station turntable pedestal
      ctx.fillStyle = "rgba(18, 14, 14, 0.85)";
      ctx.strokeStyle = isSelected ? THEME.brassBright : "#4d3a24";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, ref.radius + 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Turntable degree ticks
      ctx.strokeStyle = "rgba(224, 173, 88, 0.3)";
      ctx.lineWidth = 1;
      for (let t = 0; t < 12; t++) {
        const a = (t / 12) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * (ref.radius - 2), Math.sin(a) * (ref.radius - 2));
        ctx.lineTo(Math.cos(a) * (ref.radius + 4), Math.sin(a) * (ref.radius + 4));
        ctx.stroke();
      }

      // Rotation sweep arc while animating 45-degree step
      if (ref.isRotating && typeof ref.targetAngle === "number") {
        ctx.strokeStyle = "rgba(255, 224, 110, 0.85)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, ref.radius + 15, ref.angle, ref.targetAngle, ref.targetAngle < ref.angle);
        ctx.stroke();
      }

      // Selection or hover halo
      if (isSelected || isHovered) {
        ctx.strokeStyle = isSelected
          ? `rgba(255, 212, 94, ${0.65 + 0.35 * pulse})`
          : "rgba(255, 212, 94, 0.5)";
        ctx.lineWidth = isSelected ? 2.4 : 1.5;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.arc(0, 0, ref.radius + 11, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      ctx.rotate(ref.angle);

      // Concave parabolic dish facing +x (toward the gold handle), vertex at pivot
      const arcCenter = ref.radius;
      ctx.strokeStyle = THEME.brassMid;
      ctx.lineWidth = 7.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(arcCenter, 0, ref.radius, Math.PI - 0.80, Math.PI + 0.80);
      ctx.stroke();

      // Reflective silver-gold inner concave face
      ctx.strokeStyle = isSelected || ref.isRotating ? "#fff7d6" : THEME.mirrorSilver;
      ctx.lineWidth = isSelected || ref.isRotating ? 3.8 : 3.2;
      ctx.beginPath();
      ctx.arc(arcCenter, 0, ref.radius - 1.5, Math.PI - 0.76, Math.PI + 0.76);
      ctx.stroke();

      // Focal normal indicator
      ctx.strokeStyle = isSelected ? THEME.sunGold : "rgba(240, 194, 108, 0.5)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(ref.radius + (isSelected ? 18 : 12), 0);
      ctx.stroke();

      // Interactive rotation handle knob when selected
      if (isSelected) {
        ctx.fillStyle = THEME.sunGold;
        ctx.strokeStyle = "#1b1206";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(ref.radius + 18, 0, 6.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Center pivot stud
      ctx.fillStyle = ref.obstructed ? "#ff5a26" : isSelected ? THEME.sunGold : THEME.brassBright;
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      // Temporary obstruction indicator when jammed by cooling slag crust
      if (ref.obstructed) {
        ctx.save();
        ctx.translate(x, y);
        ctx.strokeStyle = "#ff5a26";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, 0, ref.radius + 6, 0, Math.PI * 2);
        ctx.stroke();
        ctx.font = "700 9px 'JetBrains Mono', monospace";
        ctx.textAlign = "center";
        ctx.fillStyle = "#ff8c5a";
        ctx.fillText("JAMMED", 0, ref.radius + 19);
        ctx.restore();
      }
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
      Math.max(width, height) * 0.78
    );
    grad.addColorStop(0, "rgba(0, 0, 0, 0)");
    grad.addColorStop(1, "rgba(3, 8, 22, 0.58)");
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
  }

  setEmberMode(mode) {
    const target = mode === "off" ? 0 : mode === "low" ? 30 : 85;
    this.particles.maxCount = target;
    this.particles.seed(this.width, this.height);
  }

  render(dt, timeSec, settings) {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    if (w <= 0 || h <= 0) return;

    ctx.clearRect(0, 0, w, h);

    // 1. Deep navy foundry vault gradient (transparent blend over hero artwork)
    const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
    bgGrad.addColorStop(0, "rgba(5, 13, 33, 0.55)");
    bgGrad.addColorStop(0.55, "rgba(10, 23, 56, 0.42)");
    bgGrad.addColorStop(1, "rgba(26, 20, 32, 0.65)");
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
    drawGearShape(this.ctx, cx, cy, radius, teeth, angle, fillColor, strokeColor, strokeColor, 0.55);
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

const PROGRESS_STORAGE_KEY = "crucible_catoptric_progress_v1";
const SETTINGS_STORAGE_KEY = "crucible_catoptric_settings_v1";

function getLevelIconSVG(levelId) {
  switch (levelId) {
    case 1:
      // Solar spark & single parabolic dish
      return `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="9" cy="10" r="3.5" fill="currentColor" stroke="none"/>
        <path d="M9 4v2M9 14v2M3 10h2M13 10h2M12 12l9 8"/>
        <path d="M16 25a9 9 0 0 0 10-10" stroke-width="2.6"/>
        <circle cx="21" cy="20" r="2" fill="currentColor" stroke="none"/>
      </svg>`;
    case 2:
      // Interlocking rotating brass gears
      return `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
        <circle cx="12" cy="13" r="5"/>
        <circle cx="12" cy="13" r="1.8" fill="currentColor"/>
        <path d="M12 5.5v2M12 18.5v2M4.5 13h2M17.5 13h2M6.8 7.8l1.4 1.4M15.8 16.8l1.4 1.4M17.2 7.8l-1.4 1.4M8.2 16.8l-1.4 1.4"/>
        <circle cx="21.5" cy="21" r="4"/>
        <circle cx="21.5" cy="21" r="1.5" fill="currentColor"/>
        <path d="M21.5 15v1.8M21.5 25.2V27M15.5 21h1.8M25.7 21h1.8"/>
      </svg>`;
    case 3:
      // Molten maze channels
      return `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <rect x="4" y="4" width="24" height="24" rx="3"/>
        <path d="M4 12h12v8H10v8"/>
        <path d="M20 4v14h8"/>
        <circle cx="23" cy="23" r="2.2" fill="currentColor" stroke="none"/>
      </svg>`;
    case 4:
      // Blast furnace & flame
      return `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M11 4h10v4H11z"/>
        <path d="M6 27V14a10 10 0 0 1 20 0v13H6z"/>
        <path d="M16 14c2.5 2.4 3.5 4.6 3.5 6.8a3.5 3.5 0 0 1-7 0c0-2.2 1-4.4 3.5-6.8z" fill="currentColor" stroke="none"/>
        <path d="M11 27v-5M21 27v-5"/>
      </svg>`;
    default:
      // Grand Crucible Crown & Solar Core
      return `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M5 23L7 10l5.5 5L16 7l3.5 8L25 10l2 13H5z"/>
        <path d="M6 27h20"/>
        <circle cx="16" cy="18" r="2.5" fill="currentColor" stroke="none"/>
      </svg>`;
  }
}

/* --------------------------------------------------------------------------
   5C. Synthesized Steampunk Sound Engine (Web Audio API)
   -------------------------------------------------------------------------- */
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.ambientStarted = false;
    this.muted = false;
    this.musicVolume = 0.65;
    this.sfxVolume = 0.8;
    this._lastRotateTime = 0;
  }

  _ensureContext() {
    if (!this.ctx && (window.AudioContext || window.webkitAudioContext)) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 1;
      this.masterGain.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = this.musicVolume;
      this.musicGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = this.sfxVolume;
      this.sfxGain.connect(this.masterGain);
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    if (this.ctx && !this.ambientStarted) {
      this._startAmbience();
    }
    return this.muted ? null : this.ctx;
  }

  _startAmbience() {
    if (!this.ctx || !this.musicGain || this.ambientStarted) return;
    this.ambientStarted = true;

    // 1. Foundry ambient low industrial drone
    const droneOsc = this.ctx.createOscillator();
    const droneFilter = this.ctx.createBiquadFilter();
    const droneGain = this.ctx.createGain();
    droneOsc.type = "sawtooth";
    droneOsc.frequency.value = 52;
    droneFilter.type = "lowpass";
    droneFilter.frequency.value = 135;
    droneGain.gain.value = 0.045;
    droneOsc.connect(droneFilter);
    droneFilter.connect(droneGain);
    droneGain.connect(this.musicGain);
    droneOsc.start();

    // 2. Furnace fire roar (filtered brown noise loop)
    const bufferSize = this.ctx.sampleRate * 2;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = data[i];
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    noise.loop = true;

    const furnaceFilter = this.ctx.createBiquadFilter();
    furnaceFilter.type = "bandpass";
    furnaceFilter.frequency.value = 220;
    furnaceFilter.Q.value = 0.7;

    const furnaceGain = this.ctx.createGain();
    furnaceGain.gain.value = 0.095;

    noise.connect(furnaceFilter);
    furnaceFilter.connect(furnaceGain);
    furnaceGain.connect(this.musicGain);
    noise.start();
  }

  setMusicVolume(val) {
    this.musicVolume = Math.max(0, Math.min(1, val));
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(this.musicVolume, this.ctx.currentTime, 0.02);
    }
  }

  setSfxVolume(val) {
    this.sfxVolume = Math.max(0, Math.min(1, val));
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setTargetAtTime(this.sfxVolume, this.ctx.currentTime, 0.02);
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    this._ensureContext();
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 1, this.ctx.currentTime, 0.02);
    }
    return this.muted;
  }

  _tone(freq, duration, type = "sine", gainVal = 0.08, delay = 0) {
    const ctx = this._ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + duration);
  }

  playButton() {
    this._tone(480, 0.045, "triangle", 0.055, 0);
  }

  playRotate() {
    const now = performance.now();
    if (now - this._lastRotateTime < 65) return;
    this._lastRotateTime = now;
    this._tone(310, 0.03, "triangle", 0.035, 0);
  }

  playSwitch() {
    this._tone(220, 0.07, "triangle", 0.09, 0);
    this._tone(340, 0.06, "square", 0.04, 0.03);
  }

  playPlate() {
    this._tone(110, 0.12, "triangle", 0.11, 0);
    this._tone(165, 0.08, "sine", 0.06, 0.02);
  }

  playGear() {
    this._tone(140, 0.11, "sawtooth", 0.06, 0);
    this._tone(195, 0.09, "triangle", 0.07, 0.05);
  }

  playChime() {
    this._tone(587.33, 0.28, "sine", 0.09, 0);
    this._tone(880, 0.34, "triangle", 0.06, 0.06);
  }

  playVictory() {
    this._tone(440, 0.28, "triangle", 0.09, 0);
    this._tone(554.37, 0.28, "triangle", 0.09, 0.1);
    this._tone(659.25, 0.36, "triangle", 0.1, 0.2);
    this._tone(880, 0.6, "sine", 0.12, 0.32);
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
    this.catoptric = new CatoptricEngine(12);
    this.sound = new SoundEngine();
    this.menuBackdrop = new MenuBackdropRenderer(document.getElementById("menu-canvas"));
    this.particles = new ParticleSystem(45);

    this.settings = this._loadSettings();
    this.sound.setMusicVolume(this.settings.musicVolume);
    this.sound.setSfxVolume(this.settings.sfxVolume);
    this.sound.muted = this.settings.muted;

    this.state = GameState.MENU;
    this.returnState = GameState.MENU;
    this.currentLevelIndex = 0;
    this.scene = null;

    this.width = 0;
    this.height = 0;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.draggingReflectorId = null;
    this.dragMode = null; // "move" | "rotate"
    this.dragOffset = { x: 0, y: 0 };

    this.lastTime = 0;
    this.elapsedTime = 0;
    this.levelElapsed = 0;
    this.moves = 0;
    this.overheat = 0;
    this.levelCompleted = false;
    this.progress = this._loadProgress();

    this._cacheDOM();
    this._applySettingsToUI();
    this._buildLevelCards();
    this._bindUI();

    this.input = new InputManager(this.canvas, {
      onKeyPress: (key, e) => this._handleKeyPress(key, e),
      onPointerMove: (x, y) => this._handlePointerMove(x, y),
      onPointerDown: (x, y) => this._handlePointerDown(x, y),
      onPointerUp: () => this._handlePointerUp(),
      onWheel: (delta) => this._handleWheel(delta),
    });

    window.addEventListener("resize", () => this.resize());
    this.resize();
    this.loadLevel(0);
    this.setState(GameState.MENU);
    this._runLoadingSequence();

    requestAnimationFrame((ts) => this._loop(ts));
  }

  _cacheDOM() {
    this.ui = {
      overlayLoading: document.getElementById("overlay-loading"),
      loadingBarFill: document.getElementById("loading-bar-fill"),
      loadingStatus: document.getElementById("loading-status"),
      overlayIntro: document.getElementById("overlay-intro"),
      overlayMenu: document.getElementById("overlay-menu"),
      overlayLevels: document.getElementById("overlay-levels"),
      overlayPause: document.getElementById("overlay-pause"),
      overlayGameOver: document.getElementById("overlay-gameover"),
      overlayVictory: document.getElementById("overlay-victory"),
      overlayHowTo: document.getElementById("overlay-howto"),
      overlaySettings: document.getElementById("overlay-settings"),
      overlayCredits: document.getElementById("overlay-credits"),
      gameoverReason: document.getElementById("gameover-reason"),
      levelsGrid: document.getElementById("levels-grid"),
      levelsSummary: document.getElementById("levels-summary"),
      hudLevelLabel: document.getElementById("hud-level-label"),
      hudReceiversValue: document.getElementById("hud-receivers-value"),
      hudReceiverPips: document.getElementById("hud-receiver-pips"),
      hudTimerValue: document.getElementById("hud-timer-value"),
      hudMovesValue: document.getElementById("hud-moves-value"),
      hudSelectedValue: document.getElementById("hud-selected-value"),
      hudAngleValue: document.getElementById("hud-angle-value"),
      btnSound: document.getElementById("btn-sound"),
      pauseChamberName: document.getElementById("pause-chamber-name"),
      victoryCrestIcon: document.getElementById("victory-crest-icon"),
      victoryKicker: document.getElementById("victory-kicker"),
      victoryTitle: document.getElementById("victory-title"),
      victoryChamberName: document.getElementById("victory-chamber-name"),
      victoryMessage: document.getElementById("victory-message"),
      victoryStars: document.getElementById("victory-stars"),
      victoryStatReceivers: document.getElementById("victory-stat-receivers"),
      victoryStatTime: document.getElementById("victory-stat-time"),
      victoryStatMoves: document.getElementById("victory-stat-moves"),
      btnNextLevel: document.getElementById("btn-next-level"),
      stageObjective: document.getElementById("stage-objective"),
      objectiveText: document.getElementById("objective-text"),
      objectiveMeterFill: document.getElementById("objective-meter-fill"),
      objectiveProgress: document.getElementById("objective-progress"),
      tutorialBanner: document.getElementById("tutorial-banner"),
      tutorialText: document.getElementById("tutorial-text"),
      statusHint: document.getElementById("status-hint"),
    };
  }

  _loadSettings() {
    const defaults = {
      embers: "high",
      machinery: true,
      glow: true,
      musicVolume: 0.65,
      sfxVolume: 0.8,
      muted: false,
    };
    try {
      const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (!raw) return defaults;
      return { ...defaults, ...JSON.parse(raw) };
    } catch {
      return defaults;
    }
  }

  _saveSettings() {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(this.settings));
    } catch {
      // Ignore storage errors
    }
  }

  _applySettingsToUI() {
    document.getElementById("setting-music-volume").value = String(
      Math.round(this.settings.musicVolume * 100)
    );
    document.getElementById("setting-sfx-volume").value = String(
      Math.round(this.settings.sfxVolume * 100)
    );
    document.getElementById("setting-embers").value = this.settings.embers;
    document.getElementById("setting-machinery").checked = this.settings.machinery;
    document.getElementById("setting-glow").checked = this.settings.glow;

    this.ui.btnSound.textContent = this.settings.muted ? "🔇" : "🔊";
    this.ui.btnSound.classList.toggle("is-muted", this.settings.muted);
    this.ui.overlayMenu.classList.toggle("no-glow", !this.settings.glow);
    this.menuBackdrop.setEmberMode(this.settings.embers);
  }

  _loadProgress() {
    const fallback = { unlockedMax: 1, records: {} };
    try {
      const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return {
        unlockedMax: Math.max(1, Math.min(LEVELS.length, Number(parsed.unlockedMax) || 1)),
        records: parsed.records && typeof parsed.records === "object" ? parsed.records : {},
      };
    } catch {
      return fallback;
    }
  }

  _saveProgress() {
    try {
      localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(this.progress));
    } catch {
      // Ignore storage quota or privacy mode errors
    }
  }

  _resetProgress() {
    this.progress = { unlockedMax: 1, records: {} };
    this._saveProgress();
    this.loadLevel(0);
    this._buildLevelCards();
  }

  _calculateStars(levelId, timeSec) {
    const lvl = LEVELS.find((l) => l.id === levelId);
    const par = lvl?.parTime || 45;
    if (timeSec <= par) return 3;
    if (timeSec <= par * 1.65) return 2;
    return 1;
  }

  _buildLevelCards() {
    this.ui.levelsGrid.innerHTML = "";
    let totalStars = 0;

    LEVELS.forEach((lvl, index) => {
      const isUnlocked = lvl.id <= this.progress.unlockedMax;
      const record = this.progress.records[lvl.id] || null;
      const stars = record?.stars || 0;
      const completed = Boolean(record?.completed);
      totalStars += stars;

      const card = document.createElement("button");
      card.type = "button";
      card.className = "level-card";
      if (!isUnlocked) {
        card.classList.add("is-locked");
        card.disabled = true;
      }
      if (index === this.currentLevelIndex && isUnlocked) {
        card.classList.add("is-active");
      }
      card.dataset.index = String(index);

      const diffClass = `difficulty-badge--${lvl.difficulty.toLowerCase()}`;
      const statusText = !isUnlocked
        ? "LOCKED"
        : completed
        ? `CLEARED (${record.bestTime.toFixed(1)}s)`
        : "READY";
      const statusClass = !isUnlocked
        ? "status-pill--locked"
        : completed
        ? "status-pill--completed"
        : "status-pill--unlocked";

      const starsHtml = [1, 2, 3]
        .map((n) => `<span class="star ${n <= stars ? "is-earned" : ""}">★</span>`)
        .join("");

      card.innerHTML = `
        <div class="level-card-top">
          <div class="level-icon-wrap" aria-hidden="true">${getLevelIconSVG(lvl.id)}</div>
          <span class="difficulty-badge ${diffClass}">${lvl.difficulty}</span>
        </div>
        <span class="level-card-num">${lvl.code}</span>
        <span class="level-card-title">${lvl.name}</span>
        <span class="level-card-meta">${lvl.subtitle}</span>
        <div class="level-card-footer">
          <span class="status-pill ${statusClass}">${statusText}</span>
          <span class="level-stars" aria-label="${stars} of 3 stars">${starsHtml}</span>
        </div>
      `;

      if (isUnlocked) {
        card.addEventListener("click", () => {
          this.loadLevel(index);
          this.setState(GameState.PLAYING);
        });
      }

      this.ui.levelsGrid.appendChild(card);
    });

    if (this.ui.levelsSummary) {
      this.ui.levelsSummary.textContent = `${this.progress.unlockedMax} / ${LEVELS.length} Chambers Unlocked • ${totalStars} / ${LEVELS.length * 3} ★`;
    }
  }

  _runLoadingSequence() {
    const steps = [
      { pct: 32, text: "Igniting molten channels..." },
      { pct: 68, text: "Calibrating parabolic optics..." },
      { pct: 100, text: "Solar Forge ready!" },
    ];
    let idx = 0;
    const advance = () => {
      if (idx >= steps.length) {
        this.ui.overlayLoading.classList.add("hidden");
        this.ui.overlayIntro.classList.remove("hidden");
        return;
      }
      const s = steps[idx++];
      this.ui.loadingBarFill.style.width = `${s.pct}%`;
      this.ui.loadingStatus.textContent = s.text;
      setTimeout(advance, 260);
    };
    setTimeout(advance, 120);
  }

  _bindUI() {
    document.getElementById("btn-intro-continue").addEventListener("click", () => {
      this.ui.overlayIntro.classList.add("hidden");
      this.setState(GameState.MENU);
    });
    document.getElementById("btn-start").addEventListener("click", () => {
      this.setState(GameState.PLAYING);
    });
    document.getElementById("btn-open-levels").addEventListener("click", () => {
      this.returnState = GameState.MENU;
      this.setState(GameState.LEVEL_SELECT);
    });
    document.getElementById("btn-levels").addEventListener("click", () => {
      this.returnState = this.state === GameState.MENU ? GameState.MENU : GameState.PLAYING;
      this.setState(GameState.LEVEL_SELECT);
    });
    document.getElementById("btn-close-levels").addEventListener("click", () => {
      this.setState(this.returnState || GameState.MENU);
    });
    document.getElementById("btn-reset-progress").addEventListener("click", () => {
      this._resetProgress();
    });
    document.getElementById("btn-reset").addEventListener("click", () => {
      this.loadLevel(this.currentLevelIndex);
      this.setState(GameState.PLAYING);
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
    document.getElementById("btn-pause-settings").addEventListener("click", () => {
      this.returnState = GameState.PAUSED;
      this.setState(GameState.SETTINGS);
    });
    document.getElementById("btn-pause-howto").addEventListener("click", () => {
      this._openMenuModal(this.ui.overlayHowTo);
    });
    document.getElementById("btn-to-menu").addEventListener("click", () => {
      this.setState(GameState.MENU);
    });
    document.getElementById("btn-gameover-retry").addEventListener("click", () => {
      this.loadLevel(this.currentLevelIndex);
      this.setState(GameState.PLAYING);
    });
    document.getElementById("btn-gameover-levels").addEventListener("click", () => {
      this.returnState = GameState.GAME_OVER;
      this.setState(GameState.LEVEL_SELECT);
    });
    document.getElementById("btn-gameover-menu").addEventListener("click", () => {
      this.setState(GameState.MENU);
    });
    document.getElementById("btn-next-level").addEventListener("click", () => {
      const nextIndex = (this.currentLevelIndex + 1) % LEVELS.length;
      this.loadLevel(nextIndex);
      this.setState(GameState.PLAYING);
    });
    document.getElementById("btn-victory-replay").addEventListener("click", () => {
      this.loadLevel(this.currentLevelIndex);
      this.setState(GameState.PLAYING);
    });
    document.getElementById("btn-victory-menu").addEventListener("click", () => {
      this.setState(GameState.MENU);
    });

    // Main Menu secondary modals (How To Play, Settings, Credits)
    document.getElementById("btn-how-to-play").addEventListener("click", () => {
      this._openMenuModal(this.ui.overlayHowTo);
    });
    document.getElementById("btn-hud-howto").addEventListener("click", () => {
      this._openMenuModal(this.ui.overlayHowTo);
    });
    document.getElementById("btn-sound").addEventListener("click", () => {
      const muted = this.sound.toggleMute();
      this.settings.muted = muted;
      this._saveSettings();
      this.ui.btnSound.textContent = muted ? "🔇" : "🔊";
      this.ui.btnSound.classList.toggle("is-muted", muted);
    });
    document.getElementById("btn-close-howto").addEventListener("click", () => {
      this._closeMenuModals();
    });

    document.getElementById("btn-settings").addEventListener("click", () => {
      this.returnState = GameState.MENU;
      this.setState(GameState.SETTINGS);
    });
    document.getElementById("btn-close-settings").addEventListener("click", () => {
      this.setState(this.returnState || GameState.MENU);
    });

    document.getElementById("btn-credits").addEventListener("click", () => {
      this._openMenuModal(this.ui.overlayCredits);
    });
    document.getElementById("btn-close-credits").addEventListener("click", () => {
      this._closeMenuModals();
    });

    // Live Settings Controls
    document.getElementById("setting-music-volume").addEventListener("input", (e) => {
      this.settings.musicVolume = Number(e.target.value) / 100;
      this.sound.setMusicVolume(this.settings.musicVolume);
      this._saveSettings();
    });
    document.getElementById("setting-sfx-volume").addEventListener("input", (e) => {
      this.settings.sfxVolume = Number(e.target.value) / 100;
      this.sound.setSfxVolume(this.settings.sfxVolume);
      this._saveSettings();
    });
    document.getElementById("setting-embers").addEventListener("change", (e) => {
      this.settings.embers = e.target.value;
      this.menuBackdrop.setEmberMode(this.settings.embers);
      this.particles.maxCount =
        this.settings.embers === "off" ? 0 : this.settings.embers === "low" ? 18 : 45;
      this.particles.seed(this.width, this.height);
      this._saveSettings();
    });
    document.getElementById("setting-machinery").addEventListener("change", (e) => {
      this.settings.machinery = e.target.checked;
      this._saveSettings();
    });
    document.getElementById("setting-glow").addEventListener("change", (e) => {
      this.settings.glow = e.target.checked;
      this.ui.overlayMenu.classList.toggle("no-glow", !this.settings.glow);
      this._saveSettings();
    });

    // Global button interaction sound & audio context unlock
    document.addEventListener("click", (e) => {
      if (e.target.closest(".btn, .steampunk-btn, .level-card:not(.is-locked)")) {
        this.sound.playButton();
      }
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

    this.levelElapsed = 0;
    this.moves = 0;
    this.overheat = 0;
    this.levelCompleted = false;

    this.stage.classList.remove("is-transitioning");
    void this.stage.offsetWidth;
    this.stage.classList.add("is-transitioning");

    // Deep clone mutable chamber entities & foundry environment props
    this.scene = {
      id: blueprint.id,
      code: blueprint.code,
      name: blueprint.name,
      objective: blueprint.objective || "Energize all Solar Crucibles",
      tutorial: Boolean(blueprint.tutorial),
      isFinalLevel: Boolean(blueprint.isFinalLevel),
      celebration: blueprint.celebration || null,
      lavaChannels: (blueprint.lavaChannels || []).map((c) => ({ ...c })),
      slagAreas: (blueprint.slagAreas || []).map((s) => ({ ...s })),
      slagHazards: (blueprint.slagHazards || []).map((h) => ({
        ...h,
        state: "MOLTEN",
        stateProgress: 0,
      })),
      platforms: (blueprint.platforms || []).map((p) => ({ ...p })),
      pipes: (blueprint.pipes || []).map((p) => ({
        ...p,
        points: p.points.map((pt) => [...pt]),
        valves: (p.valves || []).map((v) => ({ ...v })),
      })),
      furnaces: (blueprint.furnaces || []).map((f) => ({ ...f })),
      machinery: (blueprint.machinery || []).map((m) => ({ ...m })),
      braziers: (blueprint.braziers || []).map((b) => ({ ...b })),
      emitter: {
        ...blueprint.emitter,
        baseAngle: blueprint.emitter.angle,
      },
      receivers: blueprint.receivers.map((r) => ({
        ...r,
        locked: Boolean(r.locked),
        lockProgress: r.locked ? 1 : 0,
        energized: false,
        charge: 0,
      })),
      obstacles: blueprint.obstacles.map((o) => ({ ...o })),
      switches: (blueprint.switches || []).map((s) => ({
        ...s,
        type: s.type || "lever",
        animProgress: s.active ? 1 : 0,
        gearAngle: 0,
        targetGearAngle: 0,
        plateOccupied: false,
      })),
      reflectors: blueprint.reflectors.map((m) => ({
        ...m,
        baseX: m.x,
        baseY: m.y,
        targetAngle: m.angle,
        isRotating: false,
      })),
      selectedReflectorId: blueprint.reflectors[0]?.id ?? null,
      hoveredReflectorId: null,
      selectedSwitchId: null,
      hoveredSwitchId: null,
    };

    this._syncLevelCards();
    this._syncHUD();
  }

  setState(nextState) {
    this.state = nextState;
    this._closeMenuModals();

    const showMenuBackdrop =
      nextState === GameState.MENU ||
      ((nextState === GameState.LEVEL_SELECT || nextState === GameState.SETTINGS) &&
        this.returnState === GameState.MENU);

    if (nextState === GameState.LEVEL_SELECT) {
      this._buildLevelCards();
    }

    this.ui.overlayMenu.classList.toggle("hidden", !showMenuBackdrop);
    this.ui.overlayLevels.classList.toggle("hidden", nextState !== GameState.LEVEL_SELECT);
    this.ui.overlaySettings.classList.toggle("hidden", nextState !== GameState.SETTINGS);
    this.ui.overlayPause.classList.toggle("hidden", nextState !== GameState.PAUSED);
    this.ui.overlayGameOver.classList.toggle("hidden", nextState !== GameState.GAME_OVER);
    this.ui.overlayVictory.classList.toggle("hidden", nextState !== GameState.LEVEL_COMPLETE);

    this._syncHUD();
  }

  triggerGameOver(reason) {
    if (this.state !== GameState.PLAYING) return;
    if (this.ui.gameoverReason && reason) {
      this.ui.gameoverReason.textContent = reason;
    }
    this.setState(GameState.GAME_OVER);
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
    this.ui.hudMovesValue.textContent = String(this.moves);
    this.ui.objectiveText.textContent = this.scene.objective;
    this._syncTimerHUD();

    const selected = this._getSelectedReflector();
    const selectedSw = this._getSelectedSwitch();
    if (selected) {
      this.ui.hudSelectedValue.textContent = selected.id;
      const deg = Math.round(((selected.angle * 180) / Math.PI) % 360);
      this.ui.hudAngleValue.textContent = `${deg < 0 ? deg + 360 : deg}°`;
      this.ui.statusHint.textContent =
        `Selected ${selected.id}: Drag body to move · Drag gold knob, Q/E or Wheel to rotate · Shift for precision · Space/F for switch`;
    } else if (selectedSw) {
      this.ui.hudSelectedValue.textContent = `${selectedSw.id} (${selectedSw.active ? "ON" : "OFF"})`;
      this.ui.hudAngleValue.textContent = "—";
      this.ui.statusHint.textContent = selectedSw.targetReflectors?.length
        ? `Gear Switch ${selectedSw.id} (${selectedSw.label}): Click or press Space/F to rotate connected mirrors +45°`
        : selectedSw.unlockReceivers?.length
        ? `Pressure Plate ${selectedSw.id} (${selectedSw.label}): Drag a mirror onto it or click to ${selectedSw.active ? "lock" : "unlock"} receiver`
        : `Lever Switch ${selectedSw.id} (${selectedSw.label}): Click or press Space/F to toggle ${selectedSw.active ? "OFF" : "ON"}`;
    } else {
      this.ui.hudSelectedValue.textContent = "None";
      this.ui.hudAngleValue.textContent = "—";
      this.ui.statusHint.textContent =
        "Click a parabolic reflector or brass switch to interact · Tab to cycle · R to reset";
    }
  }

  _getSelectedReflector() {
    if (!this.scene || !this.scene.selectedReflectorId) return null;
    return this.scene.reflectors.find((r) => r.id === this.scene.selectedReflectorId) || null;
  }

  _getSelectedSwitch() {
    if (!this.scene || !this.scene.selectedSwitchId) return null;
    return (this.scene.switches || []).find((s) => s.id === this.scene.selectedSwitchId) || null;
  }

  _hitTestRotationHandle(px, py) {
    const selected = this._getSelectedReflector();
    if (!selected) return null;
    const hx = selected.x * this.width + Math.cos(selected.angle) * (selected.radius + 18);
    const hy = selected.y * this.height + Math.sin(selected.angle) * (selected.radius + 18);
    return Math.hypot(px - hx, py - hy) <= 14 ? selected : null;
  }

  _hitTestSwitch(px, py) {
    if (!this.scene?.switches) return null;
    for (let i = this.scene.switches.length - 1; i >= 0; i--) {
      const sw = this.scene.switches[i];
      const sx = sw.x * this.width;
      const sy = sw.y * this.height;
      if (Math.hypot(px - sx, py - sy) <= 22) {
        return sw;
      }
    }
    return null;
  }

  _syncTimerHUD() {
    const totalSec = Math.floor(this.levelElapsed);
    const mins = String(Math.floor(totalSec / 60)).padStart(2, "0");
    const secs = String(totalSec % 60).padStart(2, "0");
    this.ui.hudTimerValue.textContent = `${mins}:${secs}`;
  }

  _toggleSwitch(sw, fromPlate = false) {
    if (!sw || !this.scene) return;
    if (!fromPlate) {
      this.moves += 1;
      if (sw.type === "gear") this.sound.playGear();
      else this.sound.playSwitch();
    }
    this._applySwitchState(sw, !sw.active, !fromPlate);
  }

  _applySwitchState(sw, nextActive, rotateMirrors = true) {
    if (!sw || !this.scene) return;
    sw.active = nextActive;

    this.particles.spawnSparkBurst(
      sw.x * this.width,
      sw.y * this.height,
      10,
      sw.active ? "#8cffb8" : THEME.sunGold
    );

    if (sw.type === "gear" && rotateMirrors) {
      sw.targetGearAngle += Math.PI / 2;
      this.sound.playRotate();
    } else if (sw.type === "plate" && nextActive) {
      this.sound.playPlate();
    }

    if (sw.targetId) {
      const target = this.scene.obstacles.find((o) => o.id === sw.targetId);
      if (target) {
        target.retracted = sw.active;
      }
    }

    if (sw.unlockReceivers?.length) {
      for (const recId of sw.unlockReceivers) {
        const rec = this.scene.receivers.find((r) => r.id === recId);
        if (rec) {
          rec.locked = !sw.active;
        }
      }
    }

    if (sw.targetReflectors?.length && rotateMirrors) {
      const step45 = Math.PI / 4;
      for (const refId of sw.targetReflectors) {
        const ref = this.scene.reflectors.find((r) => r.id === refId);
        if (ref) {
          ref.targetAngle =
            (typeof ref.targetAngle === "number" ? ref.targetAngle : ref.angle) + step45;
          ref.isRotating = true;
        }
      }
    }

    this._syncHUD();
  }

  _updateSlagHazards(timeSec) {
    if (!this.scene) return;
    const hazards = this.scene.slagHazards || [];
    const baseScale = Math.min(this.width, this.height);

    // Update each hazard's dynamic cycle:
    // 0.00–0.35: MOLTEN
    // 0.35–0.55: WARNING_CRUST (advance warning before solidifying)
    // 0.55–0.82: CRUSTED (blocks sunbeams & jams overlapping reflectors)
    // 0.82–1.00: WARNING_MELT (advance warning before melting back)
    for (const haz of hazards) {
      const cycle = haz.cycle || 10;
      const t = ((timeSec + (haz.offset || 0)) % cycle) / cycle;

      if (t < 0.35) {
        haz.state = "MOLTEN";
        haz.stateProgress = t / 0.35;
      } else if (t < 0.55) {
        haz.state = "WARNING_CRUST";
        haz.stateProgress = (t - 0.35) / 0.2;
      } else if (t < 0.82) {
        haz.state = "CRUSTED";
        haz.stateProgress = (t - 0.55) / 0.27;
      } else {
        haz.state = "WARNING_MELT";
        haz.stateProgress = (t - 0.82) / 0.18;
      }
    }

    // Check reflector obstruction against crusted hazards
    for (const ref of this.scene.reflectors) {
      const rx = ref.x * this.width;
      const ry = ref.y * this.height;
      let jammed = false;
      for (const haz of hazards) {
        if (haz.state !== "CRUSTED" && haz.state !== "WARNING_MELT") continue;
        const hx = haz.x * this.width;
        const hy = haz.y * this.height;
        const hr = baseScale * (haz.rx || 0.05);
        if (Math.hypot(rx - hx, ry - hy) <= hr + ref.radius * 0.45) {
          jammed = true;
          break;
        }
      }
      ref.obstructed = jammed;
    }
  }

  _updatePressurePlates() {
    if (!this.scene?.switches) return;
    for (const sw of this.scene.switches) {
      if (sw.type !== "plate") continue;
      const sx = sw.x * this.width;
      const sy = sw.y * this.height;
      const occupied = this.scene.reflectors.some(
        (ref) => Math.hypot(ref.x * this.width - sx, ref.y * this.height - sy) <= 30
      );
      if (occupied !== sw.plateOccupied) {
        sw.plateOccupied = occupied;
        this._applySwitchState(sw, occupied, occupied);
      }
    }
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

  _handleKeyPress(key, e) {
    if (key === "escape" || key === "p") {
      if (
        !this.ui.overlayHowTo.classList.contains("hidden") ||
        !this.ui.overlayCredits.classList.contains("hidden")
      ) {
        this._closeMenuModals();
      } else if (this.state === GameState.SETTINGS || this.state === GameState.LEVEL_SELECT) {
        this.setState(this.returnState || GameState.MENU);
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
      e?.preventDefault();
      const list = this.scene.reflectors;
      const idx = list.findIndex((r) => r.id === this.scene.selectedReflectorId);
      const step = e?.shiftKey ? -1 : 1;
      const next = list[(idx + step + list.length) % list.length];
      this.scene.selectedReflectorId = next.id;
      this.scene.selectedSwitchId = null;
      this._syncHUD();
      return;
    }

    if ((key === "f" || key === " ") && this.scene?.switches?.length) {
      let sw = this._getSelectedSwitch();
      if (!sw) {
        const ref = this._getSelectedReflector();
        if (ref) {
          sw = this.scene.switches.reduce((best, cur) => {
            const dCur = Math.hypot(cur.x - ref.x, cur.y - ref.y);
            const dBest = Math.hypot(best.x - ref.x, best.y - ref.y);
            return dCur < dBest ? cur : best;
          }, this.scene.switches[0]);
        } else {
          sw = this.scene.switches[0];
        }
      }
      this.scene.selectedSwitchId = sw.id;
      this._toggleSwitch(sw);
      return;
    }

    // Quick chamber switch keys 1–5 (respects unlocked chambers)
    const num = parseInt(key, 10);
    if (num >= 1 && num <= LEVELS.length && num <= this.progress.unlockedMax) {
      this.loadLevel(num - 1);
    }
  }

  _handlePointerMove(x, y) {
    if (this.state !== GameState.PLAYING || !this.scene) return;

    if (this.draggingReflectorId) {
      const ref = this.scene.reflectors.find((r) => r.id === this.draggingReflectorId);
      if (ref) {
        if (this.dragMode === "rotate") {
          ref.angle = Math.atan2(y - ref.y * this.height, x - ref.x * this.width);
          ref.targetAngle = ref.angle;
          ref.isRotating = false;
          this.sound.playRotate();
          this._syncHUD();
        } else if (ref.movable) {
          const nx = (x - this.dragOffset.x) / this.width;
          const ny = (y - this.dragOffset.y) / this.height;
          ref.x = Math.max(0.06, Math.min(0.94, nx));
          ref.y = Math.max(0.08, Math.min(0.92, ny));
        }
      }
      return;
    }

    const handleHit = this._hitTestRotationHandle(x, y);
    const switchHit = this._hitTestSwitch(x, y);
    const refHit = this._hitTestReflector(x, y);

    this.scene.hoveredSwitchId = switchHit ? switchHit.id : null;
    this.scene.hoveredReflectorId = !handleHit && !switchHit && refHit ? refHit.id : null;

    if (handleHit) {
      this.canvas.style.cursor = "grab";
    } else if (switchHit) {
      this.canvas.style.cursor = "pointer";
    } else if (refHit) {
      this.canvas.style.cursor = "grab";
    } else {
      this.canvas.style.cursor = "crosshair";
    }
  }

  _handlePointerDown(x, y) {
    if (this.state !== GameState.PLAYING || !this.scene) return;

    const handleHit = this._hitTestRotationHandle(x, y);
    if (handleHit) {
      this.draggingReflectorId = handleHit.id;
      this.dragMode = "rotate";
      this.canvas.style.cursor = "grabbing";
      this._syncHUD();
      return;
    }

    const switchHit = this._hitTestSwitch(x, y);
    if (switchHit) {
      this.scene.selectedSwitchId = switchHit.id;
      this.scene.selectedReflectorId = null;
      this._toggleSwitch(switchHit);
      return;
    }

    const hit = this._hitTestReflector(x, y);
    if (hit) {
      this.scene.selectedReflectorId = hit.id;
      this.scene.selectedSwitchId = null;
      if (this.input.isKeyHeld("shift")) {
        this.draggingReflectorId = hit.id;
        this.dragMode = "rotate";
        this.canvas.style.cursor = "grabbing";
      } else if (hit.movable) {
        this.draggingReflectorId = hit.id;
        this.dragMode = "move";
        this.dragOffset.x = x - hit.x * this.width;
        this.dragOffset.y = y - hit.y * this.height;
        this.canvas.style.cursor = "grabbing";
      }
    } else {
      this.scene.selectedReflectorId = null;
      this.scene.selectedSwitchId = null;
    }
    this._syncHUD();
  }

  _handlePointerUp() {
    if (this.draggingReflectorId) {
      this.moves += 1;
      this._syncHUD();
    }
    this.draggingReflectorId = null;
    this.dragMode = null;
    if (this.state === GameState.PLAYING) {
      const hasHover = this.scene?.hoveredReflectorId || this.scene?.hoveredSwitchId;
      this.canvas.style.cursor = this.scene?.hoveredSwitchId
        ? "pointer"
        : hasHover
        ? "grab"
        : "crosshair";
    }
  }

  _handleWheel(delta) {
    if (this.state !== GameState.PLAYING) return;
    const selected = this._getSelectedReflector();
    if (!selected) return;
    const step = this.input.isKeyHeld("shift") ? 0.03 : 0.1;
    selected.angle += delta * step;
    selected.targetAngle = selected.angle;
    selected.isRotating = false;
    this.sound.playRotate();
    this._syncHUD();
  }

  _updateControls(dt) {
    if (this.state !== GameState.PLAYING) return;
    const selected = this._getSelectedReflector();
    if (!selected) return;

    let changed = false;
    const precision = this.input.isKeyHeld("shift") ? 0.35 : 1;
    const moveSpeed = 0.28 * precision * dt;
    const rotSpeed = 2.1 * precision * dt;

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

    if (this.input.isKeyHeld("q") || this.input.isKeyHeld("[")) {
      selected.angle -= rotSpeed;
      selected.targetAngle = selected.angle;
      selected.isRotating = false;
      this.sound.playRotate();
      changed = true;
    }
    if (this.input.isKeyHeld("e") || this.input.isKeyHeld("]")) {
      selected.angle += rotSpeed;
      selected.targetAngle = selected.angle;
      selected.isRotating = false;
      this.sound.playRotate();
      changed = true;
    }

    if (changed) {
      this._syncHUD();
    }
  }

  _updateObjectiveAndTutorial() {
    if (!this.scene) return;
    const total = this.scene.receivers.length;
    const litCount = this.scene.receivers.filter((r) => r.energized).length;
    const avgCharge =
      total > 0
        ? this.scene.receivers.reduce((sum, r) => sum + (r.charge || 0), 0) / total
        : 0;

    this.ui.hudReceiversValue.textContent = `${litCount} / ${total}`;
    this.ui.hudReceiverPips.innerHTML = this.scene.receivers
      .map(
        (r) =>
          `<span class="receiver-pip ${r.energized ? "is-lit" : ""} ${r.locked ? "is-locked" : ""}"></span>`
      )
      .join("");
    this.ui.objectiveMeterFill.style.width = `${Math.round(avgCharge * 100)}%`;

    this.ui.objectiveProgress.textContent = `${litCount} / ${total} RECEIVER${total === 1 ? "" : "S"}`;
    this.ui.stageObjective.classList.toggle("is-complete", total > 0 && litCount === total);

    // Guided tutorial messages for Level 1 & Level 2 tips
    if (this.scene.tutorial && this.state === GameState.PLAYING) {
      this.ui.tutorialBanner.classList.remove("hidden");
      const gateSwitch = this.scene.switches.find((s) => s.id === "S1");
      const allLit = total > 0 && litCount === total;

      if (allLit) {
        this.ui.tutorialText.textContent =
          "STEP 3/3: Sunlight connected! Charging the Solar Crucible...";
      } else if (gateSwitch && !gateSwitch.active) {
        this.ui.tutorialText.textContent =
          "STEP 1/3: Click the brass lever switch (S1) or press Space to retract the Baffle Gate.";
      } else {
        this.ui.tutorialText.textContent =
          "STEP 2/3: Drag reflector M1 into the sunbeam and aim its golden knob toward the Solar Crucible (R1).";
      }
    } else if (this.scene.id === 2 && this.state === GameState.PLAYING) {
      this.ui.tutorialBanner.classList.remove("hidden");
      const gearSw = this.scene.switches.find((s) => s.id === "S2");
      const gateSw = this.scene.switches.find((s) => s.id === "S1");
      const plateSw = this.scene.switches.find((s) => s.id === "S3");
      if (gearSw && !gearSw.active) {
        this.ui.tutorialText.textContent =
          "TIP: Click Gear Switch S2 to rotate M1 & M2 by +45° simultaneously and channel the beam.";
      } else if (gateSw && !gateSw.active) {
        this.ui.tutorialText.textContent =
          "TIP: Flip Lever Switch S1 to retract the Relay Gate (B1) blocking R1.";
      } else if (plateSw && !plateSw.active) {
        this.ui.tutorialText.textContent =
          "TIP: Drag movable mirror M3 onto Pressure Plate S3 to unlock R2 and bounce light up!";
      } else {
        this.ui.tutorialText.textContent =
          "TIP: Watch the cooling slag hazard (H1) — wait for it to melt if it blocks the beam to R2!";
      }
    } else {
      this.ui.tutorialBanner.classList.add("hidden");
    }
  }

  _completeLevel() {
    if (this.levelCompleted) return;
    this.levelCompleted = true;
    this.sound.playVictory();

    const levelId = this.scene.id;
    const stars = this._calculateStars(levelId, this.levelElapsed);
    const prev = this.progress.records[levelId];
    this.progress.records[levelId] = {
      completed: true,
      stars: Math.max(stars, prev?.stars || 0),
      bestTime: prev?.bestTime ? Math.min(prev.bestTime, this.levelElapsed) : this.levelElapsed,
    };
    if (levelId >= this.progress.unlockedMax && levelId < LEVELS.length) {
      this.progress.unlockedMax = levelId + 1;
    }
    this._saveProgress();
    this._buildLevelCards();

    const cel = this.scene.celebration || {};
    const isFinale = Boolean(this.scene?.isFinalLevel);

    this.ui.overlayVictory.className = "overlay overlay--victory";
    this.ui.overlayVictory.classList.add(`is-celebration-${levelId}`);
    if (isFinale) {
      this.ui.overlayVictory.classList.add("is-finale");
    }

    this.ui.victoryCrestIcon.textContent = cel.icon || "☀";
    this.ui.victoryKicker.textContent = cel.kicker || "SOLAR CRUCIBLE AWAKENED";
    this.ui.victoryTitle.textContent = isFinale ? "THE GRAND CRUCIBLE AWAKENED" : "LEVEL COMPLETED";
    this.ui.victoryChamberName.textContent = `${this.scene.code} — ${this.scene.name}`;
    this.ui.victoryMessage.textContent =
      cel.message || "Sunlight courses cleanly through the foundry crucibles.";

    this.ui.victoryStars.innerHTML = [1, 2, 3]
      .map((n) => `<span class="victory-star ${n <= stars ? "is-earned" : ""}">★</span>`)
      .join("");

    const totalRec = this.scene.receivers.length;
    const litRec = this.scene.receivers.filter((r) => r.energized).length;
    this.ui.victoryStatReceivers.textContent = `${litRec} / ${totalRec}`;
    this.ui.victoryStatTime.textContent = `${this.levelElapsed.toFixed(1)}s`;
    this.ui.victoryStatMoves.textContent = String(this.moves);

    this.ui.btnNextLevel.textContent = isFinale ? "Play Again from Chamber I" : "Next Level";

    // Golden completion bursts across receivers (+ Grand Crucible firework cascade)
    const burstColor = cel.burstColor || THEME.sunGold;
    for (const rec of this.scene.receivers) {
      const rx = rec.x * this.width;
      const ry = rec.y * this.height;
      this.particles.spawnLightBurst(rx, ry, isFinale ? 110 : 85, burstColor);
      this.particles.spawnSparkBurst(rx, ry, isFinale ? 28 : 18, burstColor);
    }
    if (isFinale) {
      this.particles.spawnLightBurst(this.width * 0.5, this.height * 0.5, 180, "#fff4b8");
      this.particles.spawnSparkBurst(this.width * 0.5, this.height * 0.5, 45, "#ffd45e");
    }

    this.setState(GameState.LEVEL_COMPLETE);
  }

  _loop(timestamp) {
    if (!this.lastTime) this.lastTime = timestamp;
    const dt = Math.min(0.05, (timestamp - this.lastTime) / 1000);
    this.lastTime = timestamp;

    if (this.state !== GameState.PAUSED) {
      this.elapsedTime += dt;
      this.particles.update(dt, this.width, this.height);
    }

    if (this.state === GameState.PLAYING) {
      this.levelElapsed += dt;
      this._syncTimerHUD();

      const anyJammed = this.scene?.reflectors.some((r) => r.obstructed);
      if (anyJammed) {
        this.overheat = Math.min(100, this.overheat + dt * 12);
        if (this.overheat >= 100) {
          this.triggerGameOver(
            "A parabolic reflector remained jammed in cooling slag crust too long!"
          );
        }
      } else {
        this.overheat = Math.max(0, this.overheat - dt * 18);
      }
    }

    if (!this.ui.overlayMenu.classList.contains("hidden")) {
      this.menuBackdrop.render(dt, this.elapsedTime, this.settings);
    }

    this._updateControls(dt);
    if (this.state === GameState.PLAYING && this.scene) {
      if (this.scene.emitter.oscillateAngle) {
        const osc = this.scene.emitter.oscillateAngle;
        this.scene.emitter.angle =
          this.scene.emitter.baseAngle + Math.sin(this.elapsedTime * osc.speed) * osc.amp;
      }

      for (const ref of this.scene.reflectors) {
        if (ref.oscillateX) {
          ref.x = ref.baseX + Math.sin(this.elapsedTime * ref.oscillateX.speed) * ref.oscillateX.amp;
        }
        if (ref.oscillateY) {
          ref.y = ref.baseY + Math.sin(this.elapsedTime * ref.oscillateY.speed) * ref.oscillateY.amp;
        }
      }

      this._updateSlagHazards(this.elapsedTime);
      this._updatePressurePlates();

      let anyRotating = false;
      for (const ref of this.scene.reflectors) {
        if (typeof ref.targetAngle === "number" && ref.angle !== ref.targetAngle) {
          const diff = ref.targetAngle - ref.angle;
          if (Math.abs(diff) > 0.002) {
            ref.angle += diff * Math.min(1, dt * 12);
            ref.isRotating = true;
            anyRotating = true;
          } else {
            ref.angle = ref.targetAngle;
            ref.isRotating = false;
            anyRotating = true;
          }
        }
      }
      if (anyRotating) {
        this._syncHUD();
      }

      for (const sw of this.scene.switches || []) {
        const targetAnim = sw.active ? 1 : 0;
        sw.animProgress += (targetAnim - sw.animProgress) * Math.min(1, dt * 14);
        if (typeof sw.targetGearAngle === "number" && sw.gearAngle !== sw.targetGearAngle) {
          const gDiff = sw.targetGearAngle - sw.gearAngle;
          if (Math.abs(gDiff) > 0.002) {
            sw.gearAngle += gDiff * Math.min(1, dt * 10);
          } else {
            sw.gearAngle = sw.targetGearAngle;
          }
        }
      }

      const prevLit = this.scene.receivers.map((r) => r.energized);
      this.catoptric.trace(this.scene, this.width, this.height);
      this.scene.receivers.forEach((rec, idx) => {
        if (!prevLit[idx] && rec.energized && this.state === GameState.PLAYING) {
          this.sound.playChime();
          this.particles.spawnLightBurst(rec.x * this.width, rec.y * this.height, 74);
          this.particles.spawnSparkBurst(rec.x * this.width, rec.y * this.height, 16, THEME.sunGold);
        }
        const lockTarget = rec.locked ? 1 : 0;
        rec.lockProgress += (lockTarget - rec.lockProgress) * Math.min(1, dt * 10);
        const target = rec.energized ? 1 : 0;
        const rate = rec.energized ? 6 : 1.4;
        rec.charge += (target - rec.charge) * Math.min(1, dt * rate);
      });

      this._updateObjectiveAndTutorial();

      if (
        this.state === GameState.PLAYING &&
        !this.levelCompleted &&
        this.scene.receivers.length > 0 &&
        this.scene.receivers.every((r) => r.energized && r.charge >= 0.85)
      ) {
        this._completeLevel();
      }
    }
    this.renderer.renderFrame(
      this.scene,
      this.elapsedTime,
      this.width,
      this.height,
      this.particles,
      this.settings,
      this.state === GameState.LEVEL_COMPLETE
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
