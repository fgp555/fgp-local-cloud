import React from "react";
import { Pressable, Text, StyleSheet, ActivityIndicator, ViewStyle, TextStyle } from "react-native";

type Props = {
  title: string;
  onPress: () => void;

  loading?: boolean;
  disabled?: boolean;

  variant?: "primary" | "secondary" | "danger";
  size?: "small" | "medium" | "large";

  style?: ViewStyle;
  textStyle?: TextStyle;
};

export default function AppButton({
  title,
  onPress,
  loading = false,
  disabled = false,
  variant = "primary",
  size = "medium",
  style,
  textStyle,
}: Props) {
  const isDisabled = disabled || loading;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      style={[styles.base, styles[variant], styles[size], isDisabled && styles.disabled, style]}
    >
      {loading ? (
        <ActivityIndicator color="#fff" />
      ) : (
        <Text style={[styles.text, styles[`${size}Text`], textStyle]}>{title}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },

  /*
  =========================
  VARIANTS
  =========================
  */

  primary: {
    backgroundColor: "#2196F3",
  },

  secondary: {
    backgroundColor: "#6c757d",
  },

  danger: {
    backgroundColor: "#dc3545",
  },

  disabled: {
    opacity: 0.6,
  },

  /*
  =========================
  SIZES
  =========================
  */

  small: {
    paddingVertical: 6,
    paddingHorizontal: 12,
  },

  medium: {
    paddingVertical: 10,
    paddingHorizontal: 16,
  },

  large: {
    paddingVertical: 14,
    paddingHorizontal: 20,
  },

  /*
  =========================
  TEXT
  =========================
  */

  text: {
    color: "#fff",
    fontWeight: "600",
  },

  smallText: {
    fontSize: 14,
  },

  mediumText: {
    fontSize: 16,
  },

  largeText: {
    fontSize: 18,
  },
});
