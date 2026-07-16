export const dynamic = 'force-dynamic';

import { eq } from 'drizzle-orm';
import { db } from '@/server/db/client';
import { members } from '@/server/db/schema';
import { fail, fromError, ok } from '@/server/lib/http';

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const venueId = parseInt(id, 10);
    if (Number.isNaN(venueId)) return fail('INVALID_INPUT', 'Invalid venue id', 400);

    const rows = await db.select().from(members).where(eq(members.venueId, venueId));
    return ok(rows);
  } catch (err) {
    return fromError(err);
  }
}
