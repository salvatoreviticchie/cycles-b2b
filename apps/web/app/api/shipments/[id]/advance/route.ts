import { advanceShipmentStatus } from '@repo/db';
import { NextResponse } from 'next/server';

type ApiResult<T> = { ok: true; data: T } | { ok: false; error: string };

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const shipment = await advanceShipmentStatus(id);
    return NextResponse.json<ApiResult<typeof shipment>>(
      { ok: true, data: shipment },
      { status: 200 },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unexpected error';
    return NextResponse.json<ApiResult<never>>({ ok: false, error: message }, { status: 500 });
  }
}
