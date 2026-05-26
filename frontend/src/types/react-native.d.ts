// Minimal type stubs for the sandbox environment.
// This repo runtime may not include full @types/react-native / Expo typings.
// In a real Expo project, delete these stubs and rely on official types.

declare namespace RN {
  export type ReactNode = any;
  export type Style = any;

  export type TextProps = {
    children?: ReactNode;
    style?: Style;
    testID?: string;
    numberOfLines?: number;
  };

  export type ViewProps = {
    children?: ReactNode;
    style?: Style;
    testID?: string;
    edges?: string[];
  };

  export type SwitchProps = {
    value: boolean;
    onValueChange?: (value: boolean) => void;
    trackColor?: { false: string; true: string };
    thumbColor?: string;
    ios_backgroundColor?: string;
    testID?: string;
  };

  export type TextInputProps = {
    value?: string;
    onChangeText?: (text: string) => void;
    onBlur?: () => void;
    onSubmitEditing?: () => void;
    placeholder?: string;
    placeholderTextColor?: string;
    returnKeyType?: string;
    style?: Style;
    testID?: string;
  };

  export type TouchableOpacityProps = {
    children?: ReactNode;
    onPress?: () => void;
    onLongPress?: () => void;
    disabled?: boolean;
    activeOpacity?: number;
    style?: Style;
    testID?: string;
  };
}

declare module 'react' {
  export type ReactNode = RN.ReactNode;
  export type RefObject<T> = any;
  export type MutableRefObject<T> = any;

  export type SetStateAction<S> = S | ((prevState: S) => S);
  export type Dispatch<A> = (value: A) => void;

  export type EffectCallback = () => void | (() => void);

  export const Fragment: any;
  const React: any;
  export default React;

  export function useState<S>(
    initial: S | (() => S)
  ): [S, Dispatch<SetStateAction<S>>];

  export function useEffect(effect: EffectCallback, deps?: any[]): void;

  export function useMemo<T>(factory: () => T, deps?: any[]): T;
  export function useCallback<T extends (...args: any[]) => any>(cb: T, deps?: any[]): T;
  export function useRef<T>(initial: T): { current: T };
}



declare module 'react/jsx-runtime' {
  export const jsx: any;
  export const jsxs: any;
  export const Fragment: any;
}

declare module 'react-native' {
  import type { RN } from './react-native';

  export const StyleSheet: {
    hairlineWidth: number;
    create: (styles: any) => any;
  };

  export const View: (props: RN.ViewProps) => any;
  export const Text: (props: RN.TextProps) => any;

  // Component value + instance type.
  export const TextInput: any;
  export type TextInput = any;

  export const Switch: (props: RN.SwitchProps) => any;
  export const TouchableOpacity: (props: RN.TouchableOpacityProps) => any;

  export const FlatList: any;
  export const ActivityIndicator: any;
  export const KeyboardAvoidingView: any;

  export const Appearance: { getColorScheme: () => 'light' | 'dark' };
  export const Platform: {
    OS: 'ios' | 'android' | string;
    select: (args: any) => any;
  };

  export const StatusBar: any;
  export type StyleProp<T> = any;

  export type ViewStyle = any;
  export type TextStyle = any;
}

declare module '@expo/vector-icons' {
  export const Ionicons: any;
}

declare module 'expo-status-bar' {
  export const StatusBar: any;
}

declare module 'react-native-safe-area-context' {
  export const SafeAreaView: any;
}

