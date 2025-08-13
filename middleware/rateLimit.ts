import AsyncStorage from '@react-native-async-storage/async-storage';
import { MiddlewareContext, MiddlewareFunction, MiddlewareResult, RateLimitConfig } from './types';

interface RateLimitEntry {
  count: number;
  resetTime: number;
}

/**
 * Rate limiting middleware using AsyncStorage
 */
export function rateLimitMiddleware(
  key: string,
  config: RateLimitConfig
): MiddlewareFunction {
  const { maxRequests, windowMs } = config;
  
  return async (context: MiddlewareContext, next: () => Promise<MiddlewareResult>) => {
    try {
      // Create a unique key for this rate limit
      const rateLimitKey = `rate_limit:${key}:${context.user?.id || 'anonymous'}`;
      
      // Get current rate limit data
      const stored = await AsyncStorage.getItem(rateLimitKey);
      const now = Date.now();
      
      let rateLimitData: RateLimitEntry;
      
      if (stored) {
        rateLimitData = JSON.parse(stored);
        
        // Check if window has expired
        if (now > rateLimitData.resetTime) {
          // Reset counter for new window
          rateLimitData = {
            count: 1,
            resetTime: now + windowMs
          };
        } else {
          // Increment counter
          rateLimitData.count++;
        }
      } else {
        // First request in this window
        rateLimitData = {
          count: 1,
          resetTime: now + windowMs
        };
      }
      
      // Check if rate limit exceeded
      if (rateLimitData.count > maxRequests) {
        const retryAfter = Math.ceil((rateLimitData.resetTime - now) / 1000);
        
        return {
          success: false,
          error: `Rate limit exceeded. Try again in ${retryAfter} seconds.`,
          metadata: {
            ...context.metadata,
            rateLimit: {
              limit: maxRequests,
              remaining: 0,
              resetTime: rateLimitData.resetTime,
              retryAfter
            }
          }
        };
      }
      
      // Update rate limit data
      await AsyncStorage.setItem(rateLimitKey, JSON.stringify(rateLimitData));
      
      // Add rate limit info to context metadata
      context.metadata.rateLimit = {
        limit: maxRequests,
        remaining: Math.max(0, maxRequests - rateLimitData.count),
        resetTime: rateLimitData.resetTime
      };
      
      // Continue to next middleware
      return await next();
    } catch (error) {
      // If rate limiting fails, allow the request to proceed
      console.warn('Rate limiting failed, allowing request:', error);
      return await next();
    }
  };
}

/**
 * IP-based rate limiting (for web platform)
 */
export function ipRateLimitMiddleware(
  config: RateLimitConfig
): MiddlewareFunction {
  return rateLimitMiddleware('ip', config);
}

/**
 * User-based rate limiting
 */
export function userRateLimitMiddleware(
  config: RateLimitConfig
): MiddlewareFunction {
  return rateLimitMiddleware('user', config);
}

/**
 * Action-based rate limiting
 */
export function actionRateLimitMiddleware(
  action: string,
  config: RateLimitConfig
): MiddlewareFunction {
  return rateLimitMiddleware(`action:${action}`, config);
}

/**
 * Common rate limit configurations
 */
export const rateLimitConfigs = {
  // Strict rate limiting for sensitive operations
  strict: {
    maxRequests: 5,
    windowMs: 60 * 1000 // 1 minute
  },
  
  // Moderate rate limiting for normal operations
  moderate: {
    maxRequests: 20,
    windowMs: 60 * 1000 // 1 minute
  },
  
  // Relaxed rate limiting for read operations
  relaxed: {
    maxRequests: 100,
    windowMs: 60 * 1000 // 1 minute
  },
  
  // Login rate limiting to prevent brute force
  login: {
    maxRequests: 3,
    windowMs: 15 * 60 * 1000 // 15 minutes
  }
};
