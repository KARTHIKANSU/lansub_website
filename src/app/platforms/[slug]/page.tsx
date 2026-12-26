'use client';

import React from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useParams } from 'next/navigation';
import { ArrowUpRight, Check, ArrowRight } from 'lucide-react';
import { PLATFORMS_DATA } from '@/data/lansubData';
import { useBriefing } from '@/context/BriefingContext';
import { Breadcrumbs } from '@/components/SharedSections';
import { PlatformSandboxes } from '@/components/PlatformSandboxes';
import { MaskedReveal } from '@/components/EditorialMotion';

const OilGasDigitalTwinWorkspace = dynamic(
  () => import('@/components/twin/OilGasDigitalTwinWorkspace').then((m) => m.OilGasDigitalTwinWorkspace),
  {
    ssr: false,
    loading: () => (
      <div className="h-[75vh] bg-[#F2F2EE] text-[#141517] font-mono text-xs flex items-center justify-center">
        INITIALIZING 3D OIL &amp; GAS DIGITAL TWIN ENGINE...
      </div>
    ),
  }
);

export default function PlatformDetailPage() {
  const params = useParams();
  const slug = String(params?.slug || 'digital-twin');
  const p = PLATFORMS_DATA[slug] || PLATFORMS_DATA['digital-twin'];
  const otherPlatforms = Object.values(PLATFORMS_DATA).filter((item) => item.slug !== p.slug);
  const { openModal } = useBriefing();

  if (p.slug === 'digital-twin') {
    return (
      <div className="page-animate bg-[#FAFAF8] text-[#141517]">
        <Breadcrumbs items={[{ label: 'Platforms', href: '/platforms' }, { label: p.name }]} />

        {/* Full Interactive Oil & Gas Digital Twin with Sovereign SLM */}
        <OilGasDigitalTwinWorkspace />

        {/* Platform Specs & Architecture Reference Below the Interactive Workspace */}
        <section className="py-16 bg-[#F2F2EE] border-t border-b border-[#DEDED8]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5 bg-[#FAFAF8] rounded-[3px] p-7 border border-[#DEDED8]">
              <span className="font-mono text-[10px] tracking-[0.12em] uppercase text-[#B45309] border border-[#B45309]/40 px-2 py-0.5">
                OPERATIONAL BOTTLENECK
              </span>
              <h3 className="text-xl font-semibold text-[#141517] mt-4">Problem Scope</h3>
              <p className="text-sm text-[#5B5E64] mt-3 leading-relaxed">{p.problem}</p>
              <div className="mt-6 pt-5 border-t border-[#DEDED8]">
                <div className="text-[10px] font-mono text-[#7B7F86] uppercase mb-2.5">Target Verticals</div>
                <div className="flex flex-wrap gap-2">
                  {p.industries.map((ind) => (
                    <span
                      key={ind}
                      className="px-2.5 py-1 bg-[#F2F2EE] text-[#141517] text-xs font-medium border border-[#DEDED8]"
                    >
                      {ind}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 bg-[#FAFAF8] rounded-[3px] p-7 border border-[#DEDED8]">
              <span className="font-mono text-[10px] tracking-[0.12em] uppercase text-[#0D47A1] border border-[#0D47A1]/40 px-2 py-0.5">
                SYSTEM ARCHITECTURE
              </span>
              <h3 className="text-xl font-semibold text-[#141517] mt-4">Deployment &amp; Integration Specs</h3>
              <ul className="mt-4 space-y-3">
                {p.architecture.map((spec) => (
                  <li key={spec} className="flex items-start gap-3 text-sm text-[#5B5E64]">
                    <Check className="w-4 h-4 text-[#0D47A1] shrink-0 mt-1" />
                    <span>{spec}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  onClick={() => openModal(`${p.name} - Technical Demo`)}
                  className="px-5 py-2.5 rounded-[3px] bg-[#0D47A1] hover:bg-[#093680] text-white text-xs font-medium transition-colors inline-flex items-center gap-2"
                >
                  <span>Request {p.code} Pilot</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
                <Link
                  href="/solutions"
                  className="px-5 py-2.5 rounded-[3px] bg-[#F2F2EE] border border-[#DEDED8] hover:border-[#141517] text-[#141517] text-xs font-medium transition-colors"
                >
                  Model ROI Impact
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="py-14 bg-[#FAFAF8]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h3 className="text-base font-semibold text-[#141517] mb-5">Other Lansub Platforms</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-[#DEDED8] divide-y sm:divide-y-0 sm:divide-x divide-[#DEDED8] bg-[#F2F2EE]">
              {otherPlatforms.map((op) => (
                <Link
                  key={op.slug}
                  href={`/platforms/${op.slug}`}
                  className="p-5 bg-[#FAFAF8] hover:bg-[#F2F2EE] transition-colors flex flex-col justify-between"
                >
                  <div>
                    <div className="font-mono text-[10px] font-semibold text-[#0D47A1]">{op.code}</div>
                    <div className="text-sm font-semibold text-[#141517] mt-1.5">{op.name}</div>
                  </div>
                  <div className="text-xs font-medium text-[#5B5E64] mt-4 inline-flex items-center gap-1">
                    Inspect <ArrowRight className="w-3 h-3" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="page-animate bg-[#FAFAF8] text-[#141517]">
      <Breadcrumbs items={[{ label: 'Platforms', href: '/platforms' }, { label: p.name }]} />

      <section className="bg-[#FAFAF8] py-14 lg:py-20 border-b border-[#DEDED8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-7 space-y-5">
              <span className="inline-block px-2.5 py-1 border border-[#141517] font-mono text-[11px] font-semibold text-[#141517]">
                {p.code}
              </span>
              <MaskedReveal>
                <h1 className="text-3xl sm:text-5xl font-semibold text-[#141517] leading-tight tracking-[-0.025em]">
                  {p.name}
                </h1>
              </MaskedReveal>
              <p className="text-base text-[#5B5E64] leading-relaxed">{p.heroSummary}</p>
              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  onClick={() => openModal(`${p.name} - Technical Demo`)}
                  className="px-5 py-3 rounded-[3px] bg-[#0D47A1] hover:bg-[#093680] text-white text-xs font-medium transition-colors inline-flex items-center gap-2"
                >
                  <span>Request {p.code} Demo</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
                <Link
                  href="/solutions"
                  className="px-5 py-3 rounded-[3px] bg-[#F2F2EE] border border-[#DEDED8] hover:border-[#141517] text-[#141517] text-xs font-medium transition-colors"
                >
                  Model ROI Impact
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 bg-[#F2F2EE] border border-[#DEDED8] divide-y divide-[#DEDED8]">
              {p.metrics.map((m) => (
                <div key={m.label} className="p-4 flex items-baseline justify-between gap-4">
                  <div className="text-xs text-[#5B5E64]">{m.label}</div>
                  <div className="font-mono text-2xl font-semibold text-[#141517]">{m.value}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-[#F2F2EE] border-b border-[#DEDED8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#5B5E64]">
              INTERACTIVE SIMULATOR
            </span>
            <h2 className="text-2xl sm:text-3xl font-semibold text-[#141517] mt-1 tracking-tight">
              {p.name} Telemetry &amp; Control Sandbox
            </h2>
          </div>
          <div className="rounded-[3px] border border-[#DEDED8] bg-[#FAFAF8] p-6 sm:p-8">
            <PlatformSandboxes type={p.simulatorType} />
          </div>
        </div>
      </section>

      <section className="py-16 bg-[#FAFAF8] border-b border-[#DEDED8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 bg-[#F2F2EE] rounded-[3px] p-7 border border-[#DEDED8]">
            <span className="font-mono text-[10px] tracking-[0.12em] uppercase text-[#B45309] border border-[#B45309]/40 px-2 py-0.5">
              OPERATIONAL BOTTLENECK
            </span>
            <h3 className="text-xl font-semibold text-[#141517] mt-4">Problem Scope</h3>
            <p className="text-sm text-[#5B5E64] mt-3 leading-relaxed">{p.problem}</p>
            <div className="mt-6 pt-5 border-t border-[#DEDED8]">
              <div className="text-[10px] font-mono text-[#7B7F86] uppercase mb-2.5">Target Verticals</div>
              <div className="flex flex-wrap gap-2">
                {p.industries.map((ind) => (
                  <span key={ind} className="px-2.5 py-1 bg-[#FAFAF8] text-[#141517] text-xs font-medium border border-[#DEDED8]">
                    {ind}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-[#FAFAF8] rounded-[3px] p-7 border border-[#DEDED8]">
            <span className="font-mono text-[10px] tracking-[0.12em] uppercase text-[#0D47A1] border border-[#0D47A1]/40 px-2 py-0.5">
              SYSTEM ARCHITECTURE
            </span>
            <h3 className="text-xl font-semibold text-[#141517] mt-4">Deployment &amp; Integration Specs</h3>
            <ul className="mt-4 space-y-3">
              {p.architecture.map((spec) => (
                <li key={spec} className="flex items-start gap-3 text-sm text-[#5B5E64]">
                  <Check className="w-4 h-4 text-[#0D47A1] shrink-0 mt-1" />
                  <span>{spec}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="py-14 bg-[#F2F2EE]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h3 className="text-base font-semibold text-[#141517] mb-5">Other Lansub Platforms</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-[#DEDED8] divide-y sm:divide-y-0 sm:divide-x divide-[#DEDED8] bg-[#FAFAF8]">
            {otherPlatforms.map((op) => (
              <Link
                key={op.slug}
                href={`/platforms/${op.slug}`}
                className="p-5 bg-[#FAFAF8] hover:bg-[#F2F2EE] transition-colors flex flex-col justify-between"
              >
                <div>
                  <div className="font-mono text-[10px] font-semibold text-[#0D47A1]">{op.code}</div>
                  <div className="text-sm font-semibold text-[#141517] mt-1.5">{op.name}</div>
                </div>
                <div className="text-xs font-medium text-[#5B5E64] mt-4 inline-flex items-center gap-1">
                  Inspect <ArrowRight className="w-3 h-3" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
