import { Pressable, StyleSheet, Text, View } from 'react-native'
import { useRouter } from 'expo-router'
import { useSelector } from 'react-redux'
import Feather from '@expo/vector-icons/Feather'
import { selectCartCount } from '../store'
import { colors } from '../theme'

export default function CartButton() {
  const router = useRouter()
  const count = useSelector(selectCartCount)
  return (
    <Pressable
      onPress={() => router.push('/cart')}
      hitSlop={10}
      accessibilityRole="button"
      accessibilityLabel={`Open cart, ${count} items`}
      style={styles.btn}
    >
      <Feather name="shopping-bag" size={22} color={colors.ink} />
      {count > 0 && (
        <View style={styles.badge}><Text style={styles.badgeText}>{count > 99 ? '99+' : count}</Text></View>
      )}
    </Pressable>
  )
}

const styles = StyleSheet.create({
  btn: { padding: 4 },
  badge: {
    position: 'absolute', top: -4, right: -6, minWidth: 19, height: 19, borderRadius: 10, paddingHorizontal: 4,
    backgroundColor: colors.orange, alignItems: 'center', justifyContent: 'center'
  },
  badgeText: { color: colors.white, fontSize: 10, fontWeight: '700' }
})
