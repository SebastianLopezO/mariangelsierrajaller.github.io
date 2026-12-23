import { readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";

// Generates the full browser and platform icon set from public/icon.svg:
//   favicon.ico          16, 32, 48, 64 px BMP entries
//   favicon-96x96.png    raster fallback for search engines
//   apple-touch-icon.png 180 px for iOS
//   icon-192/512.png     Android and PWA icons
//   icon-maskable-*.png  safe-zone padded maskable icons on #141619

const root = new URL("../", import.meta.url);
const svg = await readFile(new URL("public/icon.svg", root));
const output = (name) => new URL(`public/${name}`, root);

const png = async (size) =>
  sharp(svg, { density: 384 })
    .resize(size, size)
    .png({ compressionLevel: 9 })
    .toBuffer();

const bmp = async (size) => {
  const { data, info } = await sharp(svg, { density: 384 })
    .resize(size, size)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const header = Buffer.alloc(40);
  const maskRow = Math.ceil(size / 32) * 4;
  const xorSize = size * size * 4;
  const maskSize = maskRow * size;
  header.writeUInt32LE(40, 0);
  header.writeInt32LE(size, 4);
  header.writeInt32LE(size * 2, 8);
  header.writeUInt16LE(1, 12);
  header.writeUInt16LE(32, 14);
  header.writeUInt32LE(xorSize + maskSize, 20);
  const xor = Buffer.alloc(xorSize);
  for (let y = 0; y < size; y += 1) {
    const sourceRow = (size - 1 - y) * size * info.channels;
    for (let x = 0; x < size; x += 1) {
      const source = sourceRow + x * info.channels;
      const target = (y * size + x) * 4;
      xor[target] = data[source + 2];
      xor[target + 1] = data[source + 1];
      xor[target + 2] = data[source];
      xor[target + 3] = data[source + 3];
    }
  }
  const mask = Buffer.alloc(maskSize);
  for (let y = 0; y < size; y += 1) {
    const sourceRow = (size - 1 - y) * size * info.channels;
    for (let x = 0; x < size; x += 1) {
      if (data[sourceRow + x * info.channels + 3] === 0) {
        mask[y * maskRow + Math.floor(x / 8)] |= 1 << (7 - (x % 8));
      }
    }
  }
  return Buffer.concat([header, xor, mask]);
};

const sizes = [16, 32, 48, 64];
const entries = await Promise.all(
  sizes.map(async (size) => ({ size, data: await bmp(size) })),
);
const directory = Buffer.alloc(6 + entries.length * 16);
directory.writeUInt16LE(0, 0);
directory.writeUInt16LE(1, 2);
directory.writeUInt16LE(entries.length, 4);
let offset = directory.length;
entries.forEach(({ size, data }, index) => {
  const entry = 6 + index * 16;
  directory.writeUInt8(size, entry);
  directory.writeUInt8(size, entry + 1);
  directory.writeUInt16LE(1, entry + 4);
  directory.writeUInt16LE(32, entry + 6);
  directory.writeUInt32LE(data.length, entry + 8);
  directory.writeUInt32LE(offset, entry + 12);
  offset += data.length;
});
await writeFile(
  output("favicon.ico"),
  Buffer.concat([directory, ...entries.map((entry) => entry.data)]),
);

for (const [name, size] of [
  ["favicon-96x96.png", 96],
  ["apple-touch-icon.png", 180],
  ["icon-192.png", 192],
  ["icon-512.png", 512],
]) {
  await writeFile(output(name), await png(size));
}

for (const size of [192, 512]) {
  const inset = Math.round(size * 0.8);
  const tile = await sharp(svg, { density: 384 })
    .resize(inset, inset)
    .png()
    .toBuffer();
  await writeFile(
    output(`icon-maskable-${size}.png`),
    await sharp({
      create: {
        width: size,
        height: size,
        channels: 4,
        background: "#141619",
      },
    })
      .composite([{ input: tile, gravity: "center" }])
      .png({ compressionLevel: 9 })
      .toBuffer(),
  );
}

console.log("Generated full icon set in public/");
