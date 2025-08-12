import { BlurView } from "expo-blur";
import React from "react";
import { Platform, StyleSheet } from "react-native";

export default function TabBarBackground() {
  if (Platform.OS === "ios") {
    return <BlurView intensity={80} style={StyleSheet.absoluteFill} />;
  }
  
  return null;
}
