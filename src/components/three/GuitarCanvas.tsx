import React, { Component, ErrorInfo, ReactNode } from 'react';
import { Canvas } from '@react-three/fiber';
import { ContactShadows } from '@react-three/drei';
import { Camera, Rotate3d } from 'lucide-react';
import { CameraPreset, ChordDefinition, Language, ThemeMode } from '../../types/guitar';
import { UI_TEXT, t } from '../../i18n/translations';
import { GuitarNeck3D } from './GuitarNeck3D';

interface ErrorBoundaryState {
  hasError: boolean;
}

class WebGLErrorBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // Graceful fallback if WebGL is disabled
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

interface GuitarCanvasProps {
  chord?: ChordDefinition | null;
  capo?: number;
  pluckedTimestamps: number[];
  activeStringIndex?: number | null;
  theme: ThemeMode;
  lang: Language;
  cameraPreset: CameraPreset;
  onCameraPresetChange: (preset: CameraPreset) => void;
  onPluckString?: (stringIdx: number) => void;
  highlightMatched?: boolean;
  isNoChord?: boolean;
  heightClass?: string;
}

const CAMERA_PRESETS: CameraPreset[] = ['angled', 'first-person', 'front', 'close-nut'];

export const GuitarCanvas: React.FC<GuitarCanvasProps> = ({
  chord,
  capo = 0,
  pluckedTimestamps,
  activeStringIndex = null,
  theme,
  lang,
  cameraPreset,
  onCameraPresetChange,
  onPluckString,
  highlightMatched = false,
  isNoChord = false,
  heightClass = 'h-[340px] sm:h-[400px]',
}) => {
  const bgHex = theme === 'dark' ? '#14110f' : '#efe7da';

  const fallbackUI = (
    <div className="flex h-full w-full flex-col items-center justify-center rounded-2xl p-6 text-center">
      <p className="text-sm font-medium opacity-80">
        {lang === 'vi'
          ? 'Trình duyệt hiện tại không hỗ trợ WebGL 3D. Đang hiển thị chế độ dự phòng.'
          : 'WebGL 3D is unavailable in this browser. Showing chord overview.'}
      </p>
      {chord && (
        <div className="mt-3 font-mono text-lg font-semibold">
          {chord.name} · Frets: [{chord.frets.map((f) => (f < 0 ? 'X' : f)).join(' ')}]
        </div>
      )}
    </div>
  );

  return (
    <div
      className={`relative w-full overflow-hidden rounded-3xl border transition-colors ${heightClass}`}
      style={{
        borderColor: 'var(--border-subtle)',
        background:
          theme === 'dark'
            ? 'radial-gradient(circle at 50% 20%, #27201a 0%, #120f0d 72%)'
            : 'radial-gradient(circle at 50% 20%, #faf5ec 0%, #e9decb 78%)',
      }}
    >
      <WebGLErrorBoundary fallback={fallbackUI}>
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ position: [-2.4, 4.3, 4.9], fov: 36 }}
          gl={{ antialias: true, alpha: true }}
        >
          <color attach="background" args={[bgHex]} />
          <fog attach="fog" args={[bgHex, 11, 22]} />

          {/* Dual-Theme Studio Lighting Rig */}
          <ambientLight intensity={theme === 'dark' ? 0.55 : 0.9} />
          <hemisphereLight
            args={[
              theme === 'dark' ? '#ffdfba' : '#fff8ec',
              theme === 'dark' ? '#1c1512' : '#c8b49b',
              theme === 'dark' ? 0.75 : 1.0,
            ]}
          />
          <directionalLight
            position={[-4, 8, 6]}
            intensity={theme === 'dark' ? 2.1 : 2.3}
            color={theme === 'dark' ? '#ffe0b5' : '#fff7ea'}
            castShadow
            shadow-mapSize-width={1024}
            shadow-mapSize-height={1024}
          />
          <pointLight
            position={[4, 3.5, -4]}
            intensity={theme === 'dark' ? 1.4 : 0.8}
            color={theme === 'dark' ? '#e5994b' : '#ffd8a8'}
          />
          <pointLight
            position={[-6, 2.5, 3]}
            intensity={theme === 'dark' ? 0.9 : 0.5}
            color={theme === 'dark' ? '#818cf8' : '#fef3c7'}
          />

          <GuitarNeck3D
            chord={chord}
            capo={capo}
            pluckedTimestamps={pluckedTimestamps}
            activeStringIndex={activeStringIndex}
            theme={theme}
            cameraPreset={cameraPreset}
            onPluckString={onPluckString}
            highlightMatched={highlightMatched}
          />

          <ContactShadows
            position={[0, -0.78, 0]}
            opacity={theme === 'dark' ? 0.55 : 0.3}
            scale={18}
            blur={2.4}
            far={4}
          />
        </Canvas>
      </WebGLErrorBoundary>

      {/* Floating Camera Presets Overlay */}
      <div className="pointer-events-none absolute inset-x-3 top-3 flex flex-wrap items-center justify-between gap-2">
        <div className="pointer-events-auto studio-glass flex flex-wrap items-center gap-1 rounded-full p-1">
          <span className="hidden items-center gap-1 px-2 text-[11px] font-medium opacity-70 sm:inline-flex">
            <Camera className="h-3.5 w-3.5" />
          </span>
          {CAMERA_PRESETS.map((preset) => {
            const active = cameraPreset === preset;
            return (
              <button
                key={preset}
                type="button"
                onClick={() => onCameraPresetChange(preset)}
                className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-medium transition-all ${
                  active
                    ? 'bg-[var(--accent)] text-white shadow-sm'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {t(UI_TEXT.camera[preset], lang)}
              </button>
            );
          })}
        </div>

        <div className="studio-glass hidden items-center gap-1.5 rounded-full px-3 py-1 text-[11px] text-[var(--text-secondary)] md:flex">
          <Rotate3d className="h-3.5 w-3.5 text-[var(--accent)]" />
          <span>
            {lang === 'vi'
              ? 'Kéo để xoay 360° · Bấm vào dây để gảy'
              : 'Drag to orbit 360° · Click any string to pluck'}
          </span>
        </div>
      </div>

      {/* Matched Chord Glow Banner */}
      {highlightMatched && (
        <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-emerald-500/90 px-4 py-1 text-xs font-semibold text-white shadow-lg backdrop-blur">
          {lang === 'vi' ? '✓ Nghe chuẩn hợp âm!' : '✓ Clean Chord Detected!'}
        </div>
      )}

      {/* N.C. (No Chord / Guitar Tacet) Banner */}
      {isNoChord && (
        <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full border border-white/20 bg-zinc-900/85 px-4 py-1.5 text-xs font-semibold text-amber-300 shadow-lg backdrop-blur">
          {lang === 'vi' ? 'N.C. · Đàn dừng — Chỉ giữ nhịp trống' : 'N.C. · Guitar Tacet — Keep counting'}
        </div>
      )}
    </div>
  );
};
