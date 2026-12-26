'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Lenis from 'lenis';
import { ArrowRight, ArrowDown, Play, RotateCcw } from 'lucide-react';
import { useBriefing } from '@/context/BriefingContext';

interface FilmStage {
  id: string;
  index: string;
  tag: string;
  headline: string;
  emphasis: string;
  line: string;
  frameSrc: string;
  isFirst?: boolean;
  isFinal?: boolean;
}

const FILM_STAGES: FilmStage[] = [
  {
    id: 'stage-01',
    index: '01',
    tag: 'PLANT TOPOLOGY',
    headline: 'Every vessel,',
    emphasis: 'mapped cleanly.',
    line: 'Storage tanks, spherical LPG vessels, and pipe racks indexed from engineering CAD and aerial survey.',
    frameSrc: '/film/k1.jpg',
    isFirst: true,
  },
  {
    id: 'stage-02',
    index: '02',
    tag: 'AERIAL INSPECTION',
    headline: 'Autonomous',
    emphasis: 'corridor patrols.',
    line: 'Scheduled UAV flights capture sub-2cm thermal and LiDAR orthomosaics across live pipe racks.',
    frameSrc: '/film/k2.jpg',
  },
  {
    id: 'stage-03',
    index: '03',
    tag: 'IIOT TELEMETRY',
    headline: 'Every flange,',
    emphasis: 'monitored live.',
    line: 'OPC-UA, Modbus TCP, and MQTT pressure and vibration sensors wired read-only to edge gateways.',
    frameSrc: '/film/k3.jpg',
  },
  {
    id: 'stage-04',
    index: '04',
    tag: 'PREDICTIVE RUL',
    headline: 'Catch bearing',
    emphasis: 'drift early.',
    line: 'Pump and compressor shaft harmonics tracked against physics thresholds days before forced outages.',
    frameSrc: '/film/k4.jpg',
  },
  {
    id: 'stage-05',
    index: '05',
    tag: 'FLOOR SAFETY',
    headline: 'Watch every',
    emphasis: 'restricted zone.',
    line: 'Existing plant CCTV feeds verified locally for PPE compliance and exclusion-zone intrusion.',
    frameSrc: '/film/k5.jpg',
  },
  {
    id: 'stage-06',
    index: '06',
    tag: '3D DIGITAL TWIN',
    headline: 'Full plant',
    emphasis: 'CAD simulation.',
    line: 'Inspect STEP assemblies, Hidrostal motor-pumps, and process headers inside the interactive 3D twin.',
    frameSrc: '/film/k6.jpg',
  },
  {
    id: 'stage-07',
    index: '07',
    tag: 'SOVEREIGN SLM',
    headline: 'Air-gapped',
    emphasis: 'plant intelligence.',
    line: 'On-premise language models retrieve SOPs, LOTO steps, and P&IDs with zero external network traffic.',
    frameSrc: '/film/k7.jpg',
  },
  {
    id: 'stage-08',
    index: '08',
    tag: 'OPERATIONS',
    headline: 'Step inside',
    emphasis: 'Unit 04 live.',
    line: 'Launch the Oil & Gas Digital Twin workspace with live asset diagnostics and CMMS workflows.',
    frameSrc: '/film/k8.jpg',
    isFinal: true,
  },
];

function smoothstep(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

/**
 * 1-to-1 Lockstep Hardware-Accelerated Scroll Film (8 stages <-> 8 frames).
 * Uses a sequential dwell-and-cut envelope per stage:
 *   - 0.00 -> 0.84: 100% single opaque slide (zero ghosting/overlaying)
 *   - 0.84 -> 0.92: active slide fades cleanly to #002855
 *   - 0.92 -> 1.00: next slide fades cleanly up from #002855
 * Guarantees two frames are never semi-transparently overlaid on top of each other.
 */
export function LansubScrollFilm() {
  const { openModal } = useBriefing();
  const containerRef = useRef<HTMLDivElement>(null);
  const stageWrapRef = useRef<HTMLDivElement>(null);
  const frameRefs = useRef<(HTMLImageElement | null)[]>([]);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const pctBadgeRef = useRef<HTMLSpanElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const targetProgressRef = useRef(0);
  const currentProgressRef = useRef(0);
  const activeStageRef = useRef(0);

  const [loadPct, setLoadPct] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [activeStageIdx, setActiveStageIdx] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  // Preload & pre-decode all 8 frames upfront
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);

    let count = 0;
    FILM_STAGES.forEach((st) => {
      const img = new window.Image();
      img.decoding = 'async';
      img.src = st.frameSrc;
      const done = () => {
        count += 1;
        setLoadPct(Math.round((count / FILM_STAGES.length) * 100));
        if (count >= FILM_STAGES.length) setLoaded(true);
      };
      img.onload = () => {
        if (typeof img.decode === 'function') {
          img.decode().catch(() => {}).finally(done);
        } else {
          done();
        }
      };
      img.onerror = done;
    });
  }, []);

  // Unified GPU rAF loop driving Lenis + mutually-exclusive single-slide opacity transitions
  useEffect(() => {
    const lenis = new Lenis({
      duration: 0.6,
      easing: (t) => 1 - Math.pow(1 - t, 3),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    const syncScrollTarget = () => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const scrollable = Math.max(1, containerRef.current.offsetHeight - window.innerHeight);
      const passed = Math.max(0, Math.min(scrollable, -rect.top));
      targetProgressRef.current = passed / scrollable;
    };

    syncScrollTarget();
    lenis.on('scroll', syncScrollTarget);
    window.addEventListener('scroll', syncScrollTarget, { passive: true });

    let animId = 0;
    let lastTime = performance.now();
    let lastApplied = -1;

    const tick = (now: number) => {
      animId = requestAnimationFrame(tick);
      lenis.raf(now);

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const target = targetProgressRef.current;
      if (reducedMotion) {
        currentProgressRef.current = target;
      } else {
        const damp = 1 - Math.exp(-28 * dt);
        currentProgressRef.current += (target - currentProgressRef.current) * damp;
      }

      const p = Math.max(0, Math.min(1, currentProgressRef.current));
      if (Math.abs(p - lastApplied) < 0.00015 && lastApplied !== -1) return;
      lastApplied = p;

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${p})`;
      }
      if (pctBadgeRef.current) {
        pctBadgeRef.current.textContent = `${String(Math.round(p * 100)).padStart(3, '0')}%`;
      }

      const count = FILM_STAGES.length;
      const segPos = p * (count - 1);
      const segIdx = Math.min(count - 1, Math.floor(segPos));
      const localT = segIdx === count - 1 ? 0 : segPos - segIdx;

      // Subtle continuous breathing zoom ONLY within the visible slide
      if (stageWrapRef.current && !reducedMotion) {
        const scale = 1.0 + p * 0.025;
        stageWrapRef.current.style.transform = `scale3d(${scale.toFixed(4)}, ${scale.toFixed(4)}, 1)`;
      }

      // Mutually exclusive single-frame visibility: NEVER two frames partially visible at once
      let displayIdx = segIdx;
      let displayOpacity = 1;

      if (segIdx < count - 1) {
        if (localT >= 0.84 && localT < 0.92) {
          displayIdx = segIdx;
          displayOpacity = 1 - smoothstep((localT - 0.84) / 0.08);
        } else if (localT >= 0.92) {
          displayIdx = segIdx + 1;
          displayOpacity = smoothstep((localT - 0.92) / 0.08);
        }
      }

      if (displayIdx !== activeStageRef.current) {
        activeStageRef.current = displayIdx;
        setActiveStageIdx(displayIdx);
      }

      for (let i = 0; i < count; i++) {
        const el = frameRefs.current[i];
        if (!el) continue;
        if (i === displayIdx) {
          el.style.visibility = 'visible';
          el.style.opacity = displayOpacity.toFixed(4);
        } else {
          el.style.visibility = 'hidden';
          el.style.opacity = '0';
        }
      }
    };

    animId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('scroll', syncScrollTarget);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reducedMotion]);

  const activeStage = FILM_STAGES[activeStageIdx] || FILM_STAGES[0];

  const jumpToStage = (stageIdx: number) => {
    if (!containerRef.current) return;
    const count = FILM_STAGES.length;
    // Land squarely inside the 100%-opaque plateau of the chosen stage
    const targetPct = stageIdx === 0 ? 0 : stageIdx === count - 1 ? 1 : (stageIdx + 0.35) / (count - 1);
    const clampedPct = Math.max(0, Math.min(1, targetPct));
    const scrollable = Math.max(1, containerRef.current.offsetHeight - window.innerHeight);
    const y = containerRef.current.offsetTop + scrollable * clampedPct;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(y, { duration: 0.7 });
    } else {
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  return (
    <section
      ref={containerRef}
      aria-label="Lansub Industrial Sequence"
      className="relative bg-[#002855] text-[#FAFAF8] h-[340vh] sm:h-[460vh]"
    >
      <div className="sticky top-20 h-[calc(100vh-5rem)] w-full overflow-hidden bg-[#002855]">
        {/* Unified Locked Frame Stage — strictly ONE slide visible at any moment */}
        <div
          ref={stageWrapRef}
          className="absolute inset-0 w-full h-full will-change-transform origin-center"
        >
          {FILM_STAGES.map((st, idx) => (
            <img
              key={st.id}
              ref={(el) => {
                frameRefs.current[idx] = el;
              }}
              src={st.frameSrc}
              alt={`${st.tag} — ${st.headline} ${st.emphasis}`}
              loading="eager"
              decoding="async"
              className="absolute inset-0 w-full h-full object-cover object-center select-none pointer-events-none will-change-[opacity]"
              style={{
                opacity: idx === 0 ? 1 : 0,
                visibility: idx === 0 ? 'visible' : 'hidden',
              }}
            />
          ))}
        </div>

        {/* Architectural #002855 Scrims */}
        <div
          className="absolute inset-0 pointer-events-none z-[3]"
          style={{
            background:
              'linear-gradient(90deg, rgba(0,40,85,0.86) 0%, rgba(0,40,85,0.48) 44%, rgba(0,40,85,0.12) 100%)',
          }}
        />
        <div
          className="absolute inset-x-0 bottom-0 h-32 pointer-events-none z-[3]"
          style={{
            background: 'linear-gradient(to top, rgba(0,40,85,0.92) 0%, rgba(0,40,85,0) 100%)',
          }}
        />

        {/* Preloader Overlay */}
        {!loaded && (
          <div className="absolute inset-0 z-30 bg-[#002855] flex flex-col items-center justify-center p-6 text-center space-y-4">
            <img src="/logo-white.png" alt="Lansub Technologies" className="h-9 w-auto object-contain" />
            <div className="w-56 h-[2px] bg-white/15 overflow-hidden">
              <div
                className="h-full bg-[#FAFAF8] transition-all duration-200 ease-weighted"
                style={{ width: `${loadPct}%` }}
              />
            </div>
            <div className="font-mono text-[11px] tracking-widest text-[#C7D7EA]">
              SEQ INITIALIZING — {loadPct}%
            </div>
          </div>
        )}

        {/* Top Editorial Metadata Strip */}
        <div className="absolute top-6 inset-x-5 sm:inset-x-10 lg:inset-x-14 z-10 flex items-center justify-between border-b border-white/20 pb-3 pointer-events-none">
          <div className="font-mono text-[11px] tracking-widest text-[#E5EEF7] uppercase">
            LANSUB TECHNOLOGIES — SYSTEMS BRIEFING
          </div>
          <div className="hidden sm:flex items-center gap-3 font-mono text-[11px] text-[#C7D7EA]">
            <span ref={pctBadgeRef} className="text-[#FAFAF8]">
              000%
            </span>
            <span>/</span>
            <span>SCROLL SCRUB</span>
          </div>
        </div>

        {/* Left Stationary Swiss Index Ruler */}
        <div
          aria-hidden="true"
          className="hidden lg:flex flex-col justify-center gap-3 absolute left-6 top-1/2 -translate-y-1/2 z-20 pointer-events-none"
        >
          {FILM_STAGES.map((st, idx) => {
            const isActive = idx === activeStageIdx;
            return (
              <div key={st.id} className="flex items-center gap-2">
                <span
                  className="block h-[1px] transition-all duration-200 ease-weighted"
                  style={{
                    width: isActive ? '20px' : '8px',
                    backgroundColor: isActive ? '#FAFAF8' : 'rgba(250,250,248,0.3)',
                  }}
                />
                <span
                  className={`font-mono text-[10px] transition-colors duration-200 ${
                    isActive ? 'text-[#FAFAF8] font-semibold' : 'text-white/35'
                  }`}
                >
                  {st.index}
                </span>
              </div>
            );
          })}
        </div>

        {/* Single Active Editorial Stage Copy (Zero Cross-Text Overlap) */}
        <div className="absolute inset-y-0 left-0 right-0 sm:right-auto z-10 flex items-center px-5 sm:px-10 lg:pl-20 lg:pr-8 pb-20 sm:pb-0 max-w-2xl pointer-events-none">
          <div
            key={activeStage.id}
            className="w-full space-y-4 pointer-events-auto animate-stage-in"
          >
            <div className="font-mono text-[11px] tracking-[0.16em] text-[#C7D7EA] uppercase">
              {activeStage.index} / {activeStage.tag}
            </div>

            <h1 className="text-4xl sm:text-6xl lg:text-[64px] font-semibold leading-[1.03] tracking-[-0.025em] text-[#FAFAF8]">
              {activeStage.headline}{' '}
              <span className="font-display italic font-normal text-[#E5EEF7]">{activeStage.emphasis}</span>
            </h1>

            <p className="text-sm sm:text-base text-[#D7E2EE] leading-relaxed max-w-lg font-normal">
              {activeStage.line}
            </p>

            {activeStage.isFirst && (
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  onClick={() => jumpToStage(1)}
                  className="group inline-flex items-center gap-2.5 px-5 py-3 rounded-[3px] bg-white/10 hover:bg-white/20 border border-white/30 text-[#FAFAF8] text-xs font-medium tracking-wide transition-colors duration-300 ease-weighted"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Play Sequence</span>
                  <ArrowDown className="w-3.5 h-3.5 transition-transform duration-300 ease-weighted group-hover:translate-y-0.5" />
                </button>
                <Link
                  href="/platforms/digital-twin"
                  className="group inline-flex items-center gap-2.5 px-5 py-3 rounded-[3px] bg-[#0D47A1] hover:bg-[#093680] text-white text-xs font-medium tracking-wide transition-colors duration-300 ease-weighted"
                >
                  <span>Open 3D Digital Twin</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 ease-weighted group-hover:translate-x-1" />
                </Link>
              </div>
            )}

            {activeStage.isFinal && (
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <Link
                  href="/platforms/digital-twin"
                  className="group inline-flex items-center gap-2.5 px-6 py-3 rounded-[3px] bg-[#0D47A1] hover:bg-[#093680] text-white text-xs font-medium tracking-wide transition-colors duration-300 ease-weighted"
                >
                  <span>Launch Oil &amp; Gas 3D Digital Twin</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-300 ease-weighted group-hover:translate-x-1" />
                </Link>
                <button
                  onClick={() => openModal('Schedule Executive Demo')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-[3px] bg-white/10 hover:bg-white/20 border border-white/30 text-[#FAFAF8] text-xs font-medium transition-colors duration-300 ease-weighted"
                >
                  <span>Book Technical Briefing</span>
                </button>
                <button
                  onClick={() => jumpToStage(0)}
                  className="inline-flex items-center gap-1.5 px-3 py-3 text-[#C7D7EA] hover:text-white text-xs font-mono transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Replay</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Hairline Scrubber & Precision 8-Slide Index Tabs */}
        <div className="absolute bottom-5 inset-x-5 sm:inset-x-10 lg:inset-x-14 z-20 space-y-3">
          <div className="w-full h-[2px] bg-white/20 overflow-hidden">
            <div
              ref={progressBarRef}
              className="h-full bg-[#FAFAF8] origin-left will-change-transform"
              style={{ transform: 'scaleX(0)' }}
            />
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className="flex flex-nowrap sm:flex-wrap gap-1.5 overflow-x-auto no-scrollbar">
              {FILM_STAGES.map((st, idx) => {
                const isActive = activeStage.id === st.id;
                return (
                  <button
                    key={st.id}
                    onClick={() => jumpToStage(idx)}
                    className={`px-2.5 py-1 rounded-[2px] font-mono text-[10px] tracking-wider border transition-colors duration-200 ease-weighted shrink-0 ${
                      isActive
                        ? 'bg-[#FAFAF8] text-[#002855] border-[#FAFAF8] font-semibold'
                        : 'bg-[#002855]/85 text-[#C7D7EA] border-white/20 hover:border-white/50 hover:text-white'
                    }`}
                  >
                    {st.index} {st.tag}
                  </button>
                );
              })}
            </div>

            <button
              onClick={() => {
                const nextEl = document.getElementById('enterprise-overview');
                if (lenisRef.current && nextEl) {
                  lenisRef.current.scrollTo(nextEl, { duration: 0.75 });
                } else {
                  nextEl?.scrollIntoView({ behavior: 'smooth' });
                }
              }}
              className="font-mono text-[10px] tracking-wider text-[#C7D7EA] hover:text-white px-2.5 py-1 rounded-[2px] border border-white/20 bg-[#002855]/85 shrink-0 transition-colors"
            >
              SKIP ↓
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
