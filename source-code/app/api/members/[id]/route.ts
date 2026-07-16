export const dynamic = 'force-dynamic';

import { eq } from 'drizzle-orm';
import { db } from '@/server/db/client';
import { members } from '@/server/db/schema';
import { fail, fromError, ok } from '@/server/lib/http';

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const memberId = parseInt(id, 10);
    if (Number.isNaN(memberId)) return fail('INVALID_INPUT', 'Invalid member id', 400);

    const [member] = await db.select().from(members).where(eq(members.id, memberId));
    if (!member) return fail('NOT_FOUND', 'Member not found', 404);
    return ok(member);
  } catch (err) {
    return fromError(err);
  }
}
