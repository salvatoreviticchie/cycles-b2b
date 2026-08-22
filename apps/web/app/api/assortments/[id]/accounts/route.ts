import { activateAssortmentForAccount } from '@repo/db';
import { NextResponse } from 'next/server';
import { addAccountToAssortmentSchema } from '../../../../assortments/schema';

type ApiResult<T> = { ok: true; data: T } | { ok: false; error: string };

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const json = await request.json();
    const parsed = addAccountToAssortmentSchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json<ApiResult<never>>(
        { ok: false, error: parsed.error.issues[0]?.message ?? 'Invalid input' },
        { status: 400 },
      );
    }

    const link = await activateAssortmentForAccount(id, parsed.data.accountId);
    return NextResponse.json<ApiResult<typeof link>>({ ok: true, data: link }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unexpected error';
    return NextResponse.json<ApiResult<never>>({ ok: false, error: message }, { status: 500 });
  }
}
