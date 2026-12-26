'use client';

import React from 'react';
import Link from 'next/link';
import { Home, ChevronRight, ArrowRight } from 'lucide-react';
import { useBriefing } from '@/context/BriefingContext';

export function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="bg-[#F2F2EE] border-b border-[#DEDED8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center gap-2 font-mono text-[11px] text-[#5B5E64]">
        <Link href="/" className="hover:text-[#141517] inline-flex items-center gap-1.5 transition-colors">
          <Home className="w-3 h-3" />
          <span>Index</span>
        </Link>
        {items.map((item, idx) => (
          <React.Fragment key={item.label}>
            <ChevronRight className="w-3 h-3 text-[#7B7F86]" />
            {idx === items.length - 1 || !item.href ? (
              <span className="text-[#141517] font-semibold">{item.label}</span>
            ) : (
              <Link href={item.href} className="hover:text-[#141517] transition-colors">
                {item.label}
              </Link>
            )}
          </React.Fragment>
        ))}
      </div>
    </nav>
  );
}

export function ExecutiveCTABanner({
  heading,
  subtext,
  ctaLabel,
}: {
  heading: string;
  subtext: string;
  ctaLabel: string;
}) {
  const { openModal } = useBriefing();

  return (
    <section className="bg-[#002855] text-[#FAFAF8] py-16 border-t border-[#003B7A]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
        <div className="max-w-2xl space-y-3">
          <span className="font-mono text-[11px] tracking-[0.14em] uppercase text-[#C7D7EA]">
            SYSTEMS DEPLOYMENT &amp; PILOT DESK
          </span>
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-[#FAFAF8]">{heading}</h2>
          <p className="text-sm sm:text-base text-[#A0A4AC] leading-relaxed">{subtext}</p>
        </div>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
          <button
            onClick={() => openModal(ctaLabel)}
            className="group px-6 py-3 rounded-[3px] bg-[#0D47A1] hover:bg-[#093680] text-white text-xs font-medium tracking-wide transition-colors duration-300 ease-weighted inline-flex items-center justify-center gap-2"
          >
            <span>{ctaLabel}</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 ease-weighted group-hover:translate-x-1" />
          </button>
          <Link
            href="/solutions"
            className="px-6 py-3 rounded-[3px] bg-transparent hover:bg-white/5 border border-white/20 text-[#FAFAF8] text-xs font-medium text-center transition-colors duration-300 ease-weighted"
          >
            Calculate ROI Model
          </Link>
        </div>
      </div>
    </section>
  );
}
