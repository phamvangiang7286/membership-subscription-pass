export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

import { desc } from 'drizzle-orm';
import { db } from '@/server/db/client';
import { horizonEvents } from '@/server/db/schema';

async function getRecentEvents() {
  return db.select().from(horizonEvents).orderBy(desc(horizonEvents.createdAt)).limit(10);
}

export async function GET(req: Request) {
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    start(controller) {
      // Send initial heartbeat
      controller.enqueue(encoder.encode(': heartbeat\n\n'));

      const interval = setInterval(async () => {
        try {
          const events = await getRecentEvents();
          const data = `data: ${JSON.stringify(events)}\n\n`;
          controller.enqueue(encoder.encode(data));
        } catch {
          // Ignore DB errors during streaming
        }
      }, 3000);

      req.signal.addEventListener('abort', () => {
        clearInterval(interval);
        try {
          controller.close();
        } catch {
          // already closed
        }
      });
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    },
  });
}
