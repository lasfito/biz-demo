import {
  MiddlewareChain,
  actionRateLimitMiddleware,
  authMiddleware,
  commonSchemas,
  createMiddlewareContext,
  errorTrackingMiddleware,
  loggingMiddleware,
  rateLimitConfigs,
  validationMiddleware
} from '@/middleware';
import { Platform } from 'react-native';
import {
  getCurrentUser as originalGetCurrentUser,
  loginUser as originalLoginUser,
  logoutUser as originalLogoutUser,
  signupUser as originalSignupUser,
  type LoginResponse,
  type SignupResponse,
  type User
} from './auth';

/**
 * Enhanced login with middleware
 */
export async function loginUserWithMiddleware(
  credentials: { email: string; password: string }
): Promise<LoginResponse> {
  const chain = MiddlewareChain.create<typeof credentials, LoginResponse>()
    .use(loggingMiddleware('login', { level: 'info' }))
    .use(errorTrackingMiddleware('login'))
    .use(actionRateLimitMiddleware('login', rateLimitConfigs.login))
    .use(validationMiddleware(commonSchemas.login))
    .use(authMiddleware({ requireAuth: false, allowAnonymous: true }));

  const context = createMiddlewareContext(credentials, Platform.OS as 'ios' | 'android' | 'web');
  
  const result = await chain.execute(context);
  
  if (result.success) {
    // Execute the actual login logic
    try {
      const loginResult = await originalLoginUser(credentials);
      return {
        ...loginResult,
        metadata: result.metadata
      };
    } catch (error) {
      return {
        success: false,
        message: 'Login failed',
        error: error instanceof Error ? error.message : 'An unexpected error occurred',
        metadata: result.metadata
      };
    }
  }
  
  return {
    success: false,
    message: 'Middleware validation failed',
    error: result.error || 'Unknown middleware error',
    metadata: result.metadata
  };
}

/**
 * Enhanced signup with middleware
 */
export async function signupUserWithMiddleware(
  userData: { fullName: string; email: string; password: string; confirmPassword: string }
): Promise<SignupResponse> {
  const chain = MiddlewareChain.create<typeof userData, SignupResponse>()
    .use(loggingMiddleware('signup', { level: 'info' }))
    .use(errorTrackingMiddleware('signup'))
    .use(actionRateLimitMiddleware('signup', rateLimitConfigs.strict))
    .use(validationMiddleware(commonSchemas.signup))
    .use(authMiddleware({ requireAuth: false, allowAnonymous: true }));

  const context = createMiddlewareContext(userData, Platform.OS as 'ios' | 'android' | 'web');
  
  const result = await chain.execute(context);
  
  if (result.success) {
    try {
      const signupResult = await originalSignupUser(userData);
      return {
        ...signupResult,
        metadata: result.metadata
      };
    } catch (error) {
      return {
        success: false,
        message: 'Signup failed',
        error: error instanceof Error ? error.message : 'An unexpected error occurred',
        metadata: result.metadata
      };
    }
  }
  
  return {
    success: false,
    message: 'Middleware validation failed',
    error: result.error || 'Unknown middleware error',
    metadata: result.metadata
  };
}

/**
 * Enhanced logout with middleware
 */
export async function logoutUserWithMiddleware(): Promise<{ success: boolean; message: string }> {
  const chain = MiddlewareChain.create<void, { success: boolean; message: string }>()
    .use(loggingMiddleware('logout', { level: 'info' }))
    .use(errorTrackingMiddleware('logout'))
    .use(authMiddleware({ requireAuth: true }));

  const context = createMiddlewareContext(undefined, Platform.OS as 'ios' | 'android' | 'web');
  
  const result = await chain.execute(context);
  
  if (result.success) {
    try {
      const logoutResult = await originalLogoutUser();
      return {
        ...logoutResult,
        metadata: result.metadata
      };
    } catch (error) {
      return {
        success: false,
        message: 'Logout failed',
        error: error instanceof Error ? error.message : 'An unexpected error occurred',
        metadata: result.metadata
      };
    }
  }
  
  return {
    success: false,
    message: 'Middleware validation failed',
    error: result.error || 'Unknown middleware error',
    metadata: result.metadata
  };
}

/**
 * Enhanced get current user with middleware
 */
export async function getCurrentUserWithMiddleware(): Promise<User | null> {
  const chain = MiddlewareChain.create<void, User | null>()
    .use(loggingMiddleware('getCurrentUser', { level: 'debug' }))
    .use(errorTrackingMiddleware('getCurrentUser'))
    .use(authMiddleware({ requireAuth: true }));

  const context = createMiddlewareContext(undefined, Platform.OS as 'ios' | 'android' | 'web');
  
  const result = await chain.execute(context);
  
  if (result.success) {
    try {
      return await originalGetCurrentUser();
    } catch (error) {
      console.error('Error getting current user:', error);
      return null;
    }
  }
  
  return null;
}

/**
 * Example of a protected admin action with middleware
 */
export async function adminOnlyActionWithMiddleware(
  actionData: { action: string; data: any }
): Promise<{ success: boolean; message: string; data?: any }> {
  const chain = MiddlewareChain.create<typeof actionData, { success: boolean; message: string; data?: any }>()
    .use(loggingMiddleware('adminAction', { level: 'info' }))
    .use(errorTrackingMiddleware('adminAction'))
    .use(authMiddleware({ requireAuth: true }))
    .use(validationMiddleware(commonSchemas.userId))
    .use(actionRateLimitMiddleware('adminAction', rateLimitConfigs.moderate));

  const context = createMiddlewareContext(actionData, Platform.OS as 'ios' | 'android' | 'web');
  
  const result = await chain.execute(context);
  
  if (result.success) {
    // This would be your actual admin action logic
    return {
      success: true,
      message: 'Admin action completed successfully',
      data: actionData.data,
      metadata: result.metadata
    };
  }
  
  return {
    success: false,
    message: 'Middleware validation failed',
    error: result.error || 'Unknown middleware error',
    metadata: result.metadata
  };
}
