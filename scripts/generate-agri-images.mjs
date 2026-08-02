/**
 * Draws the product artwork for the DopeDuka agri catalog.
 *
 *   node scripts/generate-agri-images.mjs
 *
 * These are original illustrations, not photographs: one drawing per produce
 * type (chicks, layers, egg trays, yoghurt, spices, greens, grocery staples and
 * farm inputs). Replace them with photos of real stock when you have them.
 *
 * Files land in public/products/agri/<key>.svg and are referenced from
 * lib/catalog.ts. Existing files are always redrawn â€” artwork is cheap.
 */

import fs from "node:fs";
import path from "node:path";

const OUT_DIR = path.join(process.cwd(), "public", "products", "agri");

/** Darkens (positive amount) or lightens (negative) a #rrggbb colour. */
function shade(hex, amount) {
  const n = parseInt(hex.slice(1), 16);
  const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
  const mix = (channel) =>
    amount >= 0 ? channel * (1 - amount) : channel + (255 - channel) * -amount;
  const r = clamp(mix((n >> 16) & 255));
  const g = clamp(mix((n >> 8) & 255));
  const b = clamp(mix(n & 255));
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`;
}

// â”€â”€ Reusable parts â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

/** The soft ground shadow every product sits on. */
function ground(cx = 400, cy = 660, rx = 210, ry = 30) {
  return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#0F3D26" opacity="0.13"/>`;
}

/** A single bird â€” used for chicks (small, round) and grown stock (tall). */
function bird({ x, y, scale = 1, body, comb = null, legs = "#E7A33C", eye = "#22201C" }) {
  const dark = shade(body, 0.16);
  const combArt = comb
    ? `<path d="M-6 -74 q10 -22 22 -6 q12 -20 22 -2 q10 -16 16 4 q-30 12 -60 8 z" fill="${comb}"/>
       <path d="M14 -18 q14 4 12 22 q-10 10 -20 -2 z" fill="${comb}" opacity="0.9"/>`
    : "";
  return `<g transform="translate(${x} ${y}) scale(${scale})">
      <!-- tail -->
      <path d="M-64 -34 q-46 -18 -58 -62 q42 10 66 34 z" fill="${dark}"/>
      <!-- body -->
      <ellipse cx="0" cy="0" rx="82" ry="70" fill="${body}"/>
      <ellipse cx="0" cy="0" rx="82" ry="70" fill="url(#bodyShade)"/>
      <!-- wing -->
      <path d="M-14 -12 q52 -20 70 24 q-38 30 -70 6 z" fill="${dark}" opacity="0.75"/>
      <!-- head -->
      <circle cx="42" cy="-58" r="42" fill="${body}"/>
      <circle cx="42" cy="-58" r="42" fill="url(#bodyShade)"/>
      ${combArt}
      <circle cx="58" cy="-66" r="7" fill="${eye}"/>
      <circle cx="60.5" cy="-68.5" r="2.4" fill="#FFFFFF" opacity="0.85"/>
      <!-- beak -->
      <path d="M78 -56 l30 10 l-30 12 z" fill="#F0A62E"/>
      <!-- legs -->
      <path d="M-14 62 l-4 40 m4 -40 l14 40" stroke="${legs}" stroke-width="9" stroke-linecap="round" fill="none"/>
      <path d="M-22 102 h22 m-8 0 l12 10 m-12 -10 l10 -12" stroke="${legs}" stroke-width="7" stroke-linecap="round" fill="none"/>
      <path d="M2 102 h22 m-8 0 l12 10 m-12 -10 l10 -12" stroke="${legs}" stroke-width="7" stroke-linecap="round" fill="none"/>
    </g>`;
}

/** Waterfowl â€” rounder body, flat bill, no comb. Used for ducks and geese. */
function waterfowl({ x, y, scale = 1, body, bill = "#E8A62C", legs = "#E8A62C" }) {
  const dark = shade(body, 0.18);
  return `<g transform="translate(${x} ${y}) scale(${scale})">
      <path d="M-70 -30 q-52 -6 -76 -44 q50 -6 78 18 z" fill="${dark}"/>
      <ellipse cx="0" cy="6" rx="92" ry="62" fill="${body}"/>
      <ellipse cx="0" cy="6" rx="92" ry="62" fill="url(#bodyShade)"/>
      <path d="M-18 -10 q56 -18 76 22 q-40 28 -76 6 z" fill="${dark}" opacity="0.7"/>
      <!-- long neck -->
      <path d="M40 -20 q26 -40 34 -78 q22 6 18 40 q-4 32 -22 54 z" fill="${body}"/>
      <circle cx="80" cy="-98" r="34" fill="${body}"/>
      <circle cx="80" cy="-98" r="34" fill="url(#bodyShade)"/>
      <circle cx="94" cy="-106" r="6" fill="#22201C"/>
      <circle cx="96" cy="-108" r="2.2" fill="#FFFFFF" opacity="0.85"/>
      <!-- flat bill -->
      <path d="M108 -100 q40 -6 44 10 q-4 16 -44 8 z" fill="${bill}"/>
      <path d="M-16 62 l-4 36 m4 -36 l16 36" stroke="${legs}" stroke-width="10" stroke-linecap="round" fill="none"/>
      <path d="M-32 98 q22 -10 34 0 q-16 12 -34 0 z" fill="${bill}"/>
      <path d="M-4 98 q22 -10 34 0 q-16 12 -34 0 z" fill="${bill}"/>
    </g>`;
}

/** Turkey â€” the fan tail is the whole silhouette. */
function turkey({ x, y, scale = 1, body = "#4A3B32", fan = "#6B564A" }) {
  const feathers = Array.from({ length: 11 }, (_, i) => {
    const angle = -78 + i * 15.6;
    const tint = i % 2 === 0 ? fan : shade(fan, 0.22);
    return `<g transform="rotate(${angle})"><path d="M0 0 q26 -132 0 -186 q-26 54 0 186 z" fill="${tint}"/><path d="M0 -150 q16 -14 0 -30 q-16 16 0 30 z" fill="${shade(fan, -0.28)}"/></g>`;
  }).join("\n      ");
  return `<g transform="translate(${x} ${y}) scale(${scale})">
      <g transform="translate(-30 -20)">${feathers}</g>
      <ellipse cx="18" cy="10" rx="86" ry="72" fill="${body}"/>
      <ellipse cx="18" cy="10" rx="86" ry="72" fill="url(#bodyShade)"/>
      <path d="M54 -40 q22 -34 34 -62 q22 12 12 44 q-8 26 -26 38 z" fill="${body}"/>
      <circle cx="92" cy="-96" r="30" fill="#D08FA0"/>
      <circle cx="92" cy="-96" r="30" fill="url(#bodyShade)"/>
      <path d="M104 -118 q16 -10 14 8 q-2 18 -16 22 z" fill="#D64541"/>
      <path d="M100 -74 q18 12 8 34 q-14 8 -18 -10 z" fill="#D64541"/>
      <circle cx="104" cy="-104" r="6" fill="#22201C"/>
      <path d="M118 -94 l26 8 l-26 12 z" fill="#E8A62C"/>
      <path d="M0 74 l-4 34 m4 -34 l16 34" stroke="#C87F4A" stroke-width="10" stroke-linecap="round" fill="none"/>
      <path d="M-14 108 h22 m-6 0 l12 10 m-12 -10 l10 -12" stroke="#C87F4A" stroke-width="8" stroke-linecap="round" fill="none"/>
      <path d="M8 108 h22 m-6 0 l12 10 m-12 -10 l10 -12" stroke="#C87F4A" stroke-width="8" stroke-linecap="round" fill="none"/>
    </g>`;
}

/**
 * A standing small ruminant. Goats get horns and a beard; sheep get a fleece
 * outline and a tight-cropped face.
 */
function ruminant({ x, y, scale = 1, coat, face = null, horns = null, fleece = false, ears = "drop" }) {
  const faceColor = face || coat;
  const dark = shade(coat, 0.2);
  // Legs follow the face, not the coat: a white-fleeced sheep still has dark legs.
  const legColor = shade(faceColor, 0.28);

  const fleeceEdge = fleece
    ? `<path d="M-150 -34 q-16 -46 26 -58 q-4 -48 52 -44 q26 -34 74 -12 q52 -18 70 26 q44 10 30 60 q16 44 -30 56 q-6 44 -60 34 q-40 22 -80 2 q-54 8 -60 -38 q-38 -12 -22 -26 z" fill="${coat}"/>
       <path d="M-150 -34 q-16 -46 26 -58 q-4 -48 52 -44 q26 -34 74 -12 q52 -18 70 26 q44 10 30 60 q16 44 -30 56 q-6 44 -60 34 q-40 22 -80 2 q-54 8 -60 -38 q-38 -12 -22 -26 z" fill="url(#bodyShade)"/>`
    : `<ellipse cx="0" cy="0" rx="146" ry="86" fill="${coat}"/>
       <ellipse cx="0" cy="0" rx="146" ry="86" fill="url(#bodyShade)"/>`;

  const hornArt = horns
    ? `<path d="M-16 -54 q-14 -52 -46 -70 q30 -4 44 22 q10 20 12 42 z" fill="${horns}"/>
       <path d="M18 -56 q-6 -54 -34 -76 q30 -2 44 26 q8 22 6 46 z" fill="${shade(horns, 0.16)}"/>`
    : "";

  const earArt =
    ears === "drop"
      ? `<path d="M-44 -18 q-52 6 -66 44 q42 12 68 -18 z" fill="${shade(faceColor, 0.18)}"/>`
      : `<path d="M-40 -34 q-46 -22 -62 -6 q22 26 60 22 z" fill="${shade(faceColor, 0.18)}"/>`;

  const beard = horns ? `<path d="M46 44 q6 40 -12 54 q-14 -22 -8 -54 z" fill="${shade(faceColor, 0.12)}"/>` : "";

  return `<g transform="translate(${x} ${y}) scale(${scale})">
      <!-- legs: started high so the body always overlaps the top of them -->
      <path d="M-86 4 v160 M-44 12 v152 M52 12 v152 M96 4 v160" stroke="${legColor}" stroke-width="22" stroke-linecap="round" fill="none"/>
      <path d="M-86 164 h4 M-44 164 h4 M52 164 h4 M96 164 h4" stroke="#33291F" stroke-width="26" stroke-linecap="round" fill="none"/>
      <!-- tail -->
      <path d="M-140 -38 q-34 -14 -44 12 q26 22 48 8 z" fill="${dark}"/>
      ${fleeceEdge}
      <!-- neck and head -->
      <path d="M96 -34 q34 -46 58 -66 q34 20 18 60 q-14 34 -42 46 z" fill="${coat}"/>
      <g transform="translate(168 -104)">
        ${hornArt}
        <path d="M-46 -30 q46 -34 92 -6 q22 42 -6 78 q-46 26 -84 -6 q-24 -34 -2 -66 z" fill="${faceColor}"/>
        <path d="M-46 -30 q46 -34 92 -6 q22 42 -6 78 q-46 26 -84 -6 q-24 -34 -2 -66 z" fill="url(#bodyShade)"/>
        ${earArt}
        <path d="M40 -22 q46 -18 62 12 q-10 34 -58 26 z" fill="${shade(faceColor, 0.1)}"/>
        <ellipse cx="94" cy="-2" rx="12" ry="9" fill="${shade(faceColor, 0.42)}"/>
        <circle cx="26" cy="-14" r="9" fill="#22201C"/>
        <circle cx="29" cy="-17" r="3" fill="#FFFFFF" opacity="0.85"/>
        ${beard}
      </g>
    </g>`;
}

/** Rabbit â€” compact, long ears, cotton tail. */
function rabbit({ x, y, scale = 1, coat = "#C9BBA6" }) {
  const dark = shade(coat, 0.2);
  return `<g transform="translate(${x} ${y}) scale(${scale})">
      <ellipse cx="0" cy="10" rx="106" ry="80" fill="${coat}"/>
      <ellipse cx="0" cy="10" rx="106" ry="80" fill="url(#bodyShade)"/>
      <circle cx="-100" cy="26" r="30" fill="#FBFAF6"/>
      <circle cx="72" cy="-56" r="52" fill="${coat}"/>
      <circle cx="72" cy="-56" r="52" fill="url(#bodyShade)"/>
      <path d="M50 -96 q-16 -84 12 -100 q28 12 16 96 z" fill="${coat}"/>
      <path d="M54 -100 q-10 -62 8 -78 q16 10 8 74 z" fill="#E9C7C7"/>
      <path d="M86 -98 q6 -86 36 -94 q22 20 -8 98 z" fill="${dark}"/>
      <path d="M92 -100 q6 -64 26 -74 q12 14 -8 72 z" fill="#E9C7C7"/>
      <circle cx="94" cy="-64" r="8" fill="#22201C"/>
      <circle cx="97" cy="-67" r="2.8" fill="#FFFFFF" opacity="0.85"/>
      <ellipse cx="118" cy="-38" rx="11" ry="8" fill="#D68C9A"/>
      <path d="M-52 78 q52 24 104 0 q-10 22 -52 22 q-42 0 -52 -22 z" fill="${dark}"/>
    </g>`;
}

/** Baled hay / fodder â€” the roughage line for goats and sheep. */
function hayBale({ x, y, scale = 1, straw = "#D9B45E" }) {
  const dark = shade(straw, 0.22);
  const strands = Array.from({ length: 9 }, (_, i) => {
    const sx = -150 + i * 38;
    return `<path d="M${sx} -96 q10 96 -4 190" stroke="${dark}" stroke-width="4" fill="none" opacity="0.5"/>`;
  }).join("\n      ");
  return `<g transform="translate(${x} ${y}) scale(${scale})">
      <rect x="-170" y="-110" width="340" height="220" rx="26" fill="${straw}"/>
      <rect x="-170" y="-110" width="340" height="220" rx="26" fill="url(#clothShade)"/>
      ${strands}
      <rect x="-96" y="-118" width="26" height="236" rx="10" fill="#4A5E33"/>
      <rect x="70" y="-118" width="26" height="236" rx="10" fill="#4A5E33"/>
      <path d="M-170 -110 q170 -34 340 0" stroke="${dark}" stroke-width="6" fill="none" opacity="0.6"/>
    </g>`;
}

/** Mineral / salt lick block. */
function lickBlock({ x, y, scale = 1, block = "#E2C9A6" }) {
  const dark = shade(block, 0.2);
  return `<g transform="translate(${x} ${y}) scale(${scale})">
      <path d="M-130 -40 l130 -66 l130 66 l-130 66 z" fill="${shade(block, -0.14)}"/>
      <path d="M-130 -40 v120 l130 66 v-120 z" fill="${dark}"/>
      <path d="M130 -40 v120 l-130 66 v-120 z" fill="${block}"/>
      <path d="M130 -40 v120 l-130 66 v-120 z" fill="url(#clothShade)"/>
      <circle cx="-64" cy="30" r="9" fill="${shade(block, 0.34)}" opacity="0.6"/>
      <circle cx="52" cy="66" r="11" fill="${shade(block, 0.16)}" opacity="0.5"/>
      <text x="34" y="34" text-anchor="middle" font-family="Verdana,DejaVu Sans,sans-serif" font-size="26" font-weight="bold" fill="#7A6242" opacity="0.75" transform="rotate(27 34 34)">MINERAL</text>
    </g>`;
}

/** A stack of eggs inside a moulded pulp tray. */
function eggTray({ x, y, scale = 1, rows = 2, cols = 5, shell = "#F0E3CB" }) {
  const tray = "#B8875A";
  let eggs = "";
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const ex = c * 62 - ((cols - 1) * 62) / 2 + r * 14;
      const ey = r * -34;
      eggs += `<g transform="translate(${ex} ${ey})">
        <ellipse cx="0" cy="6" rx="26" ry="9" fill="#7A5535" opacity="0.35"/>
        <ellipse cx="0" cy="-12" rx="26" ry="33" fill="${shell}"/>
        <ellipse cx="-8" cy="-22" rx="9" ry="13" fill="#FFFFFF" opacity="0.5"/>
      </g>`;
    }
  }
  return `<g transform="translate(${x} ${y}) scale(${scale})">
      <path d="M-200 40 h400 l-26 66 h-348 z" fill="${shade(tray, 0.22)}"/>
      <ellipse cx="0" cy="40" rx="200" ry="44" fill="${tray}"/>
      <ellipse cx="0" cy="34" rx="182" ry="36" fill="${shade(tray, 0.14)}"/>
      ${eggs}
    </g>`;
}

/** Yoghurt / milk container with a coloured lid and a label band. */
function tub({ x, y, scale = 1, tint, label, sub = "" }) {
  const rim = shade(tint, 0.3);
  return `<g transform="translate(${x} ${y}) scale(${scale})">
      <path d="M-96 -150 h192 l-22 300 h-148 z" fill="#FBFCF9"/>
      <path d="M-96 -150 h192 l-22 300 h-148 z" fill="url(#glassSheen)"/>
      <path d="M40 -150 l-16 300 h30 l22 -300 z" fill="#0F3D26" opacity="0.07"/>
      <rect x="-104" y="-182" width="208" height="42" rx="14" fill="${tint}"/>
      <rect x="-104" y="-182" width="208" height="16" rx="8" fill="${shade(tint, -0.24)}"/>
      <rect x="-96" y="-146" width="192" height="10" fill="${rim}" opacity="0.35"/>
      <path d="M-88 -60 h176 l-8 116 h-160 z" fill="${tint}"/>
      <text x="0" y="-4" text-anchor="middle" font-family="Verdana,DejaVu Sans,sans-serif" font-size="34" font-weight="bold" fill="#FFFFFF">${label}</text>
      ${sub ? `<text x="0" y="30" text-anchor="middle" font-family="Verdana,DejaVu Sans,sans-serif" font-size="20" fill="#FFFFFF" opacity="0.85">${sub}</text>` : ""}
    </g>`;
}

/** Screw-top glass jar â€” spices, honey, preserves. */
function jar({ x, y, scale = 1, fill, lid = "#5C4126", label = "", heap = false }) {
  return `<g transform="translate(${x} ${y}) scale(${scale})">
      <rect x="-86" y="-190" width="172" height="46" rx="12" fill="${lid}"/>
      <rect x="-86" y="-190" width="172" height="16" rx="8" fill="${shade(lid, -0.22)}"/>
      <rect x="-74" y="-150" width="148" height="26" rx="8" fill="#E7EBE4"/>
      <rect x="-92" y="-134" width="184" height="292" rx="34" fill="#EEF3EC" opacity="0.95"/>
      <path d="M-70 -100 h140 v226 a26 26 0 0 1 -26 26 h-88 a26 26 0 0 1 -26 -26 z" fill="${fill}"/>
      ${heap ? `<ellipse cx="0" cy="-100" rx="70" ry="18" fill="${shade(fill, -0.14)}"/>` : ""}
      <rect x="-92" y="-134" width="184" height="292" rx="34" fill="url(#glassSheen)"/>
      ${label ? `<rect x="-64" y="20" width="128" height="70" rx="10" fill="#FFFDF6"/>
      <text x="0" y="64" text-anchor="middle" font-family="Verdana,DejaVu Sans,sans-serif" font-size="26" font-weight="bold" fill="#3A2C18">${label}</text>` : ""}
    </g>`;
}

/** Leafy bunch â€” kale, spinach, managu, herbs. */
function greens({ x, y, scale = 1, leaf, stalk = "#5F8A32", curly = true }) {
  const dark = shade(leaf, 0.24);
  const blade = (rot, len, w) =>
    `<g transform="rotate(${rot})">
       <path d="M0 0 q${w} ${-len * 0.45} 0 ${-len} q${-w} ${len * 0.45} 0 ${len} z" fill="${rot % 2 === 0 ? leaf : dark}"/>
       <path d="M0 0 V${-len}" stroke="${shade(leaf, -0.3)}" stroke-width="4" opacity="0.55"/>
       ${curly ? `<path d="M0 ${-len * 0.6} q${w * 0.7} ${-len * 0.12} ${w * 0.2} ${-len * 0.3}" stroke="${shade(leaf, -0.2)}" stroke-width="3" fill="none" opacity="0.5"/>` : ""}
     </g>`;
  return `<g transform="translate(${x} ${y}) scale(${scale})">
      <path d="M-26 0 q26 90 0 190 q26 -20 52 0 q-26 -100 0 -190 z" fill="${stalk}"/>
      ${blade(-52, 250, 78)}
      ${blade(-24, 300, 88)}
      ${blade(0, 330, 92)}
      ${blade(24, 300, 88)}
      ${blade(52, 250, 78)}
      <path d="M-70 176 q70 34 140 0 q6 26 -14 34 q-56 20 -112 0 q-20 -8 -14 -34 z" fill="#C6873F"/>
    </g>`;
}

/** Woven / paper sack for flour, rice, maize and animal feed. */
function sack({ x, y, scale = 1, cloth, label, sub = "", accent = "#0F3D26" }) {
  return `<g transform="translate(${x} ${y}) scale(${scale})">
      <path d="M-150 -120 q34 -40 150 -40 q116 0 150 40 l24 320 q-174 34 -348 0 z" fill="${cloth}"/>
      <path d="M-150 -120 q34 -40 150 -40 q116 0 150 40 l24 320 q-174 34 -348 0 z" fill="url(#clothShade)"/>
      <path d="M-150 -120 q34 -40 150 -40 q116 0 150 40 q-150 42 -300 0 z" fill="${shade(cloth, 0.14)}"/>
      <path d="M-104 -152 q104 -34 208 0" stroke="${shade(cloth, 0.34)}" stroke-width="14" fill="none" stroke-linecap="round"/>
      <rect x="-118" y="16" width="236" height="132" rx="16" fill="#FFFDF4" opacity="0.95"/>
      <rect x="-118" y="16" width="236" height="34" rx="16" fill="${accent}"/>
      <text x="0" y="42" text-anchor="middle" font-family="Verdana,DejaVu Sans,sans-serif" font-size="21" font-weight="bold" fill="#FFFFFF">DOPEDUKA</text>
      <text x="0" y="98" text-anchor="middle" font-family="Verdana,DejaVu Sans,sans-serif" font-size="34" font-weight="bold" fill="#26331F">${label}</text>
      ${sub ? `<text x="0" y="130" text-anchor="middle" font-family="Verdana,DejaVu Sans,sans-serif" font-size="22" fill="#5C6B52">${sub}</text>` : ""}
    </g>`;
}

/** Tall bottle â€” cooking oil, juice, milk. */
function bottle({ x, y, scale = 1, liquid, cap = "#1F3D2B", label }) {
  return `<g transform="translate(${x} ${y}) scale(${scale})">
      <rect x="-34" y="-278" width="68" height="46" rx="10" fill="${cap}"/>
      <path d="M-30 -234 h60 l26 74 v260 a30 30 0 0 1 -30 30 h-52 a30 30 0 0 1 -30 -30 v-260 z" fill="#EDF2EC" opacity="0.9"/>
      <path d="M-46 -134 h92 v244 a24 24 0 0 1 -24 24 h-44 a24 24 0 0 1 -24 -24 z" fill="${liquid}"/>
      <path d="M-30 -234 h60 l26 74 v260 a30 30 0 0 1 -30 30 h-52 a30 30 0 0 1 -30 -30 v-260 z" fill="url(#glassSheen)"/>
      <rect x="-52" y="-40" width="104" height="104" rx="12" fill="#FFFDF4"/>
      <text x="0" y="24" text-anchor="middle" font-family="Verdana,DejaVu Sans,sans-serif" font-size="26" font-weight="bold" fill="#2C3A24">${label}</text>
    </g>`;
}

/** Round fruit or vegetable, drawn as a small cluster. */
function produce({ x, y, scale = 1, skin, leafy = true, count = 3 }) {
  const dark = shade(skin, 0.22);
  const spots = [
    { dx: -96, dy: 24, r: 88 },
    { dx: 78, dy: 40, r: 76 },
    { dx: -6, dy: -54, r: 100 },
  ].slice(0, count);
  return `<g transform="translate(${x} ${y}) scale(${scale})">
      ${spots
        .map(
          (s) => `<g transform="translate(${s.dx} ${s.dy})">
        <circle cx="0" cy="0" r="${s.r}" fill="${skin}"/>
        <path d="M0 ${-s.r} a${s.r} ${s.r} 0 0 1 ${s.r} ${s.r} a${s.r * 0.7} ${s.r} 0 0 0 -${s.r} -${s.r} z" fill="${dark}" opacity="0.35"/>
        <ellipse cx="${-s.r * 0.32}" cy="${-s.r * 0.4}" rx="${s.r * 0.24}" ry="${s.r * 0.16}" fill="#FFFFFF" opacity="0.45"/>
        ${leafy ? `<path d="M-6 ${-s.r + 4} q-34 -30 -4 -40 q22 -6 22 22 q26 -22 40 2 q-22 22 -50 20 z" fill="#4C8B36"/>` : ""}
      </g>`,
        )
        .join("\n      ")}
    </g>`;
}

/** Poultry drinker / feeder â€” the farm-input line. */
function drinker({ x, y, scale = 1, shell = "#E3453C", base = "#F4C542" }) {
  return `<g transform="translate(${x} ${y}) scale(${scale})">
      <path d="M-92 -220 q92 -44 184 0 l-26 210 h-132 z" fill="${shell}"/>
      <path d="M-92 -220 q92 -44 184 0 l-26 210 h-132 z" fill="url(#clothShade)"/>
      <rect x="-16" y="-286" width="32" height="70" rx="14" fill="${shade(shell, 0.28)}"/>
      <ellipse cx="0" cy="-10" rx="150" ry="46" fill="${base}"/>
      <ellipse cx="0" cy="-24" rx="150" ry="46" fill="${shade(base, -0.16)}"/>
      <ellipse cx="0" cy="-24" rx="104" ry="30" fill="${shade(base, 0.22)}"/>
      <ellipse cx="0" cy="-26" rx="86" ry="22" fill="#BFE3F5" opacity="0.8"/>
    </g>`;
}

/** Vacuum-packed dressed chicken / meat tray. */
function meatPack({ x, y, scale = 1, meat = "#F0C9A8" }) {
  return `<g transform="translate(${x} ${y}) scale(${scale})">
      <rect x="-210" y="-150" width="420" height="300" rx="34" fill="#F7F9F5"/>
      <rect x="-210" y="-150" width="420" height="300" rx="34" fill="url(#glassSheen)"/>
      <rect x="-186" y="-126" width="372" height="252" rx="26" fill="#E9EEE6"/>
      <ellipse cx="0" cy="10" rx="146" ry="104" fill="${meat}"/>
      <ellipse cx="0" cy="10" rx="146" ry="104" fill="url(#bodyShade)"/>
      <path d="M-96 -30 q96 -56 192 0 q-46 40 -96 40 q-50 0 -96 -40 z" fill="${shade(meat, -0.2)}" opacity="0.7"/>
      <path d="M-58 78 q58 26 116 0" stroke="${shade(meat, 0.2)}" stroke-width="10" fill="none" stroke-linecap="round"/>
      <rect x="-210" y="-150" width="420" height="52" rx="26" fill="#0F3D26"/>
      <text x="0" y="-114" text-anchor="middle" font-family="Verdana,DejaVu Sans,sans-serif" font-size="26" font-weight="bold" fill="#DFF3E4">FARM FRESH</text>
    </g>`;
}

// â”€â”€ Scenes â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

/** key â†’ artwork. Each returns the inner SVG for an 800Ã—800 canvas. */
const SCENES = {
  // â”€â”€ Chicks â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  "day-old-chicks": () =>
    ground(400, 664, 226, 32) +
    bird({ x: 300, y: 470, scale: 0.86, body: "#FBD858", legs: "#F0A62E" }) +
    bird({ x: 500, y: 520, scale: 1.0, body: "#F7CE3F", legs: "#E7942B" }) +
    bird({ x: 402, y: 356, scale: 0.62, body: "#FDE58A", legs: "#F0A62E" }),

  "kienyeji-chicks": () =>
    ground(400, 664, 226, 32) +
    bird({ x: 302, y: 476, scale: 0.84, body: "#C9A26B", legs: "#D98F2C" }) +
    bird({ x: 502, y: 520, scale: 1.0, body: "#B4834B", legs: "#D98F2C" }) +
    bird({ x: 400, y: 352, scale: 0.6, body: "#DDBE8C", legs: "#D98F2C" }),

  "broiler-chicks": () =>
    ground(400, 664, 226, 32) +
    bird({ x: 300, y: 470, scale: 0.86, body: "#FDF6E6", legs: "#EFA945" }) +
    bird({ x: 500, y: 520, scale: 1.0, body: "#F7EEDA", legs: "#EFA945" }) +
    bird({ x: 402, y: 356, scale: 0.62, body: "#FFFCF3", legs: "#EFA945" }),

  "growers": () =>
    ground(400, 666, 220, 30) +
    bird({ x: 330, y: 486, scale: 1.06, body: "#B4834B", legs: "#D98F2C" }) +
    bird({ x: 486, y: 420, scale: 0.9, body: "#C9A26B", legs: "#D98F2C" }),

  // â”€â”€ Chicken â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  "layer-hen": () =>
    ground(400, 668, 214, 30) +
    bird({ x: 386, y: 470, scale: 1.5, body: "#F2E6D2", comb: "#D64541", legs: "#E8A33C" }),

  "kienyeji-hen": () =>
    ground(400, 668, 214, 30) +
    bird({ x: 386, y: 470, scale: 1.5, body: "#8C5A33", comb: "#C6392F", legs: "#E0902C" }),

  "broiler": () =>
    ground(400, 668, 214, 30) +
    bird({ x: 386, y: 470, scale: 1.56, body: "#FAF6EE", comb: "#E05146", legs: "#EFA945" }),

  "cockerel": () =>
    ground(400, 668, 214, 30) +
    bird({ x: 386, y: 466, scale: 1.5, body: "#31527A", comb: "#D64541", legs: "#E8A33C" }),

  "dressed-chicken": () => ground(400, 640, 220, 30) + meatPack({ x: 400, y: 400, scale: 1.06 }),
  "dressed-kienyeji": () => ground(400, 640, 220, 30) + meatPack({ x: 400, y: 400, scale: 1.06, meat: "#E0B489" }),

  // â”€â”€ Ducks, turkeys, quail and rabbits â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  "duck": () => ground(400, 668, 214, 30) + waterfowl({ x: 380, y: 476, scale: 1.4, body: "#F6F3EA" }),
  "ducklings": () =>
    ground(400, 664, 226, 32) +
    waterfowl({ x: 306, y: 486, scale: 0.72, body: "#FBE07A" }) +
    waterfowl({ x: 492, y: 520, scale: 0.86, body: "#F8D65C" }),
  "muscovy-duck": () => ground(400, 668, 214, 30) + waterfowl({ x: 380, y: 476, scale: 1.4, body: "#3B3A38", bill: "#D45A55" }),
  "turkey": () => ground(400, 672, 220, 30) + turkey({ x: 372, y: 462, scale: 1.24 }),
  "turkey-poults": () =>
    ground(400, 666, 226, 32) +
    turkey({ x: 330, y: 500, scale: 0.62, body: "#7A6252", fan: "#9A8272" }) +
    turkey({ x: 500, y: 452, scale: 0.72, body: "#6B5648", fan: "#8B7364" }),
  "quail": () =>
    ground(400, 666, 210, 28) +
    bird({ x: 330, y: 506, scale: 0.72, body: "#A98A63", legs: "#C98F4A" }) +
    bird({ x: 486, y: 460, scale: 0.82, body: "#8E7150", legs: "#C98F4A" }),
  "rabbit": () => ground(400, 664, 200, 28) + rabbit({ x: 384, y: 478, scale: 1.28 }),

  // â”€â”€ Eggs â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  "egg-tray": () => ground(400, 656, 226, 32) + eggTray({ x: 400, y: 520, scale: 1.0, rows: 2, cols: 5 }),
  "egg-tray-white": () =>
    ground(400, 656, 226, 32) + eggTray({ x: 400, y: 520, scale: 1.0, rows: 2, cols: 5, shell: "#FAF6EE" }),
  "egg-crate": () =>
    ground(400, 668, 236, 32) +
    eggTray({ x: 400, y: 560, scale: 0.84, rows: 2, cols: 5 }) +
    eggTray({ x: 400, y: 388, scale: 0.84, rows: 2, cols: 5, shell: "#E9D9BC" }),
  "fertilised-eggs": () =>
    ground(400, 656, 226, 32) + eggTray({ x: 400, y: 520, scale: 1.0, rows: 2, cols: 5, shell: "#E6D2AE" }),
  "quail-eggs": () =>
    ground(400, 656, 220, 30) + eggTray({ x: 400, y: 520, scale: 0.86, rows: 2, cols: 5, shell: "#DCC79C" }),

  // â”€â”€ Goats â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  "goat": () => ground(400, 674, 236, 30) + ruminant({ x: 330, y: 452, scale: 1.02, coat: "#B58C5A", horns: "#8A7048" }),
  "dairy-goat": () => ground(400, 674, 236, 30) + ruminant({ x: 330, y: 452, scale: 1.02, coat: "#E8E2D6", face: "#D8CFBE", horns: "#A08A62" }),
  "goat-kid": () =>
    ground(400, 670, 214, 28) +
    ruminant({ x: 350, y: 500, scale: 0.68, coat: "#C99B66", horns: "#96794E" }),
  "billy-goat": () => ground(400, 674, 240, 30) + ruminant({ x: 326, y: 448, scale: 1.12, coat: "#5E4632", face: "#6E543C", horns: "#8A7048" }),
  "goat-meat": () => ground(400, 640, 220, 30) + meatPack({ x: 400, y: 400, scale: 1.06, meat: "#D98F7E" }),

  // â”€â”€ Sheep â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  "sheep": () => ground(400, 674, 236, 30) + ruminant({ x: 330, y: 452, scale: 1.02, coat: "#F2EFE6", face: "#CDBBA4", fleece: true, ears: "side" }),
  "ewe": () => ground(400, 674, 236, 30) + ruminant({ x: 330, y: 452, scale: 1.02, coat: "#EDE7DA", face: "#3E3A34", fleece: true, ears: "side" }),
  "ram": () => ground(400, 674, 240, 30) + ruminant({ x: 326, y: 448, scale: 1.12, coat: "#E4DCCB", face: "#4A423A", fleece: true, horns: "#9A8460", ears: "side" }),
  "lamb": () =>
    ground(400, 670, 214, 28) +
    ruminant({ x: 350, y: 500, scale: 0.68, coat: "#FAF7F0", face: "#D2C4AE", fleece: true, ears: "side" }),
  "mutton": () => ground(400, 640, 220, 30) + meatPack({ x: 400, y: 400, scale: 1.06, meat: "#CE8477" }),

  // â”€â”€ Feeds â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  "chick-mash": () => ground(400, 668, 208, 30) + sack({ x: 400, y: 400, scale: 1.0, cloth: "#E3D2A6", label: "CHICK MASH", sub: "0 â€“ 8 weeks", accent: "#8A5A16" }),
  "growers-mash": () => ground(400, 668, 208, 30) + sack({ x: 400, y: 400, scale: 1.0, cloth: "#DED0AE", label: "GROWERS", sub: "8 â€“ 18 weeks", accent: "#8A5A16" }),
  "layers-mash": () => ground(400, 668, 208, 30) + sack({ x: 400, y: 400, scale: 1.0, cloth: "#D9C68F", label: "LAYERS MASH", sub: "18 weeks +", accent: "#8A5A16" }),
  "broiler-feed": () => ground(400, 668, 208, 30) + sack({ x: 400, y: 400, scale: 1.0, cloth: "#E6D9B8", label: "BROILER", sub: "Finisher", accent: "#8A5A16" }),
  "dairy-meal": () => ground(400, 668, 208, 30) + sack({ x: 400, y: 400, scale: 1.0, cloth: "#CFE0C4", label: "DAIRY MEAL", sub: "Goats & sheep", accent: "#1F5E33" }),
  "hay": () => ground(400, 664, 214, 28) + hayBale({ x: 400, y: 460, scale: 1.0 }),
  "lucerne": () => ground(400, 664, 214, 28) + hayBale({ x: 400, y: 460, scale: 1.0, straw: "#8FA84C" }),
  "mineral-lick": () => ground(400, 660, 190, 26) + lickBlock({ x: 400, y: 470, scale: 0.94 }),

  // â”€â”€ Farm inputs â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  "drinker": () => ground(400, 664, 190, 28) + drinker({ x: 400, y: 470, scale: 1.0 }),
  "feeder": () => ground(400, 664, 190, 28) + drinker({ x: 400, y: 470, scale: 1.0, shell: "#3D7FB8", base: "#E4E7DF" }),
};

function buildSvg(key, inner) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" width="800" height="800" role="img" aria-label="${key} illustration">
  <defs>
    <radialGradient id="bg" cx="0.5" cy="0.42" r="0.72">
      <stop offset="0%" stop-color="#FFFFFF"/>
      <stop offset="70%" stop-color="#F2F8F1"/>
      <stop offset="100%" stop-color="#DFEFE1"/>
    </radialGradient>
    <linearGradient id="bodyShade" x1="0" y1="0" x2="0.4" y2="1">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.30"/>
      <stop offset="55%" stop-color="#FFFFFF" stop-opacity="0"/>
      <stop offset="100%" stop-color="#0F3D26" stop-opacity="0.20"/>
    </linearGradient>
    <linearGradient id="glassSheen" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.55"/>
      <stop offset="38%" stop-color="#FFFFFF" stop-opacity="0.10"/>
      <stop offset="100%" stop-color="#0F3D26" stop-opacity="0.10"/>
    </linearGradient>
    <linearGradient id="clothShade" x1="0" y1="0" x2="1" y2="0.6">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.28"/>
      <stop offset="60%" stop-color="#FFFFFF" stop-opacity="0"/>
      <stop offset="100%" stop-color="#0F3D26" stop-opacity="0.18"/>
    </linearGradient>
  </defs>

  <rect width="800" height="800" fill="url(#bg)"/>
  ${inner}
</svg>
`;
}

function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const keys = Object.keys(SCENES);
  for (const key of keys) {
    fs.writeFileSync(path.join(OUT_DIR, `${key}.svg`), buildSvg(key, SCENES[key]()), "utf-8");
  }
  console.log(`Drew ${keys.length} product illustrations into public/products/agri/`);
}

main();

