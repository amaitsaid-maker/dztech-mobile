import { useState } from 'react'
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { useRouter } from 'expo-router'
import { Image } from 'expo-image'
import { useDispatch, useSelector } from 'react-redux'
import Feather from '@expo/vector-icons/Feather'
import { useAuth } from '../auth/AuthContext'
import { orderApi, getErrorMessage } from '../api/client'
import { clearCart, decreaseQuantity, increaseQuantity, removeFromCart, selectCartCount, selectCartItems, selectCartTotal } from '../store'
import { ErrorBanner, Eyebrow, PrimaryButton, StateView, TextField } from '../components/ui'
import { colors, money } from '../theme'

export default function CartScreen() {
  const router = useRouter()
  const dispatch = useDispatch()
  const { user } = useAuth()
  const items = useSelector(selectCartItems)
  const count = useSelector(selectCartCount)
  const total = useSelector(selectCartTotal)

  const [checkingOut, setCheckingOut] = useState(false)
  const [customer, setCustomer] = useState({ name: user?.name ?? '', phone: '', address: '' })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  if (items.length === 0) {
    return (
      <StateView
        icon="shopping-bag"
        title="Your bag is taking a break."
        message="Add something useful and it will show up here."
        actionLabel="Explore products"
        onAction={() => router.back()}
      />
    )
  }

  const placeOrder = async () => {
    const name = customer.name.trim(), phone = customer.phone.trim(), address = customer.address.trim()
    if (!name || !phone || !address) return setError('Name, phone and address are required.')
    setError('')
    setSubmitting(true)
    try {
      // Protected route: the JWT is attached by the axios interceptor.
      // The server recomputes prices and total from MongoDB.
      const order = await orderApi.create({ name, phone, address }, items)
      dispatch(clearCart())
      setCheckingOut(false)
      Alert.alert(
        'Order placed',
        `Order #${order._id.slice(-6).toUpperCase()} - ${money(order.total)}\nStatus: ${order.status}`,
        [{ text: 'View my orders', onPress: () => router.replace('/orders') }, { text: 'OK', onPress: () => router.back() }]
      )
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Eyebrow>YOUR SELECTION</Eyebrow>
        <Text style={styles.heading}>{count} item{count > 1 ? 's' : ''} in your bag</Text>

        {items.map(item => (
          <View style={styles.item} key={item.id}>
            <Pressable onPress={() => router.push({ pathname: '/product/[id]', params: { id: item.id } })}>
              <Image source={{ uri: item.image }} style={styles.thumb} contentFit="cover" />
            </Pressable>
            <View style={{ flex: 1 }}>
              <Text style={styles.itemName} numberOfLines={2}>{item.name}</Text>
              <Text style={styles.itemPrice}>{money(item.price)}</Text>
              <View style={styles.qtyRow}>
                <View style={styles.qty}>
                  <QtyButton icon="minus" label="Decrease quantity" disabled={item.quantity <= 1} onPress={() => dispatch(decreaseQuantity(item.id))} />
                  <Text style={styles.qtyText}>{item.quantity}</Text>
                  <QtyButton icon="plus" label="Increase quantity" disabled={item.quantity >= 99} onPress={() => dispatch(increaseQuantity(item.id))} />
                </View>
                <Pressable onPress={() => dispatch(removeFromCart(item.id))} hitSlop={8} style={styles.remove} accessibilityLabel={`Remove ${item.name}`}>
                  <Feather name="trash-2" size={14} color="#a1a3a8" />
                  <Text style={styles.removeText}>Remove</Text>
                </Pressable>
              </View>
            </View>
          </View>
        ))}

        <View style={styles.summary}>
          <View style={styles.summaryLine}>
            <Text style={styles.summaryLabel}>Subtotal</Text>
            <Text style={styles.summaryTotal}>{money(total)}</Text>
          </View>
          <Text style={styles.note}>Delivery costs are not included. Final prices are confirmed by the server.</Text>
        </View>

        {checkingOut ? (
          <View style={styles.checkout}>
            <Text style={styles.checkoutTitle}>Delivery details</Text>
            <ErrorBanner message={error} />
            <TextField label="Full name" value={customer.name} onChangeText={v => setCustomer(c => ({ ...c, name: v }))} maxLength={100} />
            <TextField label="Phone" value={customer.phone} onChangeText={v => setCustomer(c => ({ ...c, phone: v }))} keyboardType="phone-pad" placeholder="05 55 12 34 56" maxLength={30} />
            <TextField
              label="Address" value={customer.address} onChangeText={v => setCustomer(c => ({ ...c, address: v }))}
              placeholder="Street, city, wilaya" maxLength={300}
            />
            <PrimaryButton title={`Place order · ${money(total)}`} onPress={placeOrder} loading={submitting} variant="orange" />
            <Pressable onPress={() => { setCheckingOut(false); setError('') }} style={styles.secondary}>
              <Text style={styles.secondaryText}>Cancel</Text>
            </Pressable>
          </View>
        ) : (
          <>
            <PrimaryButton title="Continue to checkout" icon="arrow-up-right" onPress={() => setCheckingOut(true)} />
            <Pressable
              onPress={() => Alert.alert('Clear bag', 'Remove all items?', [{ text: 'Cancel', style: 'cancel' }, { text: 'Clear', style: 'destructive', onPress: () => dispatch(clearCart()) }])}
              style={styles.secondary}
            >
              <Text style={styles.secondaryText}>Clear bag</Text>
            </Pressable>
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

function QtyButton({ icon, label, onPress, disabled }) {
  return (
    <Pressable onPress={onPress} disabled={disabled} hitSlop={8} accessibilityLabel={label} style={{ padding: 4, opacity: disabled ? 0.35 : 1 }}>
      <Feather name={icon} size={14} color="#7b818b" />
    </Pressable>
  )
}

const styles = StyleSheet.create({
  container: { padding: 20, paddingBottom: 40 },
  heading: { fontSize: 24, fontWeight: '800', color: colors.ink, letterSpacing: -1, marginTop: 8, marginBottom: 6 },
  item: { flexDirection: 'row', gap: 14, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: colors.line },
  thumb: { width: 84, height: 84, borderRadius: 7, backgroundColor: '#f0ede7' },
  itemName: { fontSize: 14, fontWeight: '700', color: colors.ink, lineHeight: 19 },
  itemPrice: { fontSize: 13, fontWeight: '600', color: colors.ink, marginTop: 5 },
  qtyRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 },
  qty: { flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, borderColor: colors.line, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 3 },
  qtyText: { fontSize: 13, fontWeight: '600', minWidth: 16, textAlign: 'center', color: colors.ink },
  remove: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  removeText: { fontSize: 12, color: '#a1a3a8' },
  summary: { paddingVertical: 18 },
  summaryLine: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  summaryLabel: { fontSize: 15, color: colors.ink },
  summaryTotal: { fontSize: 20, fontWeight: '800', color: colors.ink },
  note: { fontSize: 11, color: '#999da4', marginTop: 8 },
  checkout: { backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.line, borderRadius: 10, padding: 16 },
  checkoutTitle: { fontSize: 16, fontWeight: '800', color: colors.ink, marginBottom: 14 },
  secondary: { alignSelf: 'center', padding: 14 },
  secondaryText: { color: '#8e9299', fontSize: 13, textDecorationLine: 'underline' }
})
