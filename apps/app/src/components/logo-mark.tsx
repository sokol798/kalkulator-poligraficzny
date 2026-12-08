/**
 * Znak DrukStudio: drukarka narysowana linią (jak ikony w menu) na białym kafelku.
 * Te same kształty co w ikonach aplikacji i plikach w docs/logo. Kafelek zostaje biały także w trybie ciemnym.
 */
import { View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';

import { useTheme } from '@/theme/use-theme';

const INK = '#111111';
const PAPER = '#ffffff';

export function LogoMark({ size = 44 }: { size?: number }) {
  const theme = useTheme();
  const s = { stroke: INK, strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.22,
        backgroundColor: PAPER,
        borderWidth: 1,
        borderColor: theme.border,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Svg width={size * 0.64} height={size * 0.64} viewBox="0 0 24 24" accessible={false}>
        <Path d="M7.5 8V4a1 1 0 0 1 1-1h7a1 1 0 0 1 1 1v4" fill="none" {...s} />
        <Rect x={3.5} y={8} width={17} height={8.5} rx={2} fill={PAPER} {...s} />
        <Path d="M17 11.2h.01" fill="none" {...s} />
        <Rect x={7} y={13} width={10} height={8} rx={1} fill={PAPER} {...s} />
        <Path d="M9.3 16h5.4M9.3 18.4h3.2" fill="none" {...s} />
      </Svg>
    </View>
  );
}
