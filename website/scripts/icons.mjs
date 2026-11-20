// Renders the PWA/apple PNG icons from src/app/icon.svg. Run: node scripts/icons.mjs
import fs from "node:fs";
import sharp from "sharp";

const svg = fs.readFileSync("src/app/icon.svg");
fs.mkdirSync("public/icons", { recursive: true });

await sharp(svg).resize(192, 192).png().toFile("public/icons/icon-192x192.png");
await sharp(svg).resize(512, 512).png().toFile("public/icons/icon-512x512.png");
await sharp(svg).resize(180, 180).png().toFile("src/app/apple-icon.png");

// Maskable: artwork at 80% on a full-bleed background so it survives any mask shape.
const art = await sharp(svg).resize(410, 410).png().toBuffer();
await sharp({ create: { width: 512, height: 512, channels: 4, background: "#09090b" } })
  .composite([{ input: art, gravity: "center" }])
  .png()
  .toFile("public/icons/icon-maskable-512x512.png");

console.log("icons written");
