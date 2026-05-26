import React from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";

import type { Todo } from "../api/todos";
import type { ThemePalette } from "../theme/theme";

import TodoItem from "./TodoItem";

interface Props {
  todos: Todo[];
  palette: ThemePalette;
  onToggle: (id: string, completed: boolean) => void;
  onDelete: (id: string) => void;
  onEdit: (id: string, title: string) => void;
}

export default function TodoList({ todos, palette, onToggle, onDelete, onEdit }: Props) {
  if (todos.length === 0) {
    return (
      <View style={styles.empty} testID="empty-state">
        <Text style={[styles.emptyText, { color: palette.textSecondary }]}>Список пуст</Text>
      </View>
    );
  }

  return (
    <FlatList
      data={todos}
      keyExtractor={(item: Todo) => item.id}
      keyboardShouldPersistTaps="handled"
      testID="todo-list"
      renderItem={({ item }: { item: Todo }) => (

        <TodoItem
          todo={item}
          palette={palette}
          onToggle={onToggle}
          onDelete={onDelete}
          onEdit={onEdit}
        />
      )}
    />
  );
}

const styles = StyleSheet.create({
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 48,
  },
  emptyText: {
    fontSize: 16,
  },
});

