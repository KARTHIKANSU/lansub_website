import { NextResponse } from 'next/server';
import { INITIAL_ASSETS, computeDeterministicAssetDiagnostics } from '@/data/oilGasTwinData';

export async function GET() {
  const enriched = INITIAL_ASSETS.map((asset) => ({
    ...asset,
    telemetrySource: 'SIMULATED_IIOT_DEMO',
    diagnostics: computeDeterministicAssetDiagnostics(asset),
  }));
  return NextResponse.json({
    count: enriched.length,
    telemetryMode: 'simulated',
    assets: enriched,
  });
}
