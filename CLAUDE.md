# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Tech Stack

This is an **Expo React Native** application using:
- **Expo SDK 53** with React Native 0.79.5 
- **Expo Router v5** for file-based navigation with typed routes
- **TypeScript** with strict mode enabled
- **React Server Functions** (experimental) enabled in app.json
- **Zod** for runtime validation
- **AsyncStorage** for client-side storage

## Development Commands

```bash
# Start development server
npm start

# Platform-specific development
npm run android
npm run ios  
npm run web

# Linting
npm run lint          # Uses expo lint (ESLint with expo config)
```

## Project Architecture

### Routing Structure
The app uses Expo Router with group-based routing:
- `app/(logged-out)/` - Unauthenticated routes (login, signup)
- `app/(logged-in)/` - Protected routes (main app functionality)
- Route protection is handled by `AuthGuard` component

### Authentication System
- **JWT-based authentication** with 24-hour token expiry
- **AuthContext** provides global auth state management
- **AuthGuard** component protects routes automatically
- Mock credentials for testing:
  - Demo: `demo@example.com` / `password123`
  - Admin: `admin@example.com` / `admin123`
- Biometric authentication support via `expo-local-authentication`

### Middleware System
Comprehensive middleware chain for actions (similar to Express.js):
- **Authentication middleware** - JWT validation and role-based access
- **Validation middleware** - Zod schema validation 
- **Rate limiting middleware** - Action and user-based limits
- **Logging middleware** - Performance tracking and error monitoring
- Located in `middleware/` directory with full TypeScript support

### Key Components Structure
- `contexts/AuthContext.tsx` - Global authentication state
- `components/AuthGuard.tsx` - Route protection
- `actions/` - Server actions with middleware support
- `views/` - Screen implementations separate from routing
- `middleware/` - Reusable middleware functions

### Platform-Specific Features
- **Web**: Sidebar navigation with hamburger menu
- **Mobile**: Bottom tab navigation with haptic feedback
- **Cross-platform**: Themed components with automatic dark/light mode

## File Organization Patterns

### Actions vs Views
- `actions/` - Server-side logic and middleware chains
- `views/` - UI components that can be used across different routes
- `app/` - Expo Router file-based routing structure

### Authentication Flow
```
App Start → AuthContext checks token → 
├─ Valid → Navigate to (logged-in)
└─ Invalid → Navigate to (logged-out)/login
```

### Middleware Usage Pattern
```typescript
const chain = MiddlewareChain.create()
  .use(loggingMiddleware('actionName'))
  .use(authMiddleware({ requireAuth: true }))
  .use(validationMiddleware(schema));
```

## Development Notes

- **Path aliases**: Use `@/` for imports from project root
- **Theme integration**: All UI components support automatic theming
- **Platform detection**: Use `Platform.OS` and `Platform.select()` for platform-specific code
- **TypeScript paths**: Configured in tsconfig.json with `@/*` mapping
- **Server functions**: Experimental React Server Functions are enabled

## Testing Credentials

For development and testing:
- Demo User: `demo@example.com` / `password123`  
- Admin User: `admin@example.com` / `admin123`

## Important Implementation Details

- Authentication tokens are stored in memory (production should use AsyncStorage/SecureStore)
- Middleware system supports chaining with error handling and logging
- Route protection automatically redirects unauthenticated users
- Platform-specific navigation (sidebar on web, tabs on mobile)
- Server functions experimental feature is enabled for SSR capabilities