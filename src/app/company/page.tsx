'use client';

import React from 'react';
import { ServerOff, ShieldCheck, Cpu, MapPin, Phone, Mail } from 'lucide-react';
import { Breadcrumbs, ExecutiveCTABanner } from '@/components/SharedSections';
import { MaskedReveal } from '@/components/EditorialMotion';

export default function CompanyPage() {
  return (
    <div className="page-animate bg-[#FAFAF8] text-[#141517]">
      <Breadcrumbs items={[{ label: 'Company & Governance' }]} />

      <section className="bg-[#FAFAF8] py-16 border-b border-[#DEDED8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4">
            <span className="font-mono text-[11px] tracking-[0.14em] uppercase text-[#5B5E64]">
              COMPANY &amp; GOVERNANCE
            </span>
          </div>
          <div className="lg:col-span-8 max-w-2xl">
            <MaskedReveal>
              <h1 className="text-3xl sm:text-5xl font-semibold text-[#141517] tracking-[-0.025em]">
                Built for plant directors, security teams, and continuous operations.
              </h1>
            </MaskedReveal>
            <p className="text-base text-[#5B5E64] mt-4 leading-relaxed">
              Lansub Technologies pairs industrial process simulation with full-stack silicon-to-cloud engineering — prioritizing deterministic reliability, air-gapped sovereignty, and direct accountability.
            </p>
          </div>
        </div>
      </section>

      <section className="py-16 bg-[#F2F2EE] border-b border-[#DEDED8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-xl font-semibold text-[#141517] mb-8">Deployment &amp; Control Standards</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 border border-[#DEDED8] divide-y md:divide-y-0 md:divide-x divide-[#DEDED8] bg-[#FAFAF8]">
            <div className="p-7">
              <ServerOff className="w-5 h-5 text-[#141517]" />
              <h3 className="text-base font-semibold text-[#141517] mt-4">Air-Gapped On-Premise</h3>
              <p className="text-xs text-[#5B5E64] mt-2 leading-relaxed">
                Zero external internet dependencies. Local SLMs, Vision AI inference, and 3D twins execute entirely inside your plant OT/IT boundary.
              </p>
            </div>
            <div className="p-7">
              <ShieldCheck className="w-5 h-5 text-[#0D47A1]" />
              <h3 className="text-base font-semibold text-[#141517] mt-4">Role-Based Access &amp; Approvals</h3>
              <p className="text-xs text-[#5B5E64] mt-2 leading-relaxed">
                Scoped operational views (RBAC), enterprise SSO, and mandatory human engineer sign-off gates before CMMS dispatch.
              </p>
            </div>
            <div className="p-7">
              <Cpu className="w-5 h-5 text-[#156D46]" />
              <h3 className="text-base font-semibold text-[#141517] mt-4">Read-Only OT Telemetry Ingestion</h3>
              <p className="text-xs text-[#5B5E64] mt-2 leading-relaxed">
                Hardened edge gateways read PLC, DCS, and SCADA streams without altering certified hardware safety interlocks.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-[#FAFAF8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <span className="font-mono text-[11px] tracking-[0.14em] uppercase text-[#5B5E64]">
              R&amp;D HEADQUARTERS
            </span>
            <h2 className="text-2xl font-semibold text-[#141517] mt-1">Office Location &amp; Direct Contact</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 border border-[#DEDED8] divide-y md:divide-y-0 md:divide-x divide-[#DEDED8] bg-[#F2F2EE]">
            <div className="p-6 space-y-2">
              <MapPin className="w-4 h-4 text-[#0D47A1]" />
              <div className="font-mono text-[10px] tracking-[0.12em] text-[#7B7F86] uppercase pt-1">Office Location</div>
              <p className="text-sm font-medium text-[#141517] leading-relaxed">
                19, Block 2, Crescent Innovation and Incubation Council, Vandalur, Chennai, Tamil Nadu, India
              </p>
            </div>

            <div className="p-6 space-y-2">
              <Phone className="w-4 h-4 text-[#0D47A1]" />
              <div className="font-mono text-[10px] tracking-[0.12em] text-[#7B7F86] uppercase pt-1">Phone</div>
              <a href="tel:+918667257110" className="block font-mono text-base font-semibold text-[#141517] hover:text-[#0D47A1]">
                +91 8667257110
              </a>
            </div>

            <div className="p-6 space-y-2">
              <Mail className="w-4 h-4 text-[#0D47A1]" />
              <div className="font-mono text-[10px] tracking-[0.12em] text-[#7B7F86] uppercase pt-1">Email</div>
              <a href="mailto:info@lansub.com" className="block font-mono text-base font-semibold text-[#141517] hover:text-[#0D47A1]">
                info@lansub.com
              </a>
            </div>
          </div>
        </div>
      </section>

      <ExecutiveCTABanner
        heading="Discuss a deployment with Lansub Technologies."
        subtext="Connect directly with our principal engineers and leadership team in Chennai."
        ctaLabel="Schedule Briefing"
      />
    </div>
  );
}
