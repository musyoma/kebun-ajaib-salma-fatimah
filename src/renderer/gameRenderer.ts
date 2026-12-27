import {
  CELL_H,
  CELL_W,
  GRID_COLS,
  GRID_ROWS,
  GRID_X,
  GRID_Y,
  LOGICAL_HEIGHT,
  LOGICAL_WIDTH,
} from '../types';
import { GameEngine, RAINBOW_DURATION } from '../engine/gameEngine';
import type { CanvasTransform } from '../engine/inputHandler';
import { cellToWorld } from '../entities/plant';
import { drawBackground } from './backgroundRenderer';
import { drawSisters } from './charactersRenderer';
import {
  drawMonster,
  drawParticle,
  drawPlant,
  drawPlantPreview,
  drawProjectile,
  drawStarEntity,
} from './entityRenderer';
import { roundRectPath } from './drawUtils';

export class GameRenderer {
  private ctx: CanvasRenderingContext2D;

  constructor(canvas: HTMLCanvasElement) {
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not acquire 2D canvas context');
    }
    this.ctx = context;
  }

  public render(engine: GameEngine, transform: CanvasTransform): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(transform.dpr, transform.dpr);

    // Compute visible world bounds so sky & grass fill edge-to-edge on any tablet ratio
    const viewLeft = -transform.offsetX / transform.scale;
    const viewTop = -transform.offsetY / transform.scale;
    const viewRight = viewLeft + transform.width / transform.scale;
    const viewBottom = viewTop + transform.height / transform.scale;

    ctx.translate(transform.offsetX, transform.offsetY);
    ctx.scale(transform.scale, transform.scale);

    // Gentle screen shake during Rainbow Rain trigger!
    if (engine.shakeTimer > 0) {
      const mag = (engine.shakeTimer / 0.25) * 4;
      ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
    }

    const rainbowAlpha = engine.rainbowActiveTimer > 0
      ? Math.min(1, engine.rainbowActiveTimer / 0.8) * 0.85
      : 0;

    // 1. Living background (sky, sun, clouds, hills, fence, cookie house, 4x7 checkered lawn)
    drawBackground(
      ctx,
      engine.level.palette,
      engine.bgTime,
      engine.rainbowActiveTimer > 0,
      rainbowAlpha,
      viewLeft,
      viewTop,
      viewRight,
      viewBottom,
      engine.saveData.homeDecor
    );

    // 2. Tile highlights when planting or using shovel
    if (engine.status === 'playing') {
      this.drawGridHighlights(engine);
    }

    // 2.5 Salma & Fatimah standing cheerfully beside the Cookie House / Cake Rocket!
    drawSisters(ctx, engine.sisters, engine.getEquippedHat(), engine.level.world);

    // 3. Draw plants and monsters sorted row by row for natural 2.5D depth
    const equippedHat = engine.getEquippedHat();
    const goldenSunflower = engine.saveData.goldenSunflowerUnlocked;

    for (let r = 0; r < GRID_ROWS; r++) {
      for (const p of engine.plants) {
        if (p.row !== r) continue;
        const isCarried =
          engine.carryingPlant !== null &&
          engine.carryingPlant.row === p.row &&
          engine.carryingPlant.col === p.col;
        drawPlant(ctx, p, equippedHat, goldenSunflower, isCarried);
      }

      const rowMonsters = engine.monsters
        .filter((m) => m.row === r)
        .sort((a, b) => a.x - b.x);
      for (const m of rowMonsters) {
        drawMonster(ctx, m, engine.level.world === 'moon');
      }
    }

    // 4. Projectiles (bubbles & lullaby notes)
    for (const pr of engine.projectiles) {
      drawProjectile(ctx, pr);
    }

    // 5. Soft pastel curtain overlay during Rainbow Rain!
    if (engine.rainbowActiveTimer > 0) {
      const intensity = Math.min(1, engine.rainbowActiveTimer / 0.6);
      const t = (RAINBOW_DURATION - engine.rainbowActiveTimer) * 0.5;
      const grad = ctx.createLinearGradient(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
      grad.addColorStop(0, `rgba(255, 143, 171, ${0.14 * intensity})`);
      grad.addColorStop(0.5, `rgba(255, 224, 102, ${0.12 * intensity})`);
      grad.addColorStop(1, `rgba(116, 192, 252, ${0.14 * intensity})`);
      ctx.fillStyle = grad;
      ctx.fillRect(viewLeft, viewTop, viewRight - viewLeft, viewBottom - viewTop);

      // Subtle floating shimmer bar
      ctx.fillStyle = `rgba(255, 255, 255, ${0.08 * intensity})`;
      ctx.fillRect(
        ((t * 480) % (LOGICAL_WIDTH + 200)) - 200,
        viewTop,
        120,
        viewBottom - viewTop
      );
    }

    // 6. Particles (confetti, bubble pops, Zzz, hearts, rainbow drops)
    for (const pt of engine.particles) {
      drawParticle(ctx, pt);
    }

    // 7. Big falling/floating Stars drawn ON TOP so Fatimah always sees & taps them easily!
    for (const star of engine.starEntities) {
      drawStarEntity(ctx, star);
    }

    ctx.restore();
  }

  private drawGridHighlights(engine: GameEngine): void {
    const ctx = this.ctx;
    const pulse = 0.5 + Math.sin(engine.bgTime * 6) * 0.25;

    if (engine.selectedPlant) {
      // Gently pulse every empty tile so Salma knows exactly where she can tap
      for (let r = 0; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
          if (engine.getPlantAt(r, c)) continue;
          const x = GRID_X + c * CELL_W + 4;
          const y = GRID_Y + r * CELL_H + 4;
          const isHover = engine.hoverCell?.row === r && engine.hoverCell?.col === c;
          roundRectPath(ctx, x, y, CELL_W - 8, CELL_H - 8, 12);
          ctx.fillStyle = isHover
            ? 'rgba(255, 249, 196, 0.52)'
            : `rgba(255, 255, 255, ${0.14 + pulse * 0.08})`;
          ctx.fill();
          ctx.strokeStyle = isHover
            ? '#FFE066'
            : `rgba(255, 255, 255, ${0.42 + pulse * 0.2})`;
          ctx.lineWidth = isHover ? 4 : 2.5;
          ctx.stroke();

          if (isHover) {
            const center = cellToWorld(r, c);
            drawPlantPreview(
              ctx,
              engine.selectedPlant,
              center.x,
              center.y,
              engine.saveData.goldenSunflowerUnlocked,
              0.68
            );
          }
        }
      }
    } else if (engine.shovelActive) {
      for (let r = 0; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
          const x = GRID_X + c * CELL_W + 4;
          const y = GRID_Y + r * CELL_H + 4;
          const occupied = Boolean(engine.getPlantAt(r, c));
          const isCarryingSource =
            engine.carryingPlant?.row === r && engine.carryingPlant?.col === c;

          if (!engine.carryingPlant && occupied) {
            roundRectPath(ctx, x, y, CELL_W - 8, CELL_H - 8, 12);
            ctx.fillStyle = `rgba(255, 193, 7, ${0.22 + pulse * 0.14})`;
            ctx.fill();
            ctx.strokeStyle = '#FFA000';
            ctx.lineWidth = 3.5;
            ctx.stroke();
          } else if (engine.carryingPlant) {
            if (isCarryingSource) {
              roundRectPath(ctx, x, y, CELL_W - 8, CELL_H - 8, 12);
              ctx.fillStyle = `rgba(255, 117, 143, ${0.28 + pulse * 0.15})`;
              ctx.fill();
              ctx.strokeStyle = '#FF6B81';
              ctx.lineWidth = 4;
              ctx.stroke();
            } else if (!occupied) {
              roundRectPath(ctx, x, y, CELL_W - 8, CELL_H - 8, 12);
              ctx.fillStyle = `rgba(140, 233, 154, ${0.22 + pulse * 0.14})`;
              ctx.fill();
              ctx.strokeStyle = '#51CF66';
              ctx.lineWidth = 3;
              ctx.stroke();
            }
          }
        }
      }
    }
  }
}
