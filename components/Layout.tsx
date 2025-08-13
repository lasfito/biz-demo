import React, { ReactElement } from "react";
import { SafeAreaView } from "react-native";
import Header from "./Header";

function Layout({ children }: { children: ReactElement }) {
  // For server components, we'll assume web environment
  // and let the client handle the conditional rendering
  const isWeb = typeof window !== "undefined" || process.env.NODE_ENV !== undefined;

  return (
    <SafeAreaView style={{ flex: 1 }}>
      {isWeb && <Header />}
      {children}
    </SafeAreaView>
  );
}

export default Layout;
