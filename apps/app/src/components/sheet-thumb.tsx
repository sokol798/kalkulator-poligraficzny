/**
 * Miniatura arkusza z ułożonymi użytkami – do kafelków listy arkuszy.
 * Przy bardzo wielu użytkach (bez geometrii) rysuje sam zajęty obszar.
 */
import type { Layout, Size } from '@printcalc/core';
import Svg, { Rect } from 'react-native-svg';

import { useTheme } from '@/theme/use-theme';

export function SheetThumb({ sheet, layout, marginTop, marginSides, height }: { sheet: Size; layout: Layout | null; marginTop: number; marginSides: number; height: number }) {
  const theme = useTheme();
  if (sheet.width <= 0 || sheet.height <= 0) return null;
  const scale = height / sheet.height;
  const w = Math.max(6, sheet.width * scale);
  const h = height;
  const gap = 0.8;
  // Ciemniejszy odcień dostaje orientacja, w której leży większość użytków – obrócone są jaśniejsze.
  const items = layout?.items ?? [];
  const main = items.filter((it) => it.orientation === 'portrait').length * 2 >= items.length ? 'portrait' : 'landscape';
  return (
    <Svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
      <Rect x={0.5} y={0.5} width={w - 1} height={h - 1} rx={2} fill={theme.surface} stroke={theme.border} strokeWidth={1} />
      {items.length
        ? items.map((it, i) => (
            <Rect
              key={i}
              x={it.x * scale + gap / 2}
              y={it.y * scale + gap / 2}
              width={Math.max(0.6, it.width * scale - gap)}
              height={Math.max(0.6, it.height * scale - gap)}
              rx={0.6}
              fill={theme.ink}
              opacity={it.orientation === main ? 0.78 : 0.48}
            />
          ))
        : layout?.ups
          ? <Rect x={marginSides * scale} y={marginTop * scale} width={Math.max(1, layout.usedArea.width * scale)} height={Math.max(1, layout.usedArea.height * scale)} rx={0.6} fill={theme.ink} opacity={0.62} />
          : null}
    </Svg>
  );
}
