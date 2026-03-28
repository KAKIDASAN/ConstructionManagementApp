/**
 * 3D House Viewer — renders the floor plan from HouseBuilderContext as a 3D model.
 * Supports Orbit mode (default) and Walkthrough mode (first-person WASD + mouse look).
 */
import { Canvas, useThree, useFrame } from "@react-three/fiber";
import { OrbitControls, Grid, Text, Environment, PointerLockControls } from "@react-three/drei";
import { useHouseBuilder, getBuildableZone, type Room, type FloorLevel } from "@/contexts/HouseBuilderContext";
import { useMemo, useEffect, useRef, useState, useCallback, Suspense } from "react";
import * as THREE from "three";

const SCALE = 0.3;
const FLOOR_HEIGHT = 3;
const WALL_THICKNESS = 0.15;

/* ── Style palettes ─────────────────────────────────────────────── */
const PALETTES = {
  modern:      { wall: "#CBD5F5", roof: "#3B4252", floor: "#D4D4D8", accent: "#6366F1" },
  traditional: { wall: "#D6C2A7", roof: "#8B5A2B", floor: "#D4D4D8", accent: "#C08457" },
  minimal:     { wall: "#E5E7EB", roof: "#3B4252", floor: "#D4D4D8", accent: "#94A3B8" },
} as const;

/* ── Room color map ─────────────────────────────────────────────── */
const ROOM_COLORS: Record<string, string> = {
  bedroom: "#6366F1", hall: "#3B82F6", kitchen: "#F59E0B", bathroom: "#06B6D4",
  balcony: "#10B981", dining: "#EC4899", pooja: "#F97316", staircase: "#8B5CF6",
};

/* ── Land plot ──────────────────────────────────────────────────── */
function LandPlot({ width, depth, buildPct }: { width: number; depth: number; buildPct: number }) {
  const w = width * SCALE;
  const d = depth * SCALE;
  const zone = getBuildableZone(width, depth, buildPct);
  const bw = zone.w * SCALE;
  const bd = zone.h * SCALE;
  const bx = zone.x * SCALE;
  const bz = zone.y * SCALE;

  return (
    <group>
      <mesh position={[w / 2, -0.02, d / 2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[w + 6, d + 6]} />
        <meshStandardMaterial color="#0a0e17" roughness={0.9} />
      </mesh>
      <mesh position={[w / 2, -0.01, d / 2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[w, d]} />
        <meshStandardMaterial color="#1a1a2e" roughness={0.7} transparent opacity={0.6} />
      </mesh>
      <mesh position={[bx + bw / 2, 0.0, bz + bd / 2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[bw, bd]} />
        <meshStandardMaterial color="#0F2A1D" roughness={0.7} transparent opacity={0.5} />
      </mesh>
      <lineSegments position={[w / 2, 0.02, d / 2]}>
        <edgesGeometry args={[new THREE.PlaneGeometry(w, d)]} />
        <lineBasicMaterial color="#22D3EE" />
      </lineSegments>
      <lineSegments position={[bx + bw / 2, 0.03, bz + bd / 2]}>
        <edgesGeometry args={[new THREE.PlaneGeometry(bw, bd)]} />
        <lineBasicMaterial color="#10B981" />
      </lineSegments>
    </group>
  );
}

/* ── Single room box ────────────────────────────────────────────── */
function RoomBox({ room, floorIndex, isSelected, showLabel, walkthroughMode }: {
  room: Room; floorIndex: number; isSelected: boolean; showLabel: boolean; walkthroughMode: boolean;
}) {
  const w = room.width * SCALE;
  const d = room.height * SCALE;
  const h = FLOOR_HEIGHT * 0.95;
  const cx = room.x * SCALE + w / 2;
  const cz = room.y * SCALE + d / 2;
  const baseY = floorIndex * FLOOR_HEIGHT;
  const color = ROOM_COLORS[room.type] || "#6366F1";

  // In walkthrough mode, make walls more transparent so you can see through
  const wallOpacity = walkthroughMode ? 0.35 : 0.85;

  return (
    <group position={[cx, baseY, cz]}>
      {/* Floor slab */}
      <mesh position={[0, 0.02, 0]} receiveShadow>
        <boxGeometry args={[w, 0.04, d]} />
        <meshStandardMaterial color={color} roughness={0.6} transparent opacity={walkthroughMode ? 0.5 : 0.3} />
      </mesh>
      {/* North wall */}
      <mesh position={[0, h / 2, -d / 2 + WALL_THICKNESS / 2]} castShadow receiveShadow>
        <boxGeometry args={[w, h, WALL_THICKNESS]} />
        <meshStandardMaterial color={isSelected ? "#60A5FA" : color} roughness={0.7} transparent opacity={wallOpacity} />
      </mesh>
      {/* South wall */}
      <mesh position={[0, h / 2, d / 2 - WALL_THICKNESS / 2]} castShadow receiveShadow>
        <boxGeometry args={[w, h, WALL_THICKNESS]} />
        <meshStandardMaterial color={isSelected ? "#60A5FA" : color} roughness={0.7} transparent opacity={wallOpacity} />
      </mesh>
      {/* West wall */}
      <mesh position={[-w / 2 + WALL_THICKNESS / 2, h / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[WALL_THICKNESS, h, d]} />
        <meshStandardMaterial color={isSelected ? "#60A5FA" : color} roughness={0.7} transparent opacity={wallOpacity} />
      </mesh>
      {/* East wall */}
      <mesh position={[w / 2 - WALL_THICKNESS / 2, h / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[WALL_THICKNESS, h, d]} />
        <meshStandardMaterial color={isSelected ? "#60A5FA" : color} roughness={0.7} transparent opacity={wallOpacity} />
      </mesh>
      {/* Ceiling */}
      <mesh position={[0, h, 0]} receiveShadow>
        <boxGeometry args={[w, 0.06, d]} />
        <meshStandardMaterial color="#374151" roughness={0.5} transparent opacity={walkthroughMode ? 0.2 : 0.4} />
      </mesh>
      {/* Selection highlight ring */}
      {isSelected && !walkthroughMode && (
        <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[Math.max(w, d) * 0.55, Math.max(w, d) * 0.6, 32]} />
          <meshBasicMaterial color="#38BDF8" transparent opacity={0.6} />
        </mesh>
      )}
      {/* Room label */}
      {showLabel && (
        <Text
          position={[0, walkthroughMode ? 0.5 : h / 2, 0]}
          fontSize={Math.min(w, d) * (walkthroughMode ? 0.25 : 0.2)}
          color={isSelected ? "#38BDF8" : "#E5E7EB"}
          anchorX="center"
          anchorY="middle"
          maxWidth={w * 0.9}
        >
          {room.label}
        </Text>
      )}
      {/* Floor label in walkthrough mode */}
      {walkthroughMode && (
        <Text
          position={[0, 0.15, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={Math.min(w, d) * 0.15}
          color={color}
          anchorX="center"
          anchorY="middle"
          maxWidth={w * 0.8}
        >
          {room.label}
        </Text>
      )}
    </group>
  );
}

/* ── Roof ───────────────────────────────────────────────────────── */
function Roof({ rooms, floorCount, style }: {
  rooms: Room[]; floorCount: number; style: "modern" | "traditional" | "minimal";
}) {
  if (rooms.length === 0) return null;
  const minX = Math.min(...rooms.map(r => r.x)) * SCALE;
  const maxX = Math.max(...rooms.map(r => r.x + r.width)) * SCALE;
  const minZ = Math.min(...rooms.map(r => r.y)) * SCALE;
  const maxZ = Math.max(...rooms.map(r => r.y + r.height)) * SCALE;
  const w = maxX - minX;
  const d = maxZ - minZ;
  const cx = (minX + maxX) / 2;
  const cz = (minZ + maxZ) / 2;
  const roofY = floorCount * FLOOR_HEIGHT + 0.05;
  const palette = PALETTES[style];

  if (style === "traditional") {
    return (
      <group position={[cx, roofY, cz]}>
        <mesh rotation={[-Math.PI / 2 + 0.4, 0, 0]} position={[0, d * 0.18, -d / 4]} castShadow>
          <planeGeometry args={[w + 0.6, d / 2 + 0.6]} />
          <meshStandardMaterial color={palette.roof} roughness={0.65} side={THREE.DoubleSide} />
        </mesh>
        <mesh rotation={[-Math.PI / 2 - 0.4, 0, 0]} position={[0, d * 0.18, d / 4]} castShadow>
          <planeGeometry args={[w + 0.6, d / 2 + 0.6]} />
          <meshStandardMaterial color={palette.roof} roughness={0.65} side={THREE.DoubleSide} />
        </mesh>
      </group>
    );
  }

  return (
    <group position={[cx, roofY, cz]}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[w + 0.3, 0.1, d + 0.3]} />
        <meshStandardMaterial color={palette.roof} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.25, d / 2 + 0.1]}>
        <boxGeometry args={[w + 0.3, 0.4, 0.06]} />
        <meshStandardMaterial color={palette.roof} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.25, -d / 2 - 0.1]}>
        <boxGeometry args={[w + 0.3, 0.4, 0.06]} />
        <meshStandardMaterial color={palette.roof} roughness={0.5} />
      </mesh>
      <mesh position={[w / 2 + 0.1, 0.25, 0]}>
        <boxGeometry args={[0.06, 0.4, d + 0.3]} />
        <meshStandardMaterial color={palette.roof} roughness={0.5} />
      </mesh>
      <mesh position={[-w / 2 - 0.1, 0.25, 0]}>
        <boxGeometry args={[0.06, 0.4, d + 0.3]} />
        <meshStandardMaterial color={palette.roof} roughness={0.5} />
      </mesh>
    </group>
  );
}

/* ── Orbit Camera Controller ───────────────────────────────────── */
function OrbitCameraController({ landWidth, landDepth }: { landWidth: number; landDepth: number }) {
  const { camera } = useThree();
  useEffect(() => {
    const cx = (landWidth * SCALE) / 2;
    const cz = (landDepth * SCALE) / 2;
    const maxDim = Math.max(landWidth, landDepth) * SCALE;
    const dist = maxDim * 1.8;
    camera.position.set(cx + dist * 0.7, dist * 0.7, cz + dist * 0.7);
    camera.lookAt(cx, 0, cz);
    camera.updateProjectionMatrix();
  }, [camera, landWidth, landDepth]);

  return (
    <OrbitControls
      target={[(landWidth * SCALE) / 2, FLOOR_HEIGHT / 2, (landDepth * SCALE) / 2]}
      enableDamping
      dampingFactor={0.05}
      minDistance={3}
      maxDistance={70}
      maxPolarAngle={Math.PI / 2.1}
    />
  );
}

/* ── First-Person Walkthrough Controller ───────────────────────── */
function WalkthroughController({ landWidth, landDepth, rooms }: {
  landWidth: number; landDepth: number; rooms: Room[];
}) {
  const { camera, gl } = useThree();
  const controlsRef = useRef<any>(null);
  const moveState = useRef({ forward: false, backward: false, left: false, right: false, sprint: false });
  const velocity = useRef(new THREE.Vector3());
  const direction = useRef(new THREE.Vector3());
  const isLocked = useRef(false);

  const WALK_SPEED = 4.0;
  const SPRINT_SPEED = 8.0;
  const EYE_HEIGHT = FLOOR_HEIGHT * 0.55; // Eye level at ~55% of floor height
  const DAMPING = 8;

  // Set initial walkthrough position — center of the land
  useEffect(() => {
    const cx = (landWidth * SCALE) / 2;
    const cz = (landDepth * SCALE) / 2;
    camera.position.set(cx, EYE_HEIGHT, cz);
    camera.lookAt(cx, EYE_HEIGHT, cz - 1);
    camera.updateProjectionMatrix();
  }, [camera, landWidth, landDepth]);

  // Keyboard handlers
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      switch (e.code) {
        case "KeyW": case "ArrowUp": moveState.current.forward = true; break;
        case "KeyS": case "ArrowDown": moveState.current.backward = true; break;
        case "KeyA": case "ArrowLeft": moveState.current.left = true; break;
        case "KeyD": case "ArrowRight": moveState.current.right = true; break;
        case "ShiftLeft": case "ShiftRight": moveState.current.sprint = true; break;
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      switch (e.code) {
        case "KeyW": case "ArrowUp": moveState.current.forward = false; break;
        case "KeyS": case "ArrowDown": moveState.current.backward = false; break;
        case "KeyA": case "ArrowLeft": moveState.current.left = false; break;
        case "KeyD": case "ArrowRight": moveState.current.right = false; break;
        case "ShiftLeft": case "ShiftRight": moveState.current.sprint = false; break;
      }
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("keyup", onKeyUp);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("keyup", onKeyUp);
    };
  }, []);

  // Movement loop
  useFrame((_, delta) => {
    if (!isLocked.current) return;

    const speed = moveState.current.sprint ? SPRINT_SPEED : WALK_SPEED;
    const { forward, backward, left, right } = moveState.current;

    // Get camera forward/right vectors (horizontal only)
    const camDir = new THREE.Vector3();
    camera.getWorldDirection(camDir);
    camDir.y = 0;
    camDir.normalize();

    const camRight = new THREE.Vector3();
    camRight.crossVectors(camDir, new THREE.Vector3(0, 1, 0)).normalize();

    direction.current.set(0, 0, 0);
    if (forward) direction.current.add(camDir);
    if (backward) direction.current.sub(camDir);
    if (right) direction.current.add(camRight);
    if (left) direction.current.sub(camRight);
    direction.current.normalize();

    // Apply velocity with damping
    const targetVel = direction.current.multiplyScalar(speed);
    velocity.current.lerp(targetVel, 1 - Math.exp(-DAMPING * delta));

    // Move camera
    camera.position.x += velocity.current.x * delta;
    camera.position.z += velocity.current.z * delta;

    // Keep eye height constant
    camera.position.y = EYE_HEIGHT;

    // Boundary clamping — keep within land + small margin
    const margin = 2;
    const maxX = landWidth * SCALE + margin;
    const maxZ = landDepth * SCALE + margin;
    camera.position.x = Math.max(-margin, Math.min(maxX, camera.position.x));
    camera.position.z = Math.max(-margin, Math.min(maxZ, camera.position.z));
  });

  return (
    <PointerLockControls
      ref={controlsRef}
      onLock={() => { isLocked.current = true; }}
      onUnlock={() => { isLocked.current = false; }}
    />
  );
}

/* ── Walkthrough HUD (crosshair + instructions) ───────────────── */
function WalkthroughHUD({ isLocked, onExit }: { isLocked: boolean; onExit: () => void }) {
  return (
    <>
      {/* Crosshair */}
      {isLocked && (
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center z-10">
          <div className="relative w-6 h-6">
            <div className="absolute top-1/2 left-0 right-0 h-[1px] bg-white/50" />
            <div className="absolute left-1/2 top-0 bottom-0 w-[1px] bg-white/50" />
          </div>
        </div>
      )}

      {/* Click to start overlay */}
      {!isLocked && (
        <div className="absolute inset-0 flex items-center justify-center z-20 bg-black/40 backdrop-blur-sm cursor-pointer"
          onClick={(e) => {
            // The PointerLockControls will handle the click on the canvas
            const canvas = (e.currentTarget.parentElement?.querySelector("canvas"));
            if (canvas) canvas.click();
          }}>
          <div className="text-center space-y-3 p-6 glass rounded-2xl border border-white/10 max-w-sm">
            <div className="w-14 h-14 rounded-full bg-blue-500/20 flex items-center justify-center mx-auto">
              <svg className="w-7 h-7 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
            </div>
            <h3 className="text-white font-bold text-lg">Walkthrough Mode</h3>
            <p className="text-white/60 text-sm">Click anywhere to start exploring your house in first person</p>
            <div className="grid grid-cols-2 gap-2 text-[10px] text-white/40 font-mono">
              <div className="bg-white/5 rounded-lg p-2">
                <span className="text-white/70 font-bold">W A S D</span>
                <br />Move around
              </div>
              <div className="bg-white/5 rounded-lg p-2">
                <span className="text-white/70 font-bold">MOUSE</span>
                <br />Look around
              </div>
              <div className="bg-white/5 rounded-lg p-2">
                <span className="text-white/70 font-bold">SHIFT</span>
                <br />Sprint
              </div>
              <div className="bg-white/5 rounded-lg p-2">
                <span className="text-white/70 font-bold">ESC</span>
                <br />Pause / Exit
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Exit button (always visible) */}
      <button
        onClick={onExit}
        className="absolute top-3 right-3 z-30 px-3 py-1.5 rounded-lg bg-red-500/80 hover:bg-red-500 text-white text-xs font-bold transition-all flex items-center gap-1.5 shadow-lg"
      >
        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
        Exit Walkthrough
      </button>

      {/* Controls reminder when locked */}
      {isLocked && (
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-30 flex gap-2 text-[10px] text-white/40 font-mono">
          <span className="bg-black/60 px-2 py-1 rounded">W A S D — Move</span>
          <span className="bg-black/60 px-2 py-1 rounded">SHIFT — Sprint</span>
          <span className="bg-black/60 px-2 py-1 rounded">ESC — Pause</span>
        </div>
      )}
    </>
  );
}

/* ── Mini-map for walkthrough ──────────────────────────────────── */
function MiniMap({ landWidth, landDepth, rooms, cameraPos }: {
  landWidth: number; landDepth: number; rooms: Room[]; cameraPos: { x: number; z: number };
}) {
  const mapSize = 120;
  const scaleX = mapSize / (landWidth * SCALE);
  const scaleZ = mapSize / (landDepth * SCALE);

  return (
    <div className="absolute bottom-3 right-3 z-30" style={{ width: mapSize, height: mapSize }}>
      <div className="w-full h-full bg-black/70 border border-white/20 rounded-lg overflow-hidden relative">
        {/* Land boundary */}
        <div className="absolute inset-1 border border-cyan-500/30 rounded-sm" />
        {/* Rooms */}
        {rooms.map((room) => {
          const rx = room.x * SCALE * scaleX + 4;
          const ry = room.y * SCALE * scaleZ + 4;
          const rw = room.width * SCALE * scaleX;
          const rh = room.height * SCALE * scaleZ;
          const color = ROOM_COLORS[room.type] || "#6366F1";
          return (
            <div key={room.id} className="absolute border border-white/20" style={{
              left: rx, top: ry, width: rw, height: rh,
              backgroundColor: color + "40",
            }} />
          );
        })}
        {/* Camera position */}
        <div className="absolute w-2.5 h-2.5 bg-red-500 rounded-full border border-white shadow-lg shadow-red-500/50"
          style={{
            left: Math.max(0, Math.min(mapSize - 10, cameraPos.x * scaleX + 4 - 5)),
            top: Math.max(0, Math.min(mapSize - 10, cameraPos.z * scaleZ + 4 - 5)),
          }}
        />
        <div className="absolute top-1 left-1 text-[8px] text-white/40 font-mono">MAP</div>
      </div>
    </div>
  );
}

/* ── Camera position tracker ───────────────────────────────────── */
function CameraTracker({ onUpdate }: { onUpdate: (pos: { x: number; z: number }) => void }) {
  const { camera } = useThree();
  useFrame(() => {
    onUpdate({ x: camera.position.x, z: camera.position.z });
  });
  return null;
}

/* ── Loading fallback ───────────────────────────────────────────── */
function LoadingFallback() {
  return (
    <mesh position={[0, 0, 0]}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color="#1E3A5F" wireframe />
    </mesh>
  );
}

/* ── Main 3D viewer ─────────────────────────────────────────────── */
export default function HouseViewer3D() {
  const { state } = useHouseBuilder();
  const { design, selectedRoomId, showDimensions } = state;
  const [walkthroughMode, setWalkthroughMode] = useState(false);
  const [isPointerLocked, setIsPointerLocked] = useState(false);
  const [cameraPos, setCameraPos] = useState({ x: 0, z: 0 });

  const floorIndex = useMemo(() => {
    const levels: FloorLevel[] = ["ground", "first", "terrace"];
    return Math.max(0, levels.indexOf(design.activeFloor));
  }, [design.activeFloor]);

  const visibleFloors = useMemo(() => {
    const levels: FloorLevel[] = ["ground", "first", "terrace"];
    return design.floors
      .map((floor) => ({ index: Math.max(0, levels.indexOf(floor.level)), rooms: floor.rooms }))
      .filter((floor) => floor.index <= floorIndex);
  }, [design.floors, floorIndex]);

  const allVisibleRooms = useMemo(() => visibleFloors.flatMap(f => f.rooms), [visibleFloors]);

  const handleExitWalkthrough = useCallback(() => {
    setWalkthroughMode(false);
    setIsPointerLocked(false);
    // Exit pointer lock
    if (document.pointerLockElement) {
      document.exitPointerLock();
    }
  }, []);

  // Listen for pointer lock changes
  useEffect(() => {
    const onLockChange = () => {
      setIsPointerLocked(!!document.pointerLockElement);
    };
    document.addEventListener("pointerlockchange", onLockChange);
    return () => document.removeEventListener("pointerlockchange", onLockChange);
  }, []);

  // ESC key to exit walkthrough completely
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Escape" && walkthroughMode && !document.pointerLockElement) {
        // If pointer lock is already released and user presses ESC again, exit walkthrough
        handleExitWalkthrough();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [walkthroughMode, handleExitWalkthrough]);

  return (
    <div className="w-full h-full rounded-xl overflow-hidden border border-white/10 relative" style={{ minHeight: "500px" }}>
      {/* Walkthrough toggle button */}
      {!walkthroughMode && (
        <button
          onClick={() => setWalkthroughMode(true)}
          className="absolute top-3 right-3 z-20 px-3 py-1.5 rounded-lg bg-gradient-to-r from-blue-500 to-cyan-400 text-white text-xs font-bold transition-all hover:shadow-lg hover:shadow-blue-500/25 flex items-center gap-1.5"
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
          </svg>
          Walkthrough
        </button>
      )}

      {/* Walkthrough HUD overlay */}
      {walkthroughMode && (
        <>
          <WalkthroughHUD isLocked={isPointerLocked} onExit={handleExitWalkthrough} />
          <MiniMap landWidth={design.landWidth} landDepth={design.landDepth} rooms={allVisibleRooms} cameraPos={cameraPos} />
        </>
      )}

      <Canvas
        shadows
        gl={{ antialias: true, alpha: false }}
        style={{ background: "#0a0e17", width: "100%", height: "100%" }}
        camera={{ fov: walkthroughMode ? 75 : 50, near: 0.1, far: 200 }}
      >
        <Suspense fallback={<LoadingFallback />}>
          {/* Camera controls — switch between orbit and walkthrough */}
          {walkthroughMode ? (
            <>
              <WalkthroughController
                landWidth={design.landWidth}
                landDepth={design.landDepth}
                rooms={allVisibleRooms}
              />
              <CameraTracker onUpdate={setCameraPos} />
            </>
          ) : (
            <OrbitCameraController landWidth={design.landWidth} landDepth={design.landDepth} />
          )}

          <Environment preset="city" />
          <ambientLight intensity={walkthroughMode ? 0.7 : 0.5} />
          <directionalLight
            position={[18, 25, 14]}
            intensity={1.1}
            castShadow
            shadow-mapSize-width={2048}
            shadow-mapSize-height={2048}
          />
          <directionalLight position={[-10, 14, -8]} intensity={0.35} />
          <pointLight
            position={[(design.landWidth * SCALE) / 2, 8, (design.landDepth * SCALE) / 2]}
            intensity={walkthroughMode ? 0.8 : 0.5}
            color="#9CC6FF"
          />
          {/* Extra point lights for walkthrough to illuminate rooms */}
          {walkthroughMode && allVisibleRooms.map((room) => (
            <pointLight
              key={`light-${room.id}`}
              position={[
                (room.x + room.width / 2) * SCALE,
                FLOOR_HEIGHT * 0.8,
                (room.y + room.height / 2) * SCALE,
              ]}
              intensity={0.4}
              color="#FFE4B5"
              distance={room.width * SCALE * 2}
            />
          ))}

          {/* Grid */}
          <Grid
            args={[50, 50]}
            position={[design.landWidth * SCALE / 2, -0.005, design.landDepth * SCALE / 2]}
            cellSize={SCALE}
            cellThickness={0.5}
            cellColor="#1E3A5F"
            sectionSize={SCALE * 5}
            sectionThickness={1}
            sectionColor="#2563EB"
            fadeDistance={walkthroughMode ? 15 : 30}
            infiniteGrid={false}
          />

          {/* Land plot */}
          <LandPlot width={design.landWidth} depth={design.landDepth} buildPct={design.buildPercentage} />

          {/* Rooms */}
          {visibleFloors.map((floor) => (
            <group key={`floor-${floor.index}`}>
              {floor.rooms.map((room) => (
                <RoomBox
                  key={room.id}
                  room={room}
                  floorIndex={floor.index}
                  isSelected={room.id === selectedRoomId}
                  showLabel={showDimensions}
                  walkthroughMode={walkthroughMode}
                />
              ))}
            </group>
          ))}

          {/* Roof */}
          {allVisibleRooms.length > 0 && (
            <Roof
              rooms={allVisibleRooms}
              floorCount={visibleFloors.length}
              style={design.style}
            />
          )}
        </Suspense>
      </Canvas>
    </div>
  );
}
