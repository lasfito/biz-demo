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

// Server-side token utilities (no AsyncStorage)

/**
 * Simple JWT-like token generation (server-safe)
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

    // Use Buffer for server-side base64 encoding
    const payloadString = JSON.stringify(payload);
    console.log('generateToken: Payload string:', payloadString);
    
    const encodedPayload = Buffer.from(payloadString, 'utf-8').toString('base64');
    console.log('generateToken: Encoded payload length:', encodedPayload.length);
    
    // Create a simple signature (not cryptographically secure)
    const signature = Buffer.from(JWT_SECRET + payloadString, 'utf-8').toString('base64');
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
 * Verify token (server-safe implementation)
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

    // Decode payload using Buffer for server-side
    const payloadString = Buffer.from(encodedPayload, 'base64').toString('utf-8');
    console.log('verifyToken: Decoded payload string:', payloadString);
    
    const payload: JWTPayload = JSON.parse(payloadString);
    console.log('verifyToken: Parsed payload:', payload);
    
    // Check if token has expired
    if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) {
      console.log("verifyToken: Token has expired");
      return null;
    }
    
    // Simple signature verification (not cryptographically secure)
    const expectedSignature = Buffer.from(JWT_SECRET + payloadString, 'utf-8').toString('base64');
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
 * Logout user (server-side - no storage clearing)
 */
export async function logoutUser(): Promise<{ success: boolean; message: string }> {
  try {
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
 * Get current user from JWT token (server-side - requires token parameter)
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

/**
 * Check if user is authenticated (server-side - requires token parameter)
 */
export async function isAuthenticated(token?: string): Promise<boolean> {
  try {
    console.log('isAuthenticated: Checking authentication status...');
    
    if (!token) {
      console.log('isAuthenticated: No token provided, user not authenticated');
      return false;
    }

    console.log('isAuthenticated: Token found, verifying...');
    const decoded = verifyToken(token);
    
    if (!decoded) {
      console.log('isAuthenticated: Token verification failed');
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
 * Validate JWT token (server-side)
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
 * Refresh JWT token (server-side)
 */
export async function refreshToken(currentToken: string): Promise<string | null> {
  try {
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
    return newToken;
  } catch (error) {
    console.error("Refresh token error:", error);
    return null;
  }
}

// Server-safe validation functions
const serverLoginValidator = (data: any) => {
  try {
    const validation = loginSchema.safeParse(data);
    if (!validation.success) {
      return {
        success: false,
        error: validation.error.issues[0]?.message || "Invalid input"
      };
    }
    return { success: true, data: validation.data };
  } catch (error) {
    return { success: false, error: "Validation error" };
  }
};

const serverSignupValidator = (data: any) => {
  try {
    const validation = signupSchema.safeParse(data);
    if (!validation.success) {
      return {
        success: false,
        error: validation.error.issues[0]?.message || "Invalid input"
      };
    }
    return { success: true, data: validation.data };
  } catch (error) {
    return { success: false, error: "Validation error" };
  }
};

/**
 * Enhanced login with server-safe middleware
 */
export async function loginUserWithMiddleware(
  credentials: { email: string; password: string }
): Promise<LoginResponse> {
  try {
    const chain = ServerMiddlewareChain.create<typeof credentials, LoginResponse>()
      .use(serverLoggingMiddleware('login', { level: 'info' }))
      .use(serverErrorTrackingMiddleware('login'))
      .use(serverRateLimitMiddleware('login', serverRateLimitConfigs.login))
      .use(serverValidationMiddleware(serverLoginValidator));

    const context = createServerMiddlewareContext(credentials);
    
    const result = await chain.execute(context);
    
    if (result.success) {
      const loginResult = await loginUser(context.input);
      return {
        ...loginResult,
        metadata: result.metadata
      };
    }
    
    return {
      success: false,
      message: 'Middleware validation failed',
      error: result.error || 'Unknown middleware error',
      metadata: result.metadata
    };
  } catch (error) {
    return {
      success: false,
      message: 'Login failed',
      error: error instanceof Error ? error.message : 'An unexpected error occurred'
    };
  }
}

/**
 * Enhanced signup with server-safe middleware
 */
export async function signupUserWithMiddleware(
  userData: { fullName: string; email: string; password: string; confirmPassword: string }
): Promise<SignupResponse> {
  try {
    const chain = ServerMiddlewareChain.create<typeof userData, SignupResponse>()
      .use(serverLoggingMiddleware('signup', { level: 'info' }))
      .use(serverErrorTrackingMiddleware('signup'))
      .use(serverRateLimitMiddleware('signup', serverRateLimitConfigs.strict))
      .use(serverValidationMiddleware(serverSignupValidator));

    const context = createServerMiddlewareContext(userData);
    
    const result = await chain.execute(context);
    
    if (result.success) {
      const signupResult = await signupUser(context.input);
      return {
        ...signupResult,
        metadata: result.metadata
      };
    }
    
    return {
      success: false,
      message: 'Middleware validation failed',
      error: result.error || 'Unknown middleware error',
      metadata: result.metadata
    };
  } catch (error) {
    return {
      success: false,
      message: 'Signup failed',
      error: error instanceof Error ? error.message : 'An unexpected error occurred'
    };
  }
}

/**
 * Enhanced logout with server-safe middleware
 */
export async function logoutUserWithMiddleware(): Promise<{ success: boolean; message: string; metadata?: any }> {
  try {
    const chain = ServerMiddlewareChain.create<void, { success: boolean; message: string }>()
      .use(serverLoggingMiddleware('logout', { level: 'info' }))
      .use(serverErrorTrackingMiddleware('logout'));

    const context = createServerMiddlewareContext(undefined);
    
    const result = await chain.execute(context);
    
    if (result.success) {
      const logoutResult = await logoutUser();
      return {
        ...logoutResult,
        metadata: result.metadata
      };
    }
    
    return {
      success: false,
      message: 'Middleware validation failed',
      metadata: result.metadata
    };
  } catch (error) {
    return {
      success: false,
      message: 'Logout failed'
    };
  }
}

/**
 * Enhanced get current user with server-safe middleware
 */
export async function getCurrentUserWithMiddleware(token?: string): Promise<User | null> {
  try {
    const chain = ServerMiddlewareChain.create<string | undefined, User | null>()
      .use(serverLoggingMiddleware('getCurrentUser', { level: 'debug' }))
      .use(serverErrorTrackingMiddleware('getCurrentUser'));

    const context = createServerMiddlewareContext(token);
    
    const result = await chain.execute(context);
    
    if (result.success) {
      return await getCurrentUser(context.input);
    }
    
    return null;
  } catch (error) {
    console.error('Error getting current user:', error);
    return null;
  }
}

/**
 * Example of a protected admin action with server-safe middleware
 */
export async function adminOnlyActionWithMiddleware(
  actionData: { action: string; data: any }
): Promise<{ success: boolean; message: string; data?: any; metadata?: any }> {
  try {
    const chain = ServerMiddlewareChain.create<typeof actionData, { success: boolean; message: string; data?: any }>()
      .use(serverLoggingMiddleware('adminAction', { level: 'info' }))
      .use(serverErrorTrackingMiddleware('adminAction'))
      .use(serverRateLimitMiddleware('adminAction', serverRateLimitConfigs.moderate));

    const context = createServerMiddlewareContext(actionData);
    
    const result = await chain.execute(context);
    
    if (result.success) {
      return {
        success: true,
        message: 'Admin action completed successfully',
        data: context.input.data,
        metadata: result.metadata
      };
    }
    
    return {
      success: false,
      message: 'Middleware validation failed',
      metadata: result.metadata
    };
  } catch (error) {
    return {
      success: false,
      message: 'Admin action failed'
    };
  }
}

