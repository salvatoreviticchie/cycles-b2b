import { simulateNextShipment } from '@repo/db';
import { NextResponse } from 'next/server';
import { simulateShipmentSchema } from '../../orders/schema';

type ApiResult<T> = { ok: true; data: T } | { ok: false; error: string };

export async function POST(request: Request) {
  try {
    const json = await request.json();
    const parsed = simulateShipmentSchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json<ApiResult<never>>(
        { ok: false, error: parsed.error.issues[0]?.message ?? 'Invalid input' },
        { status: 400 },
      );
    }

    const shipment = await simulateNextShipment(parsed.data.orderLineId, parsed.data.quantity);
    return NextResponse.json<ApiResult<typeof shipment>>(
      { ok: true, data: shipment },
      { status: 201 },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unexpected error';
    return NextResponse.json<ApiResult<never>>({ ok: false, error: message }, { status: 500 });
  }
}
