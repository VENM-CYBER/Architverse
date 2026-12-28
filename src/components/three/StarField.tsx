import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type RefObject,
} from "react";

import { Canvas, useFrame } from "@react-three/fiber";

import * as THREE from "three";

// =====================================================
// CONFIGURATION
// =====================================================

const CONFIG = {
  stars: 2200,
  particles: 550,

  // Stronger mouse interaction
  mouseStrength: 0.85,

  // Animation speed
  movementSpeed: 1,
};

// =====================================================
// MOUSE TRACKING
// =====================================================

function useMousePosition() {
  const mouse = useRef(new THREE.Vector2(0, 0));

  useEffect(() => {
    let frame = 0;

    const handleMove = (event: PointerEvent) => {
      cancelAnimationFrame(frame);

      frame = requestAnimationFrame(() => {
        mouse.current.x =
          (event.clientX / window.innerWidth) * 2 - 1;

        mouse.current.y =
          -(event.clientY / window.innerHeight) * 2 + 1;
      });
    };

    const handleLeave = () => {
      cancelAnimationFrame(frame);

      frame = requestAnimationFrame(() => {
        mouse.current.set(0, 0);
      });
    };

    window.addEventListener("pointermove", handleMove, {
      passive: true,
    });

    document.documentElement.addEventListener(
      "pointerleave",
      handleLeave
    );

    return () => {
      window.removeEventListener("pointermove", handleMove);

      document.documentElement.removeEventListener(
        "pointerleave",
        handleLeave
      );

      cancelAnimationFrame(frame);
    };
  }, []);

  return mouse;
}

// =====================================================
// BACKGROUND STAR FIELD
// =====================================================

function StarLayer({
  mouse,
  animate,
}: {
  mouse: RefObject<THREE.Vector2>;
  animate: boolean;
}) {
  const ref = useRef<THREE.Points>(null!);

  const geometry = useMemo(() => {
    const count = CONFIG.stars;

    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);

    const palette = [
      new THREE.Color("#dceaff"),
      new THREE.Color("#8cbaff"),
      new THREE.Color("#a7a6ff"),
      new THREE.Color("#ffffff"),
    ];

    for (let i = 0; i < count; i++) {
      positions[i * 3] =
        (Math.random() - 0.5) * 38;

      positions[i * 3 + 1] =
        (Math.random() - 0.5) * 24;

      positions[i * 3 + 2] =
        (Math.random() - 0.5) * 24;

      const color =
        palette[Math.floor(Math.random() * palette.length)];

      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;

      sizes[i] = 0.5 + Math.random() * 1.5;
    }

    return { positions, colors, sizes };
  }, []);

  useFrame((state, delta) => {
    if (!animate || !ref.current) return;

    const points = ref.current;
    const time = state.clock.elapsedTime;

    // Natural background rotation
    points.rotation.y += delta * 0.003;
    points.rotation.x += delta * 0.0015;

    // Stronger mouse parallax
    const targetX =
      mouse.current.x * CONFIG.mouseStrength * 1.1;

    const targetY =
      mouse.current.y * CONFIG.mouseStrength * 0.8 +
      Math.sin(time * 0.2) * 0.08;

    points.position.x = THREE.MathUtils.damp(
      points.position.x,
      targetX,
      2.8,
      delta
    );

    points.position.y = THREE.MathUtils.damp(
      points.position.y,
      targetY,
      2.8,
      delta
    );
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[geometry.positions, 3]}
        />

        <bufferAttribute
          attach="attributes-color"
          args={[geometry.colors, 3]}
        />
      </bufferGeometry>

      <pointsMaterial
        size={0.027}
        vertexColors
        transparent
        opacity={0.72}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

// =====================================================
// DRIFTING PARTICLES
// =====================================================

function DriftingParticles({
  mouse,
  animate,
}: {
  mouse: RefObject<THREE.Vector2>;
  animate: boolean;
}) {
  const ref = useRef<THREE.Points>(null!);

  const particleData = useMemo(() => {
    const count = CONFIG.particles;

    const positions = new Float32Array(count * 3);
    const velocities = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    const blue = new THREE.Color("#65c7ff");
    const violet = new THREE.Color("#9d8cff");

    const mixed = new THREE.Color();

    for (let i = 0; i < count; i++) {
      positions[i * 3] =
        (Math.random() - 0.5) * 27;

      positions[i * 3 + 1] =
        (Math.random() - 0.5) * 17;

      positions[i * 3 + 2] =
        (Math.random() - 0.5) * 10;

      velocities[i * 3] =
        (Math.random() - 0.5) * 0.35;

      velocities[i * 3 + 1] =
        (Math.random() - 0.5) * 0.3;

      velocities[i * 3 + 2] =
        (Math.random() - 0.5) * 0.1;

      mixed.copy(blue).lerp(violet, Math.random());

      colors[i * 3] = mixed.r;
      colors[i * 3 + 1] = mixed.g;
      colors[i * 3 + 2] = mixed.b;
    }

    return { positions, velocities, colors };
  }, []);

  useFrame((_, delta) => {
    if (!animate || !ref.current) return;

    const points = ref.current;

    const positionAttribute =
      points.geometry.attributes.position as THREE.BufferAttribute;

    const positions =
      positionAttribute.array as Float32Array;

    const velocities = particleData.velocities;

    const speed = CONFIG.movementSpeed;

    // Particle movement
    for (let i = 0; i < CONFIG.particles; i++) {
      const index = i * 3;

      positions[index] +=
        velocities[index] * delta * speed;

      positions[index + 1] +=
        velocities[index + 1] * delta * speed;

      if (positions[index] > 14) positions[index] = -14;
      if (positions[index] < -14) positions[index] = 14;

      if (positions[index + 1] > 9) positions[index + 1] = -9;
      if (positions[index + 1] < -9) positions[index + 1] = 9;
    }

    positionAttribute.needsUpdate = true;

    // Foreground parallax
    points.position.x = THREE.MathUtils.damp(
      points.position.x,
      -mouse.current.x * CONFIG.mouseStrength * 0.9,
      3.2,
      delta
    );

    points.position.y = THREE.MathUtils.damp(
      points.position.y,
      -mouse.current.y * CONFIG.mouseStrength * 0.6,
      3.2,
      delta
    );
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[particleData.positions, 3]}
        />

        <bufferAttribute
          attach="attributes-color"
          args={[particleData.colors, 3]}
        />
      </bufferGeometry>

      <pointsMaterial
        size={0.045}
        vertexColors
        transparent
        opacity={0.75}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

// =====================================================
// VISIBLE MOVING LIGHT
// =====================================================

function FloatingLight({
  index,
  mouse,
  animate,
}: {
  index: number;
  mouse: RefObject<THREE.Vector2>;
  animate: boolean;
}) {
  const ref = useRef<THREE.Group>(null!);

  const settings = useMemo(
    () => ({
      radius: 3.5 + index * 1.8,
      speed: 0.18 + index * 0.055,
      offset: index * 2.1,
      yScale: 0.35 + index * 0.08,
    }),
    [index]
  );

  useFrame((state, delta) => {
    const group = ref.current;

    if (!animate || !group) return;

    const time =
      state.clock.elapsedTime * settings.speed +
      settings.offset;

    const baseX = Math.cos(time) * settings.radius;

    const baseY =
      Math.sin(time * 0.8) *
      settings.radius *
      settings.yScale;

    const baseZ = Math.sin(time * 1.3) * 1.5;

    // Floating lights respond to mouse independently
    const targetX =
      baseX + mouse.current.x * 0.65;

    const targetY =
      baseY + mouse.current.y * 0.45;

    group.position.x = THREE.MathUtils.damp(
      group.position.x,
      targetX,
      2.2,
      delta
    );

    group.position.y = THREE.MathUtils.damp(
      group.position.y,
      targetY,
      2.2,
      delta
    );

    group.position.z = THREE.MathUtils.damp(
      group.position.z,
      baseZ,
      2.2,
      delta
    );

    const pulse =
      1 + Math.sin(state.clock.elapsedTime * 2 + index) * 0.15;

    group.scale.setScalar(pulse);
  });

  const color =
    index % 2 === 0 ? "#70cfff" : "#a38bff";

  return (
    <group ref={ref}>
      <mesh>
        <sphereGeometry args={[0.055, 16, 16]} />

        <meshBasicMaterial
          color={color}
          toneMapped={false}
        />
      </mesh>

      <mesh>
        <sphereGeometry args={[0.14, 16, 16]} />

        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.18}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

// =====================================================
// SHOOTING STAR
// =====================================================

function ShootingStar({
  delay,
  animate,
}: {
  delay: number;
  animate: boolean;
}) {
  const ref = useRef<THREE.Group>(null!);

  const duration = 7;

  useFrame((state) => {
    const group = ref.current;

    if (!animate || !group) return;

    const time =
      (state.clock.elapsedTime + delay) % duration;

    const progress = time / duration;

    const active =
      progress > 0.45 && progress < 0.85;

    group.visible = active;

    if (!active) return;

    const movement = (progress - 0.45) / 0.4;

    const fade = Math.sin(movement * Math.PI);

    group.position.set(
      12 - movement * 25,
      6 - movement * 12,
      1
    );

    group.rotation.z = -0.45;
    group.scale.setScalar(0.6 + fade * 0.6);
  });

  return (
    <group ref={ref} visible={false}>
      <mesh>
        <sphereGeometry args={[0.05, 12, 12]} />

        <meshBasicMaterial
          color="#ffffff"
          toneMapped={false}
        />
      </mesh>

      <mesh position={[-0.7, 0, 0]}>
        <boxGeometry args={[1.4, 0.015, 0.01]} />

        <meshBasicMaterial
          color="#8dcfff"
          transparent
          opacity={0.8}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

// =====================================================
// SOFT ATMOSPHERIC LIGHTING — NO VISIBLE GEOMETRY
// =====================================================

function Atmosphere({
  animate,
}: {
  animate: boolean;
}) {
  const blueRef = useRef<THREE.Group>(null!);
  const violetRef = useRef<THREE.Group>(null!);

  useFrame((state, delta) => {
    if (!animate) return;

    const time = state.clock.elapsedTime;

    if (blueRef.current) {
      blueRef.current.position.x = THREE.MathUtils.damp(
        blueRef.current.position.x,
        -4 + Math.sin(time * 0.18) * 0.5,
        1.5,
        delta
      );

      blueRef.current.position.y = Math.cos(time * 0.15) * 0.3;
    }

    if (violetRef.current) {
      violetRef.current.position.x = THREE.MathUtils.damp(
        violetRef.current.position.x,
        5 + Math.cos(time * 0.13) * 0.6,
        1.5,
        delta
      );

      violetRef.current.position.y = Math.sin(time * 0.16) * 0.4;
    }
  });

  return (
    <>
      <group ref={blueRef} position={[-4, 0, -5]}>
        <mesh>
          <circleGeometry args={[4, 64]} />

          <meshBasicMaterial
            color="#193c83"
            transparent
            opacity={0.035}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      </group>

      <group ref={violetRef} position={[5, 1, -6]}>
        <mesh>
          <circleGeometry args={[4.5, 64]} />

          <meshBasicMaterial
            color="#50327e"
            transparent
            opacity={0.025}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      </group>
    </>
  );
}
// =====================================================
// MAIN SCENE
// =====================================================

function SpaceScene({
  mouse,
  animate,
}: {
  mouse: RefObject<THREE.Vector2>;
  animate: boolean;
}) {
  const sceneRef = useRef<THREE.Group>(null!);

  useFrame((_, delta) => {
    if (!animate || !sceneRef.current) return;

    const scene = sceneRef.current;

    // Stronger 3D rotation
    const targetRotationY =
      mouse.current.x * 0.14;

    const targetRotationX =
      -mouse.current.y * 0.10;

    scene.rotation.y = THREE.MathUtils.damp(
      scene.rotation.y,
      targetRotationY,
      2.5,
      delta
    );

    scene.rotation.x = THREE.MathUtils.damp(
      scene.rotation.x,
      targetRotationX,
      2.5,
      delta
    );

    // Entire environment follows the cursor
    const targetX =
      mouse.current.x * 0.5;

    const targetY =
      mouse.current.y * 0.35;

    scene.position.x = THREE.MathUtils.damp(
      scene.position.x,
      targetX,
      2.5,
      delta
    );

    scene.position.y = THREE.MathUtils.damp(
      scene.position.y,
      targetY,
      2.5,
      delta
    );
  });

  return (
    <>
      <ambientLight intensity={0.5} />

      <Atmosphere animate={animate} />

      <group ref={sceneRef}>
        <StarLayer
          mouse={mouse}
          animate={animate}
        />

        <DriftingParticles
          mouse={mouse}
          animate={animate}
        />

        <FloatingLight
          index={0}
          mouse={mouse}
          animate={animate}
        />

        <FloatingLight
          index={1}
          mouse={mouse}
          animate={animate}
        />

        <FloatingLight
          index={2}
          mouse={mouse}
          animate={animate}
        />

        <ShootingStar
          delay={0}
          animate={animate}
        />

        <ShootingStar
          delay={2.5}
          animate={animate}
        />

        <ShootingStar
          delay={5}
          animate={animate}
        />
      </group>
    </>
  );
}

// =====================================================
// MAIN COMPONENT
// =====================================================

export default function StarField() {
  const mouse = useMousePosition();

  const [isVisible, setIsVisible] = useState(
    () =>
      typeof document !== "undefined" &&
      !document.hidden
  );

  useEffect(() => {
    const handleVisibility = () => {
      setIsVisible(!document.hidden);
    };

    document.addEventListener(
      "visibilitychange",
      handleVisibility
    );

    return () => {
      document.removeEventListener(
        "visibilitychange",
        handleVisibility
      );
    };
  }, []);

  return (
    <div className="starfield">
      <Canvas
        camera={{
          position: [0, 0, 14],
          fov: 55,
        }}
        dpr={[1, 1.25]}
        frameloop={isVisible ? "always" : "never"}
        gl={{
          alpha: true,
          antialias: false,
          powerPreference: "high-performance",
          depth: true,
          stencil: false,
        }}
        style={{
          background: "transparent",
          pointerEvents: "none",
        }}
      >
        <SpaceScene
          mouse={mouse}
          animate={isVisible}
        />
      </Canvas>
    </div>
  );
}