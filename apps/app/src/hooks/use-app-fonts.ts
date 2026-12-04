/** Aplikacja natywna: czcionka Inter z pakietu @expo-google-fonts (pliki w paczce, bez sieci). */
import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold, useFonts } from '@expo-google-fonts/inter';

export function useAppFonts(): [boolean, Error | null] {
  return useFonts({ Inter_400Regular, Inter_500Medium, Inter_600SemiBold });
}
