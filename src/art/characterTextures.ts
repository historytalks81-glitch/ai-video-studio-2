import * as THREE from "three";

const texCache = new Map<string, THREE.CanvasTexture>();

function makeCanvas(size = 1024): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d")!;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  return [c, ctx];
}

function toTexture(key: string, builder: () => HTMLCanvasElement): THREE.CanvasTexture {
  const existing = texCache.get(key);
  if (existing) return existing;
  const canvas = builder();
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  texCache.set(key, tex);
  return tex;
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

const INK = "#101218";

// =========================================================================
// THOR — Exact reference proportions (wide rounded head, parted blonde hair,
// 6 metallic silver chest discs, crimson cape, articulated arms/legs)
// =========================================================================
export function getThorHeadTex(expr: "determined" | "fierce" | "solemn"): THREE.CanvasTexture {
  return toTexture(`thor-head-${expr}`, () => {
    const [c, ctx] = makeCanvas(1024);

    // Wide rounded-rectangle head capsule (matching reference)
    roundRectPath(ctx, 192, 236, 640, 540, 210);
    const skin = ctx.createLinearGradient(210, 240, 810, 760);
    skin.addColorStop(0.0, "#f9e7d4");
    skin.addColorStop(0.62, "#f0cfb0");
    skin.addColorStop(1.0, "#d2a27c");
    ctx.fillStyle = skin;
    ctx.fill();

    // Subtle warm cheek/jaw ambient shading & light blonde stubble
    ctx.save();
    roundRectPath(ctx, 192, 236, 640, 540, 210);
    ctx.clip();
    ctx.fillStyle = "rgba(182, 132, 74, 0.24)";
    ctx.beginPath();
    ctx.ellipse(512, 745, 305, 165, 0, 0, Math.PI * 2);
    ctx.fill();
    // Side rim highlight on left edge
    ctx.fillStyle = "rgba(255, 245, 224, 0.35)";
    ctx.fillRect(192, 236, 48, 540);
    ctx.restore();

    roundRectPath(ctx, 192, 236, 640, 540, 210);
    ctx.lineWidth = 28;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Blonde parted helmet-style hair with forehead notch + side wisps
    ctx.beginPath();
    ctx.moveTo(164, 542);
    ctx.quadraticCurveTo(148, 224, 496, 178);
    ctx.quadraticCurveTo(856, 192, 854, 520);
    ctx.quadraticCurveTo(816, 492, 792, 468);
    ctx.quadraticCurveTo(758, 360, 668, 326);
    ctx.lineTo(548, 384); // triangular parting dip
    ctx.lineTo(486, 316);
    ctx.quadraticCurveTo(356, 336, 266, 444);
    ctx.quadraticCurveTo(212, 500, 164, 542);
    ctx.closePath();
    const hair = ctx.createLinearGradient(180, 175, 830, 510);
    hair.addColorStop(0.0, "#f5df86");
    hair.addColorStop(0.55, "#e2c05c");
    hair.addColorStop(1.0, "#b58b32");
    ctx.fillStyle = hair;
    ctx.fill();
    ctx.lineWidth = 26;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Subtle internal hair strand lines
    ctx.strokeStyle = "#9d7624";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(492, 316);
    ctx.quadraticCurveTo(568, 235, 686, 248);
    ctx.moveTo(474, 320);
    ctx.quadraticCurveTo(368, 240, 266, 286);
    ctx.stroke();

    // Eyes
    if (expr === "fierce") {
      // Glowing cyan-white lightning god eyes
      ctx.save();
      ctx.shadowColor = "#55eeff";
      ctx.shadowBlur = 42;
      ctx.fillStyle = "#e8fdff";
      ctx.beginPath();
      ctx.ellipse(416, 534, 30, 22, 0.12, 0, Math.PI * 2);
      ctx.ellipse(618, 534, 30, 22, -0.12, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.lineWidth = 10;
      ctx.strokeStyle = "#33d6ff";
      ctx.beginPath();
      ctx.ellipse(416, 534, 30, 22, 0.12, 0, Math.PI * 2);
      ctx.ellipse(618, 534, 30, 22, -0.12, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(418, 534, 21, 0, Math.PI * 2);
      ctx.arc(616, 534, 21, 0, Math.PI * 2);
      ctx.fill();
      // Subtle specular pinprick
      ctx.fillStyle = "rgba(255,255,255,0.65)";
      ctx.beginPath();
      ctx.arc(412, 526, 6, 0, Math.PI * 2);
      ctx.arc(610, 526, 6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Thick expressive brows
    ctx.strokeStyle = "#2b2015";
    ctx.lineWidth = 24;
    ctx.beginPath();
    if (expr === "solemn") {
      ctx.moveTo(362, 488);
      ctx.lineTo(462, 472);
      ctx.moveTo(672, 488);
      ctx.lineTo(572, 472);
    } else {
      ctx.moveTo(366, 464);
      ctx.lineTo(468, 496);
      ctx.moveTo(668, 464);
      ctx.lineTo(566, 496);
    }
    ctx.stroke();

    // Mouth
    ctx.strokeStyle = INK;
    ctx.lineWidth = 20;
    if (expr === "fierce") {
      roundRectPath(ctx, 434, 620, 166, 62, 22);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
      ctx.stroke();
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(444, 651);
      ctx.lineTo(590, 651);
      ctx.stroke();
    } else if (expr === "solemn") {
      ctx.beginPath();
      ctx.moveTo(464, 648);
      ctx.quadraticCurveTo(516, 634, 568, 652);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(462, 646);
      ctx.lineTo(570, 646);
      ctx.stroke();
    }
    return c;
  });
}

export function getThorBodyTex(): THREE.CanvasTexture {
  return toTexture("thor-body", () => {
    const [c, ctx] = makeCanvas(1024);

    // Flowing crimson cape tucked behind torso
    ctx.beginPath();
    ctx.moveTo(272, 165);
    ctx.lineTo(752, 165);
    ctx.lineTo(845, 795);
    ctx.quadraticCurveTo(660, 865, 512, 835);
    ctx.quadraticCurveTo(340, 875, 178, 790);
    ctx.closePath();
    const cape = ctx.createLinearGradient(200, 180, 820, 820);
    cape.addColorStop(0.0, "#c2242c");
    cape.addColorStop(0.65, "#931820");
    cape.addColorStop(1.0, "#620e15");
    ctx.fillStyle = cape;
    ctx.fill();
    ctx.lineWidth = 26;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Cape fold shadow lines
    ctx.strokeStyle = "rgba(40, 5, 10, 0.45)";
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(310, 240);
    ctx.lineTo(255, 760);
    ctx.moveTo(715, 240);
    ctx.lineTo(775, 760);
    ctx.stroke();

    // Navy-black armored torso capsule
    roundRectPath(ctx, 278, 128, 468, 595, 185);
    const armor = ctx.createLinearGradient(280, 140, 740, 700);
    armor.addColorStop(0.0, "#2f3750");
    armor.addColorStop(0.55, "#1d2235");
    armor.addColorStop(1.0, "#121523");
    ctx.fillStyle = armor;
    ctx.fill();

    // Internal armor seams & metallic belt inside clip
    ctx.save();
    roundRectPath(ctx, 278, 128, 468, 595, 185);
    ctx.clip();

    // Subtle chest rib seams
    ctx.strokeStyle = "#485474";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(512, 150);
    ctx.lineTo(512, 600);
    ctx.moveTo(285, 345);
    ctx.quadraticCurveTo(512, 385, 740, 345);
    ctx.moveTo(285, 480);
    ctx.quadraticCurveTo(512, 515, 740, 480);
    ctx.stroke();

    // Tactical belt band
    ctx.fillStyle = "#2b3248";
    ctx.fillRect(270, 598, 485, 68);
    ctx.lineWidth = 16;
    ctx.strokeStyle = INK;
    ctx.strokeRect(270, 598, 485, 68);
    // Silver belt buckle plates
    ctx.fillStyle = "#cbd5e1";
    roundRectPath(ctx, 462, 606, 100, 52, 12);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    roundRectPath(ctx, 278, 128, 468, 595, 185);
    ctx.lineWidth = 28;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Iconic 6 metallic silver circular discs (2x3) with specular bevel
    const discs = [
      [414, 280], [610, 280],
      [422, 412], [602, 412],
      [432, 536], [592, 536],
    ];
    discs.forEach(([x, y]) => {
      const dg = ctx.createRadialGradient(x - 14, y - 14, 6, x, y, 48);
      dg.addColorStop(0.0, "#f8fafc");
      dg.addColorStop(0.55, "#cbd5e1");
      dg.addColorStop(1.0, "#64748b");
      ctx.beginPath();
      ctx.arc(x, y, 46, 0, Math.PI * 2);
      ctx.fillStyle = dg;
      ctx.fill();
      ctx.lineWidth = 16;
      ctx.strokeStyle = INK;
      ctx.stroke();
    });

    // Stick legs with slight knee bend + flat boots
    ctx.strokeStyle = INK;
    ctx.lineWidth = 38;
    ctx.beginPath();
    ctx.moveTo(418, 720);
    ctx.lineTo(400, 845);
    ctx.lineTo(406, 946);
    ctx.lineTo(334, 956);
    ctx.moveTo(606, 720);
    ctx.lineTo(626, 845);
    ctx.lineTo(620, 946);
    ctx.lineTo(692, 956);
    ctx.stroke();

    return c;
  });
}

export function getThorArmTex(): THREE.CanvasTexture {
  return toTexture("thor-arm", () => {
    const [c, ctx] = makeCanvas(512);
    // Upper + forearm segmented cylinder
    ctx.strokeStyle = INK;
    ctx.lineWidth = 62;
    ctx.beginPath();
    ctx.moveTo(110, 120);
    ctx.lineTo(255, 255);
    ctx.lineTo(392, 345);
    ctx.stroke();

    ctx.strokeStyle = "#2b3248";
    ctx.lineWidth = 36;
    ctx.beginPath();
    ctx.moveTo(110, 120);
    ctx.lineTo(255, 255);
    ctx.lineTo(392, 345);
    ctx.stroke();

    // Metallic wrist bracer
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 38;
    ctx.beginPath();
    ctx.moveTo(338, 308);
    ctx.lineTo(382, 338);
    ctx.stroke();

    // Pale cartoon fist/hand gripping handle
    ctx.beginPath();
    ctx.arc(412, 356, 36, 0, Math.PI * 2);
    ctx.fillStyle = "#f2d2b3";
    ctx.fill();
    ctx.lineWidth = 14;
    ctx.strokeStyle = INK;
    ctx.stroke();
    return c;
  });
}

export function getStormbreakerTex(): THREE.CanvasTexture {
  return toTexture("stormbreaker", () => {
    const [c, ctx] = makeCanvas(1024);

    // Gnarled twisted Groot wooden handle
    ctx.strokeStyle = INK;
    ctx.lineWidth = 86;
    ctx.beginPath();
    ctx.moveTo(275, 920);
    ctx.bezierCurveTo(360, 720, 440, 560, 610, 235);
    ctx.stroke();

    const wood = ctx.createLinearGradient(260, 900, 630, 230);
    wood.addColorStop(0.0, "#5c361d");
    wood.addColorStop(0.5, "#875330");
    wood.addColorStop(1.0, "#6e4225");
    ctx.strokeStyle = wood;
    ctx.lineWidth = 50;
    ctx.beginPath();
    ctx.moveTo(275, 920);
    ctx.bezierCurveTo(360, 720, 440, 560, 610, 235);
    ctx.stroke();

    // Twisted root texture grooves
    ctx.strokeStyle = "#3f2210";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(300, 875);
    ctx.quadraticCurveTo(395, 675, 455, 550);
    ctx.moveTo(435, 595);
    ctx.quadraticCurveTo(510, 440, 585, 290);
    ctx.stroke();

    // Faceted Uru-metal axe blade + hammer poll
    ctx.save();
    ctx.translate(580, 295);
    ctx.rotate(0.46);

    // Axe blade (right) + hammer poll (left)
    ctx.beginPath();
    ctx.moveTo(-45, -88);
    ctx.lineTo(180, -210);
    ctx.quadraticCurveTo(285, -80, 282, 0);
    ctx.quadraticCurveTo(285, 85, 175, 215);
    ctx.lineTo(-48, 88);
    ctx.lineTo(-195, 108);
    ctx.lineTo(-225, 68);
    ctx.lineTo(-225, -68);
    ctx.lineTo(-195, -108);
    ctx.closePath();

    const steel = ctx.createLinearGradient(-220, -190, 280, 200);
    steel.addColorStop(0.0, "#475569");
    steel.addColorStop(0.42, "#7c8ea4");
    steel.addColorStop(0.75, "#cbd5e1");
    steel.addColorStop(1.0, "#f1f5f9");
    ctx.fillStyle = steel;
    ctx.fill();
    ctx.lineWidth = 26;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Razor edge bevel highlight
    ctx.strokeStyle = "#e0f7ff";
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.moveTo(174, -182);
    ctx.quadraticCurveTo(256, 0, 170, 188);
    ctx.stroke();

    // Forged bevel facets on poll & neck
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(-55, -80);
    ctx.lineTo(-55, 80);
    ctx.moveTo(-188, -94);
    ctx.lineTo(-140, -52);
    ctx.lineTo(-140, 52);
    ctx.lineTo(-188, 94);
    ctx.stroke();

    // Braided Groot vine straps wrapping the metal collar
    ctx.strokeStyle = INK;
    ctx.lineWidth = 44;
    ctx.beginPath();
    ctx.moveTo(-78, -98);
    ctx.lineTo(68, 96);
    ctx.moveTo(64, -96);
    ctx.lineTo(-76, 98);
    ctx.stroke();
    ctx.strokeStyle = "#8a5632";
    ctx.lineWidth = 24;
    ctx.beginPath();
    ctx.moveTo(-78, -98);
    ctx.lineTo(68, 96);
    ctx.moveTo(64, -96);
    ctx.lineTo(-76, 98);
    ctx.stroke();

    ctx.restore();
    return c;
  });
}

// =========================================================================
// THANOS — Exact reference design (purple wide rounded head, gold flat-rim
// helmet with nose crest, 4 vertical chin grooves, layered gold chestplate)
// =========================================================================
export function getThanosHeadTex(expr: "smug" | "shocked" | "defeated"): THREE.CanvasTexture {
  return toTexture(`thanos-head-${expr}`, () => {
    const [c, ctx] = makeCanvas(1024);

    // Massive purple rounded-rectangle head
    roundRectPath(ctx, 138, 200, 748, 608, 245);
    const skin = ctx.createLinearGradient(150, 210, 860, 790);
    skin.addColorStop(0.0, "#a76ec4");
    skin.addColorStop(0.58, "#864ca6");
    skin.addColorStop(1.0, "#53286e");
    ctx.fillStyle = skin;
    ctx.fill();

    // Helmet inside clip (exact reference flat forehead rim + vertical nose crest)
    ctx.save();
    roundRectPath(ctx, 138, 200, 748, 608, 245);
    ctx.clip();

    // Golden dome
    ctx.beginPath();
    ctx.moveTo(100, 398);
    ctx.quadraticCurveTo(512, 344, 924, 398);
    ctx.lineTo(924, 150);
    ctx.lineTo(100, 150);
    ctx.closePath();
    const gold = ctx.createLinearGradient(160, 190, 860, 410);
    gold.addColorStop(0.0, "#fae07a");
    gold.addColorStop(0.55, "#dfb53e");
    gold.addColorStop(1.0, "#99721b");
    ctx.fillStyle = gold;
    ctx.fill();
    ctx.lineWidth = 24;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Geometric engraved lines on helmet
    ctx.strokeStyle = "#8a6616";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(310, 200);
    ctx.lineTo(330, 376);
    ctx.moveTo(714, 200);
    ctx.lineTo(694, 376);
    ctx.stroke();

    // Center golden nose bridge crest
    ctx.beginPath();
    ctx.moveTo(466, 196);
    ctx.lineTo(558, 196);
    ctx.lineTo(536, 424);
    ctx.lineTo(488, 424);
    ctx.closePath();
    ctx.fillStyle = "#eec852";
    ctx.fill();
    ctx.lineWidth = 22;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Subtle cheek highlight on left
    ctx.fillStyle = "rgba(220, 175, 255, 0.22)";
    ctx.fillRect(138, 398, 52, 410);
    ctx.restore();

    // Crisp outer outline
    roundRectPath(ctx, 138, 200, 748, 608, 245);
    ctx.lineWidth = 28;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Signature 4 vertical chin grooves
    ctx.strokeStyle = "#311644";
    ctx.lineWidth = 14;
    [452, 492, 532, 572].forEach((x) => {
      ctx.beginPath();
      ctx.moveTo(x, 692);
      ctx.lineTo(x, 782);
      ctx.stroke();
    });

    // Facial expressions
    if (expr === "shocked") {
      // Wide cartoon white shock eyes + shrinking pupils + open gasp mouth
      [396, 628].forEach((x) => {
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.ellipse(x, 512, 58, 68, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = 20;
        ctx.strokeStyle = INK;
        ctx.stroke();
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.arc(x - 6, 518, 18, 0, Math.PI * 2);
        ctx.fill();
      });
      // High alarmed brows
      ctx.strokeStyle = INK;
      ctx.lineWidth = 22;
      ctx.beginPath();
      ctx.moveTo(334, 434);
      ctx.quadraticCurveTo(396, 404, 446, 434);
      ctx.moveTo(578, 434);
      ctx.quadraticCurveTo(628, 404, 690, 434);
      ctx.stroke();
      // Open gasp mouth
      ctx.fillStyle = "#260f35";
      ctx.beginPath();
      ctx.ellipse(512, 632, 58, 42, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 20;
      ctx.strokeStyle = INK;
      ctx.stroke();
    } else if (expr === "defeated") {
      // Closed X/slit eyes
      ctx.strokeStyle = INK;
      ctx.lineWidth = 22;
      ctx.beginPath();
      ctx.moveTo(360, 516);
      ctx.quadraticCurveTo(400, 538, 442, 516);
      ctx.moveTo(582, 516);
      ctx.quadraticCurveTo(624, 538, 664, 516);
      ctx.moveTo(452, 632);
      ctx.quadraticCurveTo(512, 616, 572, 636);
      ctx.stroke();
    } else {
      // Smug confident scowl
      ctx.strokeStyle = INK;
      ctx.lineWidth = 24;
      ctx.beginPath();
      ctx.moveTo(338, 476);
      ctx.lineTo(458, 504);
      ctx.moveTo(686, 476);
      ctx.lineTo(566, 504);
      ctx.stroke();

      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(406, 536, 20, 0, Math.PI * 2);
      ctx.arc(618, 536, 20, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(444, 632);
      ctx.quadraticCurveTo(512, 608, 584, 636);
      ctx.stroke();
    }
    return c;
  });
}

export function getThanosBodyTex(): THREE.CanvasTexture {
  return toTexture("thanos-body", () => {
    const [c, ctx] = makeCanvas(1024);

    // Broad armored capsule torso
    roundRectPath(ctx, 214, 90, 596, 640, 210);
    ctx.fillStyle = "#2a2052";
    ctx.fill();

    ctx.save();
    roundRectPath(ctx, 214, 90, 596, 640, 210);
    ctx.clip();

    // Layered gold chestplate armor (exact reference yellow-gold blocks)
    const gold = ctx.createLinearGradient(220, 95, 800, 560);
    gold.addColorStop(0.0, "#f5d464");
    gold.addColorStop(0.55, "#d8af38");
    gold.addColorStop(1.0, "#99721b");
    ctx.fillStyle = gold;
    ctx.fillRect(200, 90, 624, 388);

    // Deep purple V-neck collar cutout
    ctx.fillStyle = "#2b2054";
    ctx.beginPath();
    ctx.moveTo(392, 85);
    ctx.lineTo(632, 85);
    ctx.lineTo(512, 275);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 20;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Segmented horizontal armor plate seams
    ctx.strokeStyle = INK;
    ctx.lineWidth = 16;
    ctx.beginPath();
    ctx.moveTo(210, 315);
    ctx.lineTo(815, 315);
    ctx.moveTo(210, 476);
    ctx.lineTo(815, 476);
    ctx.moveTo(512, 275);
    ctx.lineTo(512, 476);
    ctx.stroke();

    // Heavy gold waist belt + central buckle
    ctx.fillStyle = "#dfb53e";
    ctx.fillRect(200, 526, 624, 92);
    ctx.strokeRect(200, 526, 624, 92);
    roundRectPath(ctx, 448, 534, 128, 76, 14);
    ctx.fillStyle = "#fae07a";
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    roundRectPath(ctx, 214, 90, 596, 640, 210);
    ctx.lineWidth = 28;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Sturdy dark legs + armored gold-trimmed boots
    ctx.strokeStyle = INK;
    ctx.lineWidth = 46;
    ctx.beginPath();
    ctx.moveTo(392, 728);
    ctx.lineTo(378, 940);
    ctx.lineTo(304, 950);
    ctx.moveTo(632, 728);
    ctx.lineTo(646, 940);
    ctx.lineTo(720, 950);
    ctx.stroke();

    return c;
  });
}

export function getThanosArmTex(): THREE.CanvasTexture {
  return toTexture("thanos-arm", () => {
    const [c, ctx] = makeCanvas(512);
    // Thick armored purple-and-gold limb
    ctx.strokeStyle = INK;
    ctx.lineWidth = 76;
    ctx.beginPath();
    ctx.moveTo(96, 118);
    ctx.lineTo(256, 250);
    ctx.lineTo(410, 315);
    ctx.stroke();

    ctx.strokeStyle = "#8a50a8";
    ctx.lineWidth = 48;
    ctx.beginPath();
    ctx.moveTo(96, 118);
    ctx.lineTo(256, 250);
    ctx.lineTo(410, 315);
    ctx.stroke();

    // Gold bicep & forearm armor bands
    ctx.strokeStyle = "#e2ba42";
    ctx.lineWidth = 52;
    ctx.beginPath();
    ctx.moveTo(132, 148);
    ctx.lineTo(205, 208);
    ctx.moveTo(305, 270);
    ctx.lineTo(375, 300);
    ctx.stroke();
    return c;
  });
}

// =========================================================================
// INFINITY GAUNTLET — Exact match to reference close-up (segmented gold plates,
// ribbed wrist cuff, 6 glowing faceted Infinity Stones in gold bezels)
// =========================================================================
export function getInfinityGauntletTex(): THREE.CanvasTexture {
  return toTexture("infinity-gauntlet", () => {
    const [c, ctx] = makeCanvas(1024);

    const goldGrad = ctx.createLinearGradient(140, 260, 880, 760);
    goldGrad.addColorStop(0.0, "#fce280");
    goldGrad.addColorStop(0.48, "#dfb33c");
    goldGrad.addColorStop(1.0, "#976d18");

    // 4 Articulated fingers with knuckle creases
    const fingers = [
      [585, 290, 265, 86],
      [615, 392, 290, 88],
      [602, 496, 272, 86],
      [556, 598, 224, 80],
    ];
    fingers.forEach(([x, y, w, h]) => {
      roundRectPath(ctx, x, y, w, h, 38);
      ctx.fillStyle = goldGrad;
      ctx.fill();
      ctx.lineWidth = 22;
      ctx.strokeStyle = INK;
      ctx.stroke();
      // Knuckle joint lines
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.moveTo(x + w * 0.48, y + 8);
      ctx.lineTo(x + w * 0.48, y + h - 8);
      ctx.moveTo(x + w * 0.74, y + 10);
      ctx.lineTo(x + w * 0.74, y + h - 10);
      ctx.stroke();
    });

    // Ribbed gauntlet forearm cuff + main back-of-hand plate
    roundRectPath(ctx, 132, 294, 526, 404, 84);
    ctx.fillStyle = goldGrad;
    ctx.fill();
    ctx.lineWidth = 26;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Decorative gold cuff trim & armor paneling
    ctx.strokeStyle = INK;
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.moveTo(252, 296);
    ctx.lineTo(252, 696);
    ctx.moveTo(318, 296);
    ctx.lineTo(318, 696);
    ctx.stroke();
    ctx.strokeStyle = "#825b11";
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(340, 380);
    ctx.lineTo(548, 380);
    ctx.moveTo(340, 612);
    ctx.lineTo(548, 612);
    ctx.stroke();

    // Articulated thumb
    ctx.save();
    ctx.translate(456, 680);
    ctx.rotate(0.42);
    roundRectPath(ctx, -30, -45, 250, 96, 44);
    ctx.fillStyle = goldGrad;
    ctx.fill();
    ctx.lineWidth = 24;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.restore();

    // 6 Glowing Infinity Stones in crisp gold bezels (high-luminance cores trigger Bloom!)
    const stones: Array<[number, number, number, string, string]> = [
      [584, 344, 30, "#c084fc", "#f5d0fe"], // Power (Purple)
      [592, 442, 30, "#38bdf8", "#e0f2fe"], // Space (Blue)
      [582, 540, 30, "#f87171", "#fee2e2"], // Reality (Red)
      [554, 634, 28, "#fb923c", "#ffedd5"], // Soul (Orange)
      [518, 720, 28, "#4ade80", "#dcfce7"], // Time (Green on thumb)
      [446, 496, 52, "#facc15", "#fef9c3"], // Mind (Large center Yellow)
    ];
    stones.forEach(([x, y, r, outerCol, coreCol], idx) => {
      // Gold bezel ring
      ctx.beginPath();
      if (idx === 5) {
        // Faceted pentagon Mind Stone bezel
        for (let k = 0; k < 5; k++) {
          const a = -Math.PI / 2 + (k * Math.PI * 2) / 5;
          const px = x + Math.cos(a) * (r + 14);
          const py = y + Math.sin(a) * (r + 14);
          k === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
        }
        ctx.closePath();
      } else {
        ctx.ellipse(x, y, r * 1.22, r * 0.96, 0, 0, Math.PI * 2);
      }
      ctx.fillStyle = "#b58822";
      ctx.fill();
      ctx.lineWidth = 14;
      ctx.strokeStyle = INK;
      ctx.stroke();

      // Radiant stone gem
      ctx.save();
      ctx.shadowColor = outerCol;
      ctx.shadowBlur = 45;
      const sg = ctx.createRadialGradient(x - r * 0.2, y - r * 0.2, 4, x, y, r * 1.1);
      sg.addColorStop(0.0, "#ffffff");
      sg.addColorStop(0.45, coreCol);
      sg.addColorStop(1.0, outerCol);
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.ellipse(x, y, r * 0.98, r * 0.78, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    return c;
  });
}

// =========================================================================
// BACKGROUND WAKANDA ALLIES (Shot 4: "and nobody turns to dust.")
// =========================================================================
export function getBlackPantherTex(): THREE.CanvasTexture {
  return toTexture("black-panther", () => {
    const [c, ctx] = makeCanvas(1024);
    // Body capsule
    roundRectPath(ctx, 326, 445, 372, 395, 145);
    ctx.fillStyle = "#1c1e2a";
    ctx.fill();
    ctx.lineWidth = 24;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Subtle purple kinetic suit lines + silver fang necklace
    ctx.strokeStyle = "#8b5cf6";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(395, 580);
    ctx.lineTo(512, 635);
    ctx.lineTo(629, 580);
    ctx.stroke();

    // Silver claw necklace
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(512, 465, 118, 0.35, Math.PI - 0.35);
    ctx.stroke();

    // Stick legs
    ctx.strokeStyle = INK;
    ctx.lineWidth = 34;
    ctx.beginPath();
    ctx.moveTo(435, 838);
    ctx.lineTo(426, 976);
    ctx.lineTo(374, 982);
    ctx.moveTo(589, 838);
    ctx.lineTo(598, 976);
    ctx.lineTo(650, 982);
    ctx.stroke();

    // Cat-eared Vibranium cowl head
    ctx.beginPath();
    ctx.moveTo(344, 215);
    ctx.lineTo(356, 85);
    ctx.lineTo(448, 165);
    ctx.lineTo(576, 165);
    ctx.lineTo(668, 85);
    ctx.lineTo(680, 215);
    ctx.closePath();
    ctx.fillStyle = "#1a1c28";
    ctx.fill();
    ctx.lineWidth = 24;
    ctx.strokeStyle = INK;
    ctx.stroke();

    roundRectPath(ctx, 314, 152, 396, 324, 150);
    ctx.fillStyle = "#222534";
    ctx.fill();
    ctx.stroke();

    // Sharp white glowing cowl eye slits
    ctx.fillStyle = "#f1f5f9";
    ctx.beginPath();
    ctx.moveTo(394, 304);
    ctx.lineTo(474, 324);
    ctx.lineTo(408, 336);
    ctx.closePath();
    ctx.moveTo(630, 304);
    ctx.lineTo(550, 324);
    ctx.lineTo(616, 336);
    ctx.closePath();
    ctx.fill();
    return c;
  });
}

export function getCaptainTex(): THREE.CanvasTexture {
  return toTexture("captain-ally", () => {
    const [c, ctx] = makeCanvas(1024);
    // Dark navy tactical torso
    roundRectPath(ctx, 322, 448, 380, 392, 145);
    ctx.fillStyle = "#1f3254";
    ctx.fill();
    ctx.save();
    roundRectPath(ctx, 322, 448, 380, 392, 145);
    ctx.clip();
    // Subtle weathered stripes
    ctx.fillStyle = "#9c2832";
    ctx.fillRect(390, 650, 48, 130);
    ctx.fillRect(586, 650, 48, 130);
    ctx.fillStyle = "#cbd5e1";
    ctx.fillRect(466, 650, 92, 130);
    ctx.restore();
    roundRectPath(ctx, 322, 448, 380, 392, 145);
    ctx.lineWidth = 24;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Stick legs
    ctx.strokeStyle = INK;
    ctx.lineWidth = 34;
    ctx.beginPath();
    ctx.moveTo(435, 838);
    ctx.lineTo(426, 976);
    ctx.lineTo(374, 982);
    ctx.moveTo(589, 838);
    ctx.lineTo(598, 976);
    ctx.lineTo(650, 982);
    ctx.stroke();

    // Head + Infinity War beard + parted dark brown hair
    roundRectPath(ctx, 316, 148, 392, 332, 148);
    ctx.fillStyle = "#f2cfb0";
    ctx.fill();
    ctx.save();
    roundRectPath(ctx, 316, 148, 392, 332, 148);
    ctx.clip();
    ctx.fillStyle = "#5a3924";
    ctx.beginPath();
    ctx.ellipse(512, 456, 185, 92, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    roundRectPath(ctx, 316, 148, 392, 332, 148);
    ctx.lineWidth = 24;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Swept brown hair
    ctx.beginPath();
    ctx.moveTo(302, 312);
    ctx.quadraticCurveTo(305, 118, 518, 108);
    ctx.quadraticCurveTo(724, 118, 720, 305);
    ctx.quadraticCurveTo(645, 224, 515, 232);
    ctx.quadraticCurveTo(395, 224, 302, 312);
    ctx.closePath();
    ctx.fillStyle = "#623d26";
    ctx.fill();
    ctx.stroke();

    // Relieved solemn eyes & brows
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(448, 326, 15, 0, Math.PI * 2);
    ctx.arc(576, 326, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(416, 294);
    ctx.lineTo(476, 286);
    ctx.moveTo(608, 294);
    ctx.lineTo(548, 286);
    ctx.moveTo(484, 398);
    ctx.lineTo(542, 398);
    ctx.stroke();
    return c;
  });
}
