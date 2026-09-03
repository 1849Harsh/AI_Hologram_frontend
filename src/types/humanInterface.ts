export const GESTURES = {
  NONE: "none",
  OPEN_PALM: "open_palm",
  PINCH: "pinch",
  POINT: "point",
  FIST: "fist",
  THUMBS_UP: "thumbs_up",
  THUMBS_DOWN: "thumbs_down",
  PEACE: "peace",
  OK: "ok",
  STOP: "stop",
} as const;

export type GestureType = (typeof GESTURES)[keyof typeof GESTURES];

export type HumanInterfaceStatus =
  | "idle"
  | "starting"
  | "active"
  | "denied"
  | "unavailable"
  | "error";

export interface SpeechRecognitionResult {
  transcript: string;
  isFinal: boolean;
}
