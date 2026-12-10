/** Ikony liniowe z makiet (react-native-svg). Kolor przez `color`. */
import Svg, { Circle, Path, Rect } from 'react-native-svg';

interface P {
  size?: number;
  color: string;
}

export const CalculatorIcon = ({ size = 18, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 18 18">
    <Rect x={3} y={2} width={12} height={14} rx={2} fill="none" stroke={color} strokeWidth={1.5} />
    <Path d="M6 6h6M6 9.5h2M10 9.5h2M6 13h2M10 13h2" stroke={color} strokeWidth={1.5} />
  </Svg>
);
export const LibraryIcon = ({ size = 18, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 18 18">
    <Rect x={2.5} y={2.5} width={13} height={13} rx={1.5} fill="none" stroke={color} strokeWidth={1.5} />
    <Path d="M2.5 9h13M9 2.5v13" stroke={color} strokeWidth={1.5} />
  </Svg>
);
export const HistoryIcon = ({ size = 18, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 18 18">
    <Circle cx={9} cy={9} r={6.5} fill="none" stroke={color} strokeWidth={1.5} />
    <Path d="M9 5v4l3 2" fill="none" stroke={color} strokeWidth={1.5} />
  </Svg>
);
export const GearIcon = ({ size = 20, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Circle cx={12} cy={12} r={3} fill="none" stroke={color} strokeWidth={1.8} />
    <Path
      d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"
      fill="none"
      stroke={color}
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);
export const ChevronDown = ({ size = 10, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 10 10">
    <Path d="M1 3l4 4 4-4" fill="none" stroke={color} strokeWidth={1.5} />
  </Svg>
);
export const ChevronRight = ({ size = 14, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 14 14">
    <Path d="M5 2l5 5-5 5" fill="none" stroke={color} strokeWidth={1.6} />
  </Svg>
);
export const BackIcon = ({ size = 16, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 16 16">
    <Path d="M10 2L4 8l6 6" fill="none" stroke={color} strokeWidth={1.6} />
  </Svg>
);
export const CloseIcon = ({ size = 14, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 14 14">
    <Path d="M2 2l10 10M12 2L2 12" stroke={color} strokeWidth={1.6} />
  </Svg>
);
export const CheckIcon = ({ size = 12, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 12 12" fill="none">
    <Path d="M2.5 6.4l2.3 2.3 4.7-5.2" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);
export const PlusIcon = ({ size = 16, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 16 16">
    <Path d="M8 2v12M2 8h12" stroke={color} strokeWidth={1.8} />
  </Svg>
);
export const BookmarkIcon = ({ size = 16, color, filled }: P & { filled?: boolean }) => (
  <Svg width={size} height={size} viewBox="0 0 16 16">
    <Path d="M3 2h10v12l-5-3-5 3z" fill={filled ? color : 'none'} stroke={color} strokeWidth={1.5} />
  </Svg>
);
export const SearchIcon = ({ size = 16, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 16 16">
    <Circle cx={7} cy={7} r={5} fill="none" stroke={color} strokeWidth={1.5} />
    <Path d="M11 11l3.5 3.5" stroke={color} strokeWidth={1.5} />
  </Svg>
);
export const DownloadIcon = ({ size = 16, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 16 16">
    <Path d="M8 2v9M4 7l4 4 4-4M2 13h12" fill="none" stroke={color} strokeWidth={1.5} />
  </Svg>
);
export const ShareIcon = ({ size = 16, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 16 16">
    <Path d="M8 10V2M4.5 5.5L8 2l3.5 3.5M3 9v5h10V9" fill="none" stroke={color} strokeWidth={1.5} />
  </Svg>
);
export const TrashIcon = ({ size = 16, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 16 16">
    <Path d="M3 4h10M6 4V2.5h4V4M4.5 4l.7 9.5h5.6L11.5 4M7 7v4M9 7v4" fill="none" stroke={color} strokeWidth={1.4} />
  </Svg>
);
export const StarIcon = ({ size = 14, color, filled }: P & { filled?: boolean }) => (
  <Svg width={size} height={size} viewBox="0 0 16 16">
    <Path d="M8 1.5l2 4.3 4.7.5-3.5 3.2 1 4.6L8 11.7l-4.2 2.4 1-4.6L1.3 6.3 6 5.8z" fill={filled ? color : 'none'} stroke={color} strokeWidth={1.3} strokeLinejoin="round" />
  </Svg>
);
export const PrinterIcon = ({ size = 18, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 18 18" fill="none">
    <Path d="M5 6.5V2.2h8v4.3" stroke={color} strokeWidth={1.5} strokeLinejoin="round" />
    <Path d="M5 13H3.2a1.2 1.2 0 0 1-1.2-1.2V7.7a1.2 1.2 0 0 1 1.2-1.2h11.6A1.2 1.2 0 0 1 16 7.7v4.1a1.2 1.2 0 0 1-1.2 1.2H13" stroke={color} strokeWidth={1.5} strokeLinejoin="round" />
    <Path d="M5 10.5h8v5.3H5z" stroke={color} strokeWidth={1.5} strokeLinejoin="round" />
  </Svg>
);
export const PhoneIcon = ({ size = 16, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 16 16" fill="none">
    <Path d="M3.2 2.2h2.3l1.1 2.9-1.5 1a7 7 0 0 0 3.8 3.8l1-1.5 2.9 1.1v2.3a1.2 1.2 0 0 1-1.3 1.2A10.6 10.6 0 0 1 2 3.5a1.2 1.2 0 0 1 1.2-1.3z" stroke={color} strokeWidth={1.4} strokeLinejoin="round" />
  </Svg>
);
export const GlobeIcon = ({ size = 16, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 16 16" fill="none">
    <Circle cx={8} cy={8} r={6.2} stroke={color} strokeWidth={1.4} />
    <Path d="M1.8 8h12.4M8 1.8c-2.2 2-2.2 10.400 0 12.400M8 1.8c2.2 2 2.2 10.400 0 12.400" stroke={color} strokeWidth={1.3} />
  </Svg>
);
export const LinkIcon = ({ size = 16, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 16 16">
    <Path d="M6.5 9.5l3-3M7 4.5l1.2-1.2a2.8 2.8 0 0 1 4 4L11 8.5M9 11.5l-1.2 1.2a2.8 2.8 0 0 1-4-4L5 7.5" fill="none" stroke={color} strokeWidth={1.5} strokeLinecap="round" />
  </Svg>
);
export const RulerIcon = ({ size = 18, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 18 18">
    <Rect x={1.5} y={5.5} width={15} height={7} rx={1.2} fill="none" stroke={color} strokeWidth={1.5} />
    <Path d="M4.5 5.5v2.5M7.5 5.5v3.5M10.5 5.5v2.5M13.5 5.5v3.5" stroke={color} strokeWidth={1.3} />
  </Svg>
);
export const ChecklistIcon = ({ size = 18, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 18 18">
    <Path d="M2.5 4.5l1.5 1.5 2.5-2.5M2.5 9.5l1.5 1.5 2.5-2.5M2.5 14.5l1.5 1.5 2.5-2.5M9 5h7M9 10h7M9 15h5" fill="none" stroke={color} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);
export const DocumentIcon = ({ size = 18, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 18 18">
    <Path d="M4.5 1.8h6l3 3v11.4h-9z" fill="none" stroke={color} strokeWidth={1.5} strokeLinejoin="round" />
    <Path d="M7 9h4.5M7 12h4.5" stroke={color} strokeWidth={1.5} strokeLinecap="round" />
  </Svg>
);
export const RefreshIcon = ({ size = 18, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 18 18">
    <Path d="M14.5 9a5.5 5.5 0 1 1-1.8-4.1M13 2.5v3h-3" fill="none" stroke={color} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);
export const SheetIcon = ({ size = 18, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 18 18">
    <Rect x={3.5} y={1.8} width={11} height={14.4} rx={1.5} fill="none" stroke={color} strokeWidth={1.5} />
    <Path d="M5.8 5h2.6v3H5.8zM9.6 5h2.6v3H9.6zM5.8 10h2.6v3H5.8zM9.6 10h2.6v3H9.6z" fill={color} stroke="none" />
  </Svg>
);
export const MoonIcon = ({ size = 18, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 18 18" fill="none">
    <Path d="M15 10.4A6.5 6.5 0 0 1 7.6 3 6.5 6.5 0 1 0 15 10.4z" stroke={color} strokeWidth={1.5} strokeLinejoin="round" />
  </Svg>
);
export const InfoIcon = ({ size = 18, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 18 18" fill="none">
    <Circle cx={9} cy={9} r={6.8} stroke={color} strokeWidth={1.5} />
    <Path d="M9 8.2v4.3" stroke={color} strokeWidth={1.6} strokeLinecap="round" />
    <Circle cx={9} cy={5.6} r={0.95} fill={color} />
  </Svg>
);
export const HomeIcon = ({ size = 18, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 18 18" fill="none">
    <Path d="M2.5 8.2L9 2.8l6.5 5.4M4.3 7v8.2h9.4V7M7.4 15.2v-4.4h3.2v4.4" stroke={color} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);
export const MoreIcon = ({ size = 20, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 20 20">
    <Circle cx={4} cy={10} r={1.7} fill={color} />
    <Circle cx={10} cy={10} r={1.7} fill={color} />
    <Circle cx={16} cy={10} r={1.7} fill={color} />
  </Svg>
);
export const HelpIcon = ({ size = 18, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 18 18">
    <Circle cx={9} cy={9} r={7} fill="none" stroke={color} strokeWidth={1.5} />
    <Path d="M6.9 7a2.1 2.1 0 1 1 3 1.9c-.6.3-.9.8-.9 1.4v.4M9 13.2h.01" fill="none" stroke={color} strokeWidth={1.5} strokeLinecap="round" />
  </Svg>
);
export const MailIcon = ({ size = 18, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 18 18">
    <Rect x={2} y={4} width={14} height={10} rx={1.5} fill="none" stroke={color} strokeWidth={1.5} />
    <Path d="M2.5 5l6.5 5 6.5-5" fill="none" stroke={color} strokeWidth={1.5} strokeLinejoin="round" />
  </Svg>
);

/* Ikony nawigacji i ustawień (styl liniowy, jak reszta). */
const line = (color: string) => ({ fill: 'none', stroke: color, strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round' }) as const;
export const MenuLinesIcon = ({ size = 20, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 18 18">
    <Path d="M3 6.3h12M3 11.7h7.5" {...line(color)} strokeWidth={1.7} />
  </Svg>
);
export const ComposeIcon = ({ size = 18, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 18 18">
    <Path d="M8.3 3.2H5.2a2 2 0 0 0-2 2v7.6a2 2 0 0 0 2 2h7.6a2 2 0 0 0 2-2V9.7" {...line(color)} />
    <Path d="M13.4 2.7a1.5 1.5 0 0 1 2.1 2.1L9.8 10.5l-2.8.7.7-2.8z" {...line(color)} />
  </Svg>
);
export const ArrowUpIcon = ({ size = 18, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 18 18">
    <Path d="M9 14.5V3.8M4.6 8.2L9 3.8l4.4 4.4" {...line(color)} strokeWidth={1.8} />
  </Svg>
);
export const SunIcon = ({ size = 18, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 18 18">
    <Circle cx={9} cy={9} r={3.2} {...line(color)} />
    <Path d="M9 1.8v1.6M9 14.6v1.6M1.8 9h1.6M14.6 9h1.6M3.9 3.9l1.1 1.1M13 13l1.1 1.1M3.9 14.1L5 13M13 5l1.1-1.1" {...line(color)} />
  </Svg>
);
export const UserIcon = ({ size = 18, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 18 18">
    <Circle cx={9} cy={6.2} r={3.1} {...line(color)} />
    <Path d="M3 15.4c.7-2.7 3.1-4.3 6-4.3s5.3 1.6 6 4.3" {...line(color)} />
  </Svg>
);
export const LockIcon = ({ size = 18, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 18 18">
    <Rect x={3.5} y={8} width={11} height={7.5} rx={1.8} {...line(color)} />
    <Path d="M6 8V5.8a3 3 0 0 1 6 0V8M9 11.2v1.4" {...line(color)} />
  </Svg>
);
export const LogoutIcon = ({ size = 18, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 18 18">
    <Path d="M7.5 2.8H4.8a1.5 1.5 0 0 0-1.5 1.5v9.4a1.5 1.5 0 0 0 1.5 1.5h2.7M11.5 5.5L15 9l-3.5 3.5M15 9H7.2" {...line(color)} />
  </Svg>
);
export const CloudIcon = ({ size = 18, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 18 18">
    <Path d="M5.2 14.2a3.4 3.4 0 0 1-.4-6.78 4.4 4.4 0 0 1 8.5 1.08 2.9 2.9 0 0 1-.4 5.7z" {...line(color)} />
  </Svg>
);
export const ShieldIcon = ({ size = 18, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 18 18">
    <Path d="M9 2.2l5.5 2v4.4c0 3.3-2.3 5.8-5.5 7.2-3.2-1.4-5.5-3.9-5.5-7.2V4.2z" {...line(color)} />
    <Path d="M6.7 9l1.6 1.6 3-3.1" {...line(color)} />
  </Svg>
);
export const BuildingIcon = ({ size = 18, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 18 18">
    <Path d="M3.5 15.5V3.8a1 1 0 0 1 1-1h5a1 1 0 0 1 1 1v11.7M10.5 7.5h3a1 1 0 0 1 1 1v7M2.5 15.5h13M6 6h2M6 9h2M6 12h2M12.5 10.5h.01M12.5 13h.01" {...line(color)} />
  </Svg>
);
export const BleedIcon = ({ size = 18, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 18 18">
    <Rect x={2.5} y={2.5} width={13} height={13} rx={1.5} {...line(color)} strokeDasharray="2 2" />
    <Rect x={5.5} y={5.5} width={7} height={7} rx={1} {...line(color)} />
  </Svg>
);
export const MarginIcon = ({ size = 18, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 18 18">
    <Rect x={2.5} y={2.5} width={13} height={13} rx={1.5} {...line(color)} />
    <Path d="M2.5 6h13M6 6v9.5M12 6v9.5" {...line(color)} />
  </Svg>
);
export const RoundUpIcon = ({ size = 18, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 18 18">
    <Path d="M9 12.5V3.5M5.5 7L9 3.5 12.5 7M4 15h10" {...line(color)} />
  </Svg>
);
export const PercentIcon = ({ size = 18, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 18 18">
    <Path d="M14 4L4 14" {...line(color)} />
    <Circle cx={5.2} cy={5.2} r={1.8} {...line(color)} />
    <Circle cx={12.8} cy={12.8} r={1.8} {...line(color)} />
  </Svg>
);
export const BanknoteIcon = ({ size = 18, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 18 18">
    <Rect x={1.8} y={4.5} width={14.4} height={9} rx={1.5} {...line(color)} />
    <Circle cx={9} cy={9} r={2} {...line(color)} />
    <Path d="M4.5 9h.01M13.5 9h.01" {...line(color)} />
  </Svg>
);
export const ReceiptIcon = ({ size = 18, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 18 18">
    <Path d="M4 2.5h10v13l-2-1.2-1.6 1.2L9 14.3l-1.4 1.2L6 14.3l-2 1.2z" {...line(color)} />
    <Path d="M6.5 6h5M6.5 9h5M6.5 12h2.5" {...line(color)} />
  </Svg>
);
