import React, { useEffect, useRef, useState } from "react";
import { StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import type { Todo } from "../api/todos";
import type { ThemePalette } from "../theme/theme";

interface Props {
  todo: Todo;
  palette: ThemePalette;
  onToggle: (id: string, completed: boolean) => void;
  onDelete: (id: string) => void;
  onEdit: (id: string, title: string) => void;
}

export default function TodoItem({ todo, palette, onToggle, onDelete, onEdit }: Props) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(todo.title);
  const inputRef = useRef<TextInput>(null);

  useEffect(() => {
    setDraft(todo.title);
  }, [todo.title]);

  useEffect(() => {
    if (editing) {
      const t = setTimeout(() => inputRef.current?.focus(), 30);
      return () => clearTimeout(t);
    }
  }, [editing]);

  const commit = () => {
    const next = draft.trim();
    if (next && next !== todo.title) {
      onEdit(todo.id, next);
    } else {
      setDraft(todo.title);
    }
    setEditing(false);
  };

  const styles = makeStyles(palette);

  return (
    <View style={styles.row} testID={`todo-item-${todo.id}`}>
        <Switch
          value={todo.completed}
          onValueChange={(v: boolean) => onToggle(todo.id, v)}
          trackColor={{ false: palette.surfaceActive, true: palette.success }}
        thumbColor="#FFFFFF"
        ios_backgroundColor={palette.surfaceActive}
        testID={`todo-switch-${todo.id}`}
      />

      {editing ? (
        <TextInput
          ref={inputRef}
          value={draft}
          onChangeText={setDraft}
          onBlur={commit}
          onSubmitEditing={commit}
          returnKeyType="done"
          style={[styles.text, styles.input]}
          testID={`inline-edit-input-${todo.id}`}
        />
      ) : (
        <TouchableOpacity
          style={styles.textWrap}
          activeOpacity={0.6}
          onLongPress={() => setEditing(true)}
          testID={`todo-text-${todo.id}`}
        >
          <Text
            style={[
              styles.text,
              todo.completed && {
                color: palette.textSecondary,
                textDecorationLine: "line-through",
              },
            ]}
            numberOfLines={2}
          >
            {todo.title}
          </Text>
        </TouchableOpacity>
      )}

      {!editing && (
        <TouchableOpacity
          onPress={() => setEditing(true)}
          style={styles.iconBtn}
          activeOpacity={0.5}
          testID={`todo-edit-${todo.id}`}
        >
          <Ionicons name="pencil" size={18} color={palette.textSecondary} />
        </TouchableOpacity>
      )}

      <TouchableOpacity
        onPress={() => onDelete(todo.id)}
        style={styles.iconBtn}
        activeOpacity={0.5}
        testID={`todo-delete-${todo.id}`}
      >
        <Ionicons name="trash-outline" size={20} color={palette.destructive} />
      </TouchableOpacity>
    </View>
  );
}

const makeStyles = (p: ThemePalette) =>
  StyleSheet.create({
    row: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 16,
      paddingHorizontal: 24,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: p.border,
      backgroundColor: p.background,
      gap: 12,
    },
    textWrap: {
      flex: 1,
      paddingVertical: 4,
    },
    text: {
      flex: 1,
      fontSize: 18,
      fontWeight: "500",
      color: p.textPrimary,
    },
    input: {
      paddingVertical: 0,
    },
    iconBtn: {
      paddingHorizontal: 6,
      paddingVertical: 6,
      minWidth: 32,
      minHeight: 32,
      alignItems: "center",
      justifyContent: "center",
    },
  });

