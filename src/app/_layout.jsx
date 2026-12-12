import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { Provider } from 'react-redux'
import { View, ActivityIndicator } from 'react-native'
import { AuthProvider, useAuth } from '../auth/AuthContext'
import { store } from '../store'
import { colors } from '../theme'

function RootNavigator() {
  const { user, isRestoring } = useAuth()

  if (isRestoring) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.cream }}>
        <ActivityIndicator size="large" color={colors.orange} />
      </View>
    )
  }

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.bg },
        headerTintColor: colors.ink,
        headerTitleStyle: { fontWeight: '800' },
        headerShadowVisible: false,
        contentStyle: { backgroundColor: colors.bg }
      }}
    >
      {/* Logged out: only Login and Register are reachable */}
      <Stack.Protected guard={!user}>
        <Stack.Screen name="login" options={{ headerShown: false }} />
        <Stack.Screen name="register" options={{ title: 'Create account', headerStyle: { backgroundColor: colors.cream } }} />
      </Stack.Protected>

      {/* Logged in: the shop */}
      <Stack.Protected guard={!!user}>
        <Stack.Screen name="index" options={{ title: 'DzTech Store' }} />
        <Stack.Screen name="product/[id]" options={{ title: '' }} />
        <Stack.Screen name="cart" options={{ title: 'My bag' }} />
        <Stack.Screen name="orders" options={{ title: 'My orders' }} />
      </Stack.Protected>
    </Stack>
  )
}

export default function RootLayout() {
  return (
    <Provider store={store}>
      <AuthProvider>
        <StatusBar style="dark" />
        <RootNavigator />
      </AuthProvider>
    </Provider>
  )
}
