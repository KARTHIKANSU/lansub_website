import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  return NextResponse.json({
    status: 'acknowledged',
    eventId: body.eventId || 'HSE-2026-0841',
    acknowledgedByRole: body.role || 'HSE Officer',
    timestamp: new Date().toISOString(),
  });
}
