'use client';

import { ArrowRight, BadgeCheck } from 'lucide-react';
import Link from 'next/link';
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
  createdAt: string;
}

function usdcToHuman(bigintStr: string): string {
  const n = BigInt(bigintStr);
  const whole = n / 1_000_000n;
  const frac = n % 1_000_000n;
  const fracStr = frac.toString().padStart(6, '0').slice(0, 2);
  return `${whole}.${fracStr}`;
}

function venueTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    coworking: 'Co-Working Space',
    gym: 'Gym',
    club: 'Club',
    creator: 'Creator Studio',
  };
  return labels[type] ?? type;
}

function venueTypeColor(type: string): string {
  const colors: Record<string, string> = {
    coworking: 'bg-blue-100 text-blue-700',
    gym: 'bg-orange-100 text-orange-700',
    club: 'bg-pink-100 text-pink-700',
    creator: 'bg-green-100 text-green-700',
  };
  return colors[type] ?? 'bg-gray-100 text-gray-700';
}

export default function DashboardPage() {
  const [venues, setVenues] = useState<Venue[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/venues')
      .then((res) => res.json())
      .then((json) => {
        if (!json.ok) throw new Error(json.error?.message ?? 'Failed to load');
        setVenues(json.data);
      })
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center gap-4">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-blue-600 hover:text-blue-700 text-sm font-medium"
        >
          <BadgeCheck className="h-4 w-4" /> Pintu
        </Link>
        <h1 className="text-xl font-bold text-gray-900">Venue Dashboard</h1>
        <Link href="/events" className="ml-auto text-sm text-blue-600 hover:underline">
          Live Feed
        </Link>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-8">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Membership Venues</h2>
          <p className="text-gray-500 mt-1 font-serif">
            Manage on-chain membership passes for gyms, clubs, and co-working spaces
          </p>
        </div>

        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[1, 2].map((i) => (
              <div
                key={i}
                className="bg-white rounded-2xl border border-gray-200 p-6 animate-pulse"
              >
                <div className="h-4 bg-gray-200 rounded w-1/3 mb-3" />
                <div className="h-6 bg-gray-200 rounded w-2/3 mb-4" />
                <div className="h-3 bg-gray-200 rounded w-full mb-2" />
                <div className="h-3 bg-gray-200 rounded w-3/4" />
              </div>
            ))}
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl">
            Error: {error}
          </div>
        )}

        {!loading && !error && venues.length === 0 && (
          <div className="text-center py-16 text-gray-500">
            <p className="text-lg">No venues yet.</p>
            <p className="text-sm mt-2">Run the seed script to add demo data.</p>
          </div>
        )}

        {/* Card Grid — membership card grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {venues.map((venue) => (
            <Link
              key={venue.id}
              href={`/venues/${venue.id}`}
              className="group bg-white rounded-2xl border border-gray-200 p-6 hover:shadow-lg hover:border-blue-200 transition-all"
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <span
                    className={`text-xs font-medium px-2.5 py-1 rounded-full ${venueTypeColor(venue.type)}`}
                  >
                    {venueTypeLabel(venue.type)}
                  </span>
                </div>
                <div className="text-right">
                  <div className="text-sm text-gray-400">Pass Asset</div>
                  <div className="font-mono font-bold text-blue-700">{venue.passAssetCode}</div>
                </div>
              </div>

              <h3 className="text-xl font-bold text-gray-900 mb-1 group-hover:text-blue-700 transition-colors">
                {venue.name}
              </h3>
              <p className="text-sm text-gray-500 mb-4">Owner: {venue.ownerName}</p>

              <div className="flex items-center gap-4 pt-4 border-t border-gray-100">
                <div className="text-center">
                  <div className="text-lg font-bold text-gray-900">{venue.totalMembers}</div>
                  <div className="text-xs text-gray-400">Members</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold text-blue-600">
                    ${usdcToHuman(venue.renewalFeeUsdc)}
                  </div>
                  <div className="text-xs text-gray-400">Renewal USDC</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold text-gray-900">{venue.renewalDays}</div>
                  <div className="text-xs text-gray-400">Days/Pass</div>
                </div>
                <div className="ml-auto">
                  <span className="inline-flex items-center gap-1 text-blue-600 text-sm font-medium group-hover:underline">
                    View members <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
