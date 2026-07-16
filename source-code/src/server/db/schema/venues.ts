import { integer, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core';

export const venues = pgTable('venues', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  type: text('type').notNull(), // gym | coworking | club | creator
  ownerName: text('owner_name').notNull(),
  passAssetCode: text('pass_asset_code').notNull(),
  renewalFeeUsdc: text('renewal_fee_usdc').notNull(), // bigint string, 6 decimals
  renewalDays: integer('renewal_days').notNull(),
  totalMembers: integer('total_members').default(0).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export type Venue = typeof venues.$inferSelect;
export type NewVenue = typeof venues.$inferInsert;
