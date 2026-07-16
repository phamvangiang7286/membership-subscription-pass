export const dynamic = 'force-dynamic';

import { eq } from 'drizzle-orm';
import { USDC_ASSET_ISSUER_VALUE } from '@/server/config/env';
import { db } from '@/server/db/client';
import { members, venues } from '@/server/db/schema';
import { fail, fromError, ok } from '@/server/lib/http';
import { buildRenewalUri, usdcToHuman } from '@/server/service/membership.service';

// USDC issuer on testnet
const USDC_ISSUER = USDC_ASSET_ISSUER_VALUE;

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const memberId = parseInt(id, 10);
    if (Number.isNaN(memberId)) return fail('INVALID_INPUT', 'Invalid member id', 400);

    const [member] = await db.select().from(members).where(eq(members.id, memberId));
    if (!member) return fail('NOT_FOUND', 'Member not found', 404);

    const [venue] = await db.select().from(venues).where(eq(venues.id, member.venueId));
    if (!venue) return fail('NOT_FOUND', 'Venue not found', 404);

    // Use a demo issuer address for the pass asset destination
    const destination = 'GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5';
    const amount = usdcToHuman(venue.renewalFeeUsdc);
    const memo = `RENEW-${member.id}`;

    const uri = buildRenewalUri({
      destination,
      assetCode: 'USDC',
      assetIssuer: USDC_ISSUER,
      amount,
      memo,
    });

    return ok({ uri, memberId: member.id, venueName: venue.name, amount, memo });
  } catch (err) {
    return fromError(err);
  }
}
