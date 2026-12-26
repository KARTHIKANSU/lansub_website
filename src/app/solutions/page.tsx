'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useBriefing } from '@/context/BriefingContext';
import { Breadcrumbs } from '@/components/SharedSections';
import { MaskedReveal } from '@/components/EditorialMotion';

export default function SolutionsPage() {
  const { openModal } = useBriefing();
  const [rate, setRate] = useState(42000);
  const [assets, setAssets] = useState(50);
  const [aiSpend, setAiSpend] = useState(30000);

  const dtSavings = Math.round(assets * rate * 0.78);
  const llmSavings = Math.round(aiSpend * 12 * 0.55);
  const total = dtSavings + llmSavings;

  const accelerators = [
    {
      code: 'ACCEL-01',
      title: 'TwinStart 60-Day Pilot',
      desc: 'Deploy predictive twins on 10–25 critical turbines, compressors, or mill rollers with SAP PM integration.',
      link: '/platforms/digital-twin',
    },
    {
      code: 'ACCEL-02',
      title: 'ZeroLeak SLM Vault',
      desc: 'Air-gapped on-prem Sovereign SLM deployment indexed over internal SOPs, P&IDs, and maintenance logs.',
      link: '/platforms/enterprise-slm',
    },
    {
      code: 'ACCEL-03',
      title: 'LegacyCam AI Retrofit',
      desc: 'Attach up to 100 existing RTSP cameras to edge Vision AI nodes for PPE, fire, and zone alerts.',
      link: '/platforms/vision-ai',
    },
    {
      code: 'ACCEL-04',
      title: 'SmartRoute FinOps Sprint',
      desc: 'Drop-in Opensmartroute gateway setup cutting external LLM API spend by routing routine traffic locally.',
      link: '/services/opensmartroute',
    },
  ];

  return (
    <div className="page-animate bg-[#FAFAF8] text-[#141517]">
      <Breadcrumbs items={[{ label: 'Solutions & ROI' }]} />

      <section className="bg-[#FAFAF8] py-16 border-b border-[#DEDED8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4">
            <span className="font-mono text-[11px] tracking-[0.14em] uppercase text-[#5B5E64]">
              PILOT PACKAGES &amp; ROI
            </span>
          </div>
          <div className="lg:col-span-8 max-w-2xl">
            <MaskedReveal>
              <h1 className="text-3xl sm:text-5xl font-semibold text-[#141517] tracking-[-0.025em]">
                Deployment Packages &amp; Savings Modeler
              </h1>
            </MaskedReveal>
            <p className="text-base text-[#5B5E64] mt-4 leading-relaxed">
              Fixed-scope 60–90 day deployment packages paired with an interactive scenario modeler using configurable plant assumptions.
            </p>
          </div>
        </div>
      </section>

      <section className="py-16 bg-[#F2F2EE] border-b border-[#DEDED8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 border border-[#DEDED8] divide-y md:divide-y-0 md:divide-x divide-[#DEDED8] bg-[#FAFAF8]">
          {accelerators.map((acc) => (
            <div key={acc.code} className="p-6 flex flex-col justify-between">
              <div>
                <span className="font-mono text-[10px] font-semibold text-[#0D47A1]">{acc.code}</span>
                <h3 className="text-base font-semibold text-[#141517] mt-2">{acc.title}</h3>
                <p className="text-xs text-[#5B5E64] mt-2 leading-relaxed">{acc.desc}</p>
              </div>
              <div className="mt-6 pt-4 border-t border-[#DEDED8] flex items-center justify-between text-xs">
                <Link href={acc.link} className="font-medium text-[#0D47A1]">
                  Architecture →
                </Link>
                <button
                  onClick={() => openModal(acc.title)}
                  className="font-medium text-[#141517] hover:text-[#0D47A1]"
                >
                  Inquire
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="py-16 bg-[#FAFAF8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <span className="font-mono text-[11px] tracking-[0.12em] uppercase text-[#5B5E64]">
              SCENARIO CALCULATOR (CONFIGURABLE ASSUMPTIONS)
            </span>
            <h2 className="text-2xl sm:text-3xl font-semibold text-[#141517] mt-1 tracking-tight">
              Downtime &amp; AI Routing Savings Estimator
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 border border-[#DEDED8] bg-[#F2F2EE]">
            <div className="lg:col-span-6 bg-[#FAFAF8] p-6 sm:p-8 space-y-6 border-b lg:border-b-0 lg:border-r border-[#DEDED8]">
              <div>
                <label className="block text-xs font-mono font-medium uppercase text-[#141517] mb-2">
                  1. Target Industry Sector
                </label>
                <select
                  value={rate}
                  onChange={(e) => setRate(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-[2px] border border-[#DEDED8] text-sm font-medium text-[#141517] bg-white"
                >
                  <option value={42000}>Oil &amp; Gas (Refineries, Upstream, Pipelines)</option>
                  <option value={36000}>Mining &amp; Mineral Processing</option>
                  <option value={33000}>Energy, Power Generation &amp; Utilities</option>
                  <option value={19000}>Textiles, Leather, Footwear &amp; Paper Mills</option>
                </select>
              </div>

              <div>
                <div className="flex justify-between text-xs font-mono mb-2">
                  <span>2. Monitored Critical Assets</span>
                  <span className="font-semibold text-[#0D47A1]">{assets} Assets</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={250}
                  step={5}
                  value={assets}
                  onChange={(e) => setAssets(Number(e.target.value))}
                  className="w-full"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-mono mb-2">
                  <span>3. Monthly Commercial LLM API Spend</span>
                  <span className="font-semibold text-[#0D47A1]">${aiSpend.toLocaleString()} / mo</span>
                </div>
                <input
                  type="range"
                  min={5000}
                  max={200000}
                  step={5000}
                  value={aiSpend}
                  onChange={(e) => setAiSpend(Number(e.target.value))}
                  className="w-full"
                />
              </div>
            </div>

            <div className="lg:col-span-6 bg-[#002855] text-[#FAFAF8] p-6 sm:p-8 flex flex-col justify-between">
              <div className="space-y-4">
                <span className="font-mono text-[11px] tracking-[0.12em] text-[#C7D7EA]">
                  ESTIMATED ANNUAL SCENARIO IMPACT
                </span>
                <div className="font-mono text-4xl sm:text-5xl font-semibold">${total.toLocaleString()}</div>
                <div className="grid grid-cols-2 gap-4 pt-3 border-t border-[#003B7A]">
                  <div>
                    <div className="text-xs text-[#C7D7EA]">Downtime &amp; Inspection</div>
                    <div className="font-mono text-lg font-semibold text-[#FAFAF8] mt-1">
                      ${dtSavings.toLocaleString()} / yr
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-[#C7D7EA]">Opensmartroute + SLM</div>
                    <div className="font-mono text-lg font-semibold text-[#7BA4E0] mt-1">
                      ${llmSavings.toLocaleString()} / yr
                    </div>
                  </div>
                </div>
              </div>
              <div className="pt-6">
                <button
                  onClick={() =>
                    openModal(
                      'Custom Enterprise ROI Business Case',
                      `ROI Estimate: $${total.toLocaleString()}/yr (${assets} monitored assets + $${aiSpend.toLocaleString()}/mo AI FinOps optimization)`
                    )
                  }
                  className="w-full py-3 rounded-[3px] bg-[#0D47A1] hover:bg-[#093680] text-white text-xs font-medium transition-colors"
                >
                  Request Custom Financial Model →
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
