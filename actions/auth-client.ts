import AsyncStorage from '@react-native-async-storage/async-storage';
import base64 from 'react-native-base64';
import { z } from "zod";

// JWT secret - in production, use environment variable
const JWT_SECRET = "your-super-secret-jwt-key-change-in-production";
const JWT_EXPIRES_IN = 24 * 60 * 60; // 24 hours in seconds

// Storage keys
const AUTH_TOKEN_KEY = 'auth_token';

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

// Validation schemas
const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

const signupSchema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  confirmPassword: z.string().min(1, "Please confirm your password"),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

// Types
export interface LoginResponse {
  success: boolean;
  message: string;
  user?: {
    id: string;
    email: string;
    fullName: string;
    role: string;
  };
  token?: string;
  error?: string;
  metadata?: any;
}

export interface SignupResponse {
  success: boolean;
  message: string;
  user?: {
    id: string;
    email: string;
    fullName: string;
    role: string;
  };
  token?: string;
  error?: string;
  metadata?: any;
}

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

// In-memory token storage (backed by AsyncStorage)
let currentToken: string | null = null;

/**
 * Load token from AsyncStorage
 */
async function loadTokenFromStorage(): Promise<string | null> {
  try {
    const token = await AsyncStorage.getItem(AUTH_TOKEN_KEY);
    if (token) {
      currentToken = token;
    }
    return token;
  } catch (error) {
    return null;
  }
}

/**
 * Save token to AsyncStorage
 */
async function saveTokenToStorage(token: string): Promise<void> {
  try {
    await AsyncStorage.setItem(AUTH_TOKEN_KEY, token);
    currentToken = token;
  } catch (error) {
    // Silent error handling
  }
}

/**
 * Clear token from AsyncStorage
 */
async function clearTokenFromStorage(): Promise<void> {
  try {
    await AsyncStorage.removeItem(AUTH_TOKEN_KEY);
    currentToken = null;
  } catch (error) {
    // Silent error handling
  }
}

/**
 * Simple JWT-like token generation for React Native
 * In production, use a proper JWT library or backend-generated tokens
 */
function generateToken(user: User): string {
  try {
    
    const payload: JWTPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + JWT_EXPIRES_IN,
    };

    // Use react-native-base64 for cross-platform compatibility
    const payloadString = JSON.stringify(payload);
    
    const encodedPayload = base64.encode(payloadString);
    
    // Create a simple signature (not cryptographically secure)
    const signature = base64.encode(JWT_SECRET + payloadString);
    
    const token = `${encodedPayload}.${signature}`;
    // Client-side logging removed for cleaner server logs
    
    return token;
  } catch (error) {
    // Client-side logging removed for cleaner server logs
    throw error;
  }
}

/**
 * Verify token (simple implementation)
 * In production, use proper JWT verification
 */
function verifyToken(token: string): JWTPayload | null {
  try {
    // Client-side logging removed for cleaner server logs
    
    const [encodedPayload, signature] = token.split('.');
    
    if (!encodedPayload || !signature) {
      // Client-side logging removed for cleaner server logs
      return null;
    }

    // Decode payload using react-native-base64
    const payloadString = base64.decode(encodedPayload);
    // Client-side logging removed for cleaner server logs
    
    const payload: JWTPayload = JSON.parse(payloadString);
    // Client-side logging removed for cleaner server logs
    
    // Check if token has expired
    if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) {
      // Client-side logging removed for cleaner server logs
      return null;
    }
    
    // Simple signature verification (not cryptographically secure)
    const expectedSignature = base64.encode(JWT_SECRET + payloadString);
    if (signature !== expectedSignature) {
      // Client-side logging removed for cleaner server logs
      return null;
    }
    
    // Client-side logging removed for cleaner server logs
    return payload;
  } catch (error) {
    // Client-side logging removed for cleaner server logs
    return null;
  }
}

/**
 * Authenticate user and create JWT session
 */
export async function loginUser(credentials: { email: string; password: string }): Promise<LoginResponse> {
  try {
    // Client-side logging removed for cleaner server logs
    
    // Validate input
    const validation = loginSchema.safeParse(credentials);
    if (!validation.success) {
      // Client-side logging removed for cleaner server logs
      return {
        success: false,
        message: "Validation failed",
        error: validation.error.issues[0]?.message || "Invalid input",
      };
    }

    const { email, password } = credentials;

    // Find user in mock database
    const user = mockUsers.find(
      (u) => u.email === email && u.password === password
    );

    if (!user) {
      // Client-side logging removed for cleaner server logs
      return {
        success: false,
        message: "Invalid credentials",
        error: "Email or password is incorrect",
      };
    }

    // Client-side logging removed for cleaner server logs
    
    // Generate JWT token
    const token = generateToken(user);
    
    // Store token in AsyncStorage
    await saveTokenToStorage(token);

    // Client-side logging removed for cleaner server logs
    return {
      success: true,
      message: "Login successful",
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
      },
      token,
    };
  } catch (error) {
    // Client-side logging removed for cleaner server logs
    return {
      success: false,
      message: "Internal server error",
      error: "An unexpected error occurred",
    };
  }
}

/**
 * Register new user and create JWT session
 */
export async function signupUser(userData: { 
  fullName: string; 
  email: string; 
  password: string; 
  confirmPassword: string; 
}): Promise<SignupResponse> {
  try {
    // Validate input
    const validation = signupSchema.safeParse(userData);
    
    if (!validation.success) {
      return {
        success: false,
        message: "Validation failed",
        error: validation.error.issues[0]?.message || "Invalid input",
      };
    }

    const { fullName, email, password } = userData;

    // Check if user already exists
    const existingUser = mockUsers.find((u) => u.email === email);
    if (existingUser) {
      return {
        success: false,
        message: "User already exists",
        error: "An account with this email already exists",
      };
    }

    // Create new user (in production, hash password and save to database)
    const newUser = {
      id: (mockUsers.length + 1).toString(),
      email,
      password, // In production, hash this password
      fullName,
      role: "user",
    };

    // Add to mock database
    mockUsers.push(newUser);

    // Generate JWT token
    const token = generateToken(newUser);
    
    // Store token in AsyncStorage
    await saveTokenToStorage(token);

    return {
      success: true,
      message: "Account created successfully",
      user: {
        id: newUser.id,
        email: newUser.email,
        fullName: newUser.fullName,
        role: newUser.role,
      },
      token,
    };
  } catch (error) {
    // Client-side logging removed for cleaner server logs
    return {
      success: false,
      message: "Internal server error",
      error: "An unexpected error occurred",
    };
  }
}

/**
 * Logout user and clear JWT token
 */
export async function logoutUser(): Promise<{ success: boolean; message: string }> {
  try {
    // Clear token from AsyncStorage
    await clearTokenFromStorage();

    return {
      success: true,
      message: "Logout successful",
    };
  } catch (error) {
    // Client-side logging removed for cleaner server logs
    return {
      success: false,
      message: "Logout failed",
    };
  }
}

/**
 * Get current user from JWT token
 */
export async function getCurrentUser(): Promise<User | null> {
  try {
    // Client-side logging removed for cleaner server logs
    
    // Load token from storage if not in memory
    if (!currentToken) {
      await loadTokenFromStorage();
    }
    
    // Client-side logging removed for cleaner server logs
    
    if (!currentToken) {
      // Client-side logging removed for cleaner server logs
      return null;
    }

    // Client-side logging removed for cleaner server logs
    const decoded = verifyToken(currentToken);
    if (!decoded) {
      // Client-side logging removed for cleaner server logs
      // Token is invalid, clear it
      await clearTokenFromStorage();
      return null;
    }

    // Client-side logging removed for cleaner server logs
    // Find user in database
    const user = mockUsers.find(u => u.id === decoded.userId);
    if (!user) {
      // Client-side logging removed for cleaner server logs
      // User not found, clear token
      await clearTokenFromStorage();
      return null;
    }

    // Client-side logging removed for cleaner server logs
    return {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
    };
  } catch (error) {
    // Client-side logging removed for cleaner server logs
    return null;
  }
}

/**
 * Check if user is authenticated
 */
export async function isAuthenticated(): Promise<boolean> {
  try {
    // Client-side logging removed for cleaner server logs
    
    // Load token from storage if not in memory
    if (!currentToken) {
      await loadTokenFromStorage();
    }
    
    // Client-side logging removed for cleaner server logs
    
    if (!currentToken) {
      // Client-side logging removed for cleaner server logs
      return false;
    }

    // Client-side logging removed for cleaner server logs
    const decoded = verifyToken(currentToken);
    
    if (!decoded) {
      // Client-side logging removed for cleaner server logs
      // Token is invalid, clear it
      await clearTokenFromStorage();
      return false;
    }

    // Client-side logging removed for cleaner server logs
    return true;
  } catch (error) {
    // Client-side logging removed for cleaner server logs
    return false;
  }
}

/**
 * Get JWT token
 */
export async function getAuthToken(): Promise<string | null> {
  try {
    if (!currentToken) {
      await loadTokenFromStorage();
    }
    
    if (!currentToken) {
      return null;
    }

    const decoded = verifyToken(currentToken);
    if (!decoded) {
      // Token is invalid, clear it
      await clearTokenFromStorage();
      return null;
    }

    return currentToken;
  } catch (error) {
    // Client-side logging removed for cleaner server logs
    return null;
  }
}

/**
 * Validate JWT token
 */
export async function validateToken(token: string): Promise<boolean> {
  try {
    const decoded = verifyToken(token);
    return !!decoded;
  } catch (error) {
    return false;
  }
}

/**
 * Refresh JWT token
 */
export async function refreshToken(): Promise<string | null> {
  try {
    if (!currentToken) {
      await loadTokenFromStorage();
    }
    
    if (!currentToken) {
      return null;
    }

    const decoded = verifyToken(currentToken);
    if (!decoded) {
      return null;
    }

    // Find user and generate new token
    const user = mockUsers.find(u => u.id === decoded.userId);
    if (!user) {
      return null;
    }

    const newToken = generateToken(user);
    await saveTokenToStorage(newToken);

    return newToken;
  } catch (error) {
    // Client-side logging removed for cleaner server logs
    return null;
  }
}

/**
 * Set auth token (useful for restoring sessions)
 */
export async function setAuthToken(token: string): Promise<boolean> {
  try {
    const decoded = verifyToken(token);
    if (!decoded) {
      return false;
    }

    await saveTokenToStorage(token);
    return true;
  } catch (error) {
    // Client-side logging removed for cleaner server logs
    return false;
  }
}