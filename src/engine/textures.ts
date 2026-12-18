import * as THREE from 'three';

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1,
  anisotropy = 8,
  srgb = true,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = anisotropy;
  if (srgb) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  return tex;
}

export interface TexturePack {
  woodPlanks: THREE.CanvasTexture;
  woodRoughness: THREE.CanvasTexture;
  hallwayWall: THREE.CanvasTexture;
  mahogany: THREE.CanvasTexture;
  bookshelfSpines: THREE.CanvasTexture;
  jesterPainting: THREE.CanvasTexture;
  zodiacDial: THREE.CanvasTexture;
  clockFace: THREE.CanvasTexture;
  labConcrete: THREE.CanvasTexture;
  cavernRock: THREE.CanvasTexture;
  stargateRing: THREE.CanvasTexture;
  portalVortex: THREE.CanvasTexture;
  sandstoneBlocks: THREE.CanvasTexture;
  ceremonialFloor: THREE.CanvasTexture;
  goldenVaultDoor: THREE.CanvasTexture;
  parchmentNote: THREE.CanvasTexture;
  dispose: () => void;
}

export function createTexturePack(maxAnisotropy: number): TexturePack {
  const aniso = Math.min(8, Math.max(1, maxAnisotropy));
  const all: THREE.Texture[] = [];
  const reg = (t: THREE.CanvasTexture) => {
    all.push(t);
    return t;
  };

  // 1. Dark weathered wood planks (Level 1 & 3 floors)
  const woodPlanks = (() => {
    const [c, ctx] = makeCanvas(512, 512);
    ctx.fillStyle = '#1b1d23';
    ctx.fillRect(0, 0, 512, 512);
    const plankCount = 8;
    const pw = 512 / plankCount;
    for (let i = 0; i < plankCount; i++) {
      const shade = 26 + ((i * 17) % 16);
      ctx.fillStyle = `rgb(${shade + 8}, ${shade + 4}, ${shade + 10})`;
      ctx.fillRect(i * pw + 2, 0, pw - 3, 512);
      // Grain lines
      ctx.strokeStyle = 'rgba(10, 12, 16, 0.35)';
      ctx.lineWidth = 1;
      for (let g = 0; g < 18; g++) {
        const gx = i * pw + 4 + (g / 18) * (pw - 8);
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.bezierCurveTo(gx + 3, 170, gx - 3, 340, gx, 512);
        ctx.stroke();
      }
      // Plank joints
      const jointY = ((i * 193) % 400) + 56;
      ctx.fillStyle = '#0c0d11';
      ctx.fillRect(i * pw, jointY, pw, 3);
      // Subtle specular dust streak
      ctx.fillStyle = 'rgba(160, 185, 215, 0.04)';
      ctx.fillRect(i * pw + 6, 0, pw - 12, 512);
    }
    return reg(finalizeTexture(c, 3, 8, aniso, true));
  })();

  // 2. Wood roughness map (wet/polished reflective center vs dusty edges)
  const woodRoughness = (() => {
    const [c, ctx] = makeCanvas(256, 256);
    const grad = ctx.createLinearGradient(0, 0, 256, 0);
    grad.addColorStop(0, '#c8c8c8');
    grad.addColorStop(0.5, '#464646');
    grad.addColorStop(1, '#c8c8c8');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 400; i++) {
      const v = 50 + Math.floor(Math.random() * 140);
      ctx.fillStyle = `rgba(${v},${v},${v},0.18)`;
      ctx.fillRect(Math.random() * 256, Math.random() * 256, 6 + Math.random() * 14, 24);
    }
    return reg(finalizeTexture(c, 1, 4, aniso, false));
  })();

  // 3. Level 1 Hallway Wall (warm ochre peeling plaster upper + slate-blue wainscoting lower)
  const hallwayWall = (() => {
    const [c, ctx] = makeCanvas(512, 512);
    // Upper aged warm ochre plaster
    const upperGrad = ctx.createLinearGradient(0, 0, 0, 310);
    upperGrad.addColorStop(0, '#6a4626');
    upperGrad.addColorStop(0.55, '#9d6a37');
    upperGrad.addColorStop(1, '#7a4f28');
    ctx.fillStyle = upperGrad;
    ctx.fillRect(0, 0, 512, 310);

    // Subtle peeling plaster scratches and stains
    for (let i = 0; i < 90; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(35, 22, 12, 0.22)' : 'rgba(215, 165, 98, 0.14)';
      ctx.fillRect(Math.random() * 512, Math.random() * 290, 4 + Math.random() * 26, 2 + Math.random() * 18);
    }
    // Ornate chair rail molding
    ctx.fillStyle = '#382515';
    ctx.fillRect(0, 298, 512, 22);
    ctx.fillStyle = '#b48248';
    ctx.fillRect(0, 304, 512, 5);

    // Lower dark slate-blue wainscoting panels (matching Image 1!)
    ctx.fillStyle = '#182433';
    ctx.fillRect(0, 320, 512, 192);
    for (let p = 0; p < 2; p++) {
      const px = p * 256 + 24;
      ctx.strokeStyle = '#6d5030';
      ctx.lineWidth = 6;
      ctx.strokeRect(px, 342, 208, 128);
      ctx.strokeStyle = '#0d1520';
      ctx.lineWidth = 3;
      ctx.strokeRect(px + 10, 352, 188, 108);
      ctx.fillStyle = '#1f3145';
      ctx.fillRect(px + 13, 355, 182, 102);
    }
    // Baseboard
    ctx.fillStyle = '#25190f';
    ctx.fillRect(0, 486, 512, 26);
    return reg(finalizeTexture(c, 5, 1, aniso, true));
  })();

  // 4. Rich dark mahogany wood (Level 2 & 3 furniture/trim)
  const mahogany = (() => {
    const [c, ctx] = makeCanvas(256, 256);
    ctx.fillStyle = '#3b2114';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 65; i++) {
      ctx.strokeStyle = i % 3 === 0 ? 'rgba(84, 46, 24, 0.45)' : 'rgba(22, 11, 6, 0.45)';
      ctx.lineWidth = 1 + (i % 3);
      ctx.beginPath();
      const y = (i / 65) * 256;
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(85, y + 6, 170, y - 6, 256, y);
      ctx.stroke();
    }
    return reg(finalizeTexture(c, 2, 2, aniso, true));
  })();

  // 5. Antique leather-bound bookshelf spines (Level 2)
  const bookshelfSpines = (() => {
    const [c, ctx] = makeCanvas(512, 512);
    ctx.fillStyle = '#180f0a';
    ctx.fillRect(0, 0, 512, 512);
    const palette = ['#5c231c', '#28382c', '#222d44', '#694a24', '#442b3b', '#3a2a1d', '#735329'];
    const shelves = 6;
    const sh = 512 / shelves;
    for (let s = 0; s < shelves; s++) {
      const yBase = (s + 1) * sh;
      let x = 8;
      while (x < 496) {
        const bw = 12 + Math.floor(Math.random() * 18);
        const bh = sh * (0.62 + Math.random() * 0.28);
        ctx.fillStyle = palette[Math.floor(Math.random() * palette.length)];
        ctx.fillRect(x, yBase - bh - 7, bw - 1, bh);
        // Gold spine foil lines
        ctx.fillStyle = 'rgba(224, 182, 102, 0.65)';
        ctx.fillRect(x + 2, yBase - bh + 5, bw - 5, 2);
        ctx.fillRect(x + 2, yBase - 16, bw - 5, 2);
        x += bw + 1;
      }
      // Wooden shelf plank
      ctx.fillStyle = '#3d2213';
      ctx.fillRect(0, yBase - 8, 512, 8);
      ctx.fillStyle = '#603820';
      ctx.fillRect(0, yBase - 8, 512, 2);
    }
    return reg(finalizeTexture(c, 1, 1, aniso, true));
  })();

  // 6. Golden Jester Mask Painting (Level 2 iconic right-wall clue from Image 2!)
  const jesterPainting = (() => {
    const [c, ctx] = makeCanvas(256, 256);
    const bg = ctx.createRadialGradient(128, 128, 14, 128, 128, 130);
    bg.addColorStop(0, '#966d29');
    bg.addColorStop(1, '#3b260c');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 256, 256);
    // Gold border trim
    ctx.strokeStyle = '#d4a34a';
    ctx.lineWidth = 10;
    ctx.strokeRect(10, 10, 236, 236);
    // Jester collar horns
    ctx.fillStyle = '#b77f2b';
    ctx.beginPath();
    ctx.moveTo(128, 108);
    ctx.quadraticCurveTo(60, 56, 48, 104);
    ctx.quadraticCurveTo(88, 118, 128, 125);
    ctx.quadraticCurveTo(168, 118, 208, 104);
    ctx.quadraticCurveTo(196, 56, 128, 108);
    ctx.fill();
    // Top curl
    ctx.beginPath();
    ctx.moveTo(116, 98);
    ctx.quadraticCurveTo(128, 36, 152, 74);
    ctx.quadraticCurveTo(138, 92, 136, 104);
    ctx.fill();
    // Porcelain mask face
    ctx.fillStyle = '#ede3cf';
    ctx.beginPath();
    ctx.ellipse(128, 136, 30, 38, 0, 0, Math.PI * 2);
    ctx.fill();
    // Mask eyes & smile
    ctx.fillStyle = '#1b140d';
    ctx.beginPath();
    ctx.ellipse(116, 128, 6, 4, -0.2, 0, Math.PI * 2);
    ctx.ellipse(140, 128, 6, 4, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1b140d';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(128, 142, 13, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    return reg(finalizeTexture(c, 1, 1, aniso, true));
  })();

  // 7. Zodiac Vault Wheel Medallion Art (Level 2 centerpiece from Image 2!)
  const zodiacDial = (() => {
    const [c, ctx] = makeCanvas(512, 512);
    ctx.fillStyle = '#141922';
    ctx.fillRect(0, 0, 512, 512);
    const cx = 256;
    const cy = 256;

    // Outer bronze ring
    ctx.strokeStyle = '#a88044';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(cx, cy, 232, 0, Math.PI * 2);
    ctx.stroke();

    // 4-lobed clover geometry (matching Image 2!)
    const lobes = [
      [cx, cy - 118],
      [cx + 118, cy],
      [cx, cy + 118],
      [cx - 118, cy],
    ];
    const symbols = ['STAG', 'BULL', 'OWL', 'RAM'];
    lobes.forEach(([lx, ly], idx) => {
      ctx.fillStyle = '#202836';
      ctx.strokeStyle = '#c89b54';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(lx, ly, 76, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#f2d38a';
      ctx.font = 'bold 24px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(symbols[idx], lx, ly);
    });

    // Central compass ring
    ctx.fillStyle = '#242b38';
    ctx.strokeStyle = '#e4b762';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(cx, cy, 78, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Glowing amber nodes
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.fillStyle = '#ffbe4f';
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * 56, cy + Math.sin(a) * 56, 8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ffcf6b';
    ctx.beginPath();
    ctx.arc(cx, cy, 14, 0, Math.PI * 2);
    ctx.fill();
    return reg(finalizeTexture(c, 1, 1, aniso, true));
  })();

  // 8. Roman Numeral Grandfather Clock Dial (Level 3 from Image 3!)
  const clockFace = (() => {
    const [c, ctx] = makeCanvas(512, 512);
    const cx = 256;
    const cy = 256;
    // Aged ivory enamel face
    const grad = ctx.createRadialGradient(cx, cy, 30, cx, cy, 240);
    grad.addColorStop(0, '#c89d4e');
    grad.addColorStop(0.45, '#b68637');
    grad.addColorStop(0.47, '#ece2c6');
    grad.addColorStop(0.95, '#d5c7a3');
    grad.addColorStop(1, '#7a5d2e');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    ctx.strokeStyle = '#281d10';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(cx, cy, 232, 0, Math.PI * 2);
    ctx.stroke();

    const romans = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
    ctx.fillStyle = '#1c150e';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    romans.forEach((num, i) => {
      const angle = (i / 12) * Math.PI * 2 - Math.PI / 2;
      const rx = cx + Math.cos(angle) * 182;
      const ry = cy + Math.sin(angle) * 182;
      ctx.fillText(num, rx, ry);
    });

    // Filigree center medallion
    ctx.strokeStyle = '#4a3114';
    ctx.lineWidth = 3;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * 100, cy + Math.sin(a) * 100);
      ctx.stroke();
    }
    return reg(finalizeTexture(c, 1, 1, aniso, true));
  })();

  // 9. Lab Concrete Floor / Wall (Level 4 emerald-tinted industrial concrete)
  const labConcrete = (() => {
    const [c, ctx] = makeCanvas(512, 512);
    ctx.fillStyle = '#122120';
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 1400; i++) {
      const shade = 14 + Math.floor(Math.random() * 28);
      ctx.fillStyle = `rgba(${shade}, ${shade + 16}, ${shade + 14}, 0.25)`;
      ctx.fillRect(Math.random() * 512, Math.random() * 512, 4 + Math.random() * 18, 4 + Math.random() * 18);
    }
    // Expansion seams
    ctx.strokeStyle = 'rgba(4, 10, 10, 0.7)';
    ctx.lineWidth = 3;
    ctx.strokeRect(2, 2, 252, 252);
    ctx.strokeRect(256, 2, 252, 252);
    ctx.strokeRect(2, 256, 252, 252);
    ctx.strokeRect(256, 256, 252, 252);
    return reg(finalizeTexture(c, 4, 4, aniso, true));
  })();

  // 10. Cavern Stone & Ancient Mossy Rock (Level 5)
  const cavernRock = (() => {
    const [c, ctx] = makeCanvas(512, 512);
    ctx.fillStyle = '#252c31';
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 900; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const r = 6 + Math.random() * 28;
      const g = 30 + Math.floor(Math.random() * 35);
      ctx.fillStyle = `rgba(${g}, ${g + 8}, ${g + 12}, 0.28)`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    // Subtle cracks
    ctx.strokeStyle = 'rgba(9, 13, 18, 0.55)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 24; i++) {
      ctx.beginPath();
      const sx = Math.random() * 512;
      const sy = Math.random() * 512;
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + (Math.random() - 0.5) * 90, sy + (Math.random() - 0.5) * 90);
      ctx.stroke();
    }
    return reg(finalizeTexture(c, 3, 3, aniso, true));
  })();

  // 11. Stargate Hieroglyphic Ring Texture (Level 5 from Image 5!)
  const stargateRing = (() => {
    const [c, ctx] = makeCanvas(512, 128);
    ctx.fillStyle = '#4e412e';
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = '#c89b50';
    ctx.lineWidth = 4;
    ctx.strokeRect(0, 8, 512, 112);
    const glyphs = ['◈', '☉', '☽', '☥', '△', '❖', '✦', '⟁'];
    ctx.font = 'bold 42px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < 16; i++) {
      const gx = i * 32 + 16;
      ctx.fillStyle = i % 4 === 0 ? '#52e3ff' : '#d8b068';
      ctx.fillText(glyphs[i % glyphs.length], gx, 64);
      ctx.strokeStyle = 'rgba(20, 16, 10, 0.6)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(i * 32, 10);
      ctx.lineTo(i * 32, 118);
      ctx.stroke();
    }
    return reg(finalizeTexture(c, 4, 1, aniso, true));
  })();

  // 12. Swirling Cosmic Cyan-Violet Portal Vortex (Level 5 from Image 5!)
  const portalVortex = (() => {
    const [c, ctx] = makeCanvas(512, 512);
    const cx = 256;
    const cy = 256;
    const grad = ctx.createRadialGradient(cx, cy, 8, cx, cy, 250);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.22, '#7ef7ff');
    grad.addColorStop(0.55, '#1989d6');
    grad.addColorStop(0.82, '#4a308a');
    grad.addColorStop(1, '#0d1528');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    // Concentric arcane rings
    for (let r = 36; r <= 230; r += 26) {
      ctx.strokeStyle = r % 52 === 0 ? 'rgba(190, 250, 255, 0.7)' : 'rgba(130, 195, 255, 0.45)';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([12, 8]);
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    return reg(finalizeTexture(c, 1, 1, aniso, true));
  })();

  // 13. Monumental Sandstone Blocks (Level 6 from Image 6!)
  const sandstoneBlocks = (() => {
    const [c, ctx] = makeCanvas(512, 512);
    ctx.fillStyle = '#6f5c3e';
    ctx.fillRect(0, 0, 512, 512);
    const rows = 8;
    const rh = 512 / rows;
    for (let r = 0; r < rows; r++) {
      const offset = (r % 2) * 64;
      for (let col = -1; col < 5; col++) {
        const bx = col * 128 + offset;
        const by = r * rh;
        const v = 102 + ((r * 19 + col * 31) & 23);
        ctx.fillStyle = `rgb(${v + 24}, ${v + 8}, ${v - 22})`;
        ctx.fillRect(bx + 2, by + 2, 124, rh - 4);
        ctx.strokeStyle = 'rgba(34, 24, 12, 0.65)';
        ctx.lineWidth = 3;
        ctx.strokeRect(bx + 2, by + 2, 124, rh - 4);
      }
    }
    return reg(finalizeTexture(c, 3, 2, aniso, true));
  })();

  // 14. Ceremonial Inlaid Sanctuary Floor (Level 6 from Image 6!)
  const ceremonialFloor = (() => {
    const [c, ctx] = makeCanvas(512, 512);
    ctx.fillStyle = '#3c3020';
    ctx.fillRect(0, 0, 512, 512);
    // Gold runner tracks
    ctx.strokeStyle = '#c89b4a';
    ctx.lineWidth = 6;
    ctx.strokeRect(92, 0, 328, 512);
    ctx.strokeRect(114, 0, 284, 512);
    // Repeating medallions down the runner
    for (let y = 32; y < 512; y += 64) {
      ctx.beginPath();
      ctx.arc(103, y, 8, 0, Math.PI * 2);
      ctx.arc(409, y, 8, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Sweeping sacred arcs on floor flanks
    ctx.strokeStyle = 'rgba(218, 174, 92, 0.5)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(256, 256, 210, 0, Math.PI * 2);
    ctx.stroke();
    return reg(finalizeTexture(c, 1, 3, aniso, true));
  })();

  // 15. Golden Embossed Arcane Vault Door (Level 6 centerpiece from Image 6!)
  const goldenVaultDoor = (() => {
    const [c, ctx] = makeCanvas(512, 768);
    const bg = ctx.createLinearGradient(0, 0, 512, 768);
    bg.addColorStop(0, '#967134');
    bg.addColorStop(0.5, '#c49844');
    bg.addColorStop(1, '#6c4d1e');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 768);

    // Ornate outer frame and central seam
    ctx.strokeStyle = '#f2cc76';
    ctx.lineWidth = 14;
    ctx.strokeRect(14, 14, 484, 740);
    ctx.fillStyle = '#5a3f17';
    ctx.fillRect(248, 14, 16, 740);
    ctx.strokeStyle = '#e7be63';
    ctx.lineWidth = 3;
    ctx.strokeRect(248, 14, 16, 740);

    // Draw the iconic sigils from Image 6:
    // Upper-left: Triangle with Eye inside circle
    const drawMedallion = (x: number, y: number, r: number) => {
      ctx.fillStyle = '#3d2c12';
      ctx.strokeStyle = '#f2cc76';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    };

    // Upper left: Triangle Seal
    drawMedallion(135, 165, 86);
    ctx.strokeStyle = '#ffe59c';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(135, 108);
    ctx.lineTo(188, 204);
    ctx.lineTo(82, 204);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(135, 174, 18, 0, Math.PI * 2);
    ctx.stroke();

    // Upper right: 8-Spoked Celestial Wheel
    drawMedallion(377, 165, 86);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(377, 165);
      ctx.lineTo(377 + Math.cos(a) * 80, 165 + Math.sin(a) * 80);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(377, 165, 34, 0, Math.PI * 2);
    ctx.stroke();

    // Mid left: Bright White-Gold Awakening Pyramid & Eye (signature feature of Image 6!)
    drawMedallion(135, 405, 88);
    ctx.strokeStyle = '#fff5d1';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(135, 342);
    ctx.lineTo(194, 448);
    ctx.lineTo(76, 448);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(135, 412, 24, 14, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#fff5d1';
    ctx.beginPath();
    ctx.arc(135, 412, 6, 0, Math.PI * 2);
    ctx.fill();

    // Mid right: Concentric Astrolabe Labyrinth
    drawMedallion(377, 405, 88);
    for (let rr = 22; rr <= 68; rr += 22) {
      ctx.strokeStyle = '#f2cc76';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(377, 405, rr, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Lower pair of compass & star medallions
    drawMedallion(135, 625, 76);
    drawMedallion(377, 625, 76);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ctx.strokeStyle = '#d9ae58';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(135, 625);
      ctx.lineTo(135 + Math.cos(a) * 68, 625 + Math.sin(a) * 68);
      ctx.moveTo(377, 625);
      ctx.lineTo(377 + Math.cos(a) * 68, 625 + Math.sin(a) * 68);
      ctx.stroke();
    }

    return reg(finalizeTexture(c, 1, 1, aniso, true));
  })();

  // 16. Aged Parchment Letter Texture (scattered clues)
  const parchmentNote = (() => {
    const [c, ctx] = makeCanvas(256, 256);
    ctx.fillStyle = '#d5c199';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#5a4224';
    ctx.lineWidth = 3;
    for (let y = 38; y < 220; y += 26) {
      ctx.beginPath();
      ctx.moveTo(28, y);
      ctx.lineTo(220 - (y % 40), y);
      ctx.stroke();
    }
    return reg(finalizeTexture(c, 1, 1, aniso, true));
  })();

  return {
    woodPlanks,
    woodRoughness,
    hallwayWall,
    mahogany,
    bookshelfSpines,
    jesterPainting,
    zodiacDial,
    clockFace,
    labConcrete,
    cavernRock,
    stargateRing,
    portalVortex,
    sandstoneBlocks,
    ceremonialFloor,
    goldenVaultDoor,
    parchmentNote,
    dispose: () => {
      all.forEach((t) => t.dispose());
    },
  };
}
