// Core middleware
export { MiddlewareChain } from './MiddlewareChain';
export type {
  MiddlewareChain as IMiddlewareChain, LogEntry, MiddlewareContext,
  MiddlewareFunction,
  MiddlewareResult, RateLimitConfig,
  ValidationSchema
} from './types';

// Authentication middleware
export {
  adminMiddleware, authMiddleware,
  roleMiddleware, userMiddleware
} from './auth';

// Validation middleware
export {
  commonSchemas, customValidationMiddleware, validationMiddleware
} from './validation';

// Logging middleware
export {
  errorTrackingMiddleware, loggingMiddleware,
  performanceMiddleware
} from './logging';

// Rate limiting middleware
export {
  actionRateLimitMiddleware, ipRateLimitMiddleware, rateLimitConfigs, rateLimitMiddleware, userRateLimitMiddleware
} from './rateLimit';

// Utility function to create middleware context
export function createMiddlewareContext<T>(
  data: T,
  platform: 'ios' | 'android' | 'web' = 'web'
): import('./types').MiddlewareContext<T> {
  return {
    data,
    metadata: {
      timestamp: Date.now(),
      requestId: Math.random().toString(36).substring(2, 15),
      platform
    }
  };
}

// Utility function to create a basic middleware chain
export function createMiddlewareChain<T = any, R = any>(): import('./MiddlewareChain').MiddlewareChain<T, R> {
  return import('./MiddlewareChain').MiddlewareChain.create<T, R>();
}
