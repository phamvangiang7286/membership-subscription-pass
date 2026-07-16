export const dynamic = 'force-dynamic';

import { eq } from 'drizzle-orm';
import { db } from '@/server/db/client';
import { venues } from '@/server/db/schema';
import { fail, fromError, ok } from '@/server/lib/http';

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const venueId = parseInt(id, 10);
    if (Number.isNaN(venueId)) return fail('INVALID_INPUT', 'Invalid venue id', 400);

    const [venue] = await db.select().from(venues).where(eq(venues.id, venueId));
    if (!venue) return fail('NOT_FOUND', 'Venue not found', 404);
    return ok(venue);
  } catch (err) {
    return fromError(err);
  }
}
