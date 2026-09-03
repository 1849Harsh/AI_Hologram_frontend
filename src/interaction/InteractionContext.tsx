/* eslint-disable react-refresh/only-export-components */

import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
} from "react";
import type { InteractionEvent, PointerPosition } from "./InteractionEvents";
import { InteractionManager } from "./InteractionManager";
import type { InteractionSnapshot } from "./InteractionState";

const InteractionManagerContext = createContext<InteractionManager | null>(null);

export function InteractionProvider({ children }: { children: ReactNode }) {
  const [manager] = useState(() => new InteractionManager());

  useEffect(() => {
    const finishPointer = (event: PointerEvent) => {
      const snapshot = manager.getSnapshot();
      if (!snapshot.pressedObject && !snapshot.draggedObject) {
        return;
      }
      manager.dispatch({
        type: event.type === "pointercancel" ? "POINTER_CANCEL" : "POINTER_UP",
        targetId: snapshot.pressedObject ?? snapshot.draggedObject ?? undefined,
        pointer: { x: event.clientX, y: event.clientY },
        timestamp: Date.now(),
      });
    };

    window.addEventListener("pointerup", finishPointer);
    window.addEventListener("pointercancel", finishPointer);
    return () => {
      window.removeEventListener("pointerup", finishPointer);
      window.removeEventListener("pointercancel", finishPointer);
    };
  }, [manager]);

  return (
    <InteractionManagerContext.Provider value={manager}>
      {children}
    </InteractionManagerContext.Provider>
  );
}

export function useInteractionManager() {
  const manager = useContext(InteractionManagerContext);
  if (!manager) {
    throw new Error("useInteractionManager must be used inside InteractionProvider");
  }
  return manager;
}

export function useInteractionSnapshot(): InteractionSnapshot {
  const manager = useInteractionManager();
  return useSyncExternalStore(
    manager.subscribe,
    manager.getSnapshot,
    manager.getSnapshot,
  );
}

export function createInteractionEvent(
  type: InteractionEvent["type"],
  pointer: PointerPosition,
  targetId?: string,
): InteractionEvent {
  return {
    type,
    targetId,
    pointer,
    timestamp: Date.now(),
  };
}
