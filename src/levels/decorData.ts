import type { HomeExtraId, RoofColorId } from '../types';

export interface RoofColorItem {
  id: RoofColorId;
  name: string;
  cost: number;
  topColor: string;
  bottomColor: string;
  swatchCss: string;
}

export interface HomeExtraItem {
  id: HomeExtraId;
  name: string;
  description: string;
  cost: number;
  icon: string;
}

export const ROOF_COLOR_CATALOG: RoofColorItem[] = [
  {
    id: 'strawberry',
    name: 'Stroberi Pink',
    cost: 0,
    topColor: '#FF9EBB',
    bottomColor: '#FF7AA2',
    swatchCss: 'linear-gradient(135deg, #FF9EBB 0%, #FF7AA2 100%)',
  },
  {
    id: 'caramel',
    name: 'Cokelat Karamel',
    cost: 50,
    topColor: '#D49A6A',
    bottomColor: '#A6683C',
    swatchCss: 'linear-gradient(135deg, #D49A6A 0%, #A6683C 100%)',
  },
  {
    id: 'mint',
    name: 'Mint Pastel',
    cost: 75,
    topColor: '#9BF6B0',
    bottomColor: '#63C784',
    swatchCss: 'linear-gradient(135deg, #9BF6B0 0%, #63C784 100%)',
  },
  {
    id: 'rainbow',
    name: 'Pelangi',
    cost: 120,
    topColor: '#FF8FAB',
    bottomColor: '#74C0FC',
    swatchCss: 'linear-gradient(90deg, #FF8FAB 0%, #FFD166 28%, #8CE99A 56%, #74C0FC 80%, #C77DFF 100%)',
  },
];

export const HOME_EXTRA_CATALOG: HomeExtraItem[] = [
  {
    id: 'fairy_lights',
    name: 'Lampu Kelap-Kelip',
    description: 'Lampu warna-warni berkilau di atap!',
    cost: 60,
    icon: '💡',
  },
  {
    id: 'birthday_balloons',
    name: 'Balon Ulang Tahun',
    description: 'Balon pastel melayang ceria di samping!',
    cost: 80,
    icon: '🎈',
  },
  {
    id: 'star_flags',
    name: 'Bendera Bintang',
    description: 'Rangkaian bendera bintang berkibar!',
    cost: 90,
    icon: '🚩',
  },
  {
    id: 'name_sign',
    name: 'Papan Nama "Salma & Fatimah"',
    description: 'Papan kayu lucu bertuliskan Salma & Fatimah!',
    cost: 100,
    icon: '🪧',
  },
];

export function getRoofColorItem(id: RoofColorId): RoofColorItem {
  return ROOF_COLOR_CATALOG.find((item) => item.id === id) ?? ROOF_COLOR_CATALOG[0];
}
