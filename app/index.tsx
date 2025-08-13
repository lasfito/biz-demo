import LoadingScreen from '@/components/LoadingScreen';
import { useAuth } from '@/contexts/AuthContext';
import { Redirect } from 'expo-router';

export default function RootIndex() {
  /* console.log('RootIndex: Component rendered'); */
  
  const { isAuthenticated, isLoading } = useAuth();
  
  /* console.log('RootIndex: Auth state:', { isAuthenticated, isLoading }); */

  // Show loading while checking authentication
  if (isLoading) {
    /* console.log('RootIndex: Showing loading screen'); */
    return <LoadingScreen />;
  }

  // Redirect based on authentication status
  if (isAuthenticated) {
    /* console.log('RootIndex: User authenticated, redirecting to logged-in'); */
    return <Redirect href="/(logged-in)" />;
  } else {
    /* console.log('RootIndex: User not authenticated, redirecting to login'); */
    return <Redirect href="/(logged-out)/login" />;
  }
}
