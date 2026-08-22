import { createPriceBookEntry } from '@repo/db';
import { NextResponse } from 'next/server';
import { priceBookEntrySchema } from '../../price-books/schema';

type ApiResult<T> = { ok: true; data: T } | { ok: false; error: string };

export async function POST(request: Request) {
  try {
    const json = await request.json();
    const parsed = priceBookEntrySchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json<ApiResult<never>>(
        { ok: false, error: parsed.error.issues[0]?.message ?? 'Invalid input' },
        { status: 400 },
      );
    }

    const entry = await createPriceBookEntry(parsed.data);
    return NextResponse.json<ApiResult<typeof entry>>({ ok: true, data: entry }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unexpected error';
    return NextResponse.json<ApiResult<never>>({ ok: false, error: message }, { status: 500 });
  }
}
