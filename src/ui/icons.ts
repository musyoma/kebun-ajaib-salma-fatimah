import type { HatId, PlantType } from '../types';

export function getPlantIconSvg(type: PlantType, golden = false): string {
  if (type === 'sunflower') {
    const petal = golden ? '#FFCA28' : '#FFD166';
    const face = golden ? '#FFF5B8' : '#FFF0C2';
    return `<svg viewBox="0 0 80 80" width="100%" height="100%" aria-hidden="true">
      <rect x="36" y="42" width="8" height="28" rx="4" fill="#6BBF4E" stroke="#3E2723" stroke-width="3.2"/>
      <ellipse cx="26" cy="59" rx="11" ry="5.5" transform="rotate(-24 26 59)" fill="#8AD85F" stroke="#3E2723" stroke-width="3"/>
      <ellipse cx="54" cy="59" rx="11" ry="5.5" transform="rotate(24 54 59)" fill="#8AD85F" stroke="#3E2723" stroke-width="3"/>
      <g fill="${petal}" stroke="#3E2723" stroke-width="3">
        <circle cx="40" cy="14" r="9"/><circle cx="55" cy="20" r="9"/><circle cx="61" cy="34" r="9"/>
        <circle cx="55" cy="48" r="9"/><circle cx="40" cy="54" r="9"/><circle cx="25" cy="48" r="9"/>
        <circle cx="19" cy="34" r="9"/><circle cx="25" cy="20" r="9"/>
      </g>
      <circle cx="40" cy="34" r="19" fill="${face}" stroke="#3E2723" stroke-width="3.2"/>
      <circle cx="33" cy="32" r="2.8" fill="#3E2723"/><circle cx="47" cy="32" r="2.8" fill="#3E2723"/>
      <circle cx="28" cy="38" r="3.5" fill="#FF9EB5" opacity="0.7"/><circle cx="52" cy="38" r="3.5" fill="#FF9EB5" opacity="0.7"/>
      <path d="M35 39 Q40 45 45 39" fill="none" stroke="#3E2723" stroke-width="2.8" stroke-linecap="round"/>
    </svg>`;
  }

  if (type === 'bubble_shooter') {
    return `<svg viewBox="0 0 80 80" width="100%" height="100%" aria-hidden="true">
      <rect x="34" y="42" width="8" height="28" rx="4" fill="#5BB57E" stroke="#3E2723" stroke-width="3.2"/>
      <ellipse cx="25" cy="60" rx="11" ry="5.5" transform="rotate(-22 25 60)" fill="#74C69D" stroke="#3E2723" stroke-width="3"/>
      <ellipse cx="51" cy="60" rx="11" ry="5.5" transform="rotate(22 51 60)" fill="#74C69D" stroke="#3E2723" stroke-width="3"/>
      <rect x="46" y="25" width="22" height="16" rx="7" fill="#74C0FC" stroke="#3E2723" stroke-width="3.2"/>
      <ellipse cx="66" cy="33" rx="5" ry="8" fill="#A5D8FF" stroke="#3E2723" stroke-width="2.8"/>
      <ellipse cx="32" cy="12" rx="8" ry="4.5" transform="rotate(-32 32 12)" fill="#8CE99A" stroke="#3E2723" stroke-width="2.6"/>
      <circle cx="38" cy="34" r="20" fill="#99E9F2" stroke="#3E2723" stroke-width="3.2"/>
      <circle cx="31" cy="32" r="2.8" fill="#3E2723"/><circle cx="44" cy="32" r="2.8" fill="#3E2723"/>
      <path d="M33 39 Q38 44 43 39" fill="none" stroke="#3E2723" stroke-width="2.8" stroke-linecap="round"/>
    </svg>`;
  }

  if (type === 'pillow_shield') {
    return `<svg viewBox="0 0 80 80" width="100%" height="100%" aria-hidden="true">
      <rect x="13" y="20" width="54" height="48" rx="20" fill="#FFF0F6" stroke="#3E2723" stroke-width="3.5"/>
      <circle cx="24" cy="31" r="3.2" fill="#FFAFCC"/><circle cx="56" cy="31" r="3.2" fill="#FFAFCC"/>
      <circle cx="24" cy="57" r="3.2" fill="#FFAFCC"/><circle cx="56" cy="57" r="3.2" fill="#FFAFCC"/>
      <ellipse cx="32" cy="18" rx="7" ry="4.5" transform="rotate(-18 32 18)" fill="#FF8FAB" stroke="#3E2723" stroke-width="2.5"/>
      <ellipse cx="48" cy="18" rx="7" ry="4.5" transform="rotate(18 48 18)" fill="#FF8FAB" stroke="#3E2723" stroke-width="2.5"/>
      <circle cx="40" cy="18" r="4" fill="#FFD166" stroke="#3E2723" stroke-width="2.2"/>
      <circle cx="32" cy="43" r="3" fill="#3E2723"/><circle cx="48" cy="43" r="3" fill="#3E2723"/>
      <circle cx="26" cy="49" r="3.5" fill="#FF9EB5" opacity="0.7"/><circle cx="54" cy="49" r="3.5" fill="#FF9EB5" opacity="0.7"/>
      <path d="M35 50 Q40 56 45 50" fill="none" stroke="#3E2723" stroke-width="2.8" stroke-linecap="round"/>
    </svg>`;
  }

  if (type === 'sleep_mushroom') {
    return `<svg viewBox="0 0 80 80" width="100%" height="100%" aria-hidden="true">
      <rect x="24" y="38" width="32" height="30" rx="12" fill="#FFF4E6" stroke="#3E2723" stroke-width="3.4"/>
      <path d="M12 40 Q14 10 40 10 Q66 10 68 40 Z" fill="#C77DFF" stroke="#3E2723" stroke-width="3.5" stroke-linejoin="round"/>
      <circle cx="28" cy="26" r="5" fill="#FFF9DB"/><circle cx="50" cy="27" r="6" fill="#FFF9DB"/><circle cx="40" cy="17" r="3.5" fill="#FFF9DB"/>
      <ellipse cx="56" cy="48" rx="6" ry="4.5" fill="#D0A2FF" stroke="#3E2723" stroke-width="2.5"/>
      <path d="M30 50 Q33 54 36 50" fill="none" stroke="#3E2723" stroke-width="2.8" stroke-linecap="round"/>
      <path d="M44 50 Q47 54 50 50" fill="none" stroke="#3E2723" stroke-width="2.8" stroke-linecap="round"/>
      <path d="M37 58 Q40 61 43 58" fill="none" stroke="#3E2723" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`;
  }

  if (type === 'rainbow_flower') {
    return `<svg viewBox="0 0 80 80" width="100%" height="100%" aria-hidden="true">
      <rect x="35" y="42" width="10" height="28" rx="5" fill="#74C655" stroke="#3E2723" stroke-width="3.2"/>
      <ellipse cx="24" cy="60" rx="11" ry="5.5" transform="rotate(-22 24 60)" fill="#8CE99A" stroke="#3E2723" stroke-width="3"/>
      <ellipse cx="56" cy="60" rx="11" ry="5.5" transform="rotate(22 56 60)" fill="#8CE99A" stroke="#3E2723" stroke-width="3"/>
      <circle cx="40" cy="15" r="9.5" fill="#FF8FAB" stroke="#3E2723" stroke-width="3"/>
      <circle cx="56" cy="24" r="9.5" fill="#FFD166" stroke="#3E2723" stroke-width="3"/>
      <circle cx="56" cy="42" r="9.5" fill="#8CE99A" stroke="#3E2723" stroke-width="3"/>
      <circle cx="40" cy="51" r="9.5" fill="#74C0FC" stroke="#3E2723" stroke-width="3"/>
      <circle cx="24" cy="42" r="9.5" fill="#C77DFF" stroke="#3E2723" stroke-width="3"/>
      <circle cx="24" cy="24" r="9.5" fill="#FFEE93" stroke="#3E2723" stroke-width="3"/>
      <circle cx="40" cy="33" r="17" fill="#FFFFFF" stroke="#3E2723" stroke-width="3.2"/>
      <circle cx="33" cy="31" r="2.6" fill="#3E2723"/><circle cx="47" cy="31" r="2.6" fill="#3E2723"/>
      <path d="M35 38 Q40 43 45 38" fill="none" stroke="#3E2723" stroke-width="2.6" stroke-linecap="round"/>
    </svg>`;
  }

  if (type === 'lantern_mushroom') {
    return `<svg viewBox="0 0 80 80" width="100%" height="100%" aria-hidden="true">
      <circle cx="40" cy="32" r="28" fill="#FFE066" opacity="0.28"/>
      <rect x="26" y="38" width="28" height="30" rx="11" fill="#FFF4E6" stroke="#3E2723" stroke-width="3.4"/>
      <path d="M14 40 Q15 10 40 10 Q65 10 66 40 Z" fill="#FFE066" stroke="#3E2723" stroke-width="3.5" stroke-linejoin="round"/>
      <circle cx="40" cy="25" r="7" fill="#FFFFFF"/>
      <circle cx="33" cy="50" r="2.6" fill="#3E2723"/><circle cx="47" cy="50" r="2.6" fill="#3E2723"/>
      <path d="M36 56 Q40 60 44 56" fill="none" stroke="#3E2723" stroke-width="2.6" stroke-linecap="round"/>
    </svg>`;
  }

  if (type === 'rocket_flower') {
    return `<svg viewBox="0 0 80 80" width="100%" height="100%" aria-hidden="true">
      <rect x="35" y="42" width="10" height="28" rx="5" fill="#74C0FC" stroke="#3E2723" stroke-width="3.2"/>
      <ellipse cx="24" cy="60" rx="10" ry="5" transform="rotate(-24 24 60)" fill="#FF8FAB" stroke="#3E2723" stroke-width="3"/>
      <ellipse cx="56" cy="60" rx="10" ry="5" transform="rotate(24 56 60)" fill="#FF8FAB" stroke="#3E2723" stroke-width="3"/>
      <path d="M46 24 L72 34 L46 44 Z" fill="#FF922B" stroke="#3E2723" stroke-width="3.2" stroke-linejoin="round"/>
      <circle cx="40" cy="14" r="9" fill="#FFE066" stroke="#3E2723" stroke-width="3"/>
      <circle cx="56" cy="24" r="9" fill="#FFE066" stroke="#3E2723" stroke-width="3"/>
      <circle cx="52" cy="46" r="9" fill="#FFE066" stroke="#3E2723" stroke-width="3"/>
      <circle cx="28" cy="46" r="9" fill="#FFE066" stroke="#3E2723" stroke-width="3"/>
      <circle cx="22" cy="24" r="9" fill="#FFE066" stroke="#3E2723" stroke-width="3"/>
      <circle cx="38" cy="34" r="17" fill="#FFF5E1" stroke="#3E2723" stroke-width="3.2"/>
      <circle cx="32" cy="32" r="2.6" fill="#3E2723"/><circle cx="45" cy="32" r="2.6" fill="#3E2723"/>
      <path d="M33 39 Q38 44 43 39" fill="none" stroke="#3E2723" stroke-width="2.6" stroke-linecap="round"/>
    </svg>`;
  }

  return `<svg viewBox="0 0 80 80" width="100%" height="100%" aria-hidden="true">
    <rect x="14" y="54" width="52" height="12" rx="6" fill="#FFE066" stroke="#3E2723" stroke-width="3.5"/>
    <circle cx="40" cy="40" r="14" fill="#A5D8FF" stroke="#3E2723" stroke-width="3"/>
    <circle cx="35" cy="39" r="2.3" fill="#3E2723"/><circle cx="45" cy="39" r="2.3" fill="#3E2723"/>
    <path d="M36 44 Q40 48 44 44" fill="none" stroke="#3E2723" stroke-width="2.3" stroke-linecap="round"/>
    <path d="M14 56 A26 26 0 0 1 66 56 Z" fill="#B8ECFF" fill-opacity="0.45" stroke="#3E2723" stroke-width="3.8"/>
    <path d="M22 44 A20 20 0 0 1 36 28" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round"/>
  </svg>`;
}

export function getHatIconSvg(hat: HatId): string {
  if (hat === 'daisy_hat') {
    return `<svg viewBox="0 0 80 80" width="100%" height="100%" aria-hidden="true">
      <ellipse cx="40" cy="52" rx="28" ry="11" fill="#A9E34B" stroke="#3E2723" stroke-width="4"/>
      <g fill="#FFFFFF" stroke="#3E2723" stroke-width="3">
        <circle cx="40" cy="26" r="8"/><circle cx="52" cy="33" r="8"/><circle cx="52" cy="46" r="8"/>
        <circle cx="40" cy="51" r="8"/><circle cx="28" cy="46" r="8"/><circle cx="28" cy="33" r="8"/>
      </g>
      <circle cx="40" cy="39" r="8" fill="#FFE066" stroke="#3E2723" stroke-width="3"/>
    </svg>`;
  }
  if (hat === 'strawberry_hat') {
    return `<svg viewBox="0 0 80 80" width="100%" height="100%" aria-hidden="true">
      <path d="M16 58 Q40 6 64 58 Z" fill="#FF758F" stroke="#3E2723" stroke-width="4" stroke-linejoin="round"/>
      <circle cx="32" cy="46" r="3" fill="#FFF3C4"/><circle cx="47" cy="44" r="3" fill="#FFF3C4"/>
      <circle cx="40" cy="34" r="3" fill="#FFF3C4"/>
      <ellipse cx="40" cy="26" rx="14" ry="6.5" fill="#74C655" stroke="#3E2723" stroke-width="3.5"/>
    </svg>`;
  }
  if (hat === 'mushroom_hat') {
    return `<svg viewBox="0 0 80 80" width="100%" height="100%" aria-hidden="true">
      <path d="M12 56 Q14 16 40 16 Q66 16 68 56 Z" fill="#C77DFF" stroke="#3E2723" stroke-width="4" stroke-linejoin="round"/>
      <circle cx="29" cy="40" r="6.5" fill="#FFFFFF"/><circle cx="51" cy="41" r="7" fill="#FFFFFF"/><circle cx="40" cy="27" r="5" fill="#FFFFFF"/>
    </svg>`;
  }
  if (hat === 'rainbow_crown') {
    return `<svg viewBox="0 0 80 80" width="100%" height="100%" aria-hidden="true">
      <defs>
        <linearGradient id="rc" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#FF8FAB"/><stop offset="25%" stop-color="#FFD166"/>
          <stop offset="50%" stop-color="#8CE99A"/><stop offset="75%" stop-color="#74C0FC"/>
          <stop offset="100%" stop-color="#C77DFF"/>
        </linearGradient>
      </defs>
      <path d="M14 58 L10 24 L28 40 L40 16 L52 40 L70 24 L66 58 Z" fill="url(#rc)" stroke="#3E2723" stroke-width="4" stroke-linejoin="round"/>
      <circle cx="40" cy="18" r="6" fill="#FFF3B0" stroke="#3E2723" stroke-width="3"/>
    </svg>`;
  }
  if (hat === 'cake_chef_hat') {
    return `<svg viewBox="0 0 80 80" width="100%" height="100%" aria-hidden="true">
      <circle cx="26" cy="34" r="14" fill="#FFFFFF" stroke="#3E2723" stroke-width="3.5"/>
      <circle cx="54" cy="34" r="14" fill="#FFFFFF" stroke="#3E2723" stroke-width="3.5"/>
      <circle cx="40" cy="25" r="16" fill="#FFFFFF" stroke="#3E2723" stroke-width="3.5"/>
      <rect x="20" y="42" width="40" height="19" rx="6" fill="#FFF5E1" stroke="#3E2723" stroke-width="3.5"/>
      <circle cx="40" cy="14" r="6" fill="#FF6B81" stroke="#3E2723" stroke-width="2.5"/>
    </svg>`;
  }
  if (hat === 'boss_cake_crown') {
    return `<svg viewBox="0 0 80 80" width="100%" height="100%" aria-hidden="true">
      <defs>
        <linearGradient id="bcg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#FFF3B0"/>
          <stop offset="100%" stop-color="#FFB703"/>
        </linearGradient>
      </defs>
      <path d="M12 56 L10 26 L28 40 L40 16 L52 40 L70 26 L68 56 Z" fill="url(#bcg)" stroke="#3E2723" stroke-width="4" stroke-linejoin="round"/>
      <rect x="12" y="50" width="56" height="12" rx="6" fill="#FF8FAB" stroke="#3E2723" stroke-width="3.5"/>
      <circle cx="40" cy="16" r="7" fill="#FF5D8F" stroke="#3E2723" stroke-width="3"/>
      <circle cx="24" cy="40" r="4" fill="#74C0FC"/><circle cx="56" cy="40" r="4" fill="#8CE99A"/>
    </svg>`;
  }
  if (hat === 'pajama_hat') {
    return `<svg viewBox="0 0 80 80" width="100%" height="100%" aria-hidden="true">
      <path d="M14 54 Q26 10 64 26 Q48 40 58 54 Z" fill="#9775FA" stroke="#3E2723" stroke-width="4" stroke-linejoin="round"/>
      <rect x="12" y="48" width="48" height="12" rx="6" fill="#FFF3B0" stroke="#3E2723" stroke-width="3.5"/>
      <circle cx="64" cy="27" r="9" fill="#FFFFFF" stroke="#3E2723" stroke-width="3.5"/>
    </svg>`;
  }
  if (hat === 'astronaut_helmet') {
    return `<svg viewBox="0 0 80 80" width="100%" height="100%" aria-hidden="true">
      <line x1="40" y1="16" x2="40" y2="8" stroke="#3E2723" stroke-width="4" stroke-linecap="round"/>
      <circle cx="40" cy="8" r="5" fill="#FF8FAB" stroke="#3E2723" stroke-width="2.5"/>
      <rect x="14" y="54" width="52" height="12" rx="6" fill="#FFE066" stroke="#3E2723" stroke-width="3.5"/>
      <circle cx="40" cy="38" r="24" fill="#B8ECFF" fill-opacity="0.52" stroke="#3E2723" stroke-width="4"/>
      <path d="M24 34 A17 17 0 0 1 38 20" fill="none" stroke="#FFFFFF" stroke-width="4.5" stroke-linecap="round"/>
    </svg>`;
  }
  return '';
}

function getHatMiniSvg(hat: HatId, cx: number, cy: number, scale = 1): string {
  if (hat === 'none') return '';
  const inner = getHatIconSvg(hat)
    .replace(/^<svg[^>]*>/, '')
    .replace(/<\/svg>$/, '');
  return `<g transform="translate(${cx - 40 * scale}, ${cy - 40 * scale}) scale(${scale})">${inner}</g>`;
}

export function getSistersTitleSvg(equippedHat: HatId = 'none'): string {
  return `<svg viewBox="0 0 210 132" width="100%" height="100%" aria-hidden="true">
    <!-- Salma (7 yrs, taller, curly fluffy hair) -->
    <g transform="translate(68, 12)">
      <!-- Curly hair back -->
      <circle cx="-18" cy="42" r="14" fill="#5D4037" stroke="#3E2723" stroke-width="3.2"/>
      <circle cx="18" cy="42" r="14" fill="#5D4037" stroke="#3E2723" stroke-width="3.2"/>
      <circle cx="-22" cy="56" r="12" fill="#5D4037" stroke="#3E2723" stroke-width="3.2"/>
      <circle cx="22" cy="56" r="12" fill="#5D4037" stroke="#3E2723" stroke-width="3.2"/>
      <circle cx="-12" cy="28" r="14" fill="#5D4037" stroke="#3E2723" stroke-width="3.2"/>
      <circle cx="12" cy="28" r="14" fill="#5D4037" stroke="#3E2723" stroke-width="3.2"/>
      <circle cx="0" cy="24" r="15" fill="#5D4037" stroke="#3E2723" stroke-width="3.2"/>
      <!-- Mint dress & apron -->
      <path d="M-16 68 L16 68 L25 108 L-25 108 Z" fill="#8CE99A" stroke="#3E2723" stroke-width="3.5" stroke-linejoin="round"/>
      <rect x="-11" y="76" width="22" height="24" rx="6" fill="#FFF5E1" stroke="#3E2723" stroke-width="2.5"/>
      <!-- Head -->
      <circle cx="0" cy="44" r="22" fill="#FFE5C8" stroke="#3E2723" stroke-width="3.5"/>
      <!-- Curly bangs -->
      <circle cx="-14" cy="28" r="8" fill="#5D4037" stroke="#3E2723" stroke-width="2.5"/>
      <circle cx="-2" cy="25" r="9" fill="#5D4037" stroke="#3E2723" stroke-width="2.5"/>
      <circle cx="11" cy="26" r="8" fill="#5D4037" stroke="#3E2723" stroke-width="2.5"/>
      <!-- Flower clip -->
      <circle cx="18" cy="28" r="5.5" fill="#FF8FAB" stroke="#3E2723" stroke-width="2"/>
      <circle cx="18" cy="28" r="2.2" fill="#FFE066"/>
      <!-- Face -->
      <circle cx="-7" cy="44" r="3" fill="#3E2723"/><circle cx="8" cy="44" r="3" fill="#3E2723"/>
      <ellipse cx="-13" cy="50" rx="4.5" ry="2.8" fill="#FF9EB5" opacity="0.7"/>
      <ellipse cx="14" cy="50" rx="4.5" ry="2.8" fill="#FF9EB5" opacity="0.7"/>
      <path d="M-5 51 Q0 57 6 51" fill="none" stroke="#3E2723" stroke-width="2.8" stroke-linecap="round"/>
      ${getHatMiniSvg(equippedHat, 0, 12, 0.56)}
    </g>

    <!-- Fatimah (2 yrs, smaller toddler, straight hair with flat bangs) -->
    <g transform="translate(142, 34)">
      <!-- Straight bob hair -->
      <path d="M-23 52 Q-25 18 0 16 Q25 18 23 52 Q0 56 -23 52 Z" fill="#4E342E" stroke="#3E2723" stroke-width="3.2"/>
      <!-- Pink dress -->
      <path d="M-14 54 L14 54 L22 86 L-22 86 Z" fill="#FFAFCC" stroke="#3E2723" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M0 62 L2.5 67.5 L8 68.2 L4 72 L5 77.5 L0 74.8 L-5 77.5 L-4 72 L-8 68.2 L-2.5 67.5 Z" fill="#FFE066" stroke="#3E2723" stroke-width="1.8" stroke-linejoin="round"/>
      <!-- Chubby head -->
      <circle cx="0" cy="36" r="20" fill="#FFE5C8" stroke="#3E2723" stroke-width="3.5"/>
      <!-- Straight flat bangs -->
      <path d="M-19 35 L-19 30 Q0 12 19 30 L19 35 Z" fill="#4E342E" stroke="#3E2723" stroke-width="2.8" stroke-linejoin="round"/>
      <!-- Blue star clip -->
      <circle cx="-12" cy="28" r="4.2" fill="#74C0FC" stroke="#3E2723" stroke-width="2"/>
      <!-- Face -->
      <circle cx="-6" cy="40" r="3" fill="#3E2723"/><circle cx="7" cy="40" r="3" fill="#3E2723"/>
      <ellipse cx="-12" cy="45" rx="4.5" ry="2.8" fill="#FF9EB5" opacity="0.75"/>
      <ellipse cx="13" cy="45" rx="4.5" ry="2.8" fill="#FF9EB5" opacity="0.75"/>
      <path d="M-4 46 Q0.5 51 5 46" fill="none" stroke="#3E2723" stroke-width="2.6" stroke-linecap="round"/>
      ${getHatMiniSvg(equippedHat, 0, 12, 0.5)}
    </g>
  </svg>`;
}

export function getStarIconSvg(): string {
  return `<svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true">
    <path d="M32 6 L39.5 22.5 L57.5 24.8 L44 37.2 L47.8 55 L32 45.8 L16.2 55 L20 37.2 L6.5 24.8 L24.5 22.5 Z"
      fill="#FFE066" stroke="#3E2723" stroke-width="4.2" stroke-linejoin="round"/>
    <circle cx="26" cy="31" r="2.6" fill="#3E2723"/><circle cx="38" cy="31" r="2.6" fill="#3E2723"/>
    <path d="M28 37 Q32 41 36 37" fill="none" stroke="#3E2723" stroke-width="2.5" stroke-linecap="round"/>
  </svg>`;
}

export function getShovelIconSvg(): string {
  return `<svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true">
    <path d="M18 14 L26 22" stroke="#3E2723" stroke-width="8" stroke-linecap="round"/>
    <path d="M14 10 L22 18" stroke="#D49A6A" stroke-width="5" stroke-linecap="round"/>
    <path d="M22 22 L40 40" stroke="#3E2723" stroke-width="9" stroke-linecap="round"/>
    <path d="M22 22 L40 40" stroke="#E8B884" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M33 41 L43 31 L56 44 Q58 56 44 56 Z" fill="#CFD8DC" stroke="#3E2723" stroke-width="4" stroke-linejoin="round"/>
  </svg>`;
}
