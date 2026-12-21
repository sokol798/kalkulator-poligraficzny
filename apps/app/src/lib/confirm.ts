/** Pytanie „tak / nie” z odpowiedzią do odebrania przez `await` (okno przeglądarki albo systemowe na telefonie). */
import { Alert, Platform } from 'react-native';

export function confirmAsync(message: string, okLabel = 'OK'): Promise<boolean> {
  if (Platform.OS === 'web') return Promise.resolve(typeof globalThis.confirm === 'function' ? globalThis.confirm(message) : false);
  return new Promise((resolve) =>
    Alert.alert('', message, [{ text: 'Anuluj', style: 'cancel', onPress: () => resolve(false) }, { text: okLabel, style: 'destructive', onPress: () => resolve(true) }], {
      cancelable: true,
      onDismiss: () => resolve(false),
    }),
  );
}
