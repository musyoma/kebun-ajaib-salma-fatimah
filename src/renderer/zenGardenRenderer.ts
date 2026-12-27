import { LEVELS } from '../levels/levelData';
import { OUTLINE_COLOR, type HatId, type HomeDecorState } from '../types';
import type { CanvasTransform } from '../engine/inputHandler';
import { ZenGardenEngine, type ZenCat, type ZenPot } from '../engine/zenGardenEngine';
import { drawBackground } from './backgroundRenderer';
import { drawSisters } from './charactersRenderer';
import {
  drawCozyCircle,
  drawCozyEllipse,
  drawCozyRoundedRect,
  drawCuteFace,
  drawGroundShadow,
  drawHat,
} from './drawUtils';
import { drawParticle, drawPlantPreview, drawStarEntity } from './entityRenderer';

export class ZenGardenRenderer {
  private ctx: CanvasRenderingContext2D;

  constructor(canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Could not acquire 2D canvas context');
    this.ctx = ctx;
  }

  public render(
    engine: ZenGardenEngine,
    transform: CanvasTransform,
    homeDecor: HomeDecorState,
    equippedHat: HatId
  ): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(transform.dpr, transform.dpr);

    const viewLeft = -transform.offsetX / transform.scale;
    const viewTop = -transform.offsetY / transform.scale;
    const viewRight = viewLeft + transform.width / transform.scale;
    const viewBottom = viewTop + transform.height / transform.scale;

    ctx.translate(transform.offsetX, transform.offsetY);
    ctx.scale(transform.scale, transform.scale);

    // Calm sunny meadow background with NO combat grid
    drawBackground(
      ctx,
      LEVELS[0].palette,
      engine.time,
      false,
      0,
      viewLeft,
      viewTop,
      viewRight,
      viewBottom,
      homeDecor,
      false
    );

    // Cozy stepping-stone garden path for the wandering cat!
    for (let sx = 240; sx < 1210; sx += 92) {
      drawCozyEllipse(ctx, sx, 646, 32, 13, '#F2DEC2', 3);
    }

    // Salma & Fatimah standing peacefully beside the decorated Cookie House!
    drawSisters(ctx, engine.sisters, equippedHat, 'day');

    // Cute potted plants!
    for (const pot of engine.pots) {
      drawZenPot(ctx, pot, equippedHat, engine.time);
    }

    // Cute visiting Village Cat!
    if (engine.cat.active) {
      drawVillageCat(ctx, engine.cat);
    }

    // Particles (water drops, hearts, confetti, floating "+30 ⭐")
    for (const pt of engine.particles) {
      drawParticle(ctx, pt);
    }

    // Stars on top so Fatimah always taps them easily
    for (const st of engine.stars) {
      drawStarEntity(ctx, st);
    }

    ctx.restore();
  }
}

function drawZenPot(
  ctx: CanvasRenderingContext2D,
  pot: ZenPot,
  equippedHat: HatId,
  time: number
): void {
  ctx.save();
  ctx.translate(pot.x, pot.y);

  drawGroundShadow(ctx, 0, 26, 44, 12, 0.22);

  // Warm happy bloom aura when freshly watered!
  if (pot.bloomTimer > 0) {
    const pulse = 1 + Math.sin(time * 6) * 0.08;
    ctx.fillStyle = `rgba(255, 224, 102, ${Math.min(0.45, pot.bloomTimer * 0.2)})`;
    ctx.beginPath();
    ctx.arc(0, -48, 56 * pulse, 0, Math.PI * 2);
    ctx.fill();
  }

  // Cute terracotta pot!
  ctx.beginPath();
  ctx.moveTo(-36, -12);
  ctx.lineTo(36, -12);
  ctx.lineTo(27, 26);
  ctx.lineTo(-27, 26);
  ctx.closePath();
  ctx.fillStyle = '#E09F7D';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = OUTLINE_COLOR;
  ctx.lineJoin = 'round';
  ctx.stroke();
  drawCozyRoundedRect(ctx, -41, -22, 82, 14, 7, '#F0B796', 4);

  // Cute plant inside pot
  ctx.save();
  ctx.translate(0, -34);
  ctx.rotate(Math.sin(pot.swayPhase) * (pot.bloomTimer > 0 ? 0.09 : 0.045));
  ctx.scale(pot.squashX, pot.squashY);
  drawPlantPreview(ctx, pot.plantType, 0, 0, pot.bloomTimer > 0, 1);
  if (equippedHat !== 'none') {
    const hatY = pot.plantType === 'glass_dome' ? -24 : pot.plantType === 'pillow_shield' ? -44 : -56;
    drawHat(ctx, equippedHat, 0, hatY, 0.78);
  }
  ctx.restore();

  // Tilting cute pastel watering can animation!
  if (pot.waterAnimTimer > 0) {
    ctx.save();
    ctx.translate(46, -86);
    ctx.rotate(-0.55);
    drawCozyRoundedRect(ctx, -20, -14, 34, 28, 9, '#74C0FC', 3.5);
    ctx.beginPath();
    ctx.moveTo(-18, -2);
    ctx.lineTo(-34, -14);
    ctx.lineTo(-30, -4);
    ctx.closePath();
    ctx.fillStyle = '#A5D8FF';
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

function drawVillageCat(ctx: CanvasRenderingContext2D, cat: ZenCat): void {
  const purring = cat.purrTimer > 0;
  const bounce = purring ? Math.sin(cat.walkPhase * 0.5) * 2 : Math.abs(Math.sin(cat.walkPhase)) * 5;

  ctx.save();
  ctx.translate(cat.x, cat.y - bounce);
  drawGroundShadow(ctx, 0, 20 + bounce, 34, 9, 0.22);
  ctx.scale(-cat.dir, 1); // Face walking direction (default drawn facing left)

  // Wagging tail
  ctx.strokeStyle = OUTLINE_COLOR;
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(26, 2);
  ctx.quadraticCurveTo(44, -18 + Math.sin(cat.walkPhase * 1.4) * 10, 36, -32);
  ctx.stroke();
  ctx.strokeStyle = '#F4A261';
  ctx.lineWidth = 5;
  ctx.stroke();

  // Chubby cat paws
  const legSwing = purring ? 0 : Math.sin(cat.walkPhase) * 4;
  drawCozyEllipse(ctx, -14 + legSwing, 16, 7, 5, '#FFF8E7', 3);
  drawCozyEllipse(ctx, 10 - legSwing, 16, 7, 5, '#FFF8E7', 3);

  // Orange-cream striped tabby body!
  drawCozyEllipse(ctx, 4, 2, 28, 19, '#F4A261', 4);
  drawCozyEllipse(ctx, 2, 8, 18, 10, '#FFF8E7', 0);

  // Cute round cat head
  // Pointed ears
  ctx.beginPath();
  ctx.moveTo(-28, -18);
  ctx.lineTo(-34, -40);
  ctx.lineTo(-14, -26);
  ctx.closePath();
  ctx.fillStyle = '#F4A261';
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = OUTLINE_COLOR;
  ctx.lineJoin = 'round';
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-4, -26);
  ctx.lineTo(4, -40);
  ctx.lineTo(8, -18);
  ctx.closePath();
  ctx.fillStyle = '#E76F51';
  ctx.fill();
  ctx.stroke();

  drawCozyCircle(ctx, -14, -14, 22, '#F4A261', 4);
  // White muzzle patch
  drawCozyEllipse(ctx, -16, -8, 13, 9, '#FFF8E7', 0);

  // Face
  drawCuteFace(ctx, -16, -12, 7.5, purring ? 'dancing' : 'happy', 0.72);

  // Cute little whiskers
  ctx.strokeStyle = OUTLINE_COLOR;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-30, -10);
  ctx.lineTo(-40, -12);
  ctx.moveTo(-30, -6);
  ctx.lineTo(-40, -4);
  ctx.moveTo(-2, -10);
  ctx.lineTo(8, -12);
  ctx.stroke();

  ctx.restore();
}
