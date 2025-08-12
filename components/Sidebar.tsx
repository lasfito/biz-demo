import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { usePathname, useRouter } from "expo-router";
import React from "react";
import { Platform, Pressable, StyleSheet, View } from "react-native";
import { IconSymbol } from "./ui/IconSymbol";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const navigationItems = [
  {
    name: "Home",
    path: "/(logged-in)/",
    icon: "house.fill",
  },
  {
    name: "Same",
    path: "/(logged-in)/same",
    icon: "paperplane.fill",
  },
  {
    name: "Different",
    path: "/(logged-in)/different",
    icon: "square.fill",
  },
];

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  // Only render on web
  if (Platform.OS !== "web") {
    return null;
  }

  const handleNavigation = (path: string) => {
    router.push(path);
    onClose();
  };

  if (!isOpen) {
    return null;
  }

  return (
    <>
      {/* Overlay */}
      <Pressable
        style={styles.overlay}
        onPress={onClose}
      />
      
      {/* Sidebar */}
      <View style={[styles.sidebar, { backgroundColor: colors.background }]}>
        <View style={styles.header}>
          <IconSymbol size={24} name="sidebar.left" color={colors.text} />
        </View>
        
        <View style={styles.navigation}>
          {navigationItems.map((item) => {
            const isActive = pathname === item.path;
            return (
              <Pressable
                key={item.path}
                style={[
                  styles.navItem,
                  isActive && { backgroundColor: colors.tint + "20" }
                ]}
                onPress={() => handleNavigation(item.path)}
              >
                <IconSymbol
                  size={20}
                  name={item.icon as any}
                  color={isActive ? colors.tint : colors.text}
                />
                <View style={[styles.navText, { color: isActive ? colors.tint : colors.text }]}>
                  {item.name}
                </View>
              </Pressable>
            );
          })}
        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    zIndex: 999,
  },
  sidebar: {
    position: "fixed",
    top: 0,
    left: 0,
    width: 250,
    height: "100vh",
    zIndex: 1000,
    borderRightWidth: 1,
    borderRightColor: "#e0e0e0",
    shadowColor: "#000",
    shadowOffset: {
      width: 2,
      height: 0,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  header: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
    alignItems: "center",
  },
  navigation: {
    padding: 20,
  },
  navItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginBottom: 8,
  },
  navText: {
    marginLeft: 12,
    fontSize: 16,
    fontWeight: "500",
  },
});
