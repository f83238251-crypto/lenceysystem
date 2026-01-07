import React, { type ReactNode } from 'react';

interface TouchButtonProps {
  onClick?: () => void;
  label?: string;
  children?: ReactNode;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
  title?: string;
  icon?: ReactNode;
  fullWidth?: boolean;
  type?: 'button' | 'submit' | 'reset';
}

export const TouchButton: React.FC<TouchButtonProps> = ({
  onClick,
  label,
  children,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  title,
  icon,
  fullWidth = false,
  type = 'button',
}) => {
  const sizeStyles = {
    small: {
      padding: '8px 12px',
      fontSize: '12px',
      minHeight: '36px',
      minWidth: '36px',
    },
    medium: {
      padding: '10px 16px',
      fontSize: '14px',
      minHeight: '44px', // Touch-friendly minimum
      minWidth: '44px',  // Touch-friendly minimum
    },
    large: {
      padding: '12px 20px',
      fontSize: '15px',
      minHeight: '52px', // Touch-friendly for mobile
      minWidth: '52px',
    },
  };

  const variantStyles = {
    primary: {
      backgroundColor: '#005A9E',
      color: '#FFFFFF',
      borderColor: '#005A9E',
      hoverBg: '#004A7C',
    },
    secondary: {
      backgroundColor: '#F3F4F6',
      color: '#1F2937',
      borderColor: '#D1D5DB',
      hoverBg: '#E5E7EB',
    },
    danger: {
      backgroundColor: '#DC2626',
      color: '#FFFFFF',
      borderColor: '#DC2626',
      hoverBg: '#B91C1C',
    },
    ghost: {
      backgroundColor: 'transparent',
      color: '#005A9E',
      borderColor: 'transparent',
      hoverBg: '#EFF6FF',
    },
  };

  const styles = variantStyles[variant];
  const sizes = sizeStyles[size];

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      title={title}
      style={{
        ...sizes,
        backgroundColor: disabled ? '#D1D5DB' : styles.backgroundColor,
        color: disabled ? '#9CA3AF' : styles.color,
        border: `1px solid ${disabled ? '#D1D5DB' : styles.borderColor}`,
        borderRadius: '6px',
        cursor: disabled ? 'not-allowed' : 'pointer',
        fontWeight: '500',
        transition: 'all 0.2s',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '8px',
        whiteSpace: 'nowrap',
        width: fullWidth ? '100%' : 'auto',
        opacity: disabled ? 0.6 : 1,
      }}
      onMouseEnter={(e) => {
        if (!disabled) {
          (e.currentTarget as HTMLElement).style.backgroundColor = styles.hoverBg;
        }
      }}
      onMouseLeave={(e) => {
        if (!disabled) {
          (e.currentTarget as HTMLElement).style.backgroundColor = styles.backgroundColor;
        }
      }}
      onTouchStart={(e) => {
        if (!disabled) {
          (e.currentTarget as HTMLElement).style.opacity = '0.8';
        }
      }}
      onTouchEnd={(e) => {
        if (!disabled) {
          (e.currentTarget as HTMLElement).style.opacity = '1';
        }
      }}
    >
      {icon && <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{icon}</span>}
      {label || children}
    </button>
  );
};

export default TouchButton;
