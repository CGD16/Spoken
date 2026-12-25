import {
  createContext,
  useContext,
  type ComponentRef,
  type RefObject,
} from "react";
import type { View } from "react-native";

type BlurTargetRef = RefObject<ComponentRef<typeof View> | null>;

/** Inhalt der App, der hinter einem Glasfenster weichgezeichnet wird (app/_layout.tsx) */
export const BlurTargetContext = createContext<BlurTargetRef | undefined>(
  undefined,
);

export const useBlurTarget = () => useContext(BlurTargetContext);
