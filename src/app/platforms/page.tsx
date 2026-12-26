'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { PLATFORMS_DATA } from '@/data/lansubData';
import { useBriefing } from '@/context/BriefingContext';
import { Breadcrumbs, ExecutiveCTABanner } from '@/components/SharedSections';
import { MaskedReveal } from '@/components/EditorialMotion';

export default function PlatformsHubPage() {
  const { openModal } = useBriefing();

  return (
    <div className="page-animate bg-[#FAFAF8] text-[#141517]">
      <Breadcrumbs items={[{ label: 'Platforms' }]} />

      <section className="bg-[#FAFAF8] py-16 border-b border-[#DEDED8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4">
            <span className="font-mono text-[11px] tracking-[0.14em] uppercase text-[#5B5E64]">
              01 — SOFTWARE CATALOG
            </span>
          </div>
          <div className="lg:col-span-8 max-w-2xl">
            <MaskedReveal>
              <h1 className="text-3xl sm:text-5xl font-semibold text-[#141517] tracking-[-0.025em]">
                Industrial Software &amp; Simulation Platforms
              </h1>
            </MaskedReveal>
            <p className="text-base text-[#5B5E64] mt-4 leading-relaxed">
              Five industrial software systems engineered for continuous operations. Run standalone inside your plant perimeter or connect all five inside the Operations Center.
            </p>
          </div>
        </div>
      </section>

      <section className="py-16 bg-[#F2F2EE]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          {Object.values(PLATFORMS_DATA).map((p, idx) => (
            <div
              key={p.slug}
              className="rounded-[3px] border border-[#DEDED8] hover:border-[#141517] bg-[#FAFAF8] overflow-hidden transition-colors"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12">
                <div className="lg:col-span-8 p-6 sm:p-8 space-y-4">
                  <div className="flex flex-wrap items-center gap-3 font-mono text-[11px]">
                    <span className="font-semibold text-[#0D47A1]">{`0${idx + 1} // ${p.code}`}</span>
                    <span className="text-[#DEDED8]">|</span>
                    <span className="text-[#5B5E64]">ON-PREM · ISOLATED VPC · EDGE</span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-semibold text-[#141517] tracking-tight">{p.name}</h2>
                  <p className="text-sm sm:text-base text-[#5B5E64] leading-relaxed">{p.heroSummary}</p>
                  <div className="flex flex-wrap gap-2 pt-1 font-mono text-[11px] text-[#5B5E64]">
                    {p.industries.map((ind) => (
                      <span key={ind} className="px-2.5 py-1 border border-[#DEDED8] bg-[#F2F2EE] text-[#141517]">
                        {ind}
                      </span>
                    ))}
                  </div>
                  <div className="pt-3 flex flex-wrap items-center gap-3">
                    <Link
                      href={`/platforms/${p.slug}`}
                      className="group inline-flex items-center gap-2 px-5 py-2.5 rounded-[3px] bg-[#0D47A1] hover:bg-[#093680] text-white text-xs font-medium transition-colors duration-300 ease-weighted"
                    >
                      <span>
                        {p.slug === 'digital-twin'
                          ? 'Launch 3D Oil & Gas Digital Twin'
                          : 'Open Platform Simulator'}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 ease-weighted group-hover:translate-x-1" />
                    </Link>
                    <button
                      onClick={() => openModal(`${p.name} - Pilot Inquiry`)}
                      className="px-5 py-2.5 rounded-[3px] border border-[#DEDED8] bg-[#FAFAF8] hover:bg-[#F2F2EE] text-[#141517] text-xs font-medium transition-colors"
                    >
                      Request Pilot
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-4 bg-[#F2F2EE] border-t lg:border-t-0 lg:border-l border-[#DEDED8] p-6 sm:p-8 flex flex-col justify-center">
                  <div className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#5B5E64] mb-4">
                    Platform Specifications
                  </div>
                  <div className="divide-y divide-[#DEDED8] border-t border-b border-[#DEDED8]">
                    {p.metrics.map((m) => (
                      <div key={m.label} className="py-3 flex items-baseline justify-between gap-3">
                        <div className="text-xs text-[#5B5E64]">{m.label}</div>
                        <div className="font-mono text-lg font-semibold text-[#141517] shrink-0">{m.value}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <ExecutiveCTABanner
        heading="Deploy one module or unify the full plant stack."
        subtext="Our systems team maps your existing SCADA, CCTV, and historian feeds into a zero-egress rollout plan."
        ctaLabel="Schedule Platform Review"
      />
    </div>
  );
}
