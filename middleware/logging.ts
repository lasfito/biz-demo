import { Platform } from 'react-native';
import { LogEntry, MiddlewareContext, MiddlewareFunction, MiddlewareResult } from './types';

export interface LoggingMiddlewareOptions {
  level?: 'info' | 'warn' | 'error' | 'debug';
  includeUser?: boolean;
  includeMetadata?: boolean;
  customLogger?: (entry: LogEntry) => void;
}

/**
 * Logging middleware for tracking actions and debugging
 */
export function loggingMiddleware(
  action: string,
  options: LoggingMiddlewareOptions = {}
): MiddlewareFunction {
  const {
    level = 'info',
    includeUser = true,
    includeMetadata = true,
    customLogger
  } = options;

  return async (context: MiddlewareContext, next: () => Promise<MiddlewareResult>) => {
    const startTime = Date.now();
    
    // Create log entry
    const logEntry: LogEntry = {
      level,
      message: `Starting action: ${action}`,
      timestamp: startTime,
      action,
      userId: context.user?.id,
      metadata: includeMetadata ? {
        platform: context.metadata.platform,
        requestId: context.metadata.requestId,
        ...(includeUser && context.user ? {
          userEmail: context.user.email,
          userRole: context.user.role
        } : {})
      } : undefined
    };

    // Log start
    if (customLogger) {
      customLogger(logEntry);
    } else {
      console.log(`[${action}] Starting...`, logEntry);
    }

    try {
      // Execute next middleware or final handler
      const result = await next();
      
      // Calculate execution time
      const executionTime = Date.now() - startTime;
      
      // Log success
      const successLogEntry: LogEntry = {
        level: 'info',
        message: `Action completed: ${action}`,
        timestamp: Date.now(),
        action,
        userId: context.user?.id,
        metadata: {
          executionTime,
          success: result.success,
          ...(result.error && { error: result.error }),
          ...(includeMetadata && {
            platform: context.metadata.platform,
            requestId: context.metadata.requestId
          })
        }
      };

      if (customLogger) {
        customLogger(successLogEntry);
      } else {
        console.log(`[${action}] Completed in ${executionTime}ms`, successLogEntry);
      }

      return result;
    } catch (error) {
      // Calculate execution time
      const executionTime = Date.now() - startTime;
      
      // Log error
      const errorLogEntry: LogEntry = {
        level: 'error',
        message: `Action failed: ${action}`,
        timestamp: Date.now(),
        action,
        userId: context.user?.id,
        metadata: {
          executionTime,
          error: error instanceof Error ? error.message : 'Unknown error',
          stack: error instanceof Error ? error.stack : undefined,
          ...(includeMetadata && {
            platform: context.metadata.platform,
            requestId: context.metadata.requestId
          })
        }
      };

      if (customLogger) {
        customLogger(errorLogEntry);
      } else {
        console.error(`[${action}] Failed after ${executionTime}ms`, errorLogEntry);
      }

      throw error;
    }
  };
}

/**
 * Performance monitoring middleware
 */
export function performanceMiddleware(action: string): MiddlewareFunction {
  return loggingMiddleware(action, { level: 'debug' });
}

/**
 * Error tracking middleware
 */
export function errorTrackingMiddleware(action: string): MiddlewareFunction {
  return async (context: MiddlewareContext, next: () => Promise<MiddlewareResult>) => {
    try {
      return await next();
    } catch (error) {
      // Log detailed error information
      const errorLogEntry: LogEntry = {
        level: 'error',
        message: `Unhandled error in action: ${action}`,
        timestamp: Date.now(),
        action,
        userId: context.user?.id,
        metadata: {
          error: error instanceof Error ? error.message : 'Unknown error',
          stack: error instanceof Error ? error.stack : undefined,
          platform: context.metadata.platform,
          requestId: context.metadata.requestId,
          userAgent: Platform.OS,
          ...(context.user && {
            userEmail: context.user.email,
            userRole: context.user.role
          })
        }
      };

      // In production, you might want to send this to an error tracking service
      console.error(`[ERROR] ${action}:`, errorLogEntry);
      
      throw error;
    }
  };
}
