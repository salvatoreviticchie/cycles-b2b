import { createWheelset } from '@repo/db';
import { NextResponse } from 'next/server';
import { wheelsetSchema } from '../../wheelsets/schema';

type ApiResult<T> = { ok: true; data: T } | { ok: false; error: string };

export async function POST(request: Request) {
  try {
    const json = await request.json();
    const parsed = wheelsetSchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json<ApiResult<never>>(
        { ok: false, error: parsed.error.issues[0]?.message ?? 'Invalid input' },
        { status: 400 },
      );
    }

    const wheelset = await createWheelset(parsed.data);
    return NextResponse.json<ApiResult<typeof wheelset>>(
      { ok: true, data: wheelset },
      { status: 201 },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unexpected error';
    return NextResponse.json<ApiResult<never>>({ ok: false, error: message }, { status: 500 });
  }
}
