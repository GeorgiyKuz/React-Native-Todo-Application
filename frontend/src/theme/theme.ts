export type ThemeMode = "light" | "dark";

export interface ThemePalette {
  background: string;
  surface: string;
  surfaceActive: string;
  textPrimary: string;
  textSecondary: string;
  border: string;
  accent: string;
  accentForeground: string;
  destructive: string;
  success: string;
}

export const palettes: Record<ThemeMode, ThemePalette> = {
  light: {
    background: "#FFFFFF",
    surface: "#F4F4F5",
    surfaceActive: "#E4E4E7",
    textPrimary: "#111111",
    textSecondary: "#71717A",
    border: "#E4E4E7",
    accent: "#0055FF",
    accentForeground: "#FFFFFF",
    destructive: "#FF3B30",
    success: "#34C759",
  },
  dark: {
    background: "#000000",
    surface: "#1C1C1E",
    surfaceActive: "#2C2C2E",
    textPrimary: "#F4F4F5",
    textSecondary: "#A1A1AA",
    border: "#2C2C2E",
    accent: "#3B82F6",
    accentForeground: "#FFFFFF",
    destructive: "#FF453A",
    success: "#30D158",
  },
};

