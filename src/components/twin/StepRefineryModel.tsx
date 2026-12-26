'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { TwinAsset } from '@/data/oilGasTwinData';
import { HidrostalMotorPumpUnit } from '@/components/twin/RealtimePumpModel';
import { CompressorCadModel } from '@/components/twin/CompressorCadModel';

interface StepRefineryModelProps {
  assets: TwinAsset[];
  selectedAssetId: string | null;
  onSelectAsset: (id: string) => void;
  showPipelines: boolean;
  showLabels: boolean;
  isolateSelected: boolean;
  explodedView: boolean;
  reducedMotion: boolean;
}

/** Maps STEP CAD assembly prefixes from Mini_refineria_a_escala.step to TwinAsset IDs */
function mapStepNameToAssetId(name: string): string | null {
  if (name.startsWith('T-101')) return 'TK-101';
  if (name.startsWith('T-201')) return 'TK-102';
  if (name.startsWith('T-202')) return 'TK-103';
  if (name.startsWith('V-301')) return 'VS-301';
  if (name.startsWith('V-102') || name.startsWith('V-101')) return 'VS-302';
  if (name.startsWith('R-100') || name.startsWith('L-000')) return 'PL-401';
  if (name.startsWith('P-101') || name.startsWith('P-102') || name.startsWith('P-103')) return 'P-103';
  if (name.startsWith('C-101') || name.startsWith('C-102') || name.startsWith('H-101')) return 'DC-501';
  if (name.startsWith('E-101') || name.startsWith('E-102') || name.startsWith('E-103')) return 'HX-502';
  if (name.startsWith('A-101')) return 'CT-601';
  if (name.startsWith('F-401') || name.startsWith('V-401')) return 'FL-701';
  if (name.startsWith('B-501')) return 'CR-901';
  return null;
}

function getGroupBaseColor(name: string): string {
  if (name.startsWith('00 Base')) return '#f1f5f9';
  if (name.startsWith('01 Dique')) return '#e2e8f0';
  if (name.startsWith('T-')) return '#ffffff';
  if (name.startsWith('V-301') || name.startsWith('V-10')) return '#f8fafc';
  if (name.startsWith('F-401') || name.startsWith('V-401')) return '#f1f5f9';
  if (name.startsWith('B-501')) return '#e0f2fe';
  if (name.startsWith('C-10')) return '#ffffff';
  if (name.startsWith('H-101')) return '#e2e8f0';
  if (name.startsWith('E-10')) return '#f8fafc';
  if (name.startsWith('R-100')) return '#cbd5e1';
  if (name.startsWith('A-101')) return '#e2e8f0';
  if (name.startsWith('L-000')) return '#f8fafc';
  return '#f8fafc';
}

const STEP_PUMP_SLOTS: { id: string; pos: [number, number, number]; isPrimary?: boolean }[] = [
  { id: 'P-101A', pos: [8.64, 0, 3.31] },
  { id: 'P-101B', pos: [10.32, 0, 3.31] },
  { id: 'P-102A', pos: [12.96, 0, 3.31] },
  { id: 'P-102B', pos: [14.64, 0, 3.31] },
  { id: 'P-103', pos: [17.28, 0, 3.31], isPrimary: true },
];

const STEP_LABELS: { assetId: string; code: string; pos: [number, number, number] }[] = [
  { assetId: 'TK-101', code: 'T-101 CRUDE', pos: [-15.67, 13.4, 5.35] },
  { assetId: 'TK-102', code: 'T-201 NAPHTHA', pos: [-19.3, 10.6, -8.34] },
  { assetId: 'TK-103', code: 'T-202 DIESEL', pos: [-11.14, 10.6, -8.34] },
  { assetId: 'VS-301', code: 'V-301 LPG', pos: [20.23, 10.1, -11.04] },
  { assetId: 'VS-302', code: 'V-102 DESALTER', pos: [13.92, 6.4, 7.92] },
  { assetId: 'DC-501', code: 'C-101 / H-101', pos: [6.72, 30.2, -8.29] },
  { assetId: 'HX-502', code: 'E-101..103', pos: [1.73, 4.2, 6.24] },
  { assetId: 'CT-601', code: 'A-101 FIN-FAN', pos: [12.48, 11.2, 0] },
  { assetId: 'PL-401', code: 'R-100 / L-000', pos: [6.72, 8.6, 0] },
  { assetId: 'FL-701', code: 'F-401 FLARE', pos: [22.43, 30.8, 12.48] },
  { assetId: 'CR-901', code: 'B-501 CONTROL', pos: [-3.36, 4.2, 11.76] },
];

export function StepRefineryModel({
  assets,
  selectedAssetId,
  onSelectAsset,
  showPipelines,
  showLabels,
  isolateSelected,
  explodedView,
  reducedMotion,
}: StepRefineryModelProps) {
  const [stepScene, setStepScene] = useState<THREE.Group | null>(null);
  const flareRef = useRef<THREE.Mesh>(null);
  const fanRefs = useRef<(THREE.Group | null)[]>([]);
  const flowPulseRefs = useRef<(THREE.Mesh | null)[]>([]);

  const pumpAsset = assets.find((a) => a.id === 'P-103');
  const compAsset = assets.find((a) => a.id === 'C-204');
  const pipeAsset = assets.find((a) => a.id === 'PL-401');

  // Flow header path aligned along the R-100 pipe rack in the STEP plant
  const flowPaths = useMemo(() => {
    return [
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-5.2, 5.2, 0.2),
        new THREE.Vector3(6.7, 5.2, 0.2),
        new THREE.Vector3(18.5, 5.2, 0.2),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(18.5, 4.0, -0.4),
        new THREE.Vector3(6.7, 4.0, -0.4),
        new THREE.Vector3(-5.2, 4.0, -0.4),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(8.64, 2.2, 2.2),
        new THREE.Vector3(13.0, 2.2, 2.2),
        new THREE.Vector3(17.28, 2.2, 2.2),
      ]),
    ];
  }, []);

  useEffect(() => {
    let active = true;
    let loadedRoot: THREE.Group | null = null;

    const loader = new GLTFLoader();
    loader.load(
      '/models/mini-refinery.glb',
      (gltf) => {
        if (!active) return;
        const root = gltf.scene;
        const meshesToProcess: THREE.Mesh[] = [];
        root.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh) {
            meshesToProcess.push(obj as THREE.Mesh);
          }
        });

        meshesToProcess.forEach((mesh) => {
          const name = mesh.name || '';
          // Hide placeholder coarse pump boxes (replaced with live Hidrostal Motor-Pump bank)
          if (name.startsWith('P-101') || name.startsWith('P-102') || name.startsWith('P-103')) {
            mesh.visible = false;
            return;
          }

          mesh.castShadow = true;
          mesh.receiveShadow = true;
          const mappedId = mapStepNameToAssetId(name);
          mesh.userData.mappedAssetId = mappedId;
          mesh.userData.stepGroupName = name;

          const baseHex = getGroupBaseColor(name);
          mesh.material = new THREE.MeshStandardMaterial({
            color: baseHex,
            roughness: 0.72,
            metalness: name.startsWith('L-000') || name.startsWith('R-100') ? 0.25 : 0.08,
            transparent: true,
            opacity: 1,
          });

          const edgeColor = name.startsWith('L-000') ? '#3b82f6' : '#64748b';
          const edgesGeo = new THREE.EdgesGeometry(mesh.geometry, 26);
          const edgesMat = new THREE.LineBasicMaterial({
            color: edgeColor,
            transparent: true,
            opacity: name.startsWith('L-000') ? 0.45 : 0.38,
          });
          const edges = new THREE.LineSegments(edgesGeo, edgesMat);
          mesh.add(edges);
        });

        loadedRoot = root;
        setStepScene(root);
      },
      undefined,
      () => {
        if (active) setStepScene(null);
      }
    );

    return () => {
      active = false;
      if (loadedRoot) {
        loadedRoot.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh) {
            const m = obj as THREE.Mesh;
            m.geometry?.dispose();
            if (Array.isArray(m.material)) m.material.forEach((mt) => mt.dispose());
            else m.material?.dispose();
          }
          if ((obj as THREE.LineSegments).isLineSegments) {
            const l = obj as THREE.LineSegments;
            l.geometry?.dispose();
            if (Array.isArray(l.material)) l.material.forEach((mt) => mt.dispose());
            else l.material?.dispose();
          }
        });
      }
    };
  }, []);

  // Dynamically apply selection highlight, pipeline toggle, and isolation dimming
  useEffect(() => {
    if (!stepScene) return;
    stepScene.traverse((obj) => {
      if (!(obj as THREE.Mesh).isMesh) return;
      const mesh = obj as THREE.Mesh;
      const name = mesh.name || '';
      if (name.startsWith('P-101') || name.startsWith('P-102') || name.startsWith('P-103')) return;

      if (name.startsWith('L-000') || name.startsWith('R-100')) {
        mesh.visible = showPipelines;
      }

      const mappedId = mesh.userData.mappedAssetId as string | null;
      const isSelected = Boolean(selectedAssetId && mappedId === selectedAssetId);
      const isBase = name.startsWith('00 Base') || name.startsWith('01 Dique');
      const dimmed = Boolean(isolateSelected && selectedAssetId && mappedId && mappedId !== selectedAssetId && !isBase);

      const mat = mesh.material as THREE.MeshStandardMaterial;
      if (mat) {
        mat.color.set(isSelected ? '#dbeafe' : getGroupBaseColor(name));
        mat.opacity = dimmed ? 0.16 : 1;
      }
      mesh.children.forEach((ch) => {
        if ((ch as THREE.LineSegments).isLineSegments) {
          const lm = (ch as THREE.LineSegments).material as THREE.LineBasicMaterial;
          if (lm) {
            lm.color.set(isSelected ? '#1B64D8' : name.startsWith('L-000') ? '#3b82f6' : '#64748b');
            lm.opacity = dimmed ? 0.08 : isSelected ? 0.85 : name.startsWith('L-000') ? 0.45 : 0.38;
          }
        }
      });
    });
  }, [stepScene, selectedAssetId, showPipelines, isolateSelected]);

  const upVec = useMemo(() => new THREE.Vector3(0, 1, 0), []);
  const tangentVec = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ clock }) => {
    if (reducedMotion) return;
    const t = clock.getElapsedTime();

    if (flareRef.current) {
      const s = 1 + Math.sin(t * 9) * 0.16;
      flareRef.current.scale.set(s, 1 + Math.cos(t * 7) * 0.24, s);
    }

    fanRefs.current.forEach((fan, idx) => {
      if (fan) fan.rotation.y = t * (7.5 + idx * 0.5);
    });

    const flowFactor = Math.max(0.4, (pipeAsset?.flowRateM3H ?? 1420) / 1420);
    flowPulseRefs.current.forEach((mesh, idx) => {
      if (!mesh) return;
      const curve = flowPaths[idx % flowPaths.length];
      const phase = Math.floor(idx / flowPaths.length) * 0.33;
      const u = (t * 0.16 * flowFactor + phase) % 1;
      curve.getPointAt(u, mesh.position);
      curve.getTangentAt(u, tangentVec).normalize();
      mesh.quaternion.setFromUnitVectors(upVec, tangentVec);
    });
  });

  return (
    <group>
      {/* Converted Mini_refineria_a_escala.step CAD GLB */}
      {stepScene && (
        <primitive
          object={stepScene}
          onClick={(e: { stopPropagation: () => void; object: THREE.Object3D }) => {
            e.stopPropagation();
            const mapped = e.object?.userData?.mappedAssetId as string | undefined;
            if (mapped) onSelectAsset(mapped);
          }}
        />
      )}

      {/* 5 Live Spinning Hidrostal Screw-Centrifugal Motor-Pump Assemblies fitted into exact STEP Pump Bays */}
      {pumpAsset &&
        STEP_PUMP_SLOTS.map((slot) => (
          <HidrostalMotorPumpUnit
            key={slot.id}
            asset={pumpAsset}
            positionOverride={slot.pos}
            rotationY={Math.PI / 2}
            scale={0.78}
            labelText={
              slot.isPrimary
                ? `${slot.id} • ${Math.round(1480 + ((pumpAsset.flowRateM3H ?? 740) / 740) * 1470)} RPM • ${pumpAsset.flowRateM3H} m³/h`
                : undefined
            }
            isSelected={selectedAssetId === 'P-103'}
            onSelect={() => onSelectAsset('P-103')}
            showLabel={Boolean(showLabels && slot.isPrimary)}
            dimmed={Boolean(isolateSelected && selectedAssetId && selectedAssetId !== 'P-103')}
            exploded={Boolean(explodedView && slot.isPrimary)}
            reducedMotion={reducedMotion}
          />
        ))}

      {/* Hidrostal-Matched 2-Stage Gas Compressor Package C-204 in STEP Machinery Corridor */}
      {compAsset && (
        <CompressorCadModel
          asset={compAsset}
          positionOverride={[9.6, 0, 12.2]}
          scale={0.82}
          isSelected={selectedAssetId === compAsset.id}
          onSelect={() => onSelectAsset(compAsset.id)}
          showLabel={showLabels}
          dimmed={Boolean(isolateSelected && selectedAssetId && selectedAssetId !== compAsset.id)}
          exploded={explodedView}
          reducedMotion={reducedMotion}
        />
      )}

      {/* Live Overlay: Animated Flare Plume atop F-401 Antorcha */}
      <mesh ref={flareRef} position={[22.43, 29.1, 12.48]}>
        <coneGeometry args={[0.72, 2.0, 14]} />
        <meshBasicMaterial color="#f97316" toneMapped={false} />
      </mesh>

      {/* Live Overlay: 3 Spinning Fin-Fan Impellers atop A-101 Aeroenfriador de tope */}
      {[-3.1, 0, 3.1].map((xOff, fIdx) => (
        <group
          key={fIdx}
          ref={(el) => {
            fanRefs.current[fIdx] = el;
          }}
          position={[12.48 + xOff, 9.52, 0]}
        >
          <mesh>
            <boxGeometry args={[2.3, 0.08, 0.24]} />
            <meshStandardMaterial color="#1B64D8" />
          </mesh>
          <mesh rotation={[0, Math.PI / 2, 0]}>
            <boxGeometry args={[2.3, 0.08, 0.24]} />
            <meshStandardMaterial color="#1B64D8" />
          </mesh>
        </group>
      ))}

      {/* Live Overlay: Directional Telemetry Flow Pulses along R-100 Rack & Pump Header */}
      {showPipelines &&
        Array.from({ length: 9 }).map((_, idx) => (
          <mesh
            key={idx}
            ref={(el) => {
              flowPulseRefs.current[idx] = el;
            }}
          >
            <capsuleGeometry args={[0.14, 0.38, 6, 10]} />
            <meshBasicMaterial color={idx % 3 === 2 ? '#10b981' : '#1B64D8'} toneMapped={false} />
          </mesh>
        ))}

      {/* Clean Interactive STEP Asset Badges */}
      {showLabels &&
        STEP_LABELS.map((lbl) => {
          const matched = assets.find((a) => a.id === lbl.assetId);
          const isSelected = selectedAssetId === lbl.assetId;
          const dimmed = Boolean(isolateSelected && selectedAssetId && selectedAssetId !== lbl.assetId);
          if (dimmed) return null;
          return (
            <Html key={lbl.code} position={lbl.pos} center distanceFactor={38}>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectAsset(lbl.assetId);
                }}
                className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold whitespace-nowrap border shadow-sm transition-all ${
                  isSelected
                    ? 'bg-cobalt-600 text-white border-cobalt-700 scale-110'
                    : matched?.operatingStatus === 'Warning'
                    ? 'bg-amber-50 text-amber-800 border-amber-400'
                    : 'bg-white/95 text-navy-900 border-slate-300 hover:border-cobalt-500'
                }`}
              >
                {lbl.code}
              </button>
            </Html>
          );
        })}
    </group>
  );
}
