import { Grid, OrbitControls, PerspectiveCamera } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import type { HologramMode } from "../../types/hologram";
import { HologramCore } from "./HologramCore";
import { HologramParticles } from "./HologramParticles";

interface HologramSceneProps {
  mode: HologramMode;
}

export function HologramScene({ mode }: HologramSceneProps) {
  return (
    <Canvas dpr={[1, 1.75]} gl={{ antialias: true }}>
      <PerspectiveCamera makeDefault position={[0, 3.2, 8.8]} fov={38} />
      <color attach="background" args={["#030810"]} />
      <fog attach="fog" args={["#030810", 8, 19]} />
      <ambientLight intensity={0.16} />
      <pointLight color="#1acde2" intensity={7} distance={9} position={[0, 2.5, 1]} />
      <pointLight color="#285dff" intensity={4} distance={12} position={[-5, 1, -4]} />
      <directionalLight color="#d8faff" intensity={0.7} position={[4, 7, 5]} />

      <HologramParticles />
      <HologramCore mode={mode} />

      <Grid
        args={[30, 30]}
        cellSize={1}
        cellThickness={0.35}
        cellColor="#164355"
        sectionSize={5}
        sectionThickness={0.7}
        sectionColor="#246a7d"
        fadeDistance={18}
        fadeStrength={1.2}
        infiniteGrid
        position={[0, -0.03, 0]}
      />
      <OrbitControls enablePan={false} enableZoom={false} maxPolarAngle={Math.PI / 2.05} minPolarAngle={Math.PI / 2.7} dampingFactor={0.06} enableDamping />
    </Canvas>
  );
}
