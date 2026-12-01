# Мой юрист — MVP регистрации

Expo (React Native) + Expo Router + TypeScript. Первый срез: телефон → SMS OTP → профиль → home-заглушка.

## Запуск

```bash
npm install
npm run web      # браузер
# или
npm start       # Expo Dev Tools (iOS/Android/web)
```

Mock OTP-код: `0000` (баннер в `__DEV__`).

## Структура

- `app/` — маршруты Expo Router (`(auth)`, `(app)`)
- `src/features/auth/` — API (mock), контекст, телефон
- `src/lib/` — SecureStore / web storage
- `src/ui/` — базовые UI-компоненты

Камера и домены ДТП/ТС пока не реализованы.
