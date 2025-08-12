import type { SFSymbol } from 'expo-symbols';
import { SymbolView } from 'expo-symbols';
import React from "react";

interface IconSymbolProps {
  name: SFSymbol;
  size: number;
  color: string;
}

export function IconSymbol({ name, size, color }: IconSymbolProps) {
  return <SymbolView name={name} size={size} tintColor={color} />;
}
