'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowUpRight, Check, ArrowRight } from 'lucide-react';
import { SERVICES_DATA } from '@/data/lansubData';
import { useBriefing } from '@/context/BriefingContext';
import { Breadcrumbs } from '@/components/SharedSections';
import { MaskedReveal } from '@/components/EditorialMotion';

export default function ServiceDetailPage() {
  const params = useParams();
  const slug = String(params?.slug || 'opensmartroute');
  const s = SERVICES_DATA[slug] || SERVICES_DATA['opensmartroute'];
  const otherServices = Object.values(SERVICES_DATA).filter((item) => item.slug !== s.slug);
  const { openModal } = useBriefing();
  const [monthlySpend, setMonthlySpend] = useState(40000);
  const annualSavings = Math.round(monthlySpend * 12 * 0.55);

  return (
    <div className="page-animate bg-[#FAFAF8] text-[#141517]">
      <Breadcrumbs items={[{ label: 'Engineering', href: '/services' }, { label: s.name }]} />

      <section className="bg-[#FAFAF8] py-14 lg:py-20 border-b border-[#DEDED8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-5">
            <span className="inline-block px-2.5 py-1 border border-[#141517] font-mono text-[11px] font-semibold text-[#141517]">
              {s.code}
            </span>
            <MaskedReveal>
              <h1 className="text-3xl sm:text-5xl font-semibold text-[#141517] leading-tight tracking-[-0.025em]">
                {s.name}
              </h1>
            </MaskedReveal>
            <p className="text-base text-[#5B5E64] leading-relaxed">{s.summary}</p>
            <div className="flex flex-wrap gap-2 pt-1">
              {s.stack.map((st) => (
                <span
                  key={st}
                  className="px-2.5 py-1 bg-[#F2F2EE] border border-[#DEDED8] font-mono text-[11px] text-[#141517]"
                >
                  {st}
                </span>
              ))}
            </div>
            <div className="pt-2">
              <button
                onClick={() => openModal(`${s.name} - Scope Consultation`)}
                className="px-5 py-3 rounded-[3px] bg-[#0D47A1] hover:bg-[#093680] text-white text-xs font-medium transition-colors inline-flex items-center gap-2"
              >
                <span>Engage Engineering Pod</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {s.hasFinOpsCalculator && (
        <section className="py-16 bg-[#F2F2EE] border-b border-[#DEDED8]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 border border-[#DEDED8] bg-[#FAFAF8]">
              <div className="lg:col-span-6 p-6 sm:p-8 space-y-5 border-b lg:border-b-0 lg:border-r border-[#DEDED8]">
                <span className="font-mono text-[10px] tracking-[0.12em] font-semibold text-[#0D47A1]">
                  OPENSMARTROUTE // COST ROUTING SIMULATOR
                </span>
                <h2 className="text-2xl font-semibold text-[#141517]">Estimate Monthly LLM Bill Reduction</h2>
                <p className="text-xs sm:text-sm text-[#5B5E64] leading-relaxed">
                  Adjust current monthly API spend across external foundation models to estimate savings with Opensmartroute local SLM fallback and semantic caching.
                </p>
                <div>
                  <div className="flex justify-between text-xs font-mono mb-2">
                    <span>Current Monthly LLM Spend</span>
                    <span className="font-semibold text-[#0D47A1]">${monthlySpend.toLocaleString()} / mo</span>
                  </div>
                  <input
                    type="range"
                    min={5000}
                    max={250000}
                    step={5000}
                    value={monthlySpend}
                    onChange={(e) => setMonthlySpend(Number(e.target.value))}
                    className="w-full"
                  />
                </div>
              </div>
              <div className="lg:col-span-6 bg-[#002855] text-[#FAFAF8] p-6 sm:p-8 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="text-[11px] font-mono text-[#C7D7EA]">
                    MODELED ANNUAL REDUCTION (55% ROUTING ASSUMPTION)
                  </div>
                  <div className="font-mono text-4xl font-semibold text-[#FAFAF8]">
                    ${annualSavings.toLocaleString()} / yr
                  </div>
                  <p className="text-xs text-[#A0A4AC] leading-relaxed pt-1">
                    Routes classification, formatting, and internal RAG queries to on-prem Sovereign SLMs with zero external PII exposure.
                  </p>
                </div>
                <div>
                  <button
                    onClick={() => openModal('Opensmartroute AI FinOps Audit')}
                    className="px-4 py-2.5 rounded-[3px] bg-[#0D47A1] hover:bg-[#093680] text-white text-xs font-medium transition-colors"
                  >
                    Request Routing Audit →
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="py-16 bg-[#FAFAF8] border-b border-[#DEDED8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-semibold text-[#141517] mb-6">Engineering Deliverables</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 border border-[#DEDED8] divide-y md:divide-y-0 md:divide-x divide-[#DEDED8] bg-[#F2F2EE]">
            {s.deliverables.map((del) => (
              <div key={del} className="p-5 bg-[#FAFAF8] border-b border-[#DEDED8] flex items-start gap-3">
                <Check className="w-4 h-4 text-[#0D47A1] shrink-0 mt-1" />
                <span className="text-sm font-medium text-[#141517]">{del}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 bg-[#F2F2EE] border-b border-[#DEDED8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#5B5E64]">DELIVERY PHASES</span>
          <h2 className="text-2xl font-semibold text-[#141517] mt-1 mb-8">5-Stage Execution Workflow</h2>
          <div className="grid grid-cols-1 md:grid-cols-5 border border-[#DEDED8] divide-y md:divide-y-0 md:divide-x divide-[#DEDED8] bg-[#FAFAF8]">
            {s.methodology.map((m) => (
              <div key={m.step} className="p-5">
                <div className="font-mono text-[11px] font-semibold text-[#0D47A1]">STAGE {m.step}</div>
                <h3 className="text-sm font-semibold text-[#141517] mt-2">{m.title}</h3>
                <p className="text-xs text-[#5B5E64] mt-1.5 leading-relaxed">{m.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-14 bg-[#FAFAF8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h3 className="text-base font-semibold text-[#141517] mb-5">Related Engineering Practices</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 border border-[#DEDED8] divide-y sm:divide-y-0 sm:divide-x divide-[#DEDED8] bg-[#F2F2EE]">
            {otherServices.map((os) => (
              <Link
                key={os.slug}
                href={`/services/${os.slug}`}
                className="p-5 bg-[#FAFAF8] hover:bg-[#F2F2EE] transition-colors flex flex-col justify-between"
              >
                <div>
                  <div className="font-mono text-[10px] font-semibold text-[#0D47A1]">{os.code}</div>
                  <div className="text-sm font-semibold text-[#141517] mt-1.5">{os.name}</div>
                </div>
                <div className="text-xs font-medium text-[#5B5E64] mt-4 inline-flex items-center gap-1">
                  Inspect Practice <ArrowRight className="w-3 h-3" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
