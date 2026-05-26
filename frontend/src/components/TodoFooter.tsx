import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

import type { ThemePalette } from "../theme/theme";

interface Props {
  remaining: number;
  hasCompleted: boolean;
  onClearCompleted: () => void;
  palette: ThemePalette;
}

export default function TodoFooter({
  remaining,
  hasCompleted,
  onClearCompleted,
  palette,
}: Props) {
  const styles = makeStyles(palette);

  return (
    <View style={styles.footer}>
      <Text style={styles.counter} testID="footer-counter">
        {`Осталось: ${remaining}`}
      </Text>

      {hasCompleted ? (
        <TouchableOpacity
          onPress={onClearCompleted}
          activeOpacity={0.6}
          testID="clear-completed-button"
        >
          <Text style={[styles.clearLabel, { color: palette.destructive }]}>
            Очистить выполненные
          </Text>
        </TouchableOpacity>
      ) : (
        <Text
          style={[styles.clearLabel, { color: palette.textSecondary }]}
          testID="clear-completed-button"
        >
          Очистить выполненные
        </Text>
      )}

    </View>
  );
}

const makeStyles = (p: ThemePalette) =>
  StyleSheet.create({
    footer: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: 24,
      paddingVertical: 14,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: p.border,
      backgroundColor: p.background,
    },
    counter: {
      fontSize: 12,
      fontWeight: "600",
      letterSpacing: 0.5,
      textTransform: "uppercase",
      color: p.textSecondary,
    },
    clearLabel: {
      fontSize: 12,
      fontWeight: "600",
      letterSpacing: 0.5,
      textTransform: "uppercase",
    },
  });

