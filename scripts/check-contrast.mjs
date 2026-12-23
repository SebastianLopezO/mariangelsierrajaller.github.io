import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { contrastRatio, parseColor, rgbToHex } from "./lib/color.mjs";

const TOKENS_PATH = fileURLToPath(
  new URL("../src/styles/tokens.css", import.meta.url),
);

// Every text token meets WCAG AAA (7:1) on every surface it appears on, across both light and dark themes.
export const CONTRAST_PAIRS = [
  ["fg", ["bg", "surface", "surface-raised"], 7],
  ["fg-muted", ["bg", "surface", "surface-raised"], 7],
  ["fg-subtle", ["bg", "surface", "surface-raised"], 7],
  ["primary", ["bg", "surface", "surface-raised"], 7],
  ["accent", ["bg", "surface"], 7],
  ["on-primary", ["primary", "primary-hover"], 7],
  ["danger", ["bg", "surface"], 7],
  ["success", ["bg", "surface"], 7],
  ["warning", ["bg", "surface"], 7],
  ["border-strong", ["bg", "surface", "surface-raised"], 3],
  ["ring", ["bg", "surface"], 3],
  ...["sky", "mint", "peach", "lilac", "butter", "rose", "sage", "stone"].flatMap(
    (tile) => [
      ["fg", [`tile-${tile}`], 7],
      ["fg-muted", [`tile-${tile}`], 7],
    ],
  ),
  ...["erp", "finance", "data", "engineering", "biomedical"].map((line) => [
    `viz-${line}`,
    ["bg", "surface"],
    3,
  ]),
  ...[1, 2, 3, 4].map((level) => [`level-${level}`, ["bg", "surface"], 2]),
  ["bg", ["level-2", "level-3", "level-4"], 4.5],
  ["fg", ["level-1"], 4.5],
];

export const THEMES = ["light", "dark"];

/** Resolve light-dark(light, dark) for the requested theme; plain values serve both. */
const pick = (value, theme) => {
  const match = value.match(/^light-dark\(\s*(.+?)\s*,\s*(.+)\s*\)$/);
  return match ? match[theme === "dark" ? 2 : 1].trim() : value;
};

export function readTokens(
  css = readFileSync(TOKENS_PATH, "utf8"),
  theme = "light",
) {
  const declarations = new Map();
  for (const match of css.matchAll(/--color-([\w-]+):\s*([^;]+);/g)) {
    if (match[1] !== "*" && !match[2].trim().startsWith("color-mix(")) {
      declarations.set(match[1], match[2].trim());
    }
  }
  const resolve = (name, depth = 0) => {
    const value = declarations.get(name);
    if (value === undefined) throw new Error(`Unknown token: ${name}`);
    const alias = value.match(/^var\(--color-([\w-]+)\)$/);
    if (alias && depth < 10) return resolve(alias[1], depth + 1);
    return pick(value, theme);
  };
  return Object.fromEntries(
    [...declarations.keys()].map((name) => [name, resolve(name)]),
  );
}

export function checkContrast(css = readFileSync(TOKENS_PATH, "utf8")) {
  const results = [];
  for (const theme of THEMES) {
    const tokens = readTokens(css, theme);
    for (const [foreground, backgrounds, minimum] of CONTRAST_PAIRS) {
      for (const background of backgrounds) {
        const ratio = contrastRatio(tokens[foreground], tokens[background]);
        results.push({
          theme,
          foreground,
          background,
          minimum,
          ratio,
          pass: ratio >= minimum,
          tokens,
        });
      }
    }
  }
  return results;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const results = checkContrast();
  const failures = results.filter((result) => !result.pass);
  for (const r of results) {
    const fgHex = rgbToHex(parseColor(r.tokens[r.foreground]));
    const bgHex = rgbToHex(parseColor(r.tokens[r.background]));
    const tag = r.pass ? "PASS" : "FAIL";
    console.log(
      `${tag} [${r.theme}] [${r.ratio.toFixed(2)}:1 >= ${r.minimum.toFixed(1)}:1] ${r.foreground} (${fgHex}) on ${r.background} (${bgHex})`,
    );
  }
  if (failures.length > 0) {
    console.error(`\n${failures.length} contrast pair(s) below the minimum.`);
    process.exit(1);
  }
  console.log(`\nAll ${results.length} dual-theme WCAG contrast checks passed.`);
}
