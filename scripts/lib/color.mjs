/**
 * OKLCH and Hex WCAG 2.1 luminance & contrast helpers used by scripts/check-contrast.mjs.
 */

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

const linearToSrgb = (value) =>
  value <= 0.0031308
    ? 12.92 * value
    : 1.055 * Math.pow(value, 1 / 2.4) - 0.055;

const srgbToLinear = (value) =>
  value <= 0.04045 ? value / 12.92 : Math.pow((value + 0.055) / 1.055, 2.4);

export function oklchToLinearRgb(l, c, h) {
  const hue = (h * Math.PI) / 180;
  const a = c * Math.cos(hue);
  const b = c * Math.sin(hue);
  const l_ = l + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = l - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = l - 0.0894841775 * a - 1.291485548 * b;
  const lc = l_ ** 3;
  const mc = m_ ** 3;
  const sc = s_ ** 3;
  return [
    4.0767416621 * lc - 3.3077115913 * mc + 0.2309699292 * sc,
    -1.2684380046 * lc + 2.6097574011 * mc - 0.3413193965 * sc,
    -0.0041960863 * lc - 0.7034186147 * mc + 1.707614701 * sc,
  ];
}

export function oklchToRgb(l, c, h) {
  return oklchToLinearRgb(l, c, h).map((channel) =>
    clamp(linearToSrgb(channel), 0, 1),
  );
}

export function hexToRgb(hex) {
  const value = hex.replace("#", "");
  const full =
    value.length === 3
      ? value
          .split("")
          .map((part) => part + part)
          .join("")
      : value;
  return [0, 2, 4].map(
    (index) => parseInt(full.slice(index, index + 2), 16) / 255,
  );
}

export function rgbToHex(rgb) {
  return `#${rgb
    .map((channel) =>
      Math.round(channel * 255)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
}

export function parseColor(input) {
  const value = input.trim();
  if (value.startsWith("#")) return hexToRgb(value);
  const match = value.match(
    /^oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)\s*\)$/i,
  );
  if (!match) throw new Error(`Unsupported color: ${input}`);
  const lightness = Number(match[1]) / (match[2] ? 100 : 1);
  return oklchToRgb(lightness, Number(match[3]), Number(match[4]));
}

export function relativeLuminance(rgb) {
  const [r, g, b] = rgb.map(srgbToLinear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(foreground, background) {
  const a = relativeLuminance(parseColor(foreground));
  const b = relativeLuminance(parseColor(background));
  const [light, dark] = a > b ? [a, b] : [b, a];
  return (light + 0.05) / (dark + 0.05);
}
