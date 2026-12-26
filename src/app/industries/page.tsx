'use client';

import React, { Suspense, useEffect } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Check } from 'lucide-react';
import { INDUSTRIES_LIST, PLATFORMS_DATA, SERVICES_DATA } from '@/data/lansubData';
import { useBriefing } from '@/context/BriefingContext';
import { Breadcrumbs } from '@/components/SharedSections';
import { MaskedReveal } from '@/components/EditorialMotion';

function IndustriesContent() {
  const searchParams = useSearchParams();
  const querySector = searchParams.get('sector') || '';
  const { openModal } = useBriefing();

  useEffect(() => {
    if (querySector) {
      const target = document.getElementById(`sector-${querySector}`);
      if (target) {
        setTimeout(() => target.scrollIntoView({ behavior: 'smooth', block: 'center' }), 120);
      }
    }
  }, [querySector]);

  return (
    <div className="page-animate bg-[#FAFAF8] text-[#141517]">
      <Breadcrumbs items={[{ label: 'Industries' }]} />

      <section className="bg-[#FAFAF8] py-16 border-b border-[#DEDED8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4">
            <span className="font-mono text-[11px] tracking-[0.14em] uppercase text-[#5B5E64]">
              VERTICAL SECTORS
            </span>
          </div>
          <div className="lg:col-span-8 max-w-2xl">
            <MaskedReveal>
              <h1 className="text-3xl sm:text-5xl font-semibold text-[#141517] tracking-[-0.025em]">
                Critical Infrastructure &amp; Continuous Manufacturing
              </h1>
            </MaskedReveal>
            <p className="text-base text-[#5B5E64] mt-4 leading-relaxed">
              Seven industrial domains mapped directly to Lansub simulation platforms and dedicated engineering practices.
            </p>
          </div>
        </div>
      </section>

      <section className="py-16 bg-[#F2F2EE]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          {INDUSTRIES_LIST.map((ind) => (
            <div
              key={ind.id}
              id={`sector-${ind.id}`}
              className={`rounded-[3px] border ${
                querySector === ind.id ? 'border-2 border-[#0D47A1]' : 'border-[#DEDED8]'
              } bg-[#FAFAF8] p-6 sm:p-8 transition-colors`}
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-6 space-y-4">
                  <span
                    className={`inline-block font-mono text-[10px] tracking-[0.12em] uppercase px-2 py-0.5 border ${
                      ind.group === 'critical'
                        ? 'bg-[#002855] text-[#FAFAF8] border-[#002855]'
                        : 'bg-[#F2F2EE] text-[#141517] border-[#DEDED8]'
                    }`}
                  >
                    {ind.badge}
                  </span>
                  <h2 className="text-2xl font-semibold text-[#141517]">{ind.name}</h2>
                  <p className="text-sm text-[#5B5E64] leading-relaxed">
                    <strong className="text-[#141517] font-medium">Primary Challenge:</strong> {ind.challenge}
                  </p>
                  <div className="space-y-2 pt-1">
                    {ind.outcomes.map((o) => (
                      <div key={o} className="flex items-center gap-2 text-xs font-medium text-[#141517]">
                        <Check className="w-3.5 h-3.5 text-[#156D46] shrink-0" />
                        <span>{o}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-6 bg-[#F2F2EE] rounded-[3px] p-6 border border-[#DEDED8] flex flex-col justify-between space-y-5">
                  <div>
                    <div className="text-[10px] font-mono uppercase tracking-[0.12em] text-[#5B5E64] mb-2.5">
                      Mapped Software Platforms
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {ind.platforms.map((slug) => {
                        const p = PLATFORMS_DATA[slug];
                        return (
                          <Link
                            key={slug}
                            href={`/platforms/${slug}`}
                            className="px-3 py-1.5 rounded-[2px] bg-[#FAFAF8] hover:bg-[#002855] text-[#141517] hover:text-[#FAFAF8] border border-[#DEDED8] text-xs font-medium transition-colors"
                          >
                            {p.name} →
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-mono uppercase tracking-[0.12em] text-[#5B5E64] mb-2.5">
                      Recommended Engineering Pods
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {ind.services.map((slug) => {
                        const s = SERVICES_DATA[slug];
                        return (
                          <Link
                            key={slug}
                            href={`/services/${slug}`}
                            className="px-3 py-1.5 rounded-[2px] bg-[#FAFAF8] hover:border-[#0D47A1] text-[#0D47A1] border border-[#DEDED8] text-xs font-medium transition-colors"
                          >
                            {s.name}
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                  <div className="pt-2 border-t border-[#DEDED8]">
                    <button
                      onClick={() => openModal(`${ind.name} - Sector Architecture Briefing`)}
                      className="text-xs font-medium text-[#0D47A1] hover:underline"
                    >
                      Schedule {ind.name} Architecture Review →
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default function IndustriesPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center font-mono text-xs text-[#5B5E64]">LOADING SECTORS...</div>}>
      <IndustriesContent />
    </Suspense>
  );
}
