'use client';

import React, { useState } from 'react';
import { PlatformData } from '@/data/lansubData';

export function PlatformSandboxes({ type }: { type: PlatformData['simulatorType'] }) {
  const [rpm, setRpm] = useState(3600);
  const [temp, setTemp] = useState(74);
  const [gisPin, setGisPin] = useState<1 | 2 | 3>(1);
  const [visionOverlay, setVisionOverlay] = useState(true);
  const [slmTopic, setSlmTopic] = useState<'loto' | 'mill'>('loto');

  if (type === 'digital-twin') {
    const stress = ((rpm - 1800) / 3600) * 0.5 + ((temp - 55) / 70) * 0.5;
    const vib = (1.4 + stress * 4.8).toFixed(2);
    const rul = Math.max(48, Math.round(1800 * (1 - stress * 0.88)));
    const risk = Math.min(94, Math.round(1 + stress * 68));
    const isDrift = stress > 0.68;

    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-5 space-y-5">
          <div className="text-[11px] font-mono font-semibold text-[#5B5E64] uppercase">
            ROTATING TRAIN LOAD PARAMETERS (SIMULATED)
          </div>
          <div>
            <div className="flex justify-between text-xs font-mono mb-1.5">
              <span>Compressor Shaft RPM</span>
              <span className="font-semibold text-[#0D47A1]">{rpm.toLocaleString()} RPM</span>
            </div>
            <input
              type="range"
              min={1800}
              max={5400}
              step={100}
              value={rpm}
              onChange={(e) => setRpm(Number(e.target.value))}
              className="w-full"
            />
          </div>
          <div>
            <div className="flex justify-between text-xs font-mono mb-1.5">
              <span>Bearing Housing Temp (°C)</span>
              <span className="font-semibold text-[#0D47A1]">{temp} °C</span>
            </div>
            <input
              type="range"
              min={55}
              max={125}
              step={1}
              value={temp}
              onChange={(e) => setTemp(Number(e.target.value))}
              className="w-full"
            />
          </div>
        </div>
        <div className="lg:col-span-7 bg-[#F2F2EE] border border-[#DEDED8] p-5 font-mono text-xs space-y-3">
          <div className="flex items-center justify-between border-b border-[#DEDED8] pb-2.5">
            <span className="font-semibold text-[#141517]">DETERMINISTIC DIAGNOSTIC</span>
            <span
              className={`px-2 py-0.5 border font-semibold ${
                isDrift
                  ? 'bg-[#FAFAF8] border-[#B45309] text-[#B45309]'
                  : 'bg-[#FAFAF8] border-[#156D46] text-[#156D46]'
              }`}
            >
              {isDrift ? 'BEARING DRIFT' : 'NOMINAL'}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 bg-[#FAFAF8] border border-[#DEDED8]">
              <div className="text-[10px] text-[#7B7F86]">HARMONIC RMS</div>
              <div className="text-sm font-semibold text-[#141517] mt-0.5">{vib} mm/s</div>
            </div>
            <div className="p-3 bg-[#FAFAF8] border border-[#DEDED8]">
              <div className="text-[10px] text-[#7B7F86]">ESTIMATED RUL</div>
              <div className="text-sm font-semibold text-[#156D46] mt-0.5">{rul.toLocaleString()} hrs</div>
            </div>
            <div className="p-3 bg-[#FAFAF8] border border-[#DEDED8]">
              <div className="text-[10px] text-[#7B7F86]">FAILURE PROBABILITY</div>
              <div className="text-sm font-semibold text-[#0D47A1] mt-0.5">{risk}%</div>
            </div>
          </div>
          <div className="p-3 bg-[#FAFAF8] border border-[#DEDED8] font-sans text-xs text-[#141517]">
            {isDrift
              ? 'Alert: Elevated thermal and harmonic signature detected. Queueing bearing lubrication and load inspection.'
              : 'Rotor harmonics within envelope. Next preventive inspection scheduled in 61 days.'}
          </div>
        </div>
      </div>
    );
  }

  if (type === 'drone-satcom') {
    const pins = {
      1: {
        code: 'PIN #101 // RADIOMETRIC UAV + SAR',
        title: 'Sub-Surface Seal Micro-Leak Flagged',
        desc: 'Coordinates locked to 1.8 cm RTK accuracy. Draft SAP maintenance work order generated with drone orthomosaic attachment.',
      },
      2: {
        code: 'PIN #204 // LIDAR POINT CLOUD DIFF',
        title: 'North Bench Pit-Wall 14mm Displacement',
        desc: 'Multi-pass UAV LiDAR detected subtle bench creep. Haul route updated inside Connected Operations Center.',
      },
      3: {
        code: 'PIN #309 // THERMAL CORONA SCAN',
        title: 'High-Voltage Insulator +28°C Delta',
        desc: 'BVLOS drone inspection isolated phase-B splice overheating prior to feeder trip.',
      },
    };
    const d = pins[gisPin];

    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-7 bg-[#002855] text-[#FAFAF8] rounded-[3px] p-5 font-mono text-xs space-y-4 border border-[#003B7A]">
          <div className="flex items-center justify-between border-b border-[#003B7A] pb-2">
            <span className="text-[#8E939B] font-semibold">GIS ORBITAL &amp; UAV CORRIDOR MAP</span>
            <span>28.6139° N, 77.2090° E</span>
          </div>
          <div className="grid grid-cols-3 gap-3 pt-1">
            {[
              { id: 1 as const, tag: 'PIN #101 · KM-14', label: 'Thermal Plume' },
              { id: 2 as const, tag: 'PIN #204 · NORTH', label: 'LiDAR Slope Shift' },
              { id: 3 as const, tag: 'PIN #309 · TOWER 88', label: 'Insulator Hotspot' },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setGisPin(item.id)}
                className={`p-3 rounded-[2px] border text-left transition-colors ${
                  gisPin === item.id
                    ? 'bg-[#0D47A1] border-[#0D47A1] text-white'
                    : 'bg-white/5 hover:bg-white/10 border-white/15 text-[#D1D5DB]'
                }`}
              >
                <div className="text-[10px] opacity-75">{item.tag}</div>
                <div className="font-semibold mt-1">{item.label}</div>
              </button>
            ))}
          </div>
        </div>
        <div className="lg:col-span-5 bg-[#F2F2EE] border border-[#DEDED8] p-5 space-y-2">
          <span className="font-mono text-[10px] font-semibold text-[#0D47A1]">{d.code}</span>
          <h4 className="font-semibold text-base text-[#141517]">{d.title}</h4>
          <p className="text-xs text-[#5B5E64] leading-relaxed">{d.desc}</p>
        </div>
      </div>
    );
  }

  if (type === 'vision-ai') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-6 space-y-3">
          <div className="text-[11px] font-mono font-semibold text-[#141517]">TOGGLE CCTV STREAM MODE</div>
          <p className="text-xs text-[#5B5E64]">
            Preview how edge Vision checks PPE, exclusion zones, and thermal anomalies over existing RTSP camera feeds.
          </p>
          <div className="flex gap-2 pt-1">
            <button
              onClick={() => setVisionOverlay(true)}
              className={`px-4 py-2 rounded-[2px] text-xs font-medium border ${
                visionOverlay
                  ? 'bg-[#0D47A1] border-[#0D47A1] text-white'
                  : 'bg-[#FAFAF8] border-[#DEDED8] text-[#141517]'
              }`}
            >
              AI Vision Overlay ON
            </button>
            <button
              onClick={() => setVisionOverlay(false)}
              className={`px-4 py-2 rounded-[2px] text-xs font-medium border ${
                !visionOverlay
                  ? 'bg-[#0D47A1] border-[#0D47A1] text-white'
                  : 'bg-[#FAFAF8] border-[#DEDED8] text-[#141517]'
              }`}
            >
              Raw Legacy CCTV
            </button>
          </div>
        </div>
        <div className="lg:col-span-6 bg-[#002855] text-[#FAFAF8] rounded-[3px] p-5 font-mono text-xs space-y-3 border border-[#003B7A]">
          {visionOverlay ? (
            <>
              <div className="flex items-center justify-between text-[#7BA4E0]">
                <span>CAM-07 RTSP // EDGE INFERENCE ACTIVE</span>
                <span>LATENCY: 42ms</span>
              </div>
              <div className="p-3 border border-white/15 bg-white/5 text-[#E5E7EB]">
                [TRACK #1] Operator PPE Verified: Helmet / FR Suit / Gloves
              </div>
              <div className="p-3 border border-[#B45309]/50 bg-[#B45309]/10 text-[#FCD34D]">
                [ZONE CHECK] Red-Zone Press Perimeter Clear · Interlock Armed
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center justify-between text-[#8E939B]">
                <span>CAM-07 RTSP // PASSIVE FEED</span>
                <span>NO INFERENCE</span>
              </div>
              <div className="p-4 border border-white/10 bg-white/5 text-[#8E939B]">
                Raw video recording only. Automated PPE detection and zone intrusion alerts are disabled.
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  if (type === 'enterprise-slm') {
    const text =
      slmTopic === 'loto'
        ? 'Isolate 415V breaker MCC-04B, verify zero-energy state, and bleed casing drain to closed flare header per internal P&ID-HC-09 (Rev 4).'
        : 'Reduce calender nip pressure by 8% and verify drive-side spherical roller bearing lubrication flow per Paper Mill SOP-PM-12.';

    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-5 space-y-3">
          <div className="text-[11px] font-mono font-semibold text-[#141517]">TEST ON-PREM SLM RETRIEVAL</div>
          <p className="text-xs text-[#5B5E64]">
            Select an SOP prompt to inspect grounded retrieval over local plant manuals with zero cloud calls.
          </p>
          <div className="space-y-2">
            <button
              onClick={() => setSlmTopic('loto')}
              className={`w-full text-left p-2.5 rounded-[2px] border text-xs font-medium text-[#141517] ${
                slmTopic === 'loto' ? 'border-[#0D47A1] bg-[#F2F2EE]' : 'border-[#DEDED8] bg-white hover:border-[#141517]'
              }`}
            >
              1. Hydrocracker Pump LOTO Procedure
            </button>
            <button
              onClick={() => setSlmTopic('mill')}
              className={`w-full text-left p-2.5 rounded-[2px] border text-xs font-medium text-[#141517] ${
                slmTopic === 'mill' ? 'border-[#0D47A1] bg-[#F2F2EE]' : 'border-[#DEDED8] bg-white hover:border-[#141517]'
              }`}
            >
              2. Paper Mill Calender Vibration SOP
            </button>
          </div>
        </div>
        <div className="lg:col-span-7 bg-[#002855] text-[#FAFAF8] rounded-[3px] p-5 font-mono text-xs space-y-2 border border-[#003B7A]">
          <div className="flex justify-between text-[#8E939B] text-[10px]">
            <span>NODE: LOCAL-ONPREM-GPU-01 (LANSUB-SLM-14B)</span>
            <span>EGRESS: 0 BYTES</span>
          </div>
          <p className="font-sans text-xs text-[#E5E7EB] leading-relaxed pt-1">
            <strong>Grounded Response:</strong> {text}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 border border-[#DEDED8] divide-y md:divide-y-0 md:divide-x divide-[#DEDED8] font-mono text-xs bg-[#FAFAF8]">
      <div className="p-4">
        <div className="text-[10px] text-[#7B7F86]">DIGITAL TWINS</div>
        <div className="text-lg font-semibold text-[#141517] mt-1">412 Active</div>
        <div className="text-[#156D46] mt-1">99.4% Health Index</div>
      </div>
      <div className="p-4">
        <div className="text-[10px] text-[#7B7F86]">GIS DRONE &amp; SATCOM</div>
        <div className="text-lg font-semibold text-[#141517] mt-1">1,840 km</div>
        <div className="text-[#0D47A1] mt-1">3 Pins Dispatched</div>
      </div>
      <div className="p-4">
        <div className="text-[10px] text-[#7B7F86]">VISION AI CAMERAS</div>
        <div className="text-lg font-semibold text-[#141517] mt-1">1,280 Feeds</div>
        <div className="text-[#156D46] mt-1">0 Open Alarms</div>
      </div>
      <div className="p-4 bg-[#002855] text-[#FAFAF8]">
        <div className="text-[10px] text-[#8E939B]">SOVEREIGN SLM</div>
        <div className="text-lg font-semibold mt-1">Air-Gapped</div>
        <div className="text-[#7BA4E0] mt-1">SAP / SCADA Synced</div>
      </div>
    </div>
  );
}
