export const dynamic = 'force-dynamic';

import { desc } from 'drizzle-orm';
import { db } from '@/server/db/client';
import { horizonEvents } from '@/server/db/schema';
import { fromError, ok } from '@/server/lib/http';

export async function GET() {
  try {
    const events = await db
      .select()
      .from(horizonEvents)
      .orderBy(desc(horizonEvents.createdAt))
      .limit(50);
    return ok(events);
  } catch (err) {
    return fromError(err);
  }
}
