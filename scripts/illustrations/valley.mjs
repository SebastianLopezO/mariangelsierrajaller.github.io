/*
 * The Aburrá valley, where Medellín sits: the mountains, the city, the terraced brick barrios on the slopes, the metro
 * on its viaduct and the cable the cabins ride. It is drawn with no sky and no edges of its own. The far mountains fade
 * into the page at their feet and the ground dissolves at the bottom, so the scene comes out of the page's color in
 * either theme and there is no line where one ends and the other begins.
 *
 * Each scene has two layers, so the train and the cabins (HTML, components/valley) pass between them: `back` is
 * everything up to the viaduct and `front` the ground and the trees. The page shows `night` in the dark theme and `day`
 * in the light one. Both are the same city, building for building and house for house: the night only turns its lights
 * on, so what changes between them never takes a roll from the dice that place the city.
 */
import { HERO_CABINS } from "../../src/content/shared/hero-cabins.ts";
import { cableY, SKYLINE, SUPPORTS, VALLEY } from "../../src/lib/valley.ts";

const PALETTES = {
    day: {
        stars: false,
        orb: "#ffd98a",
        cloud: "#eaf0f6",
        far: "#c9dbea",
        mid: "#a5c3d3",
        slope: "#7fae9a",
        slopeEnd: "#5f9583",
        ground: "#4a7f70",
        city: ["#dfe6f1", "#b9c6dd", "#8fa2c4", "#cf9d84", "#d9b7a2"],
        tower: "#d9b99a",
        towerSide: "#b98f6b",
        lit: "#f7fafc",
        houseWin: "#5a6e80",
        winDark: "#536578",
        homes: "#bf9380",
        homesWarm: "#c99b84",
        homesCool: "#dde6ef",
        beacon: "#c95046",
        metal: "#4a545f",
        pylon: "#5a6672",
        pylonSide: "#444e59",
        brick: ["#d9734a", "#eda577", "#c45a3a", "#f4d7b8", "#f3efe7"],
        roof: "#a94b31",
        roofAlt: "#8c8984",
        trees: ["#efbf35", "#3f8a5d", "#2f7850", "#df95a8"],
        trunk: "#5b4032",
    },
    night: {
        stars: true,
        orb: "#e3e8ee",
        cloud: "",
        far: "#1c2733",
        mid: "#19242e",
        slope: "#15211f",
        slopeEnd: "#111b19",
        ground: "#0f1816",
        city: ["#1d2938", "#243246", "#2b3b53", "#3d2c27", "#48352e"],
        tower: "#4d4038",
        towerSide: "#392f2a",
        lit: "#ffd27a",
        houseWin: "#ffd27a",
        winDark: "#141d28",
        homes: "#ffd27a",
        homesWarm: "#ffb454",
        homesCool: "#d6e6ff",
        beacon: "#f26b5e",
        metal: "#6a7682",
        pylon: "#45515d",
        pylonSide: "#2f3842",
        brick: ["#5e3627", "#6e4631", "#4c2b21", "#614e41", "#4e4a44"],
        roof: "#3b2119",
        roofAlt: "#353940",
        trees: ["#8a6c22", "#1d4030", "#173527", "#703e4d"],
        trunk: "#33241d",
    },
};

/** The same numbers on every run, so drawing the files again changes nothing. */
const dice = (seed) => {
    const roll = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    roll.pick = (list) => list[Math.floor(roll() * list.length)];
    return roll;
};

/** A ridge through some points, eased between them. */
const ridge = (points) => (x) => {
    let i = 0;
    while (i < points.length - 2 && x > points[i + 1][0]) i++;
    const [x1, y1] = points[i];
    const [x2, y2] = points[i + 1];
    const t = Math.max(0, Math.min(1, (x - x1) / (x2 - x1)));
    return y1 + ((y2 - y1) * (1 - Math.cos(t * Math.PI))) / 2;
};

const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const n = (value) => String(Math.round(value * 10) / 10);
const iv = (value) => String(Math.round(value));
const box = (x, y, w, h) => `M${n(x)} ${n(y)}h${n(w)}v${n(h)}h${n(-w)}z`;
const ibox = (x, y, w, h) => `M${iv(x)} ${iv(y)}h${iv(w)}v${iv(h)}h${iv(-w)}z`;
const path = (d, fill, more = "") =>
    d ? `<path d="${d}" fill="${fill}"${more}/>` : "";
const dot = (x, y, r) =>
    `M${n(x - r)} ${n(y)}a${n(r)} ${n(r)} 0 1 0 ${n(r * 2)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-r * 2)} 0z`;
const outline = (height, floor, width = VALLEY.width) => {
    let d = `M0 ${floor}`;
    for (let x = 0; x <= width; x += 20) d += `L${x} ${n(height(x))}`;
    return `${d}L${width} ${floor}Z`;
};
const fade = (id, color, from, to) =>
    `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${from}" x2="0" y2="${to}"><stop stop-color="${color}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient>`;

/** What stands on the ground loses itself in the page between two heights. */
const dissolve = (body, from, to, width = VALLEY.width) =>
    `<defs><linearGradient id="d" gradientUnits="userSpaceOnUse" x1="0" y1="${from}" x2="0" y2="${to}"><stop stop-color="#fff"/><stop offset=".35" stop-color="#fff" stop-opacity=".72"/><stop offset=".7" stop-color="#fff" stop-opacity=".2"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="m" maskUnits="userSpaceOnUse" x="0" y="0" width="${width}" height="${to}"><rect width="${width}" height="${to}" fill="url(#d)"/></mask></defs><g mask="url(#m)">${body}</g>`;

const file = ({ width = VALLEY.width, top, height }, body) =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 ${top} ${width} ${height}" width="${width}" height="${height}">${body}</svg>\n`;

/** One star of the night sky: most are faint distant pinpoints, with a smaller share crisp and bright. */
const star = (roll, x, y, fade = 1) => {
    const tier = roll();
    const radius =
        tier < 0.6
            ? 0.5 + roll() * 0.35
            : tier < 0.9
              ? 0.85 + roll() * 0.35
              : 1.15 + roll() * 0.4;
    const base =
        tier < 0.6
            ? 0.18 + roll() * 0.24
            : tier < 0.9
              ? 0.42 + roll() * 0.26
              : 0.68 + roll() * 0.24;
    const opacity = base * fade;
    return opacity < 0.05
        ? ""
        : `<circle cx="${n(x)}" cy="${n(y)}" r="${n(radius)}" opacity="${n(opacity)}"/>`;
};

/** Moon (night) or sun (day) with a smooth radial atmospheric glow. */
const orbHaloDef = (id, x, y, r, p) =>
    `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${x}" cy="${y}" r="${n(r * 2.4)}"><stop offset=".35" stop-color="${p.orb}" stop-opacity="${p.stars ? ".15" : ".2"}"/><stop offset=".7" stop-color="${p.orb}" stop-opacity=".035"/><stop offset="1" stop-color="${p.orb}" stop-opacity="0"/></radialGradient>`;

const orb = (haloId, x, y, r, p) =>
    `<circle cx="${x}" cy="${y}" r="${n(r * 2.4)}" fill="url(#${haloId})"/>` +
    path(dot(x, y, r), p.orb);

/**
 * The open night sky layered behind the hero, the inner skyline and the footer (components/valley/ValleySky.tsx).
 * Stratified cells keep the spread even at every viewport width while a layer of extra dust breaks up any grid feel.
 */
export const SKY = { width: 1600, top: 0, height: 900 };

function nightSky(p) {
    const roll = dice(20263);
    const cols = 22;
    const rows = 12;
    const cellW = SKY.width / cols;
    const cellH = SKY.height / rows;
    let out = "";
    for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
            const x = clamp(
                (col + 0.12 + roll() * 0.76) * cellW,
                3,
                SKY.width - 3,
            );
            const y = clamp(
                (row + 0.12 + roll() * 0.76) * cellH,
                3,
                SKY.height - 3,
            );
            out += star(roll, x, y);
        }
    }
    for (let k = 0; k < 76; k++) {
        const x = 3 + roll() * (SKY.width - 6);
        const y = 3 + roll() * (SKY.height - 6);
        out += star(roll, x, y, 0.75);
    }
    return `<g fill="${p.orb}">${out}</g>`;
}

/**
 * Restrained mountain lights: quiet neighborhood clusters and soft hillside trails that leave the velvety mountain
 * ridges calm and legible rather than noisy. Uses its own dice so day and night share the exact same spots.
 */
const mountainLights = (
    p,
    seed,
    {
        width,
        top,
        bottom,
        clusters,
        ribbons = [],
        scatter = 0,
        crestMargin = 14,
        radius = 1.2,
        strength = 1,
    },
) => {
    // Distant mountain lights only shine at night; uses its own dice so day/night city parity is never affected.
    if (!p.stars) return "";
    const roll = dice(seed);
    const warm = ["", "", ""];
    let amber = "";
    let cool = "";
    const add = (x, y, r, intensity) => {
        if (x < 4 || x > width - 4) return;
        const crest = top(x);
        const floor = bottom(x);
        if (y < crest + crestMargin || y > floor - 4) return;
        const fromCrest = clamp((y - (crest + crestMargin)) / 26, 0.25, 1);
        const alpha = intensity * fromCrest * strength;
        const tone = roll();
        if (tone < 0.08) {
            cool += dot(x, y, r * 0.85);
        } else if (tone < 0.3) {
            amber += dot(x, y, r);
        } else {
            const b = alpha > 0.65 ? 2 : alpha > 0.4 ? 1 : 0;
            warm[b] += dot(x, y, r);
        }
    };

    for (const [cx, span, density, depthBias] of clusters) {
        for (let k = 0; k < density; k++) {
            const dx = ((roll() + roll()) / 2 - 0.5) * span;
            const x = cx + dx;
            const crest = top(x) + crestMargin;
            const avail = Math.max(4, bottom(x) - crest - 4);
            const y = crest + Math.pow(roll(), depthBias) * avail;
            add(x, y, radius * (0.7 + roll() * 0.45), 0.32 + roll() * 0.62);
        }
    }

    for (const [x1, x2, offset1, offset2, steps] of ribbons) {
        for (let k = 0; k <= steps; k++) {
            const t = k / steps;
            const x = x1 + (x2 - x1) * t + (roll() - 0.5) * 4;
            const y =
                top(x) +
                offset1 +
                (offset2 - offset1) * t +
                Math.sin(t * Math.PI * 2) * 2.5 +
                (roll() - 0.5) * 2;
            add(x, y, radius * (0.75 + roll() * 0.3), 0.5 + roll() * 0.45);
        }
    }

    for (let k = 0; k < scatter; k++) {
        const x = roll() * width;
        const crest = top(x) + crestMargin;
        const avail = Math.max(4, bottom(x) - crest - 4);
        add(
            x,
            crest + roll() * avail,
            radius * (0.6 + roll() * 0.45),
            0.28 + roll() * 0.52,
        );
    }

    return (
        path(warm[0], p.homes, ' opacity=".28"') +
        path(warm[1], p.homes, ' opacity=".52"') +
        path(warm[2], p.homes, ' opacity=".78"') +
        path(amber, p.homesWarm, ' opacity=".58"') +
        path(cool, p.homesCool, ' opacity=".4"')
    );
};

/**
 * One clean, readable building of the valley skyline. Generous widths and calm window rhythm ensure every tower stays
 * clearly distinguishable on both wide monitors and 390px phone screens.
 */
const building = (roll, color, p, x, width, height, floor, opts = {}) => {
    const {
        style = "auto",
        shade = true,
        scale = 1,
        maxTop = -Infinity,
        winScale = scale,
    } = opts;
    const clampedH = Math.max(22 * scale, Math.min(height, floor - maxTop));
    const top = Math.round(floor - clampedH);
    const leftX = Math.round(x);
    const w = Math.round(width);
    const h = Math.round(floor - top);
    const kind = style === "auto" ? roll() : style;
    const sideW = shade ? Math.max(5, Math.round(w * 0.22)) : 0;
    const faceW = w - sideW;

    let body = ibox(leftX, top, w, h);
    let side = sideW ? ibox(leftX + faceW, top, sideW, h) : "";
    let crown = "";
    let beacon = "";

    const headroom = top - maxTop;
    if (kind > 0.76 && w >= 28 && h >= 58 && headroom >= 14 * scale) {
        const cw = Math.round(w * 0.58);
        const ch = Math.round(
            Math.min(15 * scale, h * 0.16, headroom - 4 * scale),
        );
        const cx = leftX + Math.round((w - cw) / 2);
        body += ibox(cx, top - ch, cw, ch);
        if (sideW) {
            const csw = Math.max(3, Math.round(cw * 0.24));
            side += ibox(cx + cw - csw, top - ch, csw, ch);
        }
        const mastRoll = roll();
        if (mastRoll > 0.55 && top - ch - 12 * scale >= maxTop) {
            const mastH = Math.round(9 * scale + roll() * 7 * scale);
            crown += ibox(
                cx + Math.round(cw / 2) - 1,
                top - ch - mastH,
                2,
                mastH,
            );
            if (h >= 105 * scale)
                beacon += dot(
                    cx + Math.round(cw / 2),
                    top - ch - mastH - 1,
                    1.5,
                );
        }
    } else if (kind > 0.52 && w >= 24 && h >= 42 && headroom >= 8 * scale) {
        const pw = Math.round(w * 0.44);
        const ph = Math.round(
            Math.min(5 * scale + roll() * 4 * scale, headroom - 2),
        );
        const px = leftX + Math.round((w - pw) * (0.28 + roll() * 0.44));
        body += ibox(px, top - ph, pw, ph);
    } else if (kind < 0.15 && w >= 24 && h >= 54 && headroom >= 10 * scale) {
        const rise = Math.round(
            Math.min(6 * scale + roll() * 5 * scale, headroom - 2),
        );
        const dir = roll() > 0.5;
        body += dir
            ? `M${leftX} ${top}L${leftX + w} ${top - rise}V${top}Z`
            : `M${leftX} ${top - rise}L${leftX + w} ${top}H${leftX}Z`;
    }

    // Calm, distinct window spacing (larger panes, fewer rows/cols so buildings never look noisy on mobile).
    const ribbon = roll() < 0.22 && w >= 28;
    let lit = "";
    let dark = "";
    const stepY = Math.max(9.5, Math.round(12.5 * winScale));
    const winH = Math.max(3.5, Math.round(5.4 * winScale * 10) / 10);
    if (ribbon) {
        for (
            let y = top + Math.round(9 * winScale);
            y < floor - Math.round(9 * winScale);
            y += stepY
        ) {
            const bandW = Math.max(8, faceW - 9);
            const bandX = leftX + 4.5;
            if (roll() > 0.38)
                lit += box(bandX, y, bandW, Math.max(2.6, winH * 0.65));
            else dark += box(bandX, y, bandW, Math.max(2.6, winH * 0.65));
        }
    } else {
        const stepX = Math.max(8, Math.round(10.5 * winScale));
        const winW = Math.max(3.6, Math.round(4.8 * winScale * 10) / 10);
        const padX = Math.max(4.5, Math.round(5.5 * winScale));
        for (
            let y = top + Math.round(9 * winScale);
            y < floor - Math.round(9 * winScale);
            y += stepY
        ) {
            for (
                let lx = leftX + padX;
                lx <= leftX + faceW - padX - winW + 0.5;
                lx += stepX
            ) {
                const r = roll();
                if (r > 0.44) lit += box(lx, y, winW, winH);
                else if (r > 0.22) dark += box(lx, y, winW, winH);
            }
        }
    }

    return (
        path(body, color) +
        path(side, "#000", ' opacity=".15"') +
        path(crown, p.metal, ' opacity=".7"') +
        path(dark, p.winDark, ` opacity="${p.stars ? ".35" : ".18"}"`) +
        path(lit, p.lit, ` opacity="${p.stars ? ".78" : ".72"}"`) +
        (p.stars ? path(beacon, p.beacon, ' opacity=".88"') : "")
    );
};

/** The Edificio Coltejer, Medellín's unmistakable needle. */
const coltejer = (roll, p, cx, floor, scale = 1) => {
    const halfW = 32 * scale;
    const h = 212 * scale;
    const shoulder = 44 * scale;
    const neck = 5 * scale;
    const top = floor - h;
    const x0 = cx - halfW;
    const x1 = cx + halfW;
    const shY = top + shoulder;
    const main = `M${n(x0)} ${n(floor)}V${n(shY)}L${n(cx - neck)} ${n(top)}H${n(cx + neck)}L${n(x1)} ${n(shY)}V${n(floor)}Z`;
    const facet = `M${n(cx + neck)} ${n(top)}L${n(x1)} ${n(shY)}V${n(floor)}H${n(x1 - 16 * scale)}V${n(shY)}Z`;
    const mast = box(cx - 1 * scale, top - 12 * scale, 2 * scale, 12 * scale);
    const eye = `<rect x="${n(cx - 3.5 * scale)}" y="${n(top + 18 * scale)}" width="${n(7 * scale)}" height="${n(28 * scale)}" rx="${n(3.5 * scale)}" fill="${p.city[0]}"/>`;
    let lit = "";
    const stepY = 11 * scale;
    const stepX = 10 * scale;
    for (let y = top + 58 * scale; y < floor - 8 * scale; y += stepY) {
        for (let x = x0 + 6 * scale; x < cx + 10 * scale; x += stepX) {
            if (roll() > 0.3) lit += box(x, y, 5.5 * scale, 4.8 * scale);
        }
    }
    return (
        path(mast, p.metal, ' opacity=".7"') +
        (p.stars
            ? path(
                  dot(cx, top - 13 * scale, 1.6 * scale),
                  p.beacon,
                  ' opacity=".9"',
              )
            : "") +
        path(main, p.tower) +
        path(facet, p.towerSide) +
        eye +
        path(lit, p.lit, ' opacity=".85"')
    );
};

/**
 * Airy, non-overlapping terraced hillside houses: clean contour rows drawn top-to-bottom so houses never clip into
 * each other's walls or roofs, while leaving generous green hillside breathing room between neighborhood clusters.
 */
const terracedHouses = (
    roll,
    p,
    {
        ridgeFn,
        floor,
        spans,
        centerX = 800,
        rowStep = 17.5,
        baseW = 20,
        baseH = 14,
        fillLow = 0.52,
        fillHigh = 0.72,
        gapMin = 5,
        gapRange = 10,
        scale = 1,
    },
) => {
    let minY = floor;
    for (const [start, end] of spans) {
        for (let x = start; x <= end; x += 20)
            minY = Math.min(minY, ridgeFn(x));
    }
    let out = "";
    let rowIdx = 0;

    for (
        let rowY = minY + 9 * scale;
        rowY < floor - 6 * scale;
        rowY += rowStep
    ) {
        const walls = p.brick.map(() => "");
        let sides = "";
        let roofsTile = "";
        let roofsFlat = "";
        let winLit = "";
        let winDark = "";

        for (const [spanStart, spanEnd] of spans) {
            let x = spanStart + ((rowIdx % 2) * 11 + roll() * 9) * scale;
            while (x < spanEnd - 10 * scale) {
                const crest = ridgeFn(x + 9 * scale);
                const avail = floor - crest;
                if (avail < 13 * scale || rowY < crest + 5 * scale) {
                    x += 13 * scale;
                    continue;
                }
                const depthT = clamp(
                    (rowY - crest) / Math.max(24 * scale, avail),
                    0,
                    1,
                );
                const pScale = scale * (0.76 + depthT * 0.28);

                const fillChance = fillLow + depthT * (fillHigh - fillLow);
                if (roll() > fillChance) {
                    x += (12 + roll() * 14) * pScale;
                    continue;
                }

                const w = Math.round(
                    (baseW * 0.78 + roll() * baseW * 0.48) * pScale,
                );
                const h = Math.round(
                    (baseH * 0.78 + roll() * baseH * 0.56) * pScale,
                );
                const stagger = (roll() - 0.5) * 4.5 * scale;
                const top = Math.round(
                    Math.max(crest + 4 * scale, rowY + stagger),
                );
                if (
                    top + h > floor + 4 * scale ||
                    x + w > spanEnd + 6 * scale
                ) {
                    x += w + 7 * pScale;
                    continue;
                }

                const left = Math.round(x);
                const colorIdx = Math.floor(roll() * p.brick.length);
                const sideW = Math.max(3, Math.round(w * 0.22));
                const faceW = w - sideW;

                walls[colorIdx] += ibox(left, top, w, h);
                sides += ibox(left + faceW, top, sideW, h);

                const roofKind = roll();
                if (roofKind < 0.52) {
                    const rh = Math.max(2, Math.round(2.8 * pScale));
                    roofsTile += ibox(left - 1, top - rh, w + 2, rh);
                } else if (roofKind < 0.84) {
                    const slabH = Math.max(2, Math.round(2.2 * pScale));
                    roofsFlat += ibox(left, top - slabH, w, slabH);
                } else {
                    const peak = Math.max(3, Math.round(3.8 * pScale));
                    const slopeRight = x < centerX;
                    roofsTile += slopeRight
                        ? `M${left - 1} ${top}V${top - peak}L${left + w + 1} ${top - 1}V${top}Z`
                        : `M${left - 1} ${top}V${top - 1}L${left + w + 1} ${top - peak}V${top}Z`;
                }

                // Clean 1-2 window facade (no busy micro-grids): reads crisply at any zoom.
                const winW = Math.max(2.8, Math.round(3.6 * pScale * 10) / 10);
                const winH = Math.max(3.2, Math.round(4.4 * pScale * 10) / 10);
                const cols = faceW >= 15 * pScale ? 2 : 1;
                const colSpan = faceW / cols;
                const wy = top + Math.round(Math.max(3, (h - winH) * 0.42));
                if (wy + winH <= top + h - 1.5) {
                    for (let c = 0; c < cols; c++) {
                        const wx = left + c * colSpan + (colSpan - winW) / 2;
                        const r = roll();
                        if (r > 0.28) winLit += box(wx, wy, winW, winH);
                        else if (r > 0.08) winDark += box(wx, wy, winW, winH);
                    }
                }

                x += w + (gapMin + roll() * gapRange) * pScale;
            }
        }

        out +=
            walls.map((d, index) => path(d, p.brick[index])).join("") +
            path(sides, "#000", ' opacity=".16"') +
            path(roofsTile, p.roof) +
            path(roofsFlat, p.roofAlt) +
            path(winDark, p.winDark, ` opacity="${p.stars ? ".4" : ".24"}"`) +
            path(winLit, p.houseWin, ` opacity="${p.stars ? ".86" : ".56"}"`);
        rowIdx++;
    }
    return out;
};

/** A round valley tree (guayacanes amarillos, guayacanes rosados and greens), shaded underneath and lit upper-left. */
const tree =
    (p, floor) =>
    ([x, size, kind]) => {
        const y = floor - size;
        const leaf = (dx, dy, r) => dot(x + dx * size, y + dy * size, r * size);
        const canopy =
            leaf(-0.62, 0.12, 0.56) +
            leaf(0.62, 0.16, 0.54) +
            leaf(-0.22, -0.36, 0.6) +
            leaf(0.34, -0.3, 0.56) +
            leaf(0, 0.2, 0.62);
        const lowerShade =
            leaf(-0.4, 0.36, 0.36) +
            leaf(0.35, 0.38, 0.36) +
            leaf(0, 0.42, 0.4);
        const hi =
            leaf(-0.34, -0.52, 0.3) +
            leaf(0.24, -0.5, 0.22) +
            leaf(-0.74, -0.04, 0.2);
        return (
            path(box(x - 3, floor - size * 0.9, 6, size * 0.9), p.trunk) +
            path(canopy, p.trees[kind - 1]) +
            path(lowerShade, "#000", ' opacity=".12"') +
            path(hi, "#fff", ' opacity=".13"')
        );
    };

/** Metro viaduct with beam shadow and pillar depth. */
const viaduct = (p, y, width = VALLEY.width) => {
    let pillars = "";
    let pillarShade = "";
    for (let x = 30; x < width; x += 96) {
        pillars += ibox(x, y + 6, 8, 26);
        pillarShade += ibox(x + 5, y + 6, 3, 26);
    }
    return (
        path(ibox(0, y, width, 7) + pillars, p.metal) +
        path(ibox(0, y + 5, width, 2) + pillarShade, "#000", ' opacity=".18"')
    );
};

/** Metrocable pylon tower with split lighting facet, cross-arm and grounded concrete hillside pier footing. */
const pylon = (p, x, y, baseY, s = 1) => {
    const topHalf = 5 * s;
    const botHalf = 11.5 * s;
    const armW = 44 * s;
    const armH = 6 * s;
    const pierW = 28 * s;
    const pierH = 7 * s;
    const body =
        `M${n(x - topHalf)} ${n(y - armH)}H${n(x + topHalf)}L${n(x + botHalf)} ${n(baseY)}H${n(x - botHalf)}Z` +
        box(x - armW / 2, y - armH - 1 * s, armW, armH) +
        box(x - 16 * s, y + 4 * s, 32 * s, 2.5 * s) +
        box(x - pierW / 2, baseY - 2 * s, pierW, pierH);
    const shade =
        `M${n(x)} ${n(y - armH)}H${n(x + topHalf)}L${n(x + botHalf)} ${n(baseY)}H${n(x)}Z` +
        box(x, y - armH - 1 * s, armW / 2, armH) +
        box(x, baseY - 2 * s, pierW / 2, pierH);
    return path(body, p.pylon) + path(shade, p.pylonSide, ' opacity=".55"');
};

/**
 * Calm, two-plane Medellín downtown skyline: soft atmospheric towers in the back and well-spaced distinct architectural
 * towers in front so every building reads clearly on desktop, mobile and OG previews.
 */
const valleyCity = (
    roll,
    p,
    {
        minX,
        maxX,
        centerX,
        floor,
        nearFn,
        maxTop = -Infinity,
        scale = 1,
        heightScale = scale,
        winScale = scale,
        includeColtejer = true,
        coltejerClear = 36,
        coltejerScale = scale,
        backGap = 8,
        frontGap = 13,
    },
) => {
    const halfSpan = (maxX - minX) / 2;
    const envelope = (x) => {
        const d = clamp(Math.abs(x - centerX) / halfSpan, 0, 1);
        return Math.max(0.38, 1 - d * d * 0.62);
    };
    const minVisibleH = (cx, extra) => {
        const hillBase = nearFn ? Math.max(0, floor - nearFn(cx)) : 0;
        return hillBase + extra * heightScale;
    };

    // Plane 1: Calm atmospheric background towers.
    let backLayer = "";
    for (let x = minX + 10 * scale; x < maxX - 24 * scale; ) {
        const w = Math.round((28 + roll() * 18) * scale);
        const cx = x + w / 2;
        const h = Math.max(
            minVisibleH(cx, 22),
            Math.round((56 + roll() * 82) * envelope(cx) * heightScale),
        );
        backLayer += building(roll, p.city[0], p, x, w, h, floor, {
            shade: false,
            scale: heightScale,
            winScale,
            maxTop,
        });
        x += w + Math.round((backGap + roll() * 10) * scale);
    }

    // Plane 2: Crisp, well-separated foreground towers (slate downtown core + subtle brick residential foothills).
    let frontLayer = "";
    for (let x = minX; x < maxX - 22 * scale; ) {
        const w = Math.round((28 + roll() * 20) * scale);
        const cx = x + w / 2;
        const dist = Math.abs(cx - centerX);
        const foothill = dist > halfSpan * 0.56;
        const h = Math.max(
            minVisibleH(cx, foothill ? 18 : 30),
            Math.round(
                (foothill ? 44 + roll() * 42 : 52 + roll() * 84) *
                    envelope(cx) *
                    heightScale,
            ),
        );
        const color =
            foothill && roll() > 0.35
                ? roll.pick(p.city.slice(3))
                : roll.pick(p.city.slice(1, 3));
        if (
            !includeColtejer ||
            x + w < centerX - coltejerClear * coltejerScale ||
            x > centerX + coltejerClear * coltejerScale
        ) {
            frontLayer += building(roll, color, p, x, w, h, floor, {
                scale: heightScale,
                winScale,
                maxTop,
            });
        }
        x += w + Math.round((frontGap + roll() * 12) * scale);
    }

    const tower = includeColtejer
        ? coltejer(roll, p, centerX, floor, coltejerScale)
        : "";
    return backLayer + frontLayer + tower;
};

export const VALLEY_SM = { width: 1600, top: 112, height: 612 };
export const SKYLINE_SM = { width: 2560, top: 0, height: 480 };

function hero(p) {
    const roll = dice(20260);
    const night = dice(20261);
    const far = ridge([
        [0, 200],
        [190, 150],
        [400, 235],
        [620, 262],
        [820, 290],
        [1010, 262],
        [1210, 196],
        [1400, 140],
        [1600, 185],
    ]);
    const mid = ridge([
        [0, 262],
        [160, 226],
        [380, 312],
        [600, 372],
        [820, 398],
        [1040, 362],
        [1240, 286],
        [1450, 214],
        [1600, 236],
    ]);
    const near = ridge([
        [0, 330],
        [150, 318],
        [360, 392],
        [560, 462],
        [700, 492],
        [900, 492],
        [1060, 456],
        [1260, 372],
        [1450, 306],
        [1600, 298],
    ]);
    const floor = 506;
    let sky = "";
    if (p.stars) {
        // Ramps in across the overlap (y 112..224) as the extended hero sky above fades out, filling the dip down to the far ridge.
        for (let k = 0; k < 110; k++) {
            const x = night() * 1600;
            const y = 114 + night() * 172;
            const s = star(night, x, y, Math.min(1, (y - 112) / 112));
            if (y < far(x) - 4 && Math.hypot(x - 1010, y - 150) > 28) sky += s;
        }
        sky = `<g fill="${p.orb}">${sky}</g>`;
    } else {
        const cloud = (x, y, scale) =>
            `<path transform="translate(${x} ${y}) scale(${scale})" d="M0 30c-14 0-14-20 2-20C4-6 30-8 36 4 46-8 70-4 70 10c18-2 20 20 4 20Z"/>`;
        sky = `<g fill="${p.cloud}">${cloud(560, 146, 1.2)}${cloud(1150, 124, 1.2)}${cloud(250, 122, 1)}${cloud(860, 190, 0.8)}</g>`;
    }
    sky += orb("h", 1010, 150, 22, p);

    const farLights = mountainLights(p, 20264, {
        width: 1600,
        top: far,
        bottom: mid,
        crestMargin: 22,
        clusters: [
            [170, 240, 24, 1.25],
            [420, 220, 20, 1.25],
            [1180, 220, 22, 1.25],
            [1410, 240, 26, 1.25],
        ],
        scatter: 28,
        radius: 0.9,
        strength: 0.62,
    });

    const midLights = mountainLights(p, 20262, {
        width: 1600,
        top: mid,
        bottom: near,
        crestMargin: 12,
        clusters: [
            [120, 220, 42, 1.15],
            [330, 240, 48, 1.15],
            [530, 200, 32, 1.18],
            [1080, 200, 32, 1.18],
            [1270, 240, 50, 1.15],
            [1470, 220, 42, 1.15],
        ],
        ribbons: [
            [40, 480, 22, 54, 18],
            [1120, 1560, 54, 22, 18],
        ],
        scatter: 44,
        radius: 1.25,
        strength: 0.95,
    });

    const city = valleyCity(roll, p, {
        minX: 495,
        maxX: 1110,
        centerX: 796,
        floor,
        nearFn: near,
        maxTop: 274,
        scale: 0.96,
        heightScale: 1.06,
        winScale: 0.94,
        backGap: 4,
        frontGap: 8,
    });
    const barrio = terracedHouses(roll, p, {
        ridgeFn: near,
        floor: floor - 2,
        spans: [
            [-8, 645],
            [955, 1608],
        ],
        centerX: 800,
        rowStep: 15,
        baseW: 19.5,
        baseH: 13.5,
        fillLow: 0.62,
        fillHigh: 0.82,
        gapMin: 3.2,
        gapRange: 6.8,
        scale: 0.96,
    });

    let cable = `M${SUPPORTS[0][0]} ${n(cableY(SUPPORTS[0][0]))}`;
    for (let x = SUPPORTS[0][0] + 20; x <= SUPPORTS[3][0]; x += 15)
        cable += `L${x} ${n(cableY(x))}`;
    const pylons = SUPPORTS.slice(1, 3)
        .map(([x, y]) => pylon(p, x, y, near(x) + 42, 1))
        .join("");

    const back =
        `<defs>${orbHaloDef("h", 1010, 150, 22, p)}${fade("f", p.far, 190, 360)}${fade("g", p.mid, 270, 470)}<linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset=".4" stop-color="${p.slope}"/><stop offset="1" stop-color="${p.slopeEnd}"/></linearGradient></defs>` +
        sky +
        path(outline(far, 360), "url(#f)") +
        farLights +
        path(outline(mid, 470), "url(#g)") +
        midLights +
        dissolve(
            city +
                path(outline(near, 624), "url(#s)") +
                barrio +
                pylons +
                `<path d="${cable}" fill="none" stroke="${p.metal}" stroke-width="2.5"/>` +
                viaduct(p, floor),
            544,
            622,
        );
    const trees = [
        [36, 34, 2],
        [92, 26, 1],
        [238, 30, 2],
        [300, 22, 4],
        [452, 32, 1],
        [506, 24, 2],
        [640, 26, 3],
        [694, 20, 2],
        [908, 30, 1],
        [962, 22, 3],
        [1086, 28, 2],
        [1300, 24, 4],
        [1352, 34, 1],
        [1408, 24, 2],
        [1546, 32, 3],
    ];
    const front = dissolve(
        path(
            "M0 530C300 514 520 522 800 522S1320 514 1600 528V624H0Z",
            p.ground,
        ) + trees.map(tree(p, 552)).join(""),
        544,
        622,
    );
    return { back, front };
}

/**
 * Taller compact hero valley for tablets and phones (< 64rem): keeps top=112 and the exact SUPPORTS cable geometry so
 * interactive cabins remain pinned to the cable, while extending 100 units deeper (floor=602, height=612) to bring
 * sweeping hillsides, warm terraced houses and mountain lights visibly into the narrow phone frame.
 */
function heroCompact(p) {
    const roll = dice(20265);
    const night = dice(20261);
    const far = ridge([
        [0, 200],
        [190, 152],
        [410, 232],
        [610, 272],
        [800, 304],
        [990, 272],
        [1190, 212],
        [1400, 144],
        [1600, 188],
    ]);
    const mid = ridge([
        [0, 284],
        [180, 248],
        [410, 328],
        [600, 412],
        [800, 444],
        [1000, 408],
        [1190, 316],
        [1430, 238],
        [1600, 264],
    ]);
    const near = ridge([
        [0, 390],
        [160, 372],
        [390, 434],
        [545, 488],
        [682, 588],
        [918, 588],
        [1055, 484],
        [1210, 424],
        [1440, 362],
        [1600, 356],
    ]);
    const floor = 602;
    let sky = "";
    if (p.stars) {
        for (let k = 0; k < 110; k++) {
            const x = night() * 1600;
            const y = 114 + night() * 184;
            const s = star(night, x, y, Math.min(1, (y - 112) / 112));
            if (y < far(x) - 4 && Math.hypot(x - 1010, y - 150) > 28) sky += s;
        }
        sky = `<g fill="${p.orb}">${sky}</g>`;
    } else {
        const cloud = (x, y, scale) =>
            `<path transform="translate(${x} ${y}) scale(${scale})" d="M0 30c-14 0-14-20 2-20C4-6 30-8 36 4 46-8 70-4 70 10c18-2 20 20 4 20Z"/>`;
        sky = `<g fill="${p.cloud}">${cloud(560, 146, 1.2)}${cloud(1150, 124, 1.2)}${cloud(250, 122, 1)}${cloud(860, 190, 0.8)}</g>`;
    }
    sky += orb("h", 1010, 150, 22, p);

    const farLights = mountainLights(p, 20266, {
        width: 1600,
        top: far,
        bottom: mid,
        crestMargin: 20,
        clusters: [
            [180, 240, 14, 1.25],
            [470, 220, 16, 1.25],
            [1130, 220, 16, 1.25],
            [1410, 240, 14, 1.25],
        ],
        scatter: 16,
        radius: 1.0,
        strength: 0.56,
    });

    const midLights = mountainLights(p, 20267, {
        width: 1600,
        top: mid,
        bottom: near,
        crestMargin: 12,
        clusters: [
            [150, 220, 20, 1.18],
            [360, 220, 24, 1.18],
            [545, 200, 32, 1.15],
            [680, 150, 18, 1.2],
            [920, 150, 18, 1.2],
            [1055, 200, 32, 1.15],
            [1240, 220, 24, 1.18],
            [1450, 220, 20, 1.18],
        ],
        ribbons: [
            [430, 655, 20, 44, 11],
            [945, 1170, 44, 20, 11],
        ],
        scatter: 26,
        radius: 1.35,
        strength: 0.9,
    });

    const city = valleyCity(roll, p, {
        minX: 590,
        maxX: 1015,
        centerX: 796,
        floor,
        nearFn: near,
        maxTop: 344,
        scale: 1.04,
        heightScale: 1.12,
        winScale: 1.06,
        includeColtejer: true,
        coltejerClear: 42,
        coltejerScale: 1.14,
        backGap: 14,
        frontGap: 20,
    });
    const barrio = terracedHouses(roll, p, {
        ridgeFn: near,
        floor: floor - 2,
        spans: [
            [-8, 676],
            [924, 1608],
        ],
        centerX: 800,
        rowStep: 20,
        baseW: 23,
        baseH: 15.5,
        fillLow: 0.56,
        fillHigh: 0.74,
        gapMin: 6.5,
        gapRange: 10.5,
        scale: 1.04,
    });

    let cable = `M${SUPPORTS[0][0]} ${n(cableY(SUPPORTS[0][0]))}`;
    for (let x = SUPPORTS[0][0] + 20; x <= SUPPORTS[3][0]; x += 15)
        cable += `L${x} ${n(cableY(x))}`;
    const pylons = SUPPORTS.slice(1, 3)
        .map(([x, y]) => pylon(p, x, y, near(x) + 46, 1))
        .join("");

    const back =
        `<defs>${orbHaloDef("h", 1010, 150, 22, p)}${fade("f", p.far, 190, 410)}${fade("g", p.mid, 285, 560)}<linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset=".4" stop-color="${p.slope}"/><stop offset="1" stop-color="${p.slopeEnd}"/></linearGradient></defs>` +
        sky +
        path(outline(far, 410), "url(#f)") +
        farLights +
        path(outline(mid, 560), "url(#g)") +
        midLights +
        dissolve(
            city +
                path(outline(near, 724), "url(#s)") +
                barrio +
                pylons +
                `<path d="${cable}" fill="none" stroke="${p.metal}" stroke-width="2.5"/>` +
                viaduct(p, floor),
            644,
            722,
        );
    const trees = [
        [36, 36, 2],
        [92, 28, 1],
        [238, 32, 2],
        [300, 24, 4],
        [468, 34, 1],
        [526, 26, 2],
        [662, 28, 3],
        [716, 22, 2],
        [906, 32, 1],
        [962, 24, 3],
        [1086, 30, 2],
        [1300, 26, 4],
        [1352, 36, 1],
        [1408, 26, 2],
        [1546, 34, 3],
    ];
    const front = dissolve(
        path(
            "M0 630C300 614 520 622 800 622S1320 614 1600 628V724H0Z",
            p.ground,
        ) + trees.map(tree(p, 652)).join(""),
        644,
        722,
    );
    return { back, front };
}

/**
 * The footer's street scene: fuller Medellín density on desktop (1600x190), and a dedicated taller compact scene
 * (`STREET_SM`, 1600x340) below 64rem so tablets and phones gain vertical presence with terraced hillside houses,
 * mountain lights and well-spaced towers clearly visible inside narrow viewports.
 */
export const STREET = { top: 20, height: 190 };
export const STREET_SM = { width: 1600, top: 0, height: 340 };

function street(p) {
    const roll = dice(1994);
    const floor = 112;
    const distant = ridge([
        [0, 34],
        [220, 28],
        [480, 58],
        [800, 76],
        [1120, 56],
        [1370, 26],
        [1600, 38],
    ]);
    const hill = ridge([
        [0, 44],
        [150, 34],
        [380, 82],
        [600, 108],
        [1000, 108],
        [1220, 78],
        [1440, 30],
        [1600, 46],
    ]);

    const distantLights = mountainLights(p, 1995, {
        width: 1600,
        top: distant,
        bottom: hill,
        crestMargin: 10,
        clusters: [
            [180, 220, 22, 1.15],
            [420, 220, 24, 1.15],
            [1180, 220, 24, 1.15],
            [1420, 220, 22, 1.15],
        ],
        scatter: 28,
        radius: 1.05,
        strength: 0.88,
    });

    const city = valleyCity(roll, p, {
        minX: 465,
        maxX: 1140,
        centerX: 800,
        floor,
        nearFn: hill,
        maxTop: 26,
        scale: 0.82,
        heightScale: 0.64,
        winScale: 0.86,
        includeColtejer: false,
        backGap: 9,
        frontGap: 13,
    });
    const barrio = terracedHouses(roll, p, {
        ridgeFn: hill,
        floor: floor - 2,
        spans: [
            [-8, 575],
            [1025, 1608],
        ],
        centerX: 800,
        rowStep: 13.2,
        baseW: 18.5,
        baseH: 12.5,
        fillLow: 0.62,
        fillHigh: 0.82,
        gapMin: 3.2,
        gapRange: 6.4,
        scale: 0.9,
    });

    const back =
        `<defs>${fade("m2", p.mid, 34, 120)}<linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${p.slope}"/><stop offset="1" stop-color="${p.slopeEnd}"/></linearGradient></defs>` +
        path(outline(distant, 120), "url(#m2)") +
        distantLights +
        dissolve(
            city +
                path(outline(hill, 210), "url(#s)") +
                barrio +
                viaduct(p, floor),
            148,
            208,
        );
    const trees = [
        [60, 30, 2],
        [112, 22, 1],
        [330, 28, 1],
        [384, 22, 4],
        [566, 26, 2],
        [726, 30, 1],
        [780, 20, 2],
        [968, 24, 3],
        [1130, 30, 2],
        [1188, 22, 4],
        [1392, 26, 3],
        [1446, 32, 1],
        [1566, 24, 2],
    ];
    const front = dissolve(
        path(
            "M0 136C300 122 520 128 800 128S1320 122 1600 134V210H0Z",
            p.ground,
        ) + trees.map(tree(p, 154)).join(""),
        148,
        208,
    );
    return { back, front };
}

/**
 * Taller compact footer street for viewports below 64rem: brings the Andean hills, warm terraced houses and mountain
 * lights right into the middle 700-unit phone window (x 452..1148) while keeping buildings crisp and uncrowded.
 */
function streetCompact(p) {
    const roll = dice(1996);
    const floor = 232;
    const distant = ridge([
        [0, 56],
        [220, 38],
        [460, 62],
        [650, 122],
        [800, 140],
        [950, 120],
        [1140, 58],
        [1380, 36],
        [1600, 52],
    ]);
    const hill = ridge([
        [0, 108],
        [180, 90],
        [420, 118],
        [550, 152],
        [678, 224],
        [922, 224],
        [1050, 148],
        [1180, 114],
        [1420, 86],
        [1600, 102],
    ]);

    const distantLights = mountainLights(p, 1997, {
        width: 1600,
        top: distant,
        bottom: hill,
        crestMargin: 10,
        clusters: [
            [180, 220, 18, 1.15],
            [380, 200, 20, 1.15],
            [540, 190, 24, 1.15],
            [670, 140, 14, 1.2],
            [930, 140, 14, 1.2],
            [1060, 190, 24, 1.15],
            [1220, 200, 20, 1.15],
            [1420, 220, 18, 1.15],
        ],
        ribbons: [
            [435, 650, 18, 38, 9],
            [950, 1165, 38, 18, 9],
        ],
        scatter: 22,
        radius: 1.35,
        strength: 0.9,
    });

    const city = valleyCity(roll, p, {
        minX: 605,
        maxX: 995,
        centerX: 800,
        floor,
        nearFn: hill,
        maxTop: 76,
        scale: 0.96,
        heightScale: 0.92,
        winScale: 1.0,
        includeColtejer: false,
        backGap: 18,
        frontGap: 24,
    });
    const barrio = terracedHouses(roll, p, {
        ridgeFn: hill,
        floor: floor - 2,
        spans: [
            [-8, 672],
            [928, 1608],
        ],
        centerX: 800,
        rowStep: 20.5,
        baseW: 23,
        baseH: 15.5,
        fillLow: 0.56,
        fillHigh: 0.74,
        gapMin: 6.5,
        gapRange: 10.5,
        scale: 1.04,
    });

    const back =
        `<defs>${fade("m2", p.mid, 52, 238)}<linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset=".35" stop-color="${p.slope}"/><stop offset="1" stop-color="${p.slopeEnd}"/></linearGradient></defs>` +
        path(outline(distant, 238), "url(#m2)") +
        distantLights +
        dissolve(
            city +
                path(outline(hill, 340), "url(#s)") +
                barrio +
                viaduct(p, floor),
            274,
            338,
        );
    const trees = [
        [60, 32, 2],
        [116, 24, 1],
        [326, 30, 1],
        [384, 24, 4],
        [546, 30, 2],
        [690, 34, 1],
        [748, 22, 2],
        [946, 26, 3],
        [1072, 32, 2],
        [1132, 24, 4],
        [1392, 28, 3],
        [1448, 34, 1],
        [1566, 26, 2],
    ];
    const front = dissolve(
        path(
            "M0 262C300 246 520 254 800 254S1320 246 1600 260V340H0Z",
            p.ground,
        ) + trees.map(tree(p, 282)).join(""),
        274,
        338,
    );
    return { back, front };
}

/**
 * Medium-grand valley drawn specifically for Open Graph cards (between street 190 and hero 512): substantial presence
 * at the bottom ~42% of the 1200x630 card with a bold Coltejer, intermediate-density skyline and clear hillside homes.
 */
export const OG_VALLEY = { width: 1600, top: 0, height: 356 };

function ogValley(p) {
    const roll = dice(20268);
    const floor = 266;
    const mid = ridge([
        [0, 102],
        [210, 74],
        [470, 146],
        [800, 182],
        [1130, 142],
        [1380, 68],
        [1600, 96],
    ]);
    const near = ridge([
        [0, 140],
        [160, 122],
        [390, 198],
        [600, 256],
        [1000, 256],
        [1210, 194],
        [1440, 118],
        [1600, 134],
    ]);

    const midLights = mountainLights(p, 20269, {
        width: 1600,
        top: mid,
        bottom: near,
        crestMargin: 12,
        clusters: [
            [150, 240, 22, 1.15],
            [400, 220, 22, 1.15],
            [1200, 220, 22, 1.15],
            [1450, 240, 22, 1.15],
        ],
        ribbons: [
            [45, 440, 22, 42, 12],
            [1160, 1555, 42, 22, 12],
        ],
        scatter: 24,
        radius: 1.25,
        strength: 0.85,
    });

    const city = valleyCity(roll, p, {
        minX: 485,
        maxX: 1120,
        centerX: 800,
        floor,
        nearFn: near,
        maxTop: 64,
        scale: 0.92,
        heightScale: 0.92,
        winScale: 0.94,
        includeColtejer: true,
        coltejerClear: 40,
        coltejerScale: 0.88,
        backGap: 9,
        frontGap: 14,
    });
    const barrio = terracedHouses(roll, p, {
        ridgeFn: near,
        floor: floor - 2,
        spans: [
            [-8, 575],
            [1025, 1608],
        ],
        centerX: 800,
        rowStep: 15.8,
        baseW: 21,
        baseH: 14,
        fillLow: 0.56,
        fillHigh: 0.76,
        gapMin: 4.5,
        gapRange: 8.5,
        scale: 0.98,
    });

    const back =
        `<defs>${fade("ogm", p.mid, 88, 274)}<linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset=".35" stop-color="${p.slope}"/><stop offset="1" stop-color="${p.slopeEnd}"/></linearGradient></defs>` +
        path(outline(mid, 274), "url(#ogm)") +
        midLights +
        dissolve(
            city +
                path(outline(near, 356), "url(#s)") +
                barrio +
                viaduct(p, floor),
            302,
            354,
        );
    const trees = [
        [54, 34, 2],
        [116, 26, 1],
        [322, 32, 1],
        [384, 25, 4],
        [566, 30, 2],
        [724, 32, 1],
        [782, 23, 2],
        [968, 28, 3],
        [1132, 34, 2],
        [1192, 25, 4],
        [1394, 30, 3],
        [1450, 36, 1],
        [1562, 28, 2],
    ];
    const front = dissolve(
        path(
            "M0 292C300 276 520 284 800 284S1320 276 1600 290V356H0Z",
            p.ground,
        ) + trees.map(tree(p, 314)).join(""),
        302,
        354,
    );
    return { back, front };
}

/** The scene that opens the inner pages on desktop (2560x270). */
function skyline(p) {
    const roll = dice(1913);
    const night = dice(1914);
    const { width } = SKYLINE;
    const floor = 206;
    const far = ridge([
        [0, 72],
        [300, 34],
        [640, 92],
        [1000, 118],
        [1300, 130],
        [1620, 108],
        [1960, 60],
        [2260, 26],
        [2560, 64],
    ]);
    const mid = ridge([
        [0, 112],
        [240, 84],
        [620, 134],
        [980, 166],
        [1300, 178],
        [1660, 160],
        [2000, 116],
        [2340, 74],
        [2560, 96],
    ]);
    const near = ridge([
        [0, 132],
        [220, 118],
        [560, 152],
        [880, 192],
        [1100, 204],
        [1480, 204],
        [1740, 188],
        [2060, 144],
        [2360, 108],
        [2560, 118],
    ]);
    let sky = orb("h", 1640, 40, 17, p);
    if (p.stars) {
        let stars = "";
        for (let k = 0; k < 120; k++) {
            const x = night() * width;
            const y = 2 + night() * 124;
            const s = star(night, x, y, Math.min(1, y / 78));
            if (y < far(x) - 3 && Math.hypot(x - 1640, y - 40) > 22) stars += s;
        }
        sky = `<g fill="${p.orb}">${stars}</g>${sky}`;
    } else {
        const cloud = (x, y, scale) =>
            `<path transform="translate(${x} ${y}) scale(${scale})" d="M0 30c-14 0-14-20 2-20C4-6 30-8 36 4 46-8 70-4 70 10c18-2 20 20 4 20Z"/>`;
        sky = `<g fill="${p.cloud}">${cloud(900, 28, 1.1)}${cloud(1830, 12, 1)}${cloud(420, 16, 1)}${cloud(1370, 62, 0.8)}</g>${sky}`;
    }

    const farLights = mountainLights(p, 1916, {
        width,
        top: far,
        bottom: mid,
        crestMargin: 16,
        clusters: [
            [260, 340, 22, 1.25],
            [680, 320, 18, 1.25],
            [1880, 320, 20, 1.25],
            [2280, 340, 24, 1.25],
        ],
        scatter: 28,
        radius: 1.0,
        strength: 0.62,
    });

    const midLights = mountainLights(p, 1915, {
        width,
        top: mid,
        bottom: near,
        crestMargin: 10,
        clusters: [
            [200, 340, 36, 1.15],
            [560, 360, 42, 1.15],
            [900, 300, 28, 1.18],
            [1680, 300, 28, 1.18],
            [2020, 360, 42, 1.15],
            [2360, 320, 36, 1.15],
        ],
        scatter: 42,
        radius: 1.3,
        strength: 0.94,
    });

    const city = valleyCity(roll, p, {
        minX: 820,
        maxX: 1760,
        centerX: 1284,
        floor,
        nearFn: near,
        maxTop: 78,
        scale: 0.72,
        heightScale: 0.72,
        winScale: 0.78,
        includeColtejer: true,
        coltejerClear: 36,
        coltejerScale: 0.62,
        backGap: 6,
        frontGap: 11,
    });
    const barrio = terracedHouses(roll, p, {
        ridgeFn: near,
        floor: floor - 2,
        spans: [
            [-8, 1055],
            [1505, width + 8],
        ],
        centerX: width / 2,
        rowStep: 13.2,
        baseW: 18.5,
        baseH: 12.5,
        fillLow: 0.62,
        fillHigh: 0.82,
        gapMin: 3.2,
        gapRange: 6.5,
        scale: 0.9,
    });

    const supports = [
        [-60, 74],
        [800, 42],
        [1780, 42],
        [2640, 14],
    ];
    const line = (x) => cableY(x, supports, [14, 20, 14]);
    let cable = `M${supports[0][0]} ${n(line(supports[0][0]))}`;
    for (let x = supports[0][0] + 20; x <= supports[3][0]; x += 20)
        cable += `L${x} ${n(line(x))}`;
    const pylons = supports
        .slice(1, 3)
        .map(([x, y]) => pylon(p, x, y, near(x) + 24, 0.82))
        .join("");
    const cabins = HERO_CABINS.map(({ color }, index) => {
        const x = [210, 570, 1010, 1500, 2010, 2370][index];
        const glass = p.stars ? "#ffdc93" : "#eaf5fd";
        return (
            `<g transform="translate(${x} ${n(line(x))})">${path("M-1.5 0h3v16h-3z", p.metal)}<rect x="-23" y="14" width="46" height="36" rx="10" fill="${color}"/><path d="M-23 40h46a10 10 0 0 1-10 10h-26a10 10 0 0 1-10-10Z" opacity=".16"/>` +
            `<rect x="-17" y="19" width="15" height="15" rx="3.5" fill="${glass}"/><rect x="2" y="19" width="15" height="15" rx="3.5" fill="${glass}"/></g>`
        );
    }).join("");

    const back =
        `<defs>${orbHaloDef("h", 1640, 40, 17, p)}${fade("f", p.far, 70, 178)}${fade("g", p.mid, 120, 210)}<linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset=".4" stop-color="${p.slope}"/><stop offset="1" stop-color="${p.slopeEnd}"/></linearGradient></defs>` +
        sky +
        path(outline(far, 178, width), "url(#f)") +
        farLights +
        path(outline(mid, 210, width), "url(#g)") +
        midLights +
        dissolve(
            city + path(outline(near, 270, width), "url(#s)") + barrio + pylons,
            222,
            268,
            width,
        ) +
        `<path d="${cable}" fill="none" stroke="${p.metal}" stroke-width="2.5"/>` +
        cabins +
        dissolve(viaduct(p, floor, width), 222, 268, width)
            .replaceAll('"d"', '"e"')
            .replaceAll("#d)", "#e)")
            .replaceAll('"m"', '"o"')
            .replaceAll("#m)", "#o)");
    const trees = [
        [40, 24, 2],
        [86, 18, 1],
        [300, 22, 4],
        [348, 26, 2],
        [590, 20, 1],
        [760, 24, 2],
        [806, 18, 3],
        [1060, 22, 1],
        [1150, 18, 2],
        [1430, 20, 3],
        [1476, 24, 2],
        [1660, 22, 1],
        [1890, 18, 4],
        [1936, 24, 3],
        [2190, 22, 2],
        [2240, 26, 1],
        [2500, 22, 3],
    ];
    const front = dissolve(
        path(
            `M0 226C500 214 900 220 1280 220S2100 214 2560 224V270H0Z`,
            p.ground,
        ) + trees.map(tree(p, 240)).join(""),
        222,
        268,
        width,
    );
    return { back, front };
}

/**
 * Taller compact inner skyline for tablets and phones (< 64rem, 2560x480): gains +78% height on narrow screens so
 * mountains, mountain lights, warm terraced houses, Coltejer and cabins stay vivid inside the 390px middle window.
 */
function skylineCompact(p) {
    const roll = dice(1917);
    const night = dice(1914);
    const { width } = SKYLINE_SM;
    const floor = 366;
    const far = ridge([
        [0, 96],
        [300, 52],
        [720, 82],
        [1030, 174],
        [1280, 198],
        [1530, 172],
        [1840, 76],
        [2260, 44],
        [2560, 88],
    ]);
    const mid = ridge([
        [0, 166],
        [260, 128],
        [720, 152],
        [1010, 248],
        [1280, 272],
        [1550, 244],
        [1840, 146],
        [2300, 118],
        [2560, 148],
    ]);
    const near = ridge([
        [0, 214],
        [240, 194],
        [690, 220],
        [890, 268],
        [1090, 354],
        [1470, 354],
        [1670, 264],
        [1870, 216],
        [2320, 186],
        [2560, 198],
    ]);
    let sky = orb("h", 1630, 56, 22, p);
    if (p.stars) {
        let stars = "";
        for (let k = 0; k < 140; k++) {
            const x = night() * width;
            const y = 4 + night() * 190;
            const s = star(night, x, y, Math.min(1, y / 96));
            if (y < far(x) - 4 && Math.hypot(x - 1630, y - 56) > 28) stars += s;
        }
        sky = `<g fill="${p.orb}">${stars}</g>${sky}`;
    } else {
        const cloud = (x, y, scale) =>
            `<path transform="translate(${x} ${y}) scale(${scale})" d="M0 30c-14 0-14-20 2-20C4-6 30-8 36 4 46-8 70-4 70 10c18-2 20 20 4 20Z"/>`;
        sky = `<g fill="${p.cloud}">${cloud(910, 34, 1.35)}${cloud(1820, 22, 1.2)}${cloud(420, 28, 1.1)}${cloud(1340, 74, 1.05)}</g>${sky}`;
    }

    const farLights = mountainLights(p, 1918, {
        width,
        top: far,
        bottom: mid,
        crestMargin: 18,
        clusters: [
            [320, 340, 16, 1.25],
            [820, 300, 20, 1.25],
            [1740, 300, 20, 1.25],
            [2240, 340, 16, 1.25],
        ],
        scatter: 22,
        radius: 1.3,
        strength: 0.62,
    });

    const midLights = mountainLights(p, 1919, {
        width,
        top: mid,
        bottom: near,
        crestMargin: 12,
        clusters: [
            [240, 320, 24, 1.18],
            [620, 300, 26, 1.18],
            [890, 280, 34, 1.15],
            [1090, 200, 18, 1.2],
            [1470, 200, 18, 1.2],
            [1670, 280, 34, 1.15],
            [1940, 300, 26, 1.18],
            [2320, 320, 24, 1.18],
        ],
        ribbons: [
            [710, 1050, 22, 48, 11],
            [1510, 1850, 48, 22, 11],
        ],
        scatter: 32,
        radius: 1.75,
        strength: 0.92,
    });

    const city = valleyCity(roll, p, {
        minX: 985,
        maxX: 1585,
        centerX: 1284,
        floor,
        nearFn: near,
        maxTop: 144,
        scale: 1.06,
        heightScale: 1.02,
        winScale: 1.12,
        includeColtejer: true,
        coltejerClear: 44,
        coltejerScale: 0.98,
        backGap: 20,
        frontGap: 28,
    });
    const barrio = terracedHouses(roll, p, {
        ridgeFn: near,
        floor: floor - 2,
        spans: [
            [-8, 1086],
            [1474, width + 8],
        ],
        centerX: width / 2,
        rowStep: 27,
        baseW: 30,
        baseH: 20,
        fillLow: 0.56,
        fillHigh: 0.74,
        gapMin: 8.5,
        gapRange: 13.5,
        scale: 1.15,
    });

    const supports = [
        [-60, 128],
        [760, 88],
        [1800, 88],
        [2640, 48],
    ];
    const line = (x) => cableY(x, supports, [18, 30, 18]);
    let cable = `M${supports[0][0]} ${n(line(supports[0][0]))}`;
    for (let x = supports[0][0] + 20; x <= supports[3][0]; x += 20)
        cable += `L${x} ${n(line(x))}`;
    const pylons = supports
        .slice(1, 3)
        .map(([x, y]) => pylon(p, x, y, near(x) + 42, 1.05))
        .join("");
    const cabins = HERO_CABINS.map(({ color }, index) => {
        const x = [210, 560, 990, 1545, 2020, 2370][index];
        const glass = p.stars ? "#ffdc93" : "#eaf5fd";
        return (
            `<g transform="translate(${x} ${n(line(x))}) scale(1.22)">${path("M-1.5 0h3v16h-3z", p.metal)}<rect x="-23" y="14" width="46" height="36" rx="10" fill="${color}"/><path d="M-23 40h46a10 10 0 0 1-10 10h-26a10 10 0 0 1-10-10Z" opacity=".16"/>` +
            `<rect x="-17" y="19" width="15" height="15" rx="3.5" fill="${glass}"/><rect x="2" y="19" width="15" height="15" rx="3.5" fill="${glass}"/></g>`
        );
    }).join("");

    const back =
        `<defs>${orbHaloDef("h", 1630, 56, 22, p)}${fade("f", p.far, 80, 290)}${fade("g", p.mid, 140, 370)}<linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset=".4" stop-color="${p.slope}"/><stop offset="1" stop-color="${p.slopeEnd}"/></linearGradient></defs>` +
        sky +
        path(outline(far, 290, width), "url(#f)") +
        farLights +
        path(outline(mid, 370, width), "url(#g)") +
        midLights +
        dissolve(
            city + path(outline(near, 480, width), "url(#s)") + barrio + pylons,
            404,
            478,
            width,
        ) +
        `<path d="${cable}" fill="none" stroke="${p.metal}" stroke-width="3.2"/>` +
        cabins +
        dissolve(viaduct(p, floor, width), 404, 478, width)
            .replaceAll('"d"', '"e"')
            .replaceAll("#d)", "#e)")
            .replaceAll('"m"', '"o"')
            .replaceAll("#m)", "#o)");
    const trees = [
        [40, 34, 2],
        [96, 26, 1],
        [300, 32, 4],
        [362, 36, 2],
        [590, 28, 1],
        [790, 34, 2],
        [856, 26, 3],
        [1072, 34, 1],
        [1166, 26, 2],
        [1428, 28, 3],
        [1488, 34, 2],
        [1690, 32, 1],
        [1890, 26, 4],
        [1952, 34, 3],
        [2190, 30, 2],
        [2254, 36, 1],
        [2500, 32, 3],
    ];
    const front = dissolve(
        path(
            `M0 400C500 384 900 392 1280 392S2100 384 2560 398V480H0Z`,
            p.ground,
        ) + trees.map(tree(p, 424)).join(""),
        404,
        478,
        width,
    );
    return { back, front };
}

/** Every file of the valley, by name (including taller compact `-sm` scenes for viewports below 64rem). */
export const VALLEY_FILES = {
    "sky-night.svg": file(SKY, nightSky(PALETTES.night)),
    ...Object.fromEntries(
        Object.entries(ogValley(PALETTES.night)).map(([layer, body]) => [
            `og-${layer}-night.svg`,
            file(OG_VALLEY, body),
        ]),
    ),
    ...Object.fromEntries(
        Object.entries(PALETTES).flatMap(([time, palette]) => {
            const pairs = [
                [
                    "valley",
                    VALLEY,
                    hero(palette),
                    VALLEY_SM,
                    heroCompact(palette),
                ],
                [
                    "street",
                    STREET,
                    street(palette),
                    STREET_SM,
                    streetCompact(palette),
                ],
                [
                    "skyline",
                    SKYLINE,
                    skyline(palette),
                    SKYLINE_SM,
                    skylineCompact(palette),
                ],
            ];
            return pairs.flatMap(([name, frame, desktop, frameSm, compact]) => [
                ...Object.entries(desktop).map(([layer, body]) => [
                    `${name}-${layer}-${time}.svg`,
                    file(frame, body),
                ]),
                ...Object.entries(compact).map(([layer, body]) => [
                    `${name}-${layer}-${time}-sm.svg`,
                    file(frameSm, body),
                ]),
            ]);
        }),
    ),
};
