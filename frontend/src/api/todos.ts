const BASE = process.env.EXPO_PUBLIC_BACKEND_URL;

export interface Todo {
  id: string;
  title: string;
  completed: boolean;
  created_at: string;
  updated_at: string;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}/api${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`API ${res.status}: ${text}`);
  }

  return (await res.json()) as T;
}

export const todoApi = {
  list: () => request<Todo[]>("/todos"),

  create: (title: string) =>
    request<Todo>("/todos", {
      method: "POST",
      body: JSON.stringify({ title }),
    }),

  update: (id: string, patch: Partial<Pick<Todo, "title" | "completed">>) =>
    request<Todo>(`/todos/${id}`, {
      method: "PUT",
      body: JSON.stringify(patch),
    }),

  remove: (id: string) => request<{ success: boolean }>(`/todos/${id}`, { method: "DELETE" }),

  toggleAll: (completed: boolean) =>
    request<Todo[]>("/todos/toggle-all", {
      method: "POST",
      body: JSON.stringify({ completed }),
    }),

  clearCompleted: () => request<Todo[]>("/todos/clear-completed", { method: "POST" }),
};

