/** Ikona arkusza papieru (z zagiętym rogiem i drugim arkuszem pod spodem) w proporcjach formatu – do kafelków listy arkuszy. */
import Svg, { Path } from 'react-native-svg';

import { useTheme } from '@/theme/use-theme';

export function PaperThumb({ width, height, size }: { width: number; height: number; size: number }) {
  const theme = useTheme();
  if (width <= 0 || height <= 0) return null;
  const scale = size / Math.max(width, height);
  const w = Math.max(14, width * scale);
  const h = Math.max(14, height * scale);
  const back = 4; // przesunięcie arkusza pod spodem
  const fold = Math.min(w, h) * 0.3;
  const r = 2;
  const s = 0.75; // połowa grubości kreski – żeby obrys nie był ucinany
  const sheet = (x: number, y: number, dogEar: boolean) =>
    `M${x + r} ${y}H${x + w - (dogEar ? fold : r)}${dogEar ? `L${x + w} ${y + fold}` : `Q${x + w} ${y} ${x + w} ${y + r}`}V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}H${x + r}Q${x} ${y + h} ${x} ${y + h - r}V${y + r}Q${x} ${y} ${x + r} ${y}Z`;
  return (
    <Svg width={w + back + 2 * s} height={h + back + 2 * s} viewBox={`0 0 ${w + back + 2 * s} ${h + back + 2 * s}`}>
      <Path d={sheet(s + back, s, false)} fill={theme.surface} stroke={theme.muted} strokeWidth={1.2} strokeLinejoin="round" opacity={0.7} />
      <Path d={sheet(s, s + back, true)} fill={theme.surface} stroke={theme.ink} strokeWidth={1.5} strokeLinejoin="round" />
      <Path d={`M${s + w - fold} ${s + back}V${s + back + fold}H${s + w}`} fill="none" stroke={theme.ink} strokeWidth={1.5} strokeLinejoin="round" />
    </Svg>
  );
}
