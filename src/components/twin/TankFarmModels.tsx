'use client';

import React, { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Edges, Html } from '@react-three/drei';
import { TwinAsset } from '@/data/oilGasTwinData';

interface TankFarmProps {
  assets: TwinAsset[];
  selectedAssetId: string | null;
  onSelectAsset: (id: string) => void;
  showLabels: boolean;
  isolateSelected: boolean;
  explodedView: boolean;
}

function getStatusColor(status: TwinAsset['operatingStatus']) {
  if (status === 'Critical') return '#dc2626';
  if (status === 'Warning') return '#d97706';
  return '#1B64D8';
}

function CylindricalTank({
  asset,
  positionOverride,
  isSelected,
  isFloatingRoof,
  radius,
  height,
  onSelect,
  showLabel,
  dimmed,
  exploded,
}: {
  asset: TwinAsset;
  positionOverride?: [number, number, number];
  isSelected: boolean;
  isFloatingRoof: boolean;
  radius: number;
  height: number;
  onSelect: () => void;
  showLabel: boolean;
  dimmed: boolean;
  exploded: boolean;
}) {
  const ringRef = useRef<THREE.Mesh>(null);
  const levelRatio = Math.max(0.1, Math.min(0.95, (asset.productLevelPct ?? 65) / 100));
  const explodeOffset = isSelected && exploded ? 2.6 : 0;

  useFrame(({ clock }) => {
    if (ringRef.current) {
      ringRef.current.rotation.z = clock.getElapsedTime() * 0.4;
    }
  });

  const statusColor = getStatusColor(asset.operatingStatus);
  const edgeColor = isSelected ? '#1B64D8' : asset.operatingStatus === 'Warning' ? '#d97706' : '#64748b';
  const pos = positionOverride ?? asset.position;

  return (
    <group
      position={pos}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
    >
      {/* Concrete Ring Foundation */}
      <mesh position={[0, 0.18, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[radius + 0.38, radius + 0.52, 0.32, 32]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.85} transparent opacity={dimmed ? 0.25 : 1} />
        <Edges threshold={18} color="#94a3b8" />
      </mesh>

      {/* Main White Cylindrical Tank Shell */}
      <mesh position={[0, height / 2 + 0.34, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[radius, radius, height, 32, 4, isFloatingRoof]} />
        <meshStandardMaterial
          color="#f8fafc"
          roughness={0.82}
          metalness={0.05}
          side={isFloatingRoof ? THREE.DoubleSide : THREE.FrontSide}
          transparent
          opacity={dimmed ? 0.2 : isSelected && exploded ? 0.55 : 0.98}
        />
        <Edges threshold={14} color={edgeColor} />
      </mesh>

      {/* Structural Wind Girder Rings */}
      {[0.28, 0.6, 0.94].map((frac, idx) => (
        <mesh key={idx} position={[0, 0.34 + height * frac, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[radius + 0.045, 0.045, 8, 36]} />
          <meshStandardMaterial
            color={isSelected ? '#3b82f6' : '#cbd5e1'}
            roughness={0.6}
            transparent
            opacity={dimmed ? 0.2 : 1}
          />
        </mesh>
      ))}

      {/* Internal Fluid Level */}
      {(isFloatingRoof || (isSelected && exploded)) && (
        <mesh position={[0, 0.34 + (height * levelRatio) / 2, 0]}>
          <cylinderGeometry args={[radius - 0.16, radius - 0.16, height * levelRatio, 28]} />
          <meshStandardMaterial color="#bae6fd" roughness={0.35} transparent opacity={0.75} />
          <Edges threshold={20} color="#0284c7" />
        </mesh>
      )}

      {/* Roof Structure + Perimeter Safety Handrail + Radar Gauge & P/V Vent */}
      {isFloatingRoof ? (
        <group position={[0, 0.34 + height * levelRatio + explodeOffset * 0.7, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[radius - 0.12, radius - 0.12, 0.32, 28]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.65} />
            <Edges threshold={15} color={edgeColor} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.22, 0]}>
            <torusGeometry args={[radius - 0.25, 0.12, 10, 32]} />
            <meshStandardMaterial color="#cbd5e1" />
          </mesh>
          {/* Floating-roof drainage articulation arm + top rim handrail */}
          <mesh position={[0, 0.4, 0]}>
            <boxGeometry args={[radius * 1.4, 0.08, 0.16]} />
            <meshStandardMaterial color="#94a3b8" />
          </mesh>
        </group>
      ) : (
        <group position={[0, 0.34 + height + explodeOffset, 0]}>
          <mesh position={[0, 0.45, 0]} castShadow>
            <coneGeometry args={[radius + 0.08, 0.92, 32]} />
            <meshStandardMaterial color="#ffffff" roughness={0.78} transparent opacity={dimmed ? 0.2 : 1} />
            <Edges threshold={14} color={edgeColor} />
          </mesh>
          {/* Top Perimeter Guardrail Ring */}
          <mesh position={[0, 0.34, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[radius - 0.15, 0.04, 6, 32]} />
            <meshStandardMaterial color="#94a3b8" />
          </mesh>
          {/* P/V Breather Valve & Radar Level Mast */}
          <mesh position={[-1.1, 0.75, 0]}>
            <cylinderGeometry args={[0.14, 0.14, 0.65, 10]} />
            <meshStandardMaterial color="#e2e8f0" />
            <Edges threshold={18} color="#475569" />
          </mesh>
          <mesh position={[0, 1.05, 0]}>
            <sphereGeometry args={[0.2, 12, 12]} />
            <meshBasicMaterial color={asset.operatingStatus === 'Warning' ? '#d97706' : '#38bdf8'} />
          </mesh>
        </group>
      )}

      {/* Helical Wrap-Around Spiral Stairway */}
      <group>
        {Array.from({ length: 12 }).map((_, sIdx) => {
          const frac = (sIdx + 1) / 13;
          const ang = -0.7 + frac * 1.45;
          const yStep = 0.45 + frac * (height - 0.25);
          const rStep = radius + 0.26;
          return (
            <group
              key={sIdx}
              position={[Math.sin(ang) * rStep, yStep, Math.cos(ang) * rStep]}
              rotation={[0, ang, 0]}
            >
              <mesh castShadow>
                <boxGeometry args={[0.52, 0.07, 0.44]} />
                <meshStandardMaterial color="#e2e8f0" transparent opacity={dimmed ? 0.25 : 1} />
                <Edges threshold={18} color="#64748b" />
              </mesh>
              {sIdx % 2 === 0 && (
                <mesh position={[0, 0.45, 0.18]}>
                  <boxGeometry args={[0.04, 0.9, 0.04]} />
                  <meshStandardMaterial color="#94a3b8" />
                </mesh>
              )}
            </group>
          );
        })}
      </group>

      {/* Bottom Suction & Discharge Nozzle Manifold Spool + Gate Valve */}
      <group position={[radius + 0.55, 0.85, 0]}>
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.22, 0.22, 1.25, 14]} />
          <meshStandardMaterial color="#f8fafc" transparent opacity={dimmed ? 0.25 : 1} />
          <Edges threshold={18} color="#1B64D8" />
        </mesh>
        {/* Weld-neck Flange */}
        <mesh position={[0.45, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.32, 0.32, 0.1, 14]} />
          <meshStandardMaterial color="#cbd5e1" />
          <Edges threshold={18} color="#334155" />
        </mesh>
        {/* Gate Valve Stem & Handwheel */}
        <mesh position={[0.15, 0.38, 0]}>
          <cylinderGeometry args={[0.06, 0.06, 0.65, 10]} />
          <meshStandardMaterial color="#475569" />
        </mesh>
        <mesh position={[0.15, 0.72, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.2, 0.035, 8, 16]} />
          <meshStandardMaterial color="#dc2626" />
        </mesh>
      </group>

      {/* Ground Selection Halo */}
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]}>
        <ringGeometry args={[radius + 0.65, radius + (isSelected ? 1.1 : 0.85), 40]} />
        <meshBasicMaterial
          color={isSelected ? '#1B64D8' : statusColor}
          transparent
          opacity={isSelected ? 0.92 : asset.operatingStatus === 'Normal' ? 0.22 : 0.72}
        />
      </mesh>

      {showLabel && !dimmed && (
        <Html position={[0, height + 2.2 + explodeOffset, 0]} center distanceFactor={36}>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onSelect();
            }}
            className={`px-2 py-0.5 rounded-md font-mono text-[10px] font-bold whitespace-nowrap border shadow-sm transition-all ${
              isSelected
                ? 'bg-cobalt-600 text-white border-cobalt-700 scale-110'
                : asset.operatingStatus === 'Warning'
                ? 'bg-amber-50 text-amber-800 border-amber-400'
                : 'bg-white/95 text-navy-900 border-slate-300 hover:border-cobalt-500'
            }`}
          >
            {asset.id} • {asset.productLevelPct?.toFixed(0)}%
          </button>
        </Html>
      )}
    </group>
  );
}

/**
 * Twin Faceted Geodesic Spherical LPG Hortonspheres (VS-301, VS-302)
 * with X-braced legs, equator platform, deluge spray ring, PSV stack & bottom ESD valve.
 */
function LpgHortonsphere({
  asset,
  isSelected,
  onSelect,
  showLabel,
  dimmed,
  exploded,
}: {
  asset: TwinAsset;
  isSelected: boolean;
  onSelect: () => void;
  showLabel: boolean;
  dimmed: boolean;
  exploded: boolean;
}) {
  const explodeOffset = isSelected && exploded ? 2.0 : 0;
  const statusColor = getStatusColor(asset.operatingStatus);
  const edgeColor = isSelected ? '#1B64D8' : asset.operatingStatus === 'Warning' ? '#d97706' : '#64748b';
  const sphereRadius = 3.05;

  return (
    <group
      position={asset.position}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
    >
      {/* Concrete Octagonal Pad */}
      <mesh position={[0, 0.14, 0]} receiveShadow>
        <cylinderGeometry args={[3.5, 3.7, 0.28, 16]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.9} transparent opacity={dimmed ? 0.25 : 1} />
        <Edges threshold={18} color="#94a3b8" />
      </mesh>

      {/* 6 Structural Legs + Cross Tie Ring */}
      {Array.from({ length: 6 }).map((_, i) => {
        const ang = (i / 6) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(ang) * 2.55, 2.1, Math.sin(ang) * 2.55]} castShadow>
            <cylinderGeometry args={[0.14, 0.17, 4.2, 10]} />
            <meshStandardMaterial color="#f8fafc" transparent opacity={dimmed ? 0.25 : 1} />
            <Edges threshold={18} color="#64748b" />
          </mesh>
        );
      })}
      <mesh position={[0, 1.5, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.55, 0.06, 8, 24]} />
        <meshStandardMaterial color="#94a3b8" />
      </mesh>

      {/* Geodesic Triangulated Faceted Sphere */}
      <mesh position={[0, 4.35 + explodeOffset * 0.5, 0]} castShadow receiveShadow>
        <icosahedronGeometry args={[sphereRadius, 2]} />
        <meshStandardMaterial
          color="#f8fafc"
          roughness={0.78}
          flatShading
          transparent
          opacity={dimmed ? 0.2 : isSelected && exploded ? 0.65 : 0.98}
        />
        <Edges threshold={5} color={edgeColor} />
      </mesh>

      {/* Equator Catwalk Ring + Vertical Access Ladder */}
      <mesh position={[0, 4.35 + explodeOffset * 0.5, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[sphereRadius + 0.35, 0.08, 6, 32]} />
        <meshStandardMaterial color="#cbd5e1" />
        <Edges threshold={16} color="#64748b" />
      </mesh>
      <mesh position={[0, 2.4, sphereRadius + 0.32]}>
        <boxGeometry args={[0.38, 4.4, 0.08]} />
        <meshStandardMaterial color="#e2e8f0" />
        <Edges threshold={16} color="#64748b" />
      </mesh>

      {/* Deluge Water Spray Ring on Crown + Top PSV Stack & Beacon */}
      <mesh position={[0, 6.85 + explodeOffset * 0.8, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.65, 0.05, 8, 24]} />
        <meshStandardMaterial color="#38bdf8" />
      </mesh>
      <group position={[0, 7.45 + explodeOffset, 0]}>
        <mesh>
          <cylinderGeometry args={[0.2, 0.25, 0.7, 12]} />
          <meshStandardMaterial color="#f1f5f9" />
          <Edges threshold={18} color="#64748b" />
        </mesh>
        <mesh position={[0, 0.5, 0]}>
          <sphereGeometry args={[0.22, 12, 12]} />
          <meshBasicMaterial color={asset.operatingStatus === 'Warning' ? '#d97706' : '#10b981'} />
        </mesh>
      </group>

      {/* Bottom Outlet Standpipe & Red ESDV Valve */}
      <group position={[0, 0.8, 0]}>
        <mesh>
          <cylinderGeometry args={[0.18, 0.18, 1.3, 12]} />
          <meshStandardMaterial color="#cbd5e1" />
          <Edges threshold={18} color="#1B64D8" />
        </mesh>
        <mesh position={[0.32, -0.1, 0]}>
          <boxGeometry args={[0.36, 0.32, 0.32]} />
          <meshStandardMaterial color="#dc2626" />
          <Edges threshold={18} color="#7f1d1d" />
        </mesh>
      </group>

      {/* Status Halo */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]}>
        <ringGeometry args={[3.65, isSelected ? 4.15 : 3.9, 36]} />
        <meshBasicMaterial color={isSelected ? '#1B64D8' : statusColor} transparent opacity={0.8} />
      </mesh>

      {showLabel && !dimmed && (
        <Html position={[0, 8.6 + explodeOffset, 0]} center distanceFactor={36}>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onSelect();
            }}
            className={`px-2 py-0.5 rounded-md font-mono text-[10px] font-bold whitespace-nowrap border shadow-sm ${
              isSelected
                ? 'bg-cobalt-600 text-white border-cobalt-700'
                : asset.operatingStatus === 'Warning'
                ? 'bg-amber-50 text-amber-800 border-amber-400'
                : 'bg-white/95 text-navy-900 border-slate-300'
            }`}
          >
            {asset.id} • {asset.pressureBar} bar
          </button>
        </Html>
      )}
    </group>
  );
}

/**
 * Companion Horizontal LPG Bullet Vessels on Concrete Saddle Piers (matching classic refinery layouts)
 */
function LpgBulletBattery({
  onSelect,
  dimmed,
}: {
  onSelect: () => void;
  dimmed: boolean;
}) {
  return (
    <group
      position={[-4.5, 0, 17.5]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
    >
      {[-1.6, 1.6].map((zOff, i) => (
        <group key={i} position={[0, 0, zOff]}>
          {/* Twin Concrete Saddles */}
          {[-1.8, 1.8].map((xSad, sIdx) => (
            <mesh key={sIdx} position={[xSad, 0.65, 0]} castShadow>
              <boxGeometry args={[0.48, 1.3, 1.55]} />
              <meshStandardMaterial color="#e2e8f0" transparent opacity={dimmed ? 0.25 : 1} />
              <Edges threshold={16} color="#94a3b8" />
            </mesh>
          ))}
          {/* Horizontal Cylindrical Vessel + Hemispherical Heads */}
          <mesh position={[0, 1.75, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <capsuleGeometry args={[0.88, 3.8, 8, 18]} />
            <meshStandardMaterial color="#ffffff" roughness={0.75} transparent opacity={dimmed ? 0.25 : 1} />
            <Edges threshold={14} color="#64748b" />
          </mesh>
          {/* Top Manway & PSV Riser */}
          <mesh position={[0.9, 2.75, 0]}>
            <cylinderGeometry args={[0.16, 0.16, 0.5, 10]} />
            <meshStandardMaterial color="#f1f5f9" />
            <Edges threshold={18} color="#475569" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function TankFarmModels({
  assets,
  selectedAssetId,
  onSelectAsset,
  showLabels,
  isolateSelected,
  explodedView,
}: TankFarmProps) {
  const tk103 = assets.find((a) => a.id === 'TK-103');
  const anyLpgDimmed = Boolean(isolateSelected && selectedAssetId && !['VS-301', 'VS-302'].includes(selectedAssetId));

  return (
    <group>
      {assets.map((asset) => {
        const dimmed = Boolean(isolateSelected && selectedAssetId && selectedAssetId !== asset.id);
        const isSelected = selectedAssetId === asset.id;

        if (asset.category === 'tank-farm') {
          const isFloating = asset.id === 'TK-102';
          const radius = 3.25;
          const height = 5.4;
          return (
            <CylindricalTank
              key={asset.id}
              asset={asset}
              isSelected={isSelected}
              isFloatingRoof={isFloating}
              radius={radius}
              height={height}
              onSelect={() => onSelectAsset(asset.id)}
              showLabel={showLabels}
              dimmed={dimmed}
              exploded={explodedView}
            />
          );
        }

        if (asset.category === 'lpg-storage') {
          return (
            <LpgHortonsphere
              key={asset.id}
              asset={asset}
              isSelected={isSelected}
              onSelect={() => onSelectAsset(asset.id)}
              showLabel={showLabels}
              dimmed={dimmed}
              exploded={explodedView}
            />
          );
        }

        return null;
      })}

      {/* 4th Companion Tank completing the 2x2 Tank Farm Grid */}
      {tk103 && (
        <CylindricalTank
          asset={{ ...tk103, id: 'TK-104 (Buffer)' }}
          positionOverride={[-10.5, 0, -7.5]}
          isSelected={false}
          isFloatingRoof={false}
          radius={3.25}
          height={5.4}
          onSelect={() => onSelectAsset('TK-103')}
          showLabel={false}
          dimmed={Boolean(isolateSelected && selectedAssetId && selectedAssetId !== 'TK-103')}
          exploded={false}
        />
      )}

      {/* Companion Horizontal LPG Bullet Storage Vessels */}
      <LpgBulletBattery onSelect={() => onSelectAsset('VS-301')} dimmed={anyLpgDimmed} />
    </group>
  );
}
