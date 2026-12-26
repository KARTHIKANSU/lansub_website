'use client';

import React, { useMemo, useRef, useEffect } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Edges, Html } from '@react-three/drei';
import { TwinAsset } from '@/data/oilGasTwinData';
import { CompressorCadModel } from '@/components/twin/CompressorCadModel';
import { RealtimePumpModel } from '@/components/twin/RealtimePumpModel';

interface PipelineAndRefineryProps {
  assets: TwinAsset[];
  selectedAssetId: string | null;
  onSelectAsset: (id: string) => void;
  showPipelines: boolean;
  showLabels: boolean;
  isolateSelected: boolean;
  explodedView: boolean;
  reducedMotion: boolean;
}

/**
 * Builds an orthogonal multi-segment smooth-elbow CurvePath from waypoints
 * so refinery piping follows authentic 90-degree X/Y/Z process rack alignments.
 */
function buildOrthogonalPipeCurve(waypoints: [number, number, number][], cornerRadius = 0.55) {
  const path = new THREE.CurvePath<THREE.Vector3>();
  if (waypoints.length < 2) return path;

  const pts = waypoints.map((w) => new THREE.Vector3(...w));
  let prevEnd = pts[0].clone();

  for (let i = 1; i < pts.length - 1; i++) {
    const a = prevEnd;
    const b = pts[i];
    const c = pts[i + 1];

    const vIn = new THREE.Vector3().subVectors(b, a);
    const vOut = new THREE.Vector3().subVectors(c, b);
    const lenIn = vIn.length();
    const lenOut = vOut.length();

    if (lenIn < 0.05 || lenOut < 0.05) continue;

    const r = Math.min(cornerRadius, lenIn * 0.4, lenOut * 0.4);
    const p1 = b.clone().addScaledVector(vIn.normalize(), -r);
    const p2 = b.clone().addScaledVector(vOut.normalize(), r);

    if (a.distanceTo(p1) > 0.02) {
      path.add(new THREE.LineCurve3(a.clone(), p1));
    }
    path.add(new THREE.QuadraticBezierCurve3(p1, b.clone(), p2));
    prevEnd = p2;
  }

  const last = pts[pts.length - 1];
  if (prevEnd.distanceTo(last) > 0.02) {
    path.add(new THREE.LineCurve3(prevEnd, last));
  }
  return path;
}

/**
 * ASME B31.3 Multi-Tier Industrial Pipe Rack & Orthogonal Process Headers (PL-401)
 * Includes expansion U-loops, bolted weld-neck flanges, control valve stations,
 * orifice flow meters, equipment nozzle tie-ins, and flow-speed directional pulses.
 */
function PipeRackAndFlow({
  asset,
  isSelected,
  onSelect,
  showLabel,
  dimmed,
  reducedMotion,
}: {
  asset: TwinAsset;
  isSelected: boolean;
  onSelect: () => void;
  showLabel: boolean;
  dimmed: boolean;
  reducedMotion: boolean;
}) {
  const pipeSpecs = useMemo(() => {
    const defs: {
      name: string;
      points: [number, number, number][];
      radius: number;
      pulseColor: string;
      flangePoints: { pos: [number, number, number]; rot: [number, number, number] }[];
      valvePoints: [number, number, number][];
    }[] = [
      {
        // Crude Feed Header: TK-101/TK-103 -> East-West Lower Tier (with vertical expansion U-loop) -> DC-501
        name: 'CRUDE-FEED-16IN',
        points: [
          [-15.2, 0.85, 2.5],
          [-14.2, 0.85, 2.5],
          [-14.2, 3.05, 2.5],
          [-14.2, 3.05, 1.55],
          [-4.0, 3.05, 1.55],
          [-4.0, 4.75, 1.55],
          [-1.5, 4.75, 1.55],
          [-1.5, 3.05, 1.55],
          [11.0, 3.05, 1.55],
          [11.0, 3.05, -7.0],
          [13.1, 3.05, -7.0],
        ],
        radius: 0.22,
        pulseColor: '#1B64D8',
        flangePoints: [
          { pos: [-13.5, 3.05, 1.55], rot: [0, 0, Math.PI / 2] },
          { pos: [-6.5, 3.05, 1.55], rot: [0, 0, Math.PI / 2] },
          { pos: [6.5, 3.05, 1.55], rot: [0, 0, Math.PI / 2] },
        ],
        valvePoints: [
          [-11.0, 3.05, 1.55],
          [4.2, 3.05, 1.55],
        ],
      },
      {
        // Treated Naphtha & Overhead Transfer Header: TK-102 -> EW Upper Tier -> HX-502 & CT-601
        name: 'NAPHTHA-OH-12IN',
        points: [
          [-15.2, 0.85, -7.5],
          [-14.2, 0.85, -7.5],
          [-14.2, 4.3, -7.5],
          [-14.2, 4.3, 0.35],
          [16.0, 4.3, 0.35],
          [16.0, 4.3, 6.0],
          [18.2, 4.3, 6.0],
        ],
        radius: 0.19,
        pulseColor: '#0284c7',
        flangePoints: [
          { pos: [-7.5, 4.3, 0.35], rot: [0, 0, Math.PI / 2] },
          { pos: [3.5, 4.3, 0.35], rot: [0, 0, Math.PI / 2] },
          { pos: [12.0, 4.3, 0.35], rot: [0, 0, Math.PI / 2] },
        ],
        valvePoints: [[8.5, 4.3, 0.35]],
      },
      {
        // North-South LPG & Preheated Feed Cross Spine: HX-502 -> Central Crossing -> VS-301/302 -> P-103
        name: 'LPG-PREHEAT-10IN',
        points: [
          [-4.0, 1.95, -10.0],
          [-4.0, 3.65, -10.0],
          [-0.45, 3.65, -10.0],
          [-0.45, 3.65, 10.0],
          [2.5, 3.65, 10.0],
          [2.5, 3.65, 14.5],
          [7.7, 3.65, 14.5],
          [7.7, 3.15, 17.65],
        ],
        radius: 0.18,
        pulseColor: '#10b981',
        flangePoints: [
          { pos: [-0.45, 3.65, -5.0], rot: [Math.PI / 2, 0, 0] },
          { pos: [-0.45, 3.65, 5.5], rot: [Math.PI / 2, 0, 0] },
        ],
        valvePoints: [[-0.45, 3.65, 7.2]],
      },
      {
        // High-Pressure Wet Gas & Flare Relief Header: P-103 -> C-204 Scrubber -> DC-501 -> FL-701
        name: 'HP-WETGAS-14IN',
        points: [
          [7.7, 3.15, 17.65],
          [7.7, 4.3, 14.0],
          [16.7, 4.3, 14.0],
          [16.7, 3.7, 13.15],
          [16.7, 4.3, 13.15],
          [16.7, 4.3, -11.5],
          [20.5, 4.3, -11.5],
          [20.5, 1.6, -11.5],
        ],
        radius: 0.2,
        pulseColor: '#d97706',
        flangePoints: [
          { pos: [10.5, 4.3, 14.0], rot: [0, 0, Math.PI / 2] },
          { pos: [16.7, 4.3, 5.0], rot: [Math.PI / 2, 0, 0] },
          { pos: [16.7, 4.3, -4.5], rot: [Math.PI / 2, 0, 0] },
        ],
        valvePoints: [
          [12.0, 4.3, 14.0],
          [16.7, 4.3, -8.5],
        ],
      },
      {
        // Firewater & Utility Return Header (EW Mid-Tier)
        name: 'UTILITY-CW-8IN',
        points: [
          [-10.5, 0.85, 2.5],
          [-10.5, 3.05, 0.95],
          [14.5, 3.05, 0.95],
          [14.5, 3.05, -7.0],
        ],
        radius: 0.14,
        pulseColor: '#38bdf8',
        flangePoints: [{ pos: [1.5, 3.05, 0.95], rot: [0, 0, Math.PI / 2] }],
        valvePoints: [],
      },
    ];

    return defs.map((d) => {
      const curve = buildOrthogonalPipeCurve(d.points, 0.52);
      return {
        ...d,
        curve,
        geo: new THREE.TubeGeometry(curve, 128, d.radius, 12, false),
      };
    });
  }, []);

  useEffect(() => {
    return () => {
      pipeSpecs.forEach((p) => p.geo.dispose());
    };
  }, [pipeSpecs]);

  const pulseRefs = useRef<(THREE.Mesh | null)[]>([]);
  const upVec = useMemo(() => new THREE.Vector3(0, 1, 0), []);
  const tangentVec = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ clock }) => {
    if (reducedMotion) return;
    const flowFactor = Math.max(0.4, (asset.flowRateM3H ?? 1420) / 1420);
    const t = clock.getElapsedTime() * 0.14 * flowFactor;

    pulseRefs.current.forEach((mesh, idx) => {
      if (!mesh) return;
      const specIdx = idx % pipeSpecs.length;
      const phaseOffset = Math.floor(idx / pipeSpecs.length) * 0.25;
      const u = (t + phaseOffset) % 1;
      const curve = pipeSpecs[specIdx].curve;
      curve.getPointAt(u, mesh.position);
      curve.getTangentAt(u, tangentVec).normalize();
      mesh.quaternion.setFromUnitVectors(upVec, tangentVec);
    });
  });

  const edgeColor = isSelected ? '#1B64D8' : '#64748b';

  // Double-Tier H-Beam Portal Bent Frame Helper
  const renderLatticeFrame = (pos: [number, number, number], rotY: number, key: string) => (
    <group key={key} position={pos} rotation={[0, rotY, 0]}>
      {/* Concrete Footing Pedestals */}
      {[-1.35, 1.35].map((zF, fIdx) => (
        <mesh key={fIdx} position={[0, 0.18, zF]} receiveShadow>
          <boxGeometry args={[0.38, 0.36, 0.38]} />
          <meshStandardMaterial color="#e2e8f0" transparent opacity={dimmed ? 0.25 : 1} />
          <Edges threshold={16} color="#94a3b8" />
        </mesh>
      ))}
      {/* Twin Vertical Columns */}
      {[-1.35, 1.35].map((zC, cIdx) => (
        <mesh key={cIdx} position={[0, 2.5, zC]} castShadow>
          <boxGeometry args={[0.2, 4.7, 0.2]} />
          <meshStandardMaterial color="#f8fafc" transparent opacity={dimmed ? 0.25 : 1} />
          <Edges threshold={15} color={edgeColor} />
        </mesh>
      ))}
      {/* Lower & Upper Pipe Tiers (supporting y=3.05 and y=4.30 headers) */}
      {[2.78, 4.02, 4.75].map((yBeam, bIdx) => (
        <mesh key={bIdx} position={[0, yBeam, 0]} castShadow>
          <boxGeometry args={[0.22, 0.16, 2.9]} />
          <meshStandardMaterial color="#f1f5f9" transparent opacity={dimmed ? 0.25 : 1} />
          <Edges threshold={15} color={edgeColor} />
        </mesh>
      ))}
    </group>
  );

  return (
    <group
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
    >
      {/* East-West Main Double-Tier Pipe Rack Portal Bays */}
      {[-13, -8, -3, 2, 7, 12, 16].map((xPos, i) => renderLatticeFrame([xPos, 0, 1.0], 0, `ew-${i}`))}
      {[-0.35, 2.35].map((zTie, i) => (
        <mesh key={`ew-tie-${i}`} position={[1.5, 4.75, zTie]} castShadow>
          <boxGeometry args={[30, 0.14, 0.14]} />
          <meshStandardMaterial color="#f1f5f9" transparent opacity={dimmed ? 0.25 : 1} />
          <Edges threshold={15} color={edgeColor} />
        </mesh>
      ))}

      {/* North-South Cross Spine Pipe Rack */}
      {[-10, -5, 5, 10].map((zPos, i) => renderLatticeFrame([-0.45, 0, zPos], Math.PI / 2, `ns-${i}`))}
      {[-1.8, 0.9].map((xTie, i) => (
        <mesh key={`ns-tie-${i}`} position={[xTie, 4.75, 0]} castShadow>
          <boxGeometry args={[0.14, 0.14, 24]} />
          <meshStandardMaterial color="#f1f5f9" transparent opacity={dimmed ? 0.25 : 1} />
          <Edges threshold={15} color={edgeColor} />
        </mesh>
      ))}

      {/* Front-Right Rotating Equipment Corridor Pipe Rack */}
      {[3, 8, 13].map((xPos, i) => renderLatticeFrame([xPos, 0, 14.0], 0, `fr-${i}`))}
      {/* East Process Corridor Tie-In Rack (C-204 -> DC-501 -> FL-701) */}
      {[6, -2, -9].map((zPos, i) => renderLatticeFrame([16.7, 0, zPos], Math.PI / 2, `er-${i}`))}

      {/* White CAD-Edged Orthogonal Industrial Process Pipelines + Flanges + Valves */}
      {pipeSpecs.map((spec, i) => (
        <group key={i}>
          <mesh geometry={spec.geo} castShadow>
            <meshStandardMaterial
              color={isSelected ? '#dbeafe' : '#ffffff'}
              roughness={0.72}
              transparent
              opacity={dimmed ? 0.2 : 1}
            />
            <Edges threshold={24} color={isSelected ? '#1B64D8' : '#475569'} />
          </mesh>

          {/* Bolted ANSI RF Flanges */}
          {spec.flangePoints.map((fp, fIdx) => (
            <mesh key={fIdx} position={fp.pos} rotation={fp.rot}>
              <cylinderGeometry args={[spec.radius + 0.1, spec.radius + 0.1, 0.12, 14]} />
              <meshStandardMaterial color="#cbd5e1" />
              <Edges threshold={18} color="#1B64D8" />
            </mesh>
          ))}

          {/* Instrumented Control Valve Stations & Actuators */}
          {spec.valvePoints.map((vp, vIdx) => (
            <group key={vIdx} position={vp}>
              <mesh>
                <boxGeometry args={[0.42, 0.42, 0.42]} />
                <meshStandardMaterial color="#e2e8f0" />
                <Edges threshold={16} color="#1B64D8" />
              </mesh>
              <mesh position={[0, 0.36, 0]}>
                <cylinderGeometry args={[0.055, 0.055, 0.42, 10]} />
                <meshStandardMaterial color="#475569" />
              </mesh>
              <mesh position={[0, 0.6, 0]}>
                <cylinderGeometry args={[0.24, 0.24, 0.14, 14]} />
                <meshStandardMaterial color="#0284c7" />
                <Edges threshold={18} color="#0369a1" />
              </mesh>
            </group>
          ))}
        </group>
      ))}

      {/* Directional Sleek Flow Capsules driven by Live Flow Telemetry */}
      {!dimmed &&
        Array.from({ length: 20 }).map((_, idx) => (
          <mesh
            key={idx}
            ref={(el) => {
              pulseRefs.current[idx] = el;
            }}
          >
            <capsuleGeometry args={[0.14, 0.36, 6, 10]} />
            <meshBasicMaterial color={pipeSpecs[idx % pipeSpecs.length].pulseColor} toneMapped={false} />
          </mesh>
        ))}

      {showLabel && !dimmed && (
        <Html position={[0, 6.0, 1]} center distanceFactor={36}>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onSelect();
            }}
            className={`px-2.5 py-1 rounded-md font-mono text-[10px] font-bold whitespace-nowrap border shadow-sm ${
              isSelected
                ? 'bg-cobalt-600 text-white border-cobalt-700'
                : 'bg-white/95 text-navy-900 border-slate-300'
            }`}
          >
            {asset.id} • {asset.flowRateM3H} m³/h (PMS)
          </button>
        </Html>
      )}
    </group>
  );
}

function RefineryUnits({
  assets,
  selectedAssetId,
  onSelectAsset,
  showLabels,
  isolateSelected,
  explodedView,
  reducedMotion,
}: {
  assets: TwinAsset[];
  selectedAssetId: string | null;
  onSelectAsset: (id: string) => void;
  showLabels: boolean;
  isolateSelected: boolean;
  explodedView: boolean;
  reducedMotion: boolean;
}) {
  const flameRef = useRef<THREE.Mesh>(null);
  const fanRefs = useRef<(THREE.Group | null)[]>([]);
  const finFanRefs = useRef<(THREE.Group | null)[]>([]);

  const overheadBendGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 17.5, 0),
      new THREE.Vector3(0, 19.2, -0.75),
      new THREE.Vector3(0, 19.2, -2.4),
      new THREE.Vector3(0, 14.5, -2.6),
      new THREE.Vector3(0, 3.6, -2.6),
    ]);
    return new THREE.TubeGeometry(curve, 26, 0.32, 12, false);
  }, []);

  useEffect(() => {
    return () => {
      overheadBendGeo.dispose();
    };
  }, [overheadBendGeo]);

  useFrame(({ clock }) => {
    if (reducedMotion) return;
    const t = clock.getElapsedTime();
    if (flameRef.current) {
      const s = 1 + Math.sin(t * 9) * 0.16;
      flameRef.current.scale.set(s, 1 + Math.cos(t * 7) * 0.22, s);
    }
    fanRefs.current.forEach((f) => {
      if (f) f.rotation.y = t * 6.5;
    });
    finFanRefs.current.forEach((f) => {
      if (f) f.rotation.y = t * 8;
    });
  });

  return (
    <group>
      {assets.map((asset) => {
        const dimmed = Boolean(isolateSelected && selectedAssetId && selectedAssetId !== asset.id);
        const isSelected = selectedAssetId === asset.id;
        const explode = isSelected && explodedView ? 1.8 : 0;
        const edgeColor = isSelected ? '#1B64D8' : '#64748b';

        if (asset.id === 'DC-501') {
          // 3 Tall Lattice-Framed CDU/VDU Distillation Towers + Overhead Reflux Drum + Fired Charge Heater
          const columnOffsets: [number, number, number][] = [
            [-3.6, 0, -2.2],
            [0, 0, 0],
            [3.6, 0, 2.2],
          ];
          return (
            <group
              key={asset.id}
              position={asset.position}
              onClick={(e) => {
                e.stopPropagation();
                onSelectAsset(asset.id);
              }}
            >
              {columnOffsets.map((colOff, colIdx) => {
                const scaleH = colIdx === 1 ? 1.0 : colIdx === 0 ? 0.94 : 0.88;
                return (
                  <group key={colIdx} position={colOff} scale={[1, scaleH, 1]}>
                    {/* Skirt Base */}
                    <mesh position={[0, 1.2, 0]} castShadow>
                      <cylinderGeometry args={[1.4, 1.65, 2.4, 24]} />
                      <meshStandardMaterial color="#f1f5f9" transparent opacity={dimmed ? 0.2 : 1} />
                      <Edges threshold={16} color={edgeColor} />
                    </mesh>
                    {/* Main Segmented Column */}
                    <mesh position={[0, 9.2 + explode * 0.3, 0]} castShadow>
                      <cylinderGeometry args={[1.28, 1.42, 14.0, 24, 6]} />
                      <meshStandardMaterial color="#ffffff" roughness={0.78} transparent opacity={dimmed ? 0.2 : 1} />
                      <Edges threshold={12} color={edgeColor} />
                    </mesh>
                    {/* Full-Height Structural Steel Lattice Tower Cage framing each Column */}
                    {[
                      [-1.85, -1.85],
                      [1.85, -1.85],
                      [-1.85, 1.85],
                      [1.85, 1.85],
                    ].map(([lx, lz], lIdx) => (
                      <mesh key={lIdx} position={[lx, 7.6, lz]} castShadow>
                        <boxGeometry args={[0.16, 15.2, 0.16]} />
                        <meshStandardMaterial color="#f8fafc" transparent opacity={dimmed ? 0.2 : 1} />
                        <Edges threshold={16} color="#64748b" />
                      </mesh>
                    ))}
                    {/* Catwalk Platforms + Handrails */}
                    {[3.6, 6.8, 10.0, 13.2, 15.4].map((y, pIdx) => (
                      <group key={pIdx} position={[0, y + explode * 0.3, 0]}>
                        <mesh castShadow>
                          <boxGeometry args={[3.95, 0.16, 3.95]} />
                          <meshStandardMaterial color="#f8fafc" transparent opacity={dimmed ? 0.2 : 1} />
                          <Edges threshold={16} color={edgeColor} />
                        </mesh>
                        <mesh position={[0, 0.45, 0]}>
                          <boxGeometry args={[3.98, 0.06, 3.98]} />
                          <meshStandardMaterial color="#cbd5e1" wireframe />
                        </mesh>
                      </group>
                    ))}
                    {/* Hemispherical Dome Top + Telemetry Node */}
                    <mesh position={[0, 16.2 + explode, 0]}>
                      <sphereGeometry args={[1.28, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
                      <meshStandardMaterial color="#ffffff" transparent opacity={dimmed ? 0.2 : 1} />
                      <Edges threshold={12} color={edgeColor} />
                    </mesh>
                    <mesh position={[0, 17.7 + explode, 0]}>
                      <sphereGeometry args={[0.24, 12, 12]} />
                      <meshBasicMaterial color="#38bdf8" />
                    </mesh>
                    {/* Overhead Vapor U-Bend */}
                    <mesh geometry={overheadBendGeo}>
                      <meshStandardMaterial color="#f8fafc" transparent opacity={dimmed ? 0.2 : 1} />
                      <Edges threshold={20} color="#64748b" />
                    </mesh>
                  </group>
                );
              })}

              {/* Horizontal Overhead Reflux Accumulator Drum behind Columns */}
              <group position={[0, 2.6, -5.2]}>
                {[-1.8, 1.8].map((xS, sI) => (
                  <mesh key={sI} position={[xS, -1.3, 0]}>
                    <boxGeometry args={[0.42, 2.6, 1.4]} />
                    <meshStandardMaterial color="#e2e8f0" />
                    <Edges threshold={16} color="#94a3b8" />
                  </mesh>
                ))}
                <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
                  <capsuleGeometry args={[0.92, 4.4, 8, 18]} />
                  <meshStandardMaterial color="#ffffff" roughness={0.74} transparent opacity={dimmed ? 0.2 : 1} />
                  <Edges threshold={14} color={edgeColor} />
                </mesh>
              </group>

              {/* Fired Crude Charge Heater / Box Furnace with Tall Flue Stack */}
              <group position={[-5.2, 0, 4.2]}>
                <mesh position={[0, 2.2, 0]} castShadow>
                  <boxGeometry args={[3.2, 3.6, 2.8]} />
                  <meshStandardMaterial color="#f8fafc" roughness={0.8} transparent opacity={dimmed ? 0.2 : 1} />
                  <Edges threshold={14} color={edgeColor} />
                </mesh>
                {/* Breeching Transition + Furnace Flue Stack */}
                <mesh position={[0, 4.5, 0]}>
                  <cylinderGeometry args={[0.55, 1.1, 1.1, 16]} />
                  <meshStandardMaterial color="#e2e8f0" />
                  <Edges threshold={15} color={edgeColor} />
                </mesh>
                <mesh position={[0, 7.6, 0]} castShadow>
                  <cylinderGeometry args={[0.45, 0.55, 5.4, 16]} />
                  <meshStandardMaterial color="#ffffff" />
                  <Edges threshold={16} color={edgeColor} />
                </mesh>
              </group>

              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]}>
                <ringGeometry args={[6.2, isSelected ? 6.8 : 6.5, 40]} />
                <meshBasicMaterial color="#1B64D8" transparent opacity={isSelected ? 0.85 : 0.25} />
              </mesh>
              {showLabels && !dimmed && (
                <Html position={[0, 20.2 + explode, 0]} center distanceFactor={42}>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectAsset(asset.id);
                    }}
                    className={`px-2.5 py-1 rounded font-mono text-[10px] font-bold whitespace-nowrap border shadow-sm ${
                      isSelected
                        ? 'bg-cobalt-600 text-white border-cobalt-700'
                        : 'bg-white/95 text-navy-900 border-slate-300'
                    }`}
                  >
                    {asset.id} • {asset.temperatureC}°C
                  </button>
                </Html>
              )}
            </group>
          );
        }

        if (asset.id === 'HX-502') {
          // Stacked TEMA Shell & Tube Heat Exchangers + Fin-Fan Air Cooler Deck + 3 Stabilizer Columns
          return (
            <group
              key={asset.id}
              position={asset.position}
              onClick={(e) => {
                e.stopPropagation();
                onSelectAsset(asset.id);
              }}
            >
              {/* Double-Deck Stacked Shell & Tube Heat Exchanger Train */}
              {[-0.95, 0.95].map((zOff, idx) => (
                <group key={idx} position={[0, 0, zOff]}>
                  {[1.15, 2.55].map((yLevel, lvlIdx) => (
                    <group key={lvlIdx} position={[0, yLevel + lvlIdx * explode * 0.4, 0]}>
                      <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
                        <cylinderGeometry args={[0.54, 0.54, 4.2, 20]} />
                        <meshStandardMaterial color="#ffffff" roughness={0.74} transparent opacity={dimmed ? 0.2 : 1} />
                        <Edges threshold={14} color={edgeColor} />
                      </mesh>
                      {/* Bolted Channel Head Flanges */}
                      {[-2.12, 2.12].map((xFl, fI) => (
                        <mesh key={fI} position={[xFl, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                          <cylinderGeometry args={[0.64, 0.64, 0.14, 18]} />
                          <meshStandardMaterial color="#cbd5e1" />
                          <Edges threshold={16} color="#1B64D8" />
                        </mesh>
                      ))}
                    </group>
                  ))}
                  {/* Support Piers */}
                  {[-1.3, 1.3].map((xP, pI) => (
                    <mesh key={pI} position={[xP, 1.35, 0]}>
                      <boxGeometry args={[0.32, 2.7, 0.72]} />
                      <meshStandardMaterial color="#e2e8f0" />
                      <Edges threshold={16} color="#94a3b8" />
                    </mesh>
                  ))}
                </group>
              ))}

              {/* Overhead Fin-Fan Air Cooler Deck with Dual Rotating Fans */}
              <group position={[0, 4.15 + explode * 0.5, 0]}>
                <mesh castShadow>
                  <boxGeometry args={[4.4, 0.45, 3.2]} />
                  <meshStandardMaterial color="#f8fafc" transparent opacity={dimmed ? 0.2 : 1} />
                  <Edges threshold={14} color={edgeColor} />
                </mesh>
                {[-1.1, 1.1].map((xF, fIdx) => (
                  <group key={fIdx} position={[xF, 0.36, 0]}>
                    <mesh>
                      <cylinderGeometry args={[0.78, 0.85, 0.28, 18]} />
                      <meshStandardMaterial color="#e2e8f0" />
                      <Edges threshold={16} color="#475569" />
                    </mesh>
                    <group
                      ref={(el) => {
                        finFanRefs.current[fIdx] = el;
                      }}
                      position={[0, 0.08, 0]}
                    >
                      <mesh>
                        <boxGeometry args={[1.3, 0.06, 0.16]} />
                        <meshStandardMaterial color="#1B64D8" />
                      </mesh>
                      <mesh rotation={[0, Math.PI / 2, 0]}>
                        <boxGeometry args={[1.3, 0.06, 0.16]} />
                        <meshStandardMaterial color="#1B64D8" />
                      </mesh>
                    </group>
                  </group>
                ))}
              </group>

              {/* 3 Back Stabilizer / Fractionator Columns */}
              {[-3.0, 0, 3.0].map((xCol, cIdx) => (
                <group key={cIdx} position={[xCol, 0, -5.4]}>
                  <mesh position={[0, 4.9, 0]} castShadow>
                    <cylinderGeometry args={[0.84, 0.9, 9.8, 18, 4]} />
                    <meshStandardMaterial color="#f8fafc" roughness={0.78} transparent opacity={dimmed ? 0.2 : 1} />
                    <Edges threshold={14} color={edgeColor} />
                  </mesh>
                  {[4.0, 7.6].map((yPlat, pI) => (
                    <mesh key={pI} position={[0, yPlat, 0]}>
                      <cylinderGeometry args={[1.25, 1.25, 0.12, 18]} />
                      <meshStandardMaterial color="#e2e8f0" />
                      <Edges threshold={16} color="#64748b" />
                    </mesh>
                  ))}
                  <mesh position={[0, 9.8, 0]}>
                    <sphereGeometry args={[0.84, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
                    <meshStandardMaterial color="#ffffff" />
                    <Edges threshold={14} color={edgeColor} />
                  </mesh>
                </group>
              ))}

              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]}>
                <ringGeometry args={[2.7, isSelected ? 3.1 : 2.9, 32]} />
                <meshBasicMaterial color="#1B64D8" transparent opacity={isSelected ? 0.85 : 0.25} />
              </mesh>
              {showLabels && !dimmed && (
                <Html position={[0, 5.6, 0]} center distanceFactor={36}>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectAsset(asset.id);
                    }}
                    className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold whitespace-nowrap border shadow-sm ${
                      isSelected ? 'bg-cobalt-600 text-white border-cobalt-700' : 'bg-white/95 text-navy-900 border-slate-300'
                    }`}
                  >
                    {asset.id} • {asset.temperatureC}°C
                  </button>
                </Html>
              )}
            </group>
          );
        }

        if (asset.id === 'CT-601') {
          // 3-Cell Induced-Draft Counterflow Cooling Tower with Sloped Louver Cells & 3 Spinning Fans
          return (
            <group
              key={asset.id}
              position={asset.position}
              onClick={(e) => {
                e.stopPropagation();
                onSelectAsset(asset.id);
              }}
            >
              {/* Concrete Cold-Water Basin */}
              <mesh position={[0, 0.3, 0]} receiveShadow>
                <boxGeometry args={[5.2, 0.6, 6.2]} />
                <meshStandardMaterial color="#e2e8f0" transparent opacity={dimmed ? 0.2 : 1} />
                <Edges threshold={15} color="#94a3b8" />
              </mesh>
              {/* Main Louvered Cell Structure */}
              <mesh position={[0, 2.2, 0]} castShadow receiveShadow>
                <boxGeometry args={[4.6, 3.2, 5.6]} />
                <meshStandardMaterial color="#ffffff" roughness={0.8} transparent opacity={dimmed ? 0.2 : 1} />
                <Edges threshold={15} color={edgeColor} />
              </mesh>
              {/* Horizontal Louver Ribs along East/West Walls */}
              {[1.1, 1.8, 2.5, 3.2].map((yL, lIdx) => (
                <mesh key={lIdx} position={[0, yL, 0]}>
                  <boxGeometry args={[4.75, 0.08, 5.5]} />
                  <meshStandardMaterial color="#cbd5e1" />
                </mesh>
              ))}
              {/* 3 Counterflow Fan Shroud Stacks + Multi-Blade Impellers */}
              {[-1.7, 0, 1.7].map((zOff, idx) => (
                <group key={idx} position={[0, 4.15 + explode * 0.4, zOff]}>
                  <mesh castShadow>
                    <cylinderGeometry args={[0.72, 0.86, 0.85, 18]} />
                    <meshStandardMaterial color="#f1f5f9" transparent opacity={dimmed ? 0.2 : 1} />
                    <Edges threshold={15} color="#64748b" />
                  </mesh>
                  <group
                    ref={(el) => {
                      fanRefs.current[idx] = el;
                    }}
                    position={[0, 0.16, 0]}
                  >
                    <mesh>
                      <boxGeometry args={[1.25, 0.07, 0.18]} />
                      <meshStandardMaterial color="#1B64D8" />
                    </mesh>
                    <mesh rotation={[0, Math.PI / 2, 0]}>
                      <boxGeometry args={[1.25, 0.07, 0.18]} />
                      <meshStandardMaterial color="#1B64D8" />
                    </mesh>
                  </group>
                </group>
              ))}
              {showLabels && !dimmed && (
                <Html position={[0, 5.6, 0]} center distanceFactor={38}>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectAsset(asset.id);
                    }}
                    className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold whitespace-nowrap border shadow-sm ${
                      isSelected ? 'bg-cobalt-600 text-white border-cobalt-700' : 'bg-white/95 text-navy-900 border-slate-300'
                    }`}
                  >
                    {asset.id} • {asset.temperatureC}°C
                  </button>
                </Html>
              )}
            </group>
          );
        }

        if (asset.id === 'FL-701') {
          // Lattice-Derrick Elevated Flare Stack + Horizontal Knock-Out Drum + Molecular Seal
          return (
            <group
              key={asset.id}
              position={asset.position}
              onClick={(e) => {
                e.stopPropagation();
                onSelectAsset(asset.id);
              }}
            >
              {/* Horizontal Flare Knock-Out Drum on Concrete Saddles */}
              <group position={[0, 1.3, 3.5]}>
                <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
                  <capsuleGeometry args={[0.82, 2.8, 8, 16]} />
                  <meshStandardMaterial color="#ffffff" transparent opacity={dimmed ? 0.2 : 1} />
                  <Edges threshold={14} color={edgeColor} />
                </mesh>
              </group>
              {/* Triangular Structural Steel Derrick Mast Framing the Riser */}
              {[0, (2 * Math.PI) / 3, (4 * Math.PI) / 3].map((ang, lIdx) => (
                <mesh
                  key={lIdx}
                  position={[Math.cos(ang) * 1.1, 7.2, Math.sin(ang) * 1.1]}
                  castShadow
                >
                  <boxGeometry args={[0.14, 14.4, 0.14]} />
                  <meshStandardMaterial color="#e2e8f0" />
                  <Edges threshold={16} color="#64748b" />
                </mesh>
              ))}
              {[3.2, 6.4, 9.6, 12.8].map((yRing, rIdx) => (
                <mesh key={rIdx} position={[0, yRing, 0]} rotation={[Math.PI / 2, 0, 0]}>
                  <torusGeometry args={[1.1, 0.06, 6, 3]} />
                  <meshStandardMaterial color="#94a3b8" />
                </mesh>
              ))}
              {/* Vertical Flare Riser + Molecular Seal + Animated Flare Tip */}
              <mesh position={[0, 8.2, 0]} castShadow>
                <cylinderGeometry args={[0.32, 0.52, 16.4, 16]} />
                <meshStandardMaterial color="#f8fafc" transparent opacity={dimmed ? 0.2 : 1} />
                <Edges threshold={16} color={edgeColor} />
              </mesh>
              <mesh position={[0, 14.8, 0]}>
                <cylinderGeometry args={[0.65, 0.65, 1.4, 16]} />
                <meshStandardMaterial color="#f1f5f9" />
                <Edges threshold={16} color={edgeColor} />
              </mesh>
              <mesh ref={flameRef} position={[0, 17.0, 0]}>
                <coneGeometry args={[0.74, 1.9, 14]} />
                <meshBasicMaterial color="#f97316" toneMapped={false} />
              </mesh>
              {showLabels && !dimmed && (
                <Html position={[0, 19.0, 0]} center distanceFactor={42}>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectAsset(asset.id);
                    }}
                    className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold whitespace-nowrap border shadow-sm ${
                      isSelected ? 'bg-cobalt-600 text-white border-cobalt-700' : 'bg-amber-50 text-amber-800 border-amber-400'
                    }`}
                  >
                    {asset.id} • {asset.temperatureC}°C
                  </button>
                </Html>
              )}
            </group>
          );
        }

        if (asset.id === 'CR-901') {
          // Blast-Resistant Central Control Building + Electrical Switchyard Transformers
          return (
            <group
              key={asset.id}
              position={asset.position}
              onClick={(e) => {
                e.stopPropagation();
                onSelectAsset(asset.id);
              }}
            >
              {/* Main Control Building */}
              <mesh position={[0, 2.3, 0]} castShadow receiveShadow>
                <boxGeometry args={[6.4, 4.6, 5.4]} />
                <meshStandardMaterial color="#f8fafc" roughness={0.82} transparent opacity={dimmed ? 0.2 : 1} />
                <Edges threshold={12} color={edgeColor} />
              </mesh>
              {/* Rooftop HVAC & Sovereign SLM Server Clusters */}
              {[-1.5, 1.5].map((xH, hIdx) => (
                <mesh key={hIdx} position={[xH, 4.95, 0]} castShadow>
                  <boxGeometry args={[1.6, 0.7, 2.2]} />
                  <meshStandardMaterial color="#ffffff" />
                  <Edges threshold={14} color={edgeColor} />
                </mesh>
              ))}
              {/* Front Observation Strip Window */}
              <mesh position={[0, 2.3, 2.72]}>
                <planeGeometry args={[4.4, 1.1]} />
                <meshBasicMaterial color="#0284c7" />
              </mesh>

              {/* Adjacent High-Voltage Electrical Substation Transformers */}
              <group position={[0, 0, -4.4]}>
                {[-1.6, 1.6].map((xTr, tIdx) => (
                  <group key={tIdx} position={[xTr, 0, 0]}>
                    <mesh position={[0, 1.0, 0]} castShadow>
                      <boxGeometry args={[1.7, 2.0, 1.4]} />
                      <meshStandardMaterial color="#e2e8f0" />
                      <Edges threshold={15} color="#475569" />
                    </mesh>
                    {/* Ceramic Insulator Bushings */}
                    {[-0.4, 0, 0.4].map((xB, bIdx) => (
                      <mesh key={bIdx} position={[xB, 2.35, 0]}>
                        <cylinderGeometry args={[0.08, 0.12, 0.65, 10]} />
                        <meshStandardMaterial color="#0284c7" />
                      </mesh>
                    ))}
                  </group>
                ))}
              </group>

              {showLabels && !dimmed && (
                <Html position={[0, 6.2, 0]} center distanceFactor={38}>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectAsset(asset.id);
                    }}
                    className={`px-2.5 py-1 rounded font-mono text-[10px] font-bold whitespace-nowrap border shadow-sm ${
                      isSelected ? 'bg-cobalt-600 text-white border-cobalt-700' : 'bg-emerald-50 text-emerald-800 border-emerald-400'
                    }`}
                  >
                    {asset.id} • SOVEREIGN SLM CORE
                  </button>
                </Html>
              )}
            </group>
          );
        }

        return null;
      })}
    </group>
  );
}

export function PipelineAndRefineryModels({
  assets,
  selectedAssetId,
  onSelectAsset,
  showPipelines,
  showLabels,
  isolateSelected,
  explodedView,
  reducedMotion,
}: PipelineAndRefineryProps) {
  const plAsset = assets.find((a) => a.id === 'PL-401');
  const compAsset = assets.find((a) => a.id === 'C-204');
  const pumpAsset = assets.find((a) => a.id === 'P-103');

  return (
    <group>
      {showPipelines && plAsset && (
        <PipeRackAndFlow
          asset={plAsset}
          isSelected={selectedAssetId === plAsset.id}
          onSelect={() => onSelectAsset(plAsset.id)}
          showLabel={showLabels}
          dimmed={Boolean(isolateSelected && selectedAssetId && selectedAssetId !== plAsset.id)}
          reducedMotion={reducedMotion}
        />
      )}

      {compAsset && (
        <CompressorCadModel
          asset={compAsset}
          isSelected={selectedAssetId === compAsset.id}
          onSelect={() => onSelectAsset(compAsset.id)}
          showLabel={showLabels}
          dimmed={Boolean(isolateSelected && selectedAssetId && selectedAssetId !== compAsset.id)}
          exploded={explodedView}
          reducedMotion={reducedMotion}
        />
      )}

      {pumpAsset && (
        <RealtimePumpModel
          asset={pumpAsset}
          isSelected={selectedAssetId === pumpAsset.id}
          onSelect={() => onSelectAsset(pumpAsset.id)}
          showLabel={showLabels}
          dimmed={Boolean(isolateSelected && selectedAssetId && selectedAssetId !== pumpAsset.id)}
          exploded={explodedView}
          reducedMotion={reducedMotion}
        />
      )}

      <RefineryUnits
        assets={assets}
        selectedAssetId={selectedAssetId}
        onSelectAsset={onSelectAsset}
        showLabels={showLabels}
        isolateSelected={isolateSelected}
        explodedView={explodedView}
        reducedMotion={reducedMotion}
      />
    </group>
  );
}
