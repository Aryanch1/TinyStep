import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { usePathname, useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View, type TextInputProps, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';
import { StepMark } from '@/lib/icons';
import { font, palette, radii, shadows, type, useResponsive } from '@/lib/theme';

/** Night sky backdrop: scattered stars and a faint staircase constellation. */
export function NightSky() {
  const stars: [number, number, number][] = [
    [30, 40, 2], [90, 120, 1.6], [160, 60, 2.4], [230, 150, 1.5], [300, 70, 2],
    [350, 190, 1.6], [60, 230, 1.4], [200, 260, 1.8], [320, 300, 1.4], [120, 320, 1.2],
  ];
  return (
    <Svg width="100%" height={380} style={styles.sky} pointerEvents="none" viewBox="0 0 400 380" preserveAspectRatio="xMidYMin slice">
      {stars.map(([x, y, r], i) => (
        <Circle key={i} cx={x} cy={y} r={r} fill={palette.starSoft} opacity={0.35 + (i % 4) * 0.15} />
      ))}
      <Path d="M40 330 L120 330 L120 280 L200 280 L200 230 L280 230 L280 180 L360 180"
        fill="none" stroke={palette.mint} strokeWidth={2} opacity={0.14} strokeLinejoin="round" />
      <Circle cx={360} cy={150} r={16} fill={palette.mint} opacity={0.16} />
      <Circle cx={360} cy={150} r={5} fill={palette.mint} opacity={0.5} />
    </Svg>
  );
}
/** Two-layer frosted glass: outer view carries background + shadow, inner overflow:hidden view clips the BlurView. A bare BlurView paints a hard plate on Android. */
export function GlassCard({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return (
    <View style={[styles.glassOuter, style]}>
      <View style={styles.glassClip}>
        <BlurView intensity={36} tint="dark" style={StyleSheet.absoluteFill} />
        <View style={styles.glassInner}>{children}</View>
      </View>
    </View>
  );
}
/** House card: deep indigo panel with a mint step notch on the top edge. */
export function StepCard({ children, style, highlight }: { children: React.ReactNode; style?: ViewStyle; highlight?: boolean }) {
  return (
    <View style={[styles.stepCard, shadows.float, highlight ? styles.stepHighlight : null, style]}>
      <View style={styles.notch} pointerEvents="none" />
      {children}
    </View>
  );
}
/** Fourteen step stones: lit mint for done days, dim violet for the climb ahead. */
export function ProgressStones({ done, total, label }: { done: number; total: number; label: string }) {
  return (
    <View style={styles.stonesRow} accessibilityLabel={label}>
      {Array.from({ length: total }, (_, i) => (
        <View key={i} style={[styles.stone, i < done ? styles.stoneLit : styles.stoneDim,
          { transform: [{ translateY: -Math.min(i, 6) * 1.5 }] }]} />
      ))}
    </View>
  );
}
export function PrimaryButton({ label, onPress, disabled, tone = 'mint' }: { label: string; onPress: () => void; disabled?: boolean; tone?: 'mint' | 'violet' }) {
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const colors = tone === 'violet' ? [palette.violet, '#6A57E8'] as const : [palette.mint, palette.mintDeep] as const;
  return (
    <Animated.View style={[animated, { opacity: disabled ? 0.55 : 1 }]}>
      <Pressable onPress={() => { void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); onPress(); }}
        onPressIn={() => { scale.value = withSpring(0.95, { damping: 12, stiffness: 300 }); }}
        onPressOut={() => { scale.value = withSpring(1, { damping: 10, stiffness: 260 }); }}
        disabled={disabled} accessibilityRole="button">
        <LinearGradient colors={colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          style={[styles.primaryButton, shadows.glow]}>
          <Text style={[styles.primaryButtonText, tone === 'mint' ? styles.primaryButtonTextInk : null]}>{label}</Text>
        </LinearGradient>
      </Pressable>
    </Animated.View>
  );
}
export function GhostButton({ label, onPress }: { label: string; onPress: () => void }) {
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Animated.View style={animated}>
      <Pressable onPress={onPress}
        onPressIn={() => { scale.value = withSpring(0.95, { damping: 12, stiffness: 300 }); }}
        onPressOut={() => { scale.value = withSpring(1, { damping: 10, stiffness: 260 }); }}
        accessibilityRole="button" style={styles.ghostButton}>
        <Text style={styles.ghostButtonText}>{label}</Text>
      </Pressable>
    </Animated.View>
  );
}
export function Chip({ label, icon, selected, onPress, danger }: { label: string; icon?: string; selected: boolean; onPress: () => void; danger?: boolean }) {
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const selectedStyle = danger ? styles.chipDanger : styles.chipSelected;
  return (
    <Animated.View style={animated}>
      <Pressable onPress={() => { scale.value = withSpring(1.1, { damping: 8, stiffness: 400 }, () => { scale.value = withSpring(1, { damping: 10, stiffness: 300 }); }); void Haptics.selectionAsync(); onPress(); }}
        accessibilityRole="button" accessibilityState={{ selected }}
        style={[styles.chip, selected ? selectedStyle : styles.chipPlain]}>
        {icon ? <Ionicons name={icon as never} size={17} color={selected ? palette.inkOnMint : palette.star} /> : null}
        <Text style={[styles.chipText, selected ? styles.chipTextSelected : styles.chipTextPlain]}>{label}</Text>
      </Pressable>
    </Animated.View>
  );
}
export function Field({ label, ...props }: { label: string } & TextInputProps) {
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput placeholderTextColor={palette.starLight} style={styles.fieldInput} {...props} />
    </View>
  );
}
export function SectionTitle({ children }: { children: string }) {
  return <Text style={styles.sectionTitle}>{children}</Text>;
}
export function Badge({ label, tone = 'demo' }: { label: string; tone?: 'demo' | 'live' }) {
  return <View style={[styles.badge, tone === 'live' ? styles.badgeLive : styles.badgeDemo]}><Text style={styles.badgeText}>{label}</Text></View>;
}
export function Rise({ index = 0, children, style }: { index?: number; children: React.ReactNode; style?: ViewStyle }) {
  const t = useSharedValue(0);
  useEffect(() => { t.value = withDelay(index * 70, withSpring(1, { damping: 16, stiffness: 180 })); }, [index, t]);
  const animated = useAnimatedStyle(() => ({ opacity: t.value, transform: [{ translateY: (1 - t.value) * 18 }] }));
  return <Animated.View style={[animated, style]}>{children}</Animated.View>;
}
/**
 * Custom refresh motif: step stones lighting up one by one, scrubbed
 * by the pull on native and by the header button on web. Native pull
 * uses RefreshControl with the same mint tint.
 */
export function StoneRefresh({ active, onPress }: { active: boolean; onPress?: () => void }) {
  const t = useSharedValue(0.2);
  useEffect(() => {
    if (active) t.value = withRepeat(withTiming(1, { duration: 700 }), -1, true);
    else t.value = withSpring(0.2, { damping: 14, stiffness: 160 });
  }, [active, t]);
  const rise = useAnimatedStyle(() => ({
    opacity: 0.45 + t.value * 0.55,
    transform: [{ translateY: (1 - t.value) * 7 }, { scale: 0.9 + t.value * 0.18 }],
  }));
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel="Refresh your steps" style={styles.refreshBtn}>
      <View style={styles.refreshWell}>
        <Animated.View style={rise}>
          <Ionicons name="footsteps-outline" size={26} color={palette.mint} />
        </Animated.View>
      </View>
    </Pressable>
  );
}
const TABS: { href: string; label: string; icon: string }[] = [
  { href: '/', label: 'Today', icon: 'footsteps-outline' },
  { href: '/goals', label: 'Goals', icon: 'flag-outline' },
  { href: '/review', label: 'Review', icon: 'calendar-outline' },
  { href: '/coach', label: 'Coach', icon: 'chatbubbles-outline' },
  { href: '/settings', label: 'Profile', icon: 'person-circle-outline' },
];
function isActive(pathname: string, href: string): boolean {
  return pathname === href || (href === '/' && pathname === '/index');
}
/** Top segmented tabs: one glass pill under the header, active segment glows mint. Same at every width, never a side rail. */
export function TopTabs() {
  const router = useRouter(); const pathname = usePathname(); const r = useResponsive();
  return (
    <View style={{ paddingHorizontal: r.pad }}>
      <View style={[styles.tabs, { maxWidth: r.contentMaxWidth }]} accessibilityRole="tablist">
        {TABS.map((t) => {
          const active = isActive(pathname, t.href);
          return (
            <Pressable key={t.href} accessibilityRole="tab" accessibilityState={{ selected: active }}
              onPress={() => { void Haptics.selectionAsync(); router.replace(t.href as never); }}
              style={[styles.tabItem, active ? styles.tabItemActive : null]}>
              <Ionicons name={t.icon as never} size={18} color={active ? palette.inkOnMint : palette.starSoft} />
              <Text style={[styles.tabText, active ? styles.tabTextActive : null]}>{t.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
/** TinyStep screen: indigo night ground, header, top segmented tabs, two pane content on wide screens via children layout. */
export function Screen({ eyebrow, title, sub, children, refreshing, onRefresh, hideTabs }: {
  eyebrow: string; title: string; sub?: string; children: React.ReactNode;
  refreshing?: boolean; onRefresh?: () => void; hideTabs?: boolean;
}) {
  const insets = useSafeAreaInsets(); const r = useResponsive();
  return (
    <LinearGradient colors={['#1E1A52', '#13103A', '#0C0A2A']} start={{ x: 0, y: 0 }} end={{ x: 0.6, y: 1 }} style={styles.screen}>
      <NightSky />
      <View style={{ flex: 1 }}>
        <View style={[styles.header, { paddingTop: insets.top + 14, paddingHorizontal: r.pad }]}>
          <View style={[styles.headerInner, { maxWidth: r.contentMaxWidth }]}>
            <View style={styles.headerRow}>
              <StepMark size={46} fill={0.7} />
              <View style={{ flex: 1 }}>
                <Text style={styles.eyebrow}>{eyebrow}</Text>
                <Text style={[r.display, styles.headerTitle]}>{title}</Text>
              </View>
              {onRefresh ? <StoneRefresh active={!!refreshing} onPress={onRefresh} /> : null}
            </View>
            {sub ? <Text style={styles.headerSub}>{sub}</Text> : null}
          </View>
        </View>
        {hideTabs ? null : <TopTabs />}
        <ScrollView contentContainerStyle={[styles.body, { paddingHorizontal: r.pad, paddingBottom: 40 }]}
          showsVerticalScrollIndicator={false}
          refreshControl={onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} tintColor={palette.mint} colors={[palette.mint, palette.violet]} /> : undefined}>
          <View style={{ maxWidth: r.contentMaxWidth, width: '100%', alignSelf: 'center', gap: 16 }}>{children}</View>
        </ScrollView>
      </View>
    </LinearGradient>
  );
}
export function BouncingDots() {
  const t = useSharedValue(0);
  useEffect(() => { t.value = withRepeat(withTiming(1, { duration: 600 }), -1, true); }, [t]);
  const animated = useAnimatedStyle(() => ({ opacity: 0.35 + t.value * 0.65, transform: [{ translateY: -t.value * 4 }] }));
  return (
    <View style={styles.dots}>
      {[0, 1, 2].map((i) => <Animated.View key={i} style={[styles.dot, animated]} />)}
    </View>
  );
}
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.night },
  sky: { position: 'absolute', top: 0, left: 0, right: 0 },
  header: { paddingBottom: 10 },
  headerInner: { width: '100%', alignSelf: 'center' },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  eyebrow: { ...type.label, color: palette.mint, marginBottom: 4 },
  headerTitle: { color: palette.star },
  headerSub: { ...type.body, color: palette.starSoft, marginTop: 8, maxWidth: 640 },
  body: { paddingTop: 16 },
  tabs: { flexDirection: 'row', alignSelf: 'center', width: '100%', backgroundColor: palette.glass, borderWidth: 1, borderColor: palette.line, borderRadius: radii.pill, padding: 5, gap: 4 },
  tabItem: { flex: 1, alignItems: 'center', gap: 2, minHeight: 50, justifyContent: 'center', borderRadius: radii.pill, paddingHorizontal: 4 },
  tabItemActive: { backgroundColor: palette.mint, ...shadows.glow },
  tabText: { fontSize: 11, fontWeight: '700', color: palette.starSoft },
  tabTextActive: { color: palette.inkOnMint },
  glassOuter: { borderRadius: radii.card, backgroundColor: palette.glass, ...shadows.card },
  glassClip: { borderRadius: radii.card, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(201,196,238,0.35)' },
  glassInner: { padding: 20, gap: 10 },
  stepCard: { backgroundColor: palette.glassStrong, borderRadius: radii.card, borderWidth: 1, borderColor: palette.line, padding: 20, gap: 8, overflow: 'hidden' },
  stepHighlight: { borderColor: palette.mint, borderWidth: 2 },
  notch: { position: 'absolute', top: -8, left: 28, width: 44, height: 16, borderRadius: 8, backgroundColor: palette.mint, opacity: 0.85 },
  stonesRow: { flexDirection: 'row', gap: 4, alignItems: 'flex-end', paddingTop: 10 },
  stone: { flex: 1, height: 10, borderRadius: 5 },
  stoneLit: { backgroundColor: palette.mint, ...shadows.glow },
  stoneDim: { backgroundColor: palette.violetSoft },
  primaryButton: { minHeight: 56, borderRadius: 999, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24, borderWidth: 1, borderColor: 'rgba(255,255,255,0.35)' },
  primaryButtonText: { fontFamily: font.bold, fontSize: 16, color: '#FFFFFF' },
  primaryButtonTextInk: { color: palette.inkOnMint },
  ghostButton: { minHeight: 52, borderRadius: 999, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 22, backgroundColor: palette.glass, borderWidth: 1, borderColor: palette.line },
  ghostButtonText: { fontWeight: '700', fontSize: 15, color: palette.star },
  chip: { minHeight: 46, borderRadius: 999, paddingHorizontal: 16, flexDirection: 'row', gap: 7, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  chipPlain: { backgroundColor: palette.glass, borderColor: palette.line },
  chipSelected: { backgroundColor: palette.mint, borderColor: palette.mint },
  chipDanger: { backgroundColor: palette.error, borderColor: palette.error },
  chipText: { fontWeight: '700', fontSize: 14 },
  chipTextPlain: { color: palette.star },
  chipTextSelected: { color: palette.inkOnMint },
  fieldWrap: { gap: 6 },
  fieldLabel: { ...type.label, color: palette.starSoft },
  fieldInput: { minHeight: 54, borderRadius: radii.input, borderWidth: 1, borderColor: palette.line, backgroundColor: palette.glass, paddingHorizontal: 14, fontSize: 16, color: palette.star },
  sectionTitle: { ...type.title, color: palette.star, marginTop: 8 },
  badge: { alignSelf: 'flex-start', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  badgeDemo: { backgroundColor: palette.warnSoft },
  badgeLive: { backgroundColor: palette.okSoft },
  badgeText: { fontSize: 11, fontWeight: '800', letterSpacing: 1, color: palette.star },
  refreshBtn: { minWidth: 52, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  refreshWell: { width: 48, height: 48, borderRadius: 999, backgroundColor: palette.glass, borderWidth: 1, borderColor: palette.line, alignItems: 'center', justifyContent: 'center' },
  dots: { flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center', paddingVertical: 8 },
  dot: { width: 9, height: 9, borderRadius: 5, backgroundColor: palette.mint },
});
