/**
 * Pole kodu z e-maila: osobne okienko na każdą cyfrę. Pod spodem jest jedno zwykłe pole tekstowe
 * (przezroczyste, nad okienkami) – dzięki temu działa wklejanie, podpowiedź kodu z SMS/e-maila w telefonie,
 * czytniki ekranu i klawisz Backspace bez przeskakiwania między polami.
 */
import type React from 'react';
import { useEffect, useRef, useState } from 'react';
import { Platform, StyleSheet, TextInput, View } from 'react-native';

import { Text } from '@/components/ui';
import { radius, spacing, typography } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

export function CodeBoxes({
  digits,
  value,
  onChange,
  onSubmit,
  invalid,
  disabled,
  autoFocus,
}: {
  digits: number;
  value: string;
  onChange: (value: string) => void;
  onSubmit?: () => void;
  /** Czerwone obramowanie po błędnym kodzie. */
  invalid?: boolean;
  disabled?: boolean;
  autoFocus?: boolean;
}) {
  const theme = useTheme();
  const input = useRef<React.ComponentRef<typeof TextInput>>(null);
  const [focused, setFocused] = useState(false);

  // Po błędnym kodzie pole jest czyszczone – kursor wraca do pierwszego okienka.
  useEffect(() => {
    if (!disabled && value === '' && autoFocus) input.current?.focus();
  }, [disabled, value, autoFocus]);

  const active = Math.min(value.length, digits - 1);
  return (
    <View style={styles.row}>
      {Array.from({ length: digits }, (_, i) => {
        const char = value[i] ?? '';
        const current = focused && !disabled && i === active;
        const borderColor = invalid ? theme.danger : current ? theme.accent : char ? theme.ink : theme.border;
        return (
          <View key={i} aria-hidden style={[styles.box, { backgroundColor: theme.surface, borderColor, borderWidth: current || invalid ? 2 : 1.5 }]}>
            {char ? (
              <Text style={[styles.digit, { color: theme.ink }]}>{char}</Text>
            ) : current ? (
              <View style={[styles.caret, { backgroundColor: theme.accent }]} />
            ) : null}
          </View>
        );
      })}
      <TextInput
        ref={input}
        value={value}
        onChangeText={(text) => onChange(text.replace(/\D/g, '').slice(0, digits))}
        onSubmitEditing={onSubmit}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        editable={!disabled}
        autoFocus={autoFocus}
        keyboardType="number-pad"
        inputMode="numeric"
        autoComplete="one-time-code"
        textContentType="oneTimeCode"
        autoCorrect={false}
        spellCheck={false}
        maxLength={digits + 4}
        // Kursor zawsze na końcu – cyfry wpisuje się i kasuje po kolei.
        selection={{ start: value.length, end: value.length }}
        accessibilityLabel={`Kod z e-maila, ${digits} cyfry`}
        caretHidden
        style={[
          StyleSheet.absoluteFill,
          styles.input,
          Platform.OS === 'web' && ({ outlineStyle: 'none', caretColor: 'transparent', color: 'transparent', cursor: 'text' } as object),
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'center', gap: spacing.md, position: 'relative', alignSelf: 'center' },
  box: { width: 58, height: 68, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  digit: { ...typography.listNumber, fontSize: 30, lineHeight: 36 },
  caret: { width: 2, height: 28, borderRadius: 1 },
  // Prawie niewidoczne (całkiem przezroczyste pole część przeglądarek pomija przy autouzupełnianiu).
  input: { opacity: Platform.OS === 'web' ? 1 : 0.02, fontSize: 1, color: 'transparent', backgroundColor: 'transparent', borderWidth: 0 },
});
