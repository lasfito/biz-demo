import React, { ReactElement } from "react";
import { Platform, SafeAreaView } from "react-native";
import Header from "./Header";

function Layout({ children }: { children: ReactElement }) {
  return (
    <SafeAreaView style={{ flex: 1 }}>
      {Platform.OS === "web" && <Header />}
      {children}
    </SafeAreaView>
  );
}

export default Layout;
