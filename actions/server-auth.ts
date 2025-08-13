'use server';

import { z } from "zod";
import {
  ServerMiddlewareChain,
  createServerMiddlewareContext,
  serverErrorTrackingMiddleware,
  serverLoggingMiddleware,
  serverRateLimitMiddleware,
  serverRateLimitConfigs,
  serverValidationMiddleware
} from '@/middleware/server-middleware';

// JWT secret - in production, use environment variable
const JWT_SECRET = "your-super-secret-jwt-key-change-in-production";
const JWT_EXPIRES_IN = 24 * 60 * 60; // 24 hours in seconds

// Mock user database - in production, this would be a real database
const mockUsers = [
  {
    id: "1",
    email: "demo@demo.com",
    password: "123", // In production, this would be hashed
    fullName: "Demo User",
    role: "user",
  },
  {
    id: "2", 
    email: "admin@admin.com",
    password: "123",
    fullName: "Admin User",
    role: "admin",
  },
];

// Types
export interface User {
  id: string;
  email: string;
  fullName: string;
  role: string;
}

export interface JWTPayload {
  userId: string;
  email: string;
  role: string;
  iat: number;
  exp: number;
}

// Server-side token utilities (Node.js Buffer available)

/**
 * JWT-like token generation (server-only)
 */
function generateToken(user: User): string {
  try {
    console.log('[SERVER] generateToken: Creating token for user:', user.email);
    
    const payload: JWTPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + JWT_EXPIRES_IN,
    };

    // Use Buffer for server-side base64 encoding
    const payloadString = JSON.stringify(payload);
    console.log('[SERVER] generateToken: Payload string:', payloadString);
    
    const encodedPayload = Buffer.from(payloadString, 'utf-8').toString('base64');
    console.log('[SERVER] generateToken: Encoded payload length:', encodedPayload.length);
    
    // Create a simple signature (not cryptographically secure)
    const signature = Buffer.from(JWT_SECRET + payloadString, 'utf-8').toString('base64');
    console.log('[SERVER] generateToken: Signature length:', signature.length);
    
    const token = `${encodedPayload}.${signature}`;
    console.log('[SERVER] generateToken: Generated token length:', token.length);
    
    return token;
  } catch (error) {
    console.error('[SERVER] generateToken: Error generating token:', error);
    throw error;
  }
}

/**
 * Verify token (server-only implementation)
 */
function verifyToken(token: string): JWTPayload | null {
  try {
    console.log('[SERVER] verifyToken: Verifying token, length:', token.length);
    
    const [encodedPayload, signature] = token.split('.');
    
    if (!encodedPayload || !signature) {
      console.log('[SERVER] verifyToken: Invalid token format');
      return null;
    }

    // Decode payload using Buffer for server-side
    const payloadString = Buffer.from(encodedPayload, 'base64').toString('utf-8');
    console.log('[SERVER] verifyToken: Decoded payload string:', payloadString);
    
    const payload: JWTPayload = JSON.parse(payloadString);
    console.log('[SERVER] verifyToken: Parsed payload:', payload);
    
    // Check if token has expired
    if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) {
      console.log("[SERVER] verifyToken: Token has expired");
      return null;
    }
    
    // Simple signature verification (not cryptographically secure)
    const expectedSignature = Buffer.from(JWT_SECRET + payloadString, 'utf-8').toString('base64');
    if (signature !== expectedSignature) {
      console.log("[SERVER] verifyToken: Invalid token signature");
      return null;
    }
    
    console.log('[SERVER] verifyToken: Token verified successfully');
    return payload;
  } catch (error) {
    console.error("[SERVER] verifyToken: Token verification failed:", error);
    return null;
  }
}

/**
 * Get current user from JWT token (server-only)
 */
async function getCurrentUser(token?: string): Promise<User | null> {
  try {
    console.log('[SERVER] getCurrentUser: Getting current user...');
    
    if (!token) {
      console.log('[SERVER] getCurrentUser: No token provided, returning null');
      return null;
    }

    console.log('[SERVER] getCurrentUser: Verifying token...');
    const decoded = verifyToken(token);
    if (!decoded) {
      console.log('[SERVER] getCurrentUser: Token verification failed');
      return null;
    }

    console.log('[SERVER] getCurrentUser: Token verified, looking for user in database...');
    // Find user in database
    const user = mockUsers.find(u => u.id === decoded.userId);
    if (!user) {
      console.log('[SERVER] getCurrentUser: User not found in database');
      return null;
    }

    console.log('[SERVER] getCurrentUser: User found:', user.email);
    return {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
    };
  } catch (error) {
    console.error("[SERVER] getCurrentUser: Get current user error:", error);
    return null;
  }
}

// Server-safe validation functions
const serverCurrentUserValidator = (data: any) => {
  try {
    const schema = z.string().optional();
    const validation = schema.safeParse(data);
    if (!validation.success) {
      return {
        success: false,
        error: validation.error.issues[0]?.message || "Invalid token"
      };
    }
    return { success: true, data: validation.data };
  } catch (error) {
    return { success: false, error: "Validation error" };
  }
};

/**
 * Server action: Get current user with middleware (server-only)
 */
export async function getCurrentUserWithServerMiddleware(token?: string): Promise<User | null> {
  try {
    console.log('[SERVER MIDDLEWARE] Starting getCurrentUser with server middleware');
    
    const chain = ServerMiddlewareChain.create<string | undefined, User | null>()
      .use(serverLoggingMiddleware('getCurrentUser', { level: 'debug' }))
      .use(serverErrorTrackingMiddleware('getCurrentUser'))
      .use(serverValidationMiddleware(serverCurrentUserValidator));

    const context = createServerMiddlewareContext(token);
    
    const result = await chain.execute(context);
    
    if (result.success) {
      const user = await getCurrentUser(context.input);
      console.log('[SERVER MIDDLEWARE] getCurrentUser completed successfully');
      return user;
    }
    
    console.log('[SERVER MIDDLEWARE] getCurrentUser middleware validation failed');
    return null;
  } catch (error) {
    console.error('[SERVER MIDDLEWARE] Error getting current user:', error);
    return null;
  }
}