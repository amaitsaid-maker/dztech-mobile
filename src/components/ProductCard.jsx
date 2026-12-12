import { memo } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { Image } from 'expo-image'
import Feather from '@expo/vector-icons/Feather'
import { colors, money } from '../theme'

function ProductCard({ product, onPress, onAdd }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${product.name}, ${money(product.price)}`}
      style={({ pressed }) => [styles.card, pressed && { opacity: 0.9 }]}
    >
      <View style={styles.imageWrap}>
        <Image source={{ uri: product.image }} style={styles.image} contentFit="cover" transition={200} />
        {!!product.label && <Text style={styles.label}>{product.label}</Text>}
      </View>
      <View style={styles.info}>
        <View style={styles.meta}>
          <Text style={styles.category}>{product.category}</Text>
          <View style={styles.rating}>
            <Feather name="star" size={11} color={colors.star} />
            <Text style={styles.ratingText}>{product.rating}</Text>
          </View>
        </View>
        <Text style={styles.name} numberOfLines={2}>{product.name}</Text>
        <View style={styles.bottom}>
          <View style={{ flexShrink: 1 }}>
            <Text style={styles.price}>{money(product.price)}</Text>
            {product.oldPrice ? <Text style={styles.oldPrice}>{money(product.oldPrice)}</Text> : null}
          </View>
          <Pressable
            onPress={onAdd}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={`Add ${product.name} to cart`}
            style={({ pressed }) => [styles.add, pressed && { backgroundColor: colors.orange }]}
          >
            {({ pressed }) => <Feather name="plus" size={18} color={pressed ? colors.white : colors.orangeDark} />}
          </Pressable>
        </View>
      </View>
    </Pressable>
  )
}

export default memo(ProductCard)

const styles = StyleSheet.create({
  card: { flex: 1, backgroundColor: colors.paper, borderWidth: 1, borderColor: '#eee9e1', borderRadius: 10, overflow: 'hidden' },
  imageWrap: { height: 150, backgroundColor: '#f0ede7' },
  image: { width: '100%', height: '100%' },
  label: {
    position: 'absolute', left: 8, top: 8, backgroundColor: colors.paper, color: colors.ink,
    paddingHorizontal: 7, paddingVertical: 4, borderRadius: 4, fontSize: 10, fontWeight: '700', overflow: 'hidden'
  },
  info: { padding: 11 },
  meta: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  category: { fontSize: 10, color: '#8c9097' },
  rating: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  ratingText: { fontSize: 10, color: colors.star, fontWeight: '600' },
  name: { fontSize: 13, fontWeight: '700', color: colors.ink, marginTop: 8, marginBottom: 12, minHeight: 34, letterSpacing: -0.2 },
  bottom: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 6 },
  price: { fontSize: 13, fontWeight: '700', color: colors.ink },
  oldPrice: { fontSize: 10, color: colors.faint, textDecorationLine: 'line-through', marginTop: 2 },
  add: { width: 34, height: 34, borderRadius: 7, backgroundColor: colors.orangeSoft, alignItems: 'center', justifyContent: 'center' }
})
