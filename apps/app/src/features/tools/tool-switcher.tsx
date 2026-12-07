/** Przełącznik trzech narzędzi: Kalkulator · Przelicznik · Specyfikacja. */
import { router } from 'expo-router';

import { Segmented } from '@/components/ui';

export type ToolKey = 'calc' | 'convert' | 'spec';

const ROUTES: Record<ToolKey, '/' | '/przelicznik' | '/specyfikacja'> = { calc: '/', convert: '/przelicznik', spec: '/specyfikacja' };

export function ToolSwitcher({ active }: { active: ToolKey }) {
  return (
    <Segmented<ToolKey>
      surface
      value={active}
      onChange={(k) => {
        if (k !== active) router.replace(ROUTES[k]);
      }}
      options={[
        { value: 'calc', label: 'Kalkulator' },
        { value: 'convert', label: 'Przelicznik' },
        { value: 'spec', label: 'Specyfikacja' },
      ]}
    />
  );
}
