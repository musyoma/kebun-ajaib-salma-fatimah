import {
  CELL_H,
  CELL_W,
  GRID_COLS,
  GRID_ROWS,
  GRID_X,
  GRID_Y,
  LOGICAL_HEIGHT,
  OUTLINE_COLOR,
  type HomeDecorState,
  type LevelPalette,
} from '../types';
import { getRoofColorItem } from '../levels/decorData';
import {
  drawCozyCircle,
  drawCozyEllipse,
  drawCozyRoundedRect,
  drawCuteFace,
  drawStarShape,
  roundRectPath,
} from './drawUtils';

const DEFAULT_DECOR: HomeDecorState = {
  roofColor: 'strawberry',
  unlockedRoofColors: ['strawberry'],
  extras: [],
  unlockedExtras: [],
};

export function drawBackground(
  ctx: CanvasRenderingContext2D,
  palette: LevelPalette,
  time: number,
  rainbowActive: boolean,
  rainbowAlpha: number,
  viewLeft: number,
  viewTop: number,
  viewRight: number,
  viewBottom: number,
  homeDecor: HomeDecorState = DEFAULT_DECOR,
  showGrid = true
): void {
  // 1. Sky gradient covering full viewport (no black bars on any tablet ratio!)
  const skyGrad = ctx.createLinearGradient(0, viewTop, 0, GRID_Y + 40);
  skyGrad.addColorStop(0, palette.skyTop);
  skyGrad.addColorStop(1, palette.skyBottom);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(viewLeft - 20, viewTop - 20, viewRight - viewLeft + 40, viewBottom - viewTop + 40);

  // Twinkling stars in Night & Moon skies
  if (palette.isNight || palette.isMoon) {
    drawTwinklingStars(ctx, time, viewLeft, viewRight, palette.isMoon ? 38 : 26);
  }

  // 2. Celestial body: Smiling Sun (Day), Crescent Moon (Night), or Earth (Moon!)
  if (palette.isMoon) {
    drawTinyEarth(ctx, 1126, 102, time);
  } else if (palette.isNight) {
    drawCrescentMoon(ctx, 1134, 98, time);
  } else {
    const sunX = 1140;
    const sunY = 96;
    ctx.save();
    ctx.fillStyle = palette.sunGlow;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 72 + Math.sin(time * 2) * 5, 0, Math.PI * 2);
    ctx.fill();
    drawCozyCircle(ctx, sunX, sunY, 44, palette.sunColor, 3.5);
    drawCuteFace(ctx, sunX, sunY - 2, 13, 'happy', 0.85);
    ctx.restore();
  }

  // 3. Permanent or active Rainbow arch (Day & Night) or Nebula ring (Moon)
  if ((palette.hasPermanentRainbow || rainbowActive) && !palette.isMoon) {
    const alpha = rainbowActive ? Math.max(0.45, rainbowAlpha) : 0.36;
    drawRainbowArch(ctx, 690, 290, 440, alpha, time);
  } else if (palette.isMoon && (palette.hasPermanentRainbow || rainbowActive)) {
    drawCosmicAurora(ctx, 680, 240, 440, rainbowActive ? Math.max(0.42, rainbowAlpha) : 0.25, time);
  }

  // 4. Slow drifting clouds (or pastel nebula puffs on Moon)
  if (!palette.isMoon) {
    drawCloud(ctx, wrapX(140 + time * 14, viewLeft - 140, viewRight + 140), 112, 0.95, palette.cloudTint);
    drawCloud(ctx, wrapX(510 + time * 10, viewLeft - 140, viewRight + 140), 92, 1.15, palette.cloudTint);
    drawCloud(ctx, wrapX(920 + time * 16, viewLeft - 140, viewRight + 140), 124, 0.85, palette.cloudTint);
  }

  // 5. Rolling cozy hills (or smooth moon crater hills)
  ctx.fillStyle = palette.hillBack;
  ctx.beginPath();
  ctx.moveTo(viewLeft - 20, viewBottom + 20);
  ctx.lineTo(viewLeft - 20, 175);
  for (let x = viewLeft - 20; x <= viewRight + 40; x += 80) {
    ctx.lineTo(x, 162 + Math.sin(x * 0.0045) * 26);
  }
  ctx.lineTo(viewRight + 40, viewBottom + 20);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = OUTLINE_COLOR;
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = palette.hillFront;
  ctx.beginPath();
  ctx.moveTo(viewLeft - 20, viewBottom + 20);
  ctx.lineTo(viewLeft - 20, 192);
  for (let x = viewLeft - 20; x <= viewRight + 40; x += 80) {
    ctx.lineTo(x, 184 + Math.cos(x * 0.005 + 1.2) * 18);
  }
  ctx.lineTo(viewRight + 40, viewBottom + 20);
  ctx.closePath();
  ctx.fill();

  // Ambient glowing background fireflies at Night
  if (palette.isNight) {
    for (let i = 0; i < 8; i++) {
      const fx = 240 + ((i * 151 + Math.sin(time * 0.9 + i) * 60) % 980);
      const fy = 150 + Math.sin(time * 1.4 + i * 1.7) * 24;
      const glow = 0.4 + Math.sin(time * 3.5 + i * 2) * 0.35;
      ctx.save();
      ctx.globalAlpha = glow;
      drawCozyCircle(ctx, fx, fy, 7, 'rgba(255, 243, 176, 0.5)', 0);
      drawCozyCircle(ctx, fx, fy, 3, '#FFF9DB', 0);
      ctx.restore();
    }
  }

  // 6. Optional party bunting flags
  if (palette.hasBunting) {
    drawBunting(ctx, viewLeft, viewRight, time);
  }

  // 7. Outer ground
  ctx.fillStyle = palette.borderGrass;
  ctx.fillRect(viewLeft - 20, GRID_Y - 18, viewRight - viewLeft + 40, viewBottom - GRID_Y + 60);

  ctx.beginPath();
  ctx.moveTo(viewLeft - 20, GRID_Y - 18);
  ctx.lineTo(viewRight + 20, GRID_Y - 18);
  ctx.strokeStyle = OUTLINE_COLOR;
  ctx.lineWidth = 4;
  ctx.stroke();

  // 8. Cozy Wooden Fence (or pastel space railing on Moon)
  drawFence(ctx, viewLeft, viewRight, GRID_Y - 18, palette.fenceColor, palette.fencePostColor);

  // 9. Right-side monster walkway strip (only for combat levels with the 4x7 grid!)
  if (showGrid) {
    const walkwayX = GRID_X + GRID_COLS * CELL_W;
    ctx.fillStyle = palette.grassDark;
    ctx.fillRect(walkwayX, GRID_Y, viewRight - walkwayX + 40, GRID_ROWS * CELL_H);
    // 10. Checkered 4x7 garden grid!
    drawGardenGrid(ctx, palette, time);
  }

  // 11. Cookie House (Day/Night with warm glowing windows!) or Cake Rocket (Moon!)
  if (palette.isMoon) {
    drawCakeRocket(ctx, 18, 126, time, homeDecor);
  } else {
    drawCookieHouse(ctx, 16, 154, time, Boolean(palette.windowGlow), homeDecor);
  }
}

function drawTwinklingStars(
  ctx: CanvasRenderingContext2D,
  time: number,
  viewLeft: number,
  viewRight: number,
  count: number
): void {
  const span = Math.max(1280, viewRight - viewLeft);
  for (let i = 0; i < count; i++) {
    const sx = viewLeft + (((i * 197 + 43) % 1000) / 1000) * span;
    const sy = 16 + ((i * 89 + 29) % 162);
    const twinkle = 0.4 + Math.abs(Math.sin(time * (1.2 + (i % 5) * 0.35) + i)) * 0.6;
    ctx.save();
    ctx.globalAlpha = twinkle;
    if (i % 4 === 0) {
      drawStarShape(ctx, sx, sy, 6.5, 2.8, 4);
      ctx.fillStyle = '#FFF9DB';
      ctx.fill();
    } else {
      ctx.fillStyle = i % 3 === 0 ? '#FFD6E0' : '#FFFDF5';
      ctx.beginPath();
      ctx.arc(sx, sy, 2.2 + (i % 3) * 0.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

function drawCrescentMoon(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(255, 243, 176, 0.25)';
  ctx.beginPath();
  ctx.arc(0, 0, 68 + Math.sin(time * 1.8) * 4, 0, Math.PI * 2);
  ctx.fill();

  ctx.rotate(Math.sin(time * 1.2) * 0.04);
  ctx.beginPath();
  ctx.arc(0, 0, 42, 0.3, Math.PI * 1.82);
  ctx.quadraticCurveTo(-2, -6, Math.cos(0.3) * 42, Math.sin(0.3) * 42);
  ctx.closePath();
  ctx.fillStyle = '#FFF3B0';
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = OUTLINE_COLOR;
  ctx.stroke();

  // Gentle sleepy happy face on the moon
  ctx.strokeStyle = OUTLINE_COLOR;
  ctx.lineWidth = 2.8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(-14, -4, 4.5, 0.1 * Math.PI, 0.9 * Math.PI);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-12, 9, 5, 0.1 * Math.PI, 0.8 * Math.PI);
  ctx.stroke();
  ctx.restore();
}

function drawTinyEarth(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
  ctx.save();
  ctx.translate(x, y + Math.sin(time * 1.2) * 4);
  ctx.fillStyle = 'rgba(116, 192, 252, 0.24)';
  ctx.beginPath();
  ctx.arc(0, 0, 58, 0, Math.PI * 2);
  ctx.fill();

  drawCozyCircle(ctx, 0, 0, 40, '#74C0FC', 3.8);
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, 38, 0, Math.PI * 2);
  ctx.clip();
  // Cute pastel continents
  drawCozyEllipse(ctx, -14, -8, 16, 12, '#8CE99A', 0, -0.3);
  drawCozyEllipse(ctx, 18, 10, 18, 13, '#8CE99A', 0, 0.4);
  drawCozyEllipse(ctx, 6, -22, 12, 7, '#FFFFFF', 0);
  ctx.restore();
  drawCozyCircle(ctx, 0, 0, 40, 'rgba(0,0,0,0)', 3.8);
  drawCuteFace(ctx, 0, 0, 11, 'happy', 0.72);
  ctx.restore();
}

function drawCosmicAurora(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerRadius: number,
  alpha: number,
  time: number
): void {
  const bands = ['#C77DFF', '#74C0FC', '#8CE99A', '#FFE066'];
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.lineCap = 'round';
  bands.forEach((col, i) => {
    ctx.beginPath();
    ctx.arc(cx, cy, outerRadius - i * 20 + Math.sin(time * 2 + i) * 6, Math.PI * 1.08, Math.PI * 1.92);
    ctx.strokeStyle = col;
    ctx.lineWidth = 14;
    ctx.stroke();
  });
  ctx.restore();
}

function wrapX(x: number, minX: number, maxX: number): number {
  const span = maxX - minX;
  return ((((x - minX) % span) + span) % span) + minX;
}

function drawCloud(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  tint: string
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  ctx.fillStyle = tint;
  ctx.strokeStyle = OUTLINE_COLOR;
  ctx.lineWidth = 3.2;

  ctx.beginPath();
  ctx.arc(-28, 6, 20, Math.PI * 0.65, Math.PI * 1.9);
  ctx.arc(-4, -10, 24, Math.PI * 1.05, Math.PI * 1.95);
  ctx.arc(24, -2, 21, Math.PI * 1.1, Math.PI * 2.15);
  ctx.arc(38, 10, 15, Math.PI * 1.35, Math.PI * 0.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

export function drawRainbowArch(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerRadius: number,
  alpha: number,
  time: number
): void {
  const bands = ['#FF8FAB', '#FFD166', '#FFEE93', '#8CE99A', '#74C0FC', '#C77DFF'];
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.lineCap = 'round';
  const pulse = Math.sin(time * 2.5) * 4;
  bands.forEach((color, idx) => {
    ctx.beginPath();
    ctx.arc(cx, cy, outerRadius - idx * 18 + pulse, Math.PI * 1.06, Math.PI * 1.94);
    ctx.strokeStyle = color;
    ctx.lineWidth = 17;
    ctx.stroke();
  });
  ctx.restore();
}

function drawBunting(
  ctx: CanvasRenderingContext2D,
  viewLeft: number,
  viewRight: number,
  time: number
): void {
  const colors = ['#FF8FAB', '#FFD166', '#8CE99A', '#74C0FC', '#C77DFF'];
  ctx.save();
  ctx.strokeStyle = OUTLINE_COLOR;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(viewLeft, 128);
  for (let x = viewLeft; x <= viewRight + 40; x += 40) {
    ctx.lineTo(x, 146 + Math.sin(x * 0.015 + time * 1.2) * 14);
  }
  ctx.stroke();

  let idx = 0;
  for (let x = Math.max(20, Math.floor(viewLeft / 56) * 56); x < viewRight + 20; x += 56) {
    const sy = 146 + Math.sin(x * 0.015 + time * 1.2) * 14;
    ctx.beginPath();
    ctx.moveTo(x - 16, sy);
    ctx.lineTo(x + 16, sy);
    ctx.lineTo(x, sy + 28 + Math.sin(time * 3 + idx) * 2);
    ctx.closePath();
    ctx.fillStyle = colors[idx % colors.length];
    ctx.fill();
    ctx.stroke();
    idx++;
  }
  ctx.restore();
}

function drawFence(
  ctx: CanvasRenderingContext2D,
  viewLeft: number,
  viewRight: number,
  groundY: number,
  railColor: string,
  postColor: string
): void {
  const left = Math.floor(viewLeft / 68) * 68 - 68;
  const right = viewRight + 68;
  drawCozyRoundedRect(ctx, left, groundY - 40, right - left, 10, 4, railColor, 3);
  drawCozyRoundedRect(ctx, left, groundY - 22, right - left, 10, 4, railColor, 3);

  for (let x = left; x < right; x += 68) {
    ctx.beginPath();
    ctx.moveTo(x, groundY + 2);
    ctx.lineTo(x, groundY - 44);
    ctx.lineTo(x + 11, groundY - 56);
    ctx.lineTo(x + 22, groundY - 44);
    ctx.lineTo(x + 22, groundY + 2);
    ctx.closePath();
    ctx.fillStyle = postColor;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
}

function drawGardenGrid(
  ctx: CanvasRenderingContext2D,
  palette: LevelPalette,
  time: number
): void {
  const gridW = GRID_COLS * CELL_W;
  const gridH = GRID_ROWS * CELL_H;

  roundRectPath(ctx, GRID_X - 8, GRID_Y - 8, gridW + 16, gridH + 16, 22);
  ctx.fillStyle = palette.isMoon ? '#D0BFFF' : palette.isNight ? '#8C81BA' : '#E8C59B';
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = OUTLINE_COLOR;
  ctx.stroke();

  ctx.save();
  roundRectPath(ctx, GRID_X, GRID_Y, gridW, gridH, 16);
  ctx.clip();

  for (let r = 0; r < GRID_ROWS; r++) {
    for (let c = 0; c < GRID_COLS; c++) {
      const tx = GRID_X + c * CELL_W;
      const ty = GRID_Y + r * CELL_H;
      const isLight = (r + c) % 2 === 0;
      ctx.fillStyle = isLight ? palette.grassLight : palette.grassDark;
      ctx.fillRect(tx, ty, CELL_W, CELL_H);

      const seed = r * 17 + c * 31;
      if (!palette.isMoon) {
        ctx.strokeStyle = 'rgba(62, 39, 35, 0.14)';
        ctx.lineWidth = 2;
        const bx = tx + 18 + (seed % 82);
        const by = ty + 20 + ((seed * 7) % 68);
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(bx - 4, by - 7);
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + 3, by - 8);
        ctx.stroke();
      }

      if (seed % 3 !== 0) {
        const dx = tx + 24 + ((seed * 13) % 78);
        const dy = ty + 24 + ((seed * 5) % 64);
        drawCellDecoration(ctx, palette.decorKind, dx, dy, seed, time);
      }
    }
  }
  ctx.restore();

  roundRectPath(ctx, GRID_X, GRID_Y, gridW, gridH, 16);
  ctx.lineWidth = 4;
  ctx.strokeStyle = OUTLINE_COLOR;
  ctx.stroke();

  ctx.fillStyle = palette.borderGrass;
  ctx.fillRect(GRID_X, GRID_Y + gridH + 10, gridW, LOGICAL_HEIGHT - (GRID_Y + gridH));
}

function drawCellDecoration(
  ctx: CanvasRenderingContext2D,
  kind: LevelPalette['decorKind'],
  x: number,
  y: number,
  seed: number,
  time: number
): void {
  const sway = Math.sin(time * 2 + seed) * 1.2;
  ctx.save();
  ctx.translate(x + sway, y);

  if (kind === 'daisy') {
    ctx.fillStyle = '#FFFFFF';
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 4.5, Math.sin(a) * 4.5, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#FFD166';
    ctx.beginPath();
    ctx.arc(0, 0, 2.8, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'strawberry') {
    ctx.fillStyle = '#FF6B81';
    ctx.beginPath();
    ctx.arc(0, 1, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#52B788';
    ctx.beginPath();
    ctx.ellipse(0, -3, 4.5, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'mushroom') {
    ctx.fillStyle = '#FFF8E7';
    ctx.fillRect(-2.5, 0, 5, 5);
    ctx.fillStyle = seed % 2 === 0 ? '#E0AAFF' : '#FFB5A7';
    ctx.beginPath();
    ctx.arc(0, 0, 6, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
  } else if (kind === 'tulip') {
    const colors = ['#FF8FAB', '#FFD166', '#74C0FC', '#C77DFF'];
    ctx.fillStyle = colors[seed % colors.length];
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI);
    ctx.lineTo(-5, -4);
    ctx.lineTo(-1, -1);
    ctx.lineTo(0, -6);
    ctx.lineTo(1, -1);
    ctx.lineTo(5, -4);
    ctx.closePath();
    ctx.fill();
  } else if (kind === 'lantern') {
    // Soft glowing night bud / mini lantern
    ctx.fillStyle = 'rgba(255, 224, 102, 0.35)';
    ctx.beginPath();
    ctx.arc(0, 0, 9 + Math.sin(time * 3 + seed) * 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFE066';
    ctx.beginPath();
    ctx.arc(0, 0, 3.8, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'crater') {
    // Cute soft moon crater pebble
    ctx.translate(-sway, 0);
    ctx.fillStyle = 'rgba(110, 95, 145, 0.28)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 10 + (seed % 6), 5.5 + (seed % 3), 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
    ctx.beginPath();
    ctx.ellipse(-2, -1, 5, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    const colors = ['#FF8FAB', '#FFE066', '#74C0FC', '#FFFFFF'];
    ctx.rotate(seed);
    ctx.fillStyle = colors[seed % colors.length];
    ctx.fillRect(-4.5, -2, 9, 4);
  }

  ctx.restore();
}

function makeRoofFill(
  ctx: CanvasRenderingContext2D,
  decor: HomeDecorState,
  x0: number,
  y0: number,
  x1: number,
  y1: number
): CanvasGradient {
  if (decor.roofColor === 'rainbow') {
    const g = ctx.createLinearGradient(x0, y0, x1, y0);
    g.addColorStop(0, '#FF8FAB');
    g.addColorStop(0.25, '#FFD166');
    g.addColorStop(0.5, '#8CE99A');
    g.addColorStop(0.75, '#74C0FC');
    g.addColorStop(1, '#C77DFF');
    return g;
  }
  const item = getRoofColorItem(decor.roofColor);
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, item.topColor);
  g.addColorStop(1, item.bottomColor);
  return g;
}

function drawHomeExtras(
  ctx: CanvasRenderingContext2D,
  decor: HomeDecorState,
  time: number,
  isRocket: boolean
): void {
  const has = (id: HomeDecorState['extras'][number]) => decor.extras.includes(id);

  // Birthday Balloons floating beside the house/rocket!
  if (has('birthday_balloons')) {
    const bCols = ['#FF8FAB', '#FFD166', '#74C0FC'];
    const basePts: Array<[number, number]> = isRocket
      ? [
          [18, 190],
          [158, 180],
          [170, 224],
        ]
      : [
          [18, 118],
          [166, 108],
          [178, 146],
        ];
    basePts.forEach(([bx, by], i) => {
      const bob = Math.sin(time * 2.4 + i * 1.4) * 7;
      ctx.strokeStyle = OUTLINE_COLOR;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(bx, by + bob + 16);
      ctx.quadraticCurveTo(bx - 4, by + 42, isRocket ? (i === 0 ? 32 : 146) : i === 0 ? 36 : 154, isRocket ? 268 : 162);
      ctx.stroke();
      drawCozyEllipse(ctx, bx, by + bob, 13, 16, bCols[i], 3);
      drawCozyCircle(ctx, bx - 4, by + bob - 5, 2.8, 'rgba(255,255,255,0.85)', 0);
    });
  }

  // Star Flags bunting across the roof/body!
  if (has('star_flags')) {
    const cols = ['#FFE066', '#FF8FAB', '#8CE99A', '#74C0FC', '#C77DFF'];
    const yBase = isRocket ? 186 : 178;
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(18, yBase - 4);
    ctx.quadraticCurveTo(88, yBase + 16, 162, yBase - 4);
    ctx.stroke();
    for (let i = 0; i < 5; i++) {
      const t = (i + 0.5) / 5;
      const fx = 18 + t * 144;
      const fy = yBase - 4 + Math.sin(t * Math.PI) * 14;
      ctx.beginPath();
      ctx.moveTo(fx - 10, fy);
      ctx.lineTo(fx + 10, fy);
      ctx.lineTo(fx, fy + 20 + Math.sin(time * 3 + i) * 2);
      ctx.closePath();
      ctx.fillStyle = cols[i % cols.length];
      ctx.fill();
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = OUTLINE_COLOR;
      ctx.stroke();
      drawStarShape(ctx, fx, fy + 7, 4, 1.8, 5);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
    }
  }

  // Fairy Lights twinkling warmly!
  if (has('fairy_lights')) {
    const lightCols = ['#FFE066', '#FF8FAB', '#8CE99A', '#74C0FC', '#FFE066', '#C77DFF'];
    const yLine = isRocket ? 156 : 158;
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(16, yLine);
    ctx.quadraticCurveTo(88, yLine + 24, 164, yLine);
    ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const t = (i + 0.5) / 6;
      const lx = 16 + t * 148;
      const ly = yLine + Math.sin(t * Math.PI) * 16;
      const glow = 0.45 + Math.abs(Math.sin(time * 3.8 + i * 1.1)) * 0.55;
      ctx.save();
      ctx.globalAlpha = glow * 0.65;
      drawCozyCircle(ctx, lx, ly + 4, 11, lightCols[i], 0);
      ctx.restore();
      drawCozyCircle(ctx, lx, ly + 4, 5.2, lightCols[i], 2);
    }
  }

  // Cozy Wooden Name Sign: "Salma & Fatimah"!
  if (has('name_sign')) {
    const sy = isRocket ? 270 : 284;
    drawCozyRoundedRect(ctx, 18, sy, 144, 28, 10, '#E8B884', 3.5);
    drawCozyRoundedRect(ctx, 22, sy + 4, 136, 20, 7, '#FFF5E1', 0);
    ctx.fillStyle = OUTLINE_COLOR;
    ctx.font = '900 12.5px "Fredoka", "Nunito", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Salma & Fatimah', 90, sy + 14.5);
  }
}

export function drawCookieHouse(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number,
  windowGlow: boolean,
  homeDecor: HomeDecorState = DEFAULT_DECOR
): void {
  ctx.save();
  ctx.translate(x, y);

  ctx.fillStyle = 'rgba(62, 39, 35, 0.18)';
  ctx.beginPath();
  ctx.ellipse(86, 408, 102, 26, 0, 0, Math.PI * 2);
  ctx.fill();

  for (let i = 0; i < 3; i++) {
    const t = (time * 0.45 + i * 0.33) % 1;
    const py = 46 - t * 65;
    const px = 132 + Math.sin(time * 2 + i * 2) * 10;
    ctx.save();
    ctx.globalAlpha = 1 - t;
    drawCozyCircle(ctx, px, py, 9 + t * 5, '#FFF5F8', 2.5);
    ctx.restore();
  }

  drawCozyRoundedRect(ctx, 118, 42, 32, 64, 6, '#D49A6A', 4);

  const wallGrad = ctx.createLinearGradient(0, 120, 0, 410);
  wallGrad.addColorStop(0, windowGlow ? '#F3DFBE' : '#FFF1D0');
  wallGrad.addColorStop(1, windowGlow ? '#D9BA8A' : '#F5D6A1');
  drawCozyRoundedRect(ctx, 14, 130, 154, 280, 22, wallGrad, 5);

  drawCozyRoundedRect(ctx, 14, 260, 154, 22, 8, '#FFD1DC', 4);

  ctx.beginPath();
  ctx.moveTo(-4, 152);
  ctx.quadraticCurveTo(90, 24, 186, 152);
  ctx.quadraticCurveTo(176, 178, 154, 166);
  ctx.quadraticCurveTo(132, 188, 114, 166);
  ctx.quadraticCurveTo(90, 192, 66, 166);
  ctx.quadraticCurveTo(44, 188, 26, 166);
  ctx.quadraticCurveTo(4, 178, -4, 152);
  ctx.closePath();
  ctx.fillStyle = makeRoofFill(ctx, homeDecor, -4, 48, 186, 178);
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = OUTLINE_COLOR;
  ctx.lineJoin = 'round';
  ctx.stroke();

  const sprinkles: Array<[number, number, string, number]> = [
    [48, 128, '#FFE066', 0.4],
    [82, 112, '#8CE99A', -0.5],
    [122, 120, '#74C0FC', 0.3],
    [142, 144, '#FFFFFF', -0.2],
    [66, 146, '#C77DFF', 0.6],
    [102, 142, '#FFE066', -0.4],
  ];
  for (const [sx, sy, col, ang] of sprinkles) {
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(ang);
    drawCozyRoundedRect(ctx, -7, -3.5, 14, 7, 3, col, 2);
    ctx.restore();
  }

  ctx.beginPath();
  ctx.moveTo(54, 410);
  ctx.lineTo(54, 336);
  ctx.arc(91, 336, 37, Math.PI, 0);
  ctx.lineTo(128, 410);
  ctx.closePath();
  ctx.fillStyle = '#C98A54';
  ctx.fill();
  ctx.lineWidth = 4.5;
  ctx.strokeStyle = OUTLINE_COLOR;
  ctx.stroke();
  drawCozyCircle(ctx, 112, 368, 6.5, '#FFE066', 3);

  if (windowGlow) {
    ctx.save();
    ctx.fillStyle = `rgba(255, 224, 102, ${0.32 + Math.sin(time * 2.5) * 0.08})`;
    ctx.beginPath();
    ctx.arc(91, 224, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  drawCozyCircle(ctx, 91, 224, 28, windowGlow ? '#FFE066' : '#FFF9DB', 4.5);
  ctx.strokeStyle = '#D49A6A';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(65, 224);
  ctx.lineTo(117, 224);
  ctx.moveTo(91, 198);
  ctx.lineTo(91, 250);
  ctx.stroke();
  drawCozyCircle(ctx, 91, 224, 28, 'rgba(255, 255, 255, 0)', 4.5);

  drawCozyRoundedRect(ctx, 56, 250, 70, 16, 6, '#B07D4F', 3.5);
  drawCozyEllipse(ctx, 74, 248, 8, 6, '#FF8FAB', 2.5);
  drawCozyEllipse(ctx, 92, 246, 8, 6, '#FFE066', 2.5);
  drawCozyEllipse(ctx, 110, 248, 8, 6, '#74C0FC', 2.5);

  drawHomeExtras(ctx, homeDecor, time, false);
  ctx.restore();
}

export function drawCakeRocket(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number,
  homeDecor: HomeDecorState = DEFAULT_DECOR
): void {
  ctx.save();
  ctx.translate(x, y);

  ctx.fillStyle = 'rgba(62, 39, 35, 0.22)';
  ctx.beginPath();
  ctx.ellipse(88, 434, 96, 22, 0, 0, Math.PI * 2);
  ctx.fill();

  for (let i = 0; i < 3; i++) {
    const t = (time * 1.4 + i * 0.33) % 1;
    ctx.save();
    ctx.globalAlpha = 1 - t;
    drawCozyCircle(ctx, 72 + i * 16, 405 + t * 28, 10 + t * 6, i % 2 === 0 ? '#FFE066' : '#FFAFCC', 0);
    ctx.restore();
  }

  ctx.beginPath();
  ctx.moveTo(28, 300);
  ctx.lineTo(-10, 386);
  ctx.lineTo(36, 376);
  ctx.closePath();
  ctx.fillStyle = '#E6A96E';
  ctx.fill();
  ctx.lineWidth = 4.5;
  ctx.strokeStyle = OUTLINE_COLOR;
  ctx.lineJoin = 'round';
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(148, 300);
  ctx.lineTo(186, 386);
  ctx.lineTo(140, 376);
  ctx.closePath();
  ctx.fillStyle = '#E6A96E';
  ctx.fill();
  ctx.stroke();

  const bodyGrad = ctx.createLinearGradient(20, 100, 156, 390);
  bodyGrad.addColorStop(0, '#FFF8E7');
  bodyGrad.addColorStop(1, '#F5DFC0');
  ctx.beginPath();
  ctx.moveTo(24, 390);
  ctx.lineTo(24, 175);
  ctx.quadraticCurveTo(88, 18, 152, 175);
  ctx.lineTo(152, 390);
  ctx.closePath();
  ctx.fillStyle = bodyGrad;
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = OUTLINE_COLOR;
  ctx.lineJoin = 'round';
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(24, 176);
  ctx.quadraticCurveTo(88, 18, 152, 176);
  ctx.quadraticCurveTo(132, 198, 110, 178);
  ctx.quadraticCurveTo(88, 200, 66, 178);
  ctx.quadraticCurveTo(44, 198, 24, 176);
  ctx.closePath();
  ctx.fillStyle = makeRoofFill(ctx, homeDecor, 24, 48, 152, 192);
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = OUTLINE_COLOR;
  ctx.stroke();

  drawCozyCircle(ctx, 88, 232, 30, '#D0BFFF', 4.5);
  drawCozyCircle(ctx, 88, 232, 22, '#FFE066', 3.5);
  drawCozyCircle(ctx, 80, 224, 6, '#FFFFFF', 0);

  drawCozyRoundedRect(ctx, 56, 302, 64, 88, 26, '#C98A54', 4.5);
  drawCozyCircle(ctx, 104, 348, 6, '#FFE066', 2.8);

  drawStarShape(ctx, 88, 134, 14, 6.5, 5);
  ctx.fillStyle = '#FFE066';
  ctx.fill();
  ctx.lineWidth = 2.8;
  ctx.strokeStyle = OUTLINE_COLOR;
  ctx.stroke();

  drawHomeExtras(ctx, homeDecor, time, true);
  ctx.restore();
}

export function drawHomePreview(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  homeDecor: HomeDecorState,
  isRocket: boolean,
  time: number
): void {
  ctx.clearRect(0, 0, width, height);
  const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
  if (isRocket) {
    bgGrad.addColorStop(0, '#1B1C42');
    bgGrad.addColorStop(1, '#4A3C8A');
  } else {
    bgGrad.addColorStop(0, '#AEE6FF');
    bgGrad.addColorStop(0.75, '#E9FBFF');
    bgGrad.addColorStop(1, '#99D679');
  }
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  if (isRocket) {
    drawTwinklingStars(ctx, time, 0, width, 16);
  }
  ctx.save();
  ctx.fillStyle = isRocket ? '#B3A8CC' : '#8FD054';
  ctx.fillRect(0, height - 58, width, 58);
  ctx.strokeStyle = OUTLINE_COLOR;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(0, height - 58);
  ctx.lineTo(width, height - 58);
  ctx.stroke();
  ctx.restore();

  const scale = Math.min(width / 230, (height - 20) / 450);
  ctx.save();
  ctx.translate(width / 2 - 90 * scale, height - 48 - (isRocket ? 426 : 408) * scale);
  ctx.scale(scale, scale);
  if (isRocket) {
    drawCakeRocket(ctx, 0, 0, time, homeDecor);
  } else {
    drawCookieHouse(ctx, 0, 0, time, false, homeDecor);
  }
  ctx.restore();
}
