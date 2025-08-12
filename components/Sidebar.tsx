import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { usePathname, useRouter } from "expo-router";
import React from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { IconSymbol } from "./ui/IconSymbol";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const navigationItems = [
  {
    name: "Home",
    path: "/(logged-in)/" as const,
    icon: "house.fill" as const,
  },
  {
    name: "Same",
    path: "/(logged-in)/same" as const,
    icon: "paperplane.fill" as const,
  },
  {
    name: "Different",
    path: "/(logged-in)/different" as const,
    icon: "square.fill" as const,
  },
  {
    name: "WebOnly",
    path: "/(logged-in)/webOnly" as const,
    icon: "square.fill" as const,
  },
  {
    name: "nativeOnly",
    path: "/(logged-in)/nativeOnly" as const,
    icon: "square.fill" as const,
  },
];

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  // Check if we're on web using multiple methods
  const isWeb = Platform.OS === "web";
  
  // Only render on web
  if (!isWeb) {
    return null;
  }

  const handleNavigation = (path: string) => {
    router.push(path as any);
    onClose();
  };

  if (!isOpen) {
    return null;
  }

  return (
    <>
      {/* Overlay */}
      <Pressable
        style={styles.overlay as any}
        onPress={onClose}
      />
      
      {/* Sidebar */}
      <View style={[styles.sidebar, { backgroundColor: colors.background }] as any}>
        <View style={styles.header as any}>
          <IconSymbol size={24} name="sidebar.left"  color="#8E8E8F"/>
        </View>
        
        <View style={styles.navigation as any}>
          {navigationItems.map((item) => {
            const isActive = pathname === item.path;
            return (
              <Pressable
                key={item.path}
                style={[
                  styles.navItem,
                  isActive && { backgroundColor: colors.tint + "20" }
                ] as any}
                onPress={() => handleNavigation(item.path)}
              >
                <IconSymbol
                  size={20}
                  name={item.icon}
                  color={isActive ? colors.tint : colors.text}
                />
                <Text style={[styles.navText, { color: isActive ? colors.tint : colors.text }]}>
                  {item.name}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  overlay: Platform.select({
    web: {
      position: "fixed" as any,
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: "rgba(0, 0, 0, 0.5)",
      zIndex: 999,
    },
    default: {},
  }),
  sidebar: Platform.select({
    web: {
      position: "fixed" as any,
      top: 0,
      left: 0,
      width: 250,
      height: "100vh" as any,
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
    default: {},
  }),
  header: Platform.select({
    web: {
      padding: 20,
      borderBottomWidth: 1,
      borderBottomColor: "#e0e0e0",
      alignItems: "center",
    },
    default: {},
  }),
  navigation: Platform.select({
    web: {
      padding: 20,
    },
    default: {},
  }),
  navItem: Platform.select({
    web: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderRadius: 8,
      marginBottom: 8,
    },
    default: {},
  }),
  navText: Platform.select({
    web: {
      marginLeft: 12,
      fontSize: 16,
      fontWeight: "500" as any,
    },
    default: {},
  }),
});
