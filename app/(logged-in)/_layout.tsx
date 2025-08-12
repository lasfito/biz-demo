import { Tabs } from "expo-router";
import React from "react";
import { Platform } from "react-native";

import AuthGuard from "@/components/AuthGuard";
import { HapticTab } from "@/components/HapticTab";
import { IconSymbol } from "@/components/ui/IconSymbol";
import TabBarBackground from "@/components/ui/TabBarBackground";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";

export default function TabLayout() {
  const colorScheme = useColorScheme();

  return (
    <AuthGuard>
      <Tabs
        screenOptions={{
          tabBarActiveTintColor: Colors[colorScheme ?? "light"].tint,
          headerShown: false,
          tabBarButton: HapticTab,
          tabBarBackground: TabBarBackground,
          tabBarStyle: Platform.select({
            web: { display: "none" },
            ios: {
              // Use a transparent background on iOS to show the blur effect
              position: "absolute",
            },
            default: {},
          }),
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: "Home",
            tabBarIcon: ({ color }) => 
            {
console.log("color",color)
              return(
                <IconSymbol size={28} name="house.fill" color={color} />
              )
            },
          }}
        />
        <Tabs.Screen
          name="same"
          options={{
            title: "same",
            tabBarIcon: ({ color }) => (
              <IconSymbol size={28} name="paperplane.fill" color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="different"
          options={{
            title: "different",
            tabBarIcon: ({ color }) => (
              <IconSymbol size={28} name="square.fill" color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="webOnly"
          options={{
            title: "webOnly",
            tabBarIcon: ({ color }) => (
              <IconSymbol size={28} name="square.fill" color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="nativeOnly"
          options={{
            title: "nativeOnly",
            tabBarIcon: ({ color }) => (
              <IconSymbol size={28} name="square.fill" color={color} />
            ),
          }}
        />
      </Tabs>
    </AuthGuard>
  );
}
