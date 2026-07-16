import { integer, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core';
import { members } from './members';
import { venues } from './venues';

export const renewals = pgTable('renewals', {
  id: serial('id').primaryKey(),
  memberId: integer('member_id')
    .notNull()
    .references(() => members.id),
  venueId: integer('venue_id')
    .notNull()
    .references(() => venues.id),
  amountUsdc: text('amount_usdc').notNull(),
  txHash: text('tx_hash').notNull(),
  renewedAt: timestamp('renewed_at').defaultNow().notNull(),
  newExpiresAt: timestamp('new_expires_at').notNull(),
});

export type Renewal = typeof renewals.$inferSelect;
export type NewRenewal = typeof renewals.$inferInsert;
