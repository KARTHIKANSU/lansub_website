import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  return NextResponse.json({
    status: 'approved_and_dispatched_to_cmms',
    workOrderId: body.workOrderId || 'WO-2026-4412',
    approvedByRole: body.role || 'Reliability Engineer',
    cmmsTarget: 'SAP PM / IBM Maximo Adapter (Simulated Dispatch)',
    auditTimestamp: new Date().toISOString(),
  });
}
