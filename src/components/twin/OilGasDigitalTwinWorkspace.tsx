'use client';

import React, { useEffect, useRef, useState, useMemo } from 'react';
import Lenis from 'lenis';
import {
  Activity,
  Bot,
  Compass,
  Cpu,
  Database,
  Eye,
  Flame,
  Gauge,
  LayoutGrid,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  SlidersHorizontal,
  TrendingUp,
  Waypoints,
  Wrench,
} from 'lucide-react';
import {
  INITIAL_ASSETS,
  INITIAL_SAFETY_EVENTS,
  SCROLL_SCENES,
  TwinAsset,
  SafetyEvent,
  RagDocument,
} from '@/data/oilGasTwinData';
import { OilGasSceneCanvas } from '@/components/twin/OilGasSceneCanvas';
import type { TwinModelMode } from '@/lib/twin/stepLayoutMapping';
import { AssetExplorerPanel } from '@/components/twin/AssetExplorerPanel';
import { SovereignSlmCopilot } from '@/components/twin/SovereignSlmCopilot';
import {
  MaintenanceDashboard,
  ProductionDashboard,
  SafetyDashboard,
  WorkOrder,
} from '@/components/twin/OperationsDashboards';

type LeftNavSection =
  | 'overview'
  | 'tank-farm'
  | 'pipelines'
  | 'rotating-equipment'
  | 'refinery-units'
  | 'safety'
  | 'maintenance'
  | 'production'
  | 'ai-copilot';

const INITIAL_WORK_ORDERS: WorkOrder[] = [
  {
    id: 'WO-2026-4412',
    assetId: 'C-204',
    title: 'Inspect drive-end bearing & coupling alignment (VT-204A 6.84 mm/s)',
    priority: 'Critical',
    status: 'Awaiting Approval',
    sopRef: 'SOP-COMP-204 / LOTO-204-MECH',
    createdAt: '2026-12-18 10:32 IST',
  },
  {
    id: 'WO-2026-4408',
    assetId: 'TK-102',
    title: 'API 653 ultrasonic bottom-course shell thickness inspection',
    priority: 'High',
    status: 'Awaiting Approval',
    sopRef: 'INSP-API653-2026',
    createdAt: '2026-12-18 09:46 IST',
  },
];

export function OilGasDigitalTwinWorkspace() {
  const [assets, setAssets] = useState<TwinAsset[]>(INITIAL_ASSETS);
  const [safetyEvents, setSafetyEvents] = useState<SafetyEvent[]>(INITIAL_SAFETY_EVENTS);
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>(INITIAL_WORK_ORDERS);

  const [activeNav, setActiveNav] = useState<LeftNavSection>('overview');
  const [selectedAssetId, setSelectedAssetId] = useState<string>('C-204');
  const [userRole, setUserRole] = useState<RagDocument['minRole']>('Reliability Engineer');

  const [showSensors, setShowSensors] = useState(true);
  const [showPipelines, setShowPipelines] = useState(true);
  const [showSafetyZones, setShowSafetyZones] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [showSlmMesh, setShowSlmMesh] = useState(false);
  const [isolateSelected, setIsolateSelected] = useState(false);
  const [explodedView, setExplodedView] = useState(false);

  const [scrollProgress, setScrollProgress] = useState(0);
  const [autoCameraSync, setAutoCameraSync] = useState(true);
  const [cameraResetTrigger, setCameraResetTrigger] = useState(0);

  const [timelinePct, setTimelinePct] = useState(100);
  const [isPlayingHistory, setIsPlayingHistory] = useState(false);

  const [slmOpen, setSlmOpen] = useState(false);
  const [slmInitialPrompt, setSlmInitialPrompt] = useState<string | undefined>(undefined);
  const [modelMode, setModelMode] = useState<TwinModelMode>('step');

  const storyContainerRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 0.95,
      easing: (t) => 1 - Math.pow(1 - t, 3),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    const handleScroll = () => {
      if (!storyContainerRef.current) return;
      const rect = storyContainerRef.current.getBoundingClientRect();
      const totalScrollable = Math.max(1, storyContainerRef.current.offsetHeight - window.innerHeight);
      const scrolled = Math.max(0, Math.min(totalScrollable, -rect.top));
      const pct = scrolled / totalScrollable;
      setScrollProgress(pct);
    };

    lenis.on('scroll', handleScroll);

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleScroll);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const activeScrollScene = useMemo(() => {
    let found = SCROLL_SCENES[0];
    for (const sc of SCROLL_SCENES) {
      if (scrollProgress >= sc.scrollStart) found = sc;
    }
    return found;
  }, [scrollProgress]);

  useEffect(() => {
    if (!autoCameraSync) return;
    if (activeScrollScene.focusAssetId) {
      setSelectedAssetId(activeScrollScene.focusAssetId);
    }
    setShowSlmMesh(activeScrollScene.highlightCategory === 'slm');
  }, [activeScrollScene, autoCameraSync]);

  useEffect(() => {
    if (!isPlayingHistory) return;
    const interval = setInterval(() => {
      setTimelinePct((prev) => (prev >= 100 ? 0 : prev + 5));
    }, 650);
    return () => clearInterval(interval);
  }, [isPlayingHistory]);

  useEffect(() => {
    const factor = timelinePct / 100;
    setAssets(
      INITIAL_ASSETS.map((a) => {
        if (a.id === 'C-204') {
          const vib = Number((2.2 + factor * 4.64).toFixed(2));
          const temp = Number((73.0 + factor * 21.2).toFixed(1));
          const status = vib > 5.5 ? 'Critical' : vib > 4.0 ? 'Warning' : 'Normal';
          return {
            ...a,
            vibrationMmS: vib,
            temperatureC: temp,
            operatingStatus: status,
            maintenanceStatus: status === 'Normal' ? 'Normal' : 'Required',
            sensors: a.sensors.map((s) => {
              if (s.id === 'VT-204A') return { ...s, value: vib, status };
              if (s.id === 'TT-204B') return { ...s, value: temp, status };
              return s;
            }),
          };
        }
        return a;
      })
    );
  }, [timelinePct]);

  useEffect(() => {
    if (timelinePct !== 100) return;
    const timer = setInterval(() => {
      setAssets((prev) =>
        prev.map((a) => {
          if (a.id === 'TK-101') {
            const delta = (Math.random() - 0.5) * 0.08;
            return { ...a, productLevelPct: Number(((a.productLevelPct ?? 78.4) + delta).toFixed(2)) };
          }
          if (a.id === 'PL-401') {
            const flow = Math.round(1420 + (Math.random() - 0.5) * 28);
            const pressure = Number((14.2 + (Math.random() - 0.5) * 0.25).toFixed(2));
            return {
              ...a,
              flowRateM3H: flow,
              pressureBar: pressure,
              sensors: a.sensors.map((s) => {
                if (s.id === 'FT-401A') return { ...s, value: flow, history: [...s.history.slice(1), flow] };
                if (s.id === 'PT-401B') return { ...s, value: pressure, history: [...s.history.slice(1), pressure] };
                return s;
              }),
            };
          }
          if (a.id === 'P-103') {
            const pumpFlow = Math.round(740 + (Math.random() - 0.5) * 24);
            const pumpPressure = Number((16.4 + (Math.random() - 0.5) * 0.3).toFixed(2));
            const pumpVib = Number((1.92 + (Math.random() - 0.5) * 0.14).toFixed(2));
            const pumpTemp = Number((61.5 + (Math.random() - 0.5) * 0.4).toFixed(1));
            return {
              ...a,
              flowRateM3H: pumpFlow,
              pressureBar: pumpPressure,
              vibrationMmS: pumpVib,
              temperatureC: pumpTemp,
              sensors: a.sensors.map((s) => {
                if (s.id === 'VT-103A') return { ...s, value: pumpVib, history: [...s.history.slice(1), pumpVib] };
                if (s.id === 'TT-103B') return { ...s, value: pumpTemp, history: [...s.history.slice(1), pumpTemp] };
                return s;
              }),
            };
          }
          if (a.id === 'C-204') {
            const compFlow = Math.round(890 + (Math.random() - 0.5) * 18);
            const compVib = Number((6.84 + (Math.random() - 0.5) * 0.12).toFixed(2));
            return {
              ...a,
              flowRateM3H: compFlow,
              vibrationMmS: compVib,
              sensors: a.sensors.map((s) =>
                s.id === 'VT-204A' ? { ...s, value: compVib, history: [...s.history.slice(1), compVib] } : s
              ),
            };
          }
          return a;
        })
      );
    }, 1500);
    return () => clearInterval(timer);
  }, [timelinePct]);

  const selectedAsset = assets.find((a) => a.id === selectedAssetId) || assets[0];

  const handleSelectAsset = (id: string) => {
    setAutoCameraSync(false);
    setSelectedAssetId(id);
    if (['safety', 'maintenance', 'production'].includes(activeNav)) {
      setActiveNav('overview');
    }
  };

  const handleLeftNavClick = (section: LeftNavSection) => {
    setActiveNav(section);
    if (section === 'ai-copilot') {
      setShowSlmMesh(true);
      setSlmOpen(true);
      return;
    }
    if (section === 'overview') {
      setAutoCameraSync(false);
      setCameraResetTrigger((c) => c + 1);
      setShowSlmMesh(false);
    } else if (section === 'tank-farm') {
      handleSelectAsset('TK-101');
    } else if (section === 'pipelines') {
      handleSelectAsset('PL-401');
    } else if (section === 'rotating-equipment') {
      handleSelectAsset('C-204');
    } else if (section === 'refinery-units') {
      handleSelectAsset('DC-501');
    }
  };

  const handleApproveWorkOrder = async (woId: string) => {
    try {
      await fetch('/api/work-orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ workOrderId: woId, action: 'approve', role: userRole }),
      });
    } catch {
      // client state still reflects approval
    }
    setWorkOrders((prev) =>
      prev.map((wo) => (wo.id === woId ? { ...wo, status: 'Approved & Sent to CMMS' } : wo))
    );
  };

  const handleCreateWorkOrder = (assetId: string, summary: string) => {
    const newWo: WorkOrder = {
      id: `WO-2026-${Math.floor(4420 + Math.random() * 500)}`,
      assetId,
      title: summary.slice(0, 95),
      priority: assetId === 'C-204' ? 'Critical' : 'High',
      status: 'Awaiting Approval',
      sopRef: 'SLM-RAG-RECOMMENDED',
      createdAt: '2026-12-18 LIVE IST',
    };
    setWorkOrders((prev) => [newWo, ...prev]);
  };

  const handleAcknowledgeSafety = async (eventId: string) => {
    try {
      await fetch('/api/safety/acknowledge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ eventId, role: userRole }),
      });
    } catch {
      // offline fallback
    }
    setSafetyEvents((prev) =>
      prev.map((ev) => (ev.eventId === eventId ? { ...ev, acknowledged: true } : ev))
    );
  };

  const jumpToScrollScene = (sceneIdx: number) => {
    setAutoCameraSync(true);
    setActiveNav('overview');
    if (!storyContainerRef.current) return;
    const sc = SCROLL_SCENES[sceneIdx];
    const totalScrollable = Math.max(1, storyContainerRef.current.offsetHeight - window.innerHeight);
    const top = storyContainerRef.current.offsetTop + totalScrollable * (sc.scrollStart + 0.02);
    if (lenisRef.current) {
      lenisRef.current.scrollTo(top, { duration: 0.9 });
    } else {
      window.scrollTo({ top, behavior: 'smooth' });
    }
  };

  const isDashboardView =
    activeNav === 'safety' || activeNav === 'maintenance' || activeNav === 'production';

  return (
    <div className="bg-[#FAFAF8] text-[#141517]">
      {/* SCROLL-DRIVEN STORYTELLING (Desktop sticky 340vh; Mobile natural stacked viewport) */}
      <div ref={storyContainerRef} className="relative lg:min-h-[340vh]">
        <div className="lg:sticky lg:top-20 lg:h-[calc(100vh-5rem)] flex flex-col overflow-hidden border-t border-[#DEDED8] bg-[#FAFAF8]">
          {/* TOP COMMAND BAR (CAD/DCS WORKSTATION STYLE) */}
          <div className="bg-[#FAFAF8] border-b border-[#DEDED8] px-3 sm:px-4 py-2 flex flex-wrap items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="px-2 py-0.5 border border-[#002855] bg-[#002855] text-[#FAFAF8] font-mono text-[10px] font-semibold shrink-0">
                LANSUB CAD
              </span>
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-semibold text-[#141517] leading-tight truncate">
                  Oil &amp; Gas Process Unit 04
                </div>
                <div className="text-[10px] font-mono text-[#5B5E64] truncate hidden sm:block">
                  DIGITAL TWIN WORKSPACE · SOVEREIGN SLM
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <div className="inline-flex rounded-[2px] border border-[#DEDED8] bg-[#F2F2EE] p-0.5 font-mono text-[10px] font-medium">
                <button
                  onClick={() => setModelMode('step')}
                  className={`px-2 py-0.5 rounded-[1px] transition-colors ${
                    modelMode === 'step'
                      ? 'bg-[#002855] text-[#FAFAF8]'
                      : 'text-[#5B5E64] hover:text-[#141517]'
                  }`}
                >
                  STEP 1:50 CAD
                </button>
                <button
                  onClick={() => setModelMode('procedural')}
                  className={`px-2 py-0.5 rounded-[1px] transition-colors ${
                    modelMode === 'procedural'
                      ? 'bg-[#002855] text-[#FAFAF8]'
                      : 'text-[#5B5E64] hover:text-[#141517]'
                  }`}
                >
                  Procedural CAD
                </button>
              </div>

              <span className="hidden md:inline-flex px-2.5 py-1 border border-[#DEDED8] bg-[#F2F2EE] font-mono text-[10px] text-[#5B5E64]">
                SIMULATED IIOT (OPC-UA / MQTT)
              </span>

              <button
                onClick={() => setAutoCameraSync((v) => !v)}
                className={`px-2.5 py-1 rounded-[2px] font-mono text-[10px] font-medium border transition-colors ${
                  autoCameraSync
                    ? 'bg-[#F2F2EE] border-[#0D47A1] text-[#0D47A1]'
                    : 'bg-[#FAFAF8] border-[#DEDED8] text-[#5B5E64]'
                }`}
              >
                {autoCameraSync ? 'Sync ON' : 'Free Orbit'}
              </button>

              <button
                onClick={() => {
                  setSlmInitialPrompt(undefined);
                  setSlmOpen(true);
                }}
                className="px-2.5 sm:px-3 py-1 rounded-[2px] bg-[#0D47A1] hover:bg-[#093680] text-white font-mono text-[11px] font-medium flex items-center gap-1.5 transition-colors"
              >
                <Bot className="w-3.5 h-3.5" /> <span>SLM Bot</span>
              </button>
            </div>
          </div>

          {/* MOBILE HORIZONTAL NAVIGATION & ASSET BAR (< lg) */}
          <div className="lg:hidden bg-slate-50 border-b border-slate-200 shrink-0">
            <div className="flex items-center gap-1.5 px-3 py-2 overflow-x-auto no-scrollbar">
              {(
                [
                  { id: 'overview', label: 'Overview', icon: Compass },
                  { id: 'tank-farm', label: 'Tanks', icon: Database },
                  { id: 'pipelines', label: 'Pipelines', icon: Waypoints },
                  { id: 'rotating-equipment', label: 'Rotating', icon: Gauge },
                  { id: 'refinery-units', label: 'Refinery', icon: Flame },
                  { id: 'safety', label: 'Safety', icon: ShieldAlert },
                  { id: 'maintenance', label: 'Maint.', icon: Wrench },
                  { id: 'production', label: 'Production', icon: TrendingUp },
                  { id: 'ai-copilot', label: 'SLM Bot', icon: Bot },
                ] as const
              ).map((item) => {
                const Icon = item.icon;
                const active = activeNav === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleLeftNavClick(item.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold flex items-center gap-1.5 whitespace-nowrap border shrink-0 transition-all ${
                      active
                        ? 'bg-cobalt-600 text-white border-cobalt-700'
                        : 'bg-white text-navy-900 border-slate-200'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
            <div className="flex items-center gap-1.5 px-3 pb-2 overflow-x-auto no-scrollbar">
              {assets.map((a) => (
                <button
                  key={a.id}
                  onClick={() => handleSelectAsset(a.id)}
                  className={`px-2 py-1 rounded-[2px] font-mono text-[10px] flex items-center gap-1.5 whitespace-nowrap border shrink-0 ${
                    selectedAssetId === a.id
                      ? 'bg-[#FAFAF8] text-[#0D47A1] border-[#0D47A1] font-semibold'
                      : 'bg-[#F2F2EE] text-[#5B5E64] border-[#DEDED8]'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 ${
                      a.operatingStatus === 'Critical'
                        ? 'bg-[#C83E2B]'
                        : a.operatingStatus === 'Warning'
                        ? 'bg-[#B45309]'
                        : 'bg-[#156D46]'
                    }`}
                  />
                  <span>{a.id}</span>
                </button>
              ))}
            </div>
          </div>

          {/* DESKTOP LEFT FACILITY NAVIGATION RAIL (>= lg) */}
          <div className="flex-grow flex min-h-0 overflow-hidden">
            <aside
              data-lenis-prevent
              className="hidden lg:flex w-52 bg-[#F2F2EE] border-r border-[#DEDED8] flex-col justify-between shrink-0 overflow-y-auto overscroll-contain"
            >
              <div className="p-2 space-y-0.5">
                <div className="px-2.5 py-1.5 font-mono text-[10px] font-semibold text-[#7B7F86] uppercase">
                  Plant Views
                </div>
                {(
                  [
                    { id: 'overview', label: 'Overview', icon: Compass },
                    { id: 'tank-farm', label: 'Tank Farm', icon: Database },
                    { id: 'pipelines', label: 'Pipelines', icon: Waypoints },
                    { id: 'rotating-equipment', label: 'Pumps & Compressors', icon: Gauge },
                    { id: 'refinery-units', label: 'Refinery Units', icon: Flame },
                    { id: 'safety', label: 'Safety', icon: ShieldAlert },
                    { id: 'maintenance', label: 'Maintenance', icon: Wrench },
                    { id: 'production', label: 'Production', icon: TrendingUp },
                    { id: 'ai-copilot', label: 'SLM Copilot', icon: Bot },
                  ] as const
                ).map((item) => {
                  const Icon = item.icon;
                  const active = activeNav === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleLeftNavClick(item.id)}
                      className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-[2px] text-xs font-medium transition-colors ${
                        active
                          ? 'bg-[#002855] text-[#FAFAF8]'
                          : 'text-[#141517] hover:bg-[#FAFAF8]'
                      }`}
                      title={item.label}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Quick Asset Directory */}
              <div className="p-2 border-t border-[#DEDED8] space-y-1">
                <div className="px-2 py-1 font-mono text-[10px] font-semibold text-[#7B7F86] uppercase">
                  Assets ({assets.length})
                </div>
                <div className="max-h-40 overflow-y-auto space-y-0.5">
                  {assets.map((a) => (
                    <button
                      key={a.id}
                      onClick={() => handleSelectAsset(a.id)}
                      className={`w-full px-2.5 py-1.5 rounded-[2px] font-mono text-[11px] flex items-center justify-between transition-colors ${
                        selectedAssetId === a.id
                          ? 'bg-[#FAFAF8] text-[#0D47A1] border border-[#0D47A1] font-semibold'
                          : 'text-[#5B5E64] hover:bg-[#FAFAF8] hover:text-[#141517]'
                      }`}
                    >
                      <span>{a.id}</span>
                      <span
                        className={`w-1.5 h-1.5 ${
                          a.operatingStatus === 'Critical'
                            ? 'bg-[#C83E2B]'
                            : a.operatingStatus === 'Warning'
                            ? 'bg-[#B45309]'
                            : 'bg-[#156D46]'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
            </aside>

            {/* CENTER 3D VIEWPORT OR OPERATIONS DASHBOARD */}
            <div className="flex-grow relative min-w-0 flex flex-col overflow-hidden bg-slate-50">
              {isDashboardView ? (
                <div
                  data-lenis-prevent
                  className="flex-grow overflow-hidden relative min-h-[65vh] lg:min-h-0"
                >
                  <div className="bg-white border-b border-slate-200 px-4 py-2 flex items-center justify-between">
                    <span className="font-mono text-xs text-cobalt-600 font-bold uppercase">
                      Active Module: {activeNav}
                    </span>
                    <button
                      onClick={() => setActiveNav('overview')}
                      className="px-3 py-1 rounded-lg bg-cobalt-600 hover:bg-cobalt-700 text-white font-mono text-xs font-bold"
                    >
                      ← Return to 3D Twin
                    </button>
                  </div>
                  <div className="h-[calc(100%-2.5rem)] overflow-y-auto overscroll-contain">
                    {activeNav === 'maintenance' && (
                      <MaintenanceDashboard
                        assets={assets}
                        workOrders={workOrders}
                        onApproveWorkOrder={handleApproveWorkOrder}
                        onFocusAsset={(id) => handleSelectAsset(id)}
                        onAskSlm={(prompt) => {
                          setSlmInitialPrompt(prompt);
                          setSlmOpen(true);
                        }}
                      />
                    )}
                    {activeNav === 'production' && (
                      <ProductionDashboard
                        onAskSlm={(prompt) => {
                          setSlmInitialPrompt(prompt);
                          setSlmOpen(true);
                        }}
                      />
                    )}
                    {activeNav === 'safety' && (
                      <SafetyDashboard
                        safetyEvents={safetyEvents}
                        onAcknowledgeEvent={handleAcknowledgeSafety}
                        onHighlightAsset={(id) => handleSelectAsset(id)}
                        onAskSlm={(prompt) => {
                          setSlmInitialPrompt(prompt);
                          setSlmOpen(true);
                        }}
                      />
                    )}
                  </div>
                </div>
              ) : (
                <div className="relative h-[54vh] min-h-[360px] lg:h-auto lg:flex-grow">
                  <OilGasSceneCanvas
                    assets={assets}
                    safetyEvents={safetyEvents}
                    selectedAssetId={selectedAssetId}
                    onSelectAsset={handleSelectAsset}
                    scrollProgress={scrollProgress}
                    autoCameraSync={autoCameraSync}
                    onUserCameraInteract={() => setAutoCameraSync(false)}
                    cameraResetTrigger={cameraResetTrigger}
                    showSensors={showSensors}
                    showPipelines={showPipelines}
                    showSafetyZones={showSafetyZones}
                    showLabels={showLabels}
                    showSlmMesh={showSlmMesh}
                    isolateSelected={isolateSelected}
                    explodedView={explodedView}
                    modelMode={modelMode}
                  />

                  {/* Top-Left CAD Scene Readout (sharp architectural panel, zero rounded pill clutter) */}
                  <div className="absolute top-3 left-3 max-w-xs bg-[#FAFAF8]/95 border border-[#DEDED8] rounded-[2px] p-3 text-[#141517] pointer-events-none hidden md:block">
                    <div className="flex items-center justify-between gap-2 border-b border-[#DEDED8] pb-1.5">
                      <span className="font-mono text-[10px] font-semibold text-[#0D47A1]">
                        {activeScrollScene.title}
                      </span>
                      <span className="font-mono text-[10px] text-[#7B7F86]">
                        {Math.round(scrollProgress * 100)}%
                      </span>
                    </div>
                    <div className="text-xs font-semibold mt-1.5">{activeScrollScene.subtitle}</div>
                    <p className="text-[11px] text-[#5B5E64] mt-1 leading-relaxed">
                      {activeScrollScene.narrative}
                    </p>
                  </div>

                  {/* Top-Right Compact Layer Controls */}
                  <div className="absolute top-2.5 left-2.5 right-2.5 md:left-auto flex items-center md:justify-end gap-1 md:max-w-md overflow-x-auto no-scrollbar">
                    <button
                      onClick={() => setShowSensors((v) => !v)}
                      className={`px-2 py-1 rounded-[2px] font-mono text-[10px] font-medium border flex items-center gap-1 transition-colors ${
                        showSensors
                          ? 'bg-[#002855] border-[#002855] text-[#FAFAF8]'
                          : 'bg-[#FAFAF8] border-[#DEDED8] text-[#5B5E64]'
                      }`}
                    >
                      <Activity className="w-3 h-3" /> Sensors
                    </button>
                    <button
                      onClick={() => setShowPipelines((v) => !v)}
                      className={`px-2 py-1 rounded-[2px] font-mono text-[10px] font-medium border flex items-center gap-1 transition-colors ${
                        showPipelines
                          ? 'bg-[#002855] border-[#002855] text-[#FAFAF8]'
                          : 'bg-[#FAFAF8] border-[#DEDED8] text-[#5B5E64]'
                      }`}
                    >
                      <Waypoints className="w-3 h-3" /> Piping
                    </button>
                    <button
                      onClick={() => setShowSafetyZones((v) => !v)}
                      className={`px-2 py-1 rounded-[2px] font-mono text-[10px] font-medium border flex items-center gap-1 transition-colors ${
                        showSafetyZones
                          ? 'bg-[#002855] border-[#002855] text-[#FAFAF8]'
                          : 'bg-[#FAFAF8] border-[#DEDED8] text-[#5B5E64]'
                      }`}
                    >
                      <ShieldAlert className="w-3 h-3" /> Safety
                    </button>
                    <button
                      onClick={() => setShowLabels((v) => !v)}
                      className={`px-2 py-1 rounded-[2px] font-mono text-[10px] font-medium border flex items-center gap-1 transition-colors ${
                        showLabels
                          ? 'bg-[#002855] border-[#002855] text-[#FAFAF8]'
                          : 'bg-[#FAFAF8] border-[#DEDED8] text-[#5B5E64]'
                      }`}
                    >
                      <Eye className="w-3 h-3" /> Tags
                    </button>
                    <button
                      onClick={() => setShowSlmMesh((v) => !v)}
                      className={`px-2 py-1 rounded-[2px] font-mono text-[10px] font-medium border flex items-center gap-1 transition-colors ${
                        showSlmMesh
                          ? 'bg-[#0D47A1] border-[#0D47A1] text-white'
                          : 'bg-[#FAFAF8] border-[#DEDED8] text-[#5B5E64]'
                      }`}
                    >
                      <Cpu className="w-3 h-3" /> SLM Mesh
                    </button>
                    <button
                      onClick={() => {
                        setAutoCameraSync(false);
                        setIsolateSelected(false);
                        setExplodedView(false);
                        setCameraResetTrigger((c) => c + 1);
                      }}
                      className="px-2 py-1 rounded-[2px] font-mono text-[10px] font-medium border bg-[#FAFAF8] border-[#DEDED8] text-[#141517] hover:border-[#141517] flex items-center gap-1"
                    >
                      <RotateCcw className="w-3 h-3" /> Reset
                    </button>
                  </div>

                  {/* Bottom Scene Stepper */}
                  <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
                    <div className="flex flex-wrap gap-1 pointer-events-auto">
                      {SCROLL_SCENES.map((sc, i) => (
                        <button
                          key={sc.id}
                          onClick={() => jumpToScrollScene(i)}
                          className={`px-2 py-1 rounded-[2px] font-mono text-[10px] font-medium border transition-colors ${
                            activeScrollScene.id === sc.id
                              ? 'bg-[#0D47A1] text-white border-[#0D47A1]'
                              : 'bg-[#FAFAF8] text-[#141517] border-[#DEDED8] hover:border-[#141517]'
                          }`}
                        >
                          0{sc.index}
                        </button>
                      ))}
                    </div>
                    <div className="hidden sm:block px-2.5 py-1 rounded-[2px] bg-[#FAFAF8]/95 border border-[#DEDED8] font-mono text-[10px] text-[#5B5E64]">
                      Orbit: Drag · Zoom: Wheel/Pinch · Pan: Right-Drag · Inspect: Click Asset
                    </div>
                    <div className="sm:hidden px-2 py-0.5 rounded-[2px] bg-[#FAFAF8]/95 border border-[#DEDED8] font-mono text-[9px] text-[#5B5E64]">
                      Touch Orbit · Pinch Zoom · Tap Asset
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* RIGHT CONTEXT-SENSITIVE ASSET INSPECTOR */}
            <aside className="hidden lg:block w-80 xl:w-96 shrink-0 overflow-hidden">
              <AssetExplorerPanel
                asset={selectedAsset}
                isolateSelected={isolateSelected}
                onToggleIsolate={() => setIsolateSelected((v) => !v)}
                explodedView={explodedView}
                onToggleExploded={() => setExplodedView((v) => !v)}
                onAskSlmAboutAsset={(id) => {
                  setSlmInitialPrompt(
                    id === 'C-204'
                      ? 'Why is Compressor C-204 showing abnormal vibration?'
                      : id === 'TK-101'
                      ? 'What is the current condition of Tank TK-101?'
                      : `What is the maintenance history of ${id}?`
                  );
                  setSlmOpen(true);
                }}
              />
            </aside>
          </div>

          {/* BOTTOM TIMELINE PLAYBACK & EVENT STREAM BAR */}
          <div className="bg-white border-t border-slate-200 px-3 sm:px-4 py-2 flex flex-wrap items-center justify-between gap-3 shrink-0 text-xs">
            <div className="flex items-center gap-2.5 min-w-[260px] flex-1 max-w-lg">
              <button
                onClick={() => setIsPlayingHistory((v) => !v)}
                className="p-1.5 rounded-lg bg-slate-100 hover:bg-cobalt-600 text-cobalt-600 hover:text-white border border-slate-200"
                aria-label="Toggle Historical Playback"
              >
                {isPlayingHistory ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              </button>
              <span className="font-mono text-[10px] text-slate-600 whitespace-nowrap font-semibold">
                <SlidersHorizontal className="w-3 h-3 inline mr-1" />
                {timelinePct === 100 ? 'LIVE (SIM)' : `PLAYBACK T-${Math.round((100 - timelinePct) * 0.14)}d`}
              </span>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={timelinePct}
                onChange={(e) => {
                  setIsPlayingHistory(false);
                  setTimelinePct(Number(e.target.value));
                }}
                className="w-full"
              />
            </div>

            <div className="flex items-center gap-3 font-mono text-[10px] overflow-x-auto font-semibold">
              <span className="text-red-700 whitespace-nowrap">
                ● [C-204] Vib {assets.find((a) => a.id === 'C-204')?.vibrationMmS} mm/s
              </span>
              <span className="text-amber-700 whitespace-nowrap">● [VS-302] GD-302B 18% LEL</span>
              <span className="text-emerald-700 whitespace-nowrap hidden md:inline">
                ● [TK-101] Level {assets.find((a) => a.id === 'TK-101')?.productLevelPct}%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* MOBILE / TABLET ASSET INSPECTOR CARD */}
      <div className="lg:hidden border-t border-slate-200">
        <AssetExplorerPanel
          asset={selectedAsset}
          isolateSelected={isolateSelected}
          onToggleIsolate={() => setIsolateSelected((v) => !v)}
          explodedView={explodedView}
          onToggleExploded={() => setExplodedView((v) => !v)}
          onAskSlmAboutAsset={(id) => {
            setSlmInitialPrompt(`What is the current condition of ${id}?`);
            setSlmOpen(true);
          }}
        />
      </div>

      {/* IIOT DATA ACQUISITION & SLM ARCHITECTURE STRIP */}
      <section className="bg-[#F2F2EE] border-t border-[#DEDED8] py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="font-mono text-[11px] font-semibold tracking-wider text-[#0D47A1]">
                PLANT TELEMETRY · ASSET DIAGNOSTICS · SAFETY INTERLOCKS
              </span>
              <h2 className="text-2xl font-semibold text-[#141517] mt-1">
                IIoT Telemetry &amp; Local SLM Architecture
              </h2>
            </div>
            <span className="px-2.5 py-1 bg-[#FAFAF8] border border-[#DEDED8] font-mono text-[11px] text-[#B45309]">
              SIMULATED TELEMETRY · READY FOR LIVE PLC / SCADA
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 border border-[#DEDED8] divide-y sm:divide-y-0 sm:divide-x divide-[#DEDED8] font-mono text-[11px] bg-[#FAFAF8]">
            {[
              '1. Equipment & 10 Sensor Classes',
              '2. Siemens PLC / Edge Gateway',
              '3. OPC-UA / Modbus TCP / MQTT',
              '4. Time-Series & Physics Engine',
              '5. Local SLM + Human Sign-Off → CMMS',
            ].map((stage) => (
              <div key={stage} className="p-3.5 text-[#141517] font-medium">
                {stage}
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-2 text-[11px] font-mono text-[#5B5E64]">
            <span className="px-2.5 py-1 bg-[#FAFAF8] border border-[#DEDED8]">
              <LayoutGrid className="w-3 h-3 inline mr-1.5 text-[#0D47A1]" />
              Protocols: OPC UA · Modbus TCP · MQTT-over-WebSocket · Siemens S7 · Historian · REST/SQL
            </span>
          </div>
        </div>
      </section>

      {/* COMPACT FLOATING SOVEREIGN SLM CHATBOT ASSISTANT */}
      <SovereignSlmCopilot
        isOpen={slmOpen}
        onOpen={() => setSlmOpen(true)}
        onClose={() => setSlmOpen(false)}
        userRole={userRole}
        onChangeRole={setUserRole}
        initialPrompt={slmInitialPrompt}
        onCreateWorkOrder={handleCreateWorkOrder}
      />
    </div>
  );
}
