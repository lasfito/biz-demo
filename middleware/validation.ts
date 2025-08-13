import { z } from 'zod';
import { MiddlewareContext, MiddlewareFunction, MiddlewareResult } from './types';

/**
 * Zod-based validation middleware
 */
export function validationMiddleware<T>(schema: z.ZodSchema<T>): MiddlewareFunction<any, T> {
  return async (context: MiddlewareContext, next: () => Promise<MiddlewareResult<T>>) => {
    try {
      // Validate input data against schema
      const validationResult = schema.safeParse(context.data);
      
      if (!validationResult.success) {
        const errorMessage = validationResult.error.issues
          .map(issue => `${issue.path.join('.')}: ${issue.message}`)
          .join(', ');
        
        return {
          success: false,
          error: `Validation failed: ${errorMessage}`,
          metadata: {
            ...context.metadata,
            validationErrors: validationResult.error.issues
          }
        };
      }

      // Update context with validated data
      context.data = validationResult.data;
      
      // Continue to next middleware
      return await next();
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Validation error',
        metadata: context.metadata
      };
    }
  };
}

/**
 * Generic validation middleware that works with any validation function
 */
export function customValidationMiddleware<T>(
  validator: (data: any) => { success: boolean; data?: T; error?: string }
): MiddlewareFunction<any, T> {
  return async (context: MiddlewareContext, next: () => Promise<MiddlewareResult<T>>) => {
    try {
      const result = validator(context.data);
      
      if (!result.success) {
        return {
          success: false,
          error: result.error || 'Validation failed',
          metadata: context.metadata
        };
      }

      // Update context with validated data
      if (result.data) {
        context.data = result.data;
      }
      
      return await next();
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Validation error',
        metadata: context.metadata
      };
    }
  };
}

/**
 * Common validation schemas for your app
 */
export const commonSchemas = {
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  fullName: z.string().min(2, 'Full name must be at least 2 characters'),
  userId: z.string().min(1, 'User ID is required'),
  
  // Login schema
  login: z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(1, 'Password is required'),
  }),
  
  // Signup schema
  signup: z.object({
    fullName: z.string().min(2, 'Full name must be at least 2 characters'),
    email: z.string().email('Invalid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  }).refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  }),
  
  // User update schema
  userUpdate: z.object({
    fullName: z.string().min(2, 'Full name must be at least 2 characters').optional(),
    email: z.string().email('Invalid email address').optional(),
  }).partial(),
};
