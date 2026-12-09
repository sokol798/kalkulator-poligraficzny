/**
 * Podgląd formatu produktu w proporcjach wymiaru – rysunek zależy od folderu:
 * ulotka (tekst), wizytówka, pocztówka (znaczek), folder (linie bigów), książka (grzbiet),
 * kalendarz (spirala i siatka), notes (klej), koperta (klapka), naklejka (koło / zaokrąglony prostokąt),
 * zakładka (otwór), teczka (kieszeń), baner / roll-up (podstawa, oczka), bilet (perforacja).
 */
import type { ReactNode } from 'react';
import Svg, { Circle, G, Line, Path, Rect } from 'react-native-svg';

import type { ProductCategory } from '@/lib/product-formats';
import { useTheme } from '@/theme/use-theme';

interface Props {
  width: number;
  height: number;
  /** Najdłuższy bok rysunku w px. */
  size: number;
  category?: ProductCategory;
  round?: boolean;
  folded?: { width: number; height: number };
}

export function ProductThumb({ width, height, size, category, round, folded }: Props) {
  const theme = useTheme();
  if (width <= 0 || height <= 0) return null;
  const scale = size / Math.max(width, height);
  const w = Math.max(12, width * scale);
  const h = Math.max(12, height * scale);
  const pad = 1.5;
  const W = w + pad * 2;
  const H = h + pad * 2 + (category === 'banners' && height > width ? 4 : 0);
  const x = pad;
  const y = pad;
  const ink = theme.ink;
  const line = theme.muted;
  const paper = theme.surface;
  const sw = 1.4;
  const r = category === 'cards' || category === 'labels' || category === 'tickets' ? Math.min(3, Math.min(w, h) * 0.12) : 1.5;

  const body = (fill = paper) => <Rect x={x} y={y} width={w} height={h} rx={r} fill={fill} stroke={ink} strokeWidth={sw} />;
  /** Linie „tekstu” w obszarze (u – ułamki szerokości). */
  const text = (top: number, rows: number, gap = Math.max(3, h * 0.1), left = x + w * 0.16, widths = [0.68, 0.52, 0.6, 0.44]) =>
    Array.from({ length: rows }, (_, i) => {
      const yy = top + i * gap;
      if (yy > y + h - 3) return null;
      return <Line key={i} x1={left} x2={left + w * widths[i % widths.length]} y1={yy} y2={yy} stroke={line} strokeWidth={1.1} strokeLinecap="round" opacity={0.75} />;
    });

  let content: ReactNode;
  if (round) {
    const rr = Math.min(w, h) / 2;
    content = (
      <G>
        <Circle cx={x + w / 2} cy={y + h / 2} r={rr} fill={paper} stroke={ink} strokeWidth={sw} />
        <Circle cx={x + w / 2} cy={y + h / 2} r={rr * 0.62} fill="none" stroke={line} strokeWidth={1} strokeDasharray="2 2" opacity={0.7} />
      </G>
    );
  } else if (folded && folded.width > 0) {
    // Linie bigów: liczba paneli = szerokość rozłożona / szerokość po złożeniu.
    const panels = Math.max(2, Math.round(width / folded.width));
    const vertical = Math.abs(width / panels - folded.width) <= Math.abs(height / panels - folded.height);
    content = (
      <G>
        {body()}
        {Array.from({ length: panels - 1 }, (_, i) => {
          const k = (i + 1) / panels;
          return vertical ? (
            <Line key={i} x1={x + w * k} x2={x + w * k} y1={y + 2} y2={y + h - 2} stroke={ink} strokeWidth={1} strokeDasharray="3 2.5" />
          ) : (
            <Line key={i} x1={x + 2} x2={x + w - 2} y1={y + h * k} y2={y + h * k} stroke={ink} strokeWidth={1} strokeDasharray="3 2.5" />
          );
        })}
      </G>
    );
  } else {
    switch (category) {
      case 'cards':
        content = (
          <G>
            {body()}
            <Rect x={x + w * 0.12} y={y + h * 0.22} width={Math.min(w, h) * 0.24} height={Math.min(w, h) * 0.24} rx={1.5} fill={line} opacity={0.45} />
            {text(y + h * 0.62, 2, Math.max(3, h * 0.16), x + w * 0.12, [0.56, 0.38])}
          </G>
        );
        break;
      case 'postcards': {
        const s = Math.min(w, h) * 0.2;
        content = (
          <G>
            {body()}
            <Rect x={x + w - s - w * 0.08} y={y + h * 0.08} width={s} height={s * 1.15} fill="none" stroke={line} strokeWidth={1} strokeDasharray="1.6 1.4" />
            <Line x1={x + w * 0.5} x2={x + w * 0.5} y1={y + h * 0.4} y2={y + h * 0.88} stroke={line} strokeWidth={1} opacity={0.6} />
            {text(y + h * 0.55, 3, Math.max(3, h * 0.12), x + w * 0.58, [0.3, 0.3, 0.3])}
          </G>
        );
        break;
      }
      case 'books':
        content = (
          <G>
            {body()}
            <Rect x={x} y={y} width={Math.max(3, w * 0.1)} height={h} rx={1.5} fill={ink} />
            {text(y + h * 0.25, 2, Math.max(3, h * 0.1), x + w * 0.26, [0.56, 0.4])}
          </G>
        );
        break;
      case 'calendars': {
        const parts = height / width > 1.85 ? Math.min(4, Math.max(2, Math.round((height / width - 0.6) / 0.6))) : 1;
        const holes = Math.max(3, Math.min(9, Math.round(w / 6)));
        const head = h * (parts > 1 ? 0.18 : 0.38);
        content = (
          <G>
            {body()}
            <Rect x={x + w * 0.1} y={y + h * 0.06} width={w * 0.8} height={head - h * 0.06} fill={line} opacity={0.28} />
            {Array.from({ length: holes }, (_, i) => (
              <Circle key={`h${i}`} cx={x + (w * (i + 1)) / (holes + 1)} cy={y + 2.2} r={0.9} fill={ink} />
            ))}
            {Array.from({ length: parts }, (_, p) => {
              const top = y + head + ((h - head) * p) / parts + 2;
              const ph = (h - head) / parts - 4;
              return Array.from({ length: 3 }, (_, rI) => (
                <Line key={`${p}-${rI}`} x1={x + w * 0.14} x2={x + w * 0.86} y1={top + (ph * (rI + 1)) / 4} y2={top + (ph * (rI + 1)) / 4} stroke={line} strokeWidth={0.9} opacity={0.6} />
              ));
            })}
          </G>
        );
        break;
      }
      case 'notepads':
        content = (
          <G>
            <Rect x={x + 2} y={y + 2} width={w - 2} height={h - 2} rx={1.5} fill={paper} stroke={line} strokeWidth={1} opacity={0.8} />
            <Rect x={x} y={y} width={w - 2} height={h - 2} rx={1.5} fill={paper} stroke={ink} strokeWidth={sw} />
            <Rect x={x} y={y} width={w - 2} height={Math.max(3, h * 0.08)} fill={ink} />
            {text(y + h * 0.26, 6, Math.max(3, h * 0.11), x + w * 0.12, [0.66, 0.66, 0.66, 0.66])}
          </G>
        );
        break;
      case 'envelopes':
        content = (
          <G>
            {body()}
            <Path d={`M${x + 1} ${y + 1}L${x + w / 2} ${y + h * 0.52}L${x + w - 1} ${y + 1}`} fill="none" stroke={ink} strokeWidth={1.1} strokeLinejoin="round" />
          </G>
        );
        break;
      case 'labels':
        content = (
          <G>
            {body()}
            {text(y + h * 0.4, 2, Math.max(3, h * 0.2), x + w * 0.2, [0.6, 0.4])}
          </G>
        );
        break;
      case 'bookmarks':
        content = (
          <G>
            {body()}
            <Circle cx={x + w / 2} cy={y + Math.max(4, w * 0.35)} r={Math.max(1.2, w * 0.1)} fill="none" stroke={ink} strokeWidth={1} />
            {text(y + h * 0.45, 4, Math.max(3, h * 0.08), x + w * 0.2, [0.6, 0.45, 0.6, 0.45])}
          </G>
        );
        break;
      case 'tickets': {
        const cut = x + w * (width >= height ? 0.72 : 0.5);
        content =
          width >= height ? (
            <G>
              {body()}
              <Line x1={cut} x2={cut} y1={y + 2} y2={y + h - 2} stroke={ink} strokeWidth={1} strokeDasharray="1.8 1.8" />
              {text(y + h * 0.35, 2, Math.max(3, h * 0.2), x + w * 0.1, [0.46, 0.32])}
            </G>
          ) : (
            <G>
              {body()}
              <Line x1={x + 2} x2={x + w - 2} y1={y + h * 0.72} y2={y + h * 0.72} stroke={ink} strokeWidth={1} strokeDasharray="1.8 1.8" />
              {text(y + h * 0.2, 3, Math.max(3, h * 0.08), x + w * 0.18, [0.62, 0.44, 0.62])}
            </G>
          );
        break;
      }
      case 'folders':
        content = (
          <G>
            {body()}
            <Path d={`M${x} ${y + h * 0.62}L${x + w * 0.62} ${y + h * 0.62}L${x + w} ${y + h * 0.46}`} fill="none" stroke={ink} strokeWidth={1.1} strokeLinejoin="round" />
            {text(y + h * 0.18, 2, Math.max(3, h * 0.09), x + w * 0.14, [0.5, 0.34])}
          </G>
        );
        break;
      case 'banners':
        content =
          height > width ? (
            <G>
              {body()}
              <Rect x={x - 1} y={y + h - 0.5} width={w + 2} height={4} rx={1} fill={ink} />
              {text(y + h * 0.12, 3, Math.max(3, h * 0.07), x + w * 0.16, [0.68, 0.5, 0.6])}
            </G>
          ) : (
            <G>
              {body()}
              {[
                [x + 3, y + 3],
                [x + w - 3, y + 3],
                [x + 3, y + h - 3],
                [x + w - 3, y + h - 3],
              ].map(([cx, cy], i) => (
                <Circle key={i} cx={cx} cy={cy} r={1.1} fill="none" stroke={ink} strokeWidth={0.9} />
              ))}
              {text(y + h * 0.4, 2, Math.max(3, h * 0.2), x + w * 0.2, [0.6, 0.4])}
            </G>
          );
        break;
      case 'posters':
        content = (
          <G>
            {body()}
            <Rect x={x + w * 0.12} y={y + h * 0.1} width={w * 0.76} height={h * 0.46} fill={line} opacity={0.28} />
            {text(y + h * 0.66, 3, Math.max(3, h * 0.09), x + w * 0.12, [0.7, 0.5, 0.6])}
          </G>
        );
        break;
      default:
        // Ulotki, zaproszenia, menu, własne: kartka z nagłówkiem i tekstem.
        content = (
          <G>
            {body()}
            <Line x1={x + w * 0.16} x2={x + w * 0.62} y1={y + h * 0.18} y2={y + h * 0.18} stroke={ink} strokeWidth={1.8} strokeLinecap="round" />
            {text(y + h * 0.34, 5, Math.max(3, h * 0.12))}
          </G>
        );
    }
  }

  return (
    <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {content}
    </Svg>
  );
}
