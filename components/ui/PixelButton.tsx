import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ViewStyle, TextStyle, ActivityIndicator } from 'react-native';
import { Colors } from '../../constants/Colors';

interface PixelButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  icon?: string;
}

export function PixelButton({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  style,
  textStyle,
  icon,
}: PixelButtonProps) {
  const variantStyle = styles[variant];
  const sizeStyle = styles[`size_${size}`];
  const textSizeStyle = styles[`text_${size}`];

  return (
    <TouchableOpacity
      style={[styles.base, variantStyle, sizeStyle, (disabled || loading) && styles.disabled, style]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'ghost' ? Colors.primary : '#fff'} size="small" />
      ) : (
        <Text style={[styles.text, textSizeStyle, variant === 'ghost' && styles.ghostText, textStyle]}>
          {icon ? `${icon} ${title}` : title}
        </Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderBottomWidth: 4,
  },
  primary: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primaryDark,
  },
  secondary: {
    backgroundColor: Colors.secondary,
    borderColor: '#1565C0',
  },
  danger: {
    backgroundColor: Colors.danger,
    borderColor: '#C62828',
  },
  ghost: {
    backgroundColor: 'transparent',
    borderColor: Colors.primary,
  },
  disabled: {
    opacity: 0.5,
  },
  size_sm: {
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  size_md: {
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
  size_lg: {
    paddingVertical: 16,
    paddingHorizontal: 28,
  },
  text: {
    color: '#fff',
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  text_sm: { fontSize: 13 },
  text_md: { fontSize: 15 },
  text_lg: { fontSize: 17 },
  ghostText: {
    color: Colors.primary,
  },
});
