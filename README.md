# Gloris Shop

Gloris Shop is a React Native Expo application using Expo Router and SQLite for a local e-commerce demo.

## Run

```bash
npm install
npx expo start
```

## Default admin

- Username: `admin`
- Password: `admin123`

The database and starter catalog are initialized on first launch. The app includes role-aware admin access, category and product management, user role management, shopping cart, checkout, order history, and profile editing.

## Validation

```bash
npx expo lint
npx tsc --noEmit
npx expo export --platform web
```

## Storage and security

The app stores data in a device-local SQLite database. This is suitable for a local/demo application, not a production multi-user store: credentials are currently stored in plaintext and client-side role checks are not a substitute for server-side authorization. Use a secure backend and password hashing before deploying real customer data.
