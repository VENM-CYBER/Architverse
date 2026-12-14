import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Stars } from "@react-three/drei";
import * as THREE from "three";

/* =========================================
   GLOBAL MOUSE TRACKING
========================================= */

function useMousePosition() {
  const mouse = useRef(new THREE.Vector2(0, 0));

  useEffect(() => {
    const handleMouseMove = (event: MouseEvent) => {
      mouse.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      mouse.current.y = -(event.clientY / window.innerHeight) * 2 + 1;
    };

    window.addEventListener("mousemove", handleMouseMove, {
      passive: true,
    });

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, []);

  return mouse;
}

/* =========================================
   GALAXY PARTICLES
========================================= */

function GalaxyParticles({
  mouse,
}: {
  mouse: React.RefObject<THREE.Vector2>;
}) {
  const groupRef = useRef<THREE.Points>(null!);

  const particles = useMemo(() => {
    const count = 2500;

    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    const colorA = new THREE.Color("#647dff");
    const colorB = new THREE.Color("#b38cff");

    for (let i = 0; i < count; i++) {
      const radius = 2 + Math.random() * 12;
      const angle = Math.random() * Math.PI * 2;

      positions[i * 3] =
        Math.cos(angle) * radius +
        (Math.random() - 0.5) * 2;

      positions[i * 3 + 1] =
        (Math.random() - 0.5) * 9;

      positions[i * 3 + 2] =
        Math.sin(angle) * radius;

      const mixed = colorA
        .clone()
        .lerp(colorB, Math.random());

      colors[i * 3] = mixed.r;
      colors[i * 3 + 1] = mixed.g;
      colors[i * 3 + 2] = mixed.b;
    }

    return { positions, colors };
  }, []);

  useFrame((state, delta) => {
    if (!groupRef.current) return;

    const mouseX = mouse.current.x;
    const mouseY = mouse.current.y;

    const targetRotationY =
      mouseX * 0.38 + state.clock.elapsedTime * 0.012;

    const targetRotationX = -mouseY * 0.3;

    // Mouse-responsive rotation
    groupRef.current.rotation.y = THREE.MathUtils.damp(
      groupRef.current.rotation.y,
      targetRotationY,
      3,
      delta
    );

    groupRef.current.rotation.x = THREE.MathUtils.damp(
      groupRef.current.rotation.x,
      targetRotationX,
      3,
      delta
    );

    // Mouse-responsive parallax
    groupRef.current.position.x = THREE.MathUtils.damp(
      groupRef.current.position.x,
      mouseX * 0.85,
      3,
      delta
    );

    groupRef.current.position.y = THREE.MathUtils.damp(
      groupRef.current.position.y,
      mouseY * 0.55,
      3,
      delta
    );
  });

  return (
    <points ref={groupRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[particles.positions, 3]}
        />

        <bufferAttribute
          attach="attributes-color"
          args={[particles.colors, 3]}
        />
      </bufferGeometry>

      <pointsMaterial
        size={0.028}
        vertexColors
        transparent
        opacity={0.48}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

/* =========================================
   FLOATING PLANETS
========================================= */

function FloatingPlanet({
  position,
  size,
  color,
  mouse,
}: {
  position: [number, number, number];
  size: number;
  color: string;
  mouse: React.RefObject<THREE.Vector2>;
}) {
  const planetRef = useRef<THREE.Mesh>(null!);

  useFrame((state, delta) => {
    if (!planetRef.current) return;

    const time = state.clock.elapsedTime;

    planetRef.current.rotation.y += delta * 0.08;

    // Independent floating animation
    planetRef.current.position.y =
      position[1] + Math.sin(time * 0.5 + position[0]) * 0.08;

    // Subtle mouse parallax
    planetRef.current.position.x = THREE.MathUtils.damp(
      planetRef.current.position.x,
      position[0] + mouse.current.x * 0.18,
      2,
      delta
    );
  });

  return (
    <Float
      speed={0.5}
      rotationIntensity={0.12}
      floatIntensity={0.25}
    >
      <mesh
        ref={planetRef}
        position={position}
      >
        <sphereGeometry args={[size, 32, 32]} />

        <meshStandardMaterial
          color={color}
          roughness={0.85}
          metalness={0.15}
          emissive={color}
          emissiveIntensity={0.08}
        />
      </mesh>
    </Float>
  );
}

/* =========================================
   ORBIT RINGS
========================================= */

function OrbitRing({
  radius,
  rotation,
  mouse,
}: {
  radius: number;
  rotation: [number, number, number];
  mouse: React.RefObject<THREE.Vector2>;
}) {
  const ringRef = useRef<THREE.Mesh>(null!);

  useFrame((state, delta) => {
    if (!ringRef.current) return;

    const time = state.clock.elapsedTime;

    ringRef.current.rotation.z += delta * 0.006;

    ringRef.current.rotation.x = THREE.MathUtils.damp(
      ringRef.current.rotation.x,
      rotation[0] + mouse.current.y * 0.12,
      2,
      delta
    );

    ringRef.current.rotation.y = THREE.MathUtils.damp(
      ringRef.current.rotation.y,
      rotation[1] + mouse.current.x * 0.16,
      2,
      delta
    );
  });

  return (
    <mesh
      ref={ringRef}
      rotation={rotation}
    >
      <torusGeometry
        args={[radius, 0.006, 8, 160]}
      />

      <meshBasicMaterial
        color="#788cff"
        transparent
        opacity={0.16}
      />
    </mesh>
  );
}

/* =========================================
   CENTRAL GALAXY
========================================= */

function CentralGalaxy({
  mouse,
}: {
  mouse: React.RefObject<THREE.Vector2>;
}) {
  const galaxyRef = useRef<THREE.Group>(null!);
  const coreRef = useRef<THREE.Mesh>(null!);
  const innerRef = useRef<THREE.Mesh>(null!);

  useFrame((state, delta) => {
    const time = state.clock.elapsedTime;

    if (coreRef.current) {
      coreRef.current.rotation.y += delta * 0.035;
      coreRef.current.rotation.x += delta * 0.012;
    }

    if (innerRef.current) {
      innerRef.current.rotation.y -= delta * 0.06;
      innerRef.current.rotation.z += delta * 0.025;
    }

    if (galaxyRef.current) {
      // Stronger central galaxy mouse interaction
      galaxyRef.current.rotation.y = THREE.MathUtils.damp(
        galaxyRef.current.rotation.y,
        mouse.current.x * 0.32 + Math.sin(time * 0.15) * 0.025,
        2.5,
        delta
      );

      galaxyRef.current.rotation.x = THREE.MathUtils.damp(
        galaxyRef.current.rotation.x,
        -mouse.current.y * 0.22,
        2.5,
        delta
      );

      galaxyRef.current.position.x = THREE.MathUtils.damp(
        galaxyRef.current.position.x,
        mouse.current.x * 0.22,
        2.5,
        delta
      );

      galaxyRef.current.position.y = THREE.MathUtils.damp(
        galaxyRef.current.position.y,
        mouse.current.y * 0.18,
        2.5,
        delta
      );
    }
  });

  return (
    <group
      ref={galaxyRef}
      position={[0, 0, -3]}
    >
      {/* Outer geometry */}
      <mesh ref={coreRef}>
        <icosahedronGeometry args={[1.35, 1]} />

        <meshBasicMaterial
          color="#718cff"
          wireframe
          transparent
          opacity={0.13}
        />
      </mesh>

      {/* Inner geometry */}
      <mesh ref={innerRef}>
        <octahedronGeometry args={[0.85, 0]} />

        <meshBasicMaterial
          color="#a98cff"
          wireframe
          transparent
          opacity={0.09}
        />
      </mesh>

      {/* Orbital rings */}
      <OrbitRing
        radius={2.1}
        rotation={[0.8, 0.3, 0.4]}
        mouse={mouse}
      />

      <OrbitRing
        radius={2.7}
        rotation={[1.2, 0.8, 0.2]}
        mouse={mouse}
      />

      <OrbitRing
        radius={3.3}
        rotation={[0.4, 1.1, 0.7]}
        mouse={mouse}
      />
    </group>
  );
}

/* =========================================
   GALAXY SCENE
========================================= */

function GalaxyScene({
  mouse,
}: {
  mouse: React.RefObject<THREE.Vector2>;
}) {
  return (
    <>
      {/* Cinematic lighting */}

      <ambientLight intensity={0.45} />

      <pointLight
        position={[0, 0, 4]}
        intensity={1.2}
        color="#718cff"
        distance={12}
      />

      <pointLight
        position={[-5, 3, -3]}
        intensity={0.6}
        color="#a77aff"
        distance={10}
      />

      {/* Background stars */}

      <Stars
        radius={90}
        depth={45}
        count={1800}
        factor={2}
        saturation={0.3}
        fade
        speed={0.25}
      />

      {/* Interactive particles */}

      <GalaxyParticles mouse={mouse} />

      {/* Central interactive galaxy */}

      <CentralGalaxy mouse={mouse} />

      {/* Floating planets */}

      <FloatingPlanet
        position={[-5, 2.5, -5]}
        size={0.22}
        color="#647dff"
        mouse={mouse}
      />

      <FloatingPlanet
        position={[5, -2, -6]}
        size={0.32}
        color="#8d72d6"
        mouse={mouse}
      />

      <FloatingPlanet
        position={[4, 3, -8]}
        size={0.16}
        color="#718cff"
        mouse={mouse}
      />

      <FloatingPlanet
        position={[-4, -3, -7]}
        size={0.19}
        color="#a58aff"
        mouse={mouse}
      />
    </>
  );
}

/* =========================================
   MAIN STARFIELD COMPONENT
========================================= */

export default function StarField() {
  const mouse = useMousePosition();

  return (
    <div className="starfield">
      <Canvas
        camera={{
          position: [0, 0, 10],
          fov: 60,
        }}
        dpr={[1, 1.5]}
        gl={{
          alpha: true,
          antialias: true,
          powerPreference: "low-power",
        }}
        style={{
          background: "transparent",
          pointerEvents: "none",
        }}
      >
        <GalaxyScene mouse={mouse} />
      </Canvas>
    </div>
  );
}
