# DevHub — React versiyasi

Asl vanilla HTML/CSS/JS sayti React (Vite) ga to'liq o'tkazildi. Barcha funksiyalar saqlangan:
Login/Register, Setup (portfolio yaratish), Dashboard (Mening portfolio / Hamjamiyat / Sozlamalar), Admin panel.
Ma'lumotlar avvalgidek `localStorage` da saqlanadi (kalitlar bir xil: `dh_users`, `dh_current`, `dh_settings`).

## Ishga tushirish

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # dist/ ga production build
npm run preview  # build'ni ko'rish
```

## Admin

Email: `admin@gmail.com` · Parol: `Adminburhon`

## Tuzilma

```
src/
  main.jsx            # kirish nuqtasi
  App.jsx             # holat, routing, overlaylar
  AppContext.jsx      # global context (toast, confirm, navigatsiya)
  style.css           # asl uslublar (o'zgartirilmagan)
  lib/
    storage.js        # localStorage yordamchilari
    constants.js      # admin, iconlar, telefon kodlari
    helpers.js        # portfolio generatsiyasi, telefon, parol kuchi
    hooks.js          # reveal, counter, typing, kursor effektlari
    ripple.js         # tugma ripple effekti
  components/
    Background, Toast, ConfirmOverlay
    LoginPage, RegisterPage, SetupPage
    Dashboard, PortfolioView, Community, Settings
    AdminPage, AdminUserModal, PortfolioOverlay
```
