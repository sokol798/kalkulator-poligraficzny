/** Ikony liniowe folderów przelicznika (ten sam styl co foldery produktów). */
import Svg, { Circle, Path, Rect } from 'react-native-svg';

export type ConverterKey = 'length' | 'pixels' | 'photo' | 'paper' | 'stack' | 'area' | 'spine' | 'scale';

const S = (props: { color: string; children: React.ReactNode; size?: number }) => (
  <Svg width={props.size ?? 22} height={props.size ?? 22} viewBox="0 0 24 24" fill="none" stroke={props.color} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
    {props.children}
  </Svg>
);

export function ConverterIcon({ k, color, size }: { k: ConverterKey; color: string; size?: number }) {
  const p = { color, size };
  switch (k) {
    case 'length':
      return (
        <S {...p}>
          <Rect x={2.5} y={8} width={19} height={8} rx={1.5} />
          <Path d="M6 8v3M9.5 8v4.5M13 8v3M16.5 8v4.5" />
        </S>
      );
    case 'pixels':
      return (
        <S {...p}>
          <Rect x={4} y={4} width={16} height={16} rx={2} />
          <Path d="M4 9.3h16M4 14.7h16M9.3 4v16M14.7 4v16" />
        </S>
      );
    case 'photo':
      return (
        <S {...p}>
          <Path d="M3.5 8.5h3.5l1.6-2.5h6.8L17 8.5h3.5V19h-17z" />
          <Circle cx={12} cy={13.3} r={3.3} />
        </S>
      );
    case 'paper':
      return (
        <S {...p}>
          <Path d="M12 4v16M8 20h8M5 7.5h14" />
          <Path d="M5 7.5L2.5 13a2.5 2.5 0 0 0 5 0zM19 7.5L16.5 13a2.5 2.5 0 0 0 5 0z" />
        </S>
      );
    case 'stack':
      return (
        <S {...p}>
          <Path d="M12 4l8 4-8 4-8-4z" />
          <Path d="M4 12l8 4 8-4M4 16l8 4 8-4" />
        </S>
      );
    case 'area':
      return (
        <S {...p}>
          <Rect x={4} y={4} width={16} height={16} rx={1.5} />
          <Path d="M4 12l8-8M4 20L20 4M12 20l8-8" />
        </S>
      );
    case 'spine':
      return (
        <S {...p}>
          <Rect x={4.5} y={3.5} width={5} height={17} rx={1} />
          <Path d="M9.5 3.5h9a1 1 0 0 1 1 1v15a1 1 0 0 1-1 1h-9" />
          <Path d="M6.5 7.5h1M6.5 10.5h1" />
        </S>
      );
    case 'scale':
      return (
        <S {...p}>
          <Rect x={3.5} y={10.5} width={10} height={10} rx={1.2} />
          <Path d="M13 3.5h7.5V11M20.5 3.5l-8 8" />
        </S>
      );
  }
}
