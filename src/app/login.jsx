import { useState } from 'react'
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native'
import { Link } from 'expo-router'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useAuth } from '../auth/AuthContext'
import { getErrorMessage } from '../api/client'
import { ErrorBanner, Eyebrow, PrimaryButton, TextField } from '../components/ui'
import { colors } from '../theme'

export default function LoginScreen() {
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async () => {
    if (!email.trim() || !password) return setError('Enter your email and password.')
    setError('')
    setLoading(true)
    try {
      await login(email.trim(), password)
      // On success the navigator's guard switches to the shop automatically
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <View style={styles.brandRow}>
            <View style={styles.brandMark}><Text style={styles.brandMarkText}>dz</Text></View>
            <Text style={styles.brand}>dztech<Text style={{ color: colors.orange }}>.</Text></Text>
          </View>

          <Eyebrow style={{ marginTop: 38 }}>WELCOME BACK</Eyebrow>
          <Text style={styles.title}>Good gear.{'\n'}<Text style={{ color: colors.orange }}>Better everyday.</Text></Text>
          <Text style={styles.subtitle}>Log in to browse the collection and check out from your phone.</Text>

          <View style={styles.form}>
            <ErrorBanner message={error} />
            <TextField
              label="Email"
              value={email}
              onChangeText={setEmail}
              placeholder="you@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              textContentType="emailAddress"
              returnKeyType="next"
            />
            <TextField
              label="Password"
              value={password}
              onChangeText={setPassword}
              placeholder="Your password"
              secureTextEntry
              autoComplete="current-password"
              textContentType="password"
              returnKeyType="go"
              onSubmitEditing={submit}
            />
            <PrimaryButton title="Log in" icon="arrow-right" onPress={submit} loading={loading} style={{ marginTop: 6 }} />
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>New to DzTech? </Text>
            <Link href="/register" style={styles.link}>Create an account</Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.cream },
  container: { flexGrow: 1, padding: 24, paddingTop: 30 },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  brandMark: { width: 36, height: 36, borderRadius: 11, backgroundColor: colors.orange, alignItems: 'center', justifyContent: 'center' },
  brandMarkText: { color: colors.white, fontWeight: '800', fontSize: 14 },
  brand: { fontSize: 22, fontWeight: '800', color: colors.ink, letterSpacing: -1 },
  title: { fontSize: 38, lineHeight: 44, fontWeight: '800', color: colors.ink, letterSpacing: -1.6, marginTop: 12 },
  subtitle: { fontSize: 14, lineHeight: 22, color: '#737987', marginTop: 12 },
  form: { marginTop: 30 },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 'auto', paddingTop: 28 },
  footerText: { color: colors.muted, fontSize: 14 },
  link: { color: colors.orange, fontWeight: '700', fontSize: 14 }
})
