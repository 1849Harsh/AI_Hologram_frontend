import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useRef, type ReactNode } from "react";
import type { Group, Mesh } from "three";
import {
  INTERACTION_EVENT_TYPES,
  type InteractionEvent,
  type PointerPosition,
} from "./InteractionEvents";
import {
  INTERACTION_STATES,
  type InteractionSnapshot,
} from "./InteractionState";
import {
  createInteractionEvent,
  useInteractionManager,
  useInteractionSnapshot,
} from "./InteractionContext";

interface InteractiveObjectProps {
  interactionId: string;
  children: ReactNode;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  onInteraction?: (event: InteractionEvent) => void;
}

function pointerFromEvent(event: ThreeEvent<PointerEvent>): PointerPosition {
  return { x: event.pointer.x, y: event.pointer.y };
}

export function InteractiveObject({
  interactionId,
  children,
  position,
  rotation,
  scale = 1,
  onInteraction,
}: InteractiveObjectProps) {
  const manager = useInteractionManager();
  const snapshot = useInteractionSnapshot();
  const groupRef = useRef<Group>(null);
  const haloRef = useRef<Mesh>(null);
  const snapshotRef = useRef<InteractionSnapshot>(snapshot);
  useEffect(() => {
    snapshotRef.current = snapshot;
  }, [snapshot]);

  const emit = (
    type: InteractionEvent["type"],
    event: ThreeEvent<PointerEvent>,
  ) => {
    const interactionEvent = createInteractionEvent(
      type,
      pointerFromEvent(event),
      interactionId,
    );
    manager.dispatch(interactionEvent);
    onInteraction?.(interactionEvent);
  };

  useFrame((_, delta) => {
    const group = groupRef.current;
    const halo = haloRef.current;
    if (!group || !halo) {
      return;
    }

    const current = snapshotRef.current;
    const isHovered = current.hoveredObject === interactionId;
    const isSelected = current.selectedObject === interactionId;
    const isPressed = current.pressedObject === interactionId;
    const isDragging = current.draggedObject === interactionId;
    const targetScale = scale * (isPressed ? 0.96 : isHovered || isSelected ? 1.06 : 1);
    const smoothing = 1 - Math.exp(-12 * delta);

    group.scale.lerp({ x: targetScale, y: targetScale, z: targetScale }, smoothing);
    halo.scale.lerp(
      {
        x: isHovered || isSelected ? 1.08 : 0.94,
        y: isHovered || isSelected ? 1.08 : 0.94,
        z: isHovered || isSelected ? 1.08 : 0.94,
      },
      smoothing,
    );

    const material = halo.material;
    if (!Array.isArray(material)) {
      material.opacity +=
        ((isDragging ? 0.42 : isHovered || isSelected ? 0.28 : 0.08) -
          material.opacity) *
        smoothing;
    }
  });

  const handlePointerEnter = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    emit(INTERACTION_EVENT_TYPES.POINTER_ENTER, event);
  };

  const handlePointerLeave = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    emit(INTERACTION_EVENT_TYPES.POINTER_LEAVE, event);
  };

  const handlePointerMove = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    emit(INTERACTION_EVENT_TYPES.POINTER_MOVE, event);
  };

  const handlePointerDown = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    emit(INTERACTION_EVENT_TYPES.POINTER_DOWN, event);
  };

  const handlePointerUp = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    emit(INTERACTION_EVENT_TYPES.POINTER_UP, event);
  };

  const handlePointerCancel = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    emit(INTERACTION_EVENT_TYPES.POINTER_CANCEL, event);
  };

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    const interactionEvent = createInteractionEvent(
      INTERACTION_EVENT_TYPES.CLICK,
      { x: event.pointer.x, y: event.pointer.y },
      interactionId,
    );
    manager.dispatch(interactionEvent);
    onInteraction?.(interactionEvent);
  };

  return (
    <group
      ref={groupRef}
      position={position}
      rotation={rotation}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
      onClick={handleClick}
    >
      <mesh ref={haloRef} scale={0.94} renderOrder={-1}>
        <sphereGeometry args={[1.35, 20, 20]} />
        <meshBasicMaterial color="#55eaff" transparent opacity={0.08} wireframe />
      </mesh>
      <pointLight
        color="#55eaff"
        intensity={
          snapshot.state === INTERACTION_STATES.PRESSING &&
          snapshot.pressedObject === interactionId
            ? 1.4
            : snapshot.hoveredObject === interactionId ||
                snapshot.selectedObject === interactionId
              ? 0.8
              : 0.15
        }
        distance={4}
      />
      {children}
    </group>
  );
}
