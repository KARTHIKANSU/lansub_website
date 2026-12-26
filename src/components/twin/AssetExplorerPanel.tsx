'use client';

import React from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Gauge,
  Layers,
  Sparkles,
  Thermometer,
  Wrench,
} from 'lucide-react';
import { TwinAsset, computeDeterministicAssetDiagnostics } from '@/data/oilGasTwinData';

interface AssetExplorerPanelProps {
  asset: TwinAsset;
  isolateSelected: boolean;
  onToggleIsolate: () => void;
  explodedView: boolean;
  onToggleExploded: () => void;
  onAskSlmAboutAsset: (assetId: string) => void;
}

export function AssetExplorerPanel({
  asset,
  isolateSelected,
  onToggleIsolate,
  explodedView,
  onToggleExploded,
  onAskSlmAboutAsset,
}: AssetExplorerPanelProps) {
  const diag = computeDeterministicAssetDiagnostics(asset);

  const statusStyle =
    asset.operatingStatus === 'Critical'
      ? 'bg-red-50 text-red-700 border-red-200'
      : asset.operatingStatus === 'Warning'
      ? 'bg-amber-50 text-amber-800 border-amber-200'
      : 'bg-emerald-50 text-emerald-700 border-emerald-200';

  return (
    <div
      data-lenis-prevent
      data-lenis-prevent-wheel
      data-lenis-prevent-touch
      onWheel={(e) => e.stopPropagation()}
      className="h-full flex flex-col bg-[#FAFAF8] text-[#141517] lg:border-l border-[#DEDED8] overflow-y-auto overscroll-contain"
    >
      {/* Header */}
      <div className="p-4 border-b border-[#DEDED8] space-y-2.5 bg-[#F2F2EE]">
        <div className="flex items-center justify-between gap-2">
          <span className="px-2 py-0.5 border border-[#DEDED8] bg-[#FAFAF8] font-mono text-[10px] font-semibold text-[#5B5E64]">
            SIMULATED TELEMETRY
          </span>
          <span
            className={`px-2 py-0.5 border font-mono text-[10px] font-semibold ${
              asset.operatingStatus === 'Critical'
                ? 'bg-[#FAFAF8] border-[#C83E2B] text-[#C83E2B]'
                : asset.operatingStatus === 'Warning'
                ? 'bg-[#FAFAF8] border-[#B45309] text-[#B45309]'
                : 'bg-[#FAFAF8] border-[#156D46] text-[#156D46]'
            }`}
          >
            {asset.operatingStatus.toUpperCase()}
          </span>
        </div>

        <div>
          <div className="font-mono text-[11px] text-[#0D47A1] font-semibold">{`${asset.id} // ${asset.pidRef}`}</div>
          <h3 className="text-base font-semibold text-[#141517] leading-snug mt-0.5">{asset.name}</h3>
          <p className="text-[11px] text-[#5B5E64] mt-1 leading-relaxed">{asset.description}</p>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            onClick={onToggleIsolate}
            className={`px-2.5 py-2 rounded-[2px] font-mono text-[11px] font-medium border flex items-center justify-center gap-1.5 transition-colors ${
              isolateSelected
                ? 'bg-[#002855] border-[#002855] text-[#FAFAF8]'
                : 'bg-[#FAFAF8] border-[#DEDED8] text-[#141517] hover:border-[#002855]'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>{isolateSelected ? 'Isolated' : 'Isolate Asset'}</span>
          </button>
          <button
            onClick={onToggleExploded}
            className={`px-2.5 py-2 rounded-[2px] font-mono text-[11px] font-medium border flex items-center justify-center gap-1.5 transition-colors ${
              explodedView
                ? 'bg-[#0D47A1] border-[#0D47A1] text-white'
                : 'bg-[#FAFAF8] border-[#DEDED8] text-[#141517] hover:border-[#141517]'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>{explodedView ? 'Exploded ON' : 'Exploded View'}</span>
          </button>
        </div>
      </div>

      {/* Asset Information Fields */}
      <div className="p-4 border-b border-[#DEDED8] space-y-2">
        <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5B5E64]">
          Asset Registry &amp; State
        </div>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="p-2.5 rounded-[2px] bg-[#F2F2EE] border border-[#DEDED8]">
            <div className="text-[10px] font-mono text-[#7B7F86]">Asset ID</div>
            <div className="font-mono font-semibold text-[#141517] mt-0.5">{asset.id}</div>
          </div>
          <div className="p-2.5 rounded-[2px] bg-[#F2F2EE] border border-[#DEDED8]">
            <div className="text-[10px] font-mono text-[#7B7F86]">Asset Type</div>
            <div className="font-medium text-[#141517] mt-0.5 truncate">{asset.assetType}</div>
          </div>
          <div className="p-2.5 rounded-[2px] bg-[#F2F2EE] border border-[#DEDED8]">
            <div className="text-[10px] font-mono text-[#7B7F86]">Level (Sim)</div>
            <div className="font-mono font-semibold text-[#0D47A1] mt-0.5">
              {asset.productLevelPct !== null ? `${asset.productLevelPct.toFixed(1)}%` : 'N/A (Process)'}
            </div>
          </div>
          <div className="p-2.5 rounded-[2px] bg-[#F2F2EE] border border-[#DEDED8]">
            <div className="text-[10px] font-mono text-[#7B7F86]">Temperature (Sim)</div>
            <div className="font-mono font-semibold text-[#B45309] mt-0.5 flex items-center gap-1">
              <Thermometer className="w-3 h-3" /> {asset.temperatureC.toFixed(1)} °C
            </div>
          </div>
          <div className="p-2.5 rounded-[2px] bg-[#F2F2EE] border border-[#DEDED8]">
            <div className="text-[10px] font-mono text-[#7B7F86]">Pressure (Sim)</div>
            <div className="font-mono font-semibold text-[#141517] mt-0.5 flex items-center gap-1">
              <Gauge className="w-3 h-3 text-[#0D47A1]" /> {asset.pressureBar.toFixed(2)} bar
            </div>
          </div>
          <div className="p-2.5 rounded-[2px] bg-[#F2F2EE] border border-[#DEDED8]">
            <div className="text-[10px] font-mono text-[#7B7F86]">Corrosion</div>
            <div
              className={`font-mono font-semibold mt-0.5 ${
                asset.corrosionStatus === 'Warning' ? 'text-[#B45309]' : 'text-[#156D46]'
              }`}
            >
              {asset.corrosionStatus}
            </div>
          </div>
          <div className="p-2.5 rounded-[2px] bg-[#F2F2EE] border border-[#DEDED8]">
            <div className="text-[10px] font-mono text-[#7B7F86]">Inspection</div>
            <div
              className={`font-mono font-semibold mt-0.5 ${
                asset.inspectionStatus === 'Due' ? 'text-[#B45309]' : 'text-[#156D46]'
              }`}
            >
              {asset.inspectionStatus}
            </div>
          </div>
          <div className="p-2.5 rounded-[2px] bg-[#F2F2EE] border border-[#DEDED8]">
            <div className="text-[10px] font-mono text-[#7B7F86]">Maintenance</div>
            <div
              className={`font-mono font-semibold mt-0.5 ${
                asset.maintenanceStatus === 'Required' ? 'text-[#C83E2B]' : 'text-[#156D46]'
              }`}
            >
              {asset.maintenanceStatus}
            </div>
          </div>
        </div>
      </div>

      {/* Deterministic Physics Predictive Readout */}
      <div className="p-4 border-b border-[#DEDED8] space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5B5E64]">
            Deterministic Physics Engine
          </span>
          <span className="font-mono text-[10px] font-semibold text-[#0D47A1]">VALIDATED</span>
        </div>
        <div className="p-3 rounded-[2px] bg-[#F2F2EE] border border-[#DEDED8] space-y-2">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-[#5B5E64]">Anomaly Score</span>
            <span className={diag.anomalyScore > 60 ? 'text-[#C83E2B] font-semibold' : 'text-[#156D46] font-semibold'}>
              {diag.anomalyScore}%
            </span>
          </div>
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-[#5B5E64]">Estimated RUL</span>
            <span className="text-[#141517] font-semibold">{diag.rulHours.toLocaleString()} hrs</span>
          </div>
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-[#5B5E64]">Failure Risk Index</span>
            <span className={diag.failureRiskPct > 40 ? 'text-[#B45309] font-semibold' : 'text-[#0D47A1] font-semibold'}>
              {diag.failureRiskPct}%
            </span>
          </div>
          <div className="text-[10px] text-[#5B5E64] border-t border-[#DEDED8] pt-2 leading-relaxed">
            {diag.modelBasis}
          </div>
        </div>
      </div>

      {/* Live IIoT Sensors */}
      <div className="p-4 space-y-3 flex-grow">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5B5E64]">
            IIoT Channels ({asset.sensors.length})
          </span>
          <span className="font-mono text-[10px] text-[#7B7F86]">OPC-UA / MQTT / PLC</span>
        </div>

        <div className="space-y-2">
          {asset.sensors.map((sensor) => {
            const maxHist = Math.max(...sensor.history, sensor.thresholdHigh);
            return (
              <div key={sensor.id} className="p-3 rounded-[2px] bg-[#F2F2EE] border border-[#DEDED8] space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-mono text-xs font-semibold text-[#141517] flex items-center gap-1.5">
                      {sensor.status === 'Critical' ? (
                        <AlertTriangle className="w-3.5 h-3.5 text-[#C83E2B]" />
                      ) : (
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#156D46]" />
                      )}
                      <span>{sensor.id}</span>
                    </div>
                    <div className="text-[10px] font-mono text-[#7B7F86]">
                      {sensor.category} · {sensor.protocol}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-mono text-sm font-semibold text-[#0D47A1]">
                      {sensor.value} <span className="text-[10px] font-normal text-[#5B5E64]">{sensor.unit}</span>
                    </div>
                    <div className="text-[10px] font-mono text-[#7B7F86]">Hi Lim: {sensor.thresholdHigh}</div>
                  </div>
                </div>

                <div className="flex items-end gap-1 h-5 pt-1">
                  {sensor.history.map((val, i) => {
                    const pct = Math.max(15, Math.min(100, Math.round((val / maxHist) * 100)));
                    return (
                      <div
                        key={i}
                        style={{ height: `${pct}%` }}
                        className={`flex-1 ${
                          sensor.status === 'Critical'
                            ? 'bg-[#C83E2B]'
                            : sensor.status === 'Warning'
                            ? 'bg-[#B45309]'
                            : 'bg-[#0D47A1]'
                        }`}
                      />
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        <button
          onClick={() => onAskSlmAboutAsset(asset.id)}
          className="w-full py-2.5 px-3 rounded-[3px] bg-[#002855] hover:bg-[#0D47A1] text-[#FAFAF8] text-xs font-medium flex items-center justify-center gap-2 transition-colors"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Inspect {asset.id} with Local SLM</span>
        </button>

        <div className="text-[10px] font-mono text-[#5B5E64] flex items-center gap-1.5 pt-1">
          <Wrench className="w-3 h-3" />
          <span>Last: {asset.lastInspectionDate} · Next: {asset.nextInspectionDue}</span>
        </div>
        <div className="text-[10px] font-mono text-[#7B7F86] flex items-center gap-1.5">
          <Activity className="w-3 h-3" />
          <span>Simulated IIoT telemetry active (PLC bridge ready)</span>
        </div>
      </div>
    </div>
  );
}
