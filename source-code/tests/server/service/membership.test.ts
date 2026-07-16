import { describe, expect, it } from 'vitest';
import {
  buildRenewalUri,
  daysRemaining,
  formatSseEvent,
  humanToUsdc,
  isClawbackEligible,
  isPassExpired,
  mapTrustlineStatus,
  usdcToHuman,
} from '@/server/service/membership.service';

// ---------------------------------------------------------------------------
// isPassExpired
// ---------------------------------------------------------------------------
describe('isPassExpired', () => {
  it('returns true when date is in the past', () => {
    const past = new Date(Date.now() - 1000 * 60 * 60 * 24); // yesterday
    expect(isPassExpired(past)).toBe(true);
  });

  it('returns false when date is in the future', () => {
    const future = new Date(Date.now() + 1000 * 60 * 60 * 24); // tomorrow
    expect(isPassExpired(future)).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// daysRemaining
// ---------------------------------------------------------------------------
describe('daysRemaining', () => {
  it('returns positive for future date', () => {
    const future = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000);
    expect(daysRemaining(future)).toBeGreaterThan(0);
  });

  it('returns negative for past date', () => {
    const past = new Date(Date.now() - 5 * 24 * 60 * 60 * 1000);
    expect(daysRemaining(past)).toBeLessThan(0);
  });

  it('returns 0 for today (within 24h)', () => {
    // Just a few hours in the future — floor gives 0
    const soon = new Date(Date.now() + 2 * 60 * 60 * 1000);
    expect(daysRemaining(soon)).toBe(0);
  });
});

// ---------------------------------------------------------------------------
// isClawbackEligible
// ---------------------------------------------------------------------------
describe('isClawbackEligible', () => {
  const pastDate = new Date(Date.now() - 1000 * 60 * 60 * 24 * 10);

  it('returns true for lapsed + revoked member', () => {
    expect(
      isClawbackEligible({ status: 'lapsed', trustline_status: 'revoked', expires_at: pastDate }),
    ).toBe(true);
  });

  it('returns false for active member', () => {
    expect(
      isClawbackEligible({ status: 'active', trustline_status: 'authorized', expires_at: null }),
    ).toBe(false);
  });

  it('returns false for pending member', () => {
    expect(
      isClawbackEligible({ status: 'pending', trustline_status: 'none', expires_at: null }),
    ).toBe(false);
  });

  it('returns false for lapsed but still authorized', () => {
    expect(
      isClawbackEligible({
        status: 'lapsed',
        trustline_status: 'authorized',
        expires_at: pastDate,
      }),
    ).toBe(false);
  });

  it('returns false for revoked but still active', () => {
    expect(
      isClawbackEligible({ status: 'active', trustline_status: 'revoked', expires_at: null }),
    ).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// usdcToHuman
// ---------------------------------------------------------------------------
describe('usdcToHuman', () => {
  it('converts 15000000 to 15.00', () => {
    expect(usdcToHuman('15000000')).toBe('15.00');
  });

  it('converts 10500000 to 10.50', () => {
    expect(usdcToHuman('10500000')).toBe('10.50');
  });

  it('handles 0', () => {
    expect(usdcToHuman('0')).toBe('0.00');
  });

  it('converts 1000000 to 1.00', () => {
    expect(usdcToHuman('1000000')).toBe('1.00');
  });
});

// ---------------------------------------------------------------------------
// humanToUsdc
// ---------------------------------------------------------------------------
describe('humanToUsdc', () => {
  it('converts 15 to 15000000', () => {
    expect(humanToUsdc(15)).toBe('15000000');
  });

  it('converts 10.5 to 10500000', () => {
    expect(humanToUsdc(10.5)).toBe('10500000');
  });

  it('converts 0 to 0', () => {
    expect(humanToUsdc(0)).toBe('0');
  });

  it('converts 100 to 100000000', () => {
    expect(humanToUsdc(100)).toBe('100000000');
  });
});

// ---------------------------------------------------------------------------
// buildRenewalUri
// ---------------------------------------------------------------------------
describe('buildRenewalUri', () => {
  const params = {
    destination: 'GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5',
    assetCode: 'USDC',
    assetIssuer: 'GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5',
    amount: '15.00',
    memo: 'RENEW-1',
  };

  it('starts with web+stellar:pay', () => {
    expect(buildRenewalUri(params)).toMatch(/^web\+stellar:pay/);
  });

  it('includes destination', () => {
    expect(buildRenewalUri(params)).toContain(
      'destination=GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5',
    );
  });

  it('includes asset_code=USDC', () => {
    expect(buildRenewalUri(params)).toContain('asset_code=USDC');
  });

  it('includes correct amount', () => {
    expect(buildRenewalUri(params)).toContain('amount=15.00');
  });

  it('includes memo when provided', () => {
    expect(buildRenewalUri(params)).toContain('memo=RENEW-1');
  });

  it('works without memo', () => {
    const { memo: _memo, ...noMemo } = params;
    const uri = buildRenewalUri(noMemo);
    expect(uri).toMatch(/^web\+stellar:pay/);
    expect(uri).not.toContain('memo=');
  });

  it('includes memo_type=text when memo provided', () => {
    expect(buildRenewalUri(params)).toContain('memo_type=text');
  });
});

// ---------------------------------------------------------------------------
// mapTrustlineStatus
// ---------------------------------------------------------------------------
describe('mapTrustlineStatus', () => {
  it('authorized returns authorized=true', () => {
    const result = mapTrustlineStatus('authorized');
    expect(result.authorized).toBe(true);
    expect(result.label).toBe('Authorized');
  });

  it('revoked returns authorized=false', () => {
    const result = mapTrustlineStatus('revoked');
    expect(result.authorized).toBe(false);
    expect(result.label).toBe('Revoked');
  });

  it('none returns authorized=false', () => {
    const result = mapTrustlineStatus('none');
    expect(result.authorized).toBe(false);
  });

  it('unknown status returns authorized=false', () => {
    const result = mapTrustlineStatus('unknown_status');
    expect(result.authorized).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// formatSseEvent
// ---------------------------------------------------------------------------
describe('formatSseEvent', () => {
  const event = {
    event_type: 'joined',
    member_id: 1,
    venue_id: 1,
    tx_hash: 'abc123txhash',
    created_at: new Date('2026-01-01T00:00:00Z'),
  };

  it('returns data: prefix string', () => {
    const result = formatSseEvent(event);
    expect(result).toMatch(/^data: /);
  });

  it('includes event_type in JSON', () => {
    const result = formatSseEvent(event);
    expect(result).toContain('"event_type":"joined"');
  });

  it('ends with double newline', () => {
    const result = formatSseEvent(event);
    expect(result).toMatch(/\n\n$/);
  });

  it('includes tx_hash in JSON', () => {
    const result = formatSseEvent(event);
    expect(result).toContain('"tx_hash":"abc123txhash"');
  });
});
