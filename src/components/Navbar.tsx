'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ChevronDown,
  ArrowUpRight,
  Menu,
  X,
  ArrowRight,
  Activity,
  Satellite,
  Eye,
  Lock,
  LayoutDashboard,
  Smartphone,
  BrainCircuit,
  Route,
  Terminal,
  Cpu,
  GraduationCap,
} from 'lucide-react';
import { useBriefing } from '@/context/BriefingContext';

type MegaKey = 'platforms' | 'services' | 'industries' | null;

export function Navbar() {
  const pathname = usePathname();
  const { openModal } = useBriefing();
  const [activeMega, setActiveMega] = useState<MegaKey>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const openMega = (key: MegaKey) => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setActiveMega(key);
  };

  const scheduleClose = () => {
    closeTimer.current = setTimeout(() => setActiveMega(null), 180);
  };

  const closeMega = () => setActiveMega(null);

  const isActive = (prefix: string) => pathname.startsWith(prefix);

  return (
    <>
      <header
        id="main-header"
        className="sticky top-0 z-40 bg-[#FAFAF8] border-b border-[#DEDED8] transition-colors"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <Link href="/" className="flex items-center shrink-0 py-1.5" aria-label="Lansub Technologies Home">
              <img
                src="/logo.png"
                alt="Lansub Technologies"
                className="h-[42px] w-auto object-contain transition-opacity duration-300 ease-weighted hover:opacity-80"
              />
            </Link>

            <nav className="hidden lg:flex items-center gap-1 xl:gap-2" aria-label="Main Navigation">
              <div
                className="relative"
                onMouseEnter={() => openMega('platforms')}
                onMouseLeave={scheduleClose}
              >
                <Link
                  href="/platforms"
                  onClick={closeMega}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 text-[13px] font-medium border-b-2 transition-colors duration-300 ease-weighted ${
                    isActive('/platforms')
                      ? 'text-[#141517] border-[#0D47A1]'
                      : 'text-[#5B5E64] border-transparent hover:text-[#141517]'
                  }`}
                >
                  <span>Platforms</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-300 ease-weighted ${
                      activeMega === 'platforms' ? 'rotate-180 text-[#0D47A1]' : 'text-[#7B7F86]'
                    }`}
                  />
                </Link>
              </div>

              <div
                className="relative"
                onMouseEnter={() => openMega('services')}
                onMouseLeave={scheduleClose}
              >
                <Link
                  href="/services"
                  onClick={closeMega}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 text-[13px] font-medium border-b-2 transition-colors duration-300 ease-weighted ${
                    isActive('/services')
                      ? 'text-[#141517] border-[#0D47A1]'
                      : 'text-[#5B5E64] border-transparent hover:text-[#141517]'
                  }`}
                >
                  <span>Engineering</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-300 ease-weighted ${
                      activeMega === 'services' ? 'rotate-180 text-[#0D47A1]' : 'text-[#7B7F86]'
                    }`}
                  />
                </Link>
              </div>

              <div
                className="relative"
                onMouseEnter={() => openMega('industries')}
                onMouseLeave={scheduleClose}
              >
                <Link
                  href="/industries"
                  onClick={closeMega}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 text-[13px] font-medium border-b-2 transition-colors duration-300 ease-weighted ${
                    isActive('/industries')
                      ? 'text-[#141517] border-[#0D47A1]'
                      : 'text-[#5B5E64] border-transparent hover:text-[#141517]'
                  }`}
                >
                  <span>Industries</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-300 ease-weighted ${
                      activeMega === 'industries' ? 'rotate-180 text-[#0D47A1]' : 'text-[#7B7F86]'
                    }`}
                  />
                </Link>
              </div>

              <Link
                href="/solutions"
                className={`px-3 py-2 text-[13px] font-medium border-b-2 transition-colors duration-300 ease-weighted ${
                  isActive('/solutions')
                    ? 'text-[#141517] border-[#0D47A1]'
                    : 'text-[#5B5E64] border-transparent hover:text-[#141517]'
                }`}
              >
                Solutions &amp; ROI
              </Link>

              <Link
                href="/company"
                className={`px-3 py-2 text-[13px] font-medium border-b-2 transition-colors duration-300 ease-weighted ${
                  isActive('/company')
                    ? 'text-[#141517] border-[#0D47A1]'
                    : 'text-[#5B5E64] border-transparent hover:text-[#141517]'
                }`}
              >
                Company
              </Link>
            </nav>

            <div className="hidden lg:flex items-center gap-3">
              <button
                onClick={() => openModal('Executive Architecture Briefing')}
                className="group inline-flex items-center gap-2 px-4 py-2 rounded-[3px] text-xs font-medium tracking-wide text-[#FAFAF8] bg-[#002855] hover:bg-[#0D47A1] transition-colors duration-300 ease-weighted"
              >
                <span>Book Briefing</span>
                <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-300 ease-weighted group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </button>
            </div>

            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-[3px] text-[#141517] bg-[#F2F2EE] border border-[#DEDED8]"
              aria-label="Open Navigation Drawer"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* DESKTOP MEGA-MENU DROPDOWN */}
        <div
          onMouseEnter={() => {
            if (closeTimer.current) clearTimeout(closeTimer.current);
          }}
          onMouseLeave={scheduleClose}
          className={`hidden lg:block absolute left-0 right-0 top-full bg-[#FAFAF8] border-b border-[#DEDED8] shadow-mega transition-all duration-300 ease-weighted ${
            activeMega ? 'opacity-100 pointer-events-auto translate-y-0' : 'opacity-0 pointer-events-none -translate-y-1'
          }`}
        >
          <div className="max-w-7xl mx-auto px-6 lg:px-8 py-7">
            {activeMega === 'platforms' && (
              <div className="grid grid-cols-12 gap-8">
                <div className="col-span-4 bg-[#F2F2EE] rounded-[3px] p-6 border border-[#DEDED8] flex flex-col justify-between">
                  <div>
                    <span className="font-mono text-[10px] tracking-[0.14em] uppercase text-[#5B5E64]">
                      01 // SOFTWARE PLATFORMS
                    </span>
                    <h3 className="text-lg font-semibold text-[#141517] mt-2">
                      Industrial Software &amp; Digital Twin Systems
                    </h3>
                    <p className="text-xs text-[#5B5E64] mt-2 leading-relaxed">
                      Five modular systems deployed on-premise or inside isolated VPCs to monitor rotating machinery, inspect corridors, and enforce floor safety.
                    </p>
                  </div>
                  <div className="pt-5">
                    <Link
                      href="/platforms"
                      onClick={closeMega}
                      className="group inline-flex items-center gap-1.5 text-xs font-medium text-[#0D47A1]"
                    >
                      <span>View All 5 Platforms</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 ease-weighted group-hover:translate-x-1" />
                    </Link>
                  </div>
                </div>
                <div className="col-span-8 grid grid-cols-2 gap-3">
                  <Link
                    href="/platforms/digital-twin"
                    onClick={closeMega}
                    className="group p-3.5 rounded-[3px] border border-[#DEDED8] bg-[#F2F2EE] hover:border-[#0D47A1] transition-colors flex items-start gap-3"
                  >
                    <div className="w-8 h-8 rounded-[2px] bg-[#0D47A1] text-white flex items-center justify-center shrink-0">
                      <Activity className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-[#141517] group-hover:text-[#0D47A1] transition-colors">
                        Predictive Maintenance &amp; Oil &amp; Gas Digital Twin
                      </div>
                      <p className="text-xs text-[#5B5E64] mt-0.5">
                        Interactive 3D plant, live IIoT stream &amp; local RAG copilot.
                      </p>
                    </div>
                  </Link>

                  <Link
                    href="/platforms/drone-satcom"
                    onClick={closeMega}
                    className="group p-3.5 rounded-[3px] border border-transparent hover:border-[#DEDED8] hover:bg-[#F2F2EE] transition-colors flex items-start gap-3"
                  >
                    <div className="w-8 h-8 rounded-[2px] bg-[#F2F2EE] border border-[#DEDED8] text-[#141517] flex items-center justify-center shrink-0 group-hover:bg-[#002855] group-hover:text-white transition-colors">
                      <Satellite className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-[#141517]">
                        GIS-Pinned Drone &amp; Satcom Inspection
                      </div>
                      <p className="text-xs text-[#5B5E64] mt-0.5">Sub-2cm asset mapping &amp; orbital corridor checks.</p>
                    </div>
                  </Link>

                  <Link
                    href="/platforms/vision-ai"
                    onClick={closeMega}
                    className="group p-3.5 rounded-[3px] border border-transparent hover:border-[#DEDED8] hover:bg-[#F2F2EE] transition-colors flex items-start gap-3"
                  >
                    <div className="w-8 h-8 rounded-[2px] bg-[#F2F2EE] border border-[#DEDED8] text-[#141517] flex items-center justify-center shrink-0 group-hover:bg-[#002855] group-hover:text-white transition-colors">
                      <Eye className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-[#141517]">
                        Vision AI Camera Intelligence
                      </div>
                      <p className="text-xs text-[#5B5E64] mt-0.5">Edge PPE &amp; exclusion-zone monitoring over legacy CCTV.</p>
                    </div>
                  </Link>

                  <Link
                    href="/platforms/enterprise-slm"
                    onClick={closeMega}
                    className="group p-3.5 rounded-[3px] border border-transparent hover:border-[#DEDED8] hover:bg-[#F2F2EE] transition-colors flex items-start gap-3"
                  >
                    <div className="w-8 h-8 rounded-[2px] bg-[#002855] text-white flex items-center justify-center shrink-0">
                      <Lock className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-[#141517]">
                        Air-Gapped Enterprise SLM
                      </div>
                      <p className="text-xs text-[#5B5E64] mt-0.5">On-premise small language models over SOPs &amp; P&amp;IDs.</p>
                    </div>
                  </Link>

                  <Link
                    href="/platforms/operations-center"
                    onClick={closeMega}
                    className="col-span-2 group p-3.5 rounded-[3px] bg-[#F2F2EE] border border-[#DEDED8] hover:border-[#141517] transition-colors flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-[2px] bg-[#002855] text-white flex items-center justify-center shrink-0">
                        <LayoutDashboard className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-[#141517]">
                          Connected Operations Center (COC)
                        </div>
                        <p className="text-xs text-[#5B5E64]">
                          Multi-plant operations ledger federating SCADA, CCTV, and CMMS.
                        </p>
                      </div>
                    </div>
                    <span className="text-[11px] font-mono text-[#0D47A1]">INSPECT →</span>
                  </Link>
                </div>
              </div>
            )}

            {activeMega === 'services' && (
              <div className="grid grid-cols-12 gap-8">
                <div className="col-span-4 bg-[#002855] text-[#FAFAF8] rounded-[3px] p-6 flex flex-col justify-between">
                  <div>
                    <span className="font-mono text-[10px] tracking-[0.14em] uppercase text-[#8E939B]">
                      02 // SYSTEMS ENGINEERING
                    </span>
                    <h3 className="text-lg font-semibold mt-2">Engineering Pods &amp; Hardware R&amp;D</h3>
                    <p className="text-xs text-[#A0A4AC] mt-2 leading-relaxed">
                      Application software, Opensmartroute AI cost routing, RTOS firmware, custom PCB/FPGA boards, and operator training simulators.
                    </p>
                  </div>
                  <div className="pt-5">
                    <Link
                      href="/services"
                      onClick={closeMega}
                      className="group inline-flex items-center gap-1.5 text-xs font-medium text-[#FAFAF8]"
                    >
                      <span>View All 6 Practices</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 ease-weighted group-hover:translate-x-1" />
                    </Link>
                  </div>
                </div>
                <div className="col-span-8 grid grid-cols-2 gap-3">
                  <Link
                    href="/services/app-engineering"
                    onClick={closeMega}
                    className="group p-3.5 rounded-[3px] border border-transparent hover:border-[#DEDED8] hover:bg-[#F2F2EE] transition-colors flex items-start gap-3"
                  >
                    <div className="w-8 h-8 rounded-[2px] bg-[#F2F2EE] border border-[#DEDED8] text-[#141517] flex items-center justify-center shrink-0">
                      <Smartphone className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-[#141517]">
                        Mobile, Web &amp; Desktop Dev &amp; Testing
                      </div>
                      <p className="text-xs text-[#5B5E64] mt-0.5">Offline-first field clients, portals &amp; automated QA.</p>
                    </div>
                  </Link>

                  <Link
                    href="/services/custom-ai"
                    onClick={closeMega}
                    className="group p-3.5 rounded-[3px] border border-transparent hover:border-[#DEDED8] hover:bg-[#F2F2EE] transition-colors flex items-start gap-3"
                  >
                    <div className="w-8 h-8 rounded-[2px] bg-[#F2F2EE] border border-[#DEDED8] text-[#141517] flex items-center justify-center shrink-0">
                      <BrainCircuit className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-[#141517]">
                        Custom AI &amp; Agentic Systems
                      </div>
                      <p className="text-xs text-[#5B5E64] mt-0.5">Computer vision, domain RAG &amp; quantized SLMs.</p>
                    </div>
                  </Link>

                  <Link
                    href="/services/opensmartroute"
                    onClick={closeMega}
                    className="group p-3.5 rounded-[3px] bg-[#F2F2EE] border border-[#DEDED8] hover:border-[#0D47A1] transition-colors flex items-start gap-3"
                  >
                    <div className="w-8 h-8 rounded-[2px] bg-[#0D47A1] text-white flex items-center justify-center shrink-0">
                      <Route className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-[#141517]">Opensmartroute AI</span>
                        <span className="text-[9px] font-mono px-1.5 py-0.5 border border-[#0D47A1] text-[#0D47A1]">FINOPS</span>
                      </div>
                      <p className="text-xs text-[#5B5E64] mt-0.5">Dynamic LLM/SLM routing to lower inference spend.</p>
                    </div>
                  </Link>

                  <Link
                    href="/services/embedded-software"
                    onClick={closeMega}
                    className="group p-3.5 rounded-[3px] border border-transparent hover:border-[#DEDED8] hover:bg-[#F2F2EE] transition-colors flex items-start gap-3"
                  >
                    <div className="w-8 h-8 rounded-[2px] bg-[#F2F2EE] border border-[#DEDED8] text-[#141517] flex items-center justify-center shrink-0">
                      <Terminal className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-[#141517]">
                        Embedded Software Dev &amp; Testing
                      </div>
                      <p className="text-xs text-[#5B5E64] mt-0.5">RTOS, Embedded Linux, fieldbus stacks &amp; HIL QA.</p>
                    </div>
                  </Link>

                  <Link
                    href="/services/hardware-fpga"
                    onClick={closeMega}
                    className="group p-3.5 rounded-[3px] border border-transparent hover:border-[#DEDED8] hover:bg-[#F2F2EE] transition-colors flex items-start gap-3"
                  >
                    <div className="w-8 h-8 rounded-[2px] bg-[#F2F2EE] border border-[#DEDED8] text-[#141517] flex items-center justify-center shrink-0">
                      <Cpu className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-[#141517]">
                        Hardware Engineering (PCB, FPGA &amp; ASIC)
                      </div>
                      <p className="text-xs text-[#5B5E64] mt-0.5">Industrial PCB layout, FPGA logic &amp; silicon verification.</p>
                    </div>
                  </Link>

                  <Link
                    href="/services/edtech"
                    onClick={closeMega}
                    className="group p-3.5 rounded-[3px] border border-transparent hover:border-[#DEDED8] hover:bg-[#F2F2EE] transition-colors flex items-start gap-3"
                  >
                    <div className="w-8 h-8 rounded-[2px] bg-[#F2F2EE] border border-[#DEDED8] text-[#141517] flex items-center justify-center shrink-0">
                      <GraduationCap className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-[#141517]">
                        Enterprise EdTech Solutions
                      </div>
                      <p className="text-xs text-[#5B5E64] mt-0.5">Operator training twins &amp; interactive SOP LMS.</p>
                    </div>
                  </Link>
                </div>
              </div>
            )}

            {activeMega === 'industries' && (
              <div className="grid grid-cols-12 gap-8">
                <div className="col-span-6 space-y-3">
                  <div className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#5B5E64] border-b border-[#DEDED8] pb-2">
                    Critical Infrastructure
                  </div>
                  <div className="grid grid-cols-1 gap-2">
                    <Link
                      href="/industries?sector=oil-gas"
                      onClick={closeMega}
                      className="p-3 rounded-[3px] hover:bg-[#F2F2EE] border border-transparent hover:border-[#DEDED8] flex items-center justify-between transition-colors"
                    >
                      <div>
                        <div className="text-sm font-semibold text-[#141517]">Oil &amp; Gas (Upstream, Midstream &amp; Refining)</div>
                        <div className="text-xs text-[#5B5E64]">Compressor twins, pipeline GIS &amp; hazardous-area Vision AI</div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-[#0D47A1]" />
                    </Link>
                    <Link
                      href="/industries?sector=mining"
                      onClick={closeMega}
                      className="p-3 rounded-[3px] hover:bg-[#F2F2EE] border border-transparent hover:border-[#DEDED8] flex items-center justify-between transition-colors"
                    >
                      <div>
                        <div className="text-sm font-semibold text-[#141517]">Mining &amp; Mineral Processing</div>
                        <div className="text-xs text-[#5B5E64]">Crusher diagnostics, LiDAR pit-wall monitoring &amp; haul safety</div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-[#0D47A1]" />
                    </Link>
                    <Link
                      href="/industries?sector=energy"
                      onClick={closeMega}
                      className="p-3 rounded-[3px] hover:bg-[#F2F2EE] border border-transparent hover:border-[#DEDED8] flex items-center justify-between transition-colors"
                    >
                      <div>
                        <div className="text-sm font-semibold text-[#141517]">Energy, Power Generation &amp; Utilities</div>
                        <div className="text-xs text-[#5B5E64]">Turbine monitoring, BVLOS line patrols &amp; substation security</div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-[#0D47A1]" />
                    </Link>
                  </div>
                </div>

                <div className="col-span-6 space-y-3">
                  <div className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#5B5E64] border-b border-[#DEDED8] pb-2">
                    Continuous Manufacturing
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    {[
                      { id: 'textiles', name: 'Textiles & Technical Fabrics', desc: 'Loom twins & weave inspection' },
                      { id: 'leather', name: 'Leather & Tanneries', desc: 'Hide grading & chemical safety' },
                      { id: 'footwear', name: 'Footwear Manufacturing', desc: 'Press monitoring & vision QA' },
                      { id: 'paper-mills', name: 'Pulp & Paper Mills', desc: 'Calender twins & web-break QA' },
                    ].map((item) => (
                      <Link
                        key={item.id}
                        href={`/industries?sector=${item.id}`}
                        onClick={closeMega}
                        className="p-3 rounded-[3px] bg-[#F2F2EE] hover:border-[#141517] border border-[#DEDED8] transition-colors"
                      >
                        <div className="text-sm font-semibold text-[#141517]">{item.name}</div>
                        <p className="text-xs text-[#5B5E64] mt-1">{item.desc}</p>
                      </Link>
                    ))}
                  </div>
                  <div className="pt-1">
                    <Link
                      href="/industries"
                      onClick={closeMega}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0D47A1]"
                    >
                      <span>View All 7 Sectors</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* MOBILE NAVIGATION DRAWER */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div onClick={() => setMobileOpen(false)} className="fixed inset-0 bg-[#002855]/60" />
          <div
            data-lenis-prevent
            className="fixed right-0 top-0 bottom-0 w-full max-w-sm bg-[#FAFAF8] border-l border-[#DEDED8] overflow-y-auto overscroll-contain p-6 flex flex-col justify-between"
          >
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-[#DEDED8] pb-4">
                <img src="/logo.png" alt="Lansub Technologies" className="h-9 w-auto object-contain" />
                <button
                  onClick={() => setMobileOpen(false)}
                  className="p-2 rounded-[2px] text-[#5B5E64] hover:bg-[#F2F2EE]"
                  aria-label="Close Navigation Drawer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4">
                <Link href="/" onClick={() => setMobileOpen(false)} className="block text-sm font-semibold text-[#141517]">
                  Home Overview
                </Link>

                <div className="border-t border-[#DEDED8] pt-3">
                  <Link href="/platforms" onClick={() => setMobileOpen(false)} className="text-sm font-semibold text-[#0D47A1]">
                    Platforms (5)
                  </Link>
                  <div className="mt-2 pl-3 border-l border-[#DEDED8] space-y-2 text-xs text-[#5B5E64]">
                    <Link href="/platforms/digital-twin" onClick={() => setMobileOpen(false)} className="block py-1 hover:text-[#141517]">
                      Predictive Maintenance &amp; Oil &amp; Gas Digital Twin
                    </Link>
                    <Link href="/platforms/drone-satcom" onClick={() => setMobileOpen(false)} className="block py-1 hover:text-[#141517]">
                      GIS Drone &amp; Satcom Inspection
                    </Link>
                    <Link href="/platforms/vision-ai" onClick={() => setMobileOpen(false)} className="block py-1 hover:text-[#141517]">
                      Vision AI Camera Intelligence
                    </Link>
                    <Link href="/platforms/enterprise-slm" onClick={() => setMobileOpen(false)} className="block py-1 hover:text-[#141517]">
                      Air-Gapped Enterprise SLM
                    </Link>
                    <Link href="/platforms/operations-center" onClick={() => setMobileOpen(false)} className="block py-1 hover:text-[#141517]">
                      Connected Operations Center
                    </Link>
                  </div>
                </div>

                <div className="border-t border-[#DEDED8] pt-3">
                  <Link href="/services" onClick={() => setMobileOpen(false)} className="text-sm font-semibold text-[#0D47A1]">
                    Engineering (6)
                  </Link>
                  <div className="mt-2 pl-3 border-l border-[#DEDED8] space-y-2 text-xs text-[#5B5E64]">
                    <Link href="/services/app-engineering" onClick={() => setMobileOpen(false)} className="block py-1 hover:text-[#141517]">
                      Mobile, Web &amp; Desktop Dev &amp; QA
                    </Link>
                    <Link href="/services/custom-ai" onClick={() => setMobileOpen(false)} className="block py-1 hover:text-[#141517]">
                      Custom AI &amp; Agentic Systems
                    </Link>
                    <Link href="/services/opensmartroute" onClick={() => setMobileOpen(false)} className="block py-1 hover:text-[#141517] font-medium text-[#141517]">
                      Opensmartroute AI (AI FinOps)
                    </Link>
                    <Link href="/services/embedded-software" onClick={() => setMobileOpen(false)} className="block py-1 hover:text-[#141517]">
                      Embedded Software Dev &amp; QA
                    </Link>
                    <Link href="/services/hardware-fpga" onClick={() => setMobileOpen(false)} className="block py-1 hover:text-[#141517]">
                      Hardware Engineering (PCB, FPGA, ASIC)
                    </Link>
                    <Link href="/services/edtech" onClick={() => setMobileOpen(false)} className="block py-1 hover:text-[#141517]">
                      Enterprise EdTech Solutions
                    </Link>
                  </div>
                </div>

                <div className="border-t border-[#DEDED8] pt-3 space-y-3">
                  <Link href="/industries" onClick={() => setMobileOpen(false)} className="block text-sm font-semibold text-[#141517]">
                    Target Industries (7)
                  </Link>
                  <Link href="/solutions" onClick={() => setMobileOpen(false)} className="block text-sm font-semibold text-[#141517]">
                    Solutions &amp; ROI
                  </Link>
                  <Link href="/company" onClick={() => setMobileOpen(false)} className="block text-sm font-semibold text-[#141517]">
                    Company &amp; Contact
                  </Link>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-[#DEDED8] mt-6">
              <button
                onClick={() => {
                  setMobileOpen(false);
                  openModal('Executive Enterprise Briefing');
                }}
                className="w-full py-3 rounded-[3px] bg-[#0D47A1] text-white text-xs font-medium"
              >
                Book Briefing
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
