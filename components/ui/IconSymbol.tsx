import { Ionicons } from '@expo/vector-icons';
import React from "react";

interface IconSymbolProps {
  name: string;
  size: number;
  color: string;
}

// Map SF Symbol names to Ionicons names
const iconMap: Record<string, keyof typeof Ionicons.glyphMap> = {
  'house.fill': 'home',
  'paperplane.fill': 'paper-plane',
  'square.fill': 'square',
  'sidebar.left': 'menu',
  'line.3.horizontal': 'menu',
};

export function IconSymbol({ name, size, color }: IconSymbolProps) {
  const iconName = iconMap[name] || 'help-circle';
  
  return <Ionicons name={iconName} size={size} color={color} />;
}
