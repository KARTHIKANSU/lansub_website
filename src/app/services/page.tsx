'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { SERVICES_DATA } from '@/data/lansubData';
import { useBriefing } from '@/context/BriefingContext';
import { Breadcrumbs, ExecutiveCTABanner } from '@/components/SharedSections';
import { MaskedReveal } from '@/components/EditorialMotion';

export default function ServicesHubPage() {
  const { openModal } = useBriefing();

  return (
    <div className="page-animate bg-[#FAFAF8] text-[#141517]">
      <Breadcrumbs items={[{ label: 'Engineering' }]} />

      <section className="bg-[#002855] text-[#FAFAF8] py-16 border-b border-[#003B7A]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4">
            <span className="font-mono text-[11px] tracking-[0.14em] uppercase text-[#C7D7EA]">
              02 — SYSTEMS ENGINEERING
            </span>
          </div>
          <div className="lg:col-span-8 max-w-2xl">
            <MaskedReveal>
              <h1 className="text-3xl sm:text-5xl font-semibold mt-1 tracking-[-0.025em]">
                Engineering Services &amp; Opensmartroute AI
              </h1>
            </MaskedReveal>
            <p className="text-base text-[#A0A4AC] mt-4 leading-relaxed">
              Dedicated engineering pods covering production web/mobile/desktop software, custom models, multi-LLM FinOps routing, RTOS firmware, PCB/FPGA/ASIC boards, and operator simulators.
            </p>
          </div>
        </div>
      </section>

      <section className="py-16 bg-[#F2F2EE]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          {Object.values(SERVICES_DATA).map((s) => (
            <div
              key={s.slug}
              className={`rounded-[3px] p-7 border ${
                s.slug === 'opensmartroute'
                  ? 'border-[#0D47A1] bg-[#FAFAF8]'
                  : 'border-[#DEDED8] bg-[#FAFAF8]'
              } flex flex-col justify-between`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#DEDED8]">
                  <span className="font-mono text-[11px] font-semibold text-[#5B5E64]">{s.code}</span>
                  {s.slug === 'opensmartroute' && (
                    <span className="px-2 py-0.5 border border-[#0D47A1] text-[#0D47A1] font-mono text-[10px] font-semibold">
                      FINOPS GATEWAY
                    </span>
                  )}
                </div>
                <h2 className="text-xl sm:text-2xl font-semibold text-[#141517] mt-4">{s.name}</h2>
                <p className="text-sm text-[#5B5E64] mt-2.5 leading-relaxed">{s.summary}</p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {s.stack.map((st) => (
                    <span
                      key={st}
                      className="px-2.5 py-1 border border-[#DEDED8] bg-[#F2F2EE] font-mono text-[11px] text-[#141517]"
                    >
                      {st}
                    </span>
                  ))}
                </div>
              </div>
              <div className="mt-6 pt-5 border-t border-[#DEDED8] flex items-center justify-between gap-3">
                <Link
                  href={`/services/${s.slug}`}
                  className="group inline-flex items-center gap-1.5 text-xs font-medium text-[#0D47A1]"
                >
                  <span>Architecture Details</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 ease-weighted group-hover:translate-x-1" />
                </Link>
                <button
                  onClick={() => openModal(`${s.name} - Pod Engagement`)}
                  className="px-4 py-2 rounded-[3px] bg-[#002855] hover:bg-[#0D47A1] text-[#FAFAF8] text-xs font-medium transition-colors"
                >
                  Engage Pod
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <ExecutiveCTABanner
        heading="Engage a multidisciplinary engineering pod."
        subtext="From custom silicon and embedded RTOS to multi-LLM cost routing, work directly with our engineers against clear delivery milestones."
        ctaLabel="Engage Engineering Pod"
      />
    </div>
  );
}
