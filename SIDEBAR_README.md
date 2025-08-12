# Sidebar Navigation Panel

This project now includes a responsive sidebar navigation panel that appears only on web platforms, while maintaining the existing tab navigation on mobile devices.

## Features

- **Web-only sidebar**: The sidebar navigation is only visible on web platforms
- **Mobile tabs preserved**: The existing bottom tab navigation continues to work on mobile devices
- **Responsive design**: The sidebar includes an overlay and proper styling for web
- **Consistent navigation**: Uses the same navigation items as the mobile tabs

## Components

### Layout.tsx
- Conditionally renders the Header component only on web
- Maintains the existing SafeAreaView structure

### Header.tsx
- Web-only component that displays a hamburger menu button
- Manages the sidebar open/close state
- Includes the app title/logo

### Sidebar.tsx
- Web-only sidebar navigation panel
- Includes overlay for closing the sidebar
- Navigation items with active state highlighting
- Responsive positioning and styling

### IconSymbol.tsx
- Wrapper component for expo-symbols
- Provides consistent icon usage across the app

## Navigation Items

The sidebar includes the same navigation items as the mobile tabs:
- **Home** (`/(logged-in)/`) - House icon
- **Same** (`/(logged-in)/same`) - Paperplane icon  
- **Different** (`/(logged-in)/different`) - Square icon

## Usage

1. **On Web**: Click the hamburger menu button (☰) in the header to open the sidebar
2. **On Mobile**: Use the existing bottom tab navigation
3. **Navigation**: Click any navigation item in the sidebar to navigate to that screen
4. **Close**: Click outside the sidebar or navigate to close it

## Platform Detection

The sidebar automatically detects the platform using `Platform.OS === "web"` and only renders on web platforms. This ensures that mobile users continue to see the familiar tab navigation while web users get an enhanced desktop experience.

## Styling

The sidebar uses web-specific CSS properties like:
- `position: fixed` for proper positioning
- `zIndex` for layering
- `box-shadow` for depth
- `100vh` for full height

These properties are wrapped in `Platform.select()` to ensure they only apply on web platforms.
