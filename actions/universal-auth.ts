import { z } from "zod";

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

// Mock user database - in production, this would be a real database
const mockUsers = [
  {
    id: "1",
    email: "demo@demo.com",
    password: "123",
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

const JWT_SECRET = "your-super-secret-jwt-key-change-in-production";
const JWT_EXPIRES_IN = 24 * 60 * 60; // 24 hours in seconds

// Universal base64 encoding/decoding functions
function universalBase64Encode(str: string): string {
  if (typeof Buffer !== 'undefined') {
    // Server-side (Node.js)
    return Buffer.from(str, 'utf-8').toString('base64');
  } else if (typeof btoa !== 'undefined') {
    // Client-side (browser)
    return btoa(unescape(encodeURIComponent(str)));
  } else {
    // React Native - use a polyfill or manual implementation
    // For now, let's use a simple manual implementation
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
    let result = '';
    let i = 0;
    
    while (i < str.length) {
      const a = str.charCodeAt(i++);
      const b = i < str.length ? str.charCodeAt(i++) : 0;
      const c = i < str.length ? str.charCodeAt(i++) : 0;
      
      const bitmap = (a << 16) | (b << 8) | c;
      
      result += chars.charAt((bitmap >> 18) & 63);
      result += chars.charAt((bitmap >> 12) & 63);
      result += i - 2 < str.length ? chars.charAt((bitmap >> 6) & 63) : '=';
      result += i - 1 < str.length ? chars.charAt(bitmap & 63) : '=';
    }
    
    return result;
  }
}

function universalBase64Decode(str: string): string {
  if (typeof Buffer !== 'undefined') {
    // Server-side (Node.js)
    return Buffer.from(str, 'base64').toString('utf-8');
  } else if (typeof atob !== 'undefined') {
    // Client-side (browser)
    return decodeURIComponent(escape(atob(str)));
  } else {
    // React Native - manual implementation
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
    let result = '';
    let i = 0;
    
    str = str.replace(/[^A-Za-z0-9+/]/g, '');
    
    while (i < str.length) {
      const encoded1 = chars.indexOf(str.charAt(i++));
      const encoded2 = chars.indexOf(str.charAt(i++));
      const encoded3 = chars.indexOf(str.charAt(i++));
      const encoded4 = chars.indexOf(str.charAt(i++));
      
      const bitmap = (encoded1 << 18) | (encoded2 << 12) | (encoded3 << 6) | encoded4;
      
      result += String.fromCharCode((bitmap >> 16) & 255);
      if (encoded3 !== 64) result += String.fromCharCode((bitmap >> 8) & 255);
      if (encoded4 !== 64) result += String.fromCharCode(bitmap & 255);
    }
    
    return result;
  }
}

/**
 * Universal JWT-like token generation
 */
export function generateToken(user: User): string {
  try {
    console.log('generateToken: Creating token for user:', user.email);
    
    const payload: JWTPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + JWT_EXPIRES_IN,
    };

    const payloadString = JSON.stringify(payload);
    console.log('generateToken: Payload string:', payloadString);
    
    const encodedPayload = universalBase64Encode(payloadString);
    console.log('generateToken: Encoded payload length:', encodedPayload.length);
    
    // Create a simple signature
    const signature = universalBase64Encode(JWT_SECRET + payloadString);
    console.log('generateToken: Signature length:', signature.length);
    
    const token = `${encodedPayload}.${signature}`;
    console.log('generateToken: Generated token length:', token.length);
    
    return token;
  } catch (error) {
    console.error('generateToken: Error generating token:', error);
    throw error;
  }
}

/**
 * Universal token verification
 */
export function verifyToken(token: string): JWTPayload | null {
  try {
    console.log('verifyToken: Verifying token, length:', token.length);
    
    const [encodedPayload, signature] = token.split('.');
    
    if (!encodedPayload || !signature) {
      console.log('verifyToken: Invalid token format');
      return null;
    }

    // Decode payload using universal base64
    const payloadString = universalBase64Decode(encodedPayload);
    console.log('verifyToken: Decoded payload string:', payloadString);
    
    const payload: JWTPayload = JSON.parse(payloadString);
    console.log('verifyToken: Parsed payload:', payload);
    
    // Check if token has expired
    if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) {
      console.log("verifyToken: Token has expired");
      return null;
    }
    
    // Simple signature verification
    const expectedSignature = universalBase64Encode(JWT_SECRET + payloadString);
    if (signature !== expectedSignature) {
      console.log("verifyToken: Invalid token signature");
      return null;
    }
    
    console.log('verifyToken: Token verified successfully');
    return payload;
  } catch (error) {
    console.error("verifyToken: Token verification failed:", error);
    return null;
  }
}

/**
 * Get current user from JWT token (universal)
 */
export async function getCurrentUser(token?: string): Promise<User | null> {
  try {
    console.log('getCurrentUser: Getting current user...');
    
    if (!token) {
      console.log('getCurrentUser: No token provided, returning null');
      return null;
    }

    console.log('getCurrentUser: Verifying token...');
    const decoded = verifyToken(token);
    if (!decoded) {
      console.log('getCurrentUser: Token verification failed');
      return null;
    }

    console.log('getCurrentUser: Token verified, looking for user in database...');
    // Find user in database
    const user = mockUsers.find(u => u.id === decoded.userId);
    if (!user) {
      console.log('getCurrentUser: User not found in database');
      return null;
    }

    console.log('getCurrentUser: User found:', user.email);
    return {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
    };
  } catch (error) {
    console.error("getCurrentUser: Get current user error:", error);
    return null;
  }
}