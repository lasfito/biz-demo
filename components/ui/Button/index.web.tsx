import React from 'react';
import { useThemeColor } from '@/hooks/useThemeColor';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  style?: React.CSSProperties;
  textStyle?: React.CSSProperties;
  icon?: React.ReactNode;
}

export default function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  style,
  textStyle,
  icon,
}: ButtonProps) {
  const tintColor = useThemeColor({}, 'tint');
  const textColor = useThemeColor({}, 'text');

  // Define variant styles (shadcn-inspired)
  const getVariantStyle = (): React.CSSProperties => {
    switch (variant) {
      case 'primary':
        return {
          backgroundColor: tintColor,
          color: 'white',
          boxShadow: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
          border: '1px solid transparent',
          transition: 'all 0.15s ease-in-out',
        };
      case 'secondary':
        return {
          backgroundColor: 'hsl(210 40% 98%)',
          color: 'hsl(222.2 84% 4.9%)',
          border: '1px solid hsl(214.3 31.8% 91.4%)',
          boxShadow: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
          transition: 'all 0.15s ease-in-out',
        };
      case 'outline':
        return {
          backgroundColor: 'transparent',
          color: tintColor,
          border: `1px solid ${tintColor}`,
          transition: 'all 0.15s ease-in-out',
        };
      case 'ghost':
        return {
          backgroundColor: 'transparent',
          color: textColor,
          border: '1px solid transparent',
          transition: 'all 0.15s ease-in-out',
        };
      case 'destructive':
        return {
          backgroundColor: 'hsl(0 84.2% 60.2%)',
          color: 'hsl(210 40% 98%)',
          boxShadow: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
          border: '1px solid transparent',
          transition: 'all 0.15s ease-in-out',
        };
      default:
        return {};
    }
  };

  // Define size styles (shadcn sizes)
  const getSizeStyle = (): React.CSSProperties => {
    switch (size) {
      case 'sm':
        return {
          height: '36px',
          paddingLeft: '12px',
          paddingRight: '12px',
          borderRadius: '6px',
          fontSize: '14px',
        };
      case 'md':
        return {
          height: '40px',
          paddingLeft: '16px',
          paddingRight: '16px',
          borderRadius: '6px',
          fontSize: '14px',
        };
      case 'lg':
        return {
          height: '44px',
          paddingLeft: '32px',
          paddingRight: '32px',
          borderRadius: '6px',
          fontSize: '16px',
        };
      default:
        return {};
    }
  };

  // Define hover styles
  const getHoverStyle = (): React.CSSProperties => {
    if (disabled || loading) return {};
    
    switch (variant) {
      case 'primary':
        return {
          opacity: 0.9,
        };
      case 'secondary':
        return {
          backgroundColor: 'hsl(210 40% 96%)',
        };
      case 'outline':
        return {
          backgroundColor: `${tintColor}10`,
        };
      case 'ghost':
        return {
          backgroundColor: 'hsl(210 40% 98%)',
        };
      case 'destructive':
        return {
          opacity: 0.9,
        };
      default:
        return {};
    }
  };

  const baseStyle: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    whiteSpace: 'nowrap',
    fontWeight: 500,
    cursor: disabled || loading ? 'not-allowed' : 'pointer',
    outline: 'none',
    userSelect: 'none',
    textDecoration: 'none',
    gap: '8px',
    opacity: disabled ? 0.6 : 1,
    ...getVariantStyle(),
    ...getSizeStyle(),
    ...style,
  };

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!disabled && !loading) {
      onPress();
    }
  };

  // Add keyframe animation for loading spinner
  React.useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      @keyframes button-spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
      }
    `;
    document.head.appendChild(style);
    
    return () => {
      document.head.removeChild(style);
    };
  }, []);

  const handleMouseEnter = (e: React.MouseEvent) => {
    if (disabled || loading) return;
    const target = e.target as HTMLButtonElement;
    const hoverStyles = getHoverStyle();
    Object.assign(target.style, hoverStyles);
  };

  const handleMouseLeave = (e: React.MouseEvent) => {
    if (disabled || loading) return;
    const target = e.target as HTMLButtonElement;
    const variantStyles = getVariantStyle();
    Object.assign(target.style, variantStyles);
  };

  return (
    <button
      style={baseStyle}
      onClick={handleClick}
      disabled={disabled || loading}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      type="button"
    >
      {loading ? (
        <div
          style={{
            width: '16px',
            height: '16px',
            border: '2px solid transparent',
            borderTop: `2px solid ${variant === 'primary' || variant === 'destructive' ? 'white' : tintColor}`,
            borderRadius: '50%',
            animation: 'button-spin 1s linear infinite',
          }}
        />
      ) : (
        <>
          {icon && <span style={{ display: 'flex', alignItems: 'center' }}>{icon}</span>}
          <span style={textStyle}>{title}</span>
        </>
      )}
    </button>
  );
}