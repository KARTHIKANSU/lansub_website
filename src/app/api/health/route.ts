import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    status: 'operational',
    service: 'Lansub Industrial Digital Twin & Sovereign SLM API',
    telemetryMode: 'simulated',
    egressBytes: 0,
    timestamp: new Date().toISOString(),
  });
}
