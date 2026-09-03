import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group } from "three";
import type { HologramMode } from "../../types/hologram";

interface HologramRingsProps {
  mode: HologramMode;
}

export function HologramRings({ mode }: HologramRingsProps) {
  const groupRef = useRef<Group>(null);
  const speed = mode === "focused" ? 0.2 : mode === "explore" ? 0.42 : 0.1;

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y += delta * speed;
    groupRef.current.rotation.x = Math.sin(performance.now() * 0.00035) * 0.08;
  });

  return (
    <group ref={groupRef} rotation={[0.45, 0, 0]}>
      <mesh rotation={[0, 0.3, 0]}>
        <torusGeometry args={[1.7, 0.012, 12, 96]} />
        <meshBasicMaterial color="#4be6f5" transparent opacity={0.58} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0.25, 0]}>
        <torusGeometry args={[2.05, 0.009, 12, 96]} />
        <meshBasicMaterial color="#337dff" transparent opacity={0.4} />
      </mesh>
      <mesh rotation={[0.9, -0.2, 0]}>
        <torusGeometry args={[2.38, 0.006, 10, 96]} />
        <meshBasicMaterial color="#4be6f5" transparent opacity={0.24} />
      </mesh>
    </group>
  );
}
