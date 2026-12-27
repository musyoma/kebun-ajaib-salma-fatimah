import {
  OUTLINE_COLOR,
  type HatId,
  type MonsterEntity,
  type ParticleEntity,
  type PlantEntity,
  type PlantType,
  type ProjectileEntity,
  type StarEntity,
} from '../types';
import {
  drawCozyCircle,
  drawCozyEllipse,
  drawCozyRoundedRect,
  drawCuteFace,
  drawGroundShadow,
  drawHat,
  drawHeartShape,
  drawStarShape,
  type Expression,
} from './drawUtils';

export function drawPlant(
  ctx: CanvasRenderingContext2D,
  plant: PlantEntity,
  equippedHat: HatId,
  goldenSunflower: boolean,
  isCarried = false
): void {
  const sway = Math.sin(plant.swayPhase) * 0.055;
  ctx.save();
  ctx.translate(plant.x, plant.y);

  if (isCarried) {
    ctx.globalAlpha = 0.45;
  }

  // Soft drop shadow
  drawGroundShadow(ctx, 0, 28, 34, 11, 0.22);

  // Glow aura when sunflower generates star
  if (plant.glowTimer > 0) {
    ctx.save();
    ctx.fillStyle = `rgba(255, 224, 102, ${plant.glowTimer * 0.55})`;
    ctx.beginPath();
    ctx.arc(0, -14, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.rotate(sway);
  ctx.scale(plant.squashX, plant.squashY);

  const expr: Expression = plant.isBlinking ? 'blink' : plant.hitFlash > 0 ? 'surprised' : 'happy';

  drawPlantBody(ctx, plant.type, expr, goldenSunflower, plant.hp / plant.maxHp);

  // Equip player's collected sticker hat!
  if (equippedHat !== 'none') {
    const hatOffsetY =
      plant.type === 'glass_dome'
        ? -24
        : plant.type === 'pillow_shield'
        ? -44
        : plant.type === 'lantern_mushroom'
        ? -46
        : plant.type === 'sleep_mushroom'
        ? -52
        : -58;
    drawHat(ctx, equippedHat, 0, hatOffsetY, 0.85);
  }

  ctx.restore();

  // Gentle health ring/bar only if damaged (especially helpful for Pillow Shield)
  if (plant.hp < plant.maxHp * 0.96 && !isCarried) {
    const ratio = Math.max(0, plant.hp / plant.maxHp);
    const barW = 54;
    drawCozyRoundedRect(ctx, plant.x - barW / 2, plant.y + 34, barW, 8, 4, '#FFF3E0', 2);
    if (ratio > 0) {
      ctx.fillStyle = ratio > 0.5 ? '#8CE99A' : ratio > 0.25 ? '#FFD166' : '#FF8FAB';
      drawCozyRoundedRect(ctx, plant.x - barW / 2 + 2, plant.y + 36, (barW - 4) * ratio, 4, 2, ctx.fillStyle, 0);
    }
  }
}

export function drawPlantPreview(
  ctx: CanvasRenderingContext2D,
  type: PlantType,
  x: number,
  y: number,
  goldenSunflower: boolean,
  alpha = 0.6
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = alpha;
  drawGroundShadow(ctx, 0, 28, 30, 9, 0.14);
  drawPlantBody(ctx, type, 'happy', goldenSunflower, 1);
  ctx.restore();
}

function drawPlantBody(
  ctx: CanvasRenderingContext2D,
  type: PlantType,
  expr: Expression,
  goldenSunflower: boolean,
  hpRatio: number
): void {
  if (type === 'sunflower') {
    // Stem & leaves
    drawCozyRoundedRect(ctx, -6, -4, 12, 34, 6, '#6BBF4E', 3.5);
    drawCozyEllipse(ctx, -18, 16, 16, 8, '#8AD85F', 3.5, -0.45);
    drawCozyEllipse(ctx, 18, 16, 16, 8, '#8AD85F', 3.5, 0.45);
    // Petals
    const petalColor = goldenSunflower ? '#FFCA28' : '#FFD166';
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      drawCozyCircle(ctx, Math.cos(a) * 28, -22 + Math.sin(a) * 28, 13, petalColor, 3.5);
    }
    // Face
    const faceFill = goldenSunflower ? '#FFF5B8' : '#FFF0C2';
    drawCozyCircle(ctx, 0, -22, 26, faceFill, 4);
    drawCuteFace(ctx, 0, -23, 9, expr, 0.9);
  } else if (type === 'bubble_shooter') {
    // Stem & leaves
    drawCozyRoundedRect(ctx, -6, -2, 12, 32, 6, '#5BB57E', 3.5);
    drawCozyEllipse(ctx, -18, 18, 16, 8, '#74C69D', 3.5, -0.4);
    drawCozyEllipse(ctx, 18, 18, 16, 8, '#74C69D', 3.5, 0.4);
    // Round bubble snout
    drawCozyRoundedRect(ctx, 14, -29, 26, 20, 9, '#74C0FC', 3.8);
    drawCozyEllipse(ctx, 38, -19, 7, 11, '#A5D8FF', 3.5);
    // Cute leafy hair curl
    drawCozyEllipse(ctx, -10, -48, 10, 6, '#8CE99A', 3, -0.6);
    // Head
    drawCozyCircle(ctx, 0, -20, 27, '#99E9F2', 4);
    drawCuteFace(ctx, -3, -21, 9, expr, 0.88);
  } else if (type === 'pillow_shield') {
    // Fluffy cloud-pillow cushion
    const fill = hpRatio > 0.4 ? '#FFF0F6' : '#FFE3EC';
    drawCozyRoundedRect(ctx, -34, -40, 68, 66, 26, fill, 4.5);
    // Cute button tufts
    drawCozyCircle(ctx, -20, -26, 4.5, '#FFAFCC', 2);
    drawCozyCircle(ctx, 20, -26, 4.5, '#FFAFCC', 2);
    drawCozyCircle(ctx, -20, 12, 4.5, '#FFAFCC', 2);
    drawCozyCircle(ctx, 20, 12, 4.5, '#FFAFCC', 2);
    // Ribbon bow
    drawCozyEllipse(ctx, -10, -40, 9, 5.5, '#FF8FAB', 2.8, -0.3);
    drawCozyEllipse(ctx, 10, -40, 9, 5.5, '#FF8FAB', 2.8, 0.3);
    drawCozyCircle(ctx, 0, -40, 5, '#FFD166', 2.5);
    drawCuteFace(ctx, 0, -8, 11, expr, 0.96);
  } else if (type === 'sleep_mushroom') {
    // Cute chubby stem body
    drawCozyRoundedRect(ctx, -20, -14, 40, 42, 16, '#FFF4E6', 4);
    // Big spotted purple cap
    ctx.beginPath();
    ctx.moveTo(-36, -12);
    ctx.quadraticCurveTo(-34, -56, 0, -56);
    ctx.quadraticCurveTo(34, -56, 36, -12);
    ctx.closePath();
    const capGrad = ctx.createLinearGradient(0, -56, 0, -12);
    capGrad.addColorStop(0, '#D0A2FF');
    capGrad.addColorStop(1, '#A66CFF');
    ctx.fillStyle = capGrad;
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.lineJoin = 'round';
    ctx.stroke();
    // Polka dots
    drawCozyCircle(ctx, -14, -34, 7, '#FFF9DB', 2);
    drawCozyCircle(ctx, 12, -32, 8, '#FFF9DB', 2);
    drawCozyCircle(ctx, -2, -45, 5, '#FFF9DB', 0);
    // Little snout
    drawCozyEllipse(ctx, 22, -2, 7, 6, '#D0A2FF', 3);
    drawCuteFace(ctx, 0, 2, 8.5, expr === 'happy' ? 'sleepy' : expr, 0.85);
  } else if (type === 'rainbow_flower') {
    // Rainbow Flower (3-way shooter!)
    drawCozyRoundedRect(ctx, -7, -2, 14, 34, 7, '#74C655', 3.5);
    drawCozyEllipse(ctx, -20, 17, 17, 8, '#8CE99A', 3.5, -0.4);
    drawCozyEllipse(ctx, 20, 17, 17, 8, '#8CE99A', 3.5, 0.4);
    const cols = ['#FF8FAB', '#FFD166', '#FFEE93', '#8CE99A', '#74C0FC', '#C77DFF'];
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI * 2) / 6;
      drawCozyCircle(ctx, Math.cos(a) * 26, -20 + Math.sin(a) * 26, 13, cols[i], 3.5);
    }
    drawCozyCircle(ctx, 28, -32, 6, '#FF8FAB', 2.5);
    drawCozyCircle(ctx, 32, -18, 6, '#74C0FC', 2.5);
    drawCozyCircle(ctx, 28, -4, 6, '#8CE99A', 2.5);
    drawCozyCircle(ctx, 0, -20, 24, '#FFFFFF', 4);
    drawCuteFace(ctx, 0, -20, 8.5, expr, 0.88);
  } else if (type === 'lantern_mushroom') {
    // Cheap cute glowing lantern mushroom!
    ctx.save();
    ctx.fillStyle = 'rgba(255, 224, 102, 0.28)';
    ctx.beginPath();
    ctx.arc(0, -18, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    drawCozyRoundedRect(ctx, -14, -10, 28, 38, 12, '#FFF4E6', 3.8);
    // Warm golden lantern cap
    ctx.beginPath();
    ctx.moveTo(-29, -10);
    ctx.quadraticCurveTo(-28, -48, 0, -48);
    ctx.quadraticCurveTo(28, -48, 29, -10);
    ctx.closePath();
    const capGrad = ctx.createLinearGradient(0, -48, 0, -10);
    capGrad.addColorStop(0, '#FFF3B0');
    capGrad.addColorStop(1, '#FFC107');
    ctx.fillStyle = capGrad;
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.stroke();
    drawCozyCircle(ctx, 0, -30, 8, '#FFFFFF', 0);
    drawCuteFace(ctx, 0, 2, 7.5, expr, 0.78);
  } else if (type === 'rocket_flower') {
    // Cute Rocket Flower shooting speedy stars!
    drawCozyRoundedRect(ctx, -7, 0, 14, 30, 7, '#74C0FC', 3.5);
    drawCozyEllipse(ctx, -18, 18, 15, 8, '#FF8FAB', 3.5, -0.45);
    drawCozyEllipse(ctx, 18, 18, 15, 8, '#FF8FAB', 3.5, 0.45);
    // Rocket nose snout
    ctx.beginPath();
    ctx.moveTo(14, -30);
    ctx.lineTo(44, -18);
    ctx.lineTo(14, -6);
    ctx.closePath();
    ctx.fillStyle = '#FF922B';
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.lineJoin = 'round';
    ctx.stroke();
    // Star badge petals
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
      drawCozyCircle(ctx, Math.cos(a) * 24, -18 + Math.sin(a) * 24, 11, '#FFE066', 3.2);
    }
    drawCozyCircle(ctx, 0, -18, 22, '#FFF5E1', 4);
    drawCuteFace(ctx, -2, -18, 8, expr, 0.85);
  } else {
    // Glass Dome (Moon shield!)
    drawCozyRoundedRect(ctx, -34, 14, 68, 14, 7, '#FFE066', 3.8);
    // Little smiling moon sprout inside
    drawCozyCircle(ctx, 0, -6, 17, '#A5D8FF', 3.2);
    drawCuteFace(ctx, 0, -6, 6.5, expr, 0.72);
    // Translucent glass dome shell
    ctx.beginPath();
    ctx.moveTo(-34, 16);
    ctx.arc(0, 16, 34, Math.PI, 0);
    ctx.closePath();
    ctx.fillStyle = hpRatio > 0.35 ? 'rgba(180, 238, 255, 0.46)' : 'rgba(255, 195, 220, 0.42)';
    ctx.fill();
    ctx.lineWidth = 4.2;
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.stroke();
    // Curved glossy highlight
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 14, 24, Math.PI * 1.15, Math.PI * 1.52);
    ctx.stroke();
  }
}

export function drawMonster(
  ctx: CanvasRenderingContext2D,
  monster: MonsterEntity,
  isMoon = false
): void {
  const isDancing = monster.state === 'dancing';
  const isSleeping = monster.state === 'sleeping';
  const isFull = monster.state === 'happy_full';

  const bounce = isSleeping
    ? Math.sin(monster.walkPhase * 0.5) * 2
    : isDancing
    ? Math.abs(Math.sin(monster.walkPhase)) * (isMoon ? 30 : 18)
    : Math.abs(Math.sin(monster.walkPhase)) * (isMoon ? 11 : 7);

  const tilt = isDancing
    ? Math.sin(monster.walkPhase * 0.8) * 0.22
    : isSleeping
    ? -0.25
    : Math.sin(monster.walkPhase) * 0.06;

  let scaleX = 1;
  let scaleY = 1;
  if (monster.hitReactionTimer > 0) {
    const p = monster.hitReactionTimer / 0.32;
    scaleX = 1 + Math.sin(p * Math.PI) * 0.22;
    scaleY = 1 - Math.sin(p * Math.PI) * 0.18;
  } else if (isFull) {
    scaleX = 1.24;
    scaleY = 1.18;
  } else if (isSleeping) {
    scaleX = 1.14;
    scaleY = 0.82;
  }

  let expr: Expression = 'happy';
  if (isSleeping) expr = 'sleepy';
  else if (isFull) expr = 'full';
  else if (isDancing) expr = 'dancing';
  else if (monster.hitReactionTimer > 0) expr = 'surprised';
  else if (monster.isBlinking) expr = 'blink';

  ctx.save();
  ctx.translate(monster.x, monster.y - monster.floatOffset);

  if (monster.type === 'giant_cake_boss') {
    drawGiantCakeBoss(ctx, monster);
    ctx.restore();
    return;
  }
  if (monster.type === 'pajama_boss') {
    drawPajamaBoss(ctx, monster);
    ctx.restore();
    return;
  }
  if (monster.type === 'moon_alien_boss') {
    drawMoonAlienBoss(ctx, monster);
    ctx.restore();
    return;
  }

  // Drop shadow on ground
  drawGroundShadow(ctx, 0, 29, monster.type === 'cake_slime' ? 40 : 31, 11, 0.22);

  // Soft purple glow if slowed by sleep mushroom
  if (monster.slowTimer > 0 && !isSleeping) {
    ctx.fillStyle = 'rgba(199, 125, 255, 0.24)';
    ctx.beginPath();
    ctx.ellipse(0, 20, 38, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.translate(0, -bounce);
  ctx.rotate(tilt);
  ctx.scale(scaleX, scaleY);

  // Fade out slightly at end of sleeping/full animation
  if ((isSleeping || isFull) && monster.stateTimer < 0.35) {
    ctx.globalAlpha = Math.max(0, monster.stateTimer / 0.35);
  }

  if (monster.type === 'sleepy_monster') {
    // Little stubby feet
    drawCozyEllipse(ctx, -12, 22, 10, 7, '#8E73CC', 3.5);
    drawCozyEllipse(ctx, 12, 22, 10, 7, '#8E73CC', 3.5);
    // Sleepy purple furry body
    drawCozyCircle(ctx, 0, -6, 30, '#B59EE8', 4.5);
    // Belly patch
    drawCozyEllipse(ctx, -2, 4, 18, 14, '#E5DBFF', 0);
    // Nightcap!
    ctx.beginPath();
    ctx.moveTo(-22, -26);
    ctx.quadraticCurveTo(4, -64, 34, -40);
    ctx.quadraticCurveTo(18, -32, 22, -24);
    ctx.closePath();
    ctx.fillStyle = '#FFD6A5';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.stroke();
    drawCozyCircle(ctx, 34, -40, 8, '#FFFFFF', 3);
    drawCuteFace(ctx, -4, -8, 10, expr, 0.92);
  } else if (monster.type === 'hungry_beetle') {
    // Cute tiny legs animated
    const legSwing = Math.sin(monster.walkPhase * 1.4) * 5;
    for (const lx of [-18, -4, 10]) {
      drawCozyEllipse(ctx, lx + legSwing * 0.5, 21, 5, 8, '#6D4C41', 3);
    }
    // Round ladybug-style shell body
    drawCozyEllipse(ctx, 4, -2, 31, 25, '#FF8A80', 4.5);
    // Cute pastel yellow polka dots
    drawCozyCircle(ctx, 14, -10, 6.5, '#FFE082', 2);
    drawCozyCircle(ctx, 2, -16, 5.5, '#FFE082', 2);
    drawCozyCircle(ctx, 20, 4, 5, '#FFE082', 2);
    // Head
    drawCozyCircle(ctx, -20, -4, 19, '#FFCCBC', 4);
    // Antennae
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(-24, -20);
    ctx.quadraticCurveTo(-30, -34, -36, -30);
    ctx.moveTo(-16, -21);
    ctx.quadraticCurveTo(-18, -36, -12, -34);
    ctx.stroke();
    drawCozyCircle(ctx, -36, -30, 4, '#FFE082', 2);
    drawCozyCircle(ctx, -12, -34, 4, '#FFE082', 2);
    drawCuteFace(ctx, -22, -4, 7.5, expr, 0.78);
  } else if (monster.type === 'pillow_monster') {
    // Cozy puffy blue pillow monster with cute eye mask!
    drawCozyEllipse(ctx, -14, 24, 9, 6, '#748FFC', 3.2);
    drawCozyEllipse(ctx, 14, 24, 9, 6, '#748FFC', 3.2);
    drawCozyRoundedRect(ctx, -34, -30, 68, 54, 22, '#A5B4FC', 4.5);
    // Corner tassels
    drawCozyCircle(ctx, -32, -28, 7, '#FFE066', 2.8);
    drawCozyCircle(ctx, 32, -28, 7, '#FFE066', 2.8);
    drawCozyCircle(ctx, -32, 20, 7, '#FFE066', 2.8);
    drawCozyCircle(ctx, 32, 20, 7, '#FFE066', 2.8);
    // Cute tilted sleeping mask on forehead
    drawCozyRoundedRect(ctx, -20, -33, 40, 14, 7, '#FFAFCC', 3);
    drawCuteFace(ctx, -2, -2, 11, expr, 0.92);
  } else if (monster.type === 'jelly_alien') {
    // Pastel green wobbly jelly alien!
    ctx.beginPath();
    ctx.moveTo(-28, 20);
    ctx.quadraticCurveTo(-34, -26, 0, -30);
    ctx.quadraticCurveTo(34, -26, 28, 20);
    ctx.quadraticCurveTo(14, 28, 0, 20);
    ctx.quadraticCurveTo(-14, 28, -28, 20);
    ctx.closePath();
    ctx.fillStyle = '#96F2D7';
    ctx.fill();
    ctx.lineWidth = 4.2;
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.stroke();
    // Cute antennae
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-12, -28);
    ctx.lineTo(-18, -44);
    ctx.moveTo(12, -28);
    ctx.lineTo(18, -44);
    ctx.stroke();
    drawCozyCircle(ctx, -18, -46, 5.5, '#FFE066', 2.5);
    drawCozyCircle(ctx, 18, -46, 5.5, '#FFE066', 2.5);
    drawCuteFace(ctx, -2, -2, 10, expr, 0.88);
  } else if (monster.type === 'mini_ufo') {
    // Floating pastel mini UFO with cute tiny alien pilot!
    ctx.translate(0, -10 + Math.sin(monster.walkPhase * 1.1) * 6);
    // Glass cockpit
    ctx.beginPath();
    ctx.arc(0, -6, 20, Math.PI, 0);
    ctx.closePath();
    ctx.fillStyle = 'rgba(200, 240, 255, 0.78)';
    ctx.fill();
    ctx.lineWidth = 3.8;
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.stroke();
    // Tiny alien head inside cockpit
    drawCozyCircle(ctx, 0, -10, 10, '#8CE99A', 2.8);
    drawCuteFace(ctx, 0, -9, 4.5, expr, 0.56);
    // Saucer disc
    drawCozyEllipse(ctx, 0, 2, 36, 13, '#74C0FC', 4.2);
    // Glowing lights
    drawCozyCircle(ctx, -18, 2, 4.5, '#FFE066', 2);
    drawCozyCircle(ctx, 0, 5, 4.5, '#FF8FAB', 2);
    drawCozyCircle(ctx, 18, 2, 4.5, '#8CE99A', 2);
  } else {
    // Cake Slime (big, squishy, frosting + cherry!)
    ctx.beginPath();
    ctx.moveTo(-40, 22);
    ctx.quadraticCurveTo(-44, -32, 0, -36);
    ctx.quadraticCurveTo(44, -32, 40, 22);
    ctx.quadraticCurveTo(0, 32, -40, 22);
    ctx.closePath();
    const cakeGrad = ctx.createLinearGradient(0, -36, 0, 26);
    cakeGrad.addColorStop(0, '#FFCAD4');
    cakeGrad.addColorStop(1, '#FF9EBB');
    ctx.fillStyle = cakeGrad;
    ctx.fill();
    ctx.lineWidth = 4.5;
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.stroke();

    // Dripping cream frosting
    ctx.beginPath();
    ctx.moveTo(-34, -10);
    ctx.quadraticCurveTo(-24, -36, 0, -36);
    ctx.quadraticCurveTo(24, -36, 34, -10);
    ctx.quadraticCurveTo(22, 4, 12, -10);
    ctx.quadraticCurveTo(0, 8, -12, -10);
    ctx.quadraticCurveTo(-22, 4, -34, -10);
    ctx.closePath();
    ctx.fillStyle = '#FFF8E7';
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.stroke();

    // Cherry on top
    drawCozyCircle(ctx, 0, -44, 10, '#FF6B81', 3.5);
    drawCozyCircle(ctx, -3, -47, 3, '#FFFFFF', 0);

    drawCuteFace(ctx, -3, 2, 12, expr, 0.98);
  }

  ctx.restore();

  // Gentle HP bar when nibbled/hit (hidden for Boss since Boss has a big top HP bar)
  if (!monster.isBoss && monster.hp < monster.maxHp && monster.hp > 0) {
    const ratio = Math.max(0, monster.hp / monster.maxHp);
    const barW = 48;
    drawCozyRoundedRect(ctx, monster.x - barW / 2, monster.y - 62, barW, 8, 4, '#FFF8E7', 2);
    ctx.fillStyle = monster.slowTimer > 0 ? '#C77DFF' : '#FF8FAB';
    drawCozyRoundedRect(
      ctx,
      monster.x - barW / 2 + 2,
      monster.y - 60,
      Math.max(4, (barW - 4) * ratio),
      4,
      2,
      ctx.fillStyle,
      0
    );
  }
}

export function drawProjectile(ctx: CanvasRenderingContext2D, p: ProjectileEntity): void {
  ctx.save();
  ctx.translate(p.x, p.y);

  if (p.kind === 'sleep_note') {
    drawCozyCircle(ctx, 0, 0, p.radius + 4, 'rgba(208, 162, 255, 0.35)', 0);
    ctx.font = 'bold 26px "Fredoka", "Nunito", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 5;
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.strokeText('♪', 0, 1);
    ctx.fillStyle = '#E0AAFF';
    ctx.fillText('♪', 0, 1);
  } else if (p.kind === 'lantern_orb') {
    drawCozyCircle(ctx, 0, 0, p.radius + 7, 'rgba(255, 224, 102, 0.4)', 0);
    drawCozyCircle(ctx, 0, 0, p.radius, '#FFE066', 3);
    drawCozyCircle(ctx, -3, -3, 4.5, '#FFFFFF', 0);
  } else if (p.kind === 'rocket_star') {
    ctx.rotate(p.age * 8);
    drawStarShape(ctx, 0, 0, p.radius + 3, (p.radius + 3) * 0.48, 5);
    ctx.fillStyle = '#FFE066';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.stroke();
  } else {
    // Iridescent soap bubble!
    const grad = ctx.createRadialGradient(-4, -4, 2, 0, 0, p.radius);
    grad.addColorStop(0, '#FFFFFF');
    grad.addColorStop(0.55, p.color);
    grad.addColorStop(1, p.color);
    ctx.globalAlpha = 0.92;
    drawCozyCircle(ctx, 0, 0, p.radius, grad, 3);
    // Cute shine dot
    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.beginPath();
    ctx.ellipse(-5, -5, 4.5, 3, -0.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

export function drawStarEntity(ctx: CanvasRenderingContext2D, star: StarEntity): void {
  const pulse = 1 + Math.sin(star.pulsePhase) * 0.08;
  ctx.save();
  ctx.translate(star.x, star.y);

  // Fade lightly if very old idle star
  if (star.state === 'idle' && star.age > star.life - 2.5) {
    ctx.globalAlpha = Math.max(0.25, (star.life - star.age) / 2.5);
  }

  // Soft golden halo so Fatimah spots it easily!
  const glowR = star.golden ? 54 : 46;
  ctx.fillStyle = star.golden ? 'rgba(255, 214, 102, 0.42)' : 'rgba(255, 238, 130, 0.34)';
  ctx.beginPath();
  ctx.arc(0, 0, glowR * pulse, 0, Math.PI * 2);
  ctx.fill();

  ctx.scale(pulse, pulse);
  ctx.rotate(Math.sin(star.bobPhase * 0.6) * 0.14);

  // Cute fluttering wings if it's a bonus Night Firefly!
  if (star.source === 'firefly') {
    const flap = Math.sin(star.pulsePhase * 4) * 0.35;
    ctx.save();
    ctx.rotate(-0.4 + flap);
    drawCozyEllipse(ctx, -26, -12, 16, 8, 'rgba(255, 255, 255, 0.85)', 2.5);
    ctx.restore();
    ctx.save();
    ctx.rotate(0.4 - flap);
    drawCozyEllipse(ctx, 26, -12, 16, 8, 'rgba(255, 255, 255, 0.85)', 2.5);
    ctx.restore();
  }

  // Big plump 5-point star
  drawStarShape(ctx, 0, 0, 34, 17, 5);
  const grad = ctx.createRadialGradient(-6, -8, 4, 0, 0, 34);
  if (star.golden) {
    grad.addColorStop(0, '#FFFFFF');
    grad.addColorStop(0.35, '#FFE066');
    grad.addColorStop(1, '#F59F00');
  } else {
    grad.addColorStop(0, '#FFFDF0');
    grad.addColorStop(0.45, '#FFE57F');
    grad.addColorStop(1, '#FFC107');
  }
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = OUTLINE_COLOR;
  ctx.lineJoin = 'round';
  ctx.stroke();

  // Happy tiny face inside the star!
  drawCuteFace(ctx, 0, 1, 7, 'happy', 0.62);

  ctx.restore();
}

export function drawParticle(ctx: CanvasRenderingContext2D, p: ParticleEntity): void {
  const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(p.x, p.y);
  ctx.rotate(p.rotation);

  if (p.kind === 'confetti') {
    drawCozyRoundedRect(ctx, -p.size / 2, -p.size / 3, p.size, p.size * 0.66, 2, p.color, 1.5);
  } else if (p.kind === 'star') {
    drawStarShape(ctx, 0, 0, p.size, p.size * 0.45, 5);
    ctx.fillStyle = p.color;
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.stroke();
  } else if (p.kind === 'bubble_pop') {
    ctx.strokeStyle = p.color;
    ctx.fillStyle = '#FFFFFF';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, p.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (p.kind === 'leaf') {
    drawCozyEllipse(ctx, 0, 0, p.size, p.size * 0.52, p.color, 2);
  } else if (p.kind === 'heart') {
    ctx.rotate(-p.rotation);
    drawHeartShape(ctx, 0, 0, p.size);
    ctx.fillStyle = p.color;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.stroke();
  } else if (p.kind === 'zzz' || p.kind === 'note') {
    ctx.rotate(-p.rotation);
    ctx.font = `bold ${Math.round(p.size)}px "Fredoka", "Nunito", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 4;
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.strokeText(p.text ?? 'Z', 0, 0);
    ctx.fillStyle = p.color;
    ctx.fillText(p.text ?? 'Z', 0, 0);
  } else if (p.kind === 'rainbow_drop') {
    ctx.rotate(0.12);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.roundRect(-2.5, -p.size, 5, p.size * 2.2, 3);
    ctx.fill();
  } else if (p.kind === 'feather') {
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(0, 0, p.size, p.size * 0.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (p.kind === 'shockwave') {
    const progress = 1 - alpha;
    const rx = p.size + progress * 155;
    const ry = rx * 0.36;
    ctx.strokeStyle = p.color;
    ctx.lineWidth = Math.max(2, 10 * alpha);
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (p.kind === 'meteor') {
    ctx.rotate(Math.atan2(p.vy, p.vx));
    const tailGrad = ctx.createLinearGradient(-46, 0, 8, 0);
    tailGrad.addColorStop(0, 'rgba(255,255,255,0)');
    tailGrad.addColorStop(1, p.color);
    ctx.fillStyle = tailGrad;
    ctx.fillRect(-46, -4, 54, 8);
    drawStarShape(ctx, 8, 0, p.size * 0.9, p.size * 0.42, 5);
    ctx.fillStyle = '#FFF9DB';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.stroke();
  } else if (p.kind === 'balloon') {
    ctx.rotate(Math.sin(p.life * 4) * 0.12);
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, p.size);
    ctx.lineTo(0, p.size + 28);
    ctx.stroke();
    drawCozyEllipse(ctx, 0, 0, p.size * 0.85, p.size, p.color, 3);
    drawCozyCircle(ctx, -p.size * 0.3, -p.size * 0.35, 3.5, 'rgba(255,255,255,0.85)', 0);
  } else if (p.kind === 'water_drop') {
    ctx.rotate(Math.atan2(p.vy, p.vx) - Math.PI / 2);
    ctx.fillStyle = p.color;
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, -p.size * 1.4);
    ctx.quadraticCurveTo(p.size, p.size * 0.2, 0, p.size);
    ctx.quadraticCurveTo(-p.size, p.size * 0.2, 0, -p.size * 1.4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (p.kind === 'floating_text') {
    ctx.rotate(-p.rotation);
    ctx.font = `900 ${Math.round(p.size)}px "Fredoka", "Nunito", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 5;
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.strokeText(p.text ?? '', 0, 0);
    ctx.fillStyle = p.color;
    ctx.fillText(p.text ?? '', 0, 0);
  }

  ctx.restore();
}

function drawPajamaBoss(ctx: CanvasRenderingContext2D, monster: MonsterEntity): void {
  const isDancing = monster.state === 'dancing';
  const isAsleep = monster.state === 'happy_full' || monster.state === 'sleeping';
  const isStomping = monster.stompAnimTimer > 0;

  let jumpY = isDancing ? Math.abs(Math.sin(monster.walkPhase)) * 22 : Math.abs(Math.sin(monster.walkPhase * 0.65)) * 8;
  let sx = 1;
  let sy = 1;
  let tilt = isDancing ? Math.sin(monster.walkPhase * 0.8) * 0.12 : 0;

  if (isAsleep) {
    sx = 1.14;
    sy = 0.86 + Math.sin(monster.walkPhase * 0.4) * 0.04;
    tilt = -0.14;
    jumpY = 0;
  } else if (isStomping) {
    jumpY = monster.stompAnimTimer > 0.55 ? Math.sin(((monster.stompAnimTimer - 0.55) / 0.55) * Math.PI) * 52 : 0;
    if (monster.stompAnimTimer <= 0.55) {
      sx = 1.2;
      sy = 0.84;
    }
  }

  drawGroundShadow(ctx, 0, 56, 86, 22, 0.28);
  ctx.translate(0, -jumpY);
  ctx.rotate(tilt);
  ctx.scale(sx, sy);

  // Cute slippers
  drawCozyEllipse(ctx, -36, 48, 22, 13, '#FFE066', 4.2);
  drawCozyEllipse(ctx, 36, 48, 22, 13, '#FFE066', 4.2);

  // Striped giant pajama body!
  drawCozyRoundedRect(ctx, -76, -68, 152, 118, 48, '#9775FA', 5.5);
  drawCozyRoundedRect(ctx, -74, -22, 148, 16, 6, '#B197FC', 0);
  drawCozyRoundedRect(ctx, -74, 10, 148, 16, 6, '#B197FC', 0);
  drawCozyRoundedRect(ctx, -76, -68, 152, 118, 48, 'rgba(0,0,0,0)', 5.5);

  // Holding a HUGE fluffy cloud pillow!
  drawCozyRoundedRect(ctx, -96, -24, 58, 52, 20, '#FFF8E7', 4.5);
  drawCozyCircle(ctx, -92, -20, 7, '#FFAFCC', 2.5);
  drawCozyCircle(ctx, -92, 24, 7, '#FFAFCC', 2.5);

  // Giant striped sleeping nightcap!
  drawHat(ctx, 'pajama_hat', 0, -72, 2.2);

  const expr: Expression = isAsleep ? 'sleepy' : isDancing ? 'dancing' : monster.hitReactionTimer > 0 ? 'surprised' : 'happy';
  drawCuteFace(ctx, 6, -16, 24, expr, 1.65);
}

function drawMoonAlienBoss(ctx: CanvasRenderingContext2D, monster: MonsterEntity): void {
  const isDancing = monster.state === 'dancing';
  const isFloatingAway = monster.state === 'happy_full';
  const isStomping = monster.stompAnimTimer > 0;

  let jumpY = isDancing ? Math.abs(Math.sin(monster.walkPhase)) * 32 : 12 + Math.sin(monster.walkPhase * 0.8) * 12;
  let sx = 1;
  let sy = 1;
  const tilt = isDancing ? Math.sin(monster.walkPhase * 0.8) * 0.16 : isFloatingAway ? Math.sin(monster.walkPhase) * 0.1 : 0;

  if (isStomping && monster.stompAnimTimer <= 0.55) {
    sx = 1.18;
    sy = 0.86;
  }

  // Draw cheerful colorful balloons holding up the Moon Alien Boss when defeated!
  if (isFloatingAway) {
    const bCols = ['#FF8FAB', '#FFD166', '#8CE99A', '#74C0FC'];
    const bOffs = [-64, -22, 22, 64];
    bOffs.forEach((bx, idx) => {
      ctx.strokeStyle = OUTLINE_COLOR;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(bx * 0.4, -76);
      ctx.lineTo(bx, -162);
      ctx.stroke();
      drawCozyEllipse(ctx, bx, -182, 22, 27, bCols[idx], 3.8);
    });
  } else {
    drawGroundShadow(ctx, 0, 56, 86, 22, 0.24);
  }

  ctx.translate(0, -jumpY);
  ctx.rotate(tilt);
  ctx.scale(sx, sy);

  // Cute glowing antennae
  ctx.strokeStyle = OUTLINE_COLOR;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-34, -84);
  ctx.lineTo(-56, -124);
  ctx.moveTo(34, -84);
  ctx.lineTo(56, -124);
  ctx.stroke();
  drawCozyCircle(ctx, -56, -128, 12, '#FFE066', 4);
  drawCozyCircle(ctx, 56, -128, 12, '#8CE99A', 4);

  // Giant Mooncake Alien body!
  const grad = ctx.createLinearGradient(0, -90, 0, 56);
  grad.addColorStop(0, '#D0BFFF');
  grad.addColorStop(1, '#9775FA');
  drawCozyRoundedRect(ctx, -78, -86, 156, 140, 56, grad, 5.5);

  // Cute moon craters on belly
  drawCozyCircle(ctx, -44, 18, 14, 'rgba(255,255,255,0.28)', 0);
  drawCozyCircle(ctx, 46, 24, 18, 'rgba(255,255,255,0.28)', 0);
  drawCozyCircle(ctx, 40, -48, 11, 'rgba(255,255,255,0.28)', 0);

  // Star Crown!
  drawHat(ctx, 'rainbow_crown', 0, -90, 2.0);

  // Waving alien arms
  const armWave = isDancing || isFloatingAway ? Math.sin(monster.walkPhase * 1.5) * 0.65 : 0.25;
  ctx.save();
  ctx.translate(-76, -14);
  ctx.rotate(-armWave);
  drawCozyEllipse(ctx, -14, 6, 19, 12, '#96F2D7', 4.2);
  ctx.restore();
  ctx.save();
  ctx.translate(76, -14);
  ctx.rotate(armWave);
  drawCozyEllipse(ctx, 14, 6, 19, 12, '#96F2D7', 4.2);
  ctx.restore();

  const expr: Expression = isFloatingAway ? 'full' : isDancing ? 'dancing' : monster.hitReactionTimer > 0 ? 'surprised' : 'happy';
  drawCuteFace(ctx, 0, -14, 24, expr, 1.65);
}

function drawGiantCakeBoss(ctx: CanvasRenderingContext2D, monster: MonsterEntity): void {
  const isDancing = monster.state === 'dancing';
  const isFullLaugh = monster.state === 'happy_full' && monster.stateTimer > 1.8;
  const isAsleep = monster.state === 'happy_full' && monster.stateTimer <= 1.8;
  const isStomping = monster.stompAnimTimer > 0;

  let jumpY = 0;
  let sx = 1;
  let sy = 1;
  let tilt = 0;

  if (isDancing) {
    jumpY = Math.abs(Math.sin(monster.walkPhase)) * 24;
    tilt = Math.sin(monster.walkPhase * 0.8) * 0.14;
    sx = 1 + Math.sin(monster.walkPhase * 1.6) * 0.06;
    sy = 1 - Math.sin(monster.walkPhase * 1.6) * 0.05;
  } else if (isFullLaugh) {
    jumpY = Math.abs(Math.sin(monster.walkPhase * 1.5)) * 10;
    sx = 1.16 + Math.sin(monster.walkPhase * 2) * 0.05;
    sy = 1.06;
  } else if (isAsleep) {
    sx = 1.15;
    sy = 0.84 + Math.sin(monster.walkPhase * 0.4) * 0.03;
    tilt = -0.1;
  } else if (isStomping) {
    if (monster.stompAnimTimer > 0.55) {
      const up = (monster.stompAnimTimer - 0.55) / 0.55;
      jumpY = Math.sin(up * Math.PI) * 56;
      sx = 0.92;
      sy = 1.12;
    } else {
      const down = monster.stompAnimTimer / 0.55;
      sx = 1 + Math.sin(down * Math.PI) * 0.24;
      sy = 1 - Math.sin(down * Math.PI) * 0.18;
    }
  } else {
    jumpY = Math.abs(Math.sin(monster.walkPhase * 0.7)) * 9;
    tilt = Math.sin(monster.walkPhase * 0.7) * 0.05;
  }

  if (monster.hitReactionTimer > 0) {
    const p = monster.hitReactionTimer / 0.32;
    sx += Math.sin(p * Math.PI) * 0.09;
    sy -= Math.sin(p * Math.PI) * 0.07;
  }

  // Huge soft drop shadow
  drawGroundShadow(ctx, 0, 56, 86, 22, 0.26);

  if (monster.slowTimer > 0 && !isAsleep) {
    ctx.fillStyle = 'rgba(199, 125, 255, 0.25)';
    ctx.beginPath();
    ctx.ellipse(0, 46, 98, 28, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.translate(0, -jumpY);
  ctx.rotate(tilt);
  ctx.scale(sx, sy);

  if (isAsleep && monster.stateTimer < 0.35) {
    ctx.globalAlpha = Math.max(0.2, monster.stateTimer / 0.35);
  }

  // Chubby stubby cake feet
  drawCozyEllipse(ctx, -38, 48, 22, 13, '#F4A261', 4.5);
  drawCozyEllipse(ctx, 38, 48, 22, 13, '#F4A261', 4.5);

  // Cute waving cake arms
  const armWave = isDancing ? Math.sin(monster.walkPhase * 1.4) * 0.55 : isFullLaugh ? -0.5 : 0.25;
  ctx.save();
  ctx.translate(-74, -12);
  ctx.rotate(-armWave);
  drawCozyEllipse(ctx, -12, 6, 18, 12, '#FFF3B0', 4.2);
  ctx.restore();
  ctx.save();
  ctx.translate(74, -12);
  ctx.rotate(armWave);
  drawCozyEllipse(ctx, 12, 6, 18, 12, '#FFF3B0', 4.2);
  ctx.restore();

  // Bottom giant vanilla sponge cake tier (2.5x larger than regular monster!)
  const botGrad = ctx.createLinearGradient(0, -20, 0, 50);
  botGrad.addColorStop(0, '#FFF5C2');
  botGrad.addColorStop(1, '#F6D07C');
  drawCozyRoundedRect(ctx, -78, -22, 156, 72, 34, botGrad, 5.5);

  // Strawberry jam stripe
  drawCozyRoundedRect(ctx, -76, 12, 152, 18, 9, '#FF9EBB', 4);

  // Upper plump frosting cake tier
  const topGrad = ctx.createLinearGradient(0, -92, 0, -14);
  topGrad.addColorStop(0, '#FFD6E0');
  topGrad.addColorStop(1, '#FF9EBB');
  drawCozyRoundedRect(ctx, -68, -88, 136, 76, 36, topGrad, 5.5);

  // Thick dripping white cream frosting
  ctx.beginPath();
  ctx.moveTo(-66, -52);
  ctx.quadraticCurveTo(-54, -92, 0, -92);
  ctx.quadraticCurveTo(54, -92, 66, -52);
  ctx.quadraticCurveTo(46, -28, 30, -52);
  ctx.quadraticCurveTo(10, -24, -10, -52);
  ctx.quadraticCurveTo(-30, -26, -48, -52);
  ctx.quadraticCurveTo(-58, -36, -66, -52);
  ctx.closePath();
  ctx.fillStyle = '#FFFDF5';
  ctx.fill();
  ctx.lineWidth = 4.5;
  ctx.strokeStyle = OUTLINE_COLOR;
  ctx.lineJoin = 'round';
  ctx.stroke();

  // Colorful pastel sprinkles across top frosting
  const sprinkles: Array<[number, number, string, number]> = [
    [-38, -72, '#74C0FC', 0.4],
    [-16, -80, '#FFE066', -0.4],
    [16, -78, '#8CE99A', 0.5],
    [38, -68, '#C77DFF', -0.3],
    [0, -64, '#FF8FAB', 0.2],
  ];
  for (const [spX, spY, col, ang] of sprinkles) {
    ctx.save();
    ctx.translate(spX, spY);
    ctx.rotate(ang);
    drawCozyRoundedRect(ctx, -8, -4, 16, 8, 4, col, 2.2);
    ctx.restore();
  }

  // Royal Cake Chef Hat + Crown on the Boss's head!
  ctx.save();
  ctx.translate(0, -92);
  if (isAsleep) ctx.rotate(-0.18);
  // Fluffy chef puff
  drawCozyCircle(ctx, -22, -26, 18, '#FFFFFF', 4);
  drawCozyCircle(ctx, 22, -26, 18, '#FFFFFF', 4);
  drawCozyCircle(ctx, 0, -34, 22, '#FFFFFF', 4);
  // Golden royal crown band
  drawHat(ctx, 'boss_cake_crown', 0, -4, 1.45);
  ctx.restore();

  // Expressive Giant Boss Face
  let expr: Expression = 'happy';
  if (isAsleep) expr = 'sleepy';
  else if (isFullLaugh) expr = 'full';
  else if (isDancing) expr = 'dancing';
  else if (monster.hitReactionTimer > 0) expr = 'surprised';
  else if (monster.isBlinking) expr = 'blink';

  drawCuteFace(ctx, -6, -12, 24, expr, 1.65);
}
