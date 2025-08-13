import { StyleSheet, View } from "react-native";

import Layout from "@/components/Layout";
import UserProfile from "@/components/UserProfile";
import BiometricSetup from "@/components/BiometricSetup";

export default function HomeScreen() {
  const handleBiometricSetupComplete = (enabled: boolean) => {
    if (enabled) {
      console.log('Biometric authentication has been enabled');
    } else {
      console.log('Biometric authentication was skipped or disabled');
    }
  };

  return (
    <Layout>
      <View style={styles.container}>
        <BiometricSetup 
          onSetupComplete={handleBiometricSetupComplete}
          showOnMount={true}
        />
        <UserProfile />
      </View>
    </Layout>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
});

