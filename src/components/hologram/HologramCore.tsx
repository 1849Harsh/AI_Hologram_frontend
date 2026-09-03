import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group, Mesh } from "three";
import { InteractiveObject, useInteractionSnapshot } from "../../interaction";
import type { HologramMode } from "../../types/hologram";
import { HologramRings } from "./HologramRings";

interface HologramCoreProps {
  mode: HologramMode;
}

function CoreGeometry({ mode }: HologramCoreProps) {
  const groupRef = useRef<Group>(null);
  const energyRef = useRef<Mesh>(null);
  const snapshot = useInteractionSnapshot();
  const isActive = snapshot.hoveredObject === "hologram-core" || snapshot.selectedObject === "hologram-core";

  useFrame((_, delta) => {
    if (!groupRef.current || !energyRef.current) return;
    groupRef.current.rotation.y += delta * (mode === "focused" ? 0.3 : 0.12);
    groupRef.current.rotation.z = Math.sin(performance.now() * 0.0003) * 0.04;
    const target = isActive ? 1.09 : 1;
    energyRef.current.scale.lerp({ x: target, y: target, z: target }, 1 - Math.exp(-5 * delta));
  });

  return (
    <group ref={groupRef}>
      <mesh ref={energyRef}>
        <icosahedronGeometry args={[1.02, 2]} />
        <meshBasicMaterial color="#65f4ff" transparent opacity={0.1} wireframe />
      </mesh>
      <mesh scale={0.72}>
        <icosahedronGeometry args={[1, 2]} />
        <meshStandardMaterial
          color="#0a536a"
          emissive="#26d6e8"
          emissiveIntensity={isActive ? 2.2 : 1.35}
          metalness={0.35}
          roughness={0.2}
          transparent
          opacity={0.8}
        />
      </mesh>
      <mesh scale={0.34}>
        <sphereGeometry args={[1, 24, 24]} />
        <meshBasicMaterial color="#d9ffff" transparent opacity={isActive ? 0.96 : 0.7} />
      </mesh>
      <HologramRings mode={mode} />
    </group>
  );
}

export function HologramCore({ mode }: HologramCoreProps) {
  return (
    <InteractiveObject interactionId="hologram-core" position={[0, 1.35, 0]}>
      <CoreGeometry mode={mode} />
    </InteractiveObject>
  );
}
