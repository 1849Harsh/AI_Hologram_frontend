import {
  INTERACTION_EVENT_TYPES,
  type InteractionEvent,
  type PointerPosition,
} from "./InteractionEvents";
import {
  INITIAL_INTERACTION_SNAPSHOT,
  INTERACTION_STATES,
  type InteractionSnapshot,
} from "./InteractionState";

const DRAG_THRESHOLD = 0.025;

type InteractionListener = () => void;

function distanceBetween(first: PointerPosition, second: PointerPosition) {
  return Math.hypot(first.x - second.x, first.y - second.y);
}

export class InteractionManager {
  private snapshot: InteractionSnapshot = INITIAL_INTERACTION_SNAPSHOT;

  private readonly listeners = new Set<InteractionListener>();

  subscribe = (listener: InteractionListener) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  getSnapshot = () => this.snapshot;

  dispatch = (event: InteractionEvent) => {
    const current = this.snapshot;
    const targetId = event.targetId ?? null;
    let next: InteractionSnapshot = {
      ...current,
      pointer: event.pointer,
      lastEvent: event,
    };

    switch (event.type) {
      case INTERACTION_EVENT_TYPES.POINTER_MOVE:
        next = this.handlePointerMove(next, targetId, event.pointer);
        break;
      case INTERACTION_EVENT_TYPES.POINTER_ENTER:
        next = {
          ...next,
          hoveredObject: targetId,
          state: current.pressedObject
            ? current.draggedObject
              ? INTERACTION_STATES.DRAGGING
              : INTERACTION_STATES.PRESSING
            : current.selectedObject
              ? INTERACTION_STATES.SELECTED
              : INTERACTION_STATES.HOVERING,
        };
        break;
      case INTERACTION_EVENT_TYPES.POINTER_LEAVE:
        next = {
          ...next,
          hoveredObject:
            current.hoveredObject === targetId ? null : current.hoveredObject,
          state: this.stateAfterPointerChange(current, null),
        };
        break;
      case INTERACTION_EVENT_TYPES.POINTER_DOWN:
        next = {
          ...next,
          pressedObject: targetId,
          dragStartPointer: targetId ? event.pointer : current.dragStartPointer,
          state: targetId ? INTERACTION_STATES.PRESSING : current.state,
        };
        break;
      case INTERACTION_EVENT_TYPES.POINTER_UP:
        next = this.handlePointerUp(next, targetId);
        break;
      case INTERACTION_EVENT_TYPES.POINTER_CANCEL:
        next = this.handlePointerUp(next, targetId);
        break;
      case INTERACTION_EVENT_TYPES.CLICK:
        next = this.selectObject(next, targetId);
        break;
      case INTERACTION_EVENT_TYPES.OBJECT_SELECTED:
        next = this.selectObject(next, targetId);
        break;
      case INTERACTION_EVENT_TYPES.OBJECT_DESELECTED:
        next = {
          ...next,
          selectedObject:
            current.selectedObject === targetId ? null : current.selectedObject,
          state: this.stateAfterPointerChange(current, current.hoveredObject),
        };
        break;
      case INTERACTION_EVENT_TYPES.DRAG_START:
        next = {
          ...next,
          draggedObject: targetId,
          dragStartPointer: event.pointer,
          state: targetId ? INTERACTION_STATES.DRAGGING : current.state,
        };
        break;
      case INTERACTION_EVENT_TYPES.DRAG_END:
        next = {
          ...next,
          draggedObject: null,
          dragStartPointer: null,
          pressedObject: null,
          state: this.stateAfterPointerChange(current, current.hoveredObject),
        };
        break;
      case INTERACTION_EVENT_TYPES.GESTURE_DETECTED:
        next = {
          ...next,
          gesture: event.gesture ?? current.gesture,
        };
        break;
      case INTERACTION_EVENT_TYPES.HUMAN_PRESENCE:
        next = {
          ...next,
          humanPresence: Boolean(event.intensity && event.intensity > 0),
          audioLevel: event.intensity ?? current.audioLevel,
        };
        break;
      default:
        break;
    }

    if (next !== current) {
      this.snapshot = next;
      this.listeners.forEach((listener) => listener());
    }
  };

  clearTarget = (targetId: string) => {
    const current = this.snapshot;
    const next: InteractionSnapshot = {
      ...current,
      hoveredObject:
        current.hoveredObject === targetId ? null : current.hoveredObject,
      selectedObject:
        current.selectedObject === targetId ? null : current.selectedObject,
      pressedObject:
        current.pressedObject === targetId ? null : current.pressedObject,
      draggedObject:
        current.draggedObject === targetId ? null : current.draggedObject,
      state: this.stateAfterPointerChange(current, null),
    };

    if (next !== current) {
      this.snapshot = next;
      this.listeners.forEach((listener) => listener());
    }
  };

  private handlePointerMove(
    current: InteractionSnapshot,
    targetId: string | null,
    pointer: PointerPosition,
  ) {
    if (
      current.pressedObject &&
      current.pressedObject === targetId &&
      current.dragStartPointer &&
      !current.draggedObject &&
      distanceBetween(current.dragStartPointer, pointer) >= DRAG_THRESHOLD
    ) {
      return {
        ...current,
        hoveredObject: targetId,
        draggedObject: targetId,
        state: INTERACTION_STATES.DRAGGING,
        lastEvent: {
          type: INTERACTION_EVENT_TYPES.DRAG_START,
          targetId,
          pointer,
          timestamp: Date.now(),
        },
      };
    }

    return {
      ...current,
      hoveredObject: targetId ?? current.hoveredObject,
      state: current.draggedObject
        ? INTERACTION_STATES.DRAGGING
        : current.pressedObject
          ? INTERACTION_STATES.PRESSING
          : current.selectedObject
            ? INTERACTION_STATES.SELECTED
            : targetId
              ? INTERACTION_STATES.HOVERING
              : INTERACTION_STATES.IDLE,
    };
  }

  private handlePointerUp(
    current: InteractionSnapshot,
    targetId: string | null,
  ): InteractionSnapshot {
    const releasedTarget = targetId ?? current.pressedObject;
    const wasDragging = Boolean(current.draggedObject);
    return {
      ...current,
      pressedObject: null,
      draggedObject: null,
      dragStartPointer: null,
      state: this.stateAfterPointerChange(current, current.hoveredObject),
      lastEvent: wasDragging
        ? {
            type: INTERACTION_EVENT_TYPES.DRAG_END,
            targetId: releasedTarget ?? undefined,
            pointer: current.pointer,
            timestamp: Date.now(),
          }
        : current.lastEvent,
    };
  }

  private selectObject(
    current: InteractionSnapshot,
    targetId: string | null,
  ): InteractionSnapshot {
    if (!targetId) {
      return current;
    }

    return {
      ...current,
      selectedObject: targetId,
      state: INTERACTION_STATES.SELECTED,
    };
  }

  private stateAfterPointerChange(
    current: InteractionSnapshot,
    hoveredObject: string | null,
  ): InteractionSnapshot["state"] {
    if (current.draggedObject) {
      return INTERACTION_STATES.DRAGGING;
    }
    if (current.pressedObject) {
      return INTERACTION_STATES.PRESSING;
    }
    if (current.selectedObject) {
      return INTERACTION_STATES.SELECTED;
    }
    return hoveredObject ? INTERACTION_STATES.HOVERING : INTERACTION_STATES.IDLE;
  }
}
