'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Layers, Calendar } from 'lucide-react';
import { PLATFORMS_DATA, SERVICES_DATA, INDUSTRIES_LIST } from '@/data/lansubData';
import { useBriefing } from '@/context/BriefingContext';
import { ExecutiveCTABanner } from '@/components/SharedSections';
import { LansubScrollFilm } from '@/components/LansubScrollFilm';
import { MaskedReveal, HairlineRule } from '@/components/EditorialMotion';

export default function HomePage() {
  const { openModal } = useBriefing();

  return (
    <div className="page-animate bg-[#FAFAF8] text-[#141517]">
      {/* SCROLL-SCRUBBED INDUSTRIAL FILM */}
      <LansubScrollFilm />

      {/* EDITORIAL THESIS & SYSTEM OVERVIEW (ASYMMETRIC 4/8 GRID) */}
      <section id="enterprise-overview" className="bg-[#FAFAF8] border-b border-[#DEDED8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
            <div className="lg:col-span-4 space-y-4">
              <div className="font-mono text-[11px] tracking-[0.14em] uppercase text-[#5B5E64]">
                SPEC 01 — ENGINEERING SCOPE
              </div>
              <HairlineRule />
              <p className="text-xs text-[#5B5E64] leading-relaxed">
                Designed in Chennai for refineries, mineral plants, substations, and continuous factories operating under strict network isolation.
              </p>
            </div>

            <div className="lg:col-span-8 space-y-6">
              <MaskedReveal>
                <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-semibold text-[#141517] leading-[1.12] tracking-[-0.025em]">
                  Industrial simulation, local language models, and{' '}
                  <span className="font-display italic font-normal text-[#0D47A1]">deterministic plant telemetry</span>.
                </h2>
              </MaskedReveal>

              <MaskedReveal delayMs={80}>
                <p className="text-base sm:text-lg text-[#5B5E64] leading-relaxed max-w-2xl">
                  We build interactive 3D facility twins, drone/satcom corridor inspection tools, edge CCTV verification, air-gapped plant language models, and custom embedded hardware.
                </p>
              </MaskedReveal>

              <MaskedReveal delayMs={140}>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
                  <Link
                    href="/platforms/digital-twin"
                    className="group inline-flex items-center justify-center gap-2.5 px-6 py-3 rounded-[3px] text-xs font-medium tracking-wide text-white bg-[#0D47A1] hover:bg-[#093680] transition-colors duration-300 ease-weighted"
                  >
                    <span>Launch Oil &amp; Gas 3D Digital Twin</span>
                    <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-300 ease-weighted group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </Link>
                  <Link
                    href="/platforms"
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-[3px] text-xs font-medium text-[#141517] bg-[#F2F2EE] hover:bg-[#E8E8E2] border border-[#DEDED8] transition-colors duration-300 ease-weighted"
                  >
                    <Layers className="w-3.5 h-3.5 text-[#5B5E64]" />
                    <span>Explore Platforms</span>
                  </Link>
                  <button
                    onClick={() => openModal('Schedule Executive Demo')}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-[3px] text-xs font-medium text-[#141517] bg-[#FAFAF8] hover:bg-[#F2F2EE] border border-[#DEDED8] transition-colors duration-300 ease-weighted"
                  >
                    <Calendar className="w-3.5 h-3.5 text-[#5B5E64]" />
                    <span>Book Technical Briefing</span>
                  </button>
                </div>
              </MaskedReveal>
            </div>
          </div>
        </div>
      </section>

      {/* SWISS TABULAR PERFORMANCE LEDGER */}
      <section className="bg-[#F2F2EE] border-b border-[#DEDED8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#DEDED8]">
            <div>
              <div className="font-mono text-[11px] tracking-[0.14em] uppercase text-[#5B5E64]">
                BENCHMARK LEDGER
              </div>
              <h2 className="text-xl sm:text-2xl font-semibold text-[#141517] mt-1 tracking-tight">
                Operational Targets &amp; Engineering Guarantees
              </h2>
            </div>
            <div className="font-mono text-[11px] text-[#5B5E64]">
              FIGURES REFLECT ARCHITECTURAL DESIGN TARGETS
            </div>
          </div>

          <div className="divide-y divide-[#DEDED8]">
            {[
              {
                code: 'REF-01',
                figure: '42%',
                label: 'Target unplanned downtime reduction',
                basis: 'Physics-calibrated harmonic and thermal tracking on critical rotating trains.',
              },
              {
                code: 'REF-02',
                figure: '100%',
                label: 'On-premise Sovereign SLM isolation',
                basis: 'Local weights and SOP retrieval over air-gapped plant servers with zero external traffic.',
              },
              {
                code: 'REF-03',
                figure: '38%',
                label: 'Commercial LLM spend optimization',
                basis: 'Task-based prompt routing via Opensmartroute between small local models and frontier APIs.',
              },
              {
                code: 'REF-04',
                figure: '99.98%',
                label: 'Multi-site telemetry plane availability',
                basis: 'Read-only OPC-UA, Modbus TCP, and MQTT ingestion isolated from certified PLC interlocks.',
              },
            ].map((row) => (
              <div
                key={row.code}
                className="py-5 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6 items-baseline"
              >
                <div className="md:col-span-2 font-mono text-[11px] text-[#7B7F86]">{row.code}</div>
                <div className="md:col-span-2 font-mono text-2xl sm:text-3xl font-semibold text-[#141517]">
                  {row.figure}
                </div>
                <div className="md:col-span-3 text-sm font-semibold text-[#141517]">{row.label}</div>
                <div className="md:col-span-5 text-xs sm:text-sm text-[#5B5E64] leading-relaxed">{row.basis}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TWO DIVISIONS: SOFTWARE PLATFORMS & SYSTEMS ENGINEERING */}
      <section className="py-20 bg-[#FAFAF8] border-b border-[#DEDED8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-12 border-b border-[#DEDED8]">
            <div className="lg:col-span-4">
              <span className="font-mono text-[11px] tracking-[0.14em] uppercase text-[#5B5E64]">
                ARCHITECTURE INDEX
              </span>
            </div>
            <div className="lg:col-span-8">
              <MaskedReveal>
                <h2 className="text-3xl sm:text-4xl font-semibold text-[#141517] tracking-[-0.02em]">
                  Software Platforms &amp; Systems Engineering
                </h2>
              </MaskedReveal>
              <p className="text-sm sm:text-base text-[#5B5E64] mt-3 max-w-2xl leading-relaxed">
                Deploy standalone plant software products or work directly with our engineering pods for custom AI, routing, RTOS firmware, and hardware design.
              </p>
            </div>
          </div>

          <div className="mt-12 grid grid-cols-1 lg:grid-cols-2 gap-10">
            {/* Division 01 */}
            <div className="bg-[#F2F2EE] border border-[#DEDED8] rounded-[3px] p-7 sm:p-8 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-[#DEDED8]">
                  <span className="font-mono text-[11px] font-semibold tracking-wider text-[#0D47A1]">
                    01 — SOFTWARE PLATFORMS
                  </span>
                  <span className="font-mono text-[11px] text-[#5B5E64]">5 PRODUCTS</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-semibold text-[#141517] mt-5">
                  Plant Digital Twins &amp; On-Premise Intelligence
                </h3>
                <p className="text-sm text-[#5B5E64] mt-2 leading-relaxed">
                  Five industrial systems built around real P&amp;IDs, equipment CAD, aerial inspection imagery, and local language models.
                </p>

                <div className="mt-6 divide-y divide-[#DEDED8] border-t border-b border-[#DEDED8] bg-[#FAFAF8]">
                  {Object.values(PLATFORMS_DATA).map((p) => (
                    <Link
                      key={p.slug}
                      href={`/platforms/${p.slug}`}
                      className="group flex items-center justify-between px-4 py-3.5 hover:bg-[#F2F2EE] transition-colors"
                    >
                      <div>
                        <div className="text-sm font-semibold text-[#141517] group-hover:text-[#0D47A1] transition-colors">
                          {p.name}
                        </div>
                        <div className="font-mono text-[10px] text-[#7B7F86] mt-0.5">{p.code}</div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-[#5B5E64] group-hover:text-[#0D47A1] transition-transform duration-300 ease-weighted group-hover:translate-x-1" />
                    </Link>
                  ))}
                </div>
              </div>

              <div className="mt-6">
                <Link
                  href="/platforms"
                  className="group w-full py-3 px-4 rounded-[3px] bg-[#002855] hover:bg-[#0D47A1] text-[#FAFAF8] text-xs font-medium flex items-center justify-between transition-colors duration-300 ease-weighted"
                >
                  <span>Open Platforms Catalog</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-300 ease-weighted group-hover:translate-x-1" />
                </Link>
              </div>
            </div>

            {/* Division 02 */}
            <div className="bg-[#F2F2EE] border border-[#DEDED8] rounded-[3px] p-7 sm:p-8 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-[#DEDED8]">
                  <span className="font-mono text-[11px] font-semibold tracking-wider text-[#141517]">
                    02 — SYSTEMS ENGINEERING
                  </span>
                  <span className="font-mono text-[11px] text-[#5B5E64]">6 PRACTICES</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-semibold text-[#141517] mt-5">
                  Silicon-to-Cloud R&amp;D &amp; AI Cost Routing
                </h3>
                <p className="text-sm text-[#5B5E64] mt-2 leading-relaxed">
                  Dedicated engineering pods covering production applications, Opensmartroute AI cost control, embedded firmware, PCB/FPGA boards, and operator simulators.
                </p>

                <div className="mt-6 divide-y divide-[#DEDED8] border-t border-b border-[#DEDED8] bg-[#FAFAF8]">
                  {Object.values(SERVICES_DATA).map((s) => (
                    <Link
                      key={s.slug}
                      href={`/services/${s.slug}`}
                      className="group flex items-center justify-between px-4 py-3.5 hover:bg-[#F2F2EE] transition-colors"
                    >
                      <div>
                        <div className="text-sm font-semibold text-[#141517] group-hover:text-[#0D47A1] transition-colors">
                          {s.name}
                        </div>
                        <div className="font-mono text-[10px] text-[#7B7F86] mt-0.5">{s.code}</div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-[#5B5E64] group-hover:text-[#0D47A1] transition-transform duration-300 ease-weighted group-hover:translate-x-1" />
                    </Link>
                  ))}
                </div>
              </div>

              <div className="mt-6">
                <Link
                  href="/services"
                  className="group w-full py-3 px-4 rounded-[3px] bg-[#0D47A1] hover:bg-[#093680] text-white text-xs font-medium flex items-center justify-between transition-colors duration-300 ease-weighted"
                >
                  <span>Open Engineering Directory</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-300 ease-weighted group-hover:translate-x-1" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* VERTICAL SECTORS MATRIX */}
      <section className="py-20 bg-[#F2F2EE] border-b border-[#DEDED8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-[#DEDED8]">
            <div>
              <span className="font-mono text-[11px] tracking-[0.14em] uppercase text-[#5B5E64]">
                DOMAIN DEPLOYMENTS
              </span>
              <h2 className="text-3xl font-semibold text-[#141517] mt-1 tracking-tight">
                Industries We Serve
              </h2>
            </div>
            <Link
              href="/industries"
              className="group inline-flex items-center gap-1.5 text-xs font-medium text-[#0D47A1]"
            >
              <span>All 7 Sector Blueprints</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 ease-weighted group-hover:translate-x-1" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {INDUSTRIES_LIST.map((ind, idx) => (
              <Link
                key={ind.id}
                href={`/industries?sector=${ind.id}`}
                className="group p-5 rounded-[3px] bg-[#FAFAF8] border border-[#DEDED8] hover:border-[#141517] transition-colors flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between font-mono text-[10px] text-[#7B7F86]">
                    <span>0{idx + 1}</span>
                    <span>{ind.group === 'critical' ? 'INFRASTRUCTURE' : 'MANUFACTURING'}</span>
                  </div>
                  <h3 className="text-base font-semibold text-[#141517] group-hover:text-[#0D47A1] mt-3 transition-colors">
                    {ind.name}
                  </h3>
                  <p className="text-xs text-[#5B5E64] mt-2 line-clamp-3 leading-relaxed">{ind.challenge}</p>
                </div>
                <div className="mt-4 pt-3 border-t border-[#DEDED8] font-mono text-[11px] text-[#141517] inline-flex items-center gap-1">
                  <span>Inspect Blueprint</span>
                  <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-300 ease-weighted group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5-PHASE DELIVERY SEQUENCE */}
      <section className="py-20 bg-[#FAFAF8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl pb-10">
            <span className="font-mono text-[11px] tracking-[0.14em] uppercase text-[#5B5E64]">
              IMPLEMENTATION CADENCE
            </span>
            <h2 className="text-3xl font-semibold text-[#141517] mt-1 tracking-tight">
              Five-Stage Plant Rollout
            </h2>
            <p className="text-sm sm:text-base text-[#5B5E64] mt-2 leading-relaxed">
              Structured from OT telemetry discovery through air-gapped validation to multi-site plant operation.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 border border-[#DEDED8] divide-y md:divide-y-0 md:divide-x divide-[#DEDED8] bg-[#F2F2EE]">
            {[
              {
                num: '01',
                title: 'Discover & Audit',
                desc: 'Telemetry review, critical asset ranking, and baseline downtime math.',
              },
              {
                num: '02',
                title: 'Data Foundation',
                desc: 'Read-only OPC-UA/SCADA ingestion, GIS pinning, and local server setup.',
              },
              {
                num: '03',
                title: 'Twin & Local SLM',
                desc: '3D plant calibration, CCTV edge rules, and on-premise SOP indexing.',
              },
              {
                num: '04',
                title: 'Ops Integration',
                desc: 'Connected Operations Center views and human-approved CMMS work orders.',
              },
              {
                num: '05',
                title: 'Sustained Scale',
                desc: 'Drift tuning, scheduled calibration, and sister-plant replication.',
              },
            ].map((step) => (
              <div key={step.num} className="p-5 bg-[#FAFAF8]">
                <div className="font-mono text-xs font-semibold text-[#0D47A1]">PHASE {step.num}</div>
                <h3 className="text-sm font-semibold text-[#141517] mt-3">{step.title}</h3>
                <p className="text-xs text-[#5B5E64] mt-2 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <ExecutiveCTABanner
        heading="Schedule an engineering review with our team."
        subtext="Walk through an air-gapped Digital Twin pilot, Hidrostal/compressor diagnostics, or a custom hardware and AI scope."
        ctaLabel="Book Architecture Briefing"
      />
    </div>
  );
}
