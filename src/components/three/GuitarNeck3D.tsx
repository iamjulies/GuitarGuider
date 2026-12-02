import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { CameraPreset, ChordDefinition, ThemeMode } from '../../types/guitar';

interface GuitarNeck3DProps {
  chord?: ChordDefinition | null;
  capo?: number;
  pluckedTimestamps: number[]; // length 6, performance.now() per string
  activeStringIndex?: number | null; // highlighted string (e.g., tuner mode)
  theme: ThemeMode;
  cameraPreset: CameraPreset;
  onPluckString?: (stringIdx: number) => void;
  highlightMatched?: boolean;
}

const TOTAL_FRETS = 12;
const NUT_X = -4.2;
const NECK_LENGTH = 8.4; // spans from x = -4.2 (nut) to x = +4.2 (fret 12)
const FRETBOARD_WIDTH = 1.65;
const STRING_SPAN = 1.24;

// Physically inspired fret spacing (slightly softened so upper frets stay clear visually)
function getFretX(fret: number): number {
  if (fret <= 0) return NUT_X;
  const scaleFactor = 1 - Math.pow(2, -fret / 13.5);
  const maxScale = 1 - Math.pow(2, -TOTAL_FRETS / 13.5);
  return NUT_X + (scaleFactor / maxScale) * NECK_LENGTH;
}

function getFretMidX(fret: number): number {
  return (getFretX(fret - 1) + getFretX(fret)) * 0.5;
}

// String 0 (Low E6) at top (+Z in front view -> -Z in world so low E is visually top when looking from +Z? Wait: let's check!)
// With camera at +Z looking at origin (0,0,0), +Y is UP, +X is RIGHT.
// On a horizontal guitar neck (headstock on left -X, body on right +X):
// When looking at the guitar from the front, Low E (thickest string 6) is at the TOP (+Y), High E (thinnest string 1) is at the BOTTOM (-Y)!
// Let's orient the fretboard face pointing toward +Z (slightly tilted back for studio look) so +Y is Low E (string 6) and -Y is High E (string 1)!
// Wait — lying the fretboard flat on the XZ plane (facing +Y) makes OrbitControls super natural (drag left/right, look down in Player POV!).
// Let's verify XZ plane orientation:
// Fretboard surface lies at y = 0, facing UP (+Y).
// Headstock on LEFT (-X), Acoustic Body & Soundhole on RIGHT (+X).
// When camera is at +Z, +Y looking at origin:
// -Z is TOP (farther from viewer = Low E string 6 in standard chord chart view? Actually in Player POV looking from behind/above, Low E is closest to player (-Z), High E is farthest (+Z)!
// In front/audience view (camera at +Z looking toward -Z), -Z is UP on screen (Low E at top!) and +Z is DOWN on screen (High E at bottom!).
// That means -Z = Low E (string 6, index 0) and +Z = High E (string 1, index 5) works PERFECTLY for BOTH front view (Low E at top) AND player POV (camera at -Z/+Y looking down: Low E is closest to player's chest!).
function getStringZ(stringIdx: number): number {
  return -STRING_SPAN / 2 + (stringIdx / 5) * STRING_SPAN;
}

const FINGER_COLORS: Record<number, string> = {
  1: '#f59e0b', // Amber (Index)
  2: '#10b981', // Emerald (Middle)
  3: '#6366f1', // Indigo (Ring)
  4: '#ec4899', // Rose (Pinky)
};

function createWoodTexture(baseColor: string, grainColor: string, horizontal = true): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Organic wood grain lines
    for (let i = 0; i < 140; i++) {
      ctx.strokeStyle = grainColor;
      ctx.globalAlpha = 0.08 + Math.random() * 0.14;
      ctx.lineWidth = 0.8 + Math.random() * 2.4;
      ctx.beginPath();
      if (horizontal) {
        const y = Math.random() * canvas.height;
        ctx.moveTo(0, y);
        ctx.bezierCurveTo(
          canvas.width * 0.33,
          y + (Math.random() - 0.5) * 14,
          canvas.width * 0.66,
          y + (Math.random() - 0.5) * 14,
          canvas.width,
          y + (Math.random() - 0.5) * 8
        );
      } else {
        const x = Math.random() * canvas.width;
        ctx.moveTo(x, 0);
        ctx.lineTo(x + (Math.random() - 0.5) * 10, canvas.height);
      }
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBadgeTexture(label: string, bg: string, fg = '#ffffff'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 128, 128);
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(64, 64, 58, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 6;
    ctx.stroke();

    ctx.fillStyle = fg;
    ctx.font = 'bold 64px "DM Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 64, 68);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

interface VibratingStringProps {
  stringIdx: number;
  pluckedAt: number;
  isMuted: boolean;
  isHighlighted: boolean;
  highlightMatched: boolean;
  onPluck?: (idx: number) => void;
}

const VibratingString: React.FC<VibratingStringProps> = ({
  stringIdx,
  pluckedAt,
  isMuted,
  isHighlighted,
  highlightMatched,
  onPluck,
}) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const z = getStringZ(stringIdx);
  // Realistic string gauges: Low E thickest -> High E thinnest
  const radius = 0.023 - stringIdx * 0.0026;
  const isWound = stringIdx < 3; // Bronze wound bass strings
  const length = 14.5; // spans headstock to bridge area

  useFrame(() => {
    if (!meshRef.current) return;
    const elapsed = (performance.now() - pluckedAt) / 1000;
    if (pluckedAt > 0 && elapsed >= 0 && elapsed < 1.3) {
      const decay = Math.exp(-elapsed * 3.8);
      const freq = 34 + stringIdx * 9;
      const amp = 0.032 * decay;
      meshRef.current.position.z = z + Math.sin(elapsed * freq * Math.PI * 2) * amp;
      meshRef.current.position.y = 0.145 + Math.cos(elapsed * freq * Math.PI * 2) * amp * 0.35;
    } else {
      meshRef.current.position.z = z;
      meshRef.current.position.y = 0.145;
    }
  });

  const baseColor = highlightMatched
    ? '#34d399'
    : isHighlighted
    ? '#fbbf24'
    : isMuted
    ? '#524943'
    : isWound
    ? '#d9a166'
    : '#e5e7eb';

  return (
    <mesh
      ref={meshRef}
      position={[0.9, 0.145, z]}
      rotation={[0, 0, Math.PI / 2]}
      castShadow
      onClick={(e) => {
        e.stopPropagation();
        onPluck?.(stringIdx);
      }}
      onPointerOver={() => {
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
      }}
    >
      <cylinderGeometry args={[radius, radius, length, 10]} />
      <meshStandardMaterial
        color={baseColor}
        metalness={isMuted ? 0.3 : 0.88}
        roughness={isMuted ? 0.8 : 0.22}
        emissive={highlightMatched ? '#10b981' : isHighlighted ? '#f59e0b' : '#000000'}
        emissiveIntensity={highlightMatched ? 0.7 : isHighlighted ? 0.6 : 0}
      />
    </mesh>
  );
};

const WORLD_UP = new THREE.Vector3(0, 1, 0);

const CameraRig: React.FC<{ preset: CameraPreset }> = ({ preset }) => {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const animatingRef = useRef(true);
  const prevPresetRef = useRef<CameraPreset>(preset);

  const presetConfig = useMemo(() => {
    switch (preset) {
      case 'first-person':
        // Right-handed player POV on the +Z side crouched low toward the fretboard:
        // keeps headstock & nut on screen LEFT (-X) and spruce body on RIGHT (+X).
        return {
          pos: new THREE.Vector3(1.0, 2.2, 6.1),
          target: new THREE.Vector3(-0.1, 0.05, 0.0),
        };
      case 'front':
        return {
          pos: new THREE.Vector3(-0.9, 5.9, 3.6),
          target: new THREE.Vector3(-0.9, 0.0, 0.0),
        };
      case 'close-nut':
        return {
          pos: new THREE.Vector3(-2.6, 3.1, 2.7),
          target: new THREE.Vector3(-2.1, 0.1, 0.0),
        };
      case 'angled':
      default:
        return {
          pos: new THREE.Vector3(-2.4, 4.3, 4.9),
          target: new THREE.Vector3(-0.6, 0.0, 0.0),
        };
    }
  }, [preset]);

  useEffect(() => {
    if (prevPresetRef.current !== preset) {
      prevPresetRef.current = preset;
      animatingRef.current = true;
    }
    camera.up.copy(WORLD_UP);
    if (controlsRef.current) {
      controlsRef.current.object.up.copy(WORLD_UP);
      controlsRef.current.update();
    }
  }, [preset, camera]);

  useFrame((_, delta) => {
    if (!animatingRef.current) return;
    const speed = Math.min(1, delta * 5.2);
    camera.up.lerp(WORLD_UP, speed).normalize();
    camera.position.lerp(presetConfig.pos, speed);
    if (controlsRef.current) {
      controlsRef.current.target.lerp(presetConfig.target, speed);
      controlsRef.current.update();
    }
    const targetSettled =
      !controlsRef.current ||
      controlsRef.current.target.distanceTo(presetConfig.target) < 0.02;
    if (camera.position.distanceTo(presetConfig.pos) < 0.03 && targetSettled) {
      camera.position.copy(presetConfig.pos);
      if (controlsRef.current) {
        controlsRef.current.target.copy(presetConfig.target);
        controlsRef.current.update();
      }
      animatingRef.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping
      dampingFactor={0.07}
      minDistance={2.6}
      maxDistance={12}
      maxPolarAngle={Math.PI * 0.48}
      onStart={() => {
        animatingRef.current = false;
      }}
    />
  );
};

export const GuitarNeck3D: React.FC<GuitarNeck3DProps> = ({
  chord,
  capo = 0,
  pluckedTimestamps,
  activeStringIndex = null,
  theme,
  cameraPreset,
  onPluckString,
  highlightMatched = false,
}) => {
  const capoGroupRef = useRef<THREE.Group>(null);

  const rosewoodTex = useMemo(() => createWoodTexture('#3b2419', '#1e100a', true), []);
  const spruceTex = useMemo(
    () => createWoodTexture(theme === 'dark' ? '#c88c4a' : '#d9a05b', '#8f5824', true),
    [theme]
  );
  const mahoganyTex = useMemo(() => createWoodTexture('#572e1c', '#2b1309', true), []);

  const fingerTextures = useMemo(
    () => ({
      1: createBadgeTexture('1', FINGER_COLORS[1]),
      2: createBadgeTexture('2', FINGER_COLORS[2]),
      3: createBadgeTexture('3', FINGER_COLORS[3]),
      4: createBadgeTexture('4', FINGER_COLORS[4]),
      O: createBadgeTexture('O', '#10b981'),
      X: createBadgeTexture('X', '#ef4444'),
    }),
    []
  );

  // Smoothly animate 3D capo position when capo fret changes
  const targetCapoX = capo > 0 ? getFretX(capo) - 0.16 : NUT_X - 0.8;
  useFrame((_, delta) => {
    if (capoGroupRef.current) {
      capoGroupRef.current.position.x = THREE.MathUtils.lerp(
        capoGroupRef.current.position.x,
        targetCapoX,
        Math.min(1, delta * 10)
      );
      const targetScale = capo > 0 ? 1 : 0.001;
      capoGroupRef.current.scale.setScalar(
        THREE.MathUtils.lerp(capoGroupRef.current.scale.x, targetScale, Math.min(1, delta * 12))
      );
    }
  });

  const fretNumbers = useMemo(() => Array.from({ length: TOTAL_FRETS }, (_, i) => i + 1), []);
  const inlayFrets = [3, 5, 7, 9];

  return (
    <>
      <CameraRig preset={cameraPreset} />

      <group position={[0, -0.1, 0]}>
        {/* === NECK BACK (Mahogany) === */}
        <mesh position={[0, -0.14, 0]} castShadow receiveShadow>
          <boxGeometry args={[NECK_LENGTH + 0.6, 0.22, FRETBOARD_WIDTH - 0.08]} />
          <meshStandardMaterial map={mahoganyTex} roughness={0.55} metalness={0.05} />
        </mesh>

        {/* === ROSEWOOD FRETBOARD === */}
        <mesh position={[0.1, 0.02, 0]} castShadow receiveShadow>
          <boxGeometry args={[NECK_LENGTH + 0.4, 0.1, FRETBOARD_WIDTH]} />
          <meshStandardMaterial map={rosewoodTex} roughness={0.62} metalness={0.04} />
        </mesh>

        {/* === CREAM IVORY BINDING STRIPS === */}
        {[-FRETBOARD_WIDTH / 2 - 0.02, FRETBOARD_WIDTH / 2 + 0.02].map((zPos, i) => (
          <mesh key={i} position={[0.1, 0.02, zPos]} castShadow>
            <boxGeometry args={[NECK_LENGTH + 0.4, 0.105, 0.045]} />
            <meshStandardMaterial color="#f5e9d3" roughness={0.35} />
          </mesh>
        ))}

        {/* === BONE NUT (Fret 0) === */}
        <mesh position={[NUT_X, 0.095, 0]} castShadow>
          <boxGeometry args={[0.11, 0.09, FRETBOARD_WIDTH + 0.02]} />
          <meshStandardMaterial color="#f6eedf" roughness={0.28} />
        </mesh>

        {/* === SILVER-NICKEL FRET WIRES === */}
        {fretNumbers.map((fret) => {
          const x = getFretX(fret);
          return (
            <mesh key={fret} position={[x, 0.075, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.018, 0.022, FRETBOARD_WIDTH, 12]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.92} roughness={0.18} />
            </mesh>
          );
        })}

        {/* === MOTHER-OF-PEARL FRET INLAY DOTS === */}
        {inlayFrets.map((fret) => (
          <mesh key={`inlay-${fret}`} position={[getFretMidX(fret), 0.072, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.09, 20]} />
            <meshStandardMaterial
              color="#f3eee3"
              emissive="#f3eee3"
              emissiveIntensity={0.08}
              roughness={0.2}
              metalness={0.35}
            />
          </mesh>
        ))}
        {/* Double inlay at Fret 12 */}
        {[-0.32, 0.32].map((zOff, i) => (
          <mesh
            key={`inlay-12-${i}`}
            position={[getFretMidX(12), 0.072, zOff]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <circleGeometry args={[0.075, 20]} />
            <meshStandardMaterial color="#f3eee3" roughness={0.2} metalness={0.35} />
          </mesh>
        ))}

        {/* === SIDE MARKER DOTS (Visible in Player POV) === */}
        {[3, 5, 7, 9, 12].map((fret) => (
          <mesh key={`side-${fret}`} position={[getFretMidX(fret), 0.03, -FRETBOARD_WIDTH / 2 - 0.045]}>
            <sphereGeometry args={[0.028, 12, 12]} />
            <meshStandardMaterial color="#1f1712" roughness={0.3} />
          </mesh>
        ))}

        {/* === HEADSTOCK + 6 TUNING PEGS === */}
        <group position={[NUT_X - 1.2, -0.1, 0]} rotation={[0, 0, 0.11]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[2.3, 0.16, 1.9]} />
            <meshStandardMaterial map={mahoganyTex} roughness={0.42} metalness={0.08} />
          </mesh>
          {/* Decorative brass brand stripe on headstock */}
          <mesh position={[-0.35, 0.085, 0]}>
            <boxGeometry args={[0.9, 0.01, 0.16]} />
            <meshStandardMaterial color="#e5a95c" metalness={0.85} roughness={0.25} />
          </mesh>
          {/* 6 Tuning Pegs (3 top: E A D, 3 bottom: G B e) */}
          {[0, 1, 2, 3, 4, 5].map((sIdx) => {
            const isTop = sIdx < 3;
            const slot = isTop ? sIdx : 5 - sIdx;
            const pegX = 0.55 - slot * 0.62;
            const pegZ = isTop ? -1.12 : 1.12;
            const active = activeStringIndex === sIdx;
            return (
              <group key={`peg-${sIdx}`} position={[pegX, 0.02, pegZ]}>
                {/* Post */}
                <mesh position={[0, 0.1, isTop ? 0.35 : -0.35]}>
                  <cylinderGeometry args={[0.06, 0.06, 0.25, 12]} />
                  <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.2} />
                </mesh>
                {/* Tuning key button */}
                <mesh
                  onClick={(e) => {
                    e.stopPropagation();
                    onPluckString?.(sIdx);
                  }}
                >
                  <boxGeometry args={[0.3, 0.1, 0.42]} />
                  <meshStandardMaterial
                    color={active ? '#f59e0b' : '#e2c598'}
                    emissive={active ? '#f59e0b' : '#000000'}
                    emissiveIntensity={active ? 0.8 : 0}
                    metalness={0.82}
                    roughness={0.22}
                  />
                </mesh>
              </group>
            );
          })}
        </group>

        {/* === ACOUSTIC BODY SHOULDER & SOUNDHOLE (Right Side) === */}
        <group position={[6.9, -0.32, 0]}>
          {/* Main Spruce Top Body */}
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[3.45, 3.45, 0.65, 48]} />
            <meshStandardMaterial map={spruceTex} roughness={0.38} metalness={0.04} />
          </mesh>
          {/* Rosette Outer Ring */}
          <mesh position={[-0.75, 0.33, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[1.08, 1.24, 48]} />
            <meshStandardMaterial color="#4a2b18" roughness={0.4} />
          </mesh>
          <mesh position={[-0.75, 0.333, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[1.13, 1.18, 48]} />
            <meshStandardMaterial color="#e8c391" roughness={0.3} metalness={0.2} />
          </mesh>
          {/* Soundhole Dark Interior */}
          <mesh position={[-0.75, 0.334, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[1.07, 48]} />
            <meshStandardMaterial color="#120b07" roughness={0.95} />
          </mesh>
          {/* Tortoiseshell Pickguard */}
          <mesh position={[-0.5, 0.332, 1.48]} rotation={[-Math.PI / 2, 0, -0.25]}>
            <circleGeometry args={[0.92, 28, 0, Math.PI * 1.15]} />
            <meshStandardMaterial color="#592212" roughness={0.2} metalness={0.1} />
          </mesh>
          {/* Rosewood Bridge */}
          <mesh position={[1.45, 0.38, 0]} castShadow>
            <boxGeometry args={[0.55, 0.14, 2.15]} />
            <meshStandardMaterial map={rosewoodTex} roughness={0.5} />
          </mesh>
          {/* Bone Saddle */}
          <mesh position={[1.42, 0.46, 0]}>
            <boxGeometry args={[0.07, 0.08, 1.48]} />
            <meshStandardMaterial color="#f6eedf" roughness={0.25} />
          </mesh>
        </group>

        {/* === MOVABLE 3D CAPO === */}
        <group ref={capoGroupRef} position={[targetCapoX, 0.16, 0]}>
          {/* Top rubber bar clamping strings */}
          <mesh castShadow>
            <boxGeometry args={[0.2, 0.14, FRETBOARD_WIDTH + 0.32]} />
            <meshStandardMaterial color="#1f2937" roughness={0.45} metalness={0.35} />
          </mesh>
          {/* Brushed brass capo spine accent */}
          <mesh position={[0, 0.075, 0]}>
            <boxGeometry args={[0.14, 0.04, FRETBOARD_WIDTH + 0.16]} />
            <meshStandardMaterial color="#e5994b" metalness={0.85} roughness={0.22} />
          </mesh>
          {/* Side hinge & lever */}
          <mesh position={[0, -0.14, FRETBOARD_WIDTH / 2 + 0.16]} castShadow>
            <boxGeometry args={[0.22, 0.38, 0.14]} />
            <meshStandardMaterial color="#111827" roughness={0.4} metalness={0.5} />
          </mesh>
        </group>

        {/* === 6 VIBRATING STEEL/BRONZE STRINGS === */}
        {[0, 1, 2, 3, 4, 5].map((sIdx) => {
          const isMuted = chord ? chord.frets[sIdx] === -1 : false;
          const isHighlighted = activeStringIndex === sIdx;
          return (
            <VibratingString
              key={`string-${sIdx}`}
              stringIdx={sIdx}
              pluckedAt={pluckedTimestamps[sIdx] ?? 0}
              isMuted={isMuted}
              isHighlighted={isHighlighted}
              highlightMatched={highlightMatched && !isMuted}
              onPluck={onPluckString}
            />
          );
        })}

        {/* === 3D BARRE BAR INDICATOR (when chord uses a barre) === */}
        {chord?.barre && (() => {
          const bFret = Math.min(TOTAL_FRETS, chord.barre.fret + capo);
          const bx = getFretMidX(bFret);
          const zStart = getStringZ(chord.barre.fromString);
          const zEnd = getStringZ(chord.barre.toString);
          const zCenter = (zStart + zEnd) * 0.5;
          const spanLen = Math.abs(zEnd - zStart) + 0.16;
          const barColor = highlightMatched ? '#10b981' : FINGER_COLORS[1];
          return (
            <mesh
              position={[bx, 0.165, zCenter]}
              rotation={[Math.PI / 2, 0, 0]}
              castShadow
            >
              <capsuleGeometry args={[0.085, spanLen, 8, 16]} />
              <meshStandardMaterial
                color={barColor}
                emissive={barColor}
                emissiveIntensity={highlightMatched ? 0.8 : 0.35}
                roughness={0.25}
                metalness={0.15}
              />
            </mesh>
          );
        })()}

        {/* === 3D CHORD FINGER MARKERS + OPEN/MUTE INDICATORS === */}
        {chord &&
          chord.frets.map((relFret, sIdx) => {
            const z = getStringZ(sIdx);

            // Muted string marker (X) near nut/capo
            if (relFret === -1) {
              const markerX = capo > 0 ? getFretX(capo) - 0.34 : NUT_X - 0.28;
              return (
                <mesh
                  key={`mute-${sIdx}`}
                  position={[markerX, 0.19, z]}
                  rotation={[-Math.PI / 2, 0, 0]}
                >
                  <planeGeometry args={[0.19, 0.19]} />
                  <meshBasicMaterial map={fingerTextures.X} transparent depthWrite={false} />
                </mesh>
              );
            }

            // Open string marker (O) near nut/capo
            if (relFret === 0) {
              const markerX = capo > 0 ? getFretX(capo) - 0.34 : NUT_X - 0.28;
              return (
                <mesh
                  key={`open-${sIdx}`}
                  position={[markerX, 0.19, z]}
                  rotation={[-Math.PI / 2, 0, 0]}
                >
                  <planeGeometry args={[0.19, 0.19]} />
                  <meshBasicMaterial map={fingerTextures.O} transparent depthWrite={false} />
                </mesh>
              );
            }

            // Fretted finger marker!
            const actualFret = Math.min(TOTAL_FRETS, relFret + capo);
            const x = getFretMidX(actualFret);
            const fingerNum = chord.fingers[sIdx] || 1;

            // Avoid overlapping duplicate finger-1 pucks when a 3D barre bar already spans these strings
            if (
              chord.barre &&
              relFret === chord.barre.fret &&
              fingerNum === 1 &&
              sIdx >= chord.barre.fromString &&
              sIdx <= chord.barre.toString &&
              sIdx !== chord.barre.fromString
            ) {
              return null;
            }

            const color = highlightMatched ? '#10b981' : FINGER_COLORS[fingerNum] ?? '#f59e0b';
            const badgeTex = fingerTextures[fingerNum as 1 | 2 | 3 | 4] ?? fingerTextures[1];

            return (
              <group key={`finger-${sIdx}-${actualFret}`} position={[x, 0.17, z]}>
                {/* Glowing 3D finger puck */}
                <mesh castShadow>
                  <cylinderGeometry args={[0.125, 0.135, 0.09, 24]} />
                  <meshStandardMaterial
                    color={color}
                    emissive={color}
                    emissiveIntensity={highlightMatched ? 0.85 : 0.4}
                    roughness={0.22}
                    metalness={0.15}
                  />
                </mesh>
                {/* Number cap on top of puck */}
                <mesh position={[0, 0.048, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                  <circleGeometry args={[0.118, 24]} />
                  <meshBasicMaterial map={badgeTex} transparent />
                </mesh>
              </group>
            );
          })}
      </group>
    </>
  );
};
