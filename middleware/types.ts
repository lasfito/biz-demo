export interface MiddlewareContext<T = any> {
  data: T;
  user?: {
    id: string;
    email: string;
    fullName: string;
    role: string;
  };
  metadata: {
    timestamp: number;
    requestId: string;
    platform: 'ios' | 'android' | 'web';
  };
}

export interface MiddlewareResult<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  metadata?: Record<string, any>;
}

export type MiddlewareFunction<T = any, R = any> = (
  context: MiddlewareContext<T>,
  next: () => Promise<MiddlewareResult<R>>
) => Promise<MiddlewareResult<R>>;

export interface MiddlewareChain<T = any, R = any> {
  execute: (context: MiddlewareContext<T>) => Promise<MiddlewareResult<R>>;
  use: (middleware: MiddlewareFunction<T, R>) => MiddlewareChain<T, R>;
}

export interface RateLimitConfig {
  maxRequests: number;
  windowMs: number;
}

export interface ValidationSchema<T = any> {
  validate: (data: any) => { success: boolean; data?: T; error?: string };
}

export interface LogEntry {
  level: 'info' | 'warn' | 'error' | 'debug';
  message: string;
  timestamp: number;
  userId?: string;
  action?: string;
  metadata?: Record<string, any>;
}
