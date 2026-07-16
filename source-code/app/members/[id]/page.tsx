'use client';

import { ArrowLeft, QrCode, ShieldX } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { RenewalQr } from '@/ui/components/renewal-qr';

interface Member {
  id: number;
  venueId: number;
  name: string;
  email: string;
  stellarAddress: string;
  passBalance: string;
  trustlineStatus: string;
  joinedAt: string;
  expiresAt: string | null;
  status: string;
}

interface QrData {
  uri: string;
  memberId: number;
  venueName: string;
  amount: string;
  memo: string;
}

function daysRemaining(expiresAt: string | null): number {
  if (!expiresAt) return -999;
  const diffMs = new Date(expiresAt).getTime() - Date.now();
  return Math.floor(diffMs / (1000 * 60 * 60 * 24));
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    active: 'bg-green-100 text-green-700',
    lapsed: 'bg-red-100 text-red-700',
    pending: 'bg-yellow-100 text-yellow-700',
  };
  return (
    <span
      className={`text-sm font-bold px-3 py-1.5 rounded-full uppercase tracking-wide ${styles[status] ?? 'bg-gray-100 text-gray-700'}`}
    >
      {status}
    </span>
  );
}

export default function MemberDetailPage() {
  const params = useParams();
  const id = params?.id as string;

  const [member, setMember] = useState<Member | null>(null);
  const [qrData, setQrData] = useState<QrData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    Promise.all([
      fetch(`/api/members/${id}`).then((r) => r.json()),
      fetch(`/api/members/${id}/renewal-qr`).then((r) => r.json()),
    ])
      .then(([mJson, qJson]) => {
        if (mJson.ok) setMember(mJson.data);
        if (qJson.ok) setQrData(qJson.data);
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-400">Loading member...</div>
      </main>
    );
  }

  if (!member) {
    return (
      <main className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-red-500">Member not found</div>
      </main>
    );
  }

  const days = daysRemaining(member.expiresAt);
  const isExpired = days < 0;
  const isClawbackEligible = member.status === 'lapsed' && member.trustlineStatus === 'revoked';

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center gap-4">
        <Link
          href={`/venues/${member.venueId}`}
          className="inline-flex items-center gap-1.5 text-blue-600 hover:text-blue-700 text-sm font-medium"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Venue
        </Link>
        <h1 className="text-xl font-bold text-gray-900">Member Pass</h1>
      </div>

      <div className="max-w-2xl mx-auto px-6 py-8">
        {/* Member card */}
        <div className="bg-white rounded-2xl border border-gray-200 p-8 mb-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">{member.name}</h2>
              <p className="text-gray-500">{member.email}</p>
            </div>
            <StatusBadge status={member.status} />
          </div>

          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-gray-50 rounded-xl p-4">
              <div className="text-xs text-gray-400 uppercase tracking-wide mb-1">Trustline</div>
              <div
                className={`font-semibold ${member.trustlineStatus === 'authorized' ? 'text-blue-600' : member.trustlineStatus === 'revoked' ? 'text-red-600' : 'text-gray-500'}`}
              >
                {member.trustlineStatus === 'authorized'
                  ? 'Authorized'
                  : member.trustlineStatus === 'revoked'
                    ? 'Revoked'
                    : 'No Trustline'}
              </div>
            </div>
            <div className="bg-gray-50 rounded-xl p-4">
              <div className="text-xs text-gray-400 uppercase tracking-wide mb-1">Pass Balance</div>
              <div className="font-bold text-gray-900">{member.passBalance}</div>
            </div>
            <div className="bg-gray-50 rounded-xl p-4">
              <div className="text-xs text-gray-400 uppercase tracking-wide mb-1">Joined</div>
              <div className="font-semibold text-gray-900">
                {new Date(member.joinedAt).toLocaleDateString('vi-VN')}
              </div>
            </div>
            <div className="bg-gray-50 rounded-xl p-4">
              <div className="text-xs text-gray-400 uppercase tracking-wide mb-1">Pass Expiry</div>
              <div
                className={`font-semibold ${isExpired ? 'text-red-600' : days <= 3 ? 'text-orange-600' : 'text-green-600'}`}
              >
                {member.expiresAt
                  ? isExpired
                    ? `Expired ${Math.abs(days)}d ago`
                    : days === 0
                      ? 'Expires today'
                      : `${days} days left`
                  : 'No expiry set'}
              </div>
            </div>
          </div>

          {/* Stellar address */}
          <div className="bg-blue-50 rounded-xl p-4 mb-4">
            <div className="text-xs text-gray-400 uppercase tracking-wide mb-1">
              Stellar Address
            </div>
            <div className="font-mono text-xs text-blue-700 break-all">{member.stellarAddress}</div>
          </div>

          {/* Clawback warning — wow moment */}
          {isClawbackEligible && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4">
              <div className="flex items-center gap-2 font-semibold text-red-700 mb-1">
                <ShieldX className="h-4 w-4" /> Pass Clawed Back — Access LAPSED
              </div>
              <p className="text-sm text-red-600">
                This member&apos;s trustline was revoked and the membership pass clawed back
                on-chain by the issuer. The access badge flipped from ACTIVE to LAPSED instantly —
                status is verifiable on Stellar.
              </p>
            </div>
          )}
        </div>

        {/* Renewal QR */}
        {qrData && (
          <div className="bg-white rounded-2xl border border-blue-100 p-8 text-center">
            <h3 className="inline-flex items-center justify-center gap-2 text-lg font-bold text-gray-900 mb-2">
              <QrCode className="h-5 w-5 text-blue-600" /> SEP-7 Renewal QR Code
            </h3>
            <p className="text-sm text-gray-500 mb-6 font-serif">
              Scan with a Stellar wallet to renew your membership pass for ${qrData.amount} USDC
            </p>
            <RenewalQr uri={qrData.uri} />
            <div className="mt-4 text-xs text-gray-400 font-mono">{qrData.memo}</div>
            <p className="text-sm text-gray-500 mt-2">Venue: {qrData.venueName}</p>
          </div>
        )}
      </div>
    </main>
  );
}
