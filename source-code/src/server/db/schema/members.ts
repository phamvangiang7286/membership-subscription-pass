import { integer, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core';
import { venues } from './venues';

export const members = pgTable('members', {
  id: serial('id').primaryKey(),
  venueId: integer('venue_id')
    .notNull()
    .references(() => venues.id),
  name: text('name').notNull(),
  email: text('email').notNull(),
  stellarAddress: text('stellar_address').notNull(),
  passBalance: text('pass_balance').default('0').notNull(),
  trustlineStatus: text('trustline_status').default('none').notNull(), // authorized | revoked | none
  joinedAt: timestamp('joined_at').defaultNow().notNull(),
  expiresAt: timestamp('expires_at'),
  status: text('status').default('pending').notNull(), // active | lapsed | pending
});

export type Member = typeof members.$inferSelect;
export type NewMember = typeof members.$inferInsert;
