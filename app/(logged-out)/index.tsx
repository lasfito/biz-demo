import { Redirect } from 'expo-router';

export default function LoggedOutIndex() {
  // Redirect to login by default
  return <Redirect href="/(logged-out)/login" />;
}
