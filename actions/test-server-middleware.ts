'use server';

import { getCurrentUserWithServerMiddleware } from './server-auth';
import type { User } from './universal-auth';

/**
 * Server action to test server-side middleware
 * This function runs entirely on the server and can use Node.js APIs like Buffer
 */
export async function testServerMiddlewareAction(token?: string): Promise<{
  success: boolean;
  user?: User | null;
  error?: string;
}> {
  try {
    console.log('[SERVER ACTION] Testing server middleware with token:', token ? 'present' : 'missing');
    
    const user = await getCurrentUserWithServerMiddleware(token);
    
    return {
      success: true,
      user
    };
  } catch (error) {
    console.error('[SERVER ACTION] Server middleware test failed:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown server error'
    };
  }
}