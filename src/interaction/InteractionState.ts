import type { InteractionEvent, PointerPosition } from "./InteractionEvents";
import { GESTURES, type GestureType } from "../types/humanInterface";

export const INTERACTION_STATES = {
  IDLE: "idle",
  HOVERING: "hovering",
  SELECTED: "selected",
  PRESSING: "pressing",
  DRAGGING: "dragging",
} as const;

export type InteractionState =
  (typeof INTERACTION_STATES)[keyof typeof INTERACTION_STATES];

export interface InteractionSnapshot {
  state: InteractionState;
  hoveredObject: string | null;
  selectedObject: string | null;
  pressedObject: string | null;
  draggedObject: string | null;
  pointer: PointerPosition;
  dragStartPointer: PointerPosition | null;
  lastEvent: InteractionEvent | null;
  gesture: GestureType;
  humanPresence: boolean;
  audioLevel: number;
}

export const INITIAL_INTERACTION_SNAPSHOT: InteractionSnapshot = {
  state: INTERACTION_STATES.IDLE,
  hoveredObject: null,
  selectedObject: null,
  pressedObject: null,
  draggedObject: null,
  pointer: { x: 0, y: 0 },
  dragStartPointer: null,
  lastEvent: null,
  gesture: GESTURES.NONE,
  humanPresence: false,
  audioLevel: 0,
};
