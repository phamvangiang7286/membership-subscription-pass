'use client';

import { ArrowLeft, ArrowRight, ShieldX } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';

interface Venue {
  id: number;
  name: string;
  type: string;
  ownerName: string;
  passAssetCode: string;
  renewalFeeUsdc: string;
  renewalDays: number;
  totalMembers: number;
}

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
      className={`text-xs font-bold px-2.5 py-1 rounded-full uppercase tracking-wide ${styles[status] ?? 'bg-gray-100 text-gray-700'}`}
    >
      {status}
    </span>
  );
}

function TrustlineBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    authorized: 'bg-blue-100 text-blue-700',
    revoked: 'bg-red-100 text-red-700',
    none: 'bg-gray-100 text-gray-500',
  };
  const labels: Record<string, string> = {
    authorized: 'Authorized',
    revoked: 'Revoked',
    none: 'No Trustline',
  };
  return (
    <span
      className={`text-xs font-medium px-2.5 py-1 rounded-full ${styles[status] ?? 'bg-gray-100 text-gray-500'}`}
    >
      {labels[status] ?? status}
    </span>
  );
}

export default function VenueDetailPage() {
  const params = useParams();
  const id = params?.id as string;

  const [venue, setVenue] = useState<Venue | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    Promise.all([
      fetch(`/api/venues/${id}`).then((r) => r.json()),
      fetch(`/api/venues/${id}/members`).then((r) => r.json()),
    ])
      .then(([vJson, mJson]) => {
        if (vJson.ok) setVenue(vJson.data);
        if (mJson.ok) setMembers(mJson.data);
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-400">Loading venue...</div>
      </main>
    );
  }

  if (!venue) {
    return (
      <main className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-red-500">Venue not found</div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center gap-4">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-blue-600 hover:text-blue-700 text-sm font-medium"
        >
          <ArrowLeft className="h-4 w-4" /> Dashboard
        </Link>
        <h1 className="text-xl font-bold text-gray-900">{venue.name}</h1>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-8">
        {/* Venue info card */}
        <div className="bg-white rounded-2xl border border-blue-100 p-6 mb-8 flex flex-wrap gap-6">
          <div>
            <div className="text-xs text-gray-400 uppercase tracking-wide mb-1">Owner</div>
            <div className="font-semibold text-gray-900">{venue.ownerName}</div>
          </div>
          <div>
            <div className="text-xs text-gray-400 uppercase tracking-wide mb-1">Pass Asset</div>
            <div className="font-mono font-bold text-blue-700">{venue.passAssetCode}</div>
          </div>
          <div>
            <div className="text-xs text-gray-400 uppercase tracking-wide mb-1">Type</div>
            <div className="font-semibold text-gray-900 capitalize">{venue.type}</div>
          </div>
          <div>
            <div className="text-xs text-gray-400 uppercase tracking-wide mb-1">Total Members</div>
            <div className="font-bold text-2xl text-blue-700">{venue.totalMembers}</div>
          </div>
        </div>

        {/* Members grid */}
        <div className="mb-4">
          <h2 className="text-lg font-bold text-gray-900">Members ({members.length})</h2>
        </div>

        {members.length === 0 && (
          <div className="text-center py-12 text-gray-400">No members yet.</div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {members.map((member) => {
            const days = daysRemaining(member.expiresAt);
            const isExpired = days < 0;
            return (
              <Link
                key={member.id}
                href={`/members/${member.id}`}
                className="group bg-white rounded-2xl border border-gray-200 p-5 hover:shadow-md hover:border-blue-200 transition-all"
              >
                <div className="flex items-center justify-between mb-3">
                  <StatusBadge status={member.status} />
                  <TrustlineBadge status={member.trustlineStatus} />
                </div>
                <div className="font-bold text-gray-900 mb-1 group-hover:text-blue-700">
                  {member.name}
                </div>
                <div className="text-xs text-gray-400 mb-3 truncate">{member.email}</div>
                {member.expiresAt && (
                  <div
                    className={`text-sm font-medium ${isExpired ? 'text-red-600' : days <= 3 ? 'text-orange-600' : 'text-green-600'}`}
                  >
                    {isExpired
                      ? `Expired ${Math.abs(days)} day${Math.abs(days) !== 1 ? 's' : ''} ago`
                      : days === 0
                        ? 'Expires today'
                        : `${days} day${days !== 1 ? 's' : ''} remaining`}
                  </div>
                )}
                {member.status === 'lapsed' && member.trustlineStatus === 'revoked' && (
                  <div className="mt-2 inline-flex items-center gap-1 text-xs text-red-600 font-semibold">
                    <ShieldX className="h-3.5 w-3.5" /> Pass clawed back
                  </div>
                )}
                <div className="mt-3 inline-flex items-center gap-1 text-xs text-blue-600 group-hover:underline">
                  View pass &amp; QR <ArrowRight className="h-3.5 w-3.5" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </main>
  );
}
