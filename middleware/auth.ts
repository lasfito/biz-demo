import { getCurrentUser, validateToken } from '@/actions/auth-client';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MiddlewareContext, MiddlewareFunction, MiddlewareResult } from './types';

const AUTH_TOKEN_KEY = 'auth_token';

export interface AuthMiddlewareOptions {
  requireAuth?: boolean;
  requiredRoles?: string[];
  allowAnonymous?: boolean;
}

/**
 * Authentication middleware that validates JWT tokens and user permissions
 */
export function authMiddleware(options: AuthMiddlewareOptions = {}): MiddlewareFunction {
  const {
    requireAuth = true,
    requiredRoles = [],
    allowAnonymous = false
  } = options;

  return async (context: MiddlewareContext, next: () => Promise<MiddlewareResult>) => {
    try {
      // Get token from AsyncStorage
      const token = await AsyncStorage.getItem(AUTH_TOKEN_KEY);
      
      if (!token && requireAuth && !allowAnonymous) {
        return {
          success: false,
          error: 'Authentication required',
          metadata: context.metadata
        };
      }

      if (token) {
        // Validate token
        const isValid = await validateToken(token);
        if (!isValid && requireAuth) {
          // Clear invalid token
          await AsyncStorage.removeItem(AUTH_TOKEN_KEY);
          return {
            success: false,
            error: 'Invalid or expired token',
            metadata: context.metadata
          };
        }

        if (isValid) {
          // Get current user
          const user = await getCurrentUser();
          if (user) {
            // Check role requirements
            if (requiredRoles.length > 0 && !requiredRoles.includes(user.role)) {
              return {
                success: false,
                error: 'Insufficient permissions',
                metadata: { ...context.metadata, requiredRoles, userRole: user.role }
              };
            }

            // Add user to context
            context.user = user;
          }
        }
      }

      // Continue to next middleware or final handler
      return await next();
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Authentication failed',
        metadata: context.metadata
      };
    }
  };
}

/**
 * Role-based access control middleware
 */
export function roleMiddleware(requiredRoles: string[]): MiddlewareFunction {
  return async (context: MiddlewareContext, next: () => Promise<MiddlewareResult>) => {
    if (!context.user) {
      return {
        success: false,
        error: 'User not authenticated',
        metadata: context.metadata
      };
    }

    if (!requiredRoles.includes(context.user.role)) {
      return {
        success: false,
        error: 'Insufficient permissions',
        metadata: { ...context.metadata, requiredRoles, userRole: context.user.role }
      };
    }

    return await next();
  };
}

/**
 * Admin-only middleware
 */
export function adminMiddleware(): MiddlewareFunction {
  return roleMiddleware(['admin']);
}

/**
 * User-only middleware (excludes anonymous users)
 */
export function userMiddleware(): MiddlewareFunction {
  return authMiddleware({ requireAuth: true, allowAnonymous: false });
}
