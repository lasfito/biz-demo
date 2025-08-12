import { StyleSheet, View } from "react-native";

import AuthStatus from "@/components/AuthStatus";
import Layout from "@/components/Layout";
import UserProfile from "@/components/UserProfile";

export default function HomeScreen() {
  return (
    <Layout>
      <View style={styles.container}>
        <AuthStatus />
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

