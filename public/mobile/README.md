# SahiKadam Mobile App (Expo Foundation)

This is the mobile app foundation for SahiKadam, built with Expo / React Native.

## Setup

```bash
cd public/mobile
npm install
npx expo start
```

## Features

- Fetches the service catalogue from the SahiKadam API (`http://localhost:3000/api/v1/services`)
- Bilingual English / Nepali interface
- Service cards with verification status badges
- Privacy-first: no personal data collected

## Configuration

Update `API_URL` in `App.tsx` to point to your deployed backend.

## Next steps

- Add react-navigation for multi-screen navigation
- Port the passport preparation checklist from the web app
- Add camera-assisted document preparation
- Add push notifications (with user consent)
