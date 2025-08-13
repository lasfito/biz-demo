import {
  getCurrentUser,
  isAuthenticated,
  loginUser,
  logoutUser,
  signupUser,
  type LoginResponse,
  type SignupResponse,
  type User
} from '@/actions/auth-client';
import LoadingScreen from '@/components/LoadingScreen';
import { router } from 'expo-router';
import React, { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string, isBiometric?: boolean) => Promise<LoginResponse>;
  signup: (fullName: string, email: string, password: string, confirmPassword: string) => Promise<SignupResponse>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuth, setIsAuth] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    /* console.log('AuthProvider: Starting auth check...'); */
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      /* console.log('AuthProvider: Setting loading to true'); */
      setIsLoading(true);
      
      /* console.log('AuthProvider: Checking if authenticated...'); */
      const authenticated = await isAuthenticated();
      /* console.log('AuthProvider: isAuthenticated result:', authenticated); */
      
      if (authenticated) {
        /* console.log('AuthProvider: User is authenticated, getting current user...'); */
        const currentUser = await getCurrentUser();
        /* console.log('AuthProvider: Current user:', currentUser); */
        setUser(currentUser);
        setIsAuth(true);
      } else {
        /* console.log('AuthProvider: User is not authenticated'); */
        setUser(null);
        setIsAuth(false);
      }
    } catch (error) {
      /* console.error('AuthProvider: Auth check error:', error); */
      setUser(null);
      setIsAuth(false);
    } finally {
      /* console.log('AuthProvider: Setting loading to false and initialized to true'); */
      setIsLoading(false);
      setIsInitialized(true);
    }
  };

  const login = async (email: string, password: string, isBiometric?: boolean): Promise<LoginResponse> => {
    try {
      if (isBiometric) {
        /* console.log('AuthProvider: Biometric login attempt...'); */
        
        // For biometric login, retrieve the stored user credentials
        try {
          const storedUserData = await AsyncStorage.getItem('biometric_user_data');
          console.log('AuthProvider: Checking for stored user data...', storedUserData ? 'Found' : 'Not found');
          
          if (storedUserData) {
            const userData = JSON.parse(storedUserData);
            console.log('AuthProvider: Retrieved stored user data:', userData.email);
            
            // Restore the user session
            setUser(userData);
            setIsAuth(true);
            
            // Navigate to main app after successful login
            setTimeout(() => {
              /* console.log('AuthProvider: Navigating to logged-in route...'); */
              router.replace('/(logged-in)');
            }, 100);
            
            return {
              success: true,
              message: 'Biometric login successful',
              user: userData,
              token: 'biometric-restored-token'
            };
          } else {
            return {
              success: false,
              message: 'Biometric login failed',
              error: 'No stored user data found. Please login with credentials first.',
            };
          }
        } catch (error) {
          console.error('Error retrieving stored user data:', error);
          return {
            success: false,
            message: 'Biometric login failed',
            error: 'Failed to retrieve stored credentials.',
          };
        }
      }

      console.log('AuthProvider: Login attempt for:', email);
      const result = await loginUser({ email, password });
      console.log('AuthProvider: Login result:', result.success, result.user?.email);
      
      if (result.success && result.user && result.token) {
        /* console.log('AuthProvider: Login successful, updating state...'); */
        setUser(result.user);
        setIsAuth(true);
        
        // Store user data for biometric login
        try {
          await AsyncStorage.setItem('biometric_user_data', JSON.stringify(result.user));
          console.log('AuthProvider: Stored user data for biometric login:', result.user.email);
          
          // Verify storage immediately
          const verification = await AsyncStorage.getItem('biometric_user_data');
          console.log('AuthProvider: Verification - data stored?', verification ? 'YES' : 'NO');
        } catch (error) {
          console.error('Error storing user data for biometric login:', error);
        }
        
        // Navigate to main app after successful login
        // Use setTimeout to ensure state is updated before navigation
        setTimeout(() => {
          /* console.log('AuthProvider: Navigating to logged-in route...'); */
          router.replace('/(logged-in)');
        }, 100);
      }
      
      return result;
    } catch (error) {
      console.error('AuthProvider: Login error:', error);
      return {
        success: false,
        message: 'Login failed',
        error: 'An unexpected error occurred',
      };
    }
  };

  const signup = async (fullName: string, email: string, password: string, confirmPassword: string): Promise<SignupResponse> => {
    try {
      /* console.log('AuthProvider: Signup attempt for:', email); */
      const result = await signupUser({ fullName, email, password, confirmPassword });
      
      if (result.success && result.user && result.token) {
        /* console.log('AuthProvider: Signup successful, updating state...'); */
        setUser(result.user);
        setIsAuth(true);
        
        // Store user data for biometric login
        try {
          await AsyncStorage.setItem('biometric_user_data', JSON.stringify(result.user));
          /* console.log('AuthProvider: Stored user data for biometric login'); */
        } catch (error) {
          console.error('Error storing user data for biometric login:', error);
        }
        
        // Navigate to main app after successful signup
        // Use setTimeout to ensure state is updated before navigation
        setTimeout(() => {
          /* console.log('AuthProvider: Navigating to logged-in route...'); */
          router.replace('/(logged-in)');
        }, 100);
      }
      
      return result;
    } catch (error) {
      console.error('AuthProvider: Signup error:', error);
      return {
        success: false,
        message: 'Signup failed',
        error: 'An unexpected error occurred',
      };
    }
  };

  const logout = async () => {
    try {
      /* console.log('AuthProvider: Logout attempt...'); */
      await logoutUser();
      setUser(null);
      setIsAuth(false);
      
      // Note: We DON'T clear biometric_user_data on logout
      // This data should persist so biometric login works on next session
      // It will only be cleared when user explicitly disables biometric auth
      
      // Navigate to login screen after logout
      // Use setTimeout to ensure state is updated before navigation
      setTimeout(() => {
        /* console.log('AuthProvider: Navigating to login route...'); */
        router.replace('/(logged-out)/login');
      }, 100);
    } catch (error) {
      console.error('AuthProvider: Logout error:', error);
    }
  };

  const value: AuthContextType = {
    user,
    isLoading,
    isAuthenticated: isAuth,
    login,
    signup,
    logout,
    checkAuth,
  };

  // Show loading screen until auth check is complete
  if (!isInitialized) {
   /*  console.log('AuthProvider: Not initialized yet, showing loading screen...'); */
    return <LoadingScreen />;
  }

  /* console.log('AuthProvider: Rendering children with state:', { user, isLoading, isAuth }); */
  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
