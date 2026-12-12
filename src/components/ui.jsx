import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native'
import Feather from '@expo/vector-icons/Feather'
import { colors } from '../theme'

export function PrimaryButton({ title, onPress, loading, disabled, variant = 'dark', icon, style }) {
  const isDisabled = disabled || loading
  const bg = variant === 'orange' ? colors.orange : colors.ink
  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: !!loading }}
      style={({ pressed }) => [styles.button, { backgroundColor: bg, opacity: isDisabled ? 0.6 : pressed ? 0.85 : 1 }, style]}
    >
      {loading
        ? <ActivityIndicator color={colors.white} />
        : <View style={styles.buttonInner}>
            <Text style={styles.buttonText}>{title}</Text>
            {icon && <Feather name={icon} size={17} color={colors.white} />}
          </View>}
    </Pressable>
  )
}

export function TextField({ label, error, style, ...props }) {
  return (
    <View style={[styles.field, style]}>
      {label && <Text style={styles.label}>{label}</Text>}
      <TextInput
        placeholderTextColor={colors.faint}
        style={[styles.input, error && { borderColor: colors.danger }]}
        {...props}
      />
      {error ? <Text style={styles.fieldError}>{error}</Text> : null}
    </View>
  )
}

export function ErrorBanner({ message }) {
  if (!message) return null
  return (
    <View style={styles.banner} accessibilityRole="alert">
      <Feather name="alert-circle" size={16} color={colors.danger} />
      <Text style={styles.bannerText}>{message}</Text>
    </View>
  )
}

// Full-screen loading / error / empty state
export function StateView({ loading, icon = 'wifi-off', title, message, actionLabel, onAction }) {
  return (
    <View style={styles.state}>
      {loading
        ? <ActivityIndicator size="large" color={colors.orange} />
        : <View style={styles.stateIcon}><Feather name={icon} size={26} color={colors.orange} /></View>}
      {title && <Text style={styles.stateTitle}>{title}</Text>}
      {message && <Text style={styles.stateMessage}>{message}</Text>}
      {onAction && <PrimaryButton title={actionLabel} onPress={onAction} style={{ marginTop: 18, paddingHorizontal: 26 }} />}
    </View>
  )
}

export function Eyebrow({ children, style }) {
  return <Text style={[styles.eyebrow, style]}>{children}</Text>
}

const styles = StyleSheet.create({
  button: { minHeight: 50, borderRadius: 8, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18 },
  buttonInner: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  buttonText: { color: colors.white, fontSize: 15, fontWeight: '600' },
  field: { marginBottom: 14 },
  label: { fontSize: 12, fontWeight: '600', color: colors.ink, marginBottom: 6 },
  input: {
    height: 50, borderWidth: 1, borderColor: colors.line, borderRadius: 8, paddingHorizontal: 14,
    backgroundColor: colors.paper, fontSize: 15, color: colors.ink
  },
  fieldError: { color: colors.danger, fontSize: 12, marginTop: 5 },
  banner: {
    flexDirection: 'row', gap: 9, alignItems: 'flex-start', backgroundColor: '#fbe9e5',
    borderRadius: 8, padding: 12, marginBottom: 16
  },
  bannerText: { flex: 1, color: '#9b3a2a', fontSize: 13, lineHeight: 18 },
  state: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 30 },
  stateIcon: {
    width: 64, height: 64, borderRadius: 32, backgroundColor: colors.orangeSoft,
    alignItems: 'center', justifyContent: 'center'
  },
  stateTitle: { fontSize: 18, fontWeight: '800', color: colors.ink, marginTop: 16, textAlign: 'center' },
  stateMessage: { fontSize: 13, color: colors.muted, marginTop: 8, textAlign: 'center', lineHeight: 20, maxWidth: 300 },
  eyebrow: { fontSize: 10, letterSpacing: 1.7, fontWeight: '700', color: '#858a92' }
})
