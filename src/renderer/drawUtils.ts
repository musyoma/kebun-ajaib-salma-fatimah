import { OUTLINE_COLOR, type HatId } from '../types';

export function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export function drawCozyRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill: string | CanvasGradient,
  lineWidth = 4
): void {
  roundRectPath(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  if (lineWidth > 0) {
    ctx.lineWidth = lineWidth;
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
}

export function drawCozyCircle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  fill: string | CanvasGradient,
  lineWidth = 4
): void {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  if (lineWidth > 0) {
    ctx.lineWidth = lineWidth;
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.stroke();
  }
}

export function drawCozyEllipse(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  fill: string | CanvasGradient,
  lineWidth = 4,
  rotation = 0
): void {
  ctx.save();
  ctx.translate(x, y);
  if (rotation !== 0) ctx.rotate(rotation);
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  if (lineWidth > 0) {
    ctx.lineWidth = lineWidth;
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.stroke();
  }
  ctx.restore();
}

export function drawGroundShadow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry = 11,
  alpha = 0.2
): void {
  ctx.save();
  ctx.fillStyle = `rgba(62, 39, 35, ${alpha})`;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export type Expression = 'happy' | 'blink' | 'surprised' | 'sleepy' | 'dancing' | 'full';

export function drawCuteFace(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  spacing: number,
  expr: Expression,
  scale = 1
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  // Rosy pastel cheeks
  ctx.fillStyle = expr === 'full' ? 'rgba(255, 118, 148, 0.8)' : 'rgba(255, 158, 181, 0.65)';
  ctx.beginPath();
  ctx.ellipse(-spacing - 8, 9, 8.5, 5.5, 0, 0, Math.PI * 2);
  ctx.ellipse(spacing + 8, 9, 8.5, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = OUTLINE_COLOR;
  ctx.fillStyle = OUTLINE_COLOR;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Eyes
  for (const side of [-1, 1]) {
    const ex = side * spacing;
    if (expr === 'blink' || expr === 'sleepy') {
      ctx.lineWidth = 3.6;
      ctx.beginPath();
      ctx.arc(ex, 0, 5.5, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    } else if (expr === 'dancing' || expr === 'full') {
      ctx.lineWidth = 3.8;
      ctx.beginPath();
      ctx.arc(ex, 2, 6, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(ex, -1, expr === 'surprised' ? 6.2 : 5.2, 0, Math.PI * 2);
      ctx.fill();
      // White sparkle highlight
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(ex - 2, -3, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = OUTLINE_COLOR;
    }
  }

  // Mouth
  ctx.lineWidth = 3.4;
  if (expr === 'surprised') {
    ctx.beginPath();
    ctx.arc(0, 10, 4.8, 0, Math.PI * 2);
    ctx.fillStyle = '#FF9EB5';
    ctx.fill();
    ctx.stroke();
  } else if (expr === 'sleepy') {
    ctx.beginPath();
    ctx.arc(0, 11, 3.8, 0, Math.PI * 2);
    ctx.stroke();
  } else if (expr === 'dancing' || expr === 'full') {
    ctx.beginPath();
    ctx.moveTo(-9, 8);
    ctx.quadraticCurveTo(0, 19, 9, 8);
    ctx.closePath();
    ctx.fillStyle = '#FF8FAB';
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(0, 7, 7, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }

  ctx.restore();
}

export function drawStarShape(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  points = 5
): void {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / points - Math.PI / 2;
    const px = cx + Math.cos(angle) * r;
    const py = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

export function drawHeartShape(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number
): void {
  ctx.beginPath();
  ctx.moveTo(cx, cy + size * 0.45);
  ctx.bezierCurveTo(
    cx - size * 0.85,
    cy - size * 0.15,
    cx - size * 0.65,
    cy - size * 0.9,
    cx,
    cy - size * 0.3
  );
  ctx.bezierCurveTo(
    cx + size * 0.65,
    cy - size * 0.9,
    cx + size * 0.85,
    cy - size * 0.15,
    cx,
    cy + size * 0.45
  );
  ctx.closePath();
}

export function drawHat(
  ctx: CanvasRenderingContext2D,
  hat: HatId,
  x: number,
  y: number,
  scale = 1
): void {
  if (hat === 'none') return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  if (hat === 'daisy_hat') {
    drawCozyEllipse(ctx, 0, 2, 22, 8, '#A9E34B', 3.5);
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI * 2) / 6;
      drawCozyCircle(ctx, Math.cos(a) * 9, -7 + Math.sin(a) * 5, 5.5, '#FFFFFF', 2.5);
    }
    drawCozyCircle(ctx, 0, -7, 5, '#FFE066', 2.5);
  } else if (hat === 'strawberry_hat') {
    ctx.beginPath();
    ctx.moveTo(-18, 2);
    ctx.quadraticCurveTo(0, -30, 18, 2);
    ctx.closePath();
    ctx.fillStyle = '#FF758F';
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.stroke();
    // Seeds
    ctx.fillStyle = '#FFF3C4';
    ctx.beginPath();
    ctx.arc(-6, -6, 2, 0, Math.PI * 2);
    ctx.arc(5, -8, 2, 0, Math.PI * 2);
    ctx.arc(0, -14, 2, 0, Math.PI * 2);
    ctx.fill();
    // Green stem leaf
    drawCozyEllipse(ctx, 0, -19, 8, 4, '#74C655', 2.5);
  } else if (hat === 'mushroom_hat') {
    ctx.beginPath();
    ctx.moveTo(-22, 4);
    ctx.quadraticCurveTo(-20, -24, 0, -24);
    ctx.quadraticCurveTo(20, -24, 22, 4);
    ctx.closePath();
    ctx.fillStyle = '#C77DFF';
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.stroke();
    drawCozyCircle(ctx, -9, -8, 4.5, '#FFFFFF', 0);
    drawCozyCircle(ctx, 8, -6, 5, '#FFFFFF', 0);
    drawCozyCircle(ctx, 0, -16, 3.8, '#FFFFFF', 0);
  } else if (hat === 'rainbow_crown') {
    const colors = ['#FF8FAB', '#FFD166', '#8CE99A', '#74C0FC', '#C77DFF'];
    ctx.beginPath();
    ctx.moveTo(-18, 4);
    ctx.lineTo(-20, -15);
    ctx.lineTo(-8, -5);
    ctx.lineTo(0, -21);
    ctx.lineTo(8, -5);
    ctx.lineTo(20, -15);
    ctx.lineTo(18, 4);
    ctx.closePath();
    const grad = ctx.createLinearGradient(-20, 0, 20, 0);
    colors.forEach((c, idx) => grad.addColorStop(idx / (colors.length - 1), c));
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.lineJoin = 'round';
    ctx.stroke();
    drawCozyCircle(ctx, 0, -18, 4, '#FFF3B0', 2);
  } else if (hat === 'cake_chef_hat') {
    drawCozyCircle(ctx, -11, -12, 10, '#FFFFFF', 3);
    drawCozyCircle(ctx, 11, -12, 10, '#FFFFFF', 3);
    drawCozyCircle(ctx, 0, -18, 12, '#FFFFFF', 3);
    drawCozyRoundedRect(ctx, -16, -6, 32, 12, 4, '#FFF5E1', 3);
    // Tiny cherry on top
    drawCozyCircle(ctx, 0, -28, 4.5, '#FF6B81', 2.2);
  } else if (hat === 'boss_cake_crown') {
    // Royal Cake King Crown!
    ctx.beginPath();
    ctx.moveTo(-22, 6);
    ctx.lineTo(-24, -14);
    ctx.lineTo(-10, -4);
    ctx.lineTo(0, -22);
    ctx.lineTo(10, -4);
    ctx.lineTo(24, -14);
    ctx.lineTo(22, 6);
    ctx.closePath();
    const grad = ctx.createLinearGradient(0, -22, 0, 6);
    grad.addColorStop(0, '#FFF3B0');
    grad.addColorStop(1, '#FFB703');
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.lineWidth = 3.6;
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.lineJoin = 'round';
    ctx.stroke();
    // Pink frosting trim & cherry gem
    drawCozyRoundedRect(ctx, -22, 0, 44, 8, 4, '#FF8FAB', 3);
    drawCozyCircle(ctx, 0, -22, 5.5, '#FF5D8F', 2.5);
    drawCozyCircle(ctx, -12, -10, 3.2, '#74C0FC', 1.8);
    drawCozyCircle(ctx, 12, -10, 3.2, '#8CE99A', 1.8);
  } else if (hat === 'pajama_hat') {
    // Cozy striped sleeping nightcap with fluffy pom-pom!
    ctx.beginPath();
    ctx.moveTo(-20, 6);
    ctx.quadraticCurveTo(-8, -32, 24, -18);
    ctx.quadraticCurveTo(10, -8, 20, 6);
    ctx.closePath();
    ctx.fillStyle = '#9775FA';
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.lineJoin = 'round';
    ctx.stroke();
    // Yellow stripe & white brim
    drawCozyRoundedRect(ctx, -21, 0, 42, 9, 4.5, '#FFF3B0', 3);
    drawCozyCircle(ctx, 25, -17, 7, '#FFFFFF', 2.8);
  } else if (hat === 'astronaut_helmet') {
    // Cute golden-rimmed translucent glass astronaut helmet!
    drawCozyRoundedRect(ctx, -22, 2, 44, 10, 5, '#FFE066', 3);
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, -12, 22, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(180, 232, 255, 0.36)';
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.stroke();
    // Cute white curved glass shine
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(-3, -13, 14, Math.PI * 1.12, Math.PI * 1.55);
    ctx.stroke();
    ctx.restore();
    // Tiny cute antenna with glowing tip
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -34);
    ctx.lineTo(0, -42);
    ctx.stroke();
    drawCozyCircle(ctx, 0, -44, 4.5, '#FF8FAB', 2.2);
  }

  ctx.restore();
}
