/** Lista narzędzi (menu boczne, ekran główny, „O DrukStudio”) i ich ikony. */
import { CalculatorIcon, DocumentIcon, PrinterIcon, RulerIcon, SheetIcon } from '@/components/icons';

export type ToolKey = 'calc' | 'basic' | 'convert' | 'spec' | 'printers';

export const TOOLS: { key: ToolKey; label: string; hint: string; route: '/poligraficzny' | '/kalkulator' | '/przelicznik' | '/specyfikacja' | '/drukarnie' }[] = [
  { key: 'calc', label: 'Kalkulator poligraficzny', hint: 'użytki, arkusze, papier', route: '/poligraficzny' },
  { key: 'basic', label: 'Kalkulator klasyczny', hint: '+ − × ÷ %', route: '/kalkulator' },
  { key: 'convert', label: 'Przelicznik', hint: 'jednostki, DPI, papier, grzbiet, m²', route: '/przelicznik' },
  { key: 'spec', label: 'Specyfikacja do druku', hint: 'spady, CMYK, profil ICC', route: '/specyfikacja' },
  { key: 'printers', label: 'Baza drukarni', hint: 'telefon, e-mail, strona', route: '/drukarnie' },
];

export interface MenuItem {
  label: string;
  icon: React.ReactNode;
  onPress: () => void;
  disabled?: boolean;
}

export function ToolIcon({ tool, color, size }: { tool: ToolKey; color: string; size?: number }) {
  switch (tool) {
    case 'calc':
      return <SheetIcon color={color} size={size} />;
    case 'basic':
      return <CalculatorIcon color={color} size={size} />;
    case 'convert':
      return <RulerIcon color={color} size={size} />;
    case 'printers':
      return <PrinterIcon color={color} size={size} />;
    default:
      return <DocumentIcon color={color} size={size} />;
  }
}
