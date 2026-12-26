import { NextRequest, NextResponse } from 'next/server';
import {
  INITIAL_ASSETS,
  RAG_CORPUS,
  ROLE_LEVELS,
  RagDocument,
  computeDeterministicAssetDiagnostics,
} from '@/data/oilGasTwinData';

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const queryText = String(body.query || '').trim();
  const role = (body.role as RagDocument['minRole']) || 'Operator';
  const qLower = queryText.toLowerCase();

  // 1. Identify target asset from query
  const matchedAsset =
    INITIAL_ASSETS.find((a) => qLower.includes(a.id.toLowerCase())) ||
    (qLower.includes('lpg') || qLower.includes('pressure alarm')
      ? INITIAL_ASSETS.find((a) => a.id === 'VS-302')
      : qLower.includes('pump')
      ? INITIAL_ASSETS.find((a) => a.id === 'P-103')
      : qLower.includes('tank')
      ? INITIAL_ASSETS.find((a) => a.id === 'TK-101')
      : qLower.includes('overdue') || qLower.includes('inspection')
      ? INITIAL_ASSETS.find((a) => a.id === 'TK-102')
      : INITIAL_ASSETS.find((a) => a.id === 'C-204'))!;

  // 2. Deterministic diagnostics (never calculated by LLM)
  const diag = computeDeterministicAssetDiagnostics(matchedAsset);

  // 3. RBAC-filtered RAG Retrieval (keyword + asset metadata scoring)
  const userLevel = ROLE_LEVELS[role] ?? 1;
  const tokens = qLower.split(/[^a-z0-9-]+/).filter((t) => t.length > 1);

  const rankedDocs = RAG_CORPUS.filter((doc) => ROLE_LEVELS[doc.minRole] <= userLevel)
    .map((doc) => {
      let score = 0;
      if (doc.assetIds.includes(matchedAsset.id)) score += 6;
      doc.keywords.forEach((kw) => {
        if (qLower.includes(kw)) score += 3;
      });
      tokens.forEach((tok) => {
        if (doc.title.toLowerCase().includes(tok) || doc.excerpt.toLowerCase().includes(tok)) {
          score += 1;
        }
      });
      return { doc, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((x) => x.doc);

  // 4. Select intelligence module & craft grounded explanation
  let slmModule = 'Engineering Knowledge Assistant';
  let recommendedAction =
    'Continue routine monitoring under existing SCADA alarm limits and log inspection verification.';
  const historicalReferences: string[] = [];

  if (qLower.includes('overdue') || qLower.includes('inspection')) {
    slmModule = 'Engineering Knowledge & Compliance Assistant';
    recommendedAction =
      'Schedule API 653 UT shell scan on TK-102 (due 2026-12-28) and expedite mechanical bearing inspection on C-204 (due 2026-12-20). Submit work orders through Maintenance Engineer approval.';
    historicalReferences.push('INSP-API653-2026 Statutory Register');
  } else if (qLower.includes('lpg') || qLower.includes('safety') || qLower.includes('pressure alarm') || matchedAsset.id === 'VS-302') {
    slmModule = 'Industrial Safety Assistant';
    recommendedAction =
      'Enforce 50m hot-work exclusion around LPG Sphere VS-302, dispatch gas-tested HSE technician to verify PSV-302B flange gasket with calibrated explosimeter, and maintain deluge standby. Certified SIS handles automated ESD at 40% LEL.';
    historicalReferences.push('HSE-LPG-302 Rev 6.1 Escalation Matrix');
  } else if (qLower.includes('impact') || qLower.includes('production') || qLower.includes('throughput')) {
    slmModule = 'Production Optimization Assistant';
    recommendedAction =
      'Convert potential 52-hour unplanned Compressor C-204 shutdown into a planned 12-hour bearing intervention window coordinated with CDU feed trim (subject to process engineering validation).';
    historicalReferences.push('RCA-2024-07 Wet Gas Compressor Bearing Spalling (52h outage benchmark)');
  } else if (matchedAsset.id === 'C-204' || qLower.includes('vibration') || qLower.includes('abnormal')) {
    slmModule = 'Predictive Maintenance Assistant';
    recommendedAction =
      'Issue Maintenance Work Order for drive-end bearing inspection & laser shaft alignment on C-204 per SOP-COMP-204 and LOTO-204-MECH. Verify lube-oil cooler ΔP before planned load trim.';
    historicalReferences.push('RCA-2024-07: Identical 1X/2X harmonic drift preceded 2024 bearing spall');
  } else if (matchedAsset.id === 'P-103') {
    slmModule = 'Predictive Maintenance Assistant';
    recommendedAction =
      'Pump P-103 operates within healthy baseline (1.92 mm/s RMS). Next scheduled API Plan 53B seal inspection remains 2027-03-22.';
    historicalReferences.push('2026-09-22 Overhaul: API Plan 53B seal replaced, alignment verified to 0.02 mm');
  } else if (matchedAsset.id === 'TK-101') {
    slmModule = 'Engineering Knowledge Assistant';
    recommendedAction =
      'TK-101 operates normally at 78.4% level (simulated), 41.2°C, and 0.08 mm/yr corrosion rate. Maintain standard radar LT-101A verification.';
    historicalReferences.push('2026-08-14 API 653 external inspection passed with zero shell anomalies');
  }

  return NextResponse.json({
    assetId: matchedAsset.id,
    module: slmModule,
    evidence: [
      `Operating Status: ${matchedAsset.operatingStatus} | Corrosion: ${matchedAsset.corrosionStatus} | Inspection: ${matchedAsset.inspectionStatus}`,
      `Physics/Time-Series Engine: Anomaly Score ${diag.anomalyScore}%, Deterministic RUL ${diag.rulHours} hrs (${diag.modelBasis})`,
    ],
    sensorReadings: matchedAsset.sensors.map(
      (s) => `${s.id} (${s.category}, ${s.protocol}): ${s.value} ${s.unit} [High Limit: ${s.thresholdHigh}] - SIMULATED`
    ),
    historicalReferences,
    citations: rankedDocs.map((d) => ({
      docId: d.docId,
      title: d.title,
      docType: d.docType,
      revision: d.revision,
      excerpt: d.excerpt,
    })),
    recommendedAction,
    confidence: rankedDocs.length > 0 ? 'High (0.93) - Deterministic Telemetry + Verified RAG' : 'Moderate (0.74) - Telemetry Only',
    humanApprovalRequired: 'Mandatory: Authorised Reliability / HSE Engineer Approval Required Before CMMS Dispatch',
    safetyGuardrailNote:
      'Sovereign SLM Guardrail: Model never operates PLCs, bypasses SIS interlocks, alters safety limits, or triggers ESD.',
  });
}
