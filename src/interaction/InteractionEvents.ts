import type { GestureType } from "../types/humanInterface";

export const INTERACTION_EVENT_TYPES = {
  POINTER_MOVE: "POINTER_MOVE",
  POINTER_ENTER: "POINTER_ENTER",
  POINTER_LEAVE: "POINTER_LEAVE",
  CLICK: "CLICK",
  POINTER_DOWN: "POINTER_DOWN",
  POINTER_UP: "POINTER_UP",
  POINTER_CANCEL: "POINTER_CANCEL",
  DRAG_START: "DRAG_START",
  DRAG_END: "DRAG_END",
  OBJECT_SELECTED: "OBJECT_SELECTED",
  OBJECT_DESELECTED: "OBJECT_DESELECTED",
  GESTURE_DETECTED: "GESTURE_DETECTED",
  HUMAN_PRESENCE: "HUMAN_PRESENCE",
} as const;

export type InteractionEventType =
  (typeof INTERACTION_EVENT_TYPES)[keyof typeof INTERACTION_EVENT_TYPES];

export interface PointerPosition {
  x: number;
  y: number;
}

export interface InteractionEvent {
  type: InteractionEventType;
  targetId?: string;
  pointer: PointerPosition;
  timestamp: number;
  gesture?: GestureType;
  intensity?: number;
}
