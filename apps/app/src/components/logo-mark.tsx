/**
 * Znak DrukStudio: arkusz z zagiętym rogiem, litera „D” i pasek kontrolny CMYK.
 * Te same kształty co w ikonach aplikacji (docs/logo), kolory z motywu – w trybie ciemnym znak się odwraca.
 */
import Svg, { Path, Rect } from 'react-native-svg';

import { useAppColorScheme, useTheme } from '@/theme/use-theme';

const CMY = ['#00a6e0', '#e5007e', '#ffd200'];

export function LogoMark({ size = 44 }: { size?: number }) {
  const theme = useTheme();
  const dark = useAppColorScheme() === 'dark';
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100" accessible={false}>
      <Rect width={100} height={100} rx={22} fill={theme.ink} />
      <Path d="M27.5 15H61L76 30V81.5Q76 85 72.5 85H27.5Q24 85 24 81.5V18.5Q24 15 27.5 15Z" fill={theme.onInk} />
      <Path d="M61 15V27.9Q61 30 63.1 30H76Z" fill={dark ? '#3a3e44' : '#c9ced5'} />
      <Path
        d="M35.5 28.5H49A15.5 15.5 0 0 1 64.5 44A15.5 15.5 0 0 1 49 59.5H35.5ZM43.3 36.3H49A7.7 7.7 0 0 1 56.7 44A7.7 7.7 0 0 1 49 51.7H43.3Z"
        fill={theme.ink}
        fillRule="evenodd"
      />
      {[...CMY, theme.ink].map((c, i) => (
        <Rect key={i} x={35.5 + i * 7.8} y={66.5} width={6.2} height={6.2} rx={1.2} fill={c} />
      ))}
    </Svg>
  );
}
