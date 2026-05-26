import { AssertNoExtras, StorageBase, StorageItemValue } from "./storage-base";

// Native storage implementation placeholder for this sandbox.
// In real Expo builds you would wire AsyncStorage/SecureStore here.
//
// Contract required by the UI:
// - storage.getItem(key, fallback) => Promise<T | null>
// - storage.setItem(key, value) => Promise<boolean>
// - must JSON round-trip values.

export class Storage extends StorageBase {
  async getItem<Fallback extends StorageItemValue>(
    key: string,
    fallback: Fallback
  ): Promise<Fallback | null> {
    try {
      const raw = globalThis?.localStorage?.getItem(key);
      return this.retrieve(raw, fallback);
    } catch (e) {
      this.warn("getItem", key, e);
      return fallback;
    }
  }

  async setItem<Value extends StorageItemValue>(
    key: string,
    value: Value
  ): Promise<boolean> {
    try {
      await Promise.resolve();
      globalThis?.localStorage?.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      this.warn("setItem", key, e);
      return false;
    }
  }

  async removeItem(key: string): Promise<boolean> {
    try {
      globalThis?.localStorage?.removeItem(key);
      return true;
    } catch (e) {
      this.warn("removeItem", key, e);
      return false;
    }
  }

  async secureGet<Fallback extends StorageItemValue>(
    key: string,
    fallback: Fallback
  ): Promise<Fallback | null> {
    // Non-sensitive for sandbox.
    return this.getItem(key, fallback);
  }

  async secureSet<Value extends StorageItemValue>(
    key: string,
    value: Value
  ): Promise<boolean> {
    return this.setItem(key, value);
  }

  async secureRemove(key: string): Promise<boolean> {
    return this.removeItem(key);
  }
}

export const storage = new Storage();

// Compile-time guard: any new method must be declared in storage-base.ts first.
type _NoExtras = AssertNoExtras<Exclude<keyof Storage, keyof StorageBase>>;

