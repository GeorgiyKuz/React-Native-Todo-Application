import { Ionicons } from "@expo/vector-icons";
import { StatusBar } from "expo-status-bar";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";

import {
  ActivityIndicator,
  Appearance,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { todoApi, type Todo } from "@/src/api/todos";
import TodoFooter from "@/src/components/TodoFooter";
import TodoFilter, { type FilterKey } from "@/src/components/TodoFilter";
import TodoList from "@/src/components/TodoList";
import { palettes, type ThemeMode, type ThemePalette } from "@/src/theme/theme";
import { storage } from "@/src/utils/storage";

const STORAGE_KEY_TODOS = "todos.v1";
const STORAGE_KEY_THEME = "theme.mode.v1";

type TodosPayload = Todo[];

export default function Index() {
  const [todos, setTodos] = useState<TodosPayload>([]);
  const [filter, setFilter] = useState<FilterKey>("all");
  const [input, setInput] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);
  const [themeMode, setThemeMode] = useState<ThemeMode>(
    Appearance.getColorScheme() === "dark" ? "dark" : "light"
  );

  const hydratedRef = useRef<boolean>(false);

  const palette = palettes[themeMode];
  const styles = useMemo(() => makeStyles(palette), [palette]);

  // Hydration: AsyncStorage first, then backend sync.
  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const cached = await storage.getItem<string | null>(
          STORAGE_KEY_TODOS,
          null
        );

        if (cached) {
          try {
            const parsed = JSON.parse(cached) as unknown;
            if (Array.isArray(parsed)) {
              // Trust shape for MVP; backend/optimistic updates keep it consistent.
              if (!cancelled) setTodos(parsed as Todo[]);
            }
          } catch {
            // ignore parse errors
          }
        }

        const savedTheme = await storage.getItem<string | null>(
          STORAGE_KEY_THEME,
          null
        );
        if (savedTheme === "light" || savedTheme === "dark") {
          if (!cancelled) setThemeMode(savedTheme);
        }

        // Backend sync (non-blocking fallback already on top).
        try {
          const remote = await todoApi.list();
          if (!cancelled) {
            setTodos(remote);
            await storage.setItem(
              STORAGE_KEY_TODOS,
              JSON.stringify(remote)
            );
          }
        } catch (err) {
          console.warn("Backend sync failed; using cache", err);
        }
      } catch (err) {
        console.warn("Hydration failed", err);
      } finally {
        if (!cancelled) {
          setLoading(false);
          hydratedRef.current = true;
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  // Persist todos every time they change.
  useEffect(() => {
    if (!hydratedRef.current) return;
    storage.setItem(STORAGE_KEY_TODOS, JSON.stringify(todos));
  }, [todos]);

  const persistTheme = useCallback((next: ThemeMode) => {
    setThemeMode(next);
    storage.setItem(STORAGE_KEY_THEME, next);
  }, []);

  const handleAdd = useCallback(async () => {
    const title = input.trim();
    if (!title) return;

    setInput("");

    const tempId = `tmp-${Date.now()}`;
    const optimistic: Todo = {
      id: tempId,
      title,
      completed: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    setTodos((cur: Todo[]) => [...cur, optimistic]);


    try {
      const saved = await todoApi.create(title);
      setTodos((cur: Todo[]) => cur.map((t: Todo) => (t.id === tempId ? saved : t)));

    } catch (err) {
      console.warn("Create failed", err);
      // Keep local-only entry for MVP.
    }
  }, [input]);

  const handleToggle = useCallback((id: string, completed: boolean) => {
    setTodos((cur) => cur.map((t) => (t.id === id ? { ...t, completed } : t)));

    if (id.startsWith("tmp-")) return;
    todoApi.update(id, { completed }).catch((e) => console.warn("toggle", e));
  }, []);

  const handleEdit = useCallback((id: string, title: string) => {
    const nextTitle = title.trim();
    if (!nextTitle) {
      // ignore invalid edits
      setTodos((cur) => cur);
      return;
    }

    setTodos((cur: Todo[]) => cur.map((t: Todo) => (t.id === id ? { ...t, title: nextTitle } : t)));

    if (id.startsWith("tmp-")) return;
    todoApi.update(id, { title: nextTitle }).catch((e) => console.warn("edit", e));
  }, []);

  const handleDelete = useCallback((id: string) => {
    setTodos((cur) => cur.filter((t) => t.id !== id));
    if (id.startsWith("tmp-")) return;
    todoApi.remove(id).catch((e) => console.warn("delete", e));
  }, []);

  const handleToggleAll = useCallback(() => {
    const allDone = todos.length > 0 && todos.every((t) => t.completed);
    const next = !allDone;

    setTodos((cur: Todo[]) => cur.map((t: Todo) => ({ ...t, completed: next })));

    todoApi.toggleAll(next).catch((e) => console.warn("toggleAll", e));
  }, [todos]);

  const handleClearCompleted = useCallback(() => {
    setTodos((cur) => cur.filter((t) => !t.completed));
    todoApi.clearCompleted().catch((e) => console.warn("clearCompleted", e));
  }, []);

  const filtered = useMemo(() => {
    if (filter === "active") return todos.filter((t) => !t.completed);
    if (filter === "completed") return todos.filter((t) => t.completed);
    return todos;
  }, [filter, todos]);

  const remaining = useMemo(() => todos.filter((t) => !t.completed).length, [todos]);
  const hasCompleted = useMemo(() => todos.some((t) => t.completed), [todos]);

  if (loading) {
    return (
      <SafeAreaView style={[styles.flex, { backgroundColor: palette.background }]}>
        <StatusBar style={themeMode === "dark" ? "light" : "dark"} />
        <View style={styles.center}>
          <ActivityIndicator
            size="large"
            color={palette.accent}
            testID="loading-indicator"
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      style={[styles.flex, { backgroundColor: palette.background }]}
      edges={["top", "left", "right"]}
    >
      <StatusBar style={themeMode === "dark" ? "light" : "dark"} />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title} testID="header-title">
            Задачи
          </Text>

          <TouchableOpacity
            onPress={() => persistTheme(themeMode === "dark" ? "light" : "dark")}
            activeOpacity={0.6}
            style={styles.themeBtn}
            testID="theme-toggle-button"
          >
            <Ionicons
              name={themeMode === "dark" ? "sunny" : "moon"}
              size={22}
              color={palette.textPrimary}
            />
          </TouchableOpacity>
        </View>

        {/* Input */}
        <View style={styles.inputRow}>
          <TextInput
            value={input}
            onChangeText={setInput}
            onSubmitEditing={handleAdd}
            placeholder="Добавить задачу..."
            placeholderTextColor={palette.textSecondary}
            returnKeyType="done"
            style={styles.input}
            testID="new-task-input"
          />

          <TouchableOpacity
            onPress={handleAdd}
            activeOpacity={0.7}
            disabled={!input.trim()}
            style={[
              styles.addBtn,
              !input.trim() && { backgroundColor: palette.surfaceActive },
            ]}
            testID="add-task-button"
          >
            <Ionicons name="add" size={22} color={palette.accentForeground} />
          </TouchableOpacity>
        </View>

        {/* Toggle All */}
        {todos.length > 0 && (
          <TouchableOpacity
            onPress={handleToggleAll}
            activeOpacity={0.6}
            style={styles.toggleAll}
            testID="toggle-all-button"
          >
            <Text style={[styles.toggleAllText, { color: palette.accent }]}>
              {todos.every((t) => t.completed)
                ? "Снять отметку со всех"
                : "Отметить все выполненными"}
            </Text>
          </TouchableOpacity>
        )}

        {/* Filter */}
        <TodoFilter value={filter} onChange={setFilter} palette={palette} />

        {/* List */}
        <View style={styles.listWrap}>
          <TodoList
            todos={filtered}
            palette={palette}
            onToggle={handleToggle}
            onDelete={handleDelete}
            onEdit={handleEdit}
          />
        </View>

        {/* Footer */}
        <TodoFooter
          remaining={remaining}
          hasCompleted={hasCompleted}
          onClearCompleted={handleClearCompleted}
          palette={palette}
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const makeStyles = (p: ThemePalette) =>
  StyleSheet.create({
    flex: { flex: 1 },
    center: { flex: 1, alignItems: "center", justifyContent: "center" },
    header: {
      paddingHorizontal: 24,
      paddingTop: 12,
      paddingBottom: 8,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    title: {
      fontSize: 32,
      fontWeight: "800",
      letterSpacing: -1,
      color: p.textPrimary,
    },
    themeBtn: {
      width: 40,
      height: 40,
      borderRadius: 9999,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: p.surface,
    },
    inputRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      paddingHorizontal: 24,
      paddingVertical: 12,
    },
    input: {
      flex: 1,
      backgroundColor: p.surface,
      borderRadius: 12,
      paddingHorizontal: 16,
      paddingVertical: 14,
      fontSize: 16,
      color: p.textPrimary,
    },
    addBtn: {
      width: 48,
      height: 48,
      borderRadius: 12,
      backgroundColor: p.accent,
      alignItems: "center",
      justifyContent: "center",
    },
    toggleAll: {
      alignSelf: "flex-end",
      paddingHorizontal: 24,
      paddingBottom: 8,
    },
    toggleAllText: {
      fontSize: 12,
      fontWeight: "600",
      letterSpacing: 0.5,
      textTransform: "uppercase",
    },
    listWrap: { flex: 1 },
  });

