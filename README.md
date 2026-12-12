# DzTech Store — Mobile (TP5)

**Student:** Mehdi _[last name]_ — ENSTA, SS/IA, WAMD module (Dr. S. Senhadji)

## Description

The mobile version of the DzTech Store e-commerce app from TP2–TP4, built with React Native and Expo.
It uses **the same Node.js/Express backend and MongoDB database** as the web app. Products are loaded
live from MongoDB through the REST API. Users register and log in with JWT authentication, browse and
filter the catalogue, open a product's details, manage a cart and place orders.

## Technologies

| | |
|---|---|
| React Native 0.88 + Expo SDK 58 | Mobile app, run on Android with Expo Go |
| Expo Router (Stack) | Navigation and auth-protected screens (`Stack.Protected`) |
| Axios | HTTP client with a JWT interceptor |
| Redux Toolkit | Cart state (same cart slice as the web app) |
| expo-secure-store | Stores the JWT in the Android keystore |
| expo-image, @expo/vector-icons | Images and Feather icons |
| Node.js, Express, MongoDB/Mongoose, bcryptjs, jsonwebtoken | Existing backend (`../dztech-backend/dztech-backend`) |

## API used

The existing DzTech REST API (`http://<PC-IP>:5000/api`):

| Method | Endpoint | Used by |
|---|---|---|
| POST | `/auth/register` | Registration screen |
| POST | `/auth/login` | Login screen |
| GET | `/auth/me` 🔒 | Restoring the session at startup |
| GET | `/products?category=&search=` | Products screen (filtering is done by the server) |
| GET | `/products/:id` | Product details screen |
| POST | `/orders` 🔒 | Cart → checkout |
| GET | `/orders/mine` 🔒 | My orders screen |

🔒 = sends `Authorization: Bearer <JWT>`; the Axios interceptor in `src/api/client.js` adds it automatically.

## Main features

- **Login / Registration** with client-side validation that matches the server rules, and the server's error messages shown inline.
- **Session persistence:** the JWT is kept in secure storage and checked with `/auth/me` at launch. An expired token (401) logs the user out automatically.
- **Protected navigation:** logged-out users can only reach Login and Register.
- **Product list:** 2-column grid, server-side category filter and debounced search, pull-to-refresh and item count.
- **Product details:** fetched fresh from `/products/:id`, with discount, rating and an "Add to bag" bar.
- **Cart:** change quantities, remove items, clear the bag, see the subtotal, and check out with delivery details (the server recomputes prices).
- **My orders:** order history from the protected `/orders/mine` route (extra feature).
- **Loading and error states on every screen:** spinners, "Can't reach the server at …" with a Retry button, timeouts, 404 "Product not found", and empty states.

## Project structure

```
dztech-mobile/
├── src/
│   ├── app/                 # screens (Expo Router: one file = one route)
│   │   ├── _layout.jsx      # providers + Stack with auth guards
│   │   ├── login.jsx
│   │   ├── register.jsx
│   │   ├── index.jsx        # products
│   │   ├── product/[id].jsx # product details
│   │   ├── cart.jsx
│   │   └── orders.jsx
│   ├── api/                 # config.js (backend URL), client.js (axios + endpoints), useApi.js
│   ├── auth/AuthContext.jsx # login / register / logout, token storage
│   ├── store/index.js       # Redux cart slice (reused from the web app)
│   ├── components/          # ProductCard, CartButton, ui (buttons, inputs, states)
│   └── theme.js             # colours from the web app's CSS
└── app.json
```

## Running the application

**Requirements:** Node.js 20+, MongoDB running locally, and an Android phone with **Expo Go** on the **same Wi-Fi** as the PC.

1. **Backend** (`../dztech-backend/dztech-backend`):
   ```bash
   npm install
   # .env must contain MONGODB_URI and JWT_SECRET (see .env.example)
   npm run seed        # only if the products collection is empty
   npm run dev         # API on port 5000
   ```
   On Windows, allow Node.js through the firewall on **private networks** when asked. Otherwise the phone can't connect.

2. **Mobile app** (this folder):
   ```bash
   npm install
   npx expo start
   ```
   Scan the QR code with Expo Go.

3. **Backend URL:** by default the app uses the IP of the PC running `expo start`, with port 5000.
   To set it yourself, create `.env` next to `app.json`:
   ```
   EXPO_PUBLIC_API_URL=http://192.168.1.20:5000/api
   ```
   Find the IP with `ipconfig` (Windows) or `ip a` (Linux), then restart with `npx expo start -c`.

**Check:** opening `http://<PC-IP>:5000/api/products` in the phone's browser should show JSON.

## Testing checklist

- [ ] Products load from the API (stop the backend → error screen with Retry, restart → Retry works)
- [ ] Product information (name, price, old price, rating, category, image) displayed correctly
- [ ] Tapping a product opens its details; back navigation works
- [ ] Loading indicators on first load, filters, details, orders
- [ ] Register, log out, log in again; wrong password shows an error
- [ ] Add to cart, change quantity, checkout → order appears in "My orders"
- [ ] Usable on a phone screen (portrait)

## Screenshots

_Add screenshots from your phone in `screenshots/`:_

| Login | Products | Details | Cart | Orders |
|---|---|---|---|---|
| ![](screenshots/login.png) | ![](screenshots/products.png) | ![](screenshots/details.png) | ![](screenshots/cart.png) | ![](screenshots/orders.png) |
