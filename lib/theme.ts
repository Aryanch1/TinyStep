import { useWindowDimensions } from 'react-native';
/**
 * TinyStep design tokens. Identity: "night staircase". Deep indigo
 * night sky ground, mint step glow as the one strong theme color,
 * soft star white text, violet as the quiet second tone. Outfit
 * display type. The home screen is a vertical staircase ladder:
 * each day is a glowing step stone you climb. Navigation is a top
 * segmented tab pill, never a side rail.
 */
export const palette = {
  night: '#13103A', nightDeep: '#0C0A2A', nightSoft: '#1E1A52',
  mint: '#5EEABE', mintDeep: '#1FA97E', mintSoft: 'rgba(94,234,190,0.16)',
  violet: '#8B7CF6', violetSoft: 'rgba(139,124,246,0.20)',
  star: '#F2F0FF', starSoft: '#C9C4EE', starLight: '#8E89C4',
  body: '#E4E1FA', line: 'rgba(201,196,238,0.22)',
  ok: '#5EEABE', okSoft: 'rgba(94,234,190,0.16)',
  warn: '#FFD166', warnSoft: 'rgba(255,209,102,0.16)',
  error: '#FF8A8A', errorSoft: 'rgba(255,138,138,0.16)',
  glass: 'rgba(38,32,96,0.55)', glassStrong: 'rgba(48,41,116,0.82)',
  inkOnMint: '#0C2B20',
} as const;
export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 } as const;
export const radii = { sm: 10, md: 16, card: 28, sheet: 36, pill: 999, input: 16 } as const;
export const font = { display: 'Outfit_800ExtraBold', displayHeavy: 'Outfit_800ExtraBold', bold: 'Outfit_600SemiBold' } as const;
export const type = {
  display: { fontFamily: font.display, fontSize: 36, lineHeight: 40, letterSpacing: -0.5 },
  displayWide: { fontFamily: font.display, fontSize: 50, lineHeight: 54, letterSpacing: -0.8 },
  heroNumber: { fontFamily: font.display, fontSize: 64, lineHeight: 66, letterSpacing: -1.4 },
  title: { fontFamily: font.display, fontSize: 23, lineHeight: 28, letterSpacing: -0.3 },
  subtitle: { fontSize: 17, lineHeight: 24, fontWeight: '700' as const },
  body: { fontSize: 15, lineHeight: 22, fontWeight: '400' as const },
  bodyStrong: { fontSize: 15, lineHeight: 22, fontWeight: '700' as const },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '600' as const, letterSpacing: 0.6 },
  label: { fontSize: 11, lineHeight: 14, fontWeight: '700' as const, letterSpacing: 1.2 },
} as const;
export const shadows = {
  card: { shadowColor: '#000000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.35, shadowRadius: 22, elevation: 6 },
  glow: { shadowColor: '#5EEABE', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.45, shadowRadius: 18, elevation: 8 },
  float: { shadowColor: '#000000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.28, shadowRadius: 12, elevation: 3 },
} as const;
export type Breakpoint = 'compact' | 'medium' | 'wide' | 'desktop';
export interface Responsive { breakpoint: Breakpoint; width: number; contentMaxWidth: number; pad: number; columns: number; twoPane: boolean; display: typeof type.display | typeof type.displayWide; }
/** Breakpoints: <600 phones (360/390/430), 600 foldable folded, 840 tablet/unfolded (two pane), 1280 desktop (1024/1440 covered). Top segmented tabs at every width. */
export function useResponsive(): Responsive {
  const { width } = useWindowDimensions();
  if (width < 600) return { breakpoint: 'compact', width, contentMaxWidth: width, pad: 18, columns: 2, twoPane: false, display: type.display };
  if (width < 840) return { breakpoint: 'medium', width, contentMaxWidth: 680, pad: 24, columns: 3, twoPane: false, display: type.displayWide };
  if (width < 1280) return { breakpoint: 'wide', width, contentMaxWidth: 1020, pad: 30, columns: 3, twoPane: true, display: type.displayWide };
  return { breakpoint: 'desktop', width, contentMaxWidth: 1160, pad: 36, columns: 3, twoPane: true, display: type.displayWide };
}
