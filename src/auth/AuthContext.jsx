import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { Platform } from 'react-native'
import * as SecureStore from 'expo-secure-store'
import { authApi, configureAuth } from '../api/client'

const TOKEN_KEY = 'dztech_jwt'

// Android/iOS: encrypted keystore. Web (expo start --web, testing only): localStorage.
const tokenStorage = Platform.OS === 'web'
  ? {
      get: async () => globalThis.localStorage?.getItem(TOKEN_KEY) ?? null,
      set: async v => globalThis.localStorage?.setItem(TOKEN_KEY, v),
      remove: async () => globalThis.localStorage?.removeItem(TOKEN_KEY)
    }
  : {
      get: () => SecureStore.getItemAsync(TOKEN_KEY),
      set: v => SecureStore.setItemAsync(TOKEN_KEY, v),
      remove: () => SecureStore.deleteItemAsync(TOKEN_KEY)
    }
const AuthContext = createContext(null)

// JWT is kept in the device's encrypted keystore (expo-secure-store), not plain storage
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(null)
  const [isRestoring, setIsRestoring] = useState(true)
  const tokenRef = useRef(null)

  const applySession = useCallback(async (newToken, newUser) => {
    tokenRef.current = newToken
    setToken(newToken)
    setUser(newUser)
    if (newToken) await tokenStorage.set(newToken)
    else await tokenStorage.remove()
  }, [])

  const logout = useCallback(() => applySession(null, null), [applySession])

  useEffect(() => {
    configureAuth({ tokenGetter: () => tokenRef.current, unauthorizedHandler: logout })
  }, [logout])

  // On launch: reuse a saved token if the backend still accepts it
  useEffect(() => {
    (async () => {
      try {
        const saved = await tokenStorage.get()
        if (saved) {
          tokenRef.current = saved
          const me = await authApi.me()
          setToken(saved)
          setUser(me)
        }
      } catch {
        tokenRef.current = null
        await tokenStorage.remove().catch(() => {})
      } finally {
        setIsRestoring(false)
      }
    })()
  }, [])

  const login = useCallback(async (email, password) => {
    const data = await authApi.login(email, password)
    await applySession(data.token, data.user)
  }, [applySession])

  const register = useCallback(async (name, email, password) => {
    const data = await authApi.register(name, email, password)
    await applySession(data.token, data.user)
  }, [applySession])

  const value = useMemo(
    () => ({ user, token, isRestoring, login, register, logout }),
    [user, token, isRestoring, login, register, logout]
  )
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
