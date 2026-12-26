'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Edges } from '@react-three/drei';
import { TwinAsset, SafetyEvent } from '@/data/oilGasTwinData';
import { createIndustrialConcreteTexture, createHazardStripeTexture } from '@/lib/twin/gltfAssetLoader';
import { TwinModelMode, resolveAssetPlacement } from '@/lib/twin/stepLayoutMapping';

interface FacilityEnvironmentProps {
  assets: TwinAsset[];
  safetyEvents: SafetyEvent[];
  showSensors: boolean;
  showSafetyZones: boolean;
  showSlmMesh: boolean;
  selectedAssetId: string | null;
  isolateSelected: boolean;
  modelMode: TwinModelMode;
}

export function FacilityEnvironment({
  assets,
  safetyEvents,
  showSensors,
  showSafetyZones,
  showSlmMesh,
  selectedAssetId,
  isolateSelected,
  modelMode,
}: FacilityEnvironmentProps) {
  const concreteTex = useMemo(() => createIndustrialConcreteTexture(), []);
  const hazardTex = useMemo(() => createHazardStripeTexture(), []);

  useEffect(() => {
    return () => {
      concreteTex?.dispose();
      hazardTex?.dispose();
    };
  }, [concreteTex, hazardTex]);

  const sensorPoints = useMemo(() => {
    const pts: { pos: [number, number, number]; status: string; assetId: string }[] = [];
    assets.forEach((asset) => {
      if (isolateSelected && selectedAssetId && asset.id !== selectedAssetId) return;
      const placed = resolveAssetPlacement(asset, modelMode);
      asset.sensors.forEach((s, idx) => {
        const angle = (idx / Math.max(1, asset.sensors.length)) * Math.PI * 2;
        const radius = asset.category === 'tank-farm' ? 3.9 : asset.category === 'lpg-storage' ? 3.6 : 2.3;
        const y = asset.category === 'refinery-units' ? 4.8 + idx * 1.1 : 2.8 + (idx % 2) * 1.2;
        pts.push({
          pos: [
            placed.position[0] + Math.cos(angle) * radius,
            y,
            placed.position[2] + Math.sin(angle) * radius,
          ],
          status: s.status,
          assetId: asset.id,
        });
      });
    });
    return pts;
  }, [assets, isolateSelected, selectedAssetId, modelMode]);

  const instancedRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame(({ clock }) => {
    if (!instancedRef.current || !showSensors) return;
    const t = clock.getElapsedTime();
    sensorPoints.forEach((pt, i) => {
      dummy.position.set(pt.pos[0], pt.pos[1] + Math.sin(t * 2 + i) * 0.08, pt.pos[2]);
      const pulse = pt.status === 'Critical' ? 1.35 + Math.sin(t * 7) * 0.35 : pt.status === 'Warning' ? 1.15 : 0.88;
      dummy.scale.setScalar(pulse);
      dummy.updateMatrix();
      instancedRef.current!.setMatrixAt(i, dummy.matrix);
      const col = new THREE.Color(
        pt.status === 'Critical' ? '#dc2626' : pt.status === 'Warning' ? '#d97706' : '#0284c7'
      );
      instancedRef.current!.setColorAt(i, col);
    });
    instancedRef.current.instanceMatrix.needsUpdate = true;
    if (instancedRef.current.instanceColor) instancedRef.current.instanceColor.needsUpdate = true;
  });

  // SLM neural arcs connecting plant assets to Control House (CR-901 / B-501)
  const slmArcs = useMemo(() => {
    const crAsset = assets.find((a) => a.id === 'CR-901');
    const crPos = crAsset ? resolveAssetPlacement(crAsset, modelMode).position : [3.5, 0, -10];
    const controlPos = new THREE.Vector3(crPos[0], 4.0, crPos[2]);
    return assets
      .filter((a) => a.id !== 'CR-901')
      .map((a) => {
        const p = resolveAssetPlacement(a, modelMode).position;
        const start = new THREE.Vector3(p[0], 3.5, p[2]);
        const mid = start.clone().lerp(controlPos, 0.5);
        mid.y += 7.5;
        const curve = new THREE.QuadraticBezierCurve3(start, mid, controlPos);
        const geo = new THREE.TubeGeometry(curve, 24, a.operatingStatus === 'Critical' ? 0.09 : 0.05, 8, false);
        return { id: a.id, geo, status: a.operatingStatus };
      });
  }, [assets, modelMode]);

  useEffect(() => {
    return () => {
      slmArcs.forEach((arc) => arc.geo.dispose());
    };
  }, [slmArcs]);

  return (
    <group>
      {/* Translucent Architectural Glass Blueprint Table Surface underneath the Plinth */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.98, 0]} receiveShadow>
        <planeGeometry args={[140, 140]} />
        <meshStandardMaterial color="#dce6ef" roughness={0.22} metalness={0.12} />
      </mesh>

      {/* Glowing Cobalt Blueprint Glass Overlay Rings & Reticles */}
      <group position={[0, -0.94, 0]}>
        {[28, 34, 40].map((rad, i) => (
          <mesh key={i} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[rad, rad + 0.14, 72]} />
            <meshBasicMaterial color="#38bdf8" transparent opacity={0.48 - i * 0.1} />
          </mesh>
        ))}
        {[0, Math.PI / 4, Math.PI / 2, (3 * Math.PI) / 4].map((ang, i) => (
          <mesh key={i} rotation={[-Math.PI / 2, 0, ang]}>
            <planeGeometry args={[92, 0.08]} />
            <meshBasicMaterial color="#38bdf8" transparent opacity={0.26} />
          </mesh>
        ))}
      </group>

      {/* Subtle Glass Table Top Rim */}
      <mesh position={[0, -1.15, 0]} receiveShadow>
        <boxGeometry args={[78, 0.35, 74]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.25} metalness={0.15} />
        <Edges threshold={15} color="#94a3b8" />
      </mesh>

      {modelMode === 'procedural' && (
        <>
          {/* Elevated Matte White Architectural Diorama Base Plinth (54 x 48) */}
          <mesh position={[0.5, -0.45, 0]} receiveShadow castShadow>
            <boxGeometry args={[54, 0.9, 48]} />
            <meshStandardMaterial
              map={concreteTex ?? undefined}
              color="#f8fafc"
              roughness={0.88}
              metalness={0.04}
            />
            <Edges threshold={15} color="#94a3b8" />
          </mesh>

          {/* Tank Farm Containment Pad + Raised Concrete Bund Wall (Dike) around TK-101..104 */}
          <group position={[-14.5, 0, -2.5]}>
            <mesh position={[0, 0.03, 0]} receiveShadow>
              <boxGeometry args={[17.6, 0.06, 20.4]} />
              <meshStandardMaterial color="#eef2f6" roughness={0.9} />
              <Edges threshold={15} color="#cbd5e1" />
            </mesh>
            {[-10.1, 10.1].map((zOff, i) => (
              <mesh key={`tb-ns-${i}`} position={[0, 0.36, zOff]} castShadow receiveShadow>
                <boxGeometry args={[17.8, 0.68, 0.36]} />
                <meshStandardMaterial color="#f8fafc" roughness={0.85} />
                <Edges threshold={15} color="#94a3b8" />
              </mesh>
            ))}
            {[-8.8, 8.8].map((xOff, i) => (
              <mesh key={`tb-ew-${i}`} position={[xOff, 0.36, 0]} castShadow receiveShadow>
                <boxGeometry args={[0.36, 0.68, 20.4]} />
                <meshStandardMaterial color="#f8fafc" roughness={0.85} />
                <Edges threshold={15} color="#94a3b8" />
              </mesh>
            ))}
            <mesh position={[8.8, 0.45, 5.2]} castShadow>
              <boxGeometry args={[1.1, 0.85, 1.4]} />
              <meshStandardMaterial color="#e2e8f0" />
              <Edges threshold={15} color="#64748b" />
            </mesh>
          </group>

          <mesh position={[-1.0, 0.03, 10]} receiveShadow>
            <boxGeometry args={[16.5, 0.06, 10.8]} />
            <meshStandardMaterial color="#eef2f6" roughness={0.9} />
            <Edges threshold={15} color="#cbd5e1" />
          </mesh>

          <mesh position={[12.5, 0.03, -6.5]} receiveShadow>
            <boxGeometry args={[23, 0.06, 22]} />
            <meshStandardMaterial color="#eef2f6" roughness={0.9} />
            <Edges threshold={15} color="#cbd5e1" />
          </mesh>

          <mesh position={[10.5, 0.03, 15.6]} receiveShadow>
            <boxGeometry args={[17.5, 0.06, 9.6]} />
            <meshStandardMaterial color="#eef2f6" roughness={0.9} />
            <Edges threshold={15} color="#cbd5e1" />
          </mesh>

          <group position={[0, 0.018, 0]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 21.8]} receiveShadow>
              <planeGeometry args={[50, 2.6]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.92} />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, Math.PI / 2]} position={[-4.2, 0, 1.5]} receiveShadow>
              <planeGeometry args={[42, 2.2]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.92} />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 21.8]}>
              <planeGeometry args={[46, 0.08]} />
              <meshBasicMaterial color="#94a3b8" transparent opacity={0.5} />
            </mesh>
          </group>

          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 1]}>
            <planeGeometry args={[48, 0.07]} />
            <meshBasicMaterial color="#38bdf8" transparent opacity={0.42} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, Math.PI / 2]} position={[0, 0.025, 0]}>
            <planeGeometry args={[42, 0.07]} />
            <meshBasicMaterial color="#38bdf8" transparent opacity={0.42} />
          </mesh>
        </>
      )}

      {/* Industrial Safety Zones, ESD Stations & Escape Routes */}
      {showSafetyZones && (
        <group>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-1, 0.07, 10]}>
            <ringGeometry args={[7.2, 7.6, 48]} />
            <meshBasicMaterial map={hazardTex ?? undefined} color="#f59e0b" transparent opacity={0.75} />
          </mesh>

          {safetyEvents.map((ev) => {
            const matched = assets.find((a) => a.id === ev.assetId);
            const pos = matched ? resolveAssetPlacement(matched, modelMode).position : ev.position;
            return (
              <group key={ev.eventId} position={[pos[0], 0.08, pos[2]]}>
                <mesh rotation={[-Math.PI / 2, 0, 0]}>
                  <ringGeometry args={[2.5, 3.0, 32]} />
                  <meshBasicMaterial
                    color={ev.severity === 'Critical' ? '#dc2626' : ev.severity === 'Warning' ? '#d97706' : '#0284c7'}
                    transparent
                    opacity={ev.acknowledged ? 0.25 : 0.78}
                  />
                </mesh>
              </group>
            );
          })}

          {/* Green Emergency Escape Route Walkway */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[4, 0.06, 6.2]}>
            <planeGeometry args={[22, 0.9]} />
            <meshBasicMaterial color="#10b981" transparent opacity={0.28} />
          </mesh>

          {/* Firewater Hydrants / ESD Posts */}
          {[
            [-7, 0, 6],
            [7, 0, 6],
            [18, 0, 12],
          ].map((pos, i) => (
            <group key={i} position={pos as [number, number, number]}>
              <mesh position={[0, 0.5, 0]} castShadow>
                <cylinderGeometry args={[0.14, 0.18, 1.0, 12]} />
                <meshStandardMaterial color="#ef4444" roughness={0.45} />
                <Edges threshold={20} color="#7f1d1d" />
              </mesh>
              <mesh position={[0, 1.08, 0]}>
                <sphereGeometry args={[0.12, 10, 10]} />
                <meshBasicMaterial color="#dc2626" />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {/* Instanced IIoT Sensor Markers */}
      {showSensors && sensorPoints.length > 0 && (
        <instancedMesh ref={instancedRef} args={[undefined, undefined, sensorPoints.length]}>
          <sphereGeometry args={[0.22, 12, 12]} />
          <meshBasicMaterial toneMapped={false} />
        </instancedMesh>
      )}

      {/* Sovereign SLM Neural Telemetry Mesh */}
      {showSlmMesh && (
        <group>
          {slmArcs.map((arc) => (
            <mesh key={arc.id} geometry={arc.geo}>
              <meshBasicMaterial
                color={
                  arc.status === 'Critical' ? '#dc2626' : arc.status === 'Warning' ? '#d97706' : '#1B64D8'
                }
                transparent
                opacity={0.78}
              />
            </mesh>
          ))}
          <mesh
            position={(() => {
              const cr = assets.find((a) => a.id === 'CR-901');
              const p = cr ? resolveAssetPlacement(cr, modelMode).position : [3.5, 0, -10];
              return [p[0], 5.6, p[2]] as [number, number, number];
            })()}
          >
            <octahedronGeometry args={[1.0, 0]} />
            <meshStandardMaterial color="#1B64D8" wireframe />
          </mesh>
        </group>
      )}
    </group>
  );
}
