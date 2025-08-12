import AsyncStorage from '@react-native-async-storage/async-storage';
import base64 from 'react-native-base64';
import { z } from "zod";

// JWT secret - in production, use environment variable
const JWT_SECRET = "your-super-secret-jwt-key-change-in-production";
const JWT_EXPIRES_IN = 24 * 60 * 60; // 24 hours in seconds

// Storage keys
const AUTH_TOKEN_KEY = 'auth_token';
const USER_INFO_KEY = 'user_info';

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
      console.log('loadTokenFromStorage: Token loaded from storage, length:', token.length);
    }
    return token;
  } catch (error) {
    console.error('loadTokenFromStorage: Error loading token:', error);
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
    console.log('saveTokenToStorage: Token saved to storage, length:', token.length);
  } catch (error) {
    console.error('saveTokenToStorage: Error saving token:', error);
  }
}

/**
 * Clear token from AsyncStorage
 */
async function clearTokenFromStorage(): Promise<void> {
  try {
    await AsyncStorage.removeItem(AUTH_TOKEN_KEY);
    currentToken = null;
    console.log('clearTokenFromStorage: Token cleared from storage');
  } catch (error) {
    console.error('clearTokenFromStorage: Error clearing token:', error);
  }
}

/**
 * Simple JWT-like token generation for React Native
 * In production, use a proper JWT library or backend-generated tokens
 */
function generateToken(user: User): string {
  try {
    console.log('generateToken: Creating token for user:', user.email);
    
    const payload: JWTPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + JWT_EXPIRES_IN,
    };

    // Use react-native-base64 for cross-platform compatibility
    const payloadString = JSON.stringify(payload);
    console.log('generateToken: Payload string:', payloadString);
    
    const encodedPayload = base64.encode(payloadString);
    console.log('generateToken: Encoded payload length:', encodedPayload.length);
    
    // Create a simple signature (not cryptographically secure)
    const signature = base64.encode(JWT_SECRET + payloadString);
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
 * Verify token (simple implementation)
 * In production, use proper JWT verification
 */
function verifyToken(token: string): JWTPayload | null {
  try {
    console.log('verifyToken: Verifying token, length:', token.length);
    
    const [encodedPayload, signature] = token.split('.');
    
    if (!encodedPayload || !signature) {
      console.log('verifyToken: Invalid token format');
      return null;
    }

    // Decode payload using react-native-base64
    const payloadString = base64.decode(encodedPayload);
    console.log('verifyToken: Decoded payload string:', payloadString);
    
    const payload: JWTPayload = JSON.parse(payloadString);
    console.log('verifyToken: Parsed payload:', payload);
    
    // Check if token has expired
    if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) {
      console.log("verifyToken: Token has expired");
      return null;
    }
    
    // Simple signature verification (not cryptographically secure)
    const expectedSignature = base64.encode(JWT_SECRET + payloadString);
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
 * Authenticate user and create JWT session
 */
export async function loginUser(credentials: { email: string; password: string }): Promise<LoginResponse> {
  try {
    console.log('loginUser: Starting login process for:', credentials.email);
    
    // Validate input
    const validation = loginSchema.safeParse(credentials);
    if (!validation.success) {
      console.log('loginUser: Validation failed:', validation.error.issues[0]?.message);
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
      console.log('loginUser: User not found or invalid credentials');
      return {
        success: false,
        message: "Invalid credentials",
        error: "Email or password is incorrect",
      };
    }

    console.log('loginUser: User found, generating token...');
    
    // Generate JWT token
    const token = generateToken(user);
    
    // Store token in AsyncStorage
    await saveTokenToStorage(token);

    console.log('loginUser: Login successful for user:', user.email);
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
    console.error("loginUser: Login error:", error);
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
    console.error("Signup error:", error);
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
    console.error("Logout error:", error);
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
    console.log('getCurrentUser: Getting current user...');
    
    // Load token from storage if not in memory
    if (!currentToken) {
      await loadTokenFromStorage();
    }
    
    console.log('getCurrentUser: currentToken exists:', !!currentToken);
    
    if (!currentToken) {
      console.log('getCurrentUser: No token found, returning null');
      return null;
    }

    console.log('getCurrentUser: Verifying token...');
    const decoded = verifyToken(currentToken);
    if (!decoded) {
      console.log('getCurrentUser: Token verification failed, clearing token');
      // Token is invalid, clear it
      await clearTokenFromStorage();
      return null;
    }

    console.log('getCurrentUser: Token verified, looking for user in database...');
    // Find user in database
    const user = mockUsers.find(u => u.id === decoded.userId);
    if (!user) {
      console.log('getCurrentUser: User not found in database, clearing token');
      // User not found, clear token
      await clearTokenFromStorage();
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

/**
 * Check if user is authenticated
 */
export async function isAuthenticated(): Promise<boolean> {
  try {
    console.log('isAuthenticated: Checking authentication status...');
    
    // Load token from storage if not in memory
    if (!currentToken) {
      await loadTokenFromStorage();
    }
    
    console.log('isAuthenticated: currentToken exists:', !!currentToken);
    
    if (!currentToken) {
      console.log('isAuthenticated: No token found, user not authenticated');
      return false;
    }

    console.log('isAuthenticated: Token found, verifying...');
    const decoded = verifyToken(currentToken);
    
    if (!decoded) {
      console.log('isAuthenticated: Token verification failed, clearing token');
      // Token is invalid, clear it
      await clearTokenFromStorage();
      return false;
    }

    console.log('isAuthenticated: Token verified successfully, user is authenticated');
    return true;
  } catch (error) {
    console.error("isAuthenticated: Authentication check error:", error);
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
    console.error("Get auth token error:", error);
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
    console.error("Refresh token error:", error);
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
    console.error("Set auth token error:", error);
    return false;
  }
}
