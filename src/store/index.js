import { configureStore, createSlice } from '@reduxjs/toolkit'

// Same cart slice as the web app (dztech-store/src/store.js), reused as-is
const cartSlice = createSlice({
  name: 'cart',
  initialState: { items: [] },
  reducers: {
    addToCart: (state, action) => {
      const product = action.payload
      const existingItem = state.items.find(item => item.id === product.id)
      if (existingItem) {
        existingItem.quantity += 1
      } else {
        state.items.push({ ...product, quantity: 1 })
      }
    },
    removeFromCart: (state, action) => {
      state.items = state.items.filter(item => item.id !== action.payload)
    },
    increaseQuantity: (state, action) => {
      const item = state.items.find(item => item.id === action.payload)
      if (item) item.quantity += 1
    },
    decreaseQuantity: (state, action) => {
      const item = state.items.find(item => item.id === action.payload)
      if (item && item.quantity > 1) item.quantity -= 1
    },
    clearCart: state => {
      state.items = []
    }
  }
})

export const { addToCart, removeFromCart, increaseQuantity, decreaseQuantity, clearCart } = cartSlice.actions

export const store = configureStore({
  reducer: { cart: cartSlice.reducer }
})

export const selectCartItems = state => state.cart.items
export const selectCartCount = state => state.cart.items.reduce((sum, i) => sum + i.quantity, 0)
export const selectCartTotal = state => state.cart.items.reduce((sum, i) => sum + i.price * i.quantity, 0)
