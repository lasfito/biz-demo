import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import React, { useState } from "react";
import { Platform, Pressable, StyleSheet, View } from "react-native";
import Sidebar from "./Sidebar";
import { IconSymbol } from "./ui/IconSymbol";

export default function Header() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  // Check if we're on web using multiple methods
  const isWeb = Platform.OS === "web";
  
  // Only render on web
  if (!isWeb) {
    return null;
  }

  return (
    <>
      <View style={[styles.header, { backgroundColor: colors.background, borderBottomColor: "#e0e0e0" }]}>
        <Pressable
          style={styles.menuButton}
          onPress={() => setIsSidebarOpen(true)}
        >
          <IconSymbol size={24} name="line.3.horizontal" color={colors.text} />
        </Pressable>
        
        <View style={styles.title}>
          <IconSymbol size={28} name="house.fill" color={colors.tint} />
        </View>
      </View>
      
      <Sidebar 
        isOpen={isSidebarOpen} 
        onClose={() => setIsSidebarOpen(false)} 
      />
    </>
  );
}

const styles = StyleSheet.create({
  header: {
    height: 60,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  menuButton: {
    padding: 8,
    borderRadius: 8,
  },
  title: {
    flex: 1,
    alignItems: "center",
  },
});
