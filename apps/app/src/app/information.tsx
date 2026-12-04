import { Redirect } from 'expo-router';

/** Stary adres strony „Prywatność i zasady” – treść jest teraz w Regulaminie i Polityce prywatności. */
export default function InformationScreen() {
  return <Redirect href="/polityka-prywatnosci" />;
}
