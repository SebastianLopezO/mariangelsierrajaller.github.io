/*
 * Bespoke soft-hardware SVG illustrations for Mariangel Sierra Jaller's portfolio v2.0.
 * Built on kit.mjs's tactile layered aesthetic (400x400 transparent canvases placed on
 * dual-theme pastel/nocturnal tile surfaces).
 */
import {
  bars,
  cable,
  darken,
  disc,
  el,
  grill,
  group,
  key,
  led,
  lens,
  lighten,
  PALETTE as P,
  plug,
  screw,
  slab,
  textLines,
  well,
} from "./kit.mjs";

const checkMark = (x, y, size, color = "#fff") =>
  el("path", {
    d: `M${x - size * 0.45} ${y}l${size * 0.3} ${size * 0.3} ${size * 0.6}-${size * 0.62}`,
    fill: "none",
    stroke: color,
    "stroke-width": size * 0.22,
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
  });

const sparkline = (points, color, width = 4) =>
  el("polyline", {
    points: points.map(([x, y]) => `${x},${y}`).join(" "),
    fill: "none",
    stroke: color,
    "stroke-width": width,
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
  });

/** Reusable hanging corporate ID lanyard badge for Experience RecordCards. */
function lanyardBadge({ stripeColor, accentColor, lines, emblem }) {
  return [
    // Lanyard strap reaching the top edge of the card
    el("path", {
      d: "M172 0L188 102H212L228 0Z",
      fill: darken(stripeColor, 0.14),
    }),
    el("path", {
      d: "M178 0L192 102H208L222 0Z",
      fill: stripeColor,
    }),
    // Metal clasp
    slab(182, 86, 36, 30, { r: 8, depth: 4, color: P.graphite, shadow: false }),
    el("circle", { cx: 200, cy: 101, r: 5, fill: P.alu }),
    // Card body
    slab(104, 114, 192, 244, { r: 22, depth: 12, color: P.paper }),
    // Header stripe
    el("path", {
      d: "M104 136a22 22 0 0 1 22-22h148a22 22 0 0 1 22 22v34H104Z",
      fill: stripeColor,
    }),
    // Slot punch
    el("rect", { x: 176, y: 124, width: 48, height: 8, rx: 4, fill: P.ink, opacity: 0.45 }),
    // Portrait / emblem tile
    well(126, 188, 66, 66, { r: 14, color: P.ink }),
    emblem,
    // Name & role lines
    textLines(206, 196, lines, { gap: 14, h: 7, color: P.graphite, opacity: 0.35 }),
    // Footer credential strip
    el("rect", { x: 126, y: 274, width: 148, height: 42, rx: 10, fill: P.bone }),
    bars(140, 304, [16, 22, 12, 24, 18, 22, 14, 20, 16, 24], {
      w: 7,
      gap: 5,
      color: P.graphite,
      base: 306,
    }),
    led(264, 148, accentColor, { r: 5 }),
  ];
}

/** Reusable editorial hardcover volume for Education RecordCards. */
function bookVolume({ coverColor, spineColor, ribbonColor, emblem }) {
  return [
    // Book page stack visible along bottom/right
    slab(98, 76, 206, 258, { r: 18, depth: 16, color: P.paper }),
    // Hardcover front
    slab(92, 66, 202, 252, { r: 16, depth: 10, color: coverColor, shadow: false }),
    // Spine band
    el("path", {
      d: "M108 66h24v252h-24a16 16 0 0 1-16-16V82a16 16 0 0 1 16-16Z",
      fill: spineColor,
    }),
    // Bookmark ribbon peeking from bottom
    el("path", {
      d: "M236 318v44l12-10 12 10v-44Z",
      fill: ribbonColor,
    }),
    // Recessed title plaque
    well(150, 96, 122, 92, { r: 14, color: P.ink }),
    emblem,
    // Editorial lines below plaque
    textLines(150, 212, [118, 92, 68], { gap: 15, h: 6, color: "#fff", opacity: 0.45 }),
    el("rect", {
      x: 150,
      y: 272,
      width: 58,
      height: 12,
      rx: 6,
      fill: ribbonColor,
      opacity: 0.9,
    }),
  ];
}

export const PROJECT_TILES = {
  netsuiteEtlPipeline: "sky",
  financialBiSuite: "mint",
  procurementInventoryControl: "peach",
  treasuryAuditAutomation: "lilac",
  clinicalBioengineering: "rose",
  academicEngineeringSuite: "sage",
};

export const PROJECT_SCENES = {
  /** Dual-deck NetSuite XML/JSON -> Python/Pandas -> SQL ETL pipeline hub. */
  netsuiteEtlPipeline: () => [
    // Patch cables linking input deck -> processor -> database
    cable("M118 158 C118 205, 165 205, 196 205", P.cobalt, { width: 10 }),
    cable("M282 158 C282 205, 235 205, 204 205", P.mint, { width: 10 }),
    cable("M200 245 L200 296", P.sky, { width: 11 }),
    // Left source module (XML/JSON ERP feed)
    slab(52, 62, 132, 102, { r: 20, depth: 11, color: P.alu }),
    well(68, 78, 100, 48, { r: 10, color: P.ink }),
    textLines(80, 90, [54, 72, 42], { gap: 10, h: 5, color: P.sky, opacity: 0.85 }),
    led(82, 144, P.cobalt, { r: 4.5, pulse: true }),
    led(100, 144, P.mint, { r: 4.5 }),
    grill(126, 139, 4, 2, { gap: 9, r: 2 }),
    // Right Python/Pandas transform module
    slab(216, 62, 132, 102, { r: 20, depth: 11, color: P.graphite }),
    well(232, 78, 100, 48, { r: 10, color: P.ink }),
    bars(244, 114, [16, 26, 20, 32, 24], { w: 10, gap: 6, color: P.mint, base: 116 }),
    key(236, 136, 42, 16, P.butter, { depth: 4 }),
    key(288, 136, 40, 16, P.cobalt, { depth: 4 }),
    // Central hub & SQL warehouse output
    disc(200, 205, 36, { depth: 9, color: P.cobalt }),
    disc(200, 205, 18, { depth: 4, color: P.alu, shadow: false }),
    led(200, 205, P.mint, { r: 5 }),
    slab(98, 274, 204, 74, { r: 20, depth: 12, color: P.alu }),
    well(116, 290, 120, 42, { r: 10, color: P.ink }),
    sparkline(
      [
        [128, 320],
        [148, 308],
        [168, 314],
        [192, 299],
        [222, 303],
      ],
      P.mint,
      3.5,
    ),
    plug(266, 311, P.cobalt, { w: 28, h: 36 }),
  ],

  /** Executive Power BI financial analytics console with star-schema KPI display. */
  financialBiSuite: () => [
    slab(54, 72, 292, 246, { r: 26, depth: 14, color: P.alu }),
    screw(74, 92),
    screw(326, 92),
    screw(74, 298),
    screw(326, 298),
    // Main analytics viewport
    well(76, 106, 248, 146, { r: 16, color: P.ink }),
    // Top KPI badges inside screen
    el("rect", { x: 92, y: 120, width: 66, height: 28, rx: 7, fill: "#202736" }),
    el("rect", { x: 167, y: 120, width: 66, height: 28, rx: 7, fill: "#202736" }),
    el("rect", { x: 242, y: 120, width: 66, height: 28, rx: 7, fill: "#202736" }),
    el("rect", { x: 102, y: 130, width: 42, height: 8, rx: 4, fill: P.mint }),
    el("rect", { x: 177, y: 130, width: 46, height: 8, rx: 4, fill: P.sky }),
    el("rect", { x: 252, y: 130, width: 38, height: 8, rx: 4, fill: P.butter }),
    // Bars + DAX trendline
    bars(96, 236, [34, 48, 42, 64, 56, 74, 68], { w: 16, gap: 9, color: P.cobalt, base: 238 }),
    sparkline(
      [
        [104, 206],
        [129, 192],
        [154, 198],
        [179, 178],
        [204, 184],
        [229, 168],
        [254, 172],
        [292, 160],
      ],
      P.mint,
      4,
    ),
    // Bottom tactile slicer keys & rotary dial
    key(82, 270, 56, 26, P.mint, { depth: 5 }),
    key(148, 270, 56, 26, P.bone, { depth: 5 }),
    key(214, 270, 56, 26, P.bone, { depth: 5 }),
    disc(300, 283, 18, { depth: 6, color: P.graphite, shadow: false }),
    led(300, 283, P.mint, { r: 4 }),
  ],

  /** Procurement & ERP inventory control deck with structured requisition ledger. */
  procurementInventoryControl: () => [
    // Stacked inventory crate blocks in background
    slab(212, 70, 128, 108, { r: 18, depth: 12, color: P.orange, rotate: 4 }),
    el("rect", { x: 244, y: 94, width: 64, height: 14, rx: 6, fill: "#fff", opacity: 0.7 }),
    bars(244, 152, [28, 18, 32, 24, 28, 18], { w: 7, gap: 4, color: P.ink, base: 154 }),
    // Main ERP requisition clipboard
    slab(62, 92, 206, 250, { r: 22, depth: 13, color: P.paper }),
    // Clip header
    slab(126, 74, 78, 30, { r: 10, depth: 6, color: P.graphite, shadow: false }),
    el("circle", { cx: 165, cy: 89, r: 5, fill: P.alu }),
    // Structured rows with checkmarks
    well(84, 126, 162, 38, { r: 10, color: P.bone }),
    disc(104, 145, 11, { depth: 3, color: P.mint, shadow: false }),
    checkMark(104, 145, 11),
    textLines(126, 138, [96, 62], { gap: 10, h: 5, color: P.graphite, opacity: 0.35 }),
    well(84, 176, 162, 38, { r: 10, color: P.bone }),
    disc(104, 195, 11, { depth: 3, color: P.mint, shadow: false }),
    checkMark(104, 195, 11),
    textLines(126, 188, [104, 74], { gap: 10, h: 5, color: P.graphite, opacity: 0.35 }),
    well(84, 226, 162, 38, { r: 10, color: P.bone }),
    disc(104, 245, 11, { depth: 3, color: P.cobalt, shadow: false }),
    checkMark(104, 245, 11),
    textLines(126, 238, [88, 54], { gap: 10, h: 5, color: P.graphite, opacity: 0.35 }),
    // Handheld inventory verification tag
    slab(216, 220, 124, 114, { r: 20, depth: 11, color: P.graphite }),
    well(234, 238, 88, 44, { r: 10, color: P.ink }),
    bars(244, 272, [24, 18, 28, 14, 26, 20], { w: 7, gap: 5, color: P.butter, base: 274 }),
    key(244, 296, 68, 20, P.mint, { depth: 4 }),
  ],

  /** Corporate treasury reconciliation vault & automated audit dial. */
  treasuryAuditAutomation: () => [
    // Heavy vault body
    slab(66, 72, 268, 256, { r: 28, depth: 15, color: P.graphite }),
    screw(88, 94),
    screw(312, 94),
    screw(88, 306),
    screw(312, 306),
    // Recessed dual-ledger screen
    well(92, 96, 216, 80, { r: 14, color: P.ink }),
    textLines(110, 114, [72, 54, 66], { gap: 14, h: 6, color: P.sky, opacity: 0.75 }),
    textLines(208, 114, [72, 54, 66], { gap: 14, h: 6, color: P.mint, opacity: 0.85 }),
    el("line", {
      x1: 196,
      y1: 108,
      x2: 196,
      y2: 164,
      stroke: "#fff",
      "stroke-opacity": 0.2,
      "stroke-width": 2,
    }),
    // Central reconciliation seal dial
    disc(200, 246, 56, { depth: 10, color: P.alu }),
    disc(200, 246, 38, { depth: 5, color: P.lilac, shadow: false }),
    checkMark(200, 246, 28, "#fff"),
    // Status LEDs
    led(112, 246, P.mint, { r: 6, pulse: true }),
    led(288, 246, P.butter, { r: 6 }),
  ],

  /** Clinical biomedical instrumentation & physiological signal monitor. */
  clinicalBioengineering: () => [
    // Sensor probe cable
    cable("M282 288 C332 288, 344 226, 326 168", P.pink, { width: 9 }),
    plug(322, 152, P.alu, { w: 26, h: 36, rotate: -14 }),
    // Medical monitor housing
    slab(56, 76, 256, 248, { r: 26, depth: 14, color: P.alu }),
    // Waveform display
    well(76, 98, 216, 128, { r: 16, color: P.ink }),
    // Subtle gridlines
    el("line", { x1: 86, y1: 140, x2: 282, y2: 140, stroke: "#fff", "stroke-opacity": 0.1, "stroke-width": 1.5 }),
    el("line", { x1: 86, y1: 184, x2: 282, y2: 184, stroke: "#fff", "stroke-opacity": 0.1, "stroke-width": 1.5 }),
    // Crisp ECG / pulse waveform
    sparkline(
      [
        [88, 164],
        [118, 164],
        [130, 148],
        [140, 176],
        [152, 118],
        [164, 196],
        [176, 158],
        [194, 164],
        [218, 164],
        [232, 146],
        [244, 174],
        [258, 130],
        [270, 164],
        [282, 164],
      ],
      P.mint,
      4.5,
    ),
    // Diagnostic indicator & rotary dial
    led(96, 258, P.pink, { r: 6, pulse: true }),
    led(120, 258, P.mint, { r: 6 }),
    key(88, 280, 68, 22, P.cobalt, { depth: 4 }),
    key(166, 280, 52, 22, P.bone, { depth: 4 }),
    disc(260, 272, 28, { depth: 7, color: P.graphite, shadow: false }),
    lens(260, 272, 14, { ring: P.pink }),
  ],

  /** Software architecture & CRISP-DM process optimization board. */
  academicEngineeringSuite: () => [
    // Circuit baseplate
    slab(58, 66, 284, 268, { r: 26, depth: 14, color: P.graphite }),
    // Connecting patch cables
    cable("M142 142 C200 142, 200 202, 258 202", P.mint, { width: 8 }),
    cable("M142 254 C196 254, 210 202, 258 202", P.sky, { width: 8 }),
    // Three modular engineering blocks
    slab(82, 96, 98, 86, { r: 16, depth: 8, color: P.alu }),
    well(96, 112, 70, 34, { r: 8, color: P.ink }),
    textLines(106, 122, [44, 32], { gap: 9, h: 4.5, color: P.mint, opacity: 0.9 }),
    led(102, 164, P.mint, { r: 4 }),
    grill(122, 160, 3, 2, { gap: 8, r: 1.8 }),

    slab(82, 210, 98, 86, { r: 16, depth: 8, color: P.alu }),
    well(96, 226, 70, 34, { r: 8, color: P.ink }),
    bars(106, 252, [12, 20, 16, 24], { w: 8, gap: 5, color: P.sky, base: 254 }),
    led(102, 278, P.cobalt, { r: 4 }),

    // Output CRISP-DM optimization dial
    slab(216, 138, 102, 124, { r: 18, depth: 9, color: P.bone }),
    disc(267, 186, 30, { depth: 6, color: P.leaf, shadow: false }),
    el("circle", {
      cx: 267,
      cy: 186,
      r: 17,
      fill: "none",
      stroke: "#fff",
      "stroke-width": 4,
      "stroke-dasharray": "72 28",
      "stroke-linecap": "round",
    }),
    key(236, 230, 62, 18, P.graphite, { depth: 4 }),
  ],
};

export const SERVICE_TILES = {
  erpOperations: "sky",
  financialControl: "mint",
  biDashboards: "peach",
  processAutomation: "lilac",
};

export const SERVICE_SCENES = {
  erpOperations: () => [
    slab(72, 86, 256, 228, { r: 24, depth: 14, color: P.alu }),
    well(96, 110, 208, 60, { r: 12, color: P.ink }),
    textLines(114, 126, [118, 84], { gap: 14, h: 6, color: P.sky, opacity: 0.9 }),
    well(96, 184, 208, 60, { r: 12, color: P.ink }),
    textLines(114, 200, [136, 70], { gap: 14, h: 6, color: P.mint, opacity: 0.9 }),
    led(112, 276, P.cobalt, { r: 6, pulse: true }),
    led(138, 276, P.mint, { r: 6 }),
    key(206, 264, 96, 26, P.cobalt, { depth: 5 }),
  ],
  financialControl: () => [
    slab(82, 74, 236, 252, { r: 26, depth: 14, color: P.graphite }),
    disc(200, 178, 66, { depth: 10, color: P.mint }),
    disc(200, 178, 44, { depth: 4, color: P.ink, shadow: false }),
    checkMark(200, 178, 30, P.mint),
    textLines(124, 270, [152, 108], { gap: 14, h: 6, color: P.alu, opacity: 0.45 }),
  ],
  biDashboards: () => [
    slab(62, 88, 276, 224, { r: 24, depth: 14, color: P.alu }),
    well(84, 110, 232, 142, { r: 14, color: P.ink }),
    bars(106, 234, [42, 68, 52, 88, 72, 98], { w: 20, gap: 11, color: P.orange, base: 236 }),
    sparkline(
      [
        [116, 198],
        [147, 172],
        [178, 184],
        [209, 152],
        [240, 164],
        [271, 138],
      ],
      P.butter,
      4.5,
    ),
    key(90, 268, 70, 24, P.cobalt, { depth: 5 }),
    key(172, 268, 70, 24, P.bone, { depth: 5 }),
    led(288, 280, P.mint, { r: 6 }),
  ],
  processAutomation: () => [
    cable("M116 146 C198 146, 202 254, 284 254", P.lilac, { width: 12 }),
    slab(66, 92, 128, 108, { r: 20, depth: 11, color: P.alu }),
    led(92, 122, P.lilac, { r: 6, pulse: true }),
    textLines(90, 144, [76, 52], { gap: 12, h: 6, color: P.graphite, opacity: 0.35 }),
    slab(206, 200, 128, 108, { r: 20, depth: 11, color: P.graphite }),
    key(228, 238, 84, 30, P.mint, { depth: 5 }),
    led(304, 222, P.mint, { r: 5 }),
  ],
};

export const SKILL_TILES = {
  management: "sky",
  finance: "mint",
  analytics: "butter",
  automation: "lilac",
  engineering: "peach",
  biomedical: "rose",
};

export const SKILL_SCENES = {
  management: () => [
    slab(68, 76, 264, 248, { r: 24, depth: 13, color: P.paper }),
    el("rect", { x: 96, y: 112, width: 148, height: 22, rx: 11, fill: P.cobalt }),
    el("rect", { x: 132, y: 152, width: 168, height: 22, rx: 11, fill: P.sky }),
    el("rect", { x: 108, y: 192, width: 134, height: 22, rx: 11, fill: P.mint }),
    el("rect", { x: 156, y: 232, width: 144, height: 22, rx: 11, fill: P.graphite }),
    led(96, 284, P.cobalt, { r: 5 }),
    textLines(116, 280, [130], { gap: 0, h: 7, color: P.graphite, opacity: 0.3 }),
  ],
  finance: () => [
    slab(88, 66, 224, 268, { r: 24, depth: 14, color: P.alu }),
    well(110, 92, 180, 64, { r: 12, color: P.ink }),
    textLines(128, 112, [118, 76], { gap: 16, h: 7, color: P.mint, opacity: 0.9 }),
    key(112, 178, 50, 32, P.bone, { depth: 5 }),
    key(175, 178, 50, 32, P.bone, { depth: 5 }),
    key(238, 178, 50, 32, P.cobalt, { depth: 5 }),
    key(112, 224, 50, 32, P.bone, { depth: 5 }),
    key(175, 224, 50, 32, P.bone, { depth: 5 }),
    key(238, 224, 50, 78, P.mint, { depth: 5 }),
    key(112, 270, 113, 32, P.graphite, { depth: 5 }),
  ],
  analytics: () => [
    slab(64, 82, 272, 236, { r: 24, depth: 13, color: P.graphite }),
    well(86, 106, 228, 142, { r: 14, color: P.ink }),
    bars(106, 230, [34, 58, 86, 62, 98], { w: 24, gap: 14, color: P.butter, base: 232 }),
    led(106, 280, P.butter, { r: 6, pulse: true }),
    key(142, 268, 72, 24, P.alu, { depth: 4 }),
    key(226, 268, 72, 24, P.cobalt, { depth: 4 }),
  ],
  automation: () => [
    cable("M112 200 H288", P.lilac, { width: 12 }),
    disc(112, 200, 44, { depth: 10, color: P.alu }),
    disc(200, 200, 52, { depth: 11, color: P.lilac }),
    disc(288, 200, 44, { depth: 10, color: P.graphite }),
    led(112, 200, P.cobalt, { r: 7 }),
    led(200, 200, "#fff", { r: 8, pulse: true }),
    led(288, 200, P.mint, { r: 7 }),
  ],
  engineering: () => [
    slab(68, 74, 264, 252, { r: 24, depth: 13, color: P.alu }),
    well(92, 98, 216, 134, { r: 14, color: P.ink }),
    el("rect", {
      x: 116,
      y: 122,
      width: 68,
      height: 86,
      rx: 10,
      fill: "none",
      stroke: P.orange,
      "stroke-width": 4,
    }),
    el("circle", {
      cx: 244,
      cy: 165,
      r: 34,
      fill: "none",
      stroke: P.sky,
      "stroke-width": 4,
    }),
    el("line", { x1: 184, y1: 165, x2: 210, y2: 165, stroke: P.mint, "stroke-width": 4 }),
    key(96, 256, 98, 34, P.orange, { depth: 5 }),
    grill(218, 262, 5, 2, { gap: 14, r: 3 }),
  ],
  biomedical: () => [
    slab(72, 86, 256, 228, { r: 26, depth: 14, color: P.alu }),
    well(94, 110, 212, 126, { r: 16, color: P.ink }),
    sparkline(
      [
        [108, 174],
        [142, 174],
        [156, 134],
        [170, 210],
        [184, 158],
        [204, 174],
        [244, 174],
        [258, 146],
        [272, 186],
        [290, 174],
      ],
      P.pink,
      5,
    ),
    disc(132, 272, 18, { depth: 5, color: P.pink, shadow: false }),
    key(172, 260, 128, 24, P.graphite, { depth: 5 }),
  ],
};

export const EXPERIENCE_TILES = {
  aspaen: "sky",
  aspaenInternship: "mint",
};

export const EXPERIENCE_SCENES = {
  aspaen: () =>
    lanyardBadge({
      stripeColor: P.cobalt,
      accentColor: P.mint,
      lines: [68, 54, 42],
      emblem: bars(136, 242, [14, 24, 18, 32], { w: 9, gap: 5, color: P.sky, base: 244 }),
    }),
  aspaenInternship: () =>
    lanyardBadge({
      stripeColor: P.mint,
      accentColor: P.butter,
      lines: [64, 52, 46],
      emblem: checkMark(159, 221, 24, P.mint),
    }),
};

export const EDUCATION_TILES = {
  sanJoseSystems: "sky",
  sanJoseIndustrial: "mint",
  sanJoseSystemsTech: "lilac",
  itmBiomedical: "rose",
  itmAccountingTech: "peach",
  senaSoftware: "sage",
  inemComputerScience: "stone",
};

export const EDUCATION_SCENES = {
  sanJoseSystems: () =>
    bookVolume({
      coverColor: P.cobalt,
      spineColor: darken(P.cobalt, 0.25),
      ribbonColor: P.sky,
      emblem: group([
        el("circle", { cx: 184, cy: 142, r: 12, fill: P.sky }),
        el("circle", { cx: 238, cy: 142, r: 12, fill: P.mint }),
        el("line", { x1: 196, y1: 142, x2: 226, y2: 142, stroke: "#fff", "stroke-width": 4 }),
      ]),
    }),
  sanJoseIndustrial: () =>
    bookVolume({
      coverColor: P.mint,
      spineColor: darken(P.mint, 0.25),
      ribbonColor: P.butter,
      emblem: bars(170, 170, [18, 32, 26, 44], { w: 14, gap: 8, color: P.mint, base: 172 }),
    }),
  sanJoseSystemsTech: () =>
    bookVolume({
      coverColor: P.lilac,
      spineColor: darken(P.lilac, 0.25),
      ribbonColor: P.sky,
      emblem: group([
        el("rect", { x: 172, y: 118, width: 78, height: 14, rx: 5, fill: P.lilac }),
        el("rect", { x: 172, y: 138, width: 78, height: 14, rx: 5, fill: P.sky }),
        el("rect", { x: 172, y: 158, width: 78, height: 14, rx: 5, fill: P.mint }),
      ]),
    }),
  itmBiomedical: () =>
    bookVolume({
      coverColor: P.pink,
      spineColor: darken(P.pink, 0.28),
      ribbonColor: P.mint,
      emblem: sparkline(
        [
          [166, 146],
          [188, 146],
          [198, 120],
          [210, 168],
          [222, 138],
          [256, 146],
        ],
        P.pink,
        4.5,
      ),
    }),
  itmAccountingTech: () =>
    bookVolume({
      coverColor: P.orange,
      spineColor: darken(P.orange, 0.25),
      ribbonColor: P.butter,
      emblem: group([
        el("rect", { x: 172, y: 118, width: 32, height: 48, rx: 6, fill: P.butter }),
        el("rect", { x: 214, y: 132, width: 32, height: 34, rx: 6, fill: P.mint }),
      ]),
    }),
  senaSoftware: () =>
    bookVolume({
      coverColor: P.leaf,
      spineColor: darken(P.leaf, 0.25),
      ribbonColor: P.lime,
      emblem: group([
        el("path", {
          d: "M194 124L174 142L194 160",
          fill: "none",
          stroke: P.lime,
          "stroke-width": 5,
          "stroke-linecap": "round",
          "stroke-linejoin": "round",
        }),
        el("path", {
          d: "M228 124L248 142L228 160",
          fill: "none",
          stroke: P.lime,
          "stroke-width": 5,
          "stroke-linecap": "round",
          "stroke-linejoin": "round",
        }),
      ]),
    }),
  inemComputerScience: () =>
    bookVolume({
      coverColor: P.graphite,
      spineColor: P.ink,
      ribbonColor: P.sky,
      emblem: grill(176, 120, 4, 3, { gap: 22, r: 6, color: lighten(P.sky, 0.15), opacity: 0.9 }),
    }),
};
