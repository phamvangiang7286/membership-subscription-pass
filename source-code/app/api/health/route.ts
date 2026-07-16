export const dynamic = 'force-dynamic';

import { ok } from '@/server/lib/http';

export function GET() {
  return ok({ status: 'ok', service: 'passkey-membership-pass', ts: Date.now() });
}
