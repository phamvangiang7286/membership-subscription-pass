import { integer, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core';

export const horizonEvents = pgTable('horizon_events', {
  id: serial('id').primaryKey(),
  venueId: integer('venue_id'),
  memberId: integer('member_id'),
  eventType: text('event_type').notNull(), // joined | renewed | lapsed | clawback
  txHash: text('tx_hash').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export type HorizonEvent = typeof horizonEvents.$inferSelect;
export type NewHorizonEvent = typeof horizonEvents.$inferInsert;
