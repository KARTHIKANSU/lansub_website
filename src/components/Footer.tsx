'use client';

import React from 'react';
import Link from 'next/link';
import { MapPin, Phone, Mail } from 'lucide-react';
import { useBriefing } from '@/context/BriefingContext';

export function Footer() {
  const { openModal } = useBriefing();

  return (
    <footer className="bg-[#002855] text-[#D7E2EE] pt-16 pb-12 border-t border-[#003B7A]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-[#003B7A]">
          <div className="lg:col-span-4 space-y-4">
            <Link
              href="/"
              className="inline-flex items-center py-1 transition-opacity hover:opacity-85"
              aria-label="Lansub Technologies Home"
            >
              <img src="/logo-white.png" alt="Lansub Technologies" className="h-10 w-auto object-contain" />
            </Link>
            <p className="text-sm text-[#8E939B] leading-relaxed">
              Industrial software platforms and systems engineering for refining, mining, power generation, and continuous manufacturing.
            </p>
            <div className="space-y-2 pt-2 text-xs text-[#B4B8BF]">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#8E939B] shrink-0 mt-0.5" />
                <span>
                  19, Block 2, Crescent Innovation and Incubation Council, Vandalur, Chennai, Tamil Nadu, India
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#8E939B] shrink-0" />
                <a href="tel:+918667257110" className="hover:text-[#FAFAF8] transition-colors font-mono">
                  +91 8667257110
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#8E939B] shrink-0" />
                <a href="mailto:info@lansub.com" className="hover:text-[#FAFAF8] transition-colors font-mono">
                  info@lansub.com
                </a>
              </div>
            </div>
          </div>

          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-[11px] font-mono font-medium uppercase tracking-[0.14em] text-[#FAFAF8]">
              Software Platforms
            </h4>
            <ul className="space-y-2 text-sm text-[#8E939B]">
              <li>
                <Link href="/platforms/digital-twin" className="hover:text-[#FAFAF8] hairline-underline transition-colors">
                  Predictive Maintenance &amp; Digital Twin
                </Link>
              </li>
              <li>
                <Link href="/platforms/drone-satcom" className="hover:text-[#FAFAF8] hairline-underline transition-colors">
                  GIS Drone &amp; Satcom Inspection
                </Link>
              </li>
              <li>
                <Link href="/platforms/vision-ai" className="hover:text-[#FAFAF8] hairline-underline transition-colors">
                  Vision AI Camera Intelligence
                </Link>
              </li>
              <li>
                <Link href="/platforms/enterprise-slm" className="hover:text-[#FAFAF8] hairline-underline transition-colors">
                  Air-Gapped Enterprise SLM
                </Link>
              </li>
              <li>
                <Link href="/platforms/operations-center" className="hover:text-[#FAFAF8] hairline-underline transition-colors">
                  Connected Operations Center
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-[11px] font-mono font-medium uppercase tracking-[0.14em] text-[#FAFAF8]">
              Engineering Practices
            </h4>
            <ul className="space-y-2 text-sm text-[#8E939B]">
              <li>
                <Link href="/services/app-engineering" className="hover:text-[#FAFAF8] hairline-underline transition-colors">
                  Mobile, Web &amp; Desktop Dev &amp; QA
                </Link>
              </li>
              <li>
                <Link href="/services/custom-ai" className="hover:text-[#FAFAF8] hairline-underline transition-colors">
                  Custom AI &amp; Agentic Systems
                </Link>
              </li>
              <li>
                <Link href="/services/opensmartroute" className="hover:text-[#FAFAF8] hairline-underline transition-colors">
                  Opensmartroute AI (AI FinOps)
                </Link>
              </li>
              <li>
                <Link href="/services/embedded-software" className="hover:text-[#FAFAF8] hairline-underline transition-colors">
                  Embedded Software Dev &amp; Testing
                </Link>
              </li>
              <li>
                <Link href="/services/hardware-fpga" className="hover:text-[#FAFAF8] hairline-underline transition-colors">
                  Hardware Design (PCB, FPGA, ASIC)
                </Link>
              </li>
              <li>
                <Link href="/services/edtech" className="hover:text-[#FAFAF8] hairline-underline transition-colors">
                  Enterprise EdTech Solutions
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-[11px] font-mono font-medium uppercase tracking-[0.14em] text-[#FAFAF8]">
              Reference
            </h4>
            <ul className="space-y-2 text-sm text-[#8E939B]">
              <li>
                <Link href="/industries" className="hover:text-[#FAFAF8] hairline-underline transition-colors">
                  Target Industries
                </Link>
              </li>
              <li>
                <Link href="/solutions" className="hover:text-[#FAFAF8] hairline-underline transition-colors">
                  Solutions &amp; ROI
                </Link>
              </li>
              <li>
                <Link href="/company" className="hover:text-[#FAFAF8] hairline-underline transition-colors">
                  Company &amp; Contact
                </Link>
              </li>
            </ul>
            <div className="pt-2">
              <button
                onClick={() => openModal('Executive Architecture Briefing')}
                className="w-full py-2.5 px-3 rounded-[3px] bg-[#0D47A1] hover:bg-[#093680] text-white text-xs font-medium transition-colors duration-300 ease-weighted"
              >
                Book Briefing
              </button>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#7B7F86]">
          <div>© 2026 Lansub Technologies. All rights reserved.</div>
          <div className="font-mono text-[#8E939B]">
            Chennai, India · +91 8667257110 · info@lansub.com
          </div>
        </div>
      </div>
    </footer>
  );
}
