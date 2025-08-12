# Authentication System Documentation

## Overview

This React Native app now includes a comprehensive authentication system with JWT tokens, protected routes, and seamless navigation between authenticated and unauthenticated states.

## Features

### 🔐 **JWT Authentication**
- Secure JWT token generation and validation
- 24-hour token expiry with automatic cleanup
- Token refresh capability
- Production-ready structure for AsyncStorage integration

### 🚪 **Protected Routes**
- Automatic redirection for unauthenticated users
- AuthGuard component protecting all logged-in routes
- Seamless navigation between auth states

### 📱 **User Management**
- User registration with validation
- User login with credential verification
- User profile display
- Secure logout functionality

### 🎨 **UI Components**
- Themed forms that integrate with your existing theme system
- Loading states and error handling
- Responsive design for mobile and web

## File Structure

```
├── actions/
│   └── auth.ts                 # Authentication actions with JWT
├── contexts/
│   └── AuthContext.tsx         # Authentication context provider
├── components/
│   ├── AuthGuard.tsx           # Route protection component
│   ├── AuthStatus.tsx          # Authentication status display
│   └── UserProfile.tsx         # User profile component
├── app/
│   ├── (logged-out)/           # Unauthenticated routes
│   │   ├── login.tsx           # Login screen
│   │   └── signup.tsx          # Signup screen
│   └── (logged-in)/            # Authenticated routes (protected)
└── views/
    ├── login/                   # Login form view
    └── signup/                  # Signup form view
```

## Usage

### 1. **Authentication Context**

The `AuthProvider` wraps your app and provides authentication state:

```tsx
import { useAuth } from '@/contexts/AuthContext';

function MyComponent() {
  const { user, isAuthenticated, login, logout } = useAuth();
  
  // Use authentication functions and state
}
```

### 2. **Protected Routes**

The `AuthGuard` component automatically protects routes:

```tsx
import AuthGuard from '@/components/AuthGuard';

<AuthGuard>
  <YourProtectedComponent />
</AuthGuard>
```

### 3. **Login/Signup Forms**

Forms automatically handle authentication and navigation:

```tsx
const { login } = useAuth();

const handleLogin = async () => {
  const result = await login(email, password);
  // Navigation is handled automatically on success
};
```

## Mock Credentials

For testing, use these pre-configured accounts:

- **Demo User**: `demo@example.com` / `password123`
- **Admin User**: `admin@example.com` / `admin123`

## API Functions

### Authentication Actions

```tsx
// Login
const result = await loginUser({ email, password });

// Signup
const result = await signupUser({ fullName, email, password, confirmPassword });

// Logout
const result = await logoutUser();

// Check authentication
const isAuth = await isAuthenticated();

// Get current user
const user = await getCurrentUser();
```

### JWT Management

```tsx
// Get auth token
const token = await getAuthToken();

// Validate token
const isValid = await validateToken(token);

// Refresh token
const newToken = await refreshToken();

// Set token (for session restoration)
await setAuthToken(token);
```

## Production Considerations

### 1. **Security**
- Change the JWT secret in `actions/auth.ts`
- Use environment variables for sensitive data
- Implement proper password hashing (bcrypt)
- Add rate limiting for auth endpoints

### 2. **Storage**
- Replace in-memory storage with AsyncStorage or expo-secure-store
- Implement token persistence across app restarts
- Add automatic token refresh logic

### 3. **Backend Integration**
- Replace mock database with real API calls
- Implement proper error handling for network issues
- Add offline support and sync capabilities

## Navigation Flow

```
App Start → Check Auth → 
├─ Authenticated → (logged-in) routes
└─ Not Authenticated → (logged-out)/login

Login Success → Navigate to (logged-in)
Signup Success → Navigate to (logged-in)
Logout → Navigate to (logged-out)/login
```

## Testing

1. **Start the app** - you'll be redirected to login
2. **Use mock credentials** to test authentication
3. **Navigate between screens** to test protected routes
4. **Test logout** to verify session cleanup
5. **Check console** for JWT token generation

## Troubleshooting

### Common Issues

1. **Navigation not working**: Ensure Expo Router is properly configured
2. **JWT errors**: Check that jsonwebtoken package is installed
3. **Context errors**: Verify AuthProvider wraps your app
4. **Protected route access**: Check AuthGuard implementation

### Debug Mode

Enable debug logging by checking the console for:
- JWT token generation
- Authentication state changes
- Navigation redirects
- Error messages

## Next Steps

1. **Add AsyncStorage** for persistent sessions
2. **Implement password hashing** with bcrypt
3. **Add biometric authentication** with expo-local-authentication
4. **Create password reset** functionality
5. **Add email verification** for new accounts
6. **Implement social login** (Google, Apple, etc.)
