'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { TwinAsset, SafetyEvent, SCROLL_SCENES } from '@/data/oilGasTwinData';
import { FacilityEnvironment } from '@/components/twin/FacilityEnvironment';
import { TankFarmModels } from '@/components/twin/TankFarmModels';
import { PipelineAndRefineryModels } from '@/components/twin/PipelineAndRefineryModels';
import { StepRefineryModel } from '@/components/twin/StepRefineryModel';
import { isWebGLAvailable } from '@/lib/twin/gltfAssetLoader';
import { TwinModelMode, resolveAssetPlacement } from '@/lib/twin/stepLayoutMapping';

interface OilGasSceneCanvasProps {
  assets: TwinAsset[];
  safetyEvents: SafetyEvent[];
  selectedAssetId: string | null;
  onSelectAsset: (id: string) => void;
  scrollProgress: number;
  autoCameraSync: boolean;
  onUserCameraInteract: () => void;
  cameraResetTrigger: number;
  showSensors: boolean;
  showPipelines: boolean;
  showSafetyZones: boolean;
  showLabels: boolean;
  showSlmMesh: boolean;
  isolateSelected: boolean;
  explodedView: boolean;
  modelMode: TwinModelMode;
}

function CameraRig({
  scrollProgress,
  autoCameraSync,
  assets,
  selectedAsset,
  cameraResetTrigger,
  onUserInteract,
  reducedMotion,
  modelMode,
}: {
  scrollProgress: number;
  autoCameraSync: boolean;
  assets: TwinAsset[];
  selectedAsset: TwinAsset | undefined;
  cameraResetTrigger: number;
  onUserInteract: () => void;
  reducedMotion: boolean;
  modelMode: TwinModelMode;
}) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();
  const targetPos = useRef(new THREE.Vector3(-28, 28, 36));
  const lookTarget = useRef(new THREE.Vector3(0, 3.5, 0));
  const shouldMove = useRef(true);
  const lastReset = useRef(cameraResetTrigger);
  const lastSelectedKey = useRef<string | null>(null);

  useEffect(() => {
    if (cameraResetTrigger !== lastReset.current) {
      lastReset.current = cameraResetTrigger;
      targetPos.current.set(-28, 28, 36);
      lookTarget.current.set(0, 3.5, 0);
      shouldMove.current = true;
      return;
    }

    const selKey = selectedAsset ? `${selectedAsset.id}:${modelMode}` : null;
    if (selectedAsset && selKey !== lastSelectedKey.current && !autoCameraSync) {
      lastSelectedKey.current = selKey;
      const placed = resolveAssetPlacement(selectedAsset, modelMode);
      targetPos.current.set(
        placed.position[0] + placed.cameraOffset[0],
        placed.position[1] + placed.cameraOffset[1],
        placed.position[2] + placed.cameraOffset[2]
      );
      lookTarget.current.set(...placed.cameraTarget);
      shouldMove.current = true;
    } else if (!selectedAsset) {
      lastSelectedKey.current = null;
    }
  }, [selectedAsset, cameraResetTrigger, autoCameraSync, modelMode]);

  useEffect(() => {
    if (!autoCameraSync) return;
    const clamped = Math.max(0, Math.min(1, scrollProgress));
    let activeIdx = 0;
    for (let i = 0; i < SCROLL_SCENES.length; i++) {
      if (clamped >= SCROLL_SCENES[i].scrollStart) activeIdx = i;
    }
    const curr = SCROLL_SCENES[activeIdx];
    const next = SCROLL_SCENES[Math.min(SCROLL_SCENES.length - 1, activeIdx + 1)];
    const span = Math.max(0.01, curr.scrollEnd - curr.scrollStart);
    const localT = Math.max(0, Math.min(1, (clamped - curr.scrollStart) / span));
    const easedT = localT * localT * (3 - 2 * localT);

    const resolveScenePose = (sc: (typeof SCROLL_SCENES)[number]) => {
      if (modelMode === 'step' && sc.focusAssetId) {
        const a = assets.find((item) => item.id === sc.focusAssetId);
        if (a) {
          const p = resolveAssetPlacement(a, 'step');
          return {
            cam: new THREE.Vector3(
              p.position[0] + p.cameraOffset[0],
              p.position[1] + p.cameraOffset[1],
              p.position[2] + p.cameraOffset[2]
            ),
            tgt: new THREE.Vector3(...p.cameraTarget),
          };
        }
      }
      return {
        cam: new THREE.Vector3(...sc.cameraPos),
        tgt: new THREE.Vector3(...sc.targetPos),
      };
    };

    const poseCurr = resolveScenePose(curr);
    const poseNext = resolveScenePose(next);

    targetPos.current.copy(poseCurr.cam.lerp(poseNext.cam, easedT));
    lookTarget.current.copy(poseCurr.tgt.lerp(poseNext.tgt, easedT));
    shouldMove.current = true;
  }, [scrollProgress, autoCameraSync, modelMode, assets]);

  useFrame((_, delta) => {
    if (!controlsRef.current) return;
    if (shouldMove.current) {
      const alpha = reducedMotion ? 1 : 1 - Math.exp(-6.5 * Math.min(delta, 0.05));
      camera.position.lerp(targetPos.current, alpha);
      controlsRef.current.target.lerp(lookTarget.current, alpha);
      controlsRef.current.update();

      if (
        camera.position.distanceTo(targetPos.current) < 0.15 &&
        controlsRef.current.target.distanceTo(lookTarget.current) < 0.15
      ) {
        if (!autoCameraSync) shouldMove.current = false;
      }
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping
      dampingFactor={0.07}
      minDistance={6}
      maxDistance={95}
      maxPolarAngle={Math.PI / 2.06}
      onStart={() => {
        shouldMove.current = false;
        onUserInteract();
      }}
    />
  );
}

class SceneErrorBoundary extends React.Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode; fallback: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function WebGLFallbackView({
  assets,
  selectedAssetId,
  onSelectAsset,
}: {
  assets: TwinAsset[];
  selectedAssetId: string | null;
  onSelectAsset: (id: string) => void;
}) {
  return (
    <div className="w-full h-full bg-slate-50 text-navy-900 flex flex-col items-center justify-center p-6 text-center space-y-4">
      <div className="px-3 py-1 rounded bg-amber-100 border border-amber-300 font-mono text-xs text-amber-800">
        2D SCHEMATIC FALLBACK // WEBGL UNAVAILABLE
      </div>
      <h3 className="text-lg font-bold">Oil &amp; Gas Facility Topology Map</h3>
      <p className="text-xs text-slate-600 max-w-md">
        Interactive WebGL 3D context is unavailable on this device. Select an asset below to inspect simulated IIoT telemetry and Sovereign SLM diagnostics.
      </p>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-w-2xl w-full">
        {assets.map((a) => (
          <button
            key={a.id}
            onClick={() => onSelectAsset(a.id)}
            className={`p-3 rounded-xl border text-left font-mono text-xs transition-all ${
              selectedAssetId === a.id
                ? 'bg-cobalt-600 border-cobalt-700 text-white'
                : 'bg-white border-slate-200 text-navy-900 hover:border-cobalt-500'
            }`}
          >
            <div className="font-bold">{a.id}</div>
            <div className="text-[10px] opacity-75 truncate">{a.name}</div>
          </button>
        ))}
      </div>
    </div>
  );
}

export function OilGasSceneCanvas(props: OilGasSceneCanvasProps) {
  const [webglSupported, setWebglSupported] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    setWebglSupported(isWebGLAvailable());
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onMq = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onMq);

    const onVis = () => setTabVisible(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', onVis);

    return () => {
      mq.removeEventListener('change', onMq);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  const selectedAsset = props.assets.find((a) => a.id === props.selectedAssetId);

  const fallbackUI = (
    <WebGLFallbackView
      assets={props.assets}
      selectedAssetId={props.selectedAssetId}
      onSelectAsset={props.onSelectAsset}
    />
  );

  if (!webglSupported) return fallbackUI;

  return (
    <SceneErrorBoundary fallback={fallbackUI}>
      <div className="w-full h-full relative bg-[#F2F2EE]">
        <Canvas
          shadows
          dpr={[1, 1.35]}
          frameloop={tabVisible ? 'always' : 'demand'}
          camera={{ position: [-28, 28, 36], fov: 42, near: 0.5, far: 250 }}
          gl={{ antialias: true, powerPreference: 'high-performance' }}
        >
          {/* Warm Studio Concrete Backdrop matching Physical Hardware Aesthetic */}
          <color attach="background" args={['#F2F2EE']} />
          <fog attach="fog" args={['#F2F2EE', 78, 170]} />

          <ambientLight intensity={1.1} color="#ffffff" />
          <hemisphereLight args={['#ffffff', '#cbd5e1', 0.9]} />
          <directionalLight
            position={[34, 48, 24]}
            intensity={1.35}
            color="#ffffff"
            castShadow
            shadow-mapSize-width={1024}
            shadow-mapSize-height={1024}
            shadow-camera-far={130}
            shadow-camera-left={-40}
            shadow-camera-right={40}
            shadow-camera-top={40}
            shadow-camera-bottom={-40}
          />

          <FacilityEnvironment
            assets={props.assets}
            safetyEvents={props.safetyEvents}
            showSensors={props.showSensors}
            showSafetyZones={props.showSafetyZones}
            showSlmMesh={props.showSlmMesh}
            selectedAssetId={props.selectedAssetId}
            isolateSelected={props.isolateSelected}
            modelMode={props.modelMode}
          />

          {props.modelMode === 'step' ? (
            <StepRefineryModel
              assets={props.assets}
              selectedAssetId={props.selectedAssetId}
              onSelectAsset={props.onSelectAsset}
              showPipelines={props.showPipelines}
              showLabels={props.showLabels}
              isolateSelected={props.isolateSelected}
              explodedView={props.explodedView}
              reducedMotion={reducedMotion}
            />
          ) : (
            <>
              <TankFarmModels
                assets={props.assets}
                selectedAssetId={props.selectedAssetId}
                onSelectAsset={props.onSelectAsset}
                showLabels={props.showLabels}
                isolateSelected={props.isolateSelected}
                explodedView={props.explodedView}
              />

              <PipelineAndRefineryModels
                assets={props.assets}
                selectedAssetId={props.selectedAssetId}
                onSelectAsset={props.onSelectAsset}
                showPipelines={props.showPipelines}
                showLabels={props.showLabels}
                isolateSelected={props.isolateSelected}
                explodedView={props.explodedView}
                reducedMotion={reducedMotion}
              />
            </>
          )}

          <CameraRig
            scrollProgress={props.scrollProgress}
            autoCameraSync={props.autoCameraSync}
            assets={props.assets}
            selectedAsset={selectedAsset}
            cameraResetTrigger={props.cameraResetTrigger}
            onUserInteract={props.onUserCameraInteract}
            reducedMotion={reducedMotion}
            modelMode={props.modelMode}
          />
        </Canvas>
      </div>
    </SceneErrorBoundary>
  );
}
