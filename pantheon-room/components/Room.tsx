"use client";

import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { Bed, DeskSetup, NeonLights } from "./DeskSetup";
import { AndeanPoster } from "./AndeanPoster";
import { MushroomLampDesk } from "./scene/MushroomLamp";
import { WomanStatue } from "./scene/WomanStatue";
import { ProgrammingChair } from "./scene/ProgrammingChair";
import { AmbientAudio } from "./scene/AmbientAudio";
import { Couch } from "./scene/Couch";
import { CoffeeTable } from "./scene/CoffeeTable";
import { PandaPoster } from "./PandaPoster";
import { EcuadorFlag } from "./scene/EcuadorFlag";
import { CyberpunkWindow } from "./scene/CyberpunkWindow";

function Room() {
  return (
    <group>
      {/* Main room floor */}
      <mesh position={[0, -0.05, 0]}>
        <boxGeometry args={[8, 0.1, 7]} />
        <meshStandardMaterial color="#937575" />
      </mesh>

      {/* Left entrance/bathroom area floor */}
      <mesh position={[-4.5, -0.05, 2.2]}>
        <boxGeometry args={[3, 0.1, 3.4]} />
        <meshStandardMaterial color="#937575" />
      </mesh>

      {/* Back wall */}
      <mesh position={[0, 2.5, -3.5]}>
        <boxGeometry args={[8, 5, 0.1]} />
        <meshStandardMaterial color="#df5a5a" />
      </mesh>

      {/* Right wall */}
      <mesh position={[4, 2.5, 0]}>
        <boxGeometry args={[0.1, 5, 7]} />
        <meshStandardMaterial color="#937575" />
      </mesh>

      {/* Bottom wall */}
      <mesh position={[0, 2.5, 3.5]}>
        <boxGeometry args={[8, 5, 0.1]} />
        <meshStandardMaterial color="#937575" />
      </mesh>

      {/* Left upper wall */}
      <mesh position={[-4, 2.5, -1]}>
        <boxGeometry args={[0.1, 5, 5]} />
        <meshStandardMaterial color="#937575" />
      </mesh>

      {/* Left entrance wall */}
      <mesh position={[-6, 2.5, 2.2]}>
        <boxGeometry args={[0.1, 5, 3.4]} />
        <meshStandardMaterial color="#937575" />
      </mesh>

      {/* Inner vertical wall */}
      <mesh position={[-3, 2.5, 2.2]}>
        <boxGeometry args={[0.1, 5, 3.4]} />
        <meshStandardMaterial color="#937575" />
      </mesh>

      {/* Inner horizontal wall */}
      <mesh position={[-4.5, 2.5, 0.5]}>
        <boxGeometry args={[3, 5, 0.1]} />
        <meshStandardMaterial color="#937575" />
      </mesh>
    </group>
  );
}

export function PantheonRoom() {
  return (
    <div style={{ width: "100vw", height: "100vh", overflow: "hidden" }}>
      <Canvas style={{ width: "100%", height: "100%", display: "block" }}>
        <color attach="background" args={["#050510"]} />

        <ambientLight intensity={0.25} />
        <pointLight position={[2, 4, 2]} intensity={1.5} />

        <Room />
        <Bed />
        <AmbientAudio />
        <MushroomLampDesk />
        <WomanStatue />
        <DeskSetup />
        <ProgrammingChair />
        <CyberpunkWindow />
        {/* <EcuadorFlag /> */}
        <Couch />
        <CoffeeTable />
        <AndeanPoster />
        <PandaPoster />
        <NeonLights />

        <OrbitControls />
      </Canvas>
    </div>
  );
}
