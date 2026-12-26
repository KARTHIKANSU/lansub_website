export type AssetCategory =
  | 'tank-farm'
  | 'lpg-storage'
  | 'pipelines'
  | 'rotating-equipment'
  | 'refinery-units'
  | 'safety';

export type OperatingStatus = 'Normal' | 'Warning' | 'Critical';

export interface SensorReading {
  id: string;
  category:
    | 'Vibration'
    | 'Temperature'
    | 'Pressure'
    | 'Flow'
    | 'Level'
    | 'Acoustic'
    | 'Gas'
    | 'Corrosion'
    | 'Motor Current'
    | 'Energy';
  tag: string;
  value: number;
  unit: string;
  protocol: 'OPC UA' | 'Modbus TCP' | 'MQTT' | 'Siemens PLC';
  status: OperatingStatus;
  thresholdHigh: number;
  history: number[];
}

export interface TwinAsset {
  id: string;
  name: string;
  assetType: string;
  category: AssetCategory;
  operatingStatus: OperatingStatus;
  productLevelPct: number | null;
  temperatureC: number;
  pressureBar: number;
  corrosionStatus: 'Normal' | 'Warning';
  inspectionStatus: 'Current' | 'Due';
  maintenanceStatus: 'Normal' | 'Required';
  position: [number, number, number];
  cameraTarget: [number, number, number];
  cameraOffset: [number, number, number];
  description: string;
  pidRef: string;
  lastInspectionDate: string;
  nextInspectionDue: string;
  rulHours: number | null;
  vibrationMmS?: number;
  flowRateM3H?: number;
  powerKw?: number;
  sensors: SensorReading[];
}

export interface SafetyEvent {
  eventId: string;
  assetId: string;
  zone: string;
  category:
    | 'Gas Leak'
    | 'Fire Detection'
    | 'High Temperature'
    | 'Abnormal Pressure'
    | 'Pipeline Integrity'
    | 'Restricted Zone'
    | 'PPE Compliance'
    | 'Inspection Due';
  timestamp: string;
  severity: 'Critical' | 'Warning' | 'Advisory';
  evidenceSource: string;
  recommendedResponse: string;
  assignedRole: string;
  acknowledged: boolean;
  deterministicRule: string;
  position: [number, number, number];
}

export interface RagDocument {
  docId: string;
  title: string;
  docType: 'SOP' | 'P&ID' | 'Maintenance Manual' | 'LOTO Procedure' | 'HSE Manual' | 'Inspection Report' | 'Failure Record';
  assetIds: string[];
  minRole: 'Operator' | 'Reliability Engineer' | 'HSE Officer' | 'Plant Director';
  revision: string;
  excerpt: string;
  keywords: string[];
}

export interface ScrollSceneSpec {
  id: string;
  index: number;
  title: string;
  subtitle: string;
  scrollStart: number;
  scrollEnd: number;
  cameraPos: [number, number, number];
  targetPos: [number, number, number];
  focusAssetId?: string;
  highlightCategory?: AssetCategory | 'all' | 'slm';
  narrative: string;
  keySignals: string[];
}

export const SCROLL_SCENES: ScrollSceneSpec[] = [
  {
    id: 'scene-01',
    index: 1,
    title: 'SCENE 01 // FACILITY OVERVIEW',
    subtitle: 'Architectural Diorama Twin of Process Unit 04',
    scrollStart: 0.0,
    scrollEnd: 0.2,
    cameraPos: [-28, 28, 36],
    targetPos: [0, 3.5, 0],
    highlightCategory: 'all',
    narrative:
      'Elevated architectural view of the 2x2 crude tank farm, twin geodesic LPG spheres, intersecting lattice pipe racks, triple distillation towers, and rotating equipment skids.',
    keySignals: ['13 Monitored Process Assets', '10 IIoT Sensor Categories', 'Simulated OPC-UA + MQTT Stream'],
  },
  {
    id: 'scene-02',
    index: 2,
    title: 'SCENE 02 // STORAGE TANK EXPLORATION',
    subtitle: '2×2 Tank Farm (TK-101, TK-102 Floating Roof, TK-103)',
    scrollStart: 0.2,
    scrollEnd: 0.4,
    cameraPos: [-28, 13, 18],
    targetPos: [-14.5, 4.0, -2.5],
    focusAssetId: 'TK-101',
    highlightCategory: 'tank-farm',
    narrative:
      'Inspect tank shell integrity, external floating roof pontoon seal, radar level transmitters, RTD thermal stratification probes, ladders, and perimeter guardrails.',
    keySignals: ['TK-101 Level: 78.4% (Sim)', 'TK-102 Floating Seal: Nominal', 'Corrosion UT Probes: Active'],
  },
  {
    id: 'scene-03',
    index: 3,
    title: 'SCENE 03 // PIPELINE INTELLIGENCE',
    subtitle: 'Intersecting Lattice Pipe Racks & Process Headers (PL-401)',
    scrollStart: 0.4,
    scrollEnd: 0.55,
    cameraPos: [-8, 12, 21],
    targetPos: [1, 4.0, 1],
    focusAssetId: 'PL-401',
    highlightCategory: 'pipelines',
    narrative:
      'Live animated flow vectors along elevated lattice pipe racks showing mass flow rate, pressure differentials, motor-operated isolation valves, and acoustic leak monitoring.',
    keySignals: ['PL-401 Flow: 1,420 m³/h (Sim)', 'PMS-300CS / PMS-600SG', 'MOV-402 Valve: 92% Open'],
  },
  {
    id: 'scene-04',
    index: 4,
    title: 'SCENE 04 // ROTATING EQUIPMENT',
    subtitle: 'Compressor C-204 & Transfer Pump P-103 Bearing Diagnostics',
    scrollStart: 0.55,
    scrollEnd: 0.7,
    cameraPos: [20, 9, 24],
    targetPos: [11, 2.2, 15],
    focusAssetId: 'C-204',
    highlightCategory: 'rotating-equipment',
    narrative:
      'High-frequency FFT vibration and thermal bearing drift detected on Gas Compressor C-204 (simulated fault signature) prior to deterministic trip limits.',
    keySignals: ['C-204 Vib: 6.84 mm/s [WARNING]', 'Bearing Temp: 94.2 °C', 'Deterministic RUL: 168 hrs'],
  },
  {
    id: 'scene-05',
    index: 5,
    title: 'SCENE 05 // SOVEREIGN SLM AI INTELLIGENCE',
    subtitle: 'Air-Gapped Knowledge Mesh & Physics-Grounded Reasoning',
    scrollStart: 0.7,
    scrollEnd: 0.85,
    cameraPos: [-16, 22, 28],
    targetPos: [3, 5, -5],
    focusAssetId: 'C-204',
    highlightCategory: 'slm',
    narrative:
      'Telemetry from OPC-UA, Modbus TCP, and MQTT converges into physics-informed anomaly models and Lansub Sovereign SLM for RAG-grounded SOP & CMMS recommendations.',
    keySignals: ['0.00% Cloud Egress', 'RAG Citations: P&ID + SOP + CMMS', 'Human Approval Mandatory'],
  },
  {
    id: 'scene-06',
    index: 6,
    title: 'SCENE 06 // OPERATIONS COMMAND CENTER',
    subtitle: 'Plant-Wide Availability, HSE Posture & Production Outcomes',
    scrollStart: 0.85,
    scrollEnd: 1.0,
    cameraPos: [30, 26, 30],
    targetPos: [0, 3.5, 0],
    highlightCategory: 'all',
    narrative:
      'Elevated command posture uniting predictive maintenance, deterministic safety alarm verification, and configurable production optimization scenario modeling.',
    keySignals: ['Early Detection → Planned Action', 'Deterministic HSE Interlocks', 'CMMS Work-Order Ready'],
  },
];

export const INITIAL_ASSETS: TwinAsset[] = [
  {
    id: 'TK-101',
    name: 'Crude Oil Storage Tank (Fixed Cone Roof)',
    assetType: 'Storage Tank',
    category: 'tank-farm',
    operatingStatus: 'Normal',
    productLevelPct: 78.4,
    temperatureC: 41.2,
    pressureBar: 1.04,
    corrosionStatus: 'Normal',
    inspectionStatus: 'Current',
    maintenanceStatus: 'Normal',
    position: [-18.5, 0, 2.5],
    cameraTarget: [-18.5, 4.0, 2.5],
    cameraOffset: [11, 8, 12],
    description:
      '65,000 m³ welded carbon-steel crude feed tank with geodesic cone roof, spiral access stair, concrete containment bund, radar level gauge, and rim foam chamber.',
    pidRef: 'PID-TF-101-R4',
    lastInspectionDate: '2026-08-14',
    nextInspectionDue: '2027-02-14',
    rulHours: 14200,
    sensors: [
      {
        id: 'LT-101A',
        category: 'Level',
        tag: 'LT-101A.PV',
        value: 78.4,
        unit: '%',
        protocol: 'OPC UA',
        status: 'Normal',
        thresholdHigh: 92,
        history: [76.2, 76.8, 77.1, 77.6, 78.0, 78.4],
      },
      {
        id: 'TT-101B',
        category: 'Temperature',
        tag: 'TT-101B.PV',
        value: 41.2,
        unit: '°C',
        protocol: 'Modbus TCP',
        status: 'Normal',
        thresholdHigh: 65,
        history: [40.8, 40.9, 41.0, 41.1, 41.1, 41.2],
      },
      {
        id: 'PT-101C',
        category: 'Pressure',
        tag: 'PT-101C.PV',
        value: 1.04,
        unit: 'bar',
        protocol: 'OPC UA',
        status: 'Normal',
        thresholdHigh: 1.25,
        history: [1.02, 1.03, 1.03, 1.04, 1.04, 1.04],
      },
      {
        id: 'UT-101D',
        category: 'Corrosion',
        tag: 'UT-101D.WALL',
        value: 0.08,
        unit: 'mm/yr',
        protocol: 'MQTT',
        status: 'Normal',
        thresholdHigh: 0.25,
        history: [0.07, 0.07, 0.08, 0.08, 0.08, 0.08],
      },
    ],
  },
  {
    id: 'TK-102',
    name: 'Crude Oil Floating-Roof Tank',
    assetType: 'Floating-Roof Storage Tank',
    category: 'tank-farm',
    operatingStatus: 'Warning',
    productLevelPct: 64.8,
    temperatureC: 44.6,
    pressureBar: 1.01,
    corrosionStatus: 'Warning',
    inspectionStatus: 'Due',
    maintenanceStatus: 'Required',
    position: [-18.5, 0, -7.5],
    cameraTarget: [-18.5, 4.0, -7.5],
    cameraOffset: [11, 8, 12],
    description:
      'External pontoon floating-roof tank minimizing VOC vapor loss. Ultrasonic thickness probe UT-102C shows localized bottom-course shell corrosion trend requiring scheduled UT scan.',
    pidRef: 'PID-TF-102-R3',
    lastInspectionDate: '2025-11-20',
    nextInspectionDue: '2026-12-28',
    rulHours: 4320,
    sensors: [
      {
        id: 'LT-102A',
        category: 'Level',
        tag: 'LT-102A.PV',
        value: 64.8,
        unit: '%',
        protocol: 'OPC UA',
        status: 'Normal',
        thresholdHigh: 90,
        history: [66.1, 65.8, 65.5, 65.2, 65.0, 64.8],
      },
      {
        id: 'UT-102C',
        category: 'Corrosion',
        tag: 'UT-102C.WALL',
        value: 0.23,
        unit: 'mm/yr',
        protocol: 'MQTT',
        status: 'Warning',
        thresholdHigh: 0.25,
        history: [0.16, 0.17, 0.19, 0.2, 0.22, 0.23],
      },
      {
        id: 'GD-102R',
        category: 'Gas',
        tag: 'GD-102R.HC',
        value: 11,
        unit: '% LEL',
        protocol: 'Siemens PLC',
        status: 'Normal',
        thresholdHigh: 20,
        history: [8, 9, 9, 10, 10, 11],
      },
    ],
  },
  {
    id: 'TK-103',
    name: 'Naphtha Intermediate Tank',
    assetType: 'Storage Tank',
    category: 'tank-farm',
    operatingStatus: 'Normal',
    productLevelPct: 52.1,
    temperatureC: 35.8,
    pressureBar: 1.06,
    corrosionStatus: 'Normal',
    inspectionStatus: 'Current',
    maintenanceStatus: 'Normal',
    position: [-10.5, 0, 2.5],
    cameraTarget: [-10.5, 3.8, 2.5],
    cameraOffset: [10, 7, 10],
    description:
      'Internal floating-deck naphtha buffer tank feeding catalytic reformer charge pumps with nitrogen blanketing and flame arrestor.',
    pidRef: 'PID-TF-103-R2',
    lastInspectionDate: '2026-06-10',
    nextInspectionDue: '2027-06-10',
    rulHours: 18500,
    sensors: [
      {
        id: 'LT-103A',
        category: 'Level',
        tag: 'LT-103A.PV',
        value: 52.1,
        unit: '%',
        protocol: 'OPC UA',
        status: 'Normal',
        thresholdHigh: 88,
        history: [50.2, 50.8, 51.1, 51.5, 51.8, 52.1],
      },
      {
        id: 'TT-103B',
        category: 'Temperature',
        tag: 'TT-103B.PV',
        value: 35.8,
        unit: '°C',
        protocol: 'Modbus TCP',
        status: 'Normal',
        thresholdHigh: 55,
        history: [35.4, 35.5, 35.6, 35.7, 35.7, 35.8],
      },
    ],
  },
  {
    id: 'VS-301',
    name: 'LPG Hortonsphere Vessel A',
    assetType: 'Spherical LPG Pressure Vessel',
    category: 'lpg-storage',
    operatingStatus: 'Normal',
    productLevelPct: 68.5,
    temperatureC: 28.4,
    pressureBar: 8.6,
    corrosionStatus: 'Normal',
    inspectionStatus: 'Current',
    maintenanceStatus: 'Normal',
    position: [-4.5, 0, 10],
    cameraTarget: [-4.5, 4.2, 10],
    cameraOffset: [10, 7, 11],
    description:
      'Pressurized propane/butane Hortonsphere on braced tubular columns with dual spring-loaded PSVs, deluge spray ring, and emergency shutdown valve ESD-301.',
    pidRef: 'PID-LPG-301-R5',
    lastInspectionDate: '2026-09-02',
    nextInspectionDue: '2027-09-02',
    rulHours: 21000,
    sensors: [
      {
        id: 'PT-301A',
        category: 'Pressure',
        tag: 'PT-301A.PV',
        value: 8.6,
        unit: 'bar',
        protocol: 'Siemens PLC',
        status: 'Normal',
        thresholdHigh: 12.5,
        history: [8.4, 8.5, 8.5, 8.6, 8.6, 8.6],
      },
      {
        id: 'GD-301A',
        category: 'Gas',
        tag: 'GD-301A.LPG',
        value: 4,
        unit: '% LEL',
        protocol: 'Siemens PLC',
        status: 'Normal',
        thresholdHigh: 20,
        history: [3, 3, 4, 4, 4, 4],
      },
    ],
  },
  {
    id: 'VS-302',
    name: 'LPG Hortonsphere Vessel B',
    assetType: 'Spherical LPG Pressure Vessel',
    category: 'lpg-storage',
    operatingStatus: 'Warning',
    productLevelPct: 73.2,
    temperatureC: 31.9,
    pressureBar: 11.4,
    corrosionStatus: 'Normal',
    inspectionStatus: 'Current',
    maintenanceStatus: 'Required',
    position: [2.5, 0, 10],
    cameraTarget: [2.5, 4.2, 10],
    cameraOffset: [10, 7, 11],
    description:
      'Secondary LPG storage sphere exhibiting elevated vapor-space pressure and intermittent 18% LEL ultrasonic acoustic signature near top relief flange.',
    pidRef: 'PID-LPG-302-R5',
    lastInspectionDate: '2026-07-18',
    nextInspectionDue: '2027-07-18',
    rulHours: 6400,
    sensors: [
      {
        id: 'PT-302A',
        category: 'Pressure',
        tag: 'PT-302A.PV',
        value: 11.4,
        unit: 'bar',
        protocol: 'Siemens PLC',
        status: 'Warning',
        thresholdHigh: 12.0,
        history: [9.8, 10.1, 10.5, 10.9, 11.2, 11.4],
      },
      {
        id: 'GD-302B',
        category: 'Gas',
        tag: 'GD-302B.LPG',
        value: 18,
        unit: '% LEL',
        protocol: 'Siemens PLC',
        status: 'Warning',
        thresholdHigh: 20,
        history: [7, 9, 11, 14, 16, 18],
      },
    ],
  },
  {
    id: 'PL-401',
    name: 'PMS Interconnected Process Headers & Pipe Rack',
    assetType: 'Process Pipeline & Manifold (ASME B31.3)',
    category: 'pipelines',
    operatingStatus: 'Normal',
    productLevelPct: null,
    temperatureC: 54.3,
    pressureBar: 14.2,
    corrosionStatus: 'Normal',
    inspectionStatus: 'Current',
    maintenanceStatus: 'Normal',
    position: [0, 0, 1],
    cameraTarget: [0, 3.2, 1],
    cameraOffset: [12, 9, 14],
    description:
      'ASME B31.3 PMS-governed process piping network (Class 150#/300#/600# ASTM A106 Gr.B, 3.0mm CA, RF weld-neck flanges) interconnecting Tank Farm TK-101..103, Pump P-103, Heat Exchanger HX-502, Distillation DC-501, Compressor C-204, LPG Spheres VS-301/302, Cooling Tower CT-601, and Flare FL-701.',
    pidRef: 'PID-PL-401-R6 // PMS-300CS',
    lastInspectionDate: '2026-10-05',
    nextInspectionDue: '2027-04-05',
    rulHours: 16400,
    flowRateM3H: 1420,
    sensors: [
      {
        id: 'FT-401A',
        category: 'Flow',
        tag: 'FT-401A.PV',
        value: 1420,
        unit: 'm³/h',
        protocol: 'OPC UA',
        status: 'Normal',
        thresholdHigh: 1800,
        history: [1395, 1405, 1412, 1415, 1418, 1420],
      },
      {
        id: 'PT-401B',
        category: 'Pressure',
        tag: 'PT-401B.PV',
        value: 14.2,
        unit: 'bar',
        protocol: 'Modbus TCP',
        status: 'Normal',
        thresholdHigh: 18.0,
        history: [14.0, 14.1, 14.1, 14.2, 14.2, 14.2],
      },
      {
        id: 'AE-401C',
        category: 'Acoustic',
        tag: 'AE-401C.DB',
        value: 34.2,
        unit: 'dB',
        protocol: 'MQTT',
        status: 'Normal',
        thresholdHigh: 65.0,
        history: [33.8, 34.0, 34.1, 34.0, 34.2, 34.2],
      },
    ],
  },
  {
    id: 'C-204',
    name: '2-Stage Gas Compressor Skid Package C-204',
    assetType: 'Gas Compressor Skid (API 618 / 617)',
    category: 'rotating-equipment',
    operatingStatus: 'Critical',
    productLevelPct: null,
    temperatureC: 94.2,
    pressureBar: 22.8,
    corrosionStatus: 'Normal',
    inspectionStatus: 'Due',
    maintenanceStatus: 'Required',
    position: [13.5, 0, 14],
    cameraTarget: [13.5, 2.2, 14],
    cameraOffset: [8, 5, 9],
    description:
      'Skid-mounted gas compressor package with 2.4 MW finned TEFC drive motor, twin opposed compression cylinders, suction/discharge pulsation dampener bottles, interstage cooler piping, and vertical knock-out scrubber. Drive-end bearing housing shows rising vibration (6.84 mm/s) & thermal drift.',
    pidRef: 'PID-COMP-204-R7 // PMS-600SG',
    lastInspectionDate: '2026-04-12',
    nextInspectionDue: '2026-12-20',
    rulHours: 168,
    vibrationMmS: 6.84,
    flowRateM3H: 890,
    powerKw: 2180,
    sensors: [
      {
        id: 'VT-204A',
        category: 'Vibration',
        tag: 'VT-204A.RMS',
        value: 6.84,
        unit: 'mm/s',
        protocol: 'OPC UA',
        status: 'Critical',
        thresholdHigh: 5.5,
        history: [2.4, 3.1, 4.0, 5.1, 6.0, 6.84],
      },
      {
        id: 'TT-204B',
        category: 'Temperature',
        tag: 'TT-204B.BRG',
        value: 94.2,
        unit: '°C',
        protocol: 'Siemens PLC',
        status: 'Critical',
        thresholdHigh: 88.0,
        history: [74.5, 78.2, 82.0, 86.4, 90.8, 94.2],
      },
      {
        id: 'IT-204C',
        category: 'Motor Current',
        tag: 'IT-204C.AMP',
        value: 312,
        unit: 'A',
        protocol: 'Modbus TCP',
        status: 'Warning',
        thresholdHigh: 325,
        history: [284, 289, 295, 301, 307, 312],
      },
      {
        id: 'ET-204D',
        category: 'Energy',
        tag: 'ET-204D.KW',
        value: 2180,
        unit: 'kW',
        protocol: 'Modbus TCP',
        status: 'Warning',
        thresholdHigh: 2300,
        history: [1940, 1990, 2040, 2095, 2140, 2180],
      },
    ],
  },
  {
    id: 'P-103',
    name: 'Crude Charge Centrifugal Pump P-103',
    assetType: 'Process Pump',
    category: 'rotating-equipment',
    operatingStatus: 'Normal',
    productLevelPct: null,
    temperatureC: 61.5,
    pressureBar: 16.4,
    corrosionStatus: 'Normal',
    inspectionStatus: 'Current',
    maintenanceStatus: 'Normal',
    position: [6.5, 0, 17.5],
    cameraTarget: [6.5, 1.5, 17.5],
    cameraOffset: [7, 4.5, 7],
    description:
      'API 610 heavy-duty horizontal centrifugal crude charge pump operating at 2,950 RPM with mechanical seal flush monitoring.',
    pidRef: 'PID-PMP-103-R3',
    lastInspectionDate: '2026-09-22',
    nextInspectionDue: '2027-03-22',
    rulHours: 8900,
    vibrationMmS: 1.92,
    flowRateM3H: 740,
    powerKw: 485,
    sensors: [
      {
        id: 'VT-103A',
        category: 'Vibration',
        tag: 'VT-103A.RMS',
        value: 1.92,
        unit: 'mm/s',
        protocol: 'OPC UA',
        status: 'Normal',
        thresholdHigh: 4.5,
        history: [1.85, 1.88, 1.9, 1.89, 1.91, 1.92],
      },
      {
        id: 'TT-103B',
        category: 'Temperature',
        tag: 'TT-103B.SEAL',
        value: 61.5,
        unit: '°C',
        protocol: 'MQTT',
        status: 'Normal',
        thresholdHigh: 80.0,
        history: [60.8, 61.0, 61.2, 61.1, 61.4, 61.5],
      },
    ],
  },
  {
    id: 'DC-501',
    name: 'Atmospheric Distillation Column DC-501',
    assetType: 'Distillation Column',
    category: 'refinery-units',
    operatingStatus: 'Normal',
    productLevelPct: 58.0,
    temperatureC: 342.0,
    pressureBar: 2.35,
    corrosionStatus: 'Normal',
    inspectionStatus: 'Current',
    maintenanceStatus: 'Normal',
    position: [14.5, 0, -7],
    cameraTarget: [14.5, 8, -7],
    cameraOffset: [15, 10, 16],
    description:
      '42-tray atmospheric crude fractionator separating off-gas, naphtha, kerosene, diesel, and atmospheric residue with multi-elevation access platforms.',
    pidRef: 'PID-CDU-501-R9',
    lastInspectionDate: '2026-08-30',
    nextInspectionDue: '2027-08-30',
    rulHours: 24500,
    sensors: [
      {
        id: 'TT-501T',
        category: 'Temperature',
        tag: 'TT-501.FLASH',
        value: 342.0,
        unit: '°C',
        protocol: 'Siemens PLC',
        status: 'Normal',
        thresholdHigh: 370.0,
        history: [340.5, 341.0, 341.4, 341.8, 341.9, 342.0],
      },
      {
        id: 'PT-501B',
        category: 'Pressure',
        tag: 'PT-501.TOP',
        value: 2.35,
        unit: 'bar',
        protocol: 'OPC UA',
        status: 'Normal',
        thresholdHigh: 3.1,
        history: [2.32, 2.33, 2.34, 2.34, 2.35, 2.35],
      },
    ],
  },
  {
    id: 'HX-502',
    name: 'Shell & Tube Heat Exchanger Bank',
    assetType: 'Heat Exchanger',
    category: 'refinery-units',
    operatingStatus: 'Normal',
    productLevelPct: null,
    temperatureC: 198.4,
    pressureBar: 11.8,
    corrosionStatus: 'Normal',
    inspectionStatus: 'Current',
    maintenanceStatus: 'Normal',
    position: [-4, 0, -10],
    cameraTarget: [-4, 2.5, -10],
    cameraOffset: [9, 6, 9],
    description:
      'Crude preheat exchanger train recovering thermal enthalpy from heavy vacuum gas oil.',
    pidRef: 'PID-HX-502-R4',
    lastInspectionDate: '2026-09-12',
    nextInspectionDue: '2027-03-12',
    rulHours: 11200,
    sensors: [
      {
        id: 'TT-502OUT',
        category: 'Temperature',
        tag: 'TT-502.OUT',
        value: 198.4,
        unit: '°C',
        protocol: 'OPC UA',
        status: 'Normal',
        thresholdHigh: 235.0,
        history: [197.2, 197.6, 197.9, 198.1, 198.3, 198.4],
      },
    ],
  },
  {
    id: 'CT-601',
    name: 'Induced-Draft Cooling Tower Cell Bank',
    assetType: 'Cooling Tower',
    category: 'refinery-units',
    operatingStatus: 'Normal',
    productLevelPct: 84.0,
    temperatureC: 29.5,
    pressureBar: 1.01,
    corrosionStatus: 'Normal',
    inspectionStatus: 'Current',
    maintenanceStatus: 'Normal',
    position: [20.5, 0, 6],
    cameraTarget: [20.5, 4, 6],
    cameraOffset: [11, 8, 11],
    description:
      'Three-cell induced-draft counterflow cooling tower rejecting process heat from condensers and compressor intercoolers.',
    pidRef: 'PID-CT-601-R2',
    lastInspectionDate: '2026-10-01',
    nextInspectionDue: '2027-04-01',
    rulHours: 15800,
    sensors: [
      {
        id: 'TT-601W',
        category: 'Temperature',
        tag: 'TT-601.SUPPLY',
        value: 29.5,
        unit: '°C',
        protocol: 'Modbus TCP',
        status: 'Normal',
        thresholdHigh: 36.0,
        history: [29.1, 29.2, 29.3, 29.4, 29.4, 29.5],
      },
    ],
  },
  {
    id: 'FL-701',
    name: 'Elevated Flare Stack & Knock-Out Drum',
    assetType: 'Flare Stack',
    category: 'refinery-units',
    operatingStatus: 'Normal',
    productLevelPct: null,
    temperatureC: 760.0,
    pressureBar: 1.12,
    corrosionStatus: 'Normal',
    inspectionStatus: 'Current',
    maintenanceStatus: 'Normal',
    position: [20.5, 0, -15],
    cameraTarget: [20.5, 9, -15],
    cameraOffset: [12, 10, 14],
    description:
      'Guy-wired elevated smokeless hydrocarbon flare stack with steam-assist tip, pilot thermocouples, and thermal radiation perimeter monitoring.',
    pidRef: 'PID-FL-701-R5',
    lastInspectionDate: '2026-09-18',
    nextInspectionDue: '2027-03-18',
    rulHours: 32000,
    sensors: [
      {
        id: 'TT-701P',
        category: 'Temperature',
        tag: 'TT-701.PILOT',
        value: 760.0,
        unit: '°C',
        protocol: 'Siemens PLC',
        status: 'Normal',
        thresholdHigh: 980.0,
        history: [752, 755, 758, 756, 759, 760],
      },
    ],
  },
  {
    id: 'CR-901',
    name: 'Blast-Resistant Control Room & Substation',
    assetType: 'Control Room & Substation',
    category: 'safety',
    operatingStatus: 'Normal',
    productLevelPct: null,
    temperatureC: 22.1,
    pressureBar: 1.02,
    corrosionStatus: 'Normal',
    inspectionStatus: 'Current',
    maintenanceStatus: 'Normal',
    position: [3.5, 0, -10],
    cameraTarget: [3.5, 3, -10],
    cameraOffset: [11, 8, 12],
    description:
      'Pressurized blast-resistant central control building housing DCS cabinets, SIS emergency interlocks, Sovereign SLM GPU rack, and MCC switchgear.',
    pidRef: 'PID-CR-901-R4',
    lastInspectionDate: '2026-11-01',
    nextInspectionDue: '2027-11-01',
    rulHours: null,
    sensors: [
      {
        id: 'ET-901S',
        category: 'Energy',
        tag: 'ET-901.SUB',
        value: 4.82,
        unit: 'MW',
        protocol: 'OPC UA',
        status: 'Normal',
        thresholdHigh: 6.5,
        history: [4.65, 4.7, 4.74, 4.78, 4.8, 4.82],
      },
    ],
  },
];

export const INITIAL_SAFETY_EVENTS: SafetyEvent[] = [
  {
    eventId: 'HSE-2026-0841',
    assetId: 'C-204',
    zone: 'Compressor Bay Zone-B',
    category: 'High Temperature',
    timestamp: '2026-12-18 10:31:14 IST',
    severity: 'Critical',
    evidenceSource: 'Deterministic SIS Temp Transmitter TT-204B + FFT Vibration VT-204A',
    recommendedResponse:
      'Verify lubrication oil pressure locally from safe perimeter; schedule controlled compressor load trim via licensed DCS operator and initiate SOP-COMP-204 inspection.',
    assignedRole: 'Lead Reliability Engineer',
    acknowledged: false,
    deterministicRule: 'TT-204B > 88.0°C AND VT-204A > 5.5 mm/s (Hardware SIS Trip at 105°C)',
    position: [6, 3.2, 7],
  },
  {
    eventId: 'HSE-2026-0839',
    assetId: 'VS-302',
    zone: 'LPG Sphere Compound North',
    category: 'Gas Leak',
    timestamp: '2026-12-18 10:24:02 IST',
    severity: 'Warning',
    evidenceSource: 'Point Infrared Gas Detector GD-302B (18% LEL) + Ultrasonic Acoustic Sensor',
    recommendedResponse:
      'Restrict hot-work permits in LPG North exclusion zone; dispatch gas-tested technician with portable explosimeter to inspect PSV-302B flange gasket.',
    assignedRole: 'HSE Safety Officer',
    acknowledged: false,
    deterministicRule: 'GD-302B >= 15% LEL Pre-Alarm (Deluge Interlock at 40% LEL)',
    position: [-2, 6.2, -21],
  },
  {
    eventId: 'HSE-2026-0834',
    assetId: 'TK-102',
    zone: 'Tank Farm Bund West',
    category: 'Inspection Due',
    timestamp: '2026-12-18 09:45:00 IST',
    severity: 'Advisory',
    evidenceSource: 'Ultrasonic Wall Thickness UT-102C (0.23 mm/yr) + API 653 Schedule',
    recommendedResponse:
      'Complete API 653 external ultrasonic shell inspection before 2026-12-28 due date and validate pontoon seal integrity.',
    assignedRole: 'Inspection Engineer',
    acknowledged: true,
    deterministicRule: 'UT-102C > 0.20 mm/yr OR Inspection Window <= 14 Days',
    position: [-20, 6.0, -8],
  },
  {
    eventId: 'HSE-2026-0828',
    assetId: 'PL-401',
    zone: 'Pipe Rack Corridor East',
    category: 'PPE Compliance',
    timestamp: '2026-12-18 09:12:48 IST',
    severity: 'Warning',
    evidenceSource: 'Lansub Vision AI RTSP Camera CAM-PR-04 (Sub-150ms Edge Inference)',
    recommendedResponse:
      'Verify FR coveralls and H2S personal monitor compliance for maintenance contractor entering Pipe Rack Corridor East.',
    assignedRole: 'Shift Supervisor',
    acknowledged: false,
    deterministicRule: 'Vision AI Zone-4 PPE Confidence < 0.95 inside Restricted Corridor',
    position: [-4, 4.2, 0],
  },
];

export const RAG_CORPUS: RagDocument[] = [
  {
    docId: 'SOP-COMP-204',
    title: 'Wet Gas Compressor C-204 Vibration & Bearing Thermal Escalation SOP',
    docType: 'SOP',
    assetIds: ['C-204'],
    minRole: 'Operator',
    revision: 'Rev 4.2',
    excerpt:
      'When VT-204A exceeds 5.5 mm/s RMS accompanied by drive-end bearing TT-204B > 88°C, operators must verify lube-oil cooler differential pressure, inspect coupling alignment under controlled shutdown, and obtain Permit-to-Work (PTW) + LOTO-204 before mechanical disassembly. Never bypass SIS trip interlock (105°C / 9.5 mm/s).',
    keywords: ['c-204', 'compressor', 'vibration', 'bearing', 'temperature', 'rul', 'maintenance', 'sop', 'abnormal'],
  },
  {
    docId: 'LOTO-204-MECH',
    title: 'Lockout / Tagout Procedure - Compressor Bay C-204',
    docType: 'LOTO Procedure',
    assetIds: ['C-204'],
    minRole: 'Operator',
    revision: 'Rev 3.0',
    excerpt:
      '1) De-energize 6.6kV breaker MCC-B04 and apply personal padlock. 2) Close suction MOV-204S and discharge MOV-204D; lock and tag. 3) Depressurize casing to flare header FL-701 and nitrogen purge until < 1% LEL verified.',
    keywords: ['loto', 'lockout', 'tagout', 'c-204', 'breaker', 'isolate', 'compressor'],
  },
  {
    docId: 'PID-TF-101-R4',
    title: 'P&ID Sheet TF-101 - Crude Storage Tank TK-101 & Bund Instrumentation',
    docType: 'P&ID',
    assetIds: ['TK-101', 'TK-102'],
    minRole: 'Operator',
    revision: 'Rev 4.0',
    excerpt:
      'TK-101 (65,000 m³ fixed cone roof) instrumented with radar level LT-101A (Hi-Hi interlock at 92%), RTD averaging probe TT-101B, vapor pressure PT-101C, and ultrasonic corrosion node UT-101D. TK-102 features external floating pontoon deck and API 653 inspection schedule.',
    keywords: ['tk-101', 'tk-102', 'tank', 'level', 'corrosion', 'inspection', 'crude', 'condition'],
  },
  {
    docId: 'MAINT-P103-LOG',
    title: 'CMMS Historical Maintenance Record - Crude Charge Pump P-103',
    docType: 'Maintenance Manual',
    assetIds: ['P-103'],
    minRole: 'Operator',
    revision: '2026-Q3',
    excerpt:
      'Last overhaul 2026-09-22: API Plan 53B mechanical seal cartridge replaced, laser shaft alignment verified to 0.02 mm offset, bearing oil sampled clean. Current baseline vibration 1.92 mm/s RMS (healthy).',
    keywords: ['p-103', 'pump', 'maintenance', 'history', 'seal', 'alignment'],
  },
  {
    docId: 'HSE-LPG-302',
    title: 'LPG Sphere Pressure & Gas Leak Emergency Response Manual',
    docType: 'HSE Manual',
    assetIds: ['VS-301', 'VS-302'],
    minRole: 'Operator',
    revision: 'Rev 6.1',
    excerpt:
      'For GD-302B readings between 15%–20% LEL or PT-302A > 11.0 bar: suspend all hot work within 50m exclusion zone, activate water deluge standby, verify PSV-302B seat integrity, and escalate to Shift HSE Officer. Automated ESD deluge triggers deterministically at 40% LEL via certified SIS.',
    keywords: ['lpg', 'vs-302', 'vs-301', 'pressure', 'alarm', 'gas', 'leak', 'safety', 'sop'],
  },
  {
    docId: 'FAIL-HIST-2024',
    title: '2024 Failure Post-Mortem - Wet Gas Compressor Bearing Spalling',
    docType: 'Failure Record',
    assetIds: ['C-204'],
    minRole: 'Reliability Engineer',
    revision: 'RCA-2024-07',
    excerpt:
      'Historical 2024 incident showed identical 1X/2X harmonic vibration rise from 2.5 to 7.1 mm/s over 14 days prior to inner-race bearing spalling, causing 52 hours unplanned CDU throughput derate. Early planned intervention at 6.5 mm/s reduces outage to 12 hours.',
    keywords: ['failure', 'c-204', 'impact', 'production', 'history', 'bearing', 'rul'],
  },
  {
    docId: 'INSP-API653-2026',
    title: '2026 Statutory Inspection Schedule & Overdue Asset Register',
    docType: 'Inspection Report',
    assetIds: ['TK-102', 'C-204'],
    minRole: 'Reliability Engineer',
    revision: 'DEC-2026',
    excerpt:
      'Two assets currently flagged Inspection Due: Tank TK-102 (API 653 UT shell scan due 2026-12-28 following 0.23 mm/yr corrosion rate trend) and Compressor C-204 (expedited mechanical bearing inspection due 2026-12-20).',
    keywords: ['overdue', 'inspection', 'due', 'tk-102', 'c-204', 'audit'],
  },
];

export const ROLE_LEVELS: Record<RagDocument['minRole'], number> = {
  Operator: 1,
  'HSE Officer': 2,
  'Reliability Engineer': 3,
  'Plant Director': 4,
};

/**
 * Deterministic physics/time-series RUL & anomaly scoring (never delegated to LLM).
 */
export function computeDeterministicAssetDiagnostics(asset: TwinAsset) {
  if (asset.id === 'C-204') {
    const vib = asset.vibrationMmS ?? 6.84;
    const temp = asset.temperatureC;
    const normalizedStress = Math.min(1, Math.max(0, ((vib - 2.0) / 6.0) * 0.55 + ((temp - 65) / 38) * 0.45));
    const rulHours = Math.max(48, Math.round(920 * Math.pow(1 - normalizedStress, 1.55)));
    const failureRiskPct = Math.min(95, Math.round(12 + normalizedStress * 76));
    return {
      anomalyScore: Number((normalizedStress * 100).toFixed(1)),
      rulHours,
      failureRiskPct,
      modelBasis: 'ISO 10816-3 Harmonic RMS + Bearing Thermal Arrhenius Drift (Validated Physics Model)',
    };
  }
  const warnCount = asset.sensors.filter((s) => s.status !== 'Normal').length;
  const anomalyScore = warnCount > 0 ? 48.5 : 8.2;
  return {
    anomalyScore,
    rulHours: asset.rulHours ?? 12000,
    failureRiskPct: warnCount > 0 ? 22 : 2,
    modelBasis: 'Deterministic Threshold + Exponential Moving Average Residual Model',
  };
}
