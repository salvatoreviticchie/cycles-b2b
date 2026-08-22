import { activateWarranty } from '@repo/db';
import { NextResponse } from 'next/server';
import { activateWarrantySchema } from '../../../../bikes/schema';

type ApiResult<T> = { ok: true; data: T } | { ok: false; error: string };

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const json = await request.json().catch(() => ({}));
    const parsed = activateWarrantySchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json<ApiResult<never>>(
        { ok: false, error: parsed.error.issues[0]?.message ?? 'Invalid input' },
        { status: 400 },
      );
    }

    const asset = await activateWarranty(id, parsed.data.ownerName);
    return NextResponse.json<ApiResult<typeof asset>>({ ok: true, data: asset }, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unexpected error';
    return NextResponse.json<ApiResult<never>>({ ok: false, error: message }, { status: 500 });
  }
}
