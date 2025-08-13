# Middleware System for Expo React Native

This project implements a comprehensive middleware system similar to web frameworks like Express.js, but designed specifically for Expo React Native applications with server-side rendering capabilities.

## 🎯 What is Middleware?

Middleware functions are functions that run between the request and response, allowing you to add cross-cutting concerns like:

- **Authentication & Authorization** - Protect routes and validate user permissions
- **Input Validation** - Validate and sanitize input data
- **Logging & Monitoring** - Track actions, performance, and errors
- **Rate Limiting** - Prevent abuse and ensure fair usage
- **Error Handling** - Centralized error management and reporting

## 🏗️ Architecture

The middleware system follows a **chain of responsibility** pattern where each middleware can:

1. **Process the request** before it reaches the next middleware
2. **Modify the context** (add user info, validation results, etc.)
3. **Call the next middleware** in the chain
4. **Process the response** after it comes back from downstream middleware
5. **Handle errors** that occur anywhere in the chain

## 📁 File Structure

```
middleware/
├── types.ts              # Core interfaces and types
├── MiddlewareChain.ts    # Main middleware chain implementation
├── auth.ts              # Authentication middleware
├── validation.ts        # Input validation middleware
├── logging.ts           # Logging and monitoring middleware
├── rateLimit.ts         # Rate limiting middleware
└── index.ts             # Main exports and utilities

actions/
├── authWithMiddleware.ts # Example of using middleware with auth actions

components/
└── MiddlewareExample.tsx # Demo component showing middleware usage
```

## 🚀 Quick Start

### 1. Basic Usage

```typescript
import { MiddlewareChain, createMiddlewareContext } from '@/middleware';

// Create a middleware chain
const chain = MiddlewareChain.create()
  .use(loggingMiddleware('myAction'))
  .use(authMiddleware({ requireAuth: true }))
  .use(validationMiddleware(mySchema));

// Execute the chain
const context = createMiddlewareContext(myData);
const result = await chain.execute(context);
```

### 2. Authentication Middleware

```typescript
import { authMiddleware, adminMiddleware } from '@/middleware';

// Require authentication
const chain = MiddlewareChain.create()
  .use(authMiddleware({ requireAuth: true }));

// Require admin role
const adminChain = MiddlewareChain.create()
  .use(adminMiddleware());

// Allow anonymous users
const publicChain = MiddlewareChain.create()
  .use(authMiddleware({ requireAuth: false, allowAnonymous: true }));
```

### 3. Validation Middleware

```typescript
import { validationMiddleware, commonSchemas } from '@/middleware';

// Use built-in schemas
const chain = MiddlewareChain.create()
  .use(validationMiddleware(commonSchemas.login));

// Use custom Zod schema
const customSchema = z.object({
  name: z.string().min(2),
  age: z.number().min(18)
});

const customChain = MiddlewareChain.create()
  .use(validationMiddleware(customSchema));
```

### 4. Logging Middleware

```typescript
import { loggingMiddleware, performanceMiddleware } from '@/middleware';

// Basic logging
const chain = MiddlewareChain.create()
  .use(loggingMiddleware('userAction'));

// Performance monitoring
const perfChain = MiddlewareChain.create()
  .use(performanceMiddleware('databaseQuery'));
```

### 5. Rate Limiting Middleware

```typescript
import { actionRateLimitMiddleware, rateLimitConfigs } from '@/middleware';

// Strict rate limiting for sensitive operations
const chain = MiddlewareChain.create()
  .use(actionRateLimitMiddleware('login', rateLimitConfigs.login));

// Moderate rate limiting for normal operations
const normalChain = MiddlewareChain.create()
  .use(actionRateLimitMiddleware('apiCall', rateLimitConfigs.moderate));
```

## 🔧 Real-World Examples

### Enhanced Authentication Action

```typescript
export async function loginUserWithMiddleware(credentials: LoginCredentials) {
  const chain = MiddlewareChain.create()
    .use(loggingMiddleware('login'))
    .use(errorTrackingMiddleware('login'))
    .use(actionRateLimitMiddleware('login', rateLimitConfigs.login))
    .use(validationMiddleware(commonSchemas.login))
    .use(authMiddleware({ requireAuth: false, allowAnonymous: true }));

  const context = createMiddlewareContext(credentials);
  const result = await chain.execute(context);
  
  if (result.success) {
    // Execute actual login logic
    return await performLogin(credentials);
  }
  
  return { success: false, error: result.error };
}
```

### Protected Admin Action

```typescript
export async function adminOnlyAction(actionData: AdminActionData) {
  const chain = MiddlewareChain.create()
    .use(loggingMiddleware('adminAction'))
    .use(authMiddleware({ requireAuth: true }))
    .use(roleMiddleware(['admin']))
    .use(validationMiddleware(adminActionSchema))
    .use(actionRateLimitMiddleware('adminAction', rateLimitConfigs.moderate));

  const context = createMiddlewareContext(actionData);
  const result = await chain.execute(context);
  
  if (result.success) {
    // Execute admin action
    return await performAdminAction(actionData);
  }
  
  return { success: false, error: result.error };
}
```

## 🎨 Custom Middleware

You can create custom middleware functions by implementing the `MiddlewareFunction` interface:

```typescript
import { MiddlewareFunction, MiddlewareContext, MiddlewareResult } from '@/middleware';

function customMiddleware(): MiddlewareFunction {
  return async (context: MiddlewareContext, next: () => Promise<MiddlewareResult>) => {
    // Pre-processing logic
    console.log('Before:', context.data);
    
    // Call next middleware
    const result = await next();
    
    // Post-processing logic
    console.log('After:', result);
    
    return result;
  };
}
```

## 🔒 Security Features

### Authentication & Authorization
- JWT token validation
- Role-based access control
- Automatic token cleanup on expiration
- Support for anonymous users

### Rate Limiting
- User-based rate limiting
- Action-based rate limiting
- Configurable time windows
- Automatic retry-after headers

### Input Validation
- Zod schema validation
- Type-safe validation results
- Detailed error messages
- Custom validation functions

## 📊 Monitoring & Debugging

### Logging
- Structured logging with metadata
- Performance timing
- User context tracking
- Custom logger support

### Error Tracking
- Detailed error information
- Stack trace capture
- User context preservation
- Platform-specific metadata

## 🧪 Testing

Use the `MiddlewareExample` component to test all middleware functionality:

1. **Authentication Testing** - Test login/signup with middleware
2. **Rate Limiting Testing** - Trigger rate limits to see them in action
3. **Validation Testing** - Test input validation with various schemas
4. **Logging Testing** - See real-time middleware logs

## 🚀 Performance Considerations

- Middleware execution is asynchronous and non-blocking
- Rate limiting uses AsyncStorage for persistence
- Logging can be configured to minimize overhead
- Middleware chains are lightweight and efficient

## 🔮 Future Enhancements

- **Caching Middleware** - Redis-like caching for frequently accessed data
- **Metrics Middleware** - Prometheus-style metrics collection
- **Compression Middleware** - Data compression for large payloads
- **CORS Middleware** - Cross-origin resource sharing for web platform
- **Compression Middleware** - Request/response compression

## 📚 Best Practices

1. **Order Matters** - Place authentication middleware early in the chain
2. **Fail Fast** - Return early if validation fails
3. **Error Handling** - Always handle errors in middleware
4. **Performance** - Keep middleware lightweight and efficient
5. **Logging** - Use appropriate log levels for different environments
6. **Rate Limiting** - Configure appropriate limits for your use case

## 🤝 Contributing

To add new middleware:

1. Create the middleware function in the appropriate file
2. Export it from the main `index.ts`
3. Add TypeScript types if needed
4. Update this README with examples
5. Test thoroughly with the example component

## 📄 License

This middleware system is part of your Expo project and follows the same licensing terms.
