import { ReactNode } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  ViewStyle,
} from 'react-native';
import { money, theme } from '@/src/theme';

export function Screen({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  return <View style={[styles.screen, style]}>{children}</View>;
}

export function BrandMark() {
  return (
    <View style={styles.brandRow}>
      <View style={styles.mark}>
        <Text style={styles.markText}>BC</Text>
      </View>
      <View>
        <Text style={styles.brand}>BetterChoice</Text>
        <Text style={styles.tag}>Shop anywhere. Compare everywhere.</Text>
      </View>
    </View>
  );
}

export function Field({
  label,
  value,
  onChangeText,
  placeholder,
  secureTextEntry,
  keyboardType,
  autoCapitalize = 'none',
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  secureTextEntry?: boolean;
  keyboardType?: 'default' | 'email-address' | 'numeric';
  autoCapitalize?: 'none' | 'words';
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#93A79E"
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        autoCorrect={false}
        style={styles.input}
      />
    </View>
  );
}

export const AppInput = Field;

export function Button({
  label,
  onPress,
  loading,
  variant = 'primary',
}: {
  label: string;
  onPress: () => void;
  loading?: boolean;
  variant?: 'primary' | 'ghost' | 'danger';
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={loading}
      style={({ pressed }) => [
        styles.button,
        variant === 'ghost' && styles.ghost,
        variant === 'danger' && styles.danger,
        pressed && styles.pressed,
      ]}>
      {loading ? (
        <ActivityIndicator color={variant === 'primary' ? '#fff' : theme.primary} />
      ) : (
        <Text style={[styles.buttonText, variant !== 'primary' && styles.buttonTextDark]}>{label}</Text>
      )}
    </Pressable>
  );
}

export const AppButton = Button;

export function Notice({ message }: { message: string }) {
  return (
    <View style={styles.notice}>
      <Text style={styles.noticeText}>{message}</Text>
    </View>
  );
}

export function Empty({ title, body }: { title: string; body: string }) {
  return (
    <View style={styles.empty}>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyBody}>{body}</Text>
    </View>
  );
}

export function Loading() {
  return (
    <View style={styles.loading}>
      <ActivityIndicator color={theme.primary} size="large" />
    </View>
  );
}

export const LoadingView = Loading;

export function SectionTitle({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <View style={styles.sectionRow}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {action && onAction ? (
        <Pressable onPress={onAction}>
          <Text style={styles.sectionAction}>{action}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function ProductCard({
  name,
  brand,
  price,
  currency,
  imageUrl,
  meta,
  compact,
  onPress,
}: {
  name: string;
  brand?: string | null;
  price?: number | null;
  currency?: string;
  imageUrl?: string | null;
  meta?: string;
  compact?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={[styles.card, compact && styles.cardCompact]}>
      {imageUrl ? <Image source={{ uri: imageUrl }} style={compact ? styles.imageCompact : styles.image} /> : <View style={compact ? styles.imageCompact : styles.image} />}
      <View style={styles.cardBody}>
        <Text numberOfLines={2} style={styles.cardName}>{name}</Text>
        {brand ? <Text style={styles.cardMeta}>{brand}</Text> : null}
        <Text style={styles.cardPrice}>{money(price, currency)}</Text>
        {meta ? <Text style={styles.cardMeta}>{meta}</Text> : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.bg },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 28 },
  mark: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: theme.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  markText: { color: '#fff', fontWeight: '800', fontSize: 16 },
  brand: { color: theme.ink, fontSize: 22, fontWeight: '800' },
  tag: { color: theme.muted, marginTop: 2 },
  field: { marginBottom: 14 },
  label: { color: theme.ink, fontWeight: '600', marginBottom: 6 },
  input: {
    backgroundColor: theme.card,
    borderWidth: 1,
    borderColor: theme.line,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 14,
    color: theme.ink,
    fontSize: 16,
  },
  button: {
    backgroundColor: theme.primary,
    borderRadius: 14,
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  ghost: { backgroundColor: theme.mint },
  danger: { backgroundColor: '#FDECEC' },
  pressed: { opacity: 0.85 },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  buttonTextDark: { color: theme.primaryDark },
  notice: {
    backgroundColor: '#FDECEC',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  noticeText: { color: theme.danger, fontWeight: '600' },
  empty: {
    backgroundColor: theme.card,
    borderRadius: 18,
    padding: 20,
    borderWidth: 1,
    borderColor: theme.line,
  },
  emptyTitle: { color: theme.ink, fontWeight: '700', fontSize: 16 },
  emptyBody: { color: theme.muted, marginTop: 6, lineHeight: 20 },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 26, marginBottom: 12 },
  sectionTitle: { color: theme.ink, fontSize: 18, fontWeight: '800' },
  sectionAction: { color: theme.primary, fontWeight: '700' },
  card: { backgroundColor: theme.card, borderRadius: 18, borderWidth: 1, borderColor: theme.line, overflow: 'hidden' },
  cardCompact: { width: 210, marginRight: 12 },
  image: { height: 140, backgroundColor: theme.mint },
  imageCompact: { height: 110, backgroundColor: theme.mint },
  cardBody: { padding: 12 },
  cardName: { color: theme.ink, fontWeight: '700', minHeight: 40 },
  cardPrice: { color: theme.gold, fontWeight: '800', fontSize: 18, marginTop: 8 },
  cardMeta: { color: theme.muted, marginTop: 4 },
});
