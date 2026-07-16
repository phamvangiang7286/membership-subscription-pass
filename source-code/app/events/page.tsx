'use client';

import { BadgeCheck } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

interface HorizonEvent {
  id: number;
  venueId: number | null;
  memberId: number | null;
  eventType: string;
  txHash: string;
  createdAt: string;
}

function EventTypeBadge({ type }: { type: string }) {
  const styles: Record<string, string> = {
    joined: 'bg-green-100 text-green-700',
    renewed: 'bg-blue-100 text-blue-700',
    lapsed: 'bg-orange-100 text-orange-700',
    clawback: 'bg-red-100 text-red-700',
  };
  return (
    <span
      className={`text-xs font-bold px-2.5 py-1 rounded-full uppercase ${styles[type] ?? 'bg-gray-100 text-gray-700'}`}
    >
      {type}
    </span>
  );
}

export default function EventsPage() {
  const [events, setEvents] = useState<HorizonEvent[]>([]);
  const [connected, setConnected] = useState(false);
  const [liveEvents, setLiveEvents] = useState<HorizonEvent[]>([]);
  const esRef = useRef<EventSource | null>(null);

  // Load initial events
  useEffect(() => {
    fetch('/api/events')
      .then((r) => r.json())
      .then((json) => {
        if (json.ok) setEvents(json.data);
      });
  }, []);

  // SSE live feed
  useEffect(() => {
    const es = new EventSource('/api/events/stream');
    esRef.current = es;

    es.addEventListener('message', (e) => {
      try {
        const data: HorizonEvent[] = JSON.parse(e.data);
        setLiveEvents(data.slice(0, 5));
        setConnected(true);
      } catch {
        // ignore parse errors
      }
    });

    es.addEventListener('error', () => {
      setConnected(false);
    });

    return () => {
      es.close();
    };
  }, []);

  const displayEvents = liveEvents.length > 0 ? liveEvents : events;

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
        <h1 className="text-xl font-bold text-gray-900">Live Event Feed</h1>
        <div className="ml-auto flex items-center gap-2">
          <div
            className={`w-2 h-2 rounded-full ${connected ? 'bg-green-500 animate-pulse' : 'bg-gray-300'}`}
          />
          <span className="text-xs text-gray-500">{connected ? 'Live' : 'Connecting...'}</span>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Horizon Event Stream</h2>
          <p className="text-gray-500 mt-1 font-serif">
            Real-time on-chain membership events: joins, renewals, lapses, and clawbacks
          </p>
        </div>

        {/* Live feed indicator */}
        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 mb-6 flex items-center gap-3">
          <div
            className={`w-3 h-3 rounded-full flex-shrink-0 ${connected ? 'bg-green-500 animate-pulse' : 'bg-gray-300'}`}
          />
          <div>
            <div className="font-semibold text-blue-800 text-sm">
              {connected ? 'SSE Stream Active' : 'Connecting to SSE stream...'}
            </div>
            <div className="text-xs text-blue-600">
              Polling Horizon every 3 seconds for new membership events
            </div>
          </div>
        </div>

        {/* Events list */}
        {displayEvents.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <p className="text-lg">No events yet.</p>
            <p className="text-sm mt-2">Run the seed script to populate demo events.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {displayEvents.map((event) => (
              <div
                key={event.id}
                className="bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-4 hover:shadow-sm transition-shadow"
              >
                <EventTypeBadge type={event.eventType} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-semibold text-gray-900 capitalize">
                      {event.eventType} event
                    </span>
                    {event.venueId && (
                      <span className="text-xs text-gray-400">Venue #{event.venueId}</span>
                    )}
                    {event.memberId && (
                      <Link
                        href={`/members/${event.memberId}`}
                        className="text-xs text-blue-600 hover:underline"
                      >
                        Member #{event.memberId}
                      </Link>
                    )}
                  </div>
                  <div className="font-mono text-xs text-gray-400 truncate">tx: {event.txHash}</div>
                </div>
                <div className="text-xs text-gray-400 flex-shrink-0">
                  {new Date(event.createdAt).toLocaleString('vi-VN')}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
