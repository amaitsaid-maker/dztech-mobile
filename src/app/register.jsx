import { useState } from 'react'
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text } from 'react-native'
import { useAuth } from '../auth/AuthContext'
import { getErrorMessage } from '../api/client'
import { ErrorBanner, PrimaryButton, TextField } from '../components/ui'
import { colors } from '../theme'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function RegisterScreen() {
  const { register } = useAuth()
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [fieldErrors, setFieldErrors] = useState({})
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const set = key => value => setForm(f => ({ ...f, [key]: value }))

  // Same rules as the backend, checked first to avoid a round trip
  const validate = () => {
    const e = {}
    if (!form.name.trim()) e.name = 'Name is required'
    if (!EMAIL_RE.test(form.email.trim())) e.email = 'Enter a valid email'
    if (form.password.length < 8) e.password = 'At least 8 characters'
    else if (form.password.length > 72) e.password = 'At most 72 characters'
    if (form.confirm !== form.password) e.confirm = 'Passwords do not match'
    setFieldErrors(e)
    return Object.keys(e).length === 0
  }

  const submit = async () => {
    setError('')
    if (!validate()) return
    setLoading(true)
    try {
      await register(form.name.trim(), form.email.trim(), form.password)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.cream }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.subtitle}>One account for the DzTech shop. Your orders will be linked to it.</Text>
        <ErrorBanner message={error} />
        <TextField label="Full name" value={form.name} onChangeText={set('name')} placeholder="Mehdi B." autoComplete="name" error={fieldErrors.name} />
        <TextField
          label="Email" value={form.email} onChangeText={set('email')} placeholder="you@example.com"
          keyboardType="email-address" autoCapitalize="none" autoComplete="email" error={fieldErrors.email}
        />
        <TextField
          label="Password" value={form.password} onChangeText={set('password')} placeholder="8 characters minimum"
          secureTextEntry autoComplete="new-password" textContentType="newPassword" error={fieldErrors.password}
        />
        <TextField
          label="Confirm password" value={form.confirm} onChangeText={set('confirm')} placeholder="Repeat your password"
          secureTextEntry autoComplete="new-password" error={fieldErrors.confirm} onSubmitEditing={submit}
        />
        <PrimaryButton title="Create account" icon="arrow-right" onPress={submit} loading={loading} variant="orange" style={{ marginTop: 6 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  container: { padding: 24, paddingTop: 8 },
  subtitle: { fontSize: 14, lineHeight: 22, color: '#737987', marginBottom: 22 }
})
