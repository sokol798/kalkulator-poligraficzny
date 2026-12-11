import { SETTINGS_ITEMS } from '@/features/settings/settings-items';

export { SettingsDetailScreen as default } from '@/features/settings/settings-detail-screen';

/** Statyczne strony dla każdej pozycji ustawień – działa wejście z bezpośredniego linku. */
export async function generateStaticParams(): Promise<{ item: string }[]> {
  return SETTINGS_ITEMS.map((i) => ({ item: i.key }));
}
