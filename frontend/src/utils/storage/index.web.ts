// web fallback (simple in-memory)
const mem = new Map<string, string>();

export const storage = {
  async getItem<T>(key: string, fallback: T): Promise<T | null> {
    const raw = mem.get(key);
    if (!raw) return fallback;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
  },
  async setItem(key: string, value: any): Promise<boolean> {
    try {
      mem.set(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  },
};

