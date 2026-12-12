import { useCallback, useEffect, useState } from 'react'
import { Alert, FlatList, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native'
import { Stack, useRouter } from 'expo-router'
import { useDispatch } from 'react-redux'
import Feather from '@expo/vector-icons/Feather'
import { productApi, getErrorMessage } from '../api/client'
import { useApi } from '../api/useApi'
import { useAuth } from '../auth/AuthContext'
import { addToCart } from '../store'
import ProductCard from '../components/ProductCard'
import CartButton from '../components/CartButton'
import { Eyebrow, StateView } from '../components/ui'
import { colors } from '../theme'

const CATEGORIES = ['All products', 'Audio', 'Accessories', 'Workspace']

export default function ProductsScreen() {
  const router = useRouter()
  const dispatch = useDispatch()
  const { user, logout } = useAuth()

  const [category, setCategory] = useState('All products')
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')

  // Wait 350 ms after the last keystroke before querying the API
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search.trim()), 350)
    return () => clearTimeout(t)
  }, [search])

  // Filtering is done by the backend: GET /api/products?category=...&search=...
  const { data, error: apiError, loading, refreshing, reload, refresh } = useApi(
    () => productApi.list({ category: category === 'All products' ? undefined : category, search: debouncedSearch }),
    [category, debouncedSearch]
  )
  const products = data ?? []
  const error = apiError ? getErrorMessage(apiError) : ''

  const confirmLogout = () =>
    Alert.alert('Log out', 'Do you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: logout }
    ])

  const handleAdd = useCallback(product => {
    dispatch(addToCart(product))
  }, [dispatch])

  const header = (
    <View>
      <View style={styles.hello}>
        <View style={{ flex: 1 }}>
          <Eyebrow>THE COLLECTION / 01</Eyebrow>
          <Text style={styles.title}>Hi {user?.name?.split(' ')[0]}, find your next <Text style={{ color: colors.orange }}>favourite.</Text></Text>
        </View>
      </View>

      <View style={styles.searchBox}>
        <Feather name="search" size={17} color="#9699a0" />
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Find a product..."
          placeholderTextColor="#a4a6ab"
          style={styles.searchInput}
          returnKeyType="search"
          autoCorrect={false}
          accessibilityLabel="Search products"
        />
        {!!search && (
          <Pressable onPress={() => setSearch('')} hitSlop={10} accessibilityLabel="Clear search">
            <Feather name="x" size={17} color="#888" />
          </Pressable>
        )}
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabs}>
        {CATEGORIES.map(c => {
          const selected = c === category
          return (
            <Pressable
              key={c}
              onPress={() => setCategory(c)}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              style={[styles.tab, selected && styles.tabSelected]}
            >
              <Text style={[styles.tabText, selected && { color: colors.white }]}>{c}</Text>
            </Pressable>
          )
        })}
      </ScrollView>

      {!loading && !error && (
        <Text style={styles.count}>SHOWING <Text style={{ color: colors.ink, fontWeight: '700' }}>{String(products.length).padStart(2, '0')}</Text> ITEMS</Text>
      )}
    </View>
  )

  let body
  if (loading) {
    body = <StateView loading title="Loading products..." />
  } else if (error) {
    body = <StateView icon="wifi-off" title="Can't load products" message={error} actionLabel="Try again" onAction={reload} />
  } else if (products.length === 0) {
    body = (
      <StateView
        icon="search" title="No gear found" message="Try another search or category."
        actionLabel="Reset filters" onAction={() => { setSearch(''); setCategory('All products') }}
      />
    )
  }

  return (
    <View style={{ flex: 1 }}>
      <Stack.Screen
        options={{
          headerLeft: () => (
            <Pressable onPress={confirmLogout} hitSlop={10} accessibilityLabel="Log out" style={{ paddingRight: 8 }}>
              <Feather name="log-out" size={20} color={colors.ink} />
            </Pressable>
          ),
          headerRight: () => (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 20 }}>
              <Pressable onPress={() => router.push('/orders')} hitSlop={10} accessibilityLabel="My orders">
                <Feather name="package" size={21} color={colors.ink} />
              </Pressable>
              <CartButton />
            </View>
          )
        }}
      />
      <FlatList
        data={body ? [] : products}
        keyExtractor={item => String(item.id)}
        numColumns={2}
        columnWrapperStyle={{ gap: 12 }}
        contentContainerStyle={styles.list}
        ListHeaderComponent={header}
        ListEmptyComponent={body ? <View style={{ minHeight: 360 }}>{body}</View> : null}
        renderItem={({ item }) => (
          <View style={{ flex: 1, maxWidth: '50%' }}>
            <ProductCard
              product={item}
              onPress={() => router.push({ pathname: '/product/[id]', params: { id: item.id } })}
              onAdd={() => handleAdd(item)}
            />
          </View>
        )}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.orange} colors={[colors.orange]} />}
        keyboardShouldPersistTaps="handled"
      />
    </View>
  )
}

const styles = StyleSheet.create({
  list: { padding: 16, paddingBottom: 40 },
  hello: { flexDirection: 'row', alignItems: 'flex-end', marginBottom: 16 },
  title: { fontSize: 26, lineHeight: 32, fontWeight: '800', color: colors.ink, letterSpacing: -1, marginTop: 8 },
  searchBox: {
    height: 46, flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, borderColor: '#e5e0d8',
    borderRadius: 8, paddingHorizontal: 12, backgroundColor: colors.paper
  },
  searchInput: { flex: 1, fontSize: 14, color: colors.ink, height: '100%' },
  tabs: { gap: 6, paddingVertical: 14 },
  tab: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 6, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.paper },
  tabSelected: { backgroundColor: colors.ink, borderColor: colors.ink },
  tabText: { fontSize: 12, color: '#6c7280', fontWeight: '600' },
  count: { fontSize: 10, letterSpacing: 1.4, color: '#92959b', marginBottom: 12 }
})
