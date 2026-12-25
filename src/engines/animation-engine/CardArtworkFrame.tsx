import React, { useId } from 'react';
import { RevealStyle } from '../../types/wishora';

export type ArtworkMotif =
  | 'petal-cascade-wedding'
  | 'eternal-love-letter'
  | 'pearl-nikah'
  | 'lace-envelope'
  | 'burgundy-velvet'
  | 'emerald-crescent'
  | 'sage-botanical'
  | 'blush-peony'
  | 'midnight-gala'
  | 'obsidian-gold'
  | 'crimson-romance'
  | 'champagne-festive';

export function resolveArtworkMotif(
  categoryId?: string,
  revealStyle?: RevealStyle,
  accentColor?: string,
  textColor?: string,
  styleHint?: string
): ArtworkMotif {
  const hint = (styleHint || '').toLowerCase();
  if (hint.includes('petal_cascade')) return 'petal-cascade-wedding';
  if (hint.includes('eternal_love')) return 'eternal-love-letter';
  if (hint.includes('terracotta_burgundy_filigree') || hint.includes('burgundy_velvet')) return 'burgundy-velvet';
  if (hint.includes('royal_lantern_emerald') || hint.includes('emerald_gold')) return 'emerald-crescent';
  if (hint.includes('sage_botanical')) return 'sage-botanical';
  if (hint.includes('blush_peony') || hint.includes('ivory_linen_baby')) return 'blush-peony';
  if (hint.includes('midnight_gold')) return 'midnight-gala';
  if (hint.includes('obsidian_champagne')) return 'obsidian-gold';
  if (hint.includes('crimson_romance')) return 'crimson-romance';
  if (hint.includes('warm_champagne')) return 'champagne-festive';
  if (hint.includes('nikah_lace') || hint.includes('rose_wax')) return 'lace-envelope';
  if (hint.includes('ivory_pearl')) return 'pearl-nikah';

  const accent = (accentColor || '').toUpperCase();
  const text = (textColor || '').toUpperCase();

  if (categoryId === 'eid-mubarak' || categoryId === 'ramadan') return 'emerald-crescent';
  if (categoryId === 'islamic-wishes') return 'pearl-nikah';
  if (categoryId === 'corporate-events' || categoryId === 'farewell') return 'midnight-gala';
  if (categoryId === 'graduation' || categoryId === 'other') return 'obsidian-gold';
  if (categoryId === 'thank-you' || categoryId === 'welcome' || categoryId === 'housewarming') {
    return 'sage-botanical';
  }
  if (categoryId === 'baby-shower' || categoryId === 'new-baby' || categoryId === 'friendship') {
    return 'blush-peony';
  }
  if (categoryId === 'love-romance' || categoryId === 'valentines-day') return 'crimson-romance';
  if (categoryId === 'birthday' || categoryId === 'congratulations') {
    return text === '#F7F2EA' || text === '#FFFFFF' ? 'obsidian-gold' : 'champagne-festive';
  }
  if (categoryId === 'engagement') return 'lace-envelope';
  if (categoryId === 'anniversary') return 'blush-peony';

  if (revealStyle === 'velvet-arch' || accent === '#6B1F3A') return 'burgundy-velvet';
  if (revealStyle === 'wax-envelope') return 'lace-envelope';
  if (revealStyle === 'emerald-gold') {
    return text === '#F7F2EA' ? 'obsidian-gold' : 'emerald-crescent';
  }
  if (revealStyle === 'lace-nikah') return 'pearl-nikah';
  return 'pearl-nikah';
}

interface PaletteSpec {
  outerBg: string;
  innerBg: string;
  accent: string;
  accentLight: string;
  accentDeep: string;
  latticeColor: string;
  mandalaTint: string;
  petalLight: string;
  petalPrimary: string;
  petalDeep: string;
  leafLight: string;
  leafColor: string;
  leafDeep: string;
  isDarkInner: boolean;
  isDarkOuter: boolean;
  archStyle: 'ogee' | 'round' | 'rect' | 'filigree';
  showCrescent?: boolean;
  showPearls?: boolean;
  showHeart?: boolean;
  doorBg: string;
  ribbonBg: string;
}

export function getMotifPalette(motif: ArtworkMotif): PaletteSpec {
  switch (motif) {
    case 'petal-cascade-wedding':
      return {
        outerBg: 'linear-gradient(155deg, #6E1E37 0%, #4A1124 48%, #2E0916 100%)',
        innerBg: 'radial-gradient(ellipse at 50% 34%, #FFFFFF 0%, #FFF9F2 56%, #F3E4D6 100%)',
        accent: '#D4A94E',
        accentLight: '#FFF2C6',
        accentDeep: '#8A601B',
        latticeColor: 'rgba(232,199,122,0.18)',
        mandalaTint: 'rgba(138,38,68,0.14)',
        petalLight: '#FFF0F2',
        petalPrimary: '#DF8B9E',
        petalDeep: '#94354F',
        leafLight: '#A8C2A2',
        leafColor: '#5F7F5C',
        leafDeep: '#334C32',
        isDarkInner: false,
        isDarkOuter: true,
        archStyle: 'ogee',
        showPearls: true,
        doorBg: 'linear-gradient(160deg, #651830 0%, #380A1A 100%)',
        ribbonBg: 'linear-gradient(180deg, #FFF7E0 0%, #DFB864 55%, #9B7124 100%)',
      };
    case 'eternal-love-letter':
      return {
        outerBg: 'radial-gradient(circle at 50% 32%, #7D1B38 0%, #4D0D21 56%, #290511 100%)',
        innerBg: 'radial-gradient(circle at 50% 38%, #FFFFFF 0%, #FDF2EA 60%, #F1DFD2 100%)',
        accent: '#D8AD56',
        accentLight: '#FFF3C9',
        accentDeep: '#875D18',
        latticeColor: 'rgba(240,206,132,0.18)',
        mandalaTint: 'rgba(143,28,58,0.16)',
        petalLight: '#FFDCE3',
        petalPrimary: '#B82548',
        petalDeep: '#5C0B20',
        leafLight: '#9AB396',
        leafColor: '#4E6B4C',
        leafDeep: '#283D27',
        isDarkInner: false,
        isDarkOuter: true,
        archStyle: 'round',
        showHeart: true,
        doorBg: 'linear-gradient(160deg, #6A142E 0%, #330715 100%)',
        ribbonBg: 'linear-gradient(180deg, #FFF1C9 0%, #D4A54C 56%, #8C621D 100%)',
      };
    case 'burgundy-velvet':
      return {
        outerBg: 'linear-gradient(155deg, #4D0D24 0%, #751838 50%, #330717 100%)',
        innerBg: 'radial-gradient(circle at 50% 42%, #FFFFFF 0%, #FAF0E2 64%, #ECE0CA 100%)',
        accent: '#D9AE54',
        accentLight: '#FFF4CE',
        accentDeep: '#8A5F1A',
        latticeColor: 'rgba(235,202,126,0.17)',
        mandalaTint: 'rgba(117,24,56,0.15)',
        petalLight: '#FAD4DF',
        petalPrimary: '#9E224A',
        petalDeep: '#4F0A22',
        leafLight: '#F0D594',
        leafColor: '#C1923B',
        leafDeep: '#765115',
        isDarkInner: false,
        isDarkOuter: true,
        archStyle: 'filigree',
        showPearls: false,
        doorBg: 'linear-gradient(160deg, #5F122E 0%, #340818 100%)',
        ribbonBg: 'linear-gradient(180deg, #FFF0C4 0%, #D1A249 55%, #8A611C 100%)',
      };
    case 'emerald-crescent':
      return {
        outerBg: 'linear-gradient(160deg, #082720 0%, #0F473A 48%, #061D18 100%)',
        innerBg: 'radial-gradient(circle at 50% 42%, #FFFFFF 0%, #FBF5E8 66%, #ECE0C6 100%)',
        accent: '#D6AB50',
        accentLight: '#FFF3C4',
        accentDeep: '#845D18',
        latticeColor: 'rgba(235,201,122,0.2)',
        mandalaTint: 'rgba(15,71,58,0.16)',
        petalLight: '#FFF4D8',
        petalPrimary: '#1C6A58',
        petalDeep: '#09342B',
        leafLight: '#F4DA98',
        leafColor: '#C2943D',
        leafDeep: '#725014',
        isDarkInner: false,
        isDarkOuter: true,
        archStyle: 'ogee',
        showCrescent: true,
        doorBg: 'linear-gradient(160deg, #0F4337 0%, #07211B 100%)',
        ribbonBg: 'linear-gradient(180deg, #FFF2C8 0%, #D3A64C 55%, #8A611C 100%)',
      };
    case 'sage-botanical':
      return {
        outerBg: 'linear-gradient(160deg, #2B4236 0%, #3F5B4B 52%, #23372C 100%)',
        innerBg: 'radial-gradient(circle at 50% 42%, #FFFFFF 0%, #F7F4EA 68%, #EAE3D1 100%)',
        accent: '#C99F49',
        accentLight: '#FFF0C2',
        accentDeep: '#7E5A17',
        latticeColor: 'rgba(229,198,128,0.18)',
        mandalaTint: 'rgba(54,84,66,0.13)',
        petalLight: '#FFF6E8',
        petalPrimary: '#90B08E',
        petalDeep: '#3E5B3F',
        leafLight: '#C8DEC2',
        leafColor: '#678563',
        leafDeep: '#324B31',
        isDarkInner: false,
        isDarkOuter: true,
        archStyle: 'round',
        doorBg: 'linear-gradient(160deg, #3A5545 0%, #22352A 100%)',
        ribbonBg: 'linear-gradient(180deg, #FFF6DF 0%, #D5AE5D 58%, #8F6A23 100%)',
      };
    case 'blush-peony':
      return {
        outerBg: 'linear-gradient(160deg, #A35B6B 0%, #864151 50%, #682D3B 100%)',
        innerBg: 'radial-gradient(circle at 50% 40%, #FFFFFF 0%, #FCF2EC 64%, #F2E0D6 100%)',
        accent: '#D5A752',
        accentLight: '#FFF4CE',
        accentDeep: '#885E1B',
        latticeColor: 'rgba(242,212,148,0.19)',
        mandalaTint: 'rgba(163,91,107,0.14)',
        petalLight: '#FFF2F4',
        petalPrimary: '#E397A3',
        petalDeep: '#99475A',
        leafLight: '#B6C9B0',
        leafColor: '#6C8469',
        leafDeep: '#394E37',
        isDarkInner: false,
        isDarkOuter: true,
        archStyle: 'round',
        showPearls: true,
        doorBg: 'linear-gradient(160deg, #985060 0%, #642B39 100%)',
        ribbonBg: 'linear-gradient(180deg, #FFF7E4 0%, #DFB56A 58%, #9A7028 100%)',
      };
    case 'crimson-romance':
      return {
        outerBg: 'linear-gradient(155deg, #5A091E 0%, #841430 48%, #3B0413 100%)',
        innerBg: 'radial-gradient(circle at 50% 42%, #FFFFFF 0%, #FAEEE6 64%, #EEDAD0 100%)',
        accent: '#DAB056',
        accentLight: '#FFF3C8',
        accentDeep: '#895E17',
        latticeColor: 'rgba(240,206,132,0.19)',
        mandalaTint: 'rgba(132,20,48,0.15)',
        petalLight: '#FFDCE3',
        petalPrimary: '#B81C3E',
        petalDeep: '#5C071B',
        leafLight: '#9CB697',
        leafColor: '#4D6B4A',
        leafDeep: '#273C26',
        isDarkInner: false,
        isDarkOuter: true,
        archStyle: 'rect',
        showHeart: true,
        doorBg: 'linear-gradient(160deg, #6E0F27 0%, #3A0513 100%)',
        ribbonBg: 'linear-gradient(180deg, #FFF1C6 0%, #D4A54C 55%, #8D621B 100%)',
      };
    case 'midnight-gala':
      return {
        outerBg: 'linear-gradient(160deg, #071324 0%, #102849 52%, #050E1B 100%)',
        innerBg: 'radial-gradient(circle at 50% 40%, #18365D 0%, #0F233F 62%, #081324 100%)',
        accent: '#E2BE68',
        accentLight: '#FFF6D4',
        accentDeep: '#956B1E',
        latticeColor: 'rgba(232,199,118,0.19)',
        mandalaTint: 'rgba(226,190,104,0.16)',
        petalLight: '#FFF5D6',
        petalPrimary: '#DFB65D',
        petalDeep: '#8A6017',
        leafLight: '#F8E3A6',
        leafColor: '#C89B42',
        leafDeep: '#765315',
        isDarkInner: true,
        isDarkOuter: true,
        archStyle: 'rect',
        doorBg: 'linear-gradient(160deg, #102746 0%, #06101E 100%)',
        ribbonBg: 'linear-gradient(180deg, #FFF4CC 0%, #DAB057 55%, #946A1E 100%)',
      };
    case 'obsidian-gold':
      return {
        outerBg: 'linear-gradient(160deg, #0B0A0D 0%, #1C181F 52%, #070608 100%)',
        innerBg: 'radial-gradient(circle at 50% 38%, #282329 0%, #161419 60%, #0A090C 100%)',
        accent: '#E4C06A',
        accentLight: '#FFF7D6',
        accentDeep: '#966B1D',
        latticeColor: 'rgba(236,202,118,0.2)',
        mandalaTint: 'rgba(228,192,106,0.18)',
        petalLight: '#FFF6DA',
        petalPrimary: '#E2BA60',
        petalDeep: '#8C6219',
        leafLight: '#F8E4AB',
        leafColor: '#CA9D44',
        leafDeep: '#755314',
        isDarkInner: true,
        isDarkOuter: true,
        archStyle: 'ogee',
        doorBg: 'linear-gradient(160deg, #1D191F 0%, #0A090C 100%)',
        ribbonBg: 'linear-gradient(180deg, #FFF5CE 0%, #DCB35A 55%, #946B1E 100%)',
      };
    case 'champagne-festive':
      return {
        outerBg: 'linear-gradient(160deg, #8B6420 0%, #B78B36 48%, #6D4C14 100%)',
        innerBg: 'radial-gradient(circle at 50% 40%, #FFFFFF 0%, #FBF4E4 62%, #EFE0C2 100%)',
        accent: '#C99838',
        accentLight: '#FFF3C6',
        accentDeep: '#7D5713',
        latticeColor: 'rgba(255,241,196,0.22)',
        mandalaTint: 'rgba(183,139,54,0.14)',
        petalLight: '#FFF9E8',
        petalPrimary: '#E6BD6A',
        petalDeep: '#9B6F20',
        leafLight: '#FFF2C6',
        leafColor: '#C99A3B',
        leafDeep: '#795414',
        isDarkInner: false,
        isDarkOuter: true,
        archStyle: 'round',
        showPearls: true,
        doorBg: 'linear-gradient(160deg, #A97F30 0%, #6A4912 100%)',
        ribbonBg: 'linear-gradient(180deg, #FFF8E0 0%, #E0B65E 55%, #966B1D 100%)',
      };
    case 'lace-envelope':
      return {
        outerBg: 'linear-gradient(160deg, #EADAC3 0%, #D9C3A3 48%, #EFE4D2 100%)',
        innerBg: 'radial-gradient(circle at 50% 40%, #FFFFFF 0%, #FCF6EB 64%, #F0E3CE 100%)',
        accent: '#C99A3E',
        accentLight: '#FFF3C8',
        accentDeep: '#7E5815',
        latticeColor: 'rgba(191,144,54,0.2)',
        mandalaTint: 'rgba(191,144,54,0.14)',
        petalLight: '#FFF2EE',
        petalPrimary: '#E5ABA0',
        petalDeep: '#9D5B52',
        leafLight: '#BDCEB4',
        leafColor: '#758A6D',
        leafDeep: '#3E523A',
        isDarkInner: false,
        isDarkOuter: false,
        archStyle: 'round',
        showPearls: true,
        doorBg: 'linear-gradient(160deg, #FBF4E8 0%, #E6D4B8 100%)',
        ribbonBg: 'linear-gradient(180deg, #FFF8E6 0%, #DFB766 55%, #997024 100%)',
      };
    case 'pearl-nikah':
    default:
      return {
        outerBg: 'linear-gradient(160deg, #103A31 0%, #0B2C25 52%, #184A3E 100%)',
        innerBg: 'radial-gradient(circle at 50% 38%, #FFFFFF 0%, #FCF7EC 60%, #EFE2CA 100%)',
        accent: '#D6AA4E',
        accentLight: '#FFF4C8',
        accentDeep: '#845D16',
        latticeColor: 'rgba(235,201,122,0.2)',
        mandalaTint: 'rgba(16,58,49,0.14)',
        petalLight: '#FFFDF8',
        petalPrimary: '#EAD5B0',
        petalDeep: '#A68045',
        leafLight: '#C5D8C0',
        leafColor: '#6D8C6A',
        leafDeep: '#375236',
        isDarkInner: false,
        isDarkOuter: true,
        archStyle: 'ogee',
        showPearls: true,
        doorBg: 'linear-gradient(160deg, #15463B 0%, #09251F 100%)',
        ribbonBg: 'linear-gradient(180deg, #FFF5D2 0%, #D9AE55 54%, #91671C 100%)',
      };
  }
}

/** Shared helper for crisp polar coordinates around (100, 100) */
function polar(cx: number, cy: number, r: number, angleDeg: number): [number, number] {
  const rad = (angleDeg * Math.PI) / 180;
  return [
    Number((cx + r * Math.cos(rad)).toFixed(2)),
    Number((cy + r * Math.sin(rad)).toFixed(2)),
  ];
}

/**
 * True mathematically symmetrical radial lotus & geometric jaali mandala.
 * Crisp hand-engraved foil look — zero blurry blobs.
 */
export function MandalaWheel({
  idPrefix,
  accent,
  accentLight,
  accentDeep,
  tintColor,
  petals = 16,
  className,
  strokeScale = 1,
  variant = 'full',
}: {
  idPrefix: string;
  accent: string;
  accentLight: string;
  accentDeep: string;
  tintColor?: string;
  petals?: number;
  className?: string;
  strokeScale?: number;
  variant?: 'full' | 'half-down' | 'half-up' | 'quarter';
}) {
  const viewBox =
    variant === 'half-down'
      ? '0 100 200 100'
      : variant === 'half-up'
      ? '0 0 200 100'
      : variant === 'quarter'
      ? '100 100 100 100'
      : '0 0 200 200';

  const step = 360 / petals;
  const gradId = `${idPrefix}-mg`;
  const radialBgId = `${idPrefix}-mb`;

  const outerScallops = Array.from({ length: petals }, (_, i) => {
    const a = i * step;
    const [sx, sy] = polar(100, 100, 74, a - step / 2);
    const [c1x, c1y] = polar(100, 100, 92, a - step / 3.2);
    const [tipx, tipy] = polar(100, 100, 96, a);
    const [c2x, c2y] = polar(100, 100, 92, a + step / 3.2);
    const [ex, ey] = polar(100, 100, 74, a + step / 2);
    return `M${sx},${sy} Q${c1x},${c1y} ${tipx},${tipy} Q${c2x},${c2y} ${ex},${ey}`;
  }).join(' ');

  const midLotus = Array.from({ length: petals }, (_, i) => {
    const a = i * step + step / 2;
    const [sx, sy] = polar(100, 100, 48, a - step / 2.4);
    const [c1x, c1y] = polar(100, 100, 68, a - step / 4);
    const [tipx, tipy] = polar(100, 100, 78, a);
    const [c2x, c2y] = polar(100, 100, 68, a + step / 4);
    const [ex, ey] = polar(100, 100, 48, a + step / 2.4);
    return `M${sx},${sy} Q${c1x},${c1y} ${tipx},${tipy} Q${c2x},${c2y} ${ex},${ey}`;
  }).join(' ');

  const innerPetals = Array.from({ length: 12 }, (_, i) => {
    const a = i * 30;
    const [sx, sy] = polar(100, 100, 22, a - 12);
    const [tipx, tipy] = polar(100, 100, 44, a);
    const [ex, ey] = polar(100, 100, 22, a + 12);
    return `M${sx},${sy} Q${tipx},${tipy} ${ex},${ey}`;
  }).join(' ');

  const starPoints = Array.from({ length: petals * 2 }, (_, i) => {
    const a = i * (step / 2);
    const r = i % 2 === 0 ? 64 : 52;
    const [x, y] = polar(100, 100, r, a);
    return `${x},${y}`;
  }).join(' ');

  return (
    <svg viewBox={viewBox} className={className} fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={accentDeep} />
          <stop offset="28%" stopColor={accent} />
          <stop offset="50%" stopColor={accentLight} />
          <stop offset="74%" stopColor={accent} />
          <stop offset="100%" stopColor={accentDeep} />
        </linearGradient>
        <radialGradient id={radialBgId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={accentLight} stopOpacity="0.22" />
          <stop offset="65%" stopColor={tintColor || accent} stopOpacity="0.09" />
          <stop offset="100%" stopColor={tintColor || accent} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Soft halo backing for crisp metallic contrast */}
      <circle cx="100" cy="100" r="95" fill={`url(#${radialBgId})`} />

      {/* Outer scalloped lotus arches */}
      <path d={outerScallops} stroke={`url(#${gradId})`} strokeWidth={1.35 * strokeScale} fill={tintColor || 'none'} fillOpacity="0.22" />
      <circle cx="100" cy="100" r="74" stroke={`url(#${gradId})`} strokeWidth={0.9 * strokeScale} />
      <circle cx="100" cy="100" r="69" stroke={accent} strokeWidth={0.5 * strokeScale} opacity="0.7" />

      {/* Outer pearl/gold bead dots at scallop tips & midpoints */}
      {Array.from({ length: petals }, (_, i) => {
        const a = i * step;
        const [bx, by] = polar(100, 100, 88, a);
        const [tx, ty] = polar(100, 100, 97.5, a);
        const [vx, vy] = polar(100, 100, 74, a + step / 2);
        return (
          <g key={i}>
            <circle cx={bx} cy={by} r={2.2 * strokeScale} fill={accentLight} stroke={accentDeep} strokeWidth="0.4" />
            <circle cx={tx} cy={ty} r={1.3 * strokeScale} fill={`url(#${gradId})`} />
            <circle cx={vx} cy={vy} r={1.4 * strokeScale} fill={accent} />
          </g>
        );
      })}

      {/* Geometric star jaali ring */}
      <polygon points={starPoints} stroke={`url(#${gradId})`} strokeWidth={0.9 * strokeScale} fill="none" />

      {/* Mid lotus layer */}
      <path d={midLotus} stroke={`url(#${gradId})`} strokeWidth={1.15 * strokeScale} fill={accentLight} fillOpacity="0.09" />
      {Array.from({ length: petals }, (_, i) => {
        const a = i * step + step / 2;
        const [x1, y1] = polar(100, 100, 50, a);
        const [x2, y2] = polar(100, 100, 72, a);
        const [dx, dy] = polar(100, 100, 74, a);
        return (
          <g key={`v-${i}`}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={accent} strokeWidth={0.55 * strokeScale} opacity="0.82" />
            <circle cx={dx} cy={dy} r={1.25 * strokeScale} fill={accentLight} />
          </g>
        );
      })}

      {/* Concentric filigree rings */}
      <circle cx="100" cy="100" r="47" stroke={`url(#${gradId})`} strokeWidth={1.1 * strokeScale} />
      <circle cx="100" cy="100" r="42" stroke={accent} strokeWidth={0.55 * strokeScale} strokeDasharray="2 2.4" />

      {/* Inner 12-petal rosette */}
      <path d={innerPetals} stroke={`url(#${gradId})`} strokeWidth={1.0 * strokeScale} fill={accent} fillOpacity="0.14" />
      <circle cx="100" cy="100" r="22" stroke={`url(#${gradId})`} strokeWidth={0.95 * strokeScale} />
      <circle cx="100" cy="100" r="14" stroke={accent} strokeWidth={0.7 * strokeScale} fill={accentLight} fillOpacity="0.22" />

      {/* Center pearl jewel */}
      <circle cx="100" cy="100" r="8" fill={`url(#${gradId})`} />
      <circle cx="100" cy="100" r="4.2" fill={accentLight} />
    </svg>
  );
}

/** Crisp 4-point diamond foil glint star */
function SparkleStar({
  className,
  style,
  color,
}: {
  className?: string;
  style?: React.CSSProperties;
  color: string;
}) {
  return (
    <svg viewBox="-10 -10 20 20" className={className} style={style} aria-hidden="true">
      <path
        d="M0 -9.5 Q0.9 -0.9 9.5 0 Q0.9 0.9 0 9.5 Q-0.9 0.9 -9.5 0 Q-0.9 -0.9 0 -9.5 Z"
        fill={color}
      />
      <circle cx="0" cy="0" r="1.4" fill="#FFFFFF" />
    </svg>
  );
}

/** Detailed multi-layered curved-petal garden rose rendered at a chosen transform */
function LayeredRose({
  x,
  y,
  scale = 1,
  rotate = 0,
  roseGradId,
  deepGradId,
  rimColor,
  goldCenter,
}: {
  x: number;
  y: number;
  scale?: number;
  rotate?: number;
  roseGradId: string;
  deepGradId: string;
  rimColor: string;
  goldCenter: string;
}) {
  return (
    <g transform={`translate(${x},${y}) rotate(${rotate}) scale(${scale})`}>
      {/* Outer scalloped petal ring (6 broad cupped petals) */}
      {[0, 60, 120, 180, 240, 300].map((deg) => (
        <path
          key={`o-${deg}`}
          transform={`rotate(${deg})`}
          d="M-12,-4 C-18,-20 -6,-29 0,-26 C6,-29 18,-20 12,-4 C6,3 -6,3 -12,-4 Z"
          fill={`url(#${roseGradId})`}
          stroke={rimColor}
          strokeWidth="0.65"
        />
      ))}
      {/* Mid overlapping petal ring (5 lush offset petals) */}
      {[20, 92, 164, 236, 308].map((deg) => (
        <path
          key={`m-${deg}`}
          transform={`rotate(${deg})`}
          d="M-9,-3 C-14,-15 -5,-21 0,-18 C5,-21 14,-15 9,-3 C4,2 -4,2 -9,-3 Z"
          fill={`url(#${deepGradId})`}
          stroke={rimColor}
          strokeWidth="0.6"
        />
      ))}
      {/* Inner spiral cupped petals */}
      {[0, 110, 225].map((deg) => (
        <path
          key={`i-${deg}`}
          transform={`rotate(${deg})`}
          d="M-6,-2 C-9,-10 0,-13 4,-9 C8,-6 6,2 0,3 C-4,3 -6,1 -6,-2 Z"
          fill={`url(#${roseGradId})`}
          stroke={rimColor}
          strokeWidth="0.55"
        />
      ))}
      {/* Fine engraved center stamen highlight */}
      <circle cx="0" cy="0" r="3.4" fill={goldCenter} opacity="0.9" />
      <circle cx="-1" cy="-1" r="1.2" fill="#FFFFFF" opacity="0.88" />
    </g>
  );
}

/** Veined botanical leaf with crisp highlight edge */
function VeinedLeaf({
  d,
  vein,
  fillId,
  accent,
}: {
  d: string;
  vein: string;
  fillId: string;
  accent: string;
}) {
  return (
    <g>
      <path d={d} fill={`url(#${fillId})`} stroke={accent} strokeWidth="0.45" />
      <path d={vein} stroke="#FFF8E2" strokeWidth="0.55" opacity="0.62" fill="none" />
    </g>
  );
}

/**
 * Lush symmetrical corner floral bouquet (wrapped around all 4 corners!)
 * Combines 1 hero layered rose, 2 secondary roses, 2 rosebuds, veined foliage,
 * gold foil vine tendrils, pearl beads, and delicate jasmine blossoms.
 */
function LushCornerBouquet({
  idPrefix,
  palette,
  accent,
  className,
}: {
  idPrefix: string;
  palette: PaletteSpec;
  accent: string;
  className?: string;
}) {
  const roseId = `${idPrefix}-rg`;
  const deepId = `${idPrefix}-rd`;
  const leafId = `${idPrefix}-lg`;
  const goldId = `${idPrefix}-gg`;

  return (
    <svg viewBox="0 0 180 180" className={className} fill="none" aria-hidden="true">
      <defs>
        <radialGradient id={roseId} cx="35%" cy="22%" r="78%">
          <stop offset="0%" stopColor={palette.petalLight} />
          <stop offset="46%" stopColor={palette.petalPrimary} />
          <stop offset="100%" stopColor={palette.petalDeep} />
        </radialGradient>
        <radialGradient id={deepId} cx="42%" cy="28%" r="75%">
          <stop offset="0%" stopColor={palette.petalLight} stopOpacity="0.92" />
          <stop offset="38%" stopColor={palette.petalPrimary} />
          <stop offset="100%" stopColor={palette.petalDeep} />
        </radialGradient>
        <linearGradient id={leafId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={palette.leafLight} />
          <stop offset="50%" stopColor={palette.leafColor} />
          <stop offset="100%" stopColor={palette.leafDeep} />
        </linearGradient>
        <linearGradient id={goldId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={palette.accentDeep} />
          <stop offset="45%" stopColor={accent} />
          <stop offset="72%" stopColor={palette.accentLight} />
          <stop offset="100%" stopColor={palette.accentDeep} />
        </linearGradient>
      </defs>

      {/* Graceful arching gold foil vines framing top & left edges */}
      <path d="M12 162 C18 88, 66 26, 166 14" stroke={`url(#${goldId})`} strokeWidth="1.35" />
      <path d="M14 134 C26 92, 62 54, 128 38" stroke={`url(#${goldId})`} strokeWidth="0.85" opacity="0.85" />
      <path d="M36 22 C66 28, 96 42, 118 68" stroke={`url(#${goldId})`} strokeWidth="0.7" opacity="0.65" />

      {/* Veined layered foliage fanning both directions */}
      <VeinedLeaf
        d="M12 118 C2 92, 16 68, 36 88 C30 104, 20 114, 12 118 Z"
        vein="M15 114 C18 98, 24 90, 32 86"
        fillId={leafId}
        accent={accent}
      />
      <VeinedLeaf
        d="M28 136 C44 114, 62 116, 56 134 C46 140, 34 140, 28 136 Z"
        vein="M31 134 C40 128, 48 126, 54 131"
        fillId={leafId}
        accent={accent}
      />
      <VeinedLeaf
        d="M78 24 C98 4, 124 8, 116 28 C104 34, 88 30, 78 24 Z"
        vein="M81 24 C94 18, 106 18, 114 25"
        fillId={leafId}
        accent={accent}
      />
      <VeinedLeaf
        d="M114 38 C132 28, 152 36, 142 50 C128 52, 120 46, 114 38 Z"
        vein="M116 40 C126 39, 134 40, 140 48"
        fillId={leafId}
        accent={accent}
      />
      <VeinedLeaf
        d="M58 64 C52 40, 72 30, 82 50 C74 62, 66 66, 58 64 Z"
        vein="M60 62 C64 52, 70 46, 79 48"
        fillId={leafId}
        accent={accent}
      />
      <VeinedLeaf
        d="M44 88 C64 78, 86 86, 78 100 C62 104, 52 98, 44 88 Z"
        vein="M47 90 C58 88, 68 90, 75 97"
        fillId={leafId}
        accent={accent}
      />

      {/* Luminous gold sprigs & pearl berry clusters */}
      {[
        [152, 16, 2.7, true],
        [162, 22, 2.1, false],
        [142, 26, 2.2, false],
        [18, 154, 2.6, true],
        [26, 162, 2.0, false],
        [30, 146, 2.1, false],
        [124, 56, 2.2, true],
        [62, 124, 2.2, true],
      ].map(([cx, cy, r, isPearl], i) => (
        <circle
          key={i}
          cx={cx as number}
          cy={cy as number}
          r={r as number}
          fill={isPearl ? '#FFFDF8' : `url(#${goldId})`}
          stroke={isPearl ? accent : palette.accentDeep}
          strokeWidth={isPearl ? '0.65' : '0.35'}
        />
      ))}

      {/* Delicate 5-petal gold-centered jasmine accent blooms */}
      {[
        [108, 22, 0.56],
        [24, 108, 0.56],
      ].map(([jx, jy, js], idx) => (
        <g key={`j-${idx}`} transform={`translate(${jx},${jy}) scale(${js})`}>
          {[0, 72, 144, 216, 288].map((deg) => (
            <ellipse
              key={deg}
              transform={`rotate(${deg})`}
              cx="0"
              cy="-9"
              rx="4.6"
              ry="7.8"
              fill={palette.petalLight}
              stroke={accent}
              strokeWidth="0.6"
            />
          ))}
          <circle cx="0" cy="0" r="3.4" fill={`url(#${goldId})`} />
        </g>
      ))}

      {/* Secondary garden roses framing top & left */}
      <LayeredRose
        x={82}
        y={34}
        scale={0.62}
        rotate={22}
        roseGradId={roseId}
        deepGradId={deepId}
        rimColor={palette.petalLight}
        goldCenter={palette.accentLight}
      />
      <LayeredRose
        x={32}
        y={82}
        scale={0.6}
        rotate={-18}
        roseGradId={roseId}
        deepGradId={deepId}
        rimColor={palette.petalLight}
        goldCenter={palette.accentLight}
      />

      {/* Tender side rosebuds */}
      <g transform="translate(132,18) rotate(68) scale(0.42)">
        <path d="M-8,4 C-12,-14 0,-22 8,-14 C12,-6 8,4 -8,4 Z" fill={`url(#${roseId})`} stroke={palette.petalLight} strokeWidth="0.8" />
        <path d="M-6,4 C0,-10 8,-12 8,4 Z" fill={`url(#${deepId})`} />
      </g>
      <g transform="translate(18,132) rotate(-20) scale(0.42)">
        <path d="M-8,4 C-12,-14 0,-22 8,-14 C12,-6 8,4 -8,4 Z" fill={`url(#${roseId})`} stroke={palette.petalLight} strokeWidth="0.8" />
        <path d="M-6,4 C0,-10 8,-12 8,4 Z" fill={`url(#${deepId})`} />
      </g>

      {/* Grand sculpted hero corner rose */}
      <LayeredRose
        x={44}
        y={42}
        scale={1.06}
        rotate={-12}
        roseGradId={roseId}
        deepGradId={deepId}
        rimColor={palette.petalLight}
        goldCenter={palette.accentLight}
      />
    </svg>
  );
}

/** Crisp repeating scalloped gold lace border strip along vertical or horizontal edges */
function ScallopedLaceRail({
  orientation,
  accent,
  accentLight,
  className,
}: {
  orientation: 'horizontal' | 'vertical';
  accent: string;
  accentLight: string;
  className?: string;
}) {
  if (orientation === 'horizontal') {
    return (
      <svg
        viewBox="0 0 240 14"
        className={className}
        preserveAspectRatio="none"
        fill="none"
        aria-hidden="true"
      >
        <line x1="0" y1="2" x2="240" y2="2" stroke={accent} strokeWidth="0.9" />
        <path
          d="M0 3 Q10 13 20 3 Q30 13 40 3 Q50 13 60 3 Q70 13 80 3 Q90 13 100 3 Q110 13 120 3 Q130 13 140 3 Q150 13 160 3 Q170 13 180 3 Q190 13 200 3 Q210 13 220 3 Q230 13 240 3"
          stroke={accent}
          strokeWidth="0.95"
          fill={accentLight}
          fillOpacity="0.16"
        />
        {Array.from({ length: 12 }, (_, i) => (
          <circle key={i} cx={10 + i * 20} cy="8.2" r="1.4" fill={accentLight} stroke={accent} strokeWidth="0.45" />
        ))}
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 14 240"
      className={className}
      preserveAspectRatio="none"
      fill="none"
      aria-hidden="true"
    >
      <line x1="2" y1="0" x2="2" y2="240" stroke={accent} strokeWidth="0.9" />
      <path
        d="M3 0 Q13 10 3 20 Q13 30 3 40 Q13 50 3 60 Q13 70 3 80 Q13 90 3 100 Q13 110 3 120 Q13 130 3 140 Q13 150 3 160 Q13 170 3 180 Q13 190 3 200 Q13 210 3 220 Q13 230 3 240"
        stroke={accent}
        strokeWidth="0.95"
        fill={accentLight}
        fillOpacity="0.16"
      />
      {Array.from({ length: 12 }, (_, i) => (
        <circle key={i} cx="8.2" cy={10 + i * 20} r="1.4" fill={accentLight} stroke={accent} strokeWidth="0.45" />
      ))}
    </svg>
  );
}

/** Pure SVG ornate Moroccan / Islamic geometric lattice background */
function GeometricLatticePattern({ id, color }: { id: string; color: string }) {
  return (
    <svg className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden="true">
      <defs>
        <pattern id={id} width="46" height="46" patternUnits="userSpaceOnUse">
          <path
            d="M23 2 L28.5 17.5 L44 23 L28.5 28.5 L23 44 L17.5 28.5 L2 23 L17.5 17.5 Z"
            fill="none"
            stroke={color}
            strokeWidth="0.85"
          />
          <circle cx="23" cy="23" r="4" fill="none" stroke={color} strokeWidth="0.65" />
          <circle cx="23" cy="23" r="1.3" fill={color} />
          <path
            d="M0 0 L12 12 M46 0 L34 12 M0 46 L12 34 M46 46 L34 34"
            stroke={color}
            strokeWidth="0.65"
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

interface CardArtworkFrameProps {
  motif: ArtworkMotif;
  accentOverride?: string;
  compact?: boolean;
  children?: React.ReactNode;
}

/**
 * Pure vector/CSS royal stationery suite frame.
 * Richly decorated on ALL FOUR SIDES & ALL FOUR CORNERS with true radial mandalas,
 * scalloped gold foil lace borders, lush multi-layer sculpted roses, and crisp sparkles.
 * Zero PNG/JPG background images — razor sharp at any display resolution.
 */
export function CardArtworkFrame({
  motif,
  accentOverride,
  compact = false,
  children,
}: CardArtworkFrameProps) {
  const rawUid = useId();
  const uid = rawUid.replace(/[^a-zA-Z0-9_-]/g, '');
  const palette = getMotifPalette(motif);
  const accent = accentOverride || palette.accent;
  const patternId = `w-lat-${uid}`;

  const cornerRoseSize = compact ? 'w-[74px] h-[74px]' : 'w-[106px] h-[106px] sm:w-[138px] sm:h-[138px]';
  const cornerMandalaSize = compact ? 'w-[66px] h-[66px]' : 'w-[96px] h-[96px] sm:w-[126px] sm:h-[126px]';
  const crownMandalaSize = compact ? 'w-[116px] h-[58px]' : 'w-[168px] h-[84px] sm:w-[216px] sm:h-[108px]';
  const sideCrestSize = compact ? 'w-[28px] h-[28px]' : 'w-[40px] h-[40px] sm:w-[48px] sm:h-[48px]';

  const frameOuterRadius =
    palette.archStyle === 'ogee' || palette.archStyle === 'round'
      ? compact
        ? '20px'
        : '26px'
      : '8px';

  return (
    <div
      className="relative w-full h-full overflow-hidden"
      style={{ background: palette.outerBg }}
    >
      {/* Rich ornate geometric lattice across the outer jewel velvet border */}
      <GeometricLatticePattern id={patternId} color={palette.latticeColor} />

      {/* Crisp luminous outer corner mandalas peeking richly from all 4 edges */}
      <MandalaWheel
        idPrefix={`${uid}-om-tl`}
        accent={accent}
        accentLight={palette.accentLight}
        accentDeep={palette.accentDeep}
        tintColor={palette.mandalaTint}
        className={`absolute -top-6 -left-6 pointer-events-none opacity-65 ${compact ? 'w-24 h-24' : 'w-36 h-36 sm:w-44 sm:h-44'}`}
        petals={16}
      />
      <MandalaWheel
        idPrefix={`${uid}-om-tr`}
        accent={accent}
        accentLight={palette.accentLight}
        accentDeep={palette.accentDeep}
        tintColor={palette.mandalaTint}
        className={`absolute -top-6 -right-6 pointer-events-none opacity-65 ${compact ? 'w-24 h-24' : 'w-36 h-36 sm:w-44 sm:h-44'}`}
        petals={16}
      />
      <MandalaWheel
        idPrefix={`${uid}-om-bl`}
        accent={accent}
        accentLight={palette.accentLight}
        accentDeep={palette.accentDeep}
        tintColor={palette.mandalaTint}
        className={`absolute -bottom-6 -left-6 pointer-events-none opacity-65 ${compact ? 'w-24 h-24' : 'w-36 h-36 sm:w-44 sm:h-44'}`}
        petals={16}
      />
      <MandalaWheel
        idPrefix={`${uid}-om-br`}
        accent={accent}
        accentLight={palette.accentLight}
        accentDeep={palette.accentDeep}
        tintColor={palette.mandalaTint}
        className={`absolute -bottom-6 -right-6 pointer-events-none opacity-65 ${compact ? 'w-24 h-24' : 'w-36 h-36 sm:w-44 sm:h-44'}`}
        petals={16}
      />

      {/* Inner sanctuary panel framed by crisp double gold metallic border */}
      <div className={`relative w-full h-full ${compact ? 'p-2.5' : 'p-3.5 sm:p-5'}`}>
        <div
          className="relative w-full h-full overflow-hidden"
          style={{
            background: palette.innerBg,
            borderRadius: frameOuterRadius,
            border: `1.5px solid ${accent}`,
            boxShadow: palette.isDarkOuter
              ? `inset 0 0 0 1px ${palette.accentLight}88, inset 0 0 36px rgba(138,96,27,0.12), 0 18px 44px rgba(0,0,0,0.42)`
              : `inset 0 0 0 1px ${palette.accentLight}, inset 0 0 28px rgba(190,145,60,0.12), 0 14px 36px rgba(72,50,24,0.18)`,
          }}
        >
          {/* Crisp metallic inner hairline frame */}
          <div
            className={`absolute pointer-events-none z-10 ${compact ? 'inset-[6px]' : 'inset-[9px] sm:inset-[12px]'}`}
            style={{
              border: `1px solid ${accent}`,
              borderRadius:
                palette.archStyle === 'ogee' || palette.archStyle === 'round'
                  ? compact
                    ? '14px'
                    : '18px'
                  : '5px',
              opacity: 0.72,
            }}
          />
          <div
            className={`absolute pointer-events-none z-10 ${compact ? 'inset-[10px]' : 'inset-[14px] sm:inset-[18px]'}`}
            style={{
              border: `0.6px solid ${palette.accentDeep}`,
              borderRadius:
                palette.archStyle === 'ogee' || palette.archStyle === 'round'
                  ? compact
                    ? '10px'
                    : '14px'
                  : '3px',
              opacity: 0.42,
            }}
          />

          {/* Faint embossed center mandala watermark for authentic stationery depth */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0">
            <MandalaWheel
              idPrefix={`${uid}-wm`}
              accent={accent}
              accentLight={palette.accentLight}
              accentDeep={palette.accentDeep}
              className={`${compact ? 'w-[76%]' : 'w-[72%] max-w-[360px]'} opacity-[0.13]`}
              petals={16}
              strokeScale={0.9}
            />
          </div>

          {/* Subtle luminous glow behind text sanctuary */}
          <div
            className="absolute inset-0 pointer-events-none z-0"
            style={{
              background: palette.isDarkInner
                ? 'radial-gradient(circle at 50% 48%, rgba(255,232,162,0.18) 0%, rgba(226,190,104,0.06) 44%, transparent 72%)'
                : 'radial-gradient(circle at 50% 48%, rgba(255,255,255,0.88) 0%, rgba(255,252,245,0.52) 52%, transparent 76%)',
            }}
          />

          {/* Sunlit conservatory rays for flagship wedding card */}
          {motif === 'petal-cascade-wedding' && (
            <div
              className="absolute -top-12 left-1/2 -translate-x-1/2 w-[140%] h-[58%] pointer-events-none z-0 animate-sunbeam-breathe"
              style={{
                background:
                  'conic-gradient(from 140deg at 50% 0%, transparent 0deg, rgba(255,244,210,0.62) 18deg, transparent 34deg, rgba(244,212,164,0.38) 50deg, transparent 66deg, rgba(255,248,226,0.52) 82deg, transparent 102deg)',
              }}
              aria-hidden="true"
            />
          )}

          {/* Warm candlelit halo for Eternal Love Wishes */}
          {motif === 'eternal-love-letter' && (
            <div
              className="absolute inset-0 pointer-events-none z-0 animate-sunbeam-breathe"
              style={{
                background:
                  'radial-gradient(circle at 50% 34%, rgba(242,192,118,0.24) 0%, rgba(168,42,74,0.08) 44%, transparent 74%)',
              }}
              aria-hidden="true"
            />
          )}

          {/* === FOUR-SIDED SCALLOPED GOLD LACE BORDER RAILS (Top, Bottom, Left, Right) === */}
          <ScallopedLaceRail
            orientation="horizontal"
            accent={accent}
            accentLight={palette.accentLight}
            className="absolute top-[7px] left-[22%] right-[22%] h-[11px] pointer-events-none z-10 opacity-85"
          />
          <ScallopedLaceRail
            orientation="horizontal"
            accent={accent}
            accentLight={palette.accentLight}
            className="absolute bottom-[7px] left-[22%] right-[22%] h-[11px] pointer-events-none z-10 opacity-85 scale-y-[-1]"
          />
          <ScallopedLaceRail
            orientation="vertical"
            accent={accent}
            accentLight={palette.accentLight}
            className="absolute left-[7px] top-[20%] bottom-[20%] w-[11px] pointer-events-none z-10 opacity-85"
          />
          <ScallopedLaceRail
            orientation="vertical"
            accent={accent}
            accentLight={palette.accentLight}
            className="absolute right-[7px] top-[20%] bottom-[20%] w-[11px] pointer-events-none z-10 opacity-85 scale-x-[-1]"
          />

          {/* === FOUR-CORNER QUARTER MANDALAS (All 4 corners decorated symmetrically!) === */}
          <MandalaWheel
            idPrefix={`${uid}-cm-tl`}
            variant="quarter"
            accent={accent}
            accentLight={palette.accentLight}
            accentDeep={palette.accentDeep}
            tintColor={palette.mandalaTint}
            className={`absolute top-0 left-0 pointer-events-none z-10 ${cornerMandalaSize}`}
            petals={16}
          />
          <MandalaWheel
            idPrefix={`${uid}-cm-tr`}
            variant="quarter"
            accent={accent}
            accentLight={palette.accentLight}
            accentDeep={palette.accentDeep}
            tintColor={palette.mandalaTint}
            className={`absolute top-0 right-0 pointer-events-none z-10 scale-x-[-1] ${cornerMandalaSize}`}
            petals={16}
          />
          <MandalaWheel
            idPrefix={`${uid}-cm-bl`}
            variant="quarter"
            accent={accent}
            accentLight={palette.accentLight}
            accentDeep={palette.accentDeep}
            tintColor={palette.mandalaTint}
            className={`absolute bottom-0 left-0 pointer-events-none z-10 scale-y-[-1] ${cornerMandalaSize}`}
            petals={16}
          />
          <MandalaWheel
            idPrefix={`${uid}-cm-br`}
            variant="quarter"
            accent={accent}
            accentLight={palette.accentLight}
            accentDeep={palette.accentDeep}
            tintColor={palette.mandalaTint}
            className={`absolute bottom-0 right-0 pointer-events-none z-10 scale-[-1] ${cornerMandalaSize}`}
            petals={16}
          />

          {/* === TOP ROYAL CROWN MANDALA & BOTTOM FINIAL MANDALA === */}
          <MandalaWheel
            idPrefix={`${uid}-top-crown`}
            variant="half-down"
            accent={accent}
            accentLight={palette.accentLight}
            accentDeep={palette.accentDeep}
            tintColor={palette.mandalaTint}
            className={`absolute top-0 left-1/2 -translate-x-1/2 pointer-events-none z-10 ${crownMandalaSize}`}
            petals={16}
          />
          <MandalaWheel
            idPrefix={`${uid}-bot-finial`}
            variant="half-up"
            accent={accent}
            accentLight={palette.accentLight}
            accentDeep={palette.accentDeep}
            tintColor={palette.mandalaTint}
            className={`absolute bottom-0 left-1/2 -translate-x-1/2 pointer-events-none z-10 ${crownMandalaSize}`}
            petals={16}
          />

          {/* === LEFT & RIGHT MIDPOINT MEDALLION CRESTS === */}
          <MandalaWheel
            idPrefix={`${uid}-mid-l`}
            accent={accent}
            accentLight={palette.accentLight}
            accentDeep={palette.accentDeep}
            tintColor={palette.mandalaTint}
            className={`absolute left-0 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none z-10 ${sideCrestSize}`}
            petals={12}
          />
          <MandalaWheel
            idPrefix={`${uid}-mid-r`}
            accent={accent}
            accentLight={palette.accentLight}
            accentDeep={palette.accentDeep}
            tintColor={palette.mandalaTint}
            className={`absolute right-0 top-1/2 translate-x-1/2 -translate-y-1/2 pointer-events-none z-10 ${sideCrestSize}`}
            petals={12}
          />

          {/* Crescent emblem nested gracefully below top crown mandala for Islamic/Eid cards */}
          {palette.showCrescent && (
            <div
              className={`absolute left-1/2 -translate-x-1/2 pointer-events-none z-10 flex flex-col items-center ${
                compact ? 'top-3.5' : 'top-5 sm:top-6'
              }`}
            >
              <svg viewBox="0 0 36 36" className={compact ? 'w-5 h-5' : 'w-6 h-6 sm:w-7 sm:h-7'} aria-hidden="true">
                <path d="M22 6 A12 12 0 1 0 28 24 A9.5 9.5 0 1 1 22 6 Z" fill={accent} />
                <polygon
                  points="25,10 26.2,13 29.4,13.2 26.9,15.2 27.7,18.4 25,16.6 22.3,18.4 23.1,15.2 20.6,13.2 23.8,13"
                  fill={palette.accentLight}
                />
              </svg>
            </div>
          )}

          {/* Subtle gold heart jewel beneath crown for romance motifs */}
          {palette.showHeart && (
            <svg
              viewBox="0 0 24 24"
              className={`absolute left-1/2 -translate-x-1/2 pointer-events-none z-10 ${
                compact ? 'top-4 w-3.5 h-3.5' : 'top-6 sm:top-8 w-4 h-4 sm:w-5 sm:h-5'
              }`}
              fill={accent}
              aria-hidden="true"
            >
              <path d="M12 21s-7-4.5-9.2-8.7C1.1 9.1 2.9 5.5 6.5 5.5c2 0 3.7 1.1 4.5 2.7.8-1.6 2.5-2.7 4.5-2.7 3.6 0 5.4 3.6 3.7 6.8C19 16.5 12 21 12 21z" />
            </svg>
          )}

          {/* === LUSH FOUR-CORNER SCULPTED ROSE & PEONY BOUQUETS (All 4 corners!) === */}
          <LushCornerBouquet
            idPrefix={`${uid}-fb-tl`}
            palette={palette}
            accent={accent}
            className={`absolute -top-1 -left-1 pointer-events-none z-10 origin-top-left ${
              compact ? '' : 'animate-botanical-sway'
            } ${cornerRoseSize}`}
          />
          <LushCornerBouquet
            idPrefix={`${uid}-fb-tr`}
            palette={palette}
            accent={accent}
            className={`absolute -top-1 -right-1 pointer-events-none z-10 scale-x-[-1] ${cornerRoseSize}`}
          />
          <LushCornerBouquet
            idPrefix={`${uid}-fb-bl`}
            palette={palette}
            accent={accent}
            className={`absolute -bottom-1 -left-1 pointer-events-none z-10 scale-y-[-1] ${cornerRoseSize}`}
          />
          <LushCornerBouquet
            idPrefix={`${uid}-fb-br`}
            palette={palette}
            accent={accent}
            className={`absolute -bottom-1 -right-1 pointer-events-none z-10 scale-[-1] ${cornerRoseSize}`}
          />

          {/* === CRISP SPARKLING 4-POINT GOLD FOIL GLINTS === */}
          {[
            { top: '12%', left: '24%', size: compact ? 'w-2.5 h-2.5' : 'w-3.5 h-3.5', delay: '0s' },
            { top: '13%', right: '23%', size: compact ? 'w-2 h-2' : 'w-3 h-3', delay: '0.9s' },
            { top: '34%', left: '10%', size: compact ? 'w-2 h-2' : 'w-3 h-3', delay: '1.7s' },
            { top: '36%', right: '10%', size: compact ? 'w-2.5 h-2.5' : 'w-3.5 h-3.5', delay: '0.4s' },
            { bottom: '14%', left: '24%', size: compact ? 'w-2 h-2' : 'w-3 h-3', delay: '1.3s' },
            { bottom: '13%', right: '25%', size: compact ? 'w-2.5 h-2.5' : 'w-3.5 h-3.5', delay: '2.1s' },
          ].map((g, idx) => (
            <SparkleStar
              key={idx}
              color={palette.accentLight}
              className={`absolute pointer-events-none z-10 animate-foil-glint ${g.size}`}
              style={{
                top: g.top,
                bottom: g.bottom,
                left: g.left,
                right: g.right,
                animationDelay: g.delay,
              }}
            />
          ))}

          {/* Card text / content layer */}
          <div className="relative z-20 w-full h-full">{children}</div>
        </div>
      </div>
    </div>
  );
}

/** Pure Vector Satin Double-Gate Bow & Engraved Mandala Medallion */
export function SatinBowMedallion({
  monogram,
  accent,
  ribbonBg,
  onClick,
  label,
}: {
  monogram: string;
  accent: string;
  ribbonBg: string;
  onClick: () => void;
  label: string;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');

  return (
    <button
      onClick={onClick}
      className="relative flex flex-col items-center group cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D6B66C]"
      aria-label={label}
    >
      <div className="relative flex items-center justify-center">
        {/* Engraved delicate mandala halo behind the satin bow */}
        <MandalaWheel
          idPrefix={`bow-${uid}`}
          accent={accent}
          accentLight="#FFF5D4"
          accentDeep="#845D18"
          className="absolute w-36 h-36 sm:w-44 sm:h-44 opacity-90 drop-shadow-[0_12px_24px_rgba(0,0,0,0.35)]"
          petals={16}
        />

        <svg
          viewBox="0 0 220 110"
          className="relative w-52 sm:w-60 drop-shadow-[0_10px_22px_rgba(0,0,0,0.3)] transition-transform duration-500 group-hover:scale-[1.03]"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`satin-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFFDF8" />
              <stop offset="46%" stopColor="#F4E3B8" />
              <stop offset="100%" stopColor={accent} />
            </linearGradient>
          </defs>
          <path d="M98 62 L58 106 L82 96 L108 66 Z" fill={`url(#satin-${uid})`} opacity="0.96" />
          <path d="M122 62 L162 106 L138 96 L112 66 Z" fill={`url(#satin-${uid})`} opacity="0.96" />
          <path
            d="M108 54 C62 16, 12 20, 22 52 C32 76, 78 72, 108 54 Z"
            fill={`url(#satin-${uid})`}
            stroke="#FFF4CE"
            strokeWidth="0.9"
          />
          <path
            d="M112 54 C158 16, 208 20, 198 52 C188 76, 142 72, 112 54 Z"
            fill={`url(#satin-${uid})`}
            stroke="#FFF4CE"
            strokeWidth="0.9"
          />
          <line x1="110" y1="74" x2="110" y2="100" stroke={accent} strokeWidth="1.2" />
          <circle cx="110" cy="84" r="3.6" fill="#FFFDF9" stroke={accent} strokeWidth="0.8" />
          <circle cx="110" cy="94" r="4.4" fill="#FFFDF9" stroke={accent} strokeWidth="0.8" />
        </svg>

        {/* Center embossed gold medallion */}
        <div
          className="absolute w-14 h-14 sm:w-16 sm:h-16 rounded-full border-2 flex items-center justify-center font-display text-sm sm:text-base tracking-[0.12em] shadow-[0_8px_20px_rgba(0,0,0,0.32)]"
          style={{
            background: ribbonBg,
            borderColor: '#FFF3C8',
            color: '#422618',
          }}
        >
          {monogram || 'W'}
        </div>
      </div>

      <span className="mt-4 px-5 py-1.5 text-[10px] sm:text-[11px] uppercase tracking-[0.22em] bg-[#17151A]/85 text-[#FFF6DE] border border-[#D6B66C]/55 backdrop-blur-xs">
        {label}
      </span>
    </button>
  );
}
