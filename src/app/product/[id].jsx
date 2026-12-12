import { ScrollView, StyleSheet, Text, View } from 'react-native'
import { Stack, useLocalSearchParams, useRouter } from 'expo-router'
import { Image } from 'expo-image'
import { useDispatch, useSelector } from 'react-redux'
import { SafeAreaView } from 'react-native-safe-area-context'
import Feather from '@expo/vector-icons/Feather'
import { productApi, getErrorMessage } from '../../api/client'
import { useApi } from '../../api/useApi'
import { addToCart } from '../../store'
import CartButton from '../../components/CartButton'
import { Eyebrow, PrimaryButton, StateView } from '../../components/ui'
import { colors, money } from '../../theme'

export default function ProductDetailsScreen() {
  const { id } = useLocalSearchParams()
  const router = useRouter()
  const dispatch = useDispatch()
  const inCart = useSelector(s => s.cart.items.find(i => i.id === Number(id))?.quantity ?? 0)

  // Always fetched fresh from GET /api/products/:id (latest price from MongoDB)
  const { data: product, error: apiError, loading, reload } = useApi(() => productApi.get(id), [id])
  const notFound = apiError?.response?.status === 404
  const error = apiError && !notFound ? getErrorMessage(apiError) : ''

  const headerOptions = <Stack.Screen options={{ headerRight: () => <CartButton /> }} />

  if (loading) return <>{headerOptions}<StateView loading title="Loading product..." /></>
  if (notFound) return <>{headerOptions}<StateView icon="slash" title="Product not found" message="It may have been removed from the store." actionLabel="Back to products" onAction={() => router.back()} /></>
  if (error) return <>{headerOptions}<StateView title="Can't load this product" message={error} actionLabel="Try again" onAction={reload} /></>

  const discount = product.oldPrice ? Math.round((1 - product.price / product.oldPrice) * 100) : 0

  return (
    <View style={{ flex: 1 }}>
      {headerOptions}
      <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
        <View style={styles.imageWrap}>
          <Image source={{ uri: product.image }} style={styles.image} contentFit="cover" transition={250} />
          {!!product.label && <Text style={styles.label}>{product.label}</Text>}
        </View>

        <View style={styles.body}>
          <View style={styles.metaRow}>
            <Eyebrow>{product.category.toUpperCase()}</Eyebrow>
            <View style={styles.rating}>
              <Feather name="star" size={14} color={colors.star} />
              <Text style={styles.ratingText}>{product.rating} / 5</Text>
            </View>
          </View>

          <Text style={styles.name}>{product.name}</Text>

          <View style={styles.priceRow}>
            <Text style={styles.price}>{money(product.price)}</Text>
            {product.oldPrice ? <Text style={styles.oldPrice}>{money(product.oldPrice)}</Text> : null}
            {discount > 0 && <Text style={styles.discount}>-{discount}%</Text>}
          </View>

          <View style={styles.perks}>
            <Perk icon="truck" title="Simple shopping" text="No fuss, just good gear" />
            <Perk icon="shield" title="Picked with care" text="Useful tech essentials" />
            <Perk icon="hash" title="Reference" text={`DZ-${String(product.id).padStart(3, '0')}`} />
          </View>
        </View>
      </ScrollView>

      <SafeAreaView edges={['bottom']} style={styles.bar}>
        <View style={{ flex: 1 }}>
          <Text style={styles.barLabel}>{inCart > 0 ? `${inCart} in your bag` : 'Total'}</Text>
          <Text style={styles.barPrice}>{money(product.price)}</Text>
        </View>
        <PrimaryButton
          title="Add to bag"
          icon="shopping-bag"
          variant="orange"
          onPress={() => dispatch(addToCart(product))}
          style={{ flex: 1.3 }}
        />
      </SafeAreaView>
    </View>
  )
}

function Perk({ icon, title, text }) {
  return (
    <View style={styles.perk}>
      <View style={styles.perkIcon}><Feather name={icon} size={17} color={colors.orange} /></View>
      <View>
        <Text style={styles.perkTitle}>{title}</Text>
        <Text style={styles.perkText}>{text}</Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  imageWrap: { height: 320, backgroundColor: '#f0ede7' },
  image: { width: '100%', height: '100%' },
  label: {
    position: 'absolute', left: 16, top: 16, backgroundColor: colors.paper, color: colors.ink,
    paddingHorizontal: 10, paddingVertical: 6, borderRadius: 4, fontSize: 11, fontWeight: '700', overflow: 'hidden'
  },
  body: { padding: 20 },
  metaRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rating: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  ratingText: { color: colors.star, fontWeight: '700', fontSize: 13 },
  name: { fontSize: 28, lineHeight: 34, fontWeight: '800', color: colors.ink, letterSpacing: -1, marginTop: 10 },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 10, marginTop: 14, flexWrap: 'wrap' },
  price: { fontSize: 22, fontWeight: '800', color: colors.ink },
  oldPrice: { fontSize: 15, color: colors.faint, textDecorationLine: 'line-through' },
  discount: { fontSize: 12, fontWeight: '700', color: colors.orangeDark, backgroundColor: colors.orangeSoft, paddingHorizontal: 7, paddingVertical: 3, borderRadius: 4, overflow: 'hidden' },
  perks: { marginTop: 26, gap: 14, borderTopWidth: 1, borderTopColor: colors.line, paddingTop: 20 },
  perk: { flexDirection: 'row', alignItems: 'center', gap: 13 },
  perkIcon: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#f6eee4', alignItems: 'center', justifyContent: 'center' },
  perkTitle: { fontSize: 13, fontWeight: '700', color: colors.ink },
  perkText: { fontSize: 12, color: '#8a8e95', marginTop: 2 },
  bar: {
    flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 20, paddingTop: 12, paddingBottom: 12,
    borderTopWidth: 1, borderTopColor: colors.line, backgroundColor: colors.paper
  },
  barLabel: { fontSize: 11, color: colors.muted },
  barPrice: { fontSize: 17, fontWeight: '800', color: colors.ink, marginTop: 2 }
})
