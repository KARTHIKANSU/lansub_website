'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Edges, Html } from '@react-three/drei';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js';
import { TwinAsset } from '@/data/oilGasTwinData';

export interface CustomCadAsset {
  url: string;
  format: 'glb' | 'gltf' | 'stl';
  fileName: string;
}

function getStatusColor(status: TwinAsset['operatingStatus']) {
  if (status === 'Critical') return '#dc2626';
  if (status === 'Warning') return '#d97706';
  return '#1B64D8';
}

function disposeObject3D(obj: THREE.Object3D) {
  obj.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      const m = child as THREE.Mesh;
      m.geometry?.dispose();
      if (Array.isArray(m.material)) {
        m.material.forEach((mat) => mat.dispose());
      } else {
        m.material?.dispose();
      }
    }
    if ((child as THREE.LineSegments).isLineSegments) {
      const ls = child as THREE.LineSegments;
      ls.geometry?.dispose();
      if (Array.isArray(ls.material)) {
        ls.material.forEach((mat) => mat.dispose());
      } else {
        ls.material?.dispose();
      }
    }
  });
}

function applyLightCadSketchStyle(root: THREE.Object3D, edgeColor: string) {
  const mat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    roughness: 0.72,
    metalness: 0.08,
  });
  const lineMat = new THREE.LineBasicMaterial({
    color: edgeColor,
    transparent: true,
    opacity: 0.65,
  });

  const meshes: THREE.Mesh[] = [];
  root.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      meshes.push(child as THREE.Mesh);
    }
  });

  meshes.forEach((mesh) => {
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.material = mat.clone();
    const edgesGeo = new THREE.EdgesGeometry(mesh.geometry, 22);
    const edges = new THREE.LineSegments(edgesGeo, lineMat.clone());
    mesh.add(edges);
  });

  mat.dispose();
  lineMat.dispose();
}

function normalizeModelToSkid(root: THREE.Object3D, targetMaxSpan = 6.4) {
  const box = new THREE.Box3().setFromObject(root);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  const maxDim = Math.max(size.x, size.y, size.z, 0.001);
  const scale = targetMaxSpan / maxDim;
  root.scale.setScalar(scale);

  const scaledBox = new THREE.Box3().setFromObject(root);
  const scaledCenter = new THREE.Vector3();
  scaledBox.getCenter(scaledCenter);
  root.position.set(-scaledCenter.x, 0.44 - scaledBox.min.y, -scaledCenter.z);
}

/**
 * Heavy Industrial Electric-Motor Screw/Centrifugal Gas Compressor Skid (C-204)
 * Engineered to match the Hidrostal Motor-Pump GrabCAD assembly aesthetic:
 *  - Folded C-channel steel baseplate with pedestals & safety handrail
 *  - IEC axial-finned 2.4 MW TEFC electric motor + fan cowl + top terminal box
 *  - Cutaway perforated coupling guard + spinning flexible coupling & spoked flywheel
 *  - Ribbed bearing frame & oil chamber with live vibration jitter & thermal alert glow
 *  - Flanged bolted compressor volute + conical suction intake + dual opposed cylinders
 *  - Vertical knock-out scrubber vessel + overhead fin-fan interstage gas cooler
 * Supports GrabCAD .glb/.gltf/.stl imports via /models/gas-compressor.glb or UI upload.
 */
export function CompressorCadModel({
  asset,
  positionOverride,
  rotationY = 0,
  scale = 1,
  isSelected,
  onSelect,
  showLabel,
  dimmed,
  exploded,
  reducedMotion,
  customCad,
}: {
  asset: TwinAsset;
  positionOverride?: [number, number, number];
  rotationY?: number;
  scale?: number;
  isSelected: boolean;
  onSelect: () => void;
  showLabel: boolean;
  dimmed: boolean;
  exploded: boolean;
  reducedMotion: boolean;
  customCad?: CustomCadAsset | null;
}) {
  const shaftRef = useRef<THREE.Mesh>(null);
  const flywheelRef = useRef<THREE.Group>(null);
  const vibRingRef = useRef<THREE.Mesh>(null);
  const bearingGroupRef = useRef<THREE.Group>(null);
  const coolerFanRefs = useRef<(THREE.Group | null)[]>([]);
  const [importedGroup, setImportedGroup] = useState<THREE.Object3D | null>(null);
  const explode = isSelected && exploded ? 1.35 : 0;

  useEffect(() => {
    let active = true;
    let loadedObj: THREE.Object3D | null = null;

    async function loadCad() {
      let targetUrl = customCad?.url;
      let targetFmt = customCad?.format;

      if (!targetUrl) {
        try {
          const glbCheck = await fetch('/models/gas-compressor.glb', { method: 'HEAD' });
          if (glbCheck.ok) {
            targetUrl = '/models/gas-compressor.glb';
            targetFmt = 'glb';
          } else {
            const stlCheck = await fetch('/models/gas-compressor.stl', { method: 'HEAD' });
            if (stlCheck.ok) {
              targetUrl = '/models/gas-compressor.stl';
              targetFmt = 'stl';
            }
          }
        } catch {
          // No static GrabCAD file placed in /public/models/
        }
      }

      if (!targetUrl || !targetFmt) {
        if (active) setImportedGroup(null);
        return;
      }

      try {
        if (targetFmt === 'stl') {
          const loader = new STLLoader();
          const geometry = await loader.loadAsync(targetUrl);
          if (!active) {
            geometry.dispose();
            return;
          }
          geometry.computeVertexNormals();
          const mesh = new THREE.Mesh(geometry);
          mesh.rotation.x = -Math.PI / 2;
          const group = new THREE.Group();
          group.add(mesh);
          applyLightCadSketchStyle(group, isSelected ? '#1B64D8' : '#334155');
          normalizeModelToSkid(group);
          loadedObj = group;
          setImportedGroup(group);
        } else {
          const loader = new GLTFLoader();
          const gltf = await loader.loadAsync(targetUrl);
          if (!active) {
            disposeObject3D(gltf.scene);
            return;
          }
          applyLightCadSketchStyle(gltf.scene, isSelected ? '#1B64D8' : '#334155');
          normalizeModelToSkid(gltf.scene);
          loadedObj = gltf.scene;
          setImportedGroup(gltf.scene);
        }
      } catch {
        if (active) setImportedGroup(null);
      }
    }

    void loadCad();

    return () => {
      active = false;
      if (loadedObj) disposeObject3D(loadedObj);
    };
  }, [customCad, isSelected]);

  useFrame(({ clock }) => {
    if (reducedMotion) return;
    const t = clock.getElapsedTime();
    const speedFactor = Math.max(0.65, (asset.flowRateM3H ?? 890) / 890);

    if (shaftRef.current) {
      shaftRef.current.rotation.x = t * 14 * speedFactor;
    }
    if (flywheelRef.current) {
      flywheelRef.current.rotation.x = t * 10 * speedFactor;
    }
    coolerFanRefs.current.forEach((fan, idx) => {
      if (fan) fan.rotation.y = t * (7.5 + idx * 0.8);
    });
    if (vibRingRef.current) {
      const vibAmp = asset.operatingStatus === 'Critical' ? 0.16 : asset.operatingStatus === 'Warning' ? 0.08 : 0.025;
      const s = 1 + Math.sin(t * 24) * vibAmp;
      vibRingRef.current.scale.set(s, s, s);
    }
    if (bearingGroupRef.current) {
      const jitter = ((asset.vibrationMmS ?? 2.4) / 6.84) * 0.032;
      bearingGroupRef.current.position.y = 1.38 + explode * 0.75 + Math.sin(t * 42) * jitter;
      bearingGroupRef.current.position.z = Math.cos(t * 37) * jitter * 0.7;
    }
  });

  const statusColor = getStatusColor(asset.operatingStatus);
  const edgeColor = isSelected ? '#1B64D8' : '#334155';
  const pos = positionOverride ?? asset.position;

  return (
    <group
      position={pos}
      rotation={[0, rotationY, 0]}
      scale={[scale, scale, scale]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
    >
      {/* Heavy Folded C-Channel Baseframe + Motor & Compressor Pedestal Risers */}
      <group position={[0, 0.2, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[7.4, 0.36, 4.1]} />
          <meshStandardMaterial color="#f1f5f9" roughness={0.8} transparent opacity={dimmed ? 0.25 : 1} />
          <Edges threshold={15} color={edgeColor} />
        </mesh>
        {[-1.92, 1.92].map((zCh, i) => (
          <mesh key={i} position={[0, 0.22, zCh]}>
            <boxGeometry args={[7.4, 0.14, 0.2]} />
            <meshStandardMaterial color="#cbd5e1" transparent opacity={dimmed ? 0.25 : 1} />
            <Edges threshold={15} color={edgeColor} />
          </mesh>
        ))}
        {/* Machined Motor Riser Plinth */}
        <mesh position={[-2.25, 0.24, 0]} castShadow>
          <boxGeometry args={[2.35, 0.24, 2.0]} />
          <meshStandardMaterial color="#e2e8f0" />
          <Edges threshold={16} color={edgeColor} />
        </mesh>
        {/* Operator Side Guardrail */}
        {[-3.2, -1.6, 0, 1.6, 3.2].map((xP, pIdx) => (
          <mesh key={pIdx} position={[xP, 0.68, 2.15]}>
            <boxGeometry args={[0.05, 0.88, 0.05]} />
            <meshStandardMaterial color="#f59e0b" />
          </mesh>
        ))}
        <mesh position={[0, 1.1, 2.15]}>
          <boxGeometry args={[6.5, 0.06, 0.06]} />
          <meshStandardMaterial color="#f59e0b" />
        </mesh>
      </group>

      {importedGroup ? (
        <group>
          <primitive object={importedGroup} />
          <mesh ref={vibRingRef} position={[0, 2.2 + explode, 0]}>
            <sphereGeometry args={[0.35, 16, 16]} />
            <meshStandardMaterial color={statusColor} emissive={statusColor} emissiveIntensity={0.8} />
          </mesh>
        </group>
      ) : (
        /* Hidrostal-Matched Electric Motor + Compressor Casing & Cooler Skid */
        <group>
          {/* 2.4 MW Axial-Finned TEFC Electric Motor (Hidrostal industrial motor architecture) */}
          <group position={[-2.25 - explode * 0.65, 1.4, 0]}>
            <mesh castShadow rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.9, 0.9, 2.1, 24]} />
              <meshStandardMaterial color="#dbeafe" roughness={0.56} metalness={0.18} transparent opacity={dimmed ? 0.25 : 1} />
              <Edges threshold={14} color="#1B64D8" />
            </mesh>
            {/* 14 Axial Cooling Ribs around Stator */}
            {Array.from({ length: 14 }).map((_, rIdx) => {
              const ang = (rIdx / 14) * Math.PI * 2;
              return (
                <mesh key={rIdx} position={[0, Math.cos(ang) * 0.91, Math.sin(ang) * 0.91]} rotation={[ang, 0, 0]}>
                  <boxGeometry args={[1.9, 0.085, 0.045]} />
                  <meshStandardMaterial color="#3b82f6" />
                </mesh>
              );
            })}
            {/* Rear Louvered Fan Cowl */}
            <mesh position={[-1.24, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[0.8, 0.9, 0.45, 22]} />
              <meshStandardMaterial color="#bfdbfe" />
              <Edges threshold={16} color="#1B64D8" />
            </mesh>
            {/* Bolted Motor Mounting Feet */}
            {[-0.56, 0.56].map((zFt, i) => (
              <mesh key={i} position={[0, -0.9, zFt]}>
                <boxGeometry args={[1.55, 0.16, 0.26]} />
                <meshStandardMaterial color="#cbd5e1" />
                <Edges threshold={16} color="#475569" />
              </mesh>
            ))}
            {/* Top Cast HV Terminal Box + Dual Lifting Eyebolts */}
            <mesh position={[0.25, 1.05, 0.32]} castShadow>
              <boxGeometry args={[0.62, 0.48, 0.52]} />
              <meshStandardMaterial color="#ffffff" />
              <Edges threshold={15} color="#1B64D8" />
            </mesh>
            {[-0.5, 0.45].map((xEye, eIdx) => (
              <mesh key={eIdx} position={[xEye, 1.05, 0]} rotation={[0, Math.PI / 2, 0]}>
                <torusGeometry args={[0.12, 0.03, 6, 14]} />
                <meshStandardMaterial color="#475569" />
              </mesh>
            ))}
          </group>

          {/* Cutaway Coupling Guard + Spinning Spacer Shaft & Heavy Spoked Flywheel */}
          <mesh ref={shaftRef} position={[-0.65, 1.4 + explode * 0.35, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.18, 0.18, 1.35, 14]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.55} roughness={0.32} />
            <Edges threshold={18} color="#334155" />
          </mesh>
          <mesh position={[-0.65, 1.4 + explode * 0.95, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.42, 0.42, 0.85, 16, 1, false, -Math.PI * 0.15, Math.PI * 1.1]} />
            <meshStandardMaterial color="#fef3c7" transparent opacity={0.8} side={THREE.DoubleSide} />
            <Edges threshold={18} color="#d97706" />
          </mesh>

          <group ref={flywheelRef} position={[-0.32, 1.4 + explode * 0.5, 0]}>
            <mesh rotation={[0, Math.PI / 2, 0]}>
              <torusGeometry args={[0.84, 0.12, 10, 28]} />
              <meshStandardMaterial color="#1B64D8" roughness={0.55} />
              <Edges threshold={16} color="#1e3a8a" />
            </mesh>
            {[0, Math.PI / 3, (2 * Math.PI) / 3].map((ang, sIdx) => (
              <mesh key={sIdx} rotation={[ang, 0, 0]}>
                <boxGeometry args={[0.12, 1.6, 0.14]} />
                <meshStandardMaterial color="#e2e8f0" />
                <Edges threshold={18} color="#475569" />
              </mesh>
            ))}
          </group>

          {/* Ribbed Cast Bearing Pedestal (VT-204A / TT-204B live radial jitter + alarm glow) */}
          <group ref={bearingGroupRef} position={[0.2, 1.38 + explode * 0.75, 0]}>
            <mesh ref={vibRingRef} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.48, 0.54, 0.65, 20]} />
              <meshStandardMaterial
                color={statusColor}
                emissive={statusColor}
                emissiveIntensity={asset.operatingStatus === 'Critical' ? 0.78 : 0.25}
                roughness={0.35}
              />
              <Edges threshold={18} color="#7f1d1d" />
            </mesh>
            <mesh position={[0, 0.62, 0]}>
              <cylinderGeometry args={[0.07, 0.09, 0.36, 10]} />
              <meshStandardMaterial color="#0284c7" />
            </mesh>
          </group>

          {/* Heavy Flanged Compressor Volute + Tapered Conical Helical Compression Barrel */}
          <group position={[1.45 + explode * 0.45, 1.4, 0]}>
            {/* Main Bolt-Ring Backplate Flange */}
            <mesh position={[-0.7, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[1.05, 1.05, 0.16, 24]} />
              <meshStandardMaterial color="#e2e8f0" />
              <Edges threshold={15} color={edgeColor} />
            </mesh>

            {/* Primary High-Pressure Compressor Volute Chamber */}
            <mesh position={[-0.15, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[0.96, 1.0, 0.96, 24]} />
              <meshStandardMaterial color="#ffffff" roughness={0.68} transparent opacity={dimmed ? 0.25 : 1} />
              <Edges threshold={14} color={edgeColor} />
            </mesh>

            {/* Signature Conical Flared Suction Compression Stage Nose (matching Hidrostal silhouette) */}
            <mesh position={[0.72, 0, 0]} rotation={[0, 0, -Math.PI / 2]} castShadow>
              <cylinderGeometry args={[0.56, 0.96, 0.85, 24]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.68} transparent opacity={dimmed ? 0.25 : 1} />
              <Edges threshold={14} color={edgeColor} />
            </mesh>

            {/* Front Axial Bolted Suction Inlet Flange */}
            <mesh position={[1.25, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.54, 0.54, 0.26, 20]} />
              <meshStandardMaterial color="#ffffff" />
              <Edges threshold={16} color="#1B64D8" />
            </mesh>
            <mesh position={[1.4, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.72, 0.72, 0.1, 20]} />
              <meshStandardMaterial color="#cbd5e1" />
              <Edges threshold={16} color="#1B64D8" />
            </mesh>

            {/* Side Pulsation Bottles / Twin Opposed Stage Jackets */}
            {[-1.25, 1.25].map((zOff, sIdx) => (
              <mesh
                key={sIdx}
                position={[-0.15, 0, zOff + Math.sign(zOff) * explode * 0.4]}
                rotation={[Math.PI / 2, 0, 0]}
                castShadow
              >
                <capsuleGeometry args={[0.38, 0.72, 8, 16]} />
                <meshStandardMaterial color="#f8fafc" roughness={0.72} />
                <Edges threshold={15} color={edgeColor} />
              </mesh>
            ))}

            {/* Top Vertical Discharge Nozzle & Flanged Silencer Bottle */}
            <mesh position={[-0.15, 1.15, 0]} castShadow>
              <cylinderGeometry args={[0.28, 0.32, 0.95, 16]} />
              <meshStandardMaterial color="#ffffff" />
              <Edges threshold={16} color="#1B64D8" />
            </mesh>
            <mesh position={[-0.15, 1.75 + explode * 0.55, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
              <capsuleGeometry args={[0.42, 1.85, 8, 16]} />
              <meshStandardMaterial color="#ffffff" />
              <Edges threshold={14} color={edgeColor} />
            </mesh>
          </group>

          {/* Overhead Fin-Fan Interstage Cooler Deck with Dual Axial Fans */}
          <group position={[-1.4, 3.2 + explode * 0.55, 0]}>
            <mesh castShadow>
              <boxGeometry args={[2.3, 0.38, 2.5]} />
              <meshStandardMaterial color="#f8fafc" transparent opacity={dimmed ? 0.25 : 1} />
              <Edges threshold={14} color={edgeColor} />
            </mesh>
            {[-0.95, 0.95].map((xS, sI) =>
              [-1.05, 1.05].map((zS, zI) => (
                <mesh key={`${sI}-${zI}`} position={[xS, -1.35, zS]}>
                  <boxGeometry args={[0.1, 2.7, 0.1]} />
                  <meshStandardMaterial color="#cbd5e1" />
                  <Edges threshold={18} color="#64748b" />
                </mesh>
              ))
            )}
            {[-0.58, 0.58].map((zFan, fIdx) => (
              <group key={fIdx} position={[0, 0.3, zFan]}>
                <mesh>
                  <cylinderGeometry args={[0.56, 0.62, 0.24, 18]} />
                  <meshStandardMaterial color="#e2e8f0" />
                  <Edges threshold={16} color="#475569" />
                </mesh>
                <group
                  ref={(el) => {
                    coolerFanRefs.current[fIdx] = el;
                  }}
                  position={[0, 0.08, 0]}
                >
                  <mesh>
                    <boxGeometry args={[0.95, 0.05, 0.12]} />
                    <meshStandardMaterial color="#1B64D8" />
                  </mesh>
                  <mesh rotation={[0, Math.PI / 2, 0]}>
                    <boxGeometry args={[0.95, 0.05, 0.12]} />
                    <meshStandardMaterial color="#1B64D8" />
                  </mesh>
                </group>
              </group>
            ))}
          </group>

          {/* Vertical Gas Knock-Out Scrubber Drum + PSV */}
          <group position={[2.85 + explode * 0.4, 1.85, -1.1]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.58, 0.58, 2.65, 18]} />
              <meshStandardMaterial color="#ffffff" roughness={0.72} transparent opacity={dimmed ? 0.25 : 1} />
              <Edges threshold={14} color={edgeColor} />
            </mesh>
            <mesh position={[0, 1.36, 0]}>
              <sphereGeometry args={[0.58, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
              <meshStandardMaterial color="#ffffff" />
              <Edges threshold={14} color={edgeColor} />
            </mesh>
            <mesh position={[0, 1.98, 0]}>
              <cylinderGeometry args={[0.12, 0.14, 0.45, 10]} />
              <meshStandardMaterial color="#dc2626" />
              <Edges threshold={18} color="#7f1d1d" />
            </mesh>
          </group>
        </group>
      )}

      {/* Ground Status Ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]}>
        <ringGeometry args={[3.95, isSelected ? 4.55 : 4.3, 36]} />
        <meshBasicMaterial color={isSelected ? '#1B64D8' : statusColor} transparent opacity={0.85} />
      </mesh>

      {showLabel && !dimmed && (
        <Html position={[0, 4.7 + explode, 0]} center distanceFactor={34}>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onSelect();
            }}
            className={`px-2.5 py-1 rounded-md font-mono text-[10px] font-bold whitespace-nowrap border shadow-sm ${
              isSelected
                ? 'bg-cobalt-600 text-white border-cobalt-700'
                : asset.operatingStatus === 'Critical'
                ? 'bg-red-50 text-red-700 border-red-400 animate-pulse'
                : 'bg-white/95 text-navy-900 border-slate-300'
            }`}
          >
            {asset.id} • {asset.vibrationMmS?.toFixed(2)} mm/s {asset.operatingStatus === 'Critical' ? '[ALERT]' : ''}
          </button>
        </Html>
      )}
    </group>
  );
}
