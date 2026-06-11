/* Generates the app icons from an inline SVG design (white D-pad on Roku-purple).
 * Run: node scripts/generate-icons.js
 * Outputs:
 *   assets/icon.png            1024x1024 opaque  (iOS App Store + main icon)
 *   assets/adaptive-icon.png   1024x1024 transparent foreground (Android adaptive + monochrome)
 *   assets/favicon.png         48x48 (web)
 */
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const ASSETS = path.join(__dirname, '..', 'assets');

// D-pad marks defined on a 1024x1024 canvas, centered at (512,512).
function marks(color) {
  return `
    <circle cx="512" cy="512" r="300" fill="none" stroke="${color}" stroke-width="74" />
    <circle cx="512" cy="512" r="86" fill="${color}" />
    <polygon points="512,275 452,362 572,362" fill="${color}" />
    <polygon points="512,749 452,662 572,662" fill="${color}" />
    <polygon points="275,512 362,452 362,572" fill="${color}" />
    <polygon points="749,512 662,452 662,572" fill="${color}" />`;
}

// Full icon: purple gradient background + white D-pad (full bleed, no transparency).
function iconSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#8A39C9" />
        <stop offset="1" stop-color="#531A82" />
      </linearGradient>
    </defs>
    <rect width="1024" height="1024" fill="url(#g)" />
    <g transform="translate(512,512) scale(0.92) translate(-512,-512)">${marks('#ffffff')}</g>
  </svg>`;
}

// Android adaptive/monochrome foreground: white D-pad on transparent, scaled into the safe zone.
function foregroundSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
    <g transform="translate(512,512) scale(0.62) translate(-512,-512)">${marks('#ffffff')}</g>
  </svg>`;
}

async function main() {
  await sharp(Buffer.from(iconSvg()))
    .flatten({ background: '#531A82' })
    .png()
    .toFile(path.join(ASSETS, 'icon.png'));

  const fg = await sharp(Buffer.from(foregroundSvg())).png().toBuffer();
  fs.writeFileSync(path.join(ASSETS, 'adaptive-icon.png'), fg);

  await sharp(Buffer.from(iconSvg()))
    .resize(48, 48)
    .png()
    .toFile(path.join(ASSETS, 'favicon.png'));

  console.log('Generated icon.png, adaptive-icon.png, favicon.png');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
