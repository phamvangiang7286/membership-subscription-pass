/**
 * PassKey — Membership service
 * Pure functions (no I/O) for pass expiry, USDC math, SEP-7 URI, and SSE formatting.
 */

// ---------------------------------------------------------------------------
// Pass expiry helpers
// ---------------------------------------------------------------------------

/**
 * Returns true if the pass has expired (expiresAt is in the past).
 */
export function isPassExpired(expiresAt: Date): boolean {
  return expiresAt.getTime() < Date.now();
}

/**
 * Returns the number of days remaining until expiry.
 * Positive = future, negative = past, 0 = today.
 */
export function daysRemaining(expiresAt: Date): number {
  const diffMs = expiresAt.getTime() - Date.now();
  return Math.floor(diffMs / (1000 * 60 * 60 * 24));
}

// ---------------------------------------------------------------------------
// Clawback eligibility
// ---------------------------------------------------------------------------

/**
 * A pass is clawback-eligible when the member is lapsed AND their trustline
 * has been revoked by the issuer.
 */
export function isClawbackEligible(member: {
  status: string;
  trustline_status: string;
  expires_at: Date | null;
}): boolean {
  return member.status === 'lapsed' && member.trustline_status === 'revoked';
}

// ---------------------------------------------------------------------------
// USDC bigint helpers (6 decimal places)
// ---------------------------------------------------------------------------

/**
 * Converts a USDC bigint string (6 decimals) to a human-readable string.
 * "15000000" → "15.00"
 * "10500000" → "10.50"
 */
export function usdcToHuman(bigintStr: string): string {
  const n = BigInt(bigintStr);
  const whole = n / 1_000_000n;
  const frac = n % 1_000_000n;
  const fracStr = frac.toString().padStart(6, '0').slice(0, 2); // 2 dp
  return `${whole}.${fracStr}`;
}

/**
 * Converts a human-readable USDC amount to bigint string (6 decimals).
 * 15 → "15000000"
 * 10.5 → "10500000"
 */
export function humanToUsdc(human: number): string {
  return Math.round(human * 1_000_000).toString();
}

// ---------------------------------------------------------------------------
// SEP-7 renewal URI builder
// ---------------------------------------------------------------------------

export interface RenewalUriParams {
  destination: string;
  assetCode: string;
  assetIssuer: string;
  amount: string; // human-readable, e.g. "15.00"
  memo?: string;
}

/**
 * Builds a SEP-7 payment URI for pass renewal.
 * web+stellar:pay?destination=...&amount=15.00&asset_code=USDC&asset_issuer=...&memo=RENEW-1
 */
export function buildRenewalUri(params: RenewalUriParams): string {
  const { destination, assetCode, assetIssuer, amount, memo } = params;
  const base = `web+stellar:pay?destination=${destination}&amount=${amount}&asset_code=${assetCode}&asset_issuer=${assetIssuer}`;
  if (memo) {
    return `${base}&memo=${encodeURIComponent(memo)}&memo_type=text`;
  }
  return base;
}

// ---------------------------------------------------------------------------
// Trustline status mapping
// ---------------------------------------------------------------------------

export interface TrustlineInfo {
  label: string;
  color: string; // tailwind color name
  authorized: boolean;
}

export function mapTrustlineStatus(status: string): TrustlineInfo {
  switch (status) {
    case 'authorized':
      return { label: 'Authorized', color: 'green', authorized: true };
    case 'revoked':
      return { label: 'Revoked', color: 'red', authorized: false };
    default:
      return { label: 'No Trustline', color: 'gray', authorized: false };
  }
}

// ---------------------------------------------------------------------------
// SSE event formatting
// ---------------------------------------------------------------------------

export interface SseEventData {
  event_type: string;
  member_id: number | null;
  venue_id: number | null;
  tx_hash: string;
  created_at: Date;
}

/**
 * Formats a horizon event as an SSE data frame.
 * Returns: "data: {...}\n\n"
 */
export function formatSseEvent(event: SseEventData): string {
  const payload = JSON.stringify({
    event_type: event.event_type,
    member_id: event.member_id,
    venue_id: event.venue_id,
    tx_hash: event.tx_hash,
    created_at: event.created_at.toISOString(),
  });
  return `data: ${payload}\n\n`;
}
