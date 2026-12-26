export interface MetricItem {
  value: string;
  label: string;
}

export interface PlatformData {
  slug: string;
  code: string;
  name: string;
  tagline: string;
  heroSummary: string;
  metrics: MetricItem[];
  problem: string;
  architecture: string[];
  industries: string[];
  simulatorType: 'digital-twin' | 'drone-satcom' | 'vision-ai' | 'enterprise-slm' | 'operations-center';
}

export interface ServiceMethodologyStep {
  step: string;
  title: string;
  desc: string;
}

export interface ServiceData {
  slug: string;
  code: string;
  name: string;
  tagline: string;
  summary: string;
  deliverables: string[];
  stack: string[];
  methodology: ServiceMethodologyStep[];
  hasFinOpsCalculator?: boolean;
}

export interface IndustryData {
  id: string;
  group: 'critical' | 'manufacturing';
  badge: string;
  name: string;
  icon: string;
  challenge: string;
  platforms: string[];
  services: string[];
  outcomes: string[];
}

export const PLATFORMS_DATA: Record<string, PlatformData> = {
  'digital-twin': {
    slug: 'digital-twin',
    code: 'LANSUB TWIN™',
    name: 'Predictive Maintenance & Digital Twin',
    tagline: 'Eliminate catastrophic equipment repair downtime with physics-informed 3D Digital Twins.',
    heroSummary:
      'High-value rotating and continuous-process assets fail silently weeks before SCADA thresholds trip. Lansub Twin ingests high-frequency vibration, acoustic, thermal, and PLC streams into live 3D Digital Twins to forecast Remaining Useful Life (RUL) and prescribe exact maintenance actions.',
    metrics: [
      { value: '42%', label: 'Unplanned Downtime Reduction' },
      { value: '21 Days', label: 'Advance Fault Detection Lead' },
      { value: '34%', label: 'Maintenance Spare CapEx Saved' },
      { value: '<10ms', label: 'Edge Telemetry Sync Latency' },
    ],
    problem:
      'Unplanned failures on refinery compressors, mining crushers, power turbines, and paper mill calenders cost enterprises $50K–$180K per hour in lost output and emergency repair parts.',
    architecture: [
      'Native OPC-UA, Modbus TCP, MQTT, and OSIsoft PI / SCADA connectors',
      'Hybrid physics-informed + deep time-series anomaly models (FFT harmonic & thermal drift)',
      'Interactive 3D CAD/mesh component stress visualization with automated SAP PM / Maximo work orders',
    ],
    industries: ['Oil & Gas', 'Mining', 'Energy & Utilities', 'Paper Mills', 'Textiles'],
    simulatorType: 'digital-twin',
  },
  'drone-satcom': {
    slug: 'drone-satcom',
    code: 'LANSUB GEOSAT™',
    name: 'GIS-Pinned Drone & Satcom Inspection',
    tagline: 'Resolve vast asset mapping blind spots with sub-2cm GIS UAV & satellite intelligence.',
    heroSummary:
      'Distributed infrastructure across pipelines, open-pit mines, solar fields, and transmission corridors suffers from manual inspection delays and safety hazards. Lansub GeoSat fuses autonomous drone photogrammetry/LiDAR with multi-band Satcom imagery onto a living GIS Digital Twin.',
    metrics: [
      { value: '4.5x', label: 'Faster Corridor & Site Inspection' },
      { value: '1.8 cm', label: 'RTK-GIS Defect Pin Accuracy' },
      { value: '92%', label: 'Reduction in Field HSE Exposure' },
      { value: '24/7', label: 'Orbital SAR Change Detection' },
    ],
    problem:
      'Lack of accurate geospatial asset mapping and hazardous manual inspections leave pipeline corrosion, pit-wall instability, and structural fractures undetected until failure.',
    architecture: [
      'Multi-sensor fusion: RGB, Radiometric Thermal, LiDAR point clouds & Synthetic Aperture Radar (SAR)',
      'Sub-centimeter GIS pin-tagging with historical time-lapse defect progression tracking',
      'Low-bandwidth Satcom edge sync for remote offshore rigs and off-grid mining basins',
    ],
    industries: ['Oil & Gas', 'Mining', 'Energy & Utilities'],
    simulatorType: 'drone-satcom',
  },
  'vision-ai': {
    slug: 'vision-ai',
    code: 'LANSUB VISION™',
    name: 'Vision AI Camera Intelligence',
    tagline: 'Convert legacy "dumb" CCTV cameras into real-time automated safety & alarmic AI.',
    heroSummary:
      'Industrial facilities already own hundreds of passive RTSP/ONVIF cameras that only review incidents after an injury or line stoppage. Lansub Vision upgrades existing camera feeds on-prem into sub-150ms AI watchdogs for PPE compliance, red-zone intrusion, fire/smoke, and automated alarmic checks.',
    metrics: [
      { value: '$0', label: 'New Camera Hardware CapEx' },
      { value: '<150ms', label: 'Alarmic & Relay Trigger Latency' },
      { value: '81%', label: 'Reduction in Shop-Floor HSE Incidents' },
      { value: '99.4%', label: 'PPE & Hazard Detection Precision' },
    ],
    problem:
      'Passive CCTV walls suffer from human operator fatigue, missing critical PPE violations, restricted machine-zone breaches, smoke plumes, and textile/paper web breaks.',
    architecture: [
      'Drop-in RTSP/ONVIF ingestion supporting existing IP cameras without hardware rip-and-replace',
      'Edge TensorRT inference running on local industrial GPU gateways with PLC/siren relay interlocks',
      'Automated alarmic verification workflows routed directly to safety officers & COC consoles',
    ],
    industries: ['Oil & Gas', 'Mining', 'Textiles', 'Leather', 'Footwear', 'Paper Mills'],
    simulatorType: 'vision-ai',
  },
  'enterprise-slm': {
    slug: 'enterprise-slm',
    code: 'LANSUB SOVEREIGN SLM™',
    name: 'Air-Gapped Enterprise SLM',
    tagline: 'Eliminate dependency on external LLM providers and stop proprietary data leaks forever.',
    heroSummary:
      'Routing sensitive P&ID schematics, geological surveys, chemical formulations, and SOPs to external APIs like Claude or OpenAI exposes enterprises to IP leakage and recurring token lock-in. Lansub deploys domain-tuned Small Language Models (7B–32B) entirely inside your air-gapped infrastructure.',
    metrics: [
      { value: '0.00%', label: 'External Cloud Data Egress' },
      { value: '78%', label: 'Lower Inference Cost vs Frontier APIs' },
      { value: '99.2%', label: 'Citation-Grounded SOP Accuracy' },
      { value: '11.4ms', label: 'Local On-Prem Token Latency' },
    ],
    problem:
      'External commercial LLMs create unacceptable compliance risks, data sovereignty violations, and unpredictable per-token cloud bills for industrial enterprises.',
    architecture: [
      'Domain-adapted 7B, 14B & 32B weights quantized for single-node or clustered enterprise GPUs',
      'Air-gapped Multimodal RAG indexing CAD drawings, P&IDs, maintenance logs & compliance manuals',
      'Cryptographic audit trail, role-based access control (RBAC) & zero external telemetry',
    ],
    industries: ['Oil & Gas', 'Mining', 'Energy & Utilities', 'Textiles', 'Leather', 'Footwear', 'Paper Mills'],
    simulatorType: 'enterprise-slm',
  },
  'operations-center': {
    slug: 'operations-center',
    code: 'LANSUB COC™',
    name: 'Connected Operations Center',
    tagline: 'Unified enterprise command plane connecting all industrial AI solutions & plants.',
    heroSummary:
      'The Connected Operations Center (COC) acts as the central nervous system across your entire enterprise - correlating Predictive Digital Twin alerts, GIS Drone/Satcom pins, Vision AI safety alarms, and Sovereign SLM co-pilots into a single executive command wall.',
    metrics: [
      { value: '99.98%', label: 'Enterprise Command Plane Uptime' },
      { value: '61%', label: 'Faster Mean Time to Resolution (MTTR)' },
      { value: '45+', label: 'Native SCADA, ERP & MES Connectors' },
      { value: 'Multi-Site', label: 'Global Plant Federation' },
    ],
    problem:
      'Isolated point-solutions create data silos between OT maintenance teams, HSE safety officers, geospatial surveyors, and corporate leadership.',
    architecture: [
      'Cross-module event correlation engine linking Vision AI alarms with Digital Twin telemetry',
      'Bi-directional integration with SAP, Oracle, Maximo, Aveva PI, and Siemens/Rockwell SCADA',
      'Role-specific executive views from plant floor operator consoles to C-suite boardroom rollups',
    ],
    industries: ['Oil & Gas', 'Mining', 'Energy & Utilities', 'Textiles', 'Leather', 'Footwear', 'Paper Mills'],
    simulatorType: 'operations-center',
  },
};

export const SERVICES_DATA: Record<string, ServiceData> = {
  'app-engineering': {
    slug: 'app-engineering',
    code: 'ENG-01 // APPLICATION ENGINEERING',
    name: 'Mobile, Web & Desktop Application Development & Testing',
    tagline: 'Mission-critical enterprise web portals, offline-first field mobile apps & operator desktop consoles.',
    summary:
      'We architect, build, and rigorously test resilient software applications tailored for industrial and institutional workflows - including offline-capable tablet apps for remote field technicians, high-frequency web telemetry dashboards, and cross-platform desktop control suites.',
    deliverables: [
      'Enterprise Web Portals & Real-Time Telemetry Dashboards (React, Next.js, TypeScript, WebGL)',
      'Offline-First iOS & Android Field Inspection Apps with Conflict-Free Sync',
      'Cross-Platform Desktop Engineering & SCADA Operator Consoles (Electron, .NET, C++/Qt)',
      'Automated End-to-End QA, Load Testing, Penetration Testing & CI/CD Validation',
    ],
    stack: ['React / TypeScript', 'Flutter / Swift / Kotlin', '.NET / C++ Qt', 'Playwright / Cypress / K6'],
    methodology: [
      { step: '01', title: 'UX & Workflow Blueprinting', desc: 'Field operator shadowing & information architecture design.' },
      { step: '02', title: 'Resilient Core Engineering', desc: 'Offline-first sync engines & modular API architecture.' },
      { step: '03', title: 'Security & RBAC Hardening', desc: 'SSO/SAML, encryption-at-rest & enterprise RBAC controls.' },
      { step: '04', title: 'Automated QA & Load Stress', desc: 'Zero-regression test automation & high-concurrency validation.' },
      { step: '05', title: 'Enterprise Rollout & SLA', desc: 'MDM mobile distribution, telemetry observability & 24/7 support.' },
    ],
  },
  'custom-ai': {
    slug: 'custom-ai',
    code: 'ENG-02 // BESPOKE AI & ML',
    name: 'Custom AI & Agentic Systems Development',
    tagline: 'Tailored computer vision, industrial time-series forecasting, multimodal RAG & domain SLM fine-tuning.',
    summary:
      'When off-the-shelf models fall short on specialized industrial data, Lansub’s AI Research Pods build custom neural architectures trained on your proprietary sensor logs, visual defect libraries, and engineering documents.',
    deliverables: [
      'Custom Computer Vision Models for Surface Defect Detection (Textiles, Leather, Footwear, Metals)',
      'Multimodal Enterprise RAG & Knowledge Graphs over P&IDs, CAD & SOPs',
      'Domain-Specific SLM Fine-Tuning (LoRA/QLoRA) & Quantization for Edge GPUs',
      'Deterministic Agentic Workflows with Human-in-the-Loop Governance Guardrails',
    ],
    stack: ['PyTorch / ONNX / TensorRT', 'vLLM / llama.cpp', 'LangGraph / Neo4j', 'MLflow / Kubeflow'],
    methodology: [
      { step: '01', title: 'Data Audit & Labeling Pipeline', desc: 'Synthetic data augmentation & gold-standard curation.' },
      { step: '02', title: 'Model Architecture & Training', desc: 'Domain fine-tuning & multi-objective loss optimization.' },
      { step: '03', title: 'Edge Quantization & Distillation', desc: 'INT4/FP8 compression for sub-50ms edge inference.' },
      { step: '04', title: 'Hallucination & Red-Team QA', desc: 'Strict citation grounding & adversarial safety benchmarks.' },
      { step: '05', title: 'MLOps Drift Monitoring', desc: 'Continuous accuracy telemetry & automated retraining loops.' },
    ],
  },
  opensmartroute: {
    slug: 'opensmartroute',
    code: 'ENG-03 // AI FINOPS & ROUTING GATEWAY',
    name: 'Opensmartroute AI - AI Bill Management & Intelligent Model Routing',
    tagline: 'Slash enterprise AI spend by up to 55% while routing every prompt to the optimal model.',
    summary:
      'Enterprises waste millions routing routine classification, extraction, and SOP queries to expensive frontier LLMs. Opensmartroute AI acts as an intelligent unified gateway that inspects prompt complexity, strips PII, leverages semantic caching, and dynamically routes traffic across Sovereign SLMs and commercial APIs.',
    deliverables: [
      'Dynamic Complexity-Aware Routing across Sovereign SLMs, Open-Weights & Frontier APIs',
      'Semantic Prompt Caching & Token Compression cutting redundant API calls by 35–55%',
      'Real-Time PII/IP Redaction & Policy Enforcement before any external model invocation',
      'Granular Departmental Chargeback Dashboards, Budget Caps & Automatic Failover',
    ],
    stack: ['OpenAI-Compatible Unified SDK', 'Semantic Vector Cache', 'PII Guardrail Engine', 'FinOps Telemetry'],
    methodology: [
      { step: '01', title: 'AI Spend & Token Audit', desc: 'Analyze existing LLM logs to identify over-provisioned prompts.' },
      { step: '02', title: 'Drop-In Gateway Integration', desc: 'Single endpoint swap with zero application code rewrite.' },
      { step: '03', title: 'Routing Policy Calibration', desc: 'Configure accuracy thresholds, cost ceilings & SLM fallback rules.' },
      { step: '04', title: 'PII & Governance Guardrails', desc: 'Enforce zero-leak compliance across all business units.' },
      { step: '05', title: 'Continuous FinOps Optimization', desc: 'Automated model benchmarking as new SLMs emerge.' },
    ],
    hasFinOpsCalculator: true,
  },
  'embedded-software': {
    slug: 'embedded-software',
    code: 'ENG-04 // EMBEDDED SYSTEMS',
    name: 'Embedded Software Development & Testing',
    tagline: 'Deterministic real-time firmware, edge gateways & Hardware-in-the-Loop (HIL) validation.',
    summary:
      'From ruggedized IIoT sensor nodes to high-throughput industrial edge gateways, our embedded engineering teams deliver memory-safe, deterministic firmware and automated HIL testing frameworks.',
    deliverables: [
      'Bare-Metal, FreeRTOS, Zephyr & Yocto Embedded Linux Firmware Development',
      'Industrial Fieldbus & Telemetry Stacks (OPC-UA, Modbus, CAN-FD, EtherCAT, LoRaWAN)',
      'Secure Boot, OTA Cryptographic Firmware Updates & TPM Hardware Root-of-Trust',
      'Automated Hardware-in-the-Loop (HIL) Test Benches & Protocol Compliance Certification',
    ],
    stack: ['C / C++20 / Rust', 'FreeRTOS / Zephyr / Yocto', 'OPC-UA / CAN / EtherCAT', 'Automated HIL Rig'],
    methodology: [
      { step: '01', title: 'System & Timing Specification', desc: 'Deterministic latency budgets & memory footprint architecture.' },
      { step: '02', title: 'BSP & Driver Bring-Up', desc: 'Custom board support packages & low-level peripheral drivers.' },
      { step: '03', title: 'Protocol & Edge AI Integration', desc: 'Industrial bus stacks & on-chip TinyML inference.' },
      { step: '04', title: 'HIL & Fault-Injection Testing', desc: 'Automated environmental, power-loss & stress verification.' },
      { step: '05', title: 'Fleet OTA & Lifecycle Support', desc: 'Signed over-the-air updates & remote diagnostics.' },
    ],
  },
  'hardware-fpga': {
    slug: 'hardware-fpga',
    code: 'ENG-05 // SILICON & HARDWARE R&D',
    name: 'Hardware Development & Testing (PCB, FPGA & ASIC)',
    tagline: 'Industrial-grade multi-layer PCB design, FPGA edge acceleration & ASIC verification.',
    summary:
      'Lansub bridges the physical-digital divide with full-lifecycle hardware engineering - designing ruggedized industrial compute boards, ultra-low-latency FPGA vision/DSP pipelines, and pre-silicon ASIC RTL verification.',
    deliverables: [
      'High-Speed Multi-Layer PCB Schematic Capture, Layout & Signal/Power Integrity Analysis',
      'FPGA RTL Design (Verilog/SystemVerilog/VHDL) for Real-Time Vision & Sensor DSP',
      'ASIC Front-End RTL Design, UVM Functional Verification & Silicon Bring-Up',
      'EMI/EMC Pre-Compliance, Thermal Profiling & Environmental Stress Testing',
    ],
    stack: ['Altium / Cadence Allegro', 'Verilog / SystemVerilog / UVM', 'Xilinx / Intel FPGA', 'EMI/EMC & Thermal Lab'],
    methodology: [
      { step: '01', title: 'Hardware Architecture & BOM', desc: 'Component selection for industrial temp & supply longevity.' },
      { step: '02', title: 'PCB Layout & RTL Design', desc: 'High-speed impedance control & parallel FPGA logic synthesis.' },
      { step: '03', title: 'Pre-Silicon & SI/PI Simulation', desc: 'UVM verification & electromagnetic integrity modeling.' },
      { step: '04', title: 'Prototype Bring-Up & Lab QA', desc: 'Oscilloscope validation, thermal chamber & EMC testing.' },
      { step: '05', title: 'DFM & Volume Production Transfer', desc: 'Turnkey manufacturing test fixtures & yield optimization.' },
    ],
  },
  edtech: {
    slug: 'edtech',
    code: 'ENG-06 // ENTERPRISE EDTECH',
    name: 'Enterprise EdTech & Workforce Readiness Solutions',
    tagline: 'Interactive 3D Digital Twin safety simulators & AI-driven technical learning platforms.',
    summary:
      'Modern industrial operations require continuous workforce upskilling without risking live plant equipment. We build interactive 3D Digital Twin operator training simulators, adaptive enterprise LMS platforms, and skill telemetry ecosystems.',
    deliverables: [
      'Interactive 3D Digital Twin Safety & Emergency SOP Simulators for Plant Operators',
      'Enterprise Learning Management Systems (LMS) with Sovereign SLM AI Tutors',
      'Competency Assessment, Certification Tracking & Workforce Readiness Analytics',
      'Academic-Industry Engineering Lab Platforms for Embedded, AI & Digital Twin Training',
    ],
    stack: ['Three.js / WebXR', 'Adaptive AI Tutor Engine', 'SCORM / xAPI / LTI', 'Skill Telemetry Cloud'],
    methodology: [
      { step: '01', title: 'Competency & Curriculum Mapping', desc: 'Align training modules with real plant SOPs & HSE hazards.' },
      { step: '02', title: '3D Simulation & LMS Build', desc: 'Interactive fault-response scenarios & digital twin replicas.' },
      { step: '03', title: 'Sovereign AI Co-Pilot Integration', desc: 'Contextual Socratic guidance grounded in technical manuals.' },
      { step: '04', title: 'Field Pilot & Assessment QA', desc: 'Operator usability validation & scoring calibration.' },
      { step: '05', title: 'Enterprise-Wide Deployment', desc: 'Multi-plant rollout with executive skill readiness dashboards.' },
    ],
  },
};

export const INDUSTRIES_LIST: IndustryData[] = [
  {
    id: 'oil-gas',
    group: 'critical',
    badge: 'CRITICAL INFRASTRUCTURE',
    name: 'Oil & Gas (Upstream, Midstream & Refining)',
    icon: 'flame',
    challenge:
      'Catastrophic compressor/turbine downtime, hundreds of kilometers of unmapped pipeline corridors, ATEX hazardous zone safety, and strict IP sovereignty over reservoir & P&ID data.',
    platforms: ['digital-twin', 'drone-satcom', 'vision-ai', 'enterprise-slm', 'operations-center'],
    services: ['embedded-software', 'custom-ai', 'opensmartroute'],
    outcomes: [
      '68% reduction in unplanned rotating equipment outages',
      'Sub-2cm GIS thermal leak & encroachment detection',
      'Zero-egress Sovereign SLM for P&ID & LOTO SOPs',
    ],
  },
  {
    id: 'mining',
    group: 'critical',
    badge: 'CRITICAL INFRASTRUCTURE',
    name: 'Mining & Mineral Processing',
    icon: 'mountain',
    challenge:
      'Primary crusher & SAG mill failures, pit-wall slope stability risks, heavy haulage blind-spot collisions, and intermittent remote site connectivity.',
    platforms: ['digital-twin', 'drone-satcom', 'vision-ai', 'operations-center'],
    services: ['embedded-software', 'hardware-fpga', 'app-engineering'],
    outcomes: [
      '21-day advance warning on crusher bearing & gearbox fatigue',
      'Automated LiDAR drone pit-wall volumetric & slope GIS mapping',
      'Edge Vision AI proximity & PPE alerts on mobile & fixed assets',
    ],
  },
  {
    id: 'energy',
    group: 'critical',
    badge: 'CRITICAL INFRASTRUCTURE',
    name: 'Energy, Power Generation & Utilities',
    icon: 'zap',
    challenge:
      'Thermal/hydro/wind turbine rotor degradation, transmission corridor vegetation encroachment, and high-voltage substation perimeter security.',
    platforms: ['digital-twin', 'drone-satcom', 'vision-ai', 'enterprise-slm', 'operations-center'],
    services: ['embedded-software', 'hardware-fpga', 'custom-ai'],
    outcomes: [
      'Real-time turbine efficiency & remaining useful life Digital Twins',
      '4.5x faster BVLOS drone & Satcom transmission line inspection',
      'Automated substation arc-flash, intrusion & thermal alarmic checks',
    ],
  },
  {
    id: 'textiles',
    group: 'manufacturing',
    badge: 'PROCESS MANUFACTURING',
    name: 'Textiles & Technical Fabrics',
    icon: 'layers',
    challenge:
      'High-speed air-jet loom & stenter stoppages, real-time weave/dyeing defect escapes, and high boiler/steam energy costs.',
    platforms: ['digital-twin', 'vision-ai', 'operations-center'],
    services: ['custom-ai', 'app-engineering', 'opensmartroute'],
    outcomes: [
      'Predictive vibration & thermal twins for looms, ring frames & boilers',
      'High-speed line-scan Vision AI catching weave defects at full speed',
      'Unified multi-mill Connected Operations dashboard',
    ],
  },
  {
    id: 'leather',
    group: 'manufacturing',
    badge: 'PROCESS MANUFACTURING',
    name: 'Leather & Tanneries',
    icon: 'shield',
    challenge:
      'Manual hide grading inconsistency, chemical drum batch variance, and hazardous chemical handling compliance.',
    platforms: ['vision-ai', 'digital-twin', 'enterprise-slm'],
    services: ['custom-ai', 'app-engineering', 'edtech'],
    outcomes: [
      'Automated Vision AI hide surface defect mapping & yield optimization',
      'Predictive maintenance on drums, fleshing machines & effluent pumps',
      'Instant PPE & chemical spill alarmic alerts on existing CCTV',
    ],
  },
  {
    id: 'footwear',
    group: 'manufacturing',
    badge: 'PROCESS MANUFACTURING',
    name: 'Footwear Manufacturing',
    icon: 'footprints',
    challenge:
      'Injection molding press downtime, adhesive bonding & stitching defects across multi-line assembly plants.',
    platforms: ['vision-ai', 'digital-twin', 'operations-center'],
    services: ['custom-ai', 'app-engineering', 'edtech'],
    outcomes: [
      'Automated sole-bonding & stitching Vision AI quality gates',
      'Predictive thermal & hydraulic Digital Twins for molding presses',
      '3D Digital Twin operator training simulators reducing onboarding time',
    ],
  },
  {
    id: 'paper-mills',
    group: 'manufacturing',
    badge: 'PROCESS MANUFACTURING',
    name: 'Pulp & Paper Mills',
    icon: 'scroll',
    challenge:
      'Costly paper web breaks, drying cylinder & calender roller bearing failures, and recovery boiler safety.',
    platforms: ['digital-twin', 'vision-ai', 'enterprise-slm', 'operations-center'],
    services: ['embedded-software', 'custom-ai', 'opensmartroute'],
    outcomes: [
      'Early detection of drying cylinder bearing & felt wear via Digital Twin',
      'High-speed Vision AI web-tear & edge-crack alarmic detection',
      'Air-gapped Sovereign SLM troubleshooting mill SOPs & DCS alarms',
    ],
  },
];
