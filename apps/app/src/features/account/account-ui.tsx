/** Wspólne elementy ekranów konta: pola formularza, komunikaty, awatar, odnośnik tekstowy. */
import { router } from 'expo-router';
import { useState, type PropsWithChildren, type ReactNode } from 'react';
import { Pressable, StyleSheet, View, type TextInputProps } from 'react-native';

import { CheckIcon } from '@/components/icons';
import { TextField } from '@/components/text-field';
import { Card, Label, PillButton, Screen, StackHeader, Text } from '@/components/ui';
import { radius, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

import type { AccountUser } from './api';
import { initials } from './auth-store';

/** Hasło wybiera użytkownik – bez wymagań co do siły; serwer odrzuca tylko puste i dłuższe niż 200 znaków. */
export const MAX_PASSWORD = 200;
/** Podpowiedź pod polem nowego hasła (niczego nie blokuje). */
export const PASSWORD_HINT = 'Dowolne hasło. Im dłuższe (np. kilka słów), tym trudniej je odgadnąć.';
/** Komunikat, gdy hasła nie da się przyjąć – albo null. */
export function passwordProblem(password: string, label = 'hasło'): string | null {
  if (!password) return `Wpisz ${label}.`;
  if ([...password].length > MAX_PASSWORD) return `Hasło może mieć najwyżej ${MAX_PASSWORD} znaków.`;
  return null;
}

export function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
}

/** Podpis nad polem, pole i ewentualna podpowiedź pod nim. */
export function Field({ label, optional, hint, children }: PropsWithChildren<{ label: string; optional?: boolean; hint?: string }>) {
  return (
    <View style={styles.field}>
      <Label color="ink">
        {label}
        {optional ? (
          <Text variant="label" color="muted">
            {' (opcjonalnie)'}
          </Text>
        ) : null}
      </Label>
      {children}
      {hint ? (
        <Text variant="small" color="muted">
          {hint}
        </Text>
      ) : null}
    </View>
  );
}

export function EmailField({ value, onChangeText, onSubmit, autoFocus, label = 'E-mail', optional }: { value: string; onChangeText: (v: string) => void; onSubmit?: () => void; autoFocus?: boolean; label?: string; optional?: boolean }) {
  return (
    <Field label={label} optional={optional}>
      <TextField
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={onSubmit}
        autoFocus={autoFocus}
        accessibilityLabel={label}
        placeholder="np. jan@drukarnia.pl"
        keyboardType="email-address"
        inputMode="email"
        autoComplete="email"
        textContentType="emailAddress"
        autoCapitalize="none"
        autoCorrect={false}
        spellCheck={false}
        maxLength={254}
      />
    </Field>
  );
}

/**
 * Adres podany w pierwszym kroku logowania: tylko do odczytu, z przyciskiem „Zmień”. Zostaje polem formularza,
 * żeby menedżer haseł zapisał go razem z hasłem.
 */
export function LockedEmail({ value, onChange }: { value: string; onChange: () => void }) {
  const theme = useTheme();
  return (
    <Field label="E-mail">
      <View>
        <TextField value={value} readOnly accessibilityLabel="E-mail" autoComplete="username" textContentType="username" autoCapitalize="none" style={[styles.passwordInput, { color: theme.muted }]} />
        <Pressable onPress={onChange} accessibilityRole="button" accessibilityLabel="Zmień adres e-mail" hitSlop={6} style={styles.reveal}>
          <Text variant="label" style={{ textDecorationLine: 'underline' }}>
            Zmień
          </Text>
        </Pressable>
      </View>
    </Field>
  );
}

export function PasswordField({
  label = 'Hasło',
  value,
  onChangeText,
  onSubmit,
  isNew,
  hint,
  autoFocus,
}: {
  label?: string;
  value: string;
  onChangeText: (v: string) => void;
  onSubmit?: () => void;
  /** true = ustawianie hasła (menedżer haseł zaproponuje nowe), false = wpisywanie obecnego. */
  isNew?: boolean;
  hint?: string;
  autoFocus?: boolean;
}) {
  const [visible, setVisible] = useState(false);
  const extra: TextInputProps = isNew ? { autoComplete: 'new-password', textContentType: 'newPassword' } : { autoComplete: 'current-password', textContentType: 'password' };
  return (
    <Field label={label} hint={hint}>
      <View>
        <TextField
          value={value}
          onChangeText={onChangeText}
          onSubmitEditing={onSubmit}
          autoFocus={autoFocus}
          accessibilityLabel={label}
          secureTextEntry={!visible}
          autoCapitalize="none"
          autoCorrect={false}
          spellCheck={false}
          maxLength={200}
          style={styles.passwordInput}
          {...extra}
        />
        <Pressable onPress={() => setVisible((v) => !v)} accessibilityRole="button" accessibilityLabel={visible ? `Ukryj: ${label}` : `Pokaż: ${label}`} hitSlop={6} style={styles.reveal}>
          <Text variant="label" color="muted">
            {visible ? 'Ukryj' : 'Pokaż'}
          </Text>
        </Pressable>
      </View>
    </Field>
  );
}

/** Komunikat formularza: błąd (czytany od razu przez czytnik ekranu), potwierdzenie albo informacja. */
export function FormMessage({ kind = 'error', children }: PropsWithChildren<{ kind?: 'error' | 'ok' | 'info' }>) {
  const theme = useTheme();
  const color = kind === 'error' ? theme.danger : theme.ink;
  return (
    <View role={kind === 'error' ? 'alert' : 'status'} style={[styles.message, { backgroundColor: theme.field, borderColor: kind === 'error' ? theme.danger : theme.border }]}>
      <Text variant="label" style={{ color }}>
        {children}
      </Text>
    </View>
  );
}

export function TextLink({ label, onPress, center }: { label: string; onPress: () => void; center?: boolean }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="link" hitSlop={8} style={({ pressed }) => [{ paddingVertical: 12, marginVertical: -12 }, center && { alignSelf: 'center' }, pressed && { opacity: 0.6 }]}>
      <Text variant="label" style={{ textDecorationLine: 'underline' }}>
        {label}
      </Text>
    </Pressable>
  );
}

/** Pole wyboru z opisem (np. akceptacja regulaminu). */
export function Checkbox({ checked, onChange, label, children }: PropsWithChildren<{ checked: boolean; onChange: (v: boolean) => void; label: string }>) {
  const theme = useTheme();
  return (
    <View style={styles.checkRow}>
      <Pressable
        onPress={() => onChange(!checked)}
        accessibilityRole="checkbox"
        accessibilityState={{ checked }}
        aria-checked={checked}
        accessibilityLabel={label}
        hitSlop={10}
        style={[styles.box, { borderColor: checked ? theme.ink : theme.muted, backgroundColor: checked ? theme.ink : 'transparent' }]}>
        {checked ? <CheckIcon color={theme.onInk} size={13} /> : null}
      </Pressable>
      <View style={styles.checkText}>{children}</View>
    </View>
  );
}

/** Kółko z inicjałami. */
export function Avatar({ user, size = 44 }: { user: Pick<AccountUser, 'name' | 'email'> | null; size?: number }) {
  const theme = useTheme();
  return (
    <View aria-hidden style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: theme.accent, alignItems: 'center', justifyContent: 'center' }}>
      <Text variant="bodySemibold" color="onAccent" style={{ fontSize: Math.round(size * 0.38), lineHeight: Math.round(size * 0.5) }}>
        {initials(user)}
      </Text>
    </View>
  );
}

/** Karta formularza z tytułem i opisem. */
export function FormCard({ title, lead, children }: PropsWithChildren<{ title: string; lead?: ReactNode }>) {
  return (
    <Card style={styles.card}>
      <View style={{ gap: spacing.xs }}>
        <Text variant="screenTitle" accessibilityRole="header" aria-level={2}>
          {title}
        </Text>
        {lead ? (
          <Text variant="label" color="muted">
            {lead}
          </Text>
        ) : null}
      </View>
      {children}
    </Card>
  );
}

/** Ekran zastępczy, gdy serwer kont nie jest podłączony (adres strony otwarty ręcznie). */
export function AccountsOff({ title }: { title: string }) {
  return (
    <Screen footer header={<StackHeader title={title} />}>
      <FormCard title="Konta nie są jeszcze dostępne" lead="Wszystkie narzędzia działają bez logowania, a dane zostają na tym urządzeniu.">
        <PillButton title="Wróć do ekranu głównego" onPress={() => router.replace('/')} />
      </FormCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  field: { gap: spacing.sm },
  passwordInput: { paddingRight: 72 },
  reveal: { position: 'absolute', right: 6, top: 0, bottom: 0, paddingHorizontal: 10, justifyContent: 'center' },
  message: { borderWidth: 1, borderRadius: radius.md, paddingHorizontal: 12, paddingVertical: 10 },
  checkRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  box: { width: 22, height: 22, borderRadius: 6, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  checkText: { flex: 1, minWidth: 0 },
  card: { gap: spacing.lg, paddingVertical: 20 },
});
