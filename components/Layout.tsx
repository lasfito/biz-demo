import React, { ReactElement } from "react";
import { Platform, SafeAreaView } from "react-native";
import Header from "./Header";

function Layout({ children }: { children: ReactElement }) {
  // Check if we're on web using multiple methods
  const isWeb = Platform.OS === "web" || typeof window !== "undefined";

  return (
    <SafeAreaView style={{ flex: 1 }}>
      {isWeb && <Header />}
      {children}
    </SafeAreaView>
  );
}

export default Layout;
