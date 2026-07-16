export const dynamic = 'force-dynamic';

import { desc } from 'drizzle-orm';
import { db } from '@/server/db/client';
import { renewals } from '@/server/db/schema';
import { fromError, ok } from '@/server/lib/http';

export async function GET() {
  try {
    const all = await db.select().from(renewals).orderBy(desc(renewals.renewedAt)).limit(50);
    return ok(all);
  } catch (err) {
    return fromError(err);
  }
}
