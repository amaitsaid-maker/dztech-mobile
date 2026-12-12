import Constants from 'expo-constants'
import { Platform } from 'react-native'

const API_PORT = 5000

// Resolution order for the backend URL:
// 1. EXPO_PUBLIC_API_URL from .env (e.g. http://192.168.1.20:5000/api)
// 2. The LAN IP of the computer running `expo start` (Expo Go on a real phone:
//    the backend runs on that same computer, so we reuse its IP with port 5000)
// 3. Emulator fallbacks
function resolveApiUrl() {
  const fromEnv = process.env.EXPO_PUBLIC_API_URL
  if (fromEnv) return fromEnv.replace(/\/+$/, '')

  const hostUri = Constants.expoConfig?.hostUri // e.g. "192.168.1.20:8081"
  const host = hostUri?.split(':')[0]
  if (host) return `http://${host}:${API_PORT}/api`

  return Platform.OS === 'android'
    ? `http://10.0.2.2:${API_PORT}/api` // Android emulator -> host machine
    : `http://localhost:${API_PORT}/api`
}

export const API_URL = resolveApiUrl()
