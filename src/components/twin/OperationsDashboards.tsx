'use client';

import React, { useState } from 'react';
import {
  Wrench,
  CheckCircle2,
  AlertTriangle,
  ShieldAlert,
  TrendingUp,
  ArrowRight,
  MapPin,
  Bot,
} from 'lucide-react';
import { TwinAsset, SafetyEvent, computeDeterministicAssetDiagnostics } from '@/data/oilGasTwinData';

export interface WorkOrder {
  id: string;
  assetId: string;
  title: string;
  priority: 'Critical' | 'High' | 'Scheduled';
  status: 'Awaiting Approval' | 'Approved & Sent to CMMS';
  sopRef: string;
  createdAt: string;
}

export function MaintenanceDashboard({
  assets,
  workOrders,
  onApproveWorkOrder,
  onFocusAsset,
  onAskSlm,
}: {
  assets: TwinAsset[];
  workOrders: WorkOrder[];
  onApproveWorkOrder: (woId: string) => void;
  onFocusAsset: (assetId: string) => void;
  onAskSlm: (prompt: string) => void;
}) {
  const c204 = assets.find((a) => a.id === 'C-204') || assets[0];
  const diag = computeDeterministicAssetDiagnostics(c204);
  const vibHistory = c204.sensors.find((s) => s.id === 'VT-204A')?.history || [2.4, 3.1, 4.0, 5.1, 6.0, 6.84];
  const tempHistory = c204.sensors.find((s) => s.id === 'TT-204B')?.history || [74.5, 78.2, 82.0, 86.4, 90.8, 94.2];

  return (
    <div data-lenis-prevent className="p-4 sm:p-6 space-y-6 bg-[#F2F2EE] text-[#141517] h-full overflow-y-auto overscroll-contain">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DEDED8] pb-4">
        <div>
          <span className="font-mono text-[11px] font-semibold text-[#B45309]">
            PREDICTIVE MAINTENANCE &amp; CMMS APPROVAL WORKFLOW (SIMULATED TELEMETRY)
          </span>
          <h2 className="text-xl sm:text-2xl font-semibold text-[#141517] mt-0.5">
            Compressor C-204 Early Fault Detection &amp; Intervention Pathway
          </h2>
        </div>
        <button
          onClick={() => onFocusAsset('C-204')}
          className="px-3.5 py-2 rounded-[3px] bg-[#0D47A1] hover:bg-[#093680] text-white font-mono text-xs font-medium flex items-center gap-1.5"
        >
          <MapPin className="w-4 h-4" /> Locate C-204 in 3D Twin
        </button>
      </div>

      {/* Operational Improvement Pathway */}
      <div className="grid grid-cols-1 md:grid-cols-5 border border-[#DEDED8] divide-y md:divide-y-0 md:divide-x divide-[#DEDED8] bg-[#FAFAF8]">
        {[
          { step: '01', title: 'Early Detection', detail: 'VT-204A 6.84 mm/s + TT-204B 94.2°C' },
          { step: '02', title: 'Planned Intervention', detail: 'SOP-COMP-204 + LOTO-204-MECH' },
          { step: '03', title: 'Reduced Unplanned Failure', detail: 'Avoids inner-race spalling' },
          { step: '04', title: 'Higher Asset Availability', detail: '12h planned vs 52h emergency' },
          { step: '05', title: 'Production Continuity', detail: 'Protected CDU feed throughput' },
        ].map((item, idx) => (
          <div key={item.step} className="p-3.5 relative">
            <div className="font-mono text-[10px] font-semibold text-[#0D47A1]">STEP {item.step}</div>
            <div className="text-xs font-semibold text-[#141517] mt-1 flex items-center justify-between">
              <span>{item.title}</span>
              {idx < 4 && <ArrowRight className="w-3.5 h-3.5 text-[#7B7F86] hidden md:block" />}
            </div>
            <div className="text-[11px] text-[#5B5E64] mt-1">{item.detail}</div>
          </div>
        ))}
      </div>

      {/* C-204 Vibration & Bearing Thermal Progression */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 p-5 rounded-[3px] bg-[#FAFAF8] border border-[#DEDED8] space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-mono text-xs font-semibold text-[#141517]">
                C-204 Sensor Drift Progression (Simulated 14-Day Window)
              </div>
              <div className="text-[11px] text-[#5B5E64]">{diag.modelBasis}</div>
            </div>
            <span className="px-2.5 py-1 border border-[#C83E2B] bg-[#FAFAF8] font-mono text-xs font-semibold text-[#C83E2B]">
              RUL: {diag.rulHours} hrs
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="p-3.5 rounded-[2px] bg-[#F2F2EE] border border-[#DEDED8]">
              <div className="text-[10px] font-mono text-[#5B5E64]">VIBRATION RMS (VT-204A) · LIM 5.5</div>
              <div className="text-lg font-mono font-semibold text-[#C83E2B] mt-1">{c204.vibrationMmS} mm/s</div>
              <div className="flex items-end gap-1.5 h-16 pt-3">
                {vibHistory.map((v, i) => (
                  <div key={i} className="flex-1 flex flex-col items-center gap-1">
                    <div
                      style={{ height: `${Math.min(100, Math.round((v / 8) * 100))}%` }}
                      className={`w-full ${v > 5.5 ? 'bg-[#C83E2B]' : 'bg-[#0D47A1]'}`}
                    />
                    <span className="text-[9px] font-mono text-[#5B5E64]">{v}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-3.5 rounded-[2px] bg-[#F2F2EE] border border-[#DEDED8]">
              <div className="text-[10px] font-mono text-[#5B5E64]">BEARING TEMP (TT-204B) · LIM 88°C</div>
              <div className="text-lg font-mono font-semibold text-[#B45309] mt-1">{c204.temperatureC} °C</div>
              <div className="flex items-end gap-1.5 h-16 pt-3">
                {tempHistory.map((tVal, i) => (
                  <div key={i} className="flex-1 flex flex-col items-center gap-1">
                    <div
                      style={{ height: `${Math.min(100, Math.round(((tVal - 60) / 45) * 100))}%` }}
                      className={`w-full ${tVal > 88 ? 'bg-[#B45309]' : 'bg-[#156D46]'}`}
                    />
                    <span className="text-[9px] font-mono text-[#5B5E64]">{tVal}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <button
            onClick={() => onAskSlm('Why is Compressor C-204 showing abnormal vibration?')}
            className="w-full py-2.5 rounded-[3px] bg-[#F2F2EE] hover:bg-[#E8E8E2] border border-[#DEDED8] text-xs font-mono font-medium text-[#141517] flex items-center justify-center gap-2 transition-colors"
          >
            <Bot className="w-4 h-4 text-[#0D47A1]" /> Retrieve C-204 RCA &amp; SOP-COMP-204 in Local SLM
          </button>
        </div>

        {/* Human Approval -> CMMS Work Order Queue */}
        <div className="lg:col-span-5 p-5 rounded-[3px] bg-[#FAFAF8] border border-[#DEDED8] space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs font-semibold text-[#141517] flex items-center gap-2">
              <Wrench className="w-4 h-4 text-[#0D47A1]" /> CMMS Work Order Queue
            </span>
            <span className="font-mono text-[10px] font-semibold text-[#B45309]">APPROVAL GATE</span>
          </div>

          <div className="space-y-2.5">
            {workOrders.map((wo) => (
              <div key={wo.id} className="p-3.5 rounded-[2px] bg-[#F2F2EE] border border-[#DEDED8] space-y-2">
                <div className="flex items-center justify-between font-mono text-[10px]">
                  <span className="text-[#0D47A1] font-semibold">{wo.id} · {wo.assetId}</span>
                  <span
                    className={`px-2 py-0.5 border font-semibold ${
                      wo.priority === 'Critical'
                        ? 'border-[#C83E2B] text-[#C83E2B] bg-[#FAFAF8]'
                        : 'border-[#B45309] text-[#B45309] bg-[#FAFAF8]'
                    }`}
                  >
                    {wo.priority}
                  </span>
                </div>
                <div className="text-xs font-medium text-[#141517]">{wo.title}</div>
                <div className="text-[10px] font-mono text-[#5B5E64]">Ref: {wo.sopRef} · {wo.createdAt}</div>

                {wo.status === 'Awaiting Approval' ? (
                  <button
                    onClick={() => onApproveWorkOrder(wo.id)}
                    className="w-full py-2 rounded-[2px] bg-[#156D46] hover:bg-[#115838] text-white font-mono text-[11px] font-medium transition-colors"
                  >
                    Approve &amp; Dispatch to SAP PM / CMMS
                  </button>
                ) : (
                  <div className="flex items-center gap-1.5 text-[#156D46] font-mono text-[11px] font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Dispatched to CMMS (Logged)
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function ProductionDashboard({ onAskSlm }: { onAskSlm: (prompt: string) => void }) {
  const [baselineUnplannedHrs, setBaselineUnplannedHrs] = useState(140);
  const [earlyInterventionFactor, setEarlyInterventionFactor] = useState(40);
  const [hourlyMarginUsd, setHourlyMarginUsd] = useState(48000);

  const avoidedHours = Math.round(baselineUnplannedHrs * (earlyInterventionFactor / 100));
  const scenarioDowntimeHrs = baselineUnplannedHrs - avoidedHours;
  const modeledExposureSaved = avoidedHours * hourlyMarginUsd;
  const scenarioAvailability = Math.min(99.6, Number((94.8 + (avoidedHours / 8760) * 100).toFixed(2)));

  const kpis = [
    { label: 'Overall Equipment Effectiveness (OEE)', value: '88.4%', tag: 'SIMULATED PLANT KPI' },
    { label: 'Production Throughput', value: '1,420 m³/h', tag: 'HEADER PL-401' },
    { label: 'Equipment Availability', value: `${scenarioAvailability}%`, tag: 'SCENARIO MODELED' },
    { label: 'Planned vs Unplanned Downtime', value: '48h / 84h', tag: 'TRAILING 12M (SIM)' },
    { label: 'Mean Time Between Failures (MTBF)', value: '2,140 hrs', tag: 'ROTATING FLEET' },
    { label: 'Mean Time To Repair (MTTR)', value: '11.4 hrs', tag: 'PLANNED INTERVENTION' },
    { label: 'Maintenance Backlog', value: '14 Work Orders', tag: '2 PRIORITY' },
    { label: 'Energy Consumption', value: '4.82 MW', tag: 'SUBSTATION CR-901' },
    { label: 'Asset Health Score', value: '91.6 / 100', tag: 'C-204 WEIGHTED' },
    { label: 'Predicted Maintenance Requirements', value: '2 Assets', tag: 'C-204, TK-102' },
    { label: 'Production Loss Exposure (C-204)', value: `$${(52 * hourlyMarginUsd).toLocaleString()}`, tag: 'IF UNMITIGATED' },
  ];

  return (
    <div data-lenis-prevent className="p-4 sm:p-6 space-y-6 bg-[#F2F2EE] text-[#141517] h-full overflow-y-auto overscroll-contain">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DEDED8] pb-4">
        <div>
          <span className="font-mono text-[11px] font-semibold text-[#0D47A1]">
            PRODUCTION &amp; DOWNTIME ECONOMICS (SIMULATED + CONFIGURABLE MODEL)
          </span>
          <h2 className="text-xl sm:text-2xl font-semibold text-[#141517] mt-0.5">
            Plant Availability, Throughput &amp; Scenario Calculator
          </h2>
        </div>
        <button
          onClick={() => onAskSlm('What is the potential production impact of C-204 failure?')}
          className="px-3.5 py-2 rounded-[3px] bg-[#0D47A1] hover:bg-[#093680] text-white font-mono text-xs font-medium flex items-center gap-1.5"
        >
          <Bot className="w-4 h-4" /> Analyze Bottlenecks with SLM
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-[#DEDED8] bg-[#FAFAF8]">
        {kpis.map((k) => (
          <div key={k.label} className="p-3.5 border-b border-r border-[#DEDED8]">
            <div className="font-mono text-[10px] font-semibold text-[#0D47A1]">{k.tag}</div>
            <div className="font-mono text-xl font-semibold text-[#141517] mt-1">{k.value}</div>
            <div className="text-xs text-[#5B5E64] mt-1">{k.label}</div>
          </div>
        ))}
      </div>

      <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-6 space-y-4">
          <div className="flex items-center gap-2 font-mono text-xs font-bold text-emerald-700">
            <TrendingUp className="w-4 h-4" /> CONFIGURABLE BASELINE-VS-SCENARIO ASSUMPTIONS
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Adjust plant baseline assumptions below to evaluate how planned intervention impacts downtime and production continuity. Results reflect user-configured scenario parameters, not guaranteed customer outcomes.
          </p>

          <div>
            <div className="flex justify-between text-xs font-mono mb-1">
              <span>Baseline Annual Unplanned Downtime (hrs)</span>
              <span className="text-cobalt-600 font-bold">{baselineUnplannedHrs} hrs/yr</span>
            </div>
            <input
              type="range"
              min={40}
              max={300}
              step={10}
              value={baselineUnplannedHrs}
              onChange={(e) => setBaselineUnplannedHrs(Number(e.target.value))}
              className="w-full"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-mono mb-1">
              <span>Assumed Conversion to Planned Maintenance (%)</span>
              <span className="text-cobalt-600 font-bold">{earlyInterventionFactor}%</span>
            </div>
            <input
              type="range"
              min={15}
              max={65}
              step={5}
              value={earlyInterventionFactor}
              onChange={(e) => setEarlyInterventionFactor(Number(e.target.value))}
              className="w-full"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-mono mb-1">
              <span>Unit Downtime Production Margin ($/hr)</span>
              <span className="text-cobalt-600 font-bold">${hourlyMarginUsd.toLocaleString()}/hr</span>
            </div>
            <input
              type="range"
              min={15000}
              max={120000}
              step={3000}
              value={hourlyMarginUsd}
              onChange={(e) => setHourlyMarginUsd(Number(e.target.value))}
              className="w-full"
            />
          </div>
        </div>

        <div className="lg:col-span-6 p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
          <div className="font-mono text-xs text-slate-500">
            SCENARIO COMPARISON (SUBJECT TO PROCESS ENGINEERING VALIDATION)
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3.5 rounded-lg bg-white border border-slate-200">
              <div className="text-[10px] font-mono text-slate-500">BASELINE UNPLANNED</div>
              <div className="font-mono text-2xl font-extrabold text-amber-700 mt-1">{baselineUnplannedHrs} hrs</div>
            </div>
            <div className="p-3.5 rounded-lg bg-white border border-emerald-300">
              <div className="text-[10px] font-mono text-emerald-700">WITH EARLY INTERVENTION</div>
              <div className="font-mono text-2xl font-extrabold text-emerald-700 mt-1">{scenarioDowntimeHrs} hrs</div>
            </div>
          </div>
          <div className="p-4 rounded-xl bg-cobalt-50 border border-cobalt-200">
            <div className="font-mono text-[10px] font-bold text-cobalt-700">MODELED ANNUAL EXPOSURE MITIGATED</div>
            <div className="font-mono text-3xl font-extrabold text-navy-900 mt-1">
              ${modeledExposureSaved.toLocaleString()} / yr
            </div>
            <div className="text-[11px] text-slate-600 mt-1">
              {avoidedHours} unplanned hours converted to planned turnaround windows.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function SafetyDashboard({
  safetyEvents,
  onAcknowledgeEvent,
  onHighlightAsset,
  onAskSlm,
}: {
  safetyEvents: SafetyEvent[];
  onAcknowledgeEvent: (eventId: string) => void;
  onHighlightAsset: (assetId: string) => void;
  onAskSlm: (prompt: string) => void;
}) {
  return (
    <div data-lenis-prevent className="p-4 sm:p-6 space-y-6 bg-[#F2F2EE] text-[#141517] h-full overflow-y-auto overscroll-contain">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DEDED8] pb-4">
        <div>
          <span className="font-mono text-[11px] font-semibold text-[#C83E2B]">
            DETERMINISTIC HSE &amp; SAFETY INSTRUMENTATION MONITOR
          </span>
          <h2 className="text-xl sm:text-2xl font-semibold text-[#141517] mt-0.5">
            Industrial Safety Dashboard
          </h2>
          <p className="text-xs text-[#5B5E64] mt-1">
            Safety-critical alarms are governed by deterministic SIS/PLC logic. Local SLM contextualizes alerts without replacing safety interlocks.
          </p>
        </div>
        <button
          onClick={() => onAskSlm('Which SOP applies to this LPG pressure alarm?')}
          className="px-3.5 py-2 rounded-[3px] bg-[#0D47A1] hover:bg-[#093680] text-white font-mono text-xs font-medium flex items-center gap-1.5"
        >
          <Bot className="w-4 h-4" /> Retrieve HSE Emergency SOP
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: 'Gas Leak Detectors (GD-Series)', value: '18% LEL Peak (VS-302)', status: 'Pre-Alarm' },
          { label: 'Fire & Smoke Vision AI', value: '0 Active Detections', status: 'Clear' },
          { label: 'ESD & Deluge Interlocks', value: 'Armed (Deterministic SIS)', status: 'Ready' },
          { label: 'PPE Compliance (Vision AI)', value: '1 Zone Review (PR-04)', status: 'Action' },
        ].map((card) => (
          <div key={card.label} className="p-3.5 rounded-xl bg-white border border-slate-200 shadow-2xs">
            <div className="text-[10px] font-mono font-bold text-cobalt-600 uppercase">{card.status}</div>
            <div className="font-mono text-sm font-bold text-navy-900 mt-1">{card.value}</div>
            <div className="text-[11px] text-slate-500 mt-1">{card.label}</div>
          </div>
        ))}
      </div>

      <div className="space-y-3">
        {safetyEvents.map((ev) => (
          <div
            key={ev.eventId}
            className={`p-4 rounded-2xl border space-y-2.5 bg-white shadow-2xs ${
              ev.severity === 'Critical'
                ? 'border-red-300 bg-red-50/30'
                : ev.severity === 'Warning'
                ? 'border-amber-300 bg-amber-50/30'
                : 'border-slate-200'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                <span
                  className={`px-2 py-0.5 rounded font-bold ${
                    ev.severity === 'Critical'
                      ? 'bg-red-100 text-red-700'
                      : ev.severity === 'Warning'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-cobalt-50 text-cobalt-700'
                  }`}
                >
                  {ev.severity.toUpperCase()}
                </span>
                <span className="font-bold text-navy-900">{ev.eventId}</span>
                <span className="text-slate-500">• {ev.category}</span>
                <span className="text-cobalt-700 font-semibold">• Asset {ev.assetId} ({ev.zone})</span>
              </div>
              <span className="font-mono text-[11px] text-slate-500">{ev.timestamp}</span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 text-xs">
              <div className="lg:col-span-4">
                <div className="text-[10px] font-mono text-slate-500">EVIDENCE SOURCE</div>
                <div className="text-navy-900 mt-0.5">{ev.evidenceSource}</div>
                <div className="text-[10px] font-mono text-emerald-700 mt-1">Logic: {ev.deterministicRule}</div>
              </div>
              <div className="lg:col-span-5">
                <div className="text-[10px] font-mono text-slate-500">RECOMMENDED RESPONSE</div>
                <div className="text-slate-700 mt-0.5">{ev.recommendedResponse}</div>
              </div>
              <div className="lg:col-span-3 flex flex-col justify-between gap-2">
                <div>
                  <div className="text-[10px] font-mono text-slate-500">ASSIGNED ROLE</div>
                  <div className="font-semibold text-navy-900">{ev.assignedRole}</div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => onHighlightAsset(ev.assetId)}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-cobalt-600 text-xs font-mono text-cobalt-700 hover:text-white border border-slate-200"
                  >
                    Highlight in 3D
                  </button>
                  {!ev.acknowledged ? (
                    <button
                      onClick={() => onAcknowledgeEvent(ev.eventId)}
                      className="px-2.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-xs font-mono font-bold text-white flex items-center gap-1"
                    >
                      <AlertTriangle className="w-3 h-3" /> Acknowledge
                    </button>
                  ) : (
                    <span className="px-2.5 py-1.5 rounded-lg bg-emerald-100 text-emerald-700 font-mono text-xs font-bold flex items-center gap-1">
                      <ShieldAlert className="w-3 h-3" /> Acknowledged
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
