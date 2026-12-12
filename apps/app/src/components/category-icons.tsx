/** Ikony liniowe folderów produktów (styl jak w proponowanym menu). */
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import type { ProductCategory } from '@/lib/product-formats';

const S = (props: { color: string; children: React.ReactNode; size?: number }) => (
  <Svg width={props.size ?? 22} height={props.size ?? 22} viewBox="0 0 24 24" fill="none" stroke={props.color} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
    {props.children}
  </Svg>
);

export function CategoryIcon({ category, color, size }: { category: ProductCategory | 'mine' | 'recent'; color: string; size?: number }) {
  const p = { color, size };
  switch (category) {
    case 'iso':
      // Arkusz dzielony na połówki – jak kolejne formaty serii A.
      return (
        <S {...p}>
          <Rect x={4.5} y={3} width={15} height={18} rx={1.5} />
          <Path d="M4.5 12h15M12 12v9M12 16.5h7.5" />
        </S>
      );
    case 'leaflets':
      return (
        <S {...p}>
          <Path d="M7 3h7l4 4v14H7z" />
          <Path d="M10 11h5M10 14.5h5M10 18h3" />
        </S>
      );
    case 'cards':
      return (
        <S {...p}>
          <Rect x={5} y={3.5} width={14} height={17} rx={2} />
          <Circle cx={12} cy={10} r={2.3} />
          <Path d="M8.5 17c.6-2 2-3 3.5-3s2.9 1 3.5 3M10 3.5v-1M14 3.5v-1" />
        </S>
      );
    case 'posters':
      return (
        <S {...p}>
          <Rect x={4} y={4} width={16} height={16} rx={2} />
          <Circle cx={15} cy={9} r={1.6} />
          <Path d="M4 17l5-5 4 4 2-2 5 5" />
        </S>
      );
    case 'books':
      return (
        <S {...p}>
          <Path d="M12 6.5C10 5 7 4.5 4 5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V5c-3-.5-6 0-8 1.5z" />
          <Path d="M12 6.5v13" />
        </S>
      );
    case 'envelopes':
      return (
        <S {...p}>
          <Rect x={3.5} y={5.5} width={17} height={13} rx={2} />
          <Path d="M4 7l8 6 8-6" />
        </S>
      );
    case 'tickets':
      return (
        <S {...p}>
          <Path d="M4 7h16v3a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4z" />
          <Path d="M12 8.5v1.5M12 14v1.5" />
        </S>
      );
    case 'labels':
      return (
        <S {...p}>
          <Path d="M5 4h14v10l-5 6H5z" />
          <Path d="M14 20v-6h5M9.5 10h.01M14.5 10h.01M9.5 13c1.4 1.2 3.6 1.2 5 0" />
        </S>
      );
    case 'calendars':
      return (
        <S {...p}>
          <Rect x={4} y={5} width={16} height={15} rx={2} />
          <Path d="M4 9.5h16M8.5 3v4M15.5 3v4M8 13h.01M12 13h.01M16 13h.01M8 16.5h.01M12 16.5h.01M16 16.5h.01" />
        </S>
      );
    case 'notepads':
      return (
        <S {...p}>
          <Rect x={6} y={3.5} width={13} height={17} rx={2} />
          <Path d="M4 7h3M4 11h3M4 15h3M10 8h6M10 11.5h6M10 15h4" />
        </S>
      );
    case 'folded':
      return (
        <S {...p}>
          <Rect x={3.5} y={5} width={17} height={14} rx={1.5} />
          <Path d="M3.5 10h17M10 10v9" />
        </S>
      );
    case 'invitations':
      return (
        <S {...p}>
          <Rect x={4} y={9} width={16} height={11} rx={1.5} />
          <Path d="M3.5 9h17v-2h-17zM12 7v13M12 7c-1-3-5-3.5-5-1.2C7 7 10 7 12 7zM12 7c1-3 5-3.5 5-1.2C17 7 14 7 12 7z" />
        </S>
      );
    case 'banners':
      return (
        <S {...p}>
          <Rect x={4} y={4} width={16} height={12} rx={1.5} />
          <Path d="M12 16v3M8 20h8" />
        </S>
      );
    case 'packaging':
      return (
        <S {...p}>
          <Path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z" />
          <Path d="M4 7.5l8 4.5 8-4.5M12 12v9" />
        </S>
      );
    case 'menus':
      return (
        <S {...p}>
          <Path d="M5 8h14M5 12h9M5 16h12" />
        </S>
      );
    case 'bookmarks':
      return (
        <S {...p}>
          <Path d="M7 3.5h10v17l-5-3.5-5 3.5z" />
        </S>
      );
    case 'stationery':
      // Kartka z logo i linią podpisu.
      return (
        <S {...p}>
          <Rect x={5} y={3} width={14} height={18} rx={1.5} />
          <Circle cx={9} cy={7.5} r={1.6} />
          <Path d="M8 12h8M8 15h8M12.5 18.5h3.5" />
        </S>
      );
    case 'folders':
      return (
        <S {...p}>
          <Path d="M3.5 7a2 2 0 0 1 2-2h4l2 2h7a2 2 0 0 1 2 2v8.5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z" />
          <Path d="M3.5 10.5h17" />
        </S>
      );
    case 'postcards':
      return (
        <S {...p}>
          <Rect x={3.5} y={5.5} width={17} height={13} rx={1.5} />
          <Path d="M12 8v8M15 9h3v2.5h-3zM6 10h4M6 13h4" />
        </S>
      );
    case 'mine':
      return (
        <S {...p}>
          <Path d="M12 4l2.4 4.9 5.4.8-3.9 3.8.9 5.4L12 16.4 7.2 18.9l.9-5.4L4.2 9.7l5.4-.8z" />
        </S>
      );
    default:
      return (
        <S {...p}>
          <Circle cx={12} cy={12} r={8} />
          <Path d="M12 7.5V12l3 2" />
        </S>
      );
  }
}
