import { FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native'
import { useRouter } from 'expo-router'
import { orderApi, getErrorMessage } from '../api/client'
import { useApi } from '../api/useApi'
import { StateView } from '../components/ui'
import { colors, money } from '../theme'

// Extra feature: order history from the protected GET /api/orders/mine
export default function OrdersScreen() {
  const router = useRouter()
  const { data, error: apiError, loading, refreshing, reload, refresh } = useApi(() => orderApi.mine(), [])
  const orders = data ?? []
  const error = apiError ? getErrorMessage(apiError) : ''

  if (loading) return <StateView loading title="Loading your orders..." />
  if (error) return <StateView title="Can't load your orders" message={error} actionLabel="Try again" onAction={reload} />
  if (orders.length === 0) {
    return <StateView icon="package" title="No orders yet" message="Orders you place from the cart will appear here." actionLabel="Browse products" onAction={() => router.back()} />
  }

  return (
    <FlatList
      data={orders}
      keyExtractor={o => o._id}
      contentContainerStyle={{ padding: 16, gap: 12 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.orange} colors={[colors.orange]} />}
      renderItem={({ item }) => (
        <View style={styles.card}>
          <View style={styles.row}>
            <Text style={styles.ref}>#{item._id.slice(-6).toUpperCase()}</Text>
            <Text style={styles.status}>{item.status}</Text>
          </View>
          {item.createdAt ? <Text style={styles.date}>{new Date(item.createdAt).toLocaleString()}</Text> : <View style={{ height: 10 }} />}
          {item.items.map(i => (
            <Text key={i.productId} style={styles.line} numberOfLines={1}>{i.quantity} × {i.name}</Text>
          ))}
          <View style={[styles.row, styles.totalRow]}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.total}>{money(item.total)}</Text>
          </View>
        </View>
      )}
    />
  )
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.line, borderRadius: 10, padding: 16 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  ref: { fontSize: 15, fontWeight: '800', color: colors.ink },
  status: {
    fontSize: 11, fontWeight: '700', color: colors.orangeDark, backgroundColor: colors.orangeSoft,
    paddingHorizontal: 8, paddingVertical: 3, borderRadius: 4, overflow: 'hidden', textTransform: 'uppercase'
  },
  date: { fontSize: 12, color: colors.muted, marginTop: 4, marginBottom: 10 },
  line: { fontSize: 13, color: colors.ink, marginTop: 3 },
  totalRow: { marginTop: 12, paddingTop: 10, borderTopWidth: 1, borderTopColor: colors.line },
  totalLabel: { fontSize: 13, color: colors.muted },
  total: { fontSize: 16, fontWeight: '800', color: colors.ink }
})
