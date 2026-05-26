import React from "react";
import { Platform, StyleSheet, Text, TouchableOpacity, View } from "react-native";

import type { ThemePalette } from "../theme/theme";

export type FilterKey = "all" | "active" | "completed";

interface Props {
  value: FilterKey;
  onChange: (next: FilterKey) => void;
  palette: ThemePalette;
}

const OPTIONS: { key: FilterKey; label: string }[] = [
  { key: "all", label: "Все" },
  { key: "active", label: "Активные" },
  { key: "completed", label: "Выполненные" },
];

export default function TodoFilter({ value, onChange, palette }: Props) {
  const styles = makeStyles(palette);

  return (
    <View style={styles.container}>
      {OPTIONS.map((opt) => {
        const active = opt.key === value;
        return (
          <TouchableOpacity
            key={opt.key}
            onPress={() => onChange(opt.key)}
            activeOpacity={0.7}
            style={[styles.tab, active && styles.tabActive]}
            testID={`filter-${opt.key}`}
          >
            <Text
              style={[
                styles.label,
                { color: active ? palette.textPrimary : palette.textSecondary },
              ]}
            >
              {opt.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const makeStyles = (p: ThemePalette) =>
  StyleSheet.create({
    container: {
      flexDirection: "row",
      backgroundColor: p.surface,
      borderRadius: 9999,
      padding: 4,
      marginHorizontal: 24,
      marginBottom: 12,
    },
    tab: {
      flex: 1,
      paddingVertical: 8,
      paddingHorizontal: 12,
      borderRadius: 9999,
      alignItems: "center",
      justifyContent: "center",
    },
    tabActive: {
      backgroundColor: p.background,
      ...Platform.select({
        ios: {
          shadowColor: "#000",
          shadowOpacity: 0.08,
          shadowRadius: 4,
          shadowOffset: { width: 0, height: 1 },
        },
        android: { elevation: 1 },
      }),
    },
    label: {
      fontSize: 12,
      fontWeight: "600",
      letterSpacing: 0.5,
      textTransform: "uppercase",
    },
  });

