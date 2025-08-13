// Server-safe middleware that doesn't depend on React Native modules

export interface ServerMiddlewareContext {
  input: any;
  platform: 'server';
  timestamp: number;
  metadata: Record<string, any>;
  user?: any;
}

export interface ServerMiddlewareResult<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  metadata?: Record<string, any>;
}

export type ServerMiddlewareFunction<TInput = any, TOutput = any> = (
  context: ServerMiddlewareContext,
  next: () => Promise<ServerMiddlewareResult<TOutput>>
) => Promise<ServerMiddlewareResult<TOutput>>;

export class ServerMiddlewareChain<TInput, TOutput> {
  private middlewares: ServerMiddlewareFunction<TInput, TOutput>[] = [];

  static create<TInput, TOutput>(): ServerMiddlewareChain<TInput, TOutput> {
    return new ServerMiddlewareChain<TInput, TOutput>();
  }

  use(middleware: ServerMiddlewareFunction<TInput, TOutput>): this {
    this.middlewares.push(middleware);
    return this;
  }

  async execute(context: ServerMiddlewareContext): Promise<ServerMiddlewareResult<TOutput>> {
    let index = 0;

    const next = async (): Promise<ServerMiddlewareResult<TOutput>> => {
      if (index >= this.middlewares.length) {
        // All middleware executed, return success
        return {
          success: true,
          metadata: context.metadata
        };
      }

      const middleware = this.middlewares[index++];
      return await middleware(context, next);
    };

    return await next();
  }
}

export function createServerMiddlewareContext(input: any): ServerMiddlewareContext {
  return {
    input,
    platform: 'server',
    timestamp: Date.now(),
    metadata: {
      timestamp: new Date().toISOString(),
      platform: 'server'
    }
  };
}

/**
 * Server-safe logging middleware with enhanced visibility
 */
export function serverLoggingMiddleware(
  action: string, 
  options: { level?: 'debug' | 'info' | 'warn' | 'error' } = {}
): ServerMiddlewareFunction {
  const { level = 'info' } = options;

  return async (context: ServerMiddlewareContext, next: () => Promise<ServerMiddlewareResult>) => {
    const startTime = Date.now();
    const requestId = Math.random().toString(36).substr(2, 9);
    
    console.log('\n' + '='.repeat(60));
    console.log(`🚀 [MIDDLEWARE] ${action.toUpperCase()} - Starting`);
    console.log(`📍 Request ID: ${requestId}`);
    console.log(`⏰ Timestamp: ${new Date().toISOString()}`);
    console.log(`📊 Input:`, JSON.stringify(context.input, null, 2));
    console.log('='.repeat(60));
    
    try {
      const result = await next();
      const duration = Date.now() - startTime;
      
      console.log('\n' + '='.repeat(60));
      if (result.success) {
        console.log(`✅ [MIDDLEWARE] ${action.toUpperCase()} - SUCCESS`);
        console.log(`⚡ Duration: ${duration}ms`);
      } else {
        console.log(`❌ [MIDDLEWARE] ${action.toUpperCase()} - FAILED`);
        console.log(`⚡ Duration: ${duration}ms`);
        console.log(`🔥 Error: ${result.error}`);
      }
      console.log(`📍 Request ID: ${requestId}`);
      console.log('='.repeat(60) + '\n');
      
      return {
        ...result,
        metadata: {
          ...result.metadata,
          logging: {
            action,
            duration,
            level,
            timestamp: new Date().toISOString(),
            requestId
          }
        }
      };
    } catch (error) {
      const duration = Date.now() - startTime;
      console.log('\n' + '='.repeat(60));
      console.log(`💥 [MIDDLEWARE] ${action.toUpperCase()} - CRASHED`);
      console.log(`⚡ Duration: ${duration}ms`);
      console.log(`🔥 Error:`, error);
      console.log(`📍 Request ID: ${requestId}`);
      console.log('='.repeat(60) + '\n');
      
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown middleware error',
        metadata: {
          ...context.metadata,
          logging: {
            action,
            duration,
            level: 'error',
            timestamp: new Date().toISOString(),
            error: error instanceof Error ? error.message : 'Unknown error',
            requestId
          }
        }
      };
    }
  };
}

/**
 * Server-safe error tracking middleware with enhanced visibility
 */
export function serverErrorTrackingMiddleware(action: string): ServerMiddlewareFunction {
  return async (context: ServerMiddlewareContext, next: () => Promise<ServerMiddlewareResult>) => {
    try {
      const result = await next();
      
      if (!result.success && result.error) {
        console.log('\n' + '⚠️ '.repeat(20));
        console.log(`🔍 [ERROR-TRACKER] Caught error in ${action.toUpperCase()}`);
        console.log(`❌ Error: ${result.error}`);
        console.log(`📋 Context:`, JSON.stringify(context.input, null, 2));
        console.log(`⏰ Time: ${new Date().toISOString()}`);
        console.log('⚠️ '.repeat(20) + '\n');
        
        return {
          ...result,
          metadata: {
            ...result.metadata,
            errorTracking: {
              action,
              error: result.error,
              timestamp: new Date().toISOString(),
              tracked: true
            }
          }
        };
      }
      
      return result;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      
      console.log('\n' + '🚨 '.repeat(20));
      console.log(`💥 [ERROR-TRACKER] UNHANDLED ERROR in ${action.toUpperCase()}`);
      console.log(`❌ Error: ${errorMessage}`);
      console.log(`📋 Context:`, JSON.stringify(context.input, null, 2));
      console.log(`⏰ Time: ${new Date().toISOString()}`);
      console.log(`📍 Stack:`, error instanceof Error ? error.stack : 'No stack trace');
      console.log('🚨 '.repeat(20) + '\n');
      
      return {
        success: false,
        error: errorMessage,
        metadata: {
          ...context.metadata,
          errorTracking: {
            action,
            error: errorMessage,
            timestamp: new Date().toISOString(),
            tracked: true,
            unhandled: true
          }
        }
      };
    }
  };
}

/**
 * Server-safe rate limiting middleware (simple in-memory implementation)
 */
const rateLimitStore = new Map<string, { count: number; resetTime: number }>();

export interface ServerRateLimitConfig {
  windowMs: number;  // Time window in milliseconds
  maxRequests: number;  // Maximum requests per window
}

export const serverRateLimitConfigs = {
  strict: { windowMs: 60000, maxRequests: 5 },    // 5 requests per minute
  moderate: { windowMs: 60000, maxRequests: 10 }, // 10 requests per minute
  login: { windowMs: 60000, maxRequests: 3 },     // 3 login attempts per minute
  general: { windowMs: 60000, maxRequests: 20 }   // 20 requests per minute
};

export function serverRateLimitMiddleware(
  action: string, 
  config: ServerRateLimitConfig
): ServerMiddlewareFunction {
  return async (context: ServerMiddlewareContext, next: () => Promise<ServerMiddlewareResult>) => {
    const key = `${action}:server`; // Simple key for server-side rate limiting
    const now = Date.now();
    const window = rateLimitStore.get(key);
    
    console.log('\n' + '🚦 '.repeat(15));
    console.log(`⏱️  [RATE-LIMIT] Checking ${action.toUpperCase()}`);
    
    if (!window || now > window.resetTime) {
      // New window or expired window
      rateLimitStore.set(key, {
        count: 1,
        resetTime: now + config.windowMs
      });
      console.log(`✨ [RATE-LIMIT] New window started - 1/${config.maxRequests} requests`);
      console.log(`⏰ Window resets at: ${new Date(now + config.windowMs).toISOString()}`);
    } else if (window.count >= config.maxRequests) {
      // Rate limit exceeded
      const resetIn = Math.ceil((window.resetTime - now) / 1000);
      
      console.log(`🚫 [RATE-LIMIT] EXCEEDED for ${action.toUpperCase()}`);
      console.log(`❌ Attempts: ${window.count}/${config.maxRequests}`);
      console.log(`⏱️  Reset in: ${resetIn} seconds`);
      console.log(`⏰ Reset time: ${new Date(window.resetTime).toISOString()}`);
      console.log('🚦 '.repeat(15) + '\n');
      
      return {
        success: false,
        error: `Rate limit exceeded. Try again in ${resetIn} seconds.`,
        metadata: {
          ...context.metadata,
          rateLimit: {
            action,
            exceeded: true,
            resetIn,
            maxRequests: config.maxRequests,
            windowMs: config.windowMs,
            currentCount: window.count
          }
        }
      };
    } else {
      // Increment counter
      window.count++;
      console.log(`✅ [RATE-LIMIT] Request allowed - ${window.count}/${config.maxRequests} requests`);
      const resetIn = Math.ceil((window.resetTime - now) / 1000);
      console.log(`⏱️  Reset in: ${resetIn} seconds`);
    }
    console.log('🚦 '.repeat(15) + '\n');
    
    const result = await next();
    
    // Add rate limit info to metadata
    const currentWindow = rateLimitStore.get(key);
    return {
      ...result,
      metadata: {
        ...result.metadata,
        rateLimit: {
          action,
          remaining: config.maxRequests - (currentWindow?.count || 0),
          resetTime: currentWindow?.resetTime || now + config.windowMs,
          maxRequests: config.maxRequests,
          windowMs: config.windowMs,
          currentCount: currentWindow?.count || 0
        }
      }
    };
  };
}

/**
 * Server-safe validation middleware with enhanced visibility
 */
export function serverValidationMiddleware<T>(
  validator: (data: any) => { success: boolean; error?: string; data?: T }
): ServerMiddlewareFunction {
  return async (context: ServerMiddlewareContext, next: () => Promise<ServerMiddlewareResult>) => {
    console.log('\n' + '🔍 '.repeat(15));
    console.log(`📝 [VALIDATOR] Validating input data...`);
    console.log(`📊 Raw input:`, JSON.stringify(context.input, null, 2));
    
    try {
      const validation = validator(context.input);
      
      if (!validation.success) {
        console.log(`❌ [VALIDATOR] Validation FAILED`);
        console.log(`🔥 Error: ${validation.error}`);
        console.log('🔍 '.repeat(15) + '\n');
        
        return {
          success: false,
          error: validation.error || 'Validation failed',
          metadata: {
            ...context.metadata,
            validation: {
              failed: true,
              error: validation.error,
              timestamp: new Date().toISOString()
            }
          }
        };
      }
      
      console.log(`✅ [VALIDATOR] Validation PASSED`);
      
      // Update context with validated data
      if (validation.data) {
        context.input = validation.data;
        console.log(`🔄 [VALIDATOR] Data cleaned/transformed`);
        console.log(`📊 Clean input:`, JSON.stringify(validation.data, null, 2));
      }
      console.log('🔍 '.repeat(15) + '\n');
      
      const result = await next();
      
      return {
        ...result,
        metadata: {
          ...result.metadata,
          validation: {
            passed: true,
            timestamp: new Date().toISOString(),
            hasTransform: !!validation.data
          }
        }
      };
    } catch (error) {
      console.log(`💥 [VALIDATOR] Validation CRASHED`);
      console.log(`🔥 Error:`, error);
      console.log('🔍 '.repeat(15) + '\n');
      
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Validation error',
        metadata: {
          ...context.metadata,
          validation: {
            failed: true,
            error: error instanceof Error ? error.message : 'Validation error',
            crashed: true,
            timestamp: new Date().toISOString()
          }
        }
      };
    }
  };
}