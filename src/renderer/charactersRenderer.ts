import { OUTLINE_COLOR, type HatId, type SisterActorState, type SistersState, type WorldId } from '../types';
import {
  drawCozyCircle,
  drawCozyEllipse,
  drawCozyRoundedRect,
  drawCuteFace,
  drawGroundShadow,
  drawHat,
  drawStarShape,
  type Expression,
} from './drawUtils';

export function drawSisters(
  ctx: CanvasRenderingContext2D,
  sisters: SistersState,
  equippedHat: HatId,
  world: WorldId = 'day'
): void {
  drawSalma(ctx, 78, 608, sisters.salma, equippedHat, world);
  drawFatimah(ctx, 158, 622, sisters.fatimah, equippedHat, world);
}

function drawSpeechBubble(ctx: CanvasRenderingContext2D, x: number, y: number, text: string): void {
  ctx.save();
  ctx.font = '800 13px "Fredoka", "Nunito", sans-serif';
  const metrics = ctx.measureText(text);
  const bw = Math.max(66, metrics.width + 20);
  const bh = 28;
  drawCozyRoundedRect(ctx, x - bw / 2, y - bh, bw, bh, 12, '#FFFDF5', 3);
  ctx.fillStyle = '#FFFDF5';
  ctx.beginPath();
  ctx.moveTo(x - 6, y - 2);
  ctx.lineTo(x + 6, y - 2);
  ctx.lineTo(x, y + 7);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = OUTLINE_COLOR;
  ctx.beginPath();
  ctx.moveTo(x - 6, y - 1);
  ctx.lineTo(x, y + 7);
  ctx.lineTo(x + 6, y - 1);
  ctx.stroke();

  ctx.fillStyle = OUTLINE_COLOR;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y - bh / 2 + 1);
  ctx.restore();
}

function drawMiniLantern(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(255, 224, 102, 0.38)';
  ctx.beginPath();
  ctx.arc(0, 12, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = OUTLINE_COLOR;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 5);
  ctx.stroke();
  drawCozyRoundedRect(ctx, -7, 5, 14, 16, 5, '#FFE066', 2.8);
  drawCozyCircle(ctx, 0, 13, 3.5, '#FFFFFF', 0);
  ctx.restore();
}

function drawAstronautGlassDome(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(200, 240, 255, 0.24)';
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = OUTLINE_COLOR;
  ctx.stroke();
  // Glossy curved shine
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(cx - 2, cy - 2, r * 0.72, Math.PI * 1.12, Math.PI * 1.54);
  ctx.stroke();
  ctx.restore();
}

function drawSalma(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  state: SisterActorState,
  equippedHat: HatId,
  world: WorldId
): void {
  const cheering = state.cheerTimer > 0;
  const isNight = world === 'night';
  const isMoon = world === 'moon';
  const moonFloat = isMoon ? 10 + Math.sin(state.idlePhase * 0.75) * 9 : 0;
  const sway = Math.sin(state.idlePhase) * (cheering ? 0.08 : 0.032);
  const jumpY =
    (cheering ? Math.abs(Math.sin(state.idlePhase * 1.9)) * 22 : Math.sin(state.idlePhase * 2) * 1.5) +
    moonFloat;

  ctx.save();
  ctx.translate(x, y);

  drawGroundShadow(ctx, 0, 8, cheering || isMoon ? 22 : 30, 9, isMoon ? 0.16 : 0.22);

  ctx.translate(0, -jumpY);
  ctx.rotate(sway);

  // Legs & boots
  drawCozyRoundedRect(ctx, -14, -18, 10, 20, 5, isNight ? '#D0BFFF' : isMoon ? '#F8F9FA' : '#FFE0B5', 3);
  drawCozyRoundedRect(ctx, 4, -18, 10, 20, 5, isNight ? '#D0BFFF' : isMoon ? '#F8F9FA' : '#FFE0B5', 3);
  drawCozyRoundedRect(ctx, -16, -2, 15, 11, 5, isMoon ? '#74C0FC' : '#FFD166', 3);
  drawCozyRoundedRect(ctx, 3, -2, 15, 11, 5, isMoon ? '#74C0FC' : '#FFD166', 3);

  // Arms
  const armAngle = cheering ? -0.95 + Math.sin(state.idlePhase * 2.5) * 0.22 : 0.28 + Math.sin(state.idlePhase) * 0.1;
  ctx.save();
  ctx.translate(-18, -54);
  ctx.rotate(-armAngle);
  drawCozyRoundedRect(ctx, -6, 0, 11, 28, 5, isNight ? '#B197FC' : isMoon ? '#FFFFFF' : '#FFE0B5', 3);
  ctx.restore();

  ctx.save();
  ctx.translate(18, -54);
  ctx.rotate(armAngle);
  drawCozyRoundedRect(ctx, -5, 0, 11, 28, 5, isNight ? '#B197FC' : isMoon ? '#FFFFFF' : '#FFE0B5', 3);
  if (isNight) {
    drawMiniLantern(ctx, 0, 26);
  }
  ctx.restore();

  // Outfit: Day garden dress / Night star pajamas / Moon spacesuit
  ctx.beginPath();
  ctx.moveTo(-18, -62);
  ctx.lineTo(18, -62);
  ctx.lineTo(28, -14);
  ctx.lineTo(-28, -14);
  ctx.closePath();
  ctx.fillStyle = isNight ? '#B197FC' : isMoon ? '#F1F3F5' : '#8CE99A';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = OUTLINE_COLOR;
  ctx.lineJoin = 'round';
  ctx.stroke();

  if (isNight) {
    // Pajama star dots
    drawStarShape(ctx, -10, -40, 5.5, 2.5, 5);
    ctx.fillStyle = '#FFE066';
    ctx.fill();
    drawStarShape(ctx, 10, -28, 5, 2.3, 5);
    ctx.fill();
    drawStarShape(ctx, 6, -48, 4.5, 2, 5);
    ctx.fill();
  } else if (isMoon) {
    // Spacesuit chest badge
    drawCozyRoundedRect(ctx, -12, -48, 24, 18, 6, '#74C0FC', 2.8);
    drawCozyCircle(ctx, -5, -39, 3, '#FF8FAB', 0);
    drawCozyCircle(ctx, 5, -39, 3, '#FFE066', 0);
  } else {
    drawCozyRoundedRect(ctx, -14, -50, 28, 30, 8, '#FFF5E1', 3);
    drawCozyRoundedRect(ctx, -8, -35, 16, 11, 4, '#FFD166', 2.2);
  }

  // Curly fluffy hair (Salma, 7 years old)
  const hairColor = '#5D4037';
  const curls: Array<[number, number, number]> = [
    [-26, -86, 15],
    [26, -86, 15],
    [-30, -70, 14],
    [30, -70, 14],
    [-20, -104, 16],
    [20, -104, 16],
    [0, -110, 17],
    [-10, -112, 13],
    [12, -111, 13],
    [-28, -56, 11],
    [28, -56, 11],
  ];
  for (const [cx, cy, r] of curls) {
    drawCozyCircle(ctx, cx, cy, r, hairColor, 3.5);
  }

  drawCozyCircle(ctx, 0, -86, 25, '#FFE5C8', 4);
  drawCozyCircle(ctx, -16, -104, 9.5, hairColor, 3);
  drawCozyCircle(ctx, -3, -108, 10.5, hairColor, 3);
  drawCozyCircle(ctx, 11, -107, 9.5, hairColor, 3);
  drawCozyCircle(ctx, 21, -100, 8.5, hairColor, 3);

  drawCozyCircle(ctx, 21, -106, 6.5, '#FF8FAB', 2.5);
  drawCozyCircle(ctx, 21, -106, 2.8, '#FFE066', 0);

  const expr: Expression = cheering ? 'dancing' : state.isBlinking ? 'blink' : 'happy';
  drawCuteFace(ctx, 2, -85, 8.5, expr, 0.85);

  if (isMoon) {
    drawAstronautGlassDome(ctx, 0, -86, 36);
  }

  if (equippedHat !== 'none' && !isMoon) {
    drawHat(ctx, equippedHat, 0, -118, 0.9);
  } else if (equippedHat !== 'none' && isMoon) {
    drawHat(ctx, equippedHat, 0, -124, 0.78);
  }

  ctx.restore();

  if (state.cheerTimer > 0 && state.speechText) {
    drawSpeechBubble(ctx, x, y - 148 - jumpY * 0.5, state.speechText);
  }
}

function drawFatimah(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  state: SisterActorState,
  equippedHat: HatId,
  world: WorldId
): void {
  const cheering = state.cheerTimer > 0;
  const isNight = world === 'night';
  const isMoon = world === 'moon';
  const moonFloat = isMoon ? 12 + Math.sin(state.idlePhase * 0.8 + 1.2) * 10 : 0;
  const sway = Math.sin(state.idlePhase) * (cheering ? 0.11 : 0.04);
  const jumpY =
    (cheering ? Math.abs(Math.sin(state.idlePhase * 2.2)) * 26 : Math.sin(state.idlePhase * 2 + 1) * 1.4) +
    moonFloat;

  ctx.save();
  ctx.translate(x, y);

  drawGroundShadow(ctx, 0, 7, cheering || isMoon ? 18 : 24, 8, isMoon ? 0.15 : 0.22);

  ctx.translate(0, -jumpY);
  ctx.rotate(sway);

  drawCozyRoundedRect(ctx, -11, -14, 9, 14, 4.5, isNight ? '#FFD8A8' : isMoon ? '#F1F3F5' : '#FFE5C8', 3);
  drawCozyRoundedRect(ctx, 2, -14, 9, 14, 4.5, isNight ? '#FFD8A8' : isMoon ? '#F1F3F5' : '#FFE5C8', 3);
  drawCozyEllipse(ctx, -8, 1, 8, 5.5, isMoon ? '#74C0FC' : '#FF8FAB', 3);
  drawCozyEllipse(ctx, 8, 1, 8, 5.5, isMoon ? '#74C0FC' : '#FF8FAB', 3);

  const leftWave = cheering ? -1.15 + Math.sin(state.idlePhase * 3.8) * 0.55 : 0.42;
  const rightWave = cheering ? 1.15 + Math.sin(state.idlePhase * 3.8 + 0.8) * 0.55 : -0.42;

  ctx.save();
  ctx.translate(-15, -40);
  ctx.rotate(leftWave);
  drawCozyRoundedRect(ctx, -5, 0, 10, 20, 5, isNight ? '#FFD8A8' : isMoon ? '#FFFFFF' : '#FFE5C8', 3);
  ctx.restore();

  ctx.save();
  ctx.translate(15, -40);
  ctx.rotate(rightWave);
  drawCozyRoundedRect(ctx, -5, 0, 10, 20, 5, isNight ? '#FFD8A8' : isMoon ? '#FFFFFF' : '#FFE5C8', 3);
  if (isNight) {
    drawMiniLantern(ctx, 0, 18);
  }
  ctx.restore();

  // Cute dress / night polka-dot pajamas / pastel pink spacesuit
  ctx.beginPath();
  ctx.moveTo(-15, -46);
  ctx.lineTo(15, -46);
  ctx.lineTo(24, -10);
  ctx.lineTo(-24, -10);
  ctx.closePath();
  ctx.fillStyle = isNight ? '#FFC078' : isMoon ? '#FFF0F6' : '#FFAFCC';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = OUTLINE_COLOR;
  ctx.lineJoin = 'round';
  ctx.stroke();

  if (isNight) {
    drawCozyCircle(ctx, -8, -30, 3.5, '#FFFFFF', 0);
    drawCozyCircle(ctx, 9, -24, 3.5, '#FFFFFF', 0);
    drawCozyCircle(ctx, 4, -36, 3, '#FFFFFF', 0);
  } else {
    drawStarShape(ctx, 0, -28, 8.5, 4, 5);
    ctx.fillStyle = '#FFE066';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.stroke();
  }

  // Straight bob hair with flat bangs (Fatimah, 2 years old)
  const hairColor = '#4E342E';
  ctx.beginPath();
  ctx.moveTo(-25, -52);
  ctx.quadraticCurveTo(-28, -88, 0, -90);
  ctx.quadraticCurveTo(28, -88, 25, -52);
  ctx.quadraticCurveTo(0, -48, -25, -52);
  ctx.closePath();
  ctx.fillStyle = hairColor;
  ctx.fill();
  ctx.lineWidth = 3.8;
  ctx.strokeStyle = OUTLINE_COLOR;
  ctx.stroke();

  drawCozyCircle(ctx, 0, -68, 22, '#FFE5C8', 4);

  ctx.beginPath();
  ctx.moveTo(-21, -69);
  ctx.lineTo(-21, -74);
  ctx.quadraticCurveTo(0, -94, 21, -74);
  ctx.lineTo(21, -69);
  ctx.lineTo(-21, -69);
  ctx.closePath();
  ctx.fillStyle = hairColor;
  ctx.fill();
  ctx.lineWidth = 3.2;
  ctx.strokeStyle = OUTLINE_COLOR;
  ctx.lineJoin = 'round';
  ctx.stroke();

  drawStarShape(ctx, -14, -76, 6, 3, 5);
  ctx.fillStyle = '#74C0FC';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = OUTLINE_COLOR;
  ctx.stroke();

  const expr: Expression = cheering ? 'dancing' : state.isBlinking ? 'blink' : 'happy';
  drawCuteFace(ctx, 1, -63, 7.5, expr, 0.8);

  if (isMoon) {
    drawAstronautGlassDome(ctx, 0, -68, 30);
  }

  if (equippedHat !== 'none' && !isMoon) {
    drawHat(ctx, equippedHat, 0, -88, 0.78);
  } else if (equippedHat !== 'none' && isMoon) {
    drawHat(ctx, equippedHat, 0, -98, 0.68);
  }

  ctx.restore();

  if (state.cheerTimer > 0 && state.speechText) {
    drawSpeechBubble(ctx, x, y - 120 - jumpY * 0.5, state.speechText);
  }
}
