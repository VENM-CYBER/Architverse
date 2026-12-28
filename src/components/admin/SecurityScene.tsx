import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  ContactShadows,
  Float,
  Sparkles,
} from "@react-three/drei";

import * as THREE from "three";

// ============================================
// SHIELD GEOMETRY
// ============================================

function ShieldGeometry() {
  return useMemo(() => {
    const shape = new THREE.Shape();

    shape.moveTo(0, 1.55);
    shape.bezierCurveTo(0.55, 1.2, 1.05, 1.12, 1.2, 0.95);
    shape.lineTo(1.12, -0.05);
    shape.bezierCurveTo(1.05, -0.75, 0.45, -1.35, 0, -1.55);
    shape.bezierCurveTo(-0.45, -1.35, -1.05, -0.75, -1.12, -0.05);
    shape.lineTo(-1.2, 0.95);
    shape.bezierCurveTo(-1.05, 1.12, -0.55, 1.2, 0, 1.55);

    return new THREE.ExtrudeGeometry(shape, {
      depth: 0.32,
      bevelEnabled: true,
      bevelSegments: 8,
      steps: 2,
      bevelSize: 0.075,
      bevelThickness: 0.075,
      curveSegments: 20,
    });
  }, []);
}

// ============================================
// SHIELD KEYHOLE
// ============================================

function Keyhole() {
  return (
    <group position={[0, 0.05, 0.48]}>
      <mesh position={[0, 0.16, 0]}>
        <sphereGeometry args={[0.19, 32, 32]} />
        <meshPhysicalMaterial
          color="#03172c"
          metalness={0.65}
          roughness={0.2}
          emissive="#00bfff"
          emissiveIntensity={0.35}
        />
      </mesh>

      <mesh position={[0, -0.12, 0]}>
        <cylinderGeometry args={[0.105, 0.105, 0.45, 32]} />
        <meshPhysicalMaterial
          color="#03172c"
          metalness={0.65}
          roughness={0.2}
          emissive="#00bfff"
          emissiveIntensity={0.35}
        />
      </mesh>
    </group>
  );
}

// ============================================
// ANIMATED 3D SHIELD
// ============================================

function Shield() {
  const group = useRef<THREE.Group>(null);
  const geometry = ShieldGeometry();

  useFrame((state) => {
    if (!group.current) return;

    const targetX = state.pointer.y * 0.2;
    const targetY = state.pointer.x * 0.35;

    group.current.rotation.x = THREE.MathUtils.lerp(
      group.current.rotation.x,
      targetX,
      0.045
    );

    group.current.rotation.y = THREE.MathUtils.lerp(
      group.current.rotation.y,
      targetY + Math.sin(state.clock.elapsedTime * 0.4) * 0.08,
      0.045
    );
  });

  return (
    <group ref={group}>
      {/* Outer metallic shield */}
      <mesh geometry={geometry} castShadow receiveShadow>
        <meshPhysicalMaterial
          color="#087caa"
          metalness={0.88}
          roughness={0.2}
          clearcoat={1}
          clearcoatRoughness={0.12}
          emissive="#006b9c"
          emissiveIntensity={0.28}
        />
      </mesh>

      {/* Inner shield layer */}
      <mesh
        geometry={geometry}
        position={[0, 0, 0.1]}
        scale={0.82}
      >
        <meshPhysicalMaterial
          color="#06294b"
          metalness={0.75}
          roughness={0.24}
          clearcoat={1}
          emissive="#063d65"
          emissiveIntensity={0.45}
        />
      </mesh>

      <Keyhole />

      {/* Front illumination */}
      <pointLight
        position={[0, 0, 1.3]}
        intensity={3}
        color="#22d3ee"
        distance={4}
      />
    </group>
  );
}

// ============================================
// ANIMATED ENERGY RINGS
// ============================================

function EnergyRings() {
  const ringOne = useRef<THREE.Mesh>(null);
  const ringTwo = useRef<THREE.Mesh>(null);
  const ringThree = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const time = state.clock.elapsedTime;

    if (ringOne.current) {
      ringOne.current.rotation.z = time * 0.25;
      ringOne.current.rotation.x = 1.1;
    }

    if (ringTwo.current) {
      ringTwo.current.rotation.z = -time * 0.18;
      ringTwo.current.rotation.y = 0.8;
    }

    if (ringThree.current) {
      ringThree.current.rotation.x = time * 0.12;
      ringThree.current.rotation.y = 1.1;
    }
  });

  return (
    <group>
      <mesh ref={ringOne}>
        <torusGeometry args={[2.05, 0.009, 12, 120]} />
        <meshBasicMaterial
          color="#22d3ee"
          transparent
          opacity={0.65}
        />
      </mesh>

      <mesh ref={ringTwo}>
        <torusGeometry args={[2.3, 0.007, 12, 120]} />
        <meshBasicMaterial
          color="#3b82f6"
          transparent
          opacity={0.55}
        />
      </mesh>

      <mesh ref={ringThree}>
        <torusGeometry args={[1.85, 0.006, 12, 120]} />
        <meshBasicMaterial
          color="#818cf8"
          transparent
          opacity={0.5}
        />
      </mesh>
    </group>
  );
}

// ============================================
// MAIN 3D SCENE
// ============================================

function Scene() {
  return (
    <>
      <ambientLight intensity={0.65} />

      <directionalLight
        position={[4, 5, 6]}
        intensity={2.5}
        color="#dffaff"
        castShadow
      />

      <pointLight
        position={[-3, 2, 3]}
        intensity={30}
        color="#06b6d4"
      />

      <pointLight
        position={[3, -2, 2]}
        intensity={22}
        color="#2563eb"
      />

      <spotLight
        position={[0, 5, 5]}
        intensity={35}
        angle={0.5}
        penumbra={1}
        color="#67e8f9"
      />

      {/* Floating shield */}
      <Float
        speed={1.5}
        rotationIntensity={0.15}
        floatIntensity={0.25}
      >
        <Shield />
      </Float>

      {/* Animated rings */}
      <EnergyRings />

      {/* Floating particles */}
      <Sparkles
        count={90}
        scale={5}
        size={2.5}
        speed={0.35}
        opacity={0.7}
        color="#67e8f9"
      />

      {/* Ground shadows */}
      <ContactShadows
        position={[0, -2.15, 0]}
        opacity={0.45}
        scale={5}
        blur={2.5}
        far={4}
      />
    </>
  );
}

// ============================================
// EXPORTED COMPONENT
// ============================================

export default function SecurityScene() {
  return (
    <div className="security-three-scene">
      <Canvas
        camera={{
          position: [0, 0, 7],
          fov: 38,
        }}
        dpr={[1, 1.7]}
        shadows
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        }}
      >
        <Scene />
      </Canvas>
    </div>
  );
}