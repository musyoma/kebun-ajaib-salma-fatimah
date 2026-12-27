import { LEVELS } from '../levels/levelData';
import { OUTLINE_COLOR, type HatId, type HomeDecorState } from '../types';
import type { CanvasTransform } from '../engine/inputHandler';
import { MiniGameEngine, type BushSlot } from '../engine/miniGameEngine';
import { drawBackground } from './backgroundRenderer';
import { drawSisters } from './charactersRenderer';
import { drawCozyCircle, drawCozyEllipse, drawCuteFace, drawGroundShadow } from './drawUtils';
import { drawParticle } from './entityRenderer';

export class MiniGameRenderer {
  private ctx: CanvasRenderingContext2D;

  constructor(canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Could not acquire 2D canvas context');
    this.ctx = ctx;
  }

  public render(
    engine: MiniGameEngine,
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

    // Festive Cake Party backdrop (Level 5 palette, no combat grid)
    drawBackground(
      ctx,
      LEVELS[4].palette,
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

    drawSisters(ctx, engine.sisters, equippedHat, 'day');

    // 9 cozy leafy bushes with cute hungry monsters peeking out!
    for (const slot of engine.slots) {
      drawBushSlot(ctx, slot);
    }

    for (const pt of engine.particles) {
      drawParticle(ctx, pt);
    }

    ctx.restore();
  }
}

function drawBushSlot(ctx: CanvasRenderingContext2D, slot: BushSlot): void {
  ctx.save();
  ctx.translate(slot.x, slot.y);

  drawGroundShadow(ctx, 0, 26, 78, 16, 0.22);

  // Back bush shadow hole
  drawCozyEllipse(ctx, 0, -4, 62, 22, '#3B6E4C', 4);

  // Monster peeking out from behind the front bush layer!
  if (slot.occupant) {
    const occ = slot.occupant;
    const riseY = 24 - occ.peekProgress * 74;
    ctx.save();
    ctx.beginPath();
    ctx.rect(-80, -140, 160, 146);
    ctx.clip();

    ctx.translate(0, riseY + Math.sin(occ.bobPhase) * 3);
    const expr = occ.state === 'fed' ? 'full' : 'happy';

    if (occ.type === 'sleepy_monster') {
      drawCozyCircle(ctx, 0, -12, 34, '#B59EE8', 4.2);
      drawCozyEllipse(ctx, 0, -34, 24, 10, '#FFD6A5', 3.5);
      drawCuteFace(ctx, 0, -12, 11, expr, 0.95);
    } else if (occ.type === 'hungry_beetle') {
      drawCozyCircle(ctx, 0, -12, 33, '#FF8A80', 4.2);
      drawCozyCircle(ctx, -16, -24, 7, '#FFE082', 0);
      drawCozyCircle(ctx, 18, -20, 6, '#FFE082', 0);
      drawCuteFace(ctx, 0, -10, 11, expr, 0.92);
    } else {
      drawCozyCircle(ctx, 0, -12, 33, '#96F2D7', 4.2);
      ctx.strokeStyle = OUTLINE_COLOR;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-14, -42);
      ctx.lineTo(-20, -56);
      ctx.moveTo(14, -42);
      ctx.lineTo(20, -56);
      ctx.stroke();
      drawCozyCircle(ctx, -20, -58, 5, '#FFE066', 2.2);
      drawCozyCircle(ctx, 20, -58, 5, '#FFE066', 2.2);
      drawCuteFace(ctx, 0, -12, 11, expr, 0.92);
    }

    // Little cupcake icon floating beside peeking monster!
    ctx.font = 'bold 26px "Fredoka", "Nunito", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(occ.state === 'fed' ? '❤️' : '🧁', 38, -32);

    ctx.restore();
  }

  // Front fluffy leafy bush covering bottom of the hole
  drawCozyCircle(ctx, -38, 12, 28, '#69B842', 4);
  drawCozyCircle(ctx, 38, 12, 28, '#69B842', 4);
  drawCozyCircle(ctx, 0, 8, 34, '#8AD85F', 4);
  drawCozyCircle(ctx, -22, 18, 22, '#95E16B', 0);
  drawCozyCircle(ctx, 22, 18, 22, '#95E16B', 0);
  // Cute tiny pastel flowers on bush
  drawCozyCircle(ctx, -34, 6, 5.5, '#FF8FAB', 2);
  drawCozyCircle(ctx, 32, 10, 5.5, '#FFE066', 2);
  drawCozyCircle(ctx, -2, 22, 5, '#FFFFFF', 2);

  ctx.restore();
}
