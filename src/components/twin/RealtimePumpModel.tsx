'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Edges, Html } from '@react-three/drei';
import { TwinAsset } from '@/data/oilGasTwinData';

interface HidrostalPumpProps {
  asset: TwinAsset;
  positionOverride?: [number, number, number];
  rotationY?: number;
  scale?: number;
  labelText?: string;
  isSelected: boolean;
  onSelect: () => void;
  showLabel: boolean;
  dimmed: boolean;
  exploded: boolean;
  reducedMotion: boolean;
  showAuxiliaryDrums?: boolean;
}

/**
 * Custom helical Archimedes screw-centrifugal impeller geometry
 * matching Hidrostal's open-profile screw-centrifugal hydraulic runner.
 */
function useHelicalScrewGeometry() {
  const geo = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const steps = 28;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const angle = t * Math.PI * 3.2;
      const r = 0.08 + t * 0.28;
      const x = (t - 0.5) * 0.72;
      pts.push(new THREE.Vector3(x, Math.cos(angle) * r, Math.sin(angle) * r));
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 36, 0.055, 8, false);
  }, []);

  useEffect(() => {
    return () => {
      geo.dispose();
    };
  }, [geo]);

  return geo;
}

/**
 * Hidrostal Screw Centrifugal Pump with Electric Motor Industrial Pump Assembly
 * Modeled after GrabCAD reference:
 *  - Folded C-channel steel baseplate with anchor lugs & pedestal risers
 *  - IEC ribbed TEFC electric motor with rear louvered fan cowl & top terminal box
 *  - Perforated cutaway coupling guard housing live spinning elastomer jaw coupling
 *  - Ribbed bearing frame & Plan 52/53 oil sight-glass chamber
 *  - Signature Hidrostal conical screw-centrifugal volute casing with bolted rim,
 *    axial flanged suction nose, vertical flanged discharge nozzle + FCV valve,
 *    and visible spinning helical screw impeller driven by live flow telemetry.
 */
export function HidrostalMotorPumpUnit({
  asset,
  positionOverride,
  rotationY = 0,
  scale = 1,
  labelText,
  isSelected,
  onSelect,
  showLabel,
  dimmed,
  exploded,
  reducedMotion,
}: HidrostalPumpProps) {
  const shaftRef = useRef<THREE.Group>(null);
  const impellerRef = useRef<THREE.Group>(null);
  const bearingRef = useRef<THREE.Mesh>(null);
  const pulseRingRef = useRef<THREE.Mesh>(null);
  const valveStemRef = useRef<THREE.Mesh>(null);
  const screwGeo = useHelicalScrewGeometry();

  const explode = isSelected && exploded ? 0.65 : 0;
  const flowM3H = asset.flowRateM3H ?? 740;
  const pressureBar = asset.pressureBar ?? 16.4;
  const vibMmS = asset.vibrationMmS ?? 1.92;
  const rpm = Math.round(1480 + (flowM3H / 740) * 1470);
  const isWarn = asset.operatingStatus === 'Warning' || asset.operatingStatus === 'Critical';
  const statusColor =
    asset.operatingStatus === 'Critical'
      ? '#dc2626'
      : asset.operatingStatus === 'Warning'
      ? '#d97706'
      : '#10b981';
  const edgeColor = isSelected ? '#1B64D8' : '#334155';

  useFrame(({ clock }) => {
    if (reducedMotion) return;
    const t = clock.getElapsedTime();
    const speedRatio = Math.max(0.45, flowM3H / 740);

    if (shaftRef.current) {
      shaftRef.current.rotation.x = t * 14 * speedRatio;
    }
    if (impellerRef.current) {
      impellerRef.current.rotation.x = t * 14 * speedRatio;
    }
    if (pulseRingRef.current) {
      const pulse = 1 + Math.sin(t * 5.2 * speedRatio) * 0.12;
      pulseRingRef.current.scale.set(pulse, pulse, 1);
    }
    if (bearingRef.current) {
      const vibAmp = (vibMmS / 4.5) * 0.018;
      bearingRef.current.position.y = 0.72 + Math.sin(t * 36) * vibAmp;
    }
    if (valveStemRef.current) {
      const lift = Math.max(-0.05, Math.min(0.1, ((flowM3H - 700) / 100) * 0.08));
      valveStemRef.current.position.y = 0.24 + lift;
    }
  });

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
      {/* Heavy Folded C-Channel Structural Baseframe + Corner Anchor Lugs */}
      <group position={[0, 0.11, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[2.55, 0.18, 0.96]} />
          <meshStandardMaterial color="#f1f5f9" roughness={0.78} transparent opacity={dimmed ? 0.25 : 1} />
          <Edges threshold={15} color={edgeColor} />
        </mesh>
        {/* Rolled Side Channel Lips */}
        {[-0.45, 0.45].map((zCh, i) => (
          <mesh key={i} position={[0, 0.09, zCh]}>
            <boxGeometry args={[2.55, 0.05, 0.07]} />
            <meshStandardMaterial color="#cbd5e1" />
            <Edges threshold={16} color={edgeColor} />
          </mesh>
        ))}
        {/* Motor Mounting Pedestal Riser Block */}
        <mesh position={[-0.68, 0.15, 0]} castShadow>
          <boxGeometry args={[1.05, 0.12, 0.74]} />
          <meshStandardMaterial color="#e2e8f0" />
          <Edges threshold={16} color={edgeColor} />
        </mesh>
        {/* Bearing Frame Support Foot + Suction Cradle */}
        <mesh position={[0.35, 0.17, 0]} castShadow>
          <boxGeometry args={[0.48, 0.16, 0.62]} />
          <meshStandardMaterial color="#e2e8f0" />
          <Edges threshold={16} color={edgeColor} />
        </mesh>
        <mesh position={[0.96, 0.15, 0]}>
          <boxGeometry args={[0.14, 0.14, 0.48]} />
          <meshStandardMaterial color="#cbd5e1" />
          <Edges threshold={16} color="#475569" />
        </mesh>
      </group>

      {/* IEC Ribbed TEFC Electric Motor (Rear / Left Side, matching Hidrostal assembly) */}
      <group position={[-0.68 - explode * 0.65, 0.72, 0]}>
        {/* Main Stator Barrel */}
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.42, 0.42, 0.92, 22]} />
          <meshStandardMaterial color="#dbeafe" roughness={0.55} metalness={0.18} transparent opacity={dimmed ? 0.25 : 1} />
          <Edges threshold={15} color="#1B64D8" />
        </mesh>
        {/* Axial Cooling Fin Array around Motor Stator (12 fins) */}
        {Array.from({ length: 12 }).map((_, fIdx) => {
          const ang = (fIdx / 12) * Math.PI * 2;
          return (
            <mesh key={fIdx} position={[0, Math.cos(ang) * 0.42, Math.sin(ang) * 0.42]} rotation={[ang, 0, 0]}>
              <boxGeometry args={[0.84, 0.045, 0.024]} />
              <meshStandardMaterial color="#3b82f6" />
            </mesh>
          );
        })}
        {/* Rear Slotted Fan Cowl */}
        <mesh position={[-0.56, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.37, 0.42, 0.26, 20]} />
          <meshStandardMaterial color="#bfdbfe" roughness={0.62} />
          <Edges threshold={16} color="#1B64D8" />
        </mesh>
        {/* Drive-End Bell Flange */}
        <mesh position={[0.48, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.36, 0.42, 0.12, 20]} />
          <meshStandardMaterial color="#e0e7ff" />
          <Edges threshold={16} color="#1B64D8" />
        </mesh>
        {/* Motor Mounting Feet */}
        {[-0.26, 0.26].map((zFt, i) => (
          <mesh key={i} position={[0, -0.42, zFt]}>
            <boxGeometry args={[0.68, 0.1, 0.14]} />
            <meshStandardMaterial color="#cbd5e1" />
            <Edges threshold={18} color="#475569" />
          </mesh>
        ))}
        {/* Top Cast Electrical Terminal Box + Cable Gland */}
        <mesh position={[0.12, 0.5, 0.14]} castShadow>
          <boxGeometry args={[0.28, 0.22, 0.24]} />
          <meshStandardMaterial color="#ffffff" />
          <Edges threshold={16} color="#1B64D8" />
        </mesh>
        {/* Lifting Eyebolt */}
        <mesh position={[-0.2, 0.5, 0]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.07, 0.018, 6, 14]} />
          <meshStandardMaterial color="#475569" />
        </mesh>
      </group>

      {/* Cutaway Perforated Coupling Guard + Spinning Flexible Coupling Assembly */}
      <group position={[-0.02, 0.72 + explode * 0.25, 0]}>
        <group ref={shaftRef}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.065, 0.065, 0.48, 12]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.55} roughness={0.3} />
          </mesh>
          {/* Twin Coupling Hubs + Key */}
          {[-0.1, 0.1].map((xH, hI) => (
            <mesh key={hI} position={[xH, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.14, 0.14, 0.09, 14]} />
              <meshStandardMaterial color="#1B64D8" />
              <Edges threshold={18} color="#1e3a8a" />
            </mesh>
          ))}
        </group>
        {/* Safety Coupling Guard Arch (semi-open window + yellow rim) */}
        <mesh position={[0, explode * 0.45, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.21, 0.21, 0.42, 16, 1, false, -Math.PI * 0.15, Math.PI * 1.1]} />
          <meshStandardMaterial color="#fef3c7" transparent opacity={0.8} side={THREE.DoubleSide} />
          <Edges threshold={18} color="#d97706" />
        </mesh>
      </group>

      {/* Heavy Cast Bearing Frame & Oil-Bath Mechanical Seal Chamber */}
      <mesh ref={bearingRef} position={[0.35, 0.72, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.22, 0.26, 0.44, 18]} />
        <meshStandardMaterial
          color={isWarn ? statusColor : '#f1f5f9'}
          emissive={isWarn ? statusColor : '#000000'}
          emissiveIntensity={isWarn ? 0.5 : 0}
          roughness={0.55}
        />
        <Edges threshold={16} color={edgeColor} />
      </mesh>
      {/* Seal Oil Sight-Glass Bottle + Tri-Axial Accelerometer (VT) */}
      <mesh position={[0.35, 0.98, 0.22]}>
        <cylinderGeometry args={[0.06, 0.06, 0.22, 12]} />
        <meshStandardMaterial color="#bae6fd" />
        <Edges threshold={18} color="#0284c7" />
      </mesh>

      {/* Signature Hidrostal Conical Helical Screw-Centrifugal Volute Casing (Front End) */}
      <group position={[0.88 + explode * 0.55, 0.72, 0]}>
        {/* Backplate Bolt-Ring Flange */}
        <mesh position={[-0.25, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.48, 0.48, 0.09, 24]} />
          <meshStandardMaterial color="#e2e8f0" />
          <Edges threshold={16} color={edgeColor} />
        </mesh>

        {/* Deep Spiral Volute Chamber (Cutaway Translucent Shell showing Screw Impeller) */}
        <mesh position={[-0.04, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.45, 0.47, 0.36, 24]} />
          <meshStandardMaterial
            color="#ffffff"
            transparent
            opacity={dimmed ? 0.2 : 0.62}
            roughness={0.38}
          />
          <Edges threshold={16} color={edgeColor} />
        </mesh>

        {/* Tapered Conical Screw-Suction Liner Nose (the hallmark Hidrostal cone!) */}
        <mesh position={[0.34, 0, 0]} rotation={[0, 0, -Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.24, 0.45, 0.44, 24]} />
          <meshStandardMaterial
            color="#f8fafc"
            transparent
            opacity={dimmed ? 0.2 : 0.58}
            roughness={0.4}
          />
          <Edges threshold={15} color={edgeColor} />
        </mesh>

        {/* Spinning Internal Helical Screw-Centrifugal Impeller Auger */}
        <group ref={impellerRef} position={[0.14, 0, 0]}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.09, 0.14, 0.68, 14]} />
            <meshStandardMaterial color="#1B64D8" />
          </mesh>
          <mesh geometry={screwGeo}>
            <meshStandardMaterial color="#0284c7" metalness={0.45} roughness={0.28} />
          </mesh>
        </group>

        {/* Front Axial Suction Flange Spool (ANSI DN200 bolted ring) */}
        <mesh position={[0.64, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.24, 0.24, 0.2, 18]} />
          <meshStandardMaterial color="#ffffff" />
          <Edges threshold={16} color="#1B64D8" />
        </mesh>
        <mesh position={[0.74, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.36, 0.36, 0.07, 18]} />
          <meshStandardMaterial color="#cbd5e1" />
          <Edges threshold={16} color="#1B64D8" />
        </mesh>

        {/* Top Tangential Vertical Discharge Nozzle + Bolted ANSI Flange + Control Valve */}
        <group position={[-0.04, 0.52, -0.14]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.18, 0.2, 0.56, 16]} />
            <meshStandardMaterial color="#ffffff" />
            <Edges threshold={16} color="#1B64D8" />
          </mesh>
          <mesh position={[0, 0.28, 0]}>
            <cylinderGeometry args={[0.3, 0.3, 0.07, 16]} />
            <meshStandardMaterial color="#cbd5e1" />
            <Edges threshold={16} color="#1B64D8" />
          </mesh>
          {/* Actuated Control Valve (FCV-103) */}
          <mesh position={[0.28, 0.14, 0]}>
            <cylinderGeometry args={[0.18, 0.18, 0.12, 14]} />
            <meshStandardMaterial color="#10b981" />
            <Edges threshold={16} color="#065f46" />
          </mesh>
          <mesh ref={valveStemRef} position={[0.28, 0.24, 0]}>
            <cylinderGeometry args={[0.035, 0.035, 0.24, 8]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
        </group>
      </group>

      {/* Realtime Hydraulic Flow Pulse Ring */}
      <mesh ref={pulseRingRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}>
        <ringGeometry args={[1.42, isSelected ? 1.68 : 1.54, 36]} />
        <meshBasicMaterial color={isSelected ? '#1B64D8' : statusColor} transparent opacity={0.78} />
      </mesh>

      {showLabel && !dimmed && (
        <Html position={[0, 2.15 + explode, 0]} center distanceFactor={32}>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onSelect();
            }}
            className={`px-2.5 py-1 rounded-md font-mono text-[10px] font-bold whitespace-nowrap border shadow-sm ${
              isSelected
                ? 'bg-cobalt-600 text-white border-cobalt-700'
                : 'bg-white/95 text-emerald-800 border-emerald-400'
            }`}
          >
            {labelText || `${asset.id} • ${rpm} RPM • ${flowM3H} m³/h • ${pressureBar.toFixed(1)} bar`}
          </button>
        </Html>
      )}
    </group>
  );
}

/**
 * Procedural-mode wrapper for P-103 with twin vertical booster scrubbers behind the Hidrostal skid.
 */
export function RealtimePumpModel(props: HidrostalPumpProps) {
  const { asset, positionOverride, showAuxiliaryDrums = true, dimmed, isSelected, onSelect, showLabel, exploded, reducedMotion } = props;
  const pos = positionOverride ?? asset.position;
  const edgeColor = isSelected ? '#1B64D8' : '#475569';

  return (
    <group position={pos}>
      {showAuxiliaryDrums && (
        <group>
          {[-2.2, 0.25].map((xOff, vIdx) => (
            <group key={vIdx} position={[xOff, 0, -2.5]}>
              <mesh position={[0, 2.2, 0]} castShadow>
                <cylinderGeometry args={[0.78, 0.78, 4.2, 20]} />
                <meshStandardMaterial color="#f8fafc" roughness={0.78} transparent opacity={dimmed ? 0.25 : 1} />
                <Edges threshold={14} color={edgeColor} />
              </mesh>
              <mesh position={[0, 4.3, 0]}>
                <sphereGeometry args={[0.78, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
                <meshStandardMaterial color="#ffffff" />
                <Edges threshold={14} color={edgeColor} />
              </mesh>
            </group>
          ))}
        </group>
      )}

      <HidrostalMotorPumpUnit
        asset={asset}
        positionOverride={[0, 0, 0]}
        scale={1.72}
        isSelected={isSelected}
        onSelect={onSelect}
        showLabel={showLabel}
        dimmed={dimmed}
        exploded={exploded}
        reducedMotion={reducedMotion}
      />
    </group>
  );
}
