/**
 * PassKey Demo Seed Script
 * Run: pnpm run seed
 */

import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from '../src/server/db/schema';

const DATABASE_URL =
  process.env.DRIZZLE_DATABASE_URL ??
  'postgresql://postgres:postgres@localhost:5432/stellar_agent_a';

const pool = new Pool({ connectionString: DATABASE_URL });
const db = drizzle(pool, { schema });

const now = new Date();
const daysFromNow = (n: number) => new Date(now.getTime() + n * 24 * 60 * 60 * 1000);

async function seed() {
  console.log('Seeding PassKey demo data...');

  // Clear existing data
  await db.delete(schema.horizonEvents);
  await db.delete(schema.renewals);
  await db.delete(schema.members);
  await db.delete(schema.venues);

  // ---------------------------------------------------------------------------
  // Venue 1: Chợ Bến Thành Co-Work (co-working, Ho Chi Minh City)
  // Owner: Nguyễn Thị Lan — market vendor turned membership business owner.
  // Renewal fee 15 USDC ≈ 375,000 ₫ VND.
  // ---------------------------------------------------------------------------
  const [codeAndCoffee] = await db
    .insert(schema.venues)
    .values({
      name: 'Bến Thành Co-Work',
      type: 'coworking',
      ownerName: 'Nguyễn Thị Lan',
      passAssetCode: 'LANPASS',
      renewalFeeUsdc: '15000000', // 15 USDC ≈ 375,000 ₫
      renewalDays: 30,
      totalMembers: 4,
    })
    .returning();

  // ---------------------------------------------------------------------------
  // Venue 2: FitZone Gym (gym, Jakarta)
  // Owner: Budi Santoso
  // ---------------------------------------------------------------------------
  const [fitZone] = await db
    .insert(schema.venues)
    .values({
      name: 'FitZone Gym',
      type: 'gym',
      ownerName: 'Budi Santoso',
      passAssetCode: 'GYPASS',
      renewalFeeUsdc: '10000000', // 10 USDC
      renewalDays: 30,
      totalMembers: 4,
    })
    .returning();

  // ---------------------------------------------------------------------------
  // Code & Coffee Members
  // ---------------------------------------------------------------------------

  // 1. Nguyễn Văn An — ACTIVE, 12 days left, authorized
  const [memberAn] = await db
    .insert(schema.members)
    .values({
      venueId: codeAndCoffee.id,
      name: 'Nguyễn Văn An',
      email: 'van.an@example.vn',
      stellarAddress: 'GBRP5IXHHU22OIDACQ5SBSEFVJBDKAHXRVTJJ3JMZKD2FHJ4K75PSWL',
      passBalance: '1',
      trustlineStatus: 'authorized',
      joinedAt: daysFromNow(-18),
      expiresAt: daysFromNow(12),
      status: 'active',
    })
    .returning();

  // 2. Phạm Thu Hà — ACTIVE, expires tomorrow (1 day), authorized, SEP-7 QR ready
  const [memberHa] = await db
    .insert(schema.members)
    .values({
      venueId: codeAndCoffee.id,
      name: 'Phạm Thu Hà',
      email: 'thu.ha@example.vn',
      stellarAddress: 'GCQHSV7CBKFJ5WT6GHZQEPKMVHQNWMOBKRN4KN6WUACLP4EHFGMQKXM',
      passBalance: '1',
      trustlineStatus: 'authorized',
      joinedAt: daysFromNow(-29),
      expiresAt: daysFromNow(1),
      status: 'active',
    })
    .returning();

  // 3. Lê Minh Đức — LAPSED (expired 5 days ago), trustline revoked, clawback executed
  const [memberDuc] = await db
    .insert(schema.members)
    .values({
      venueId: codeAndCoffee.id,
      name: 'Lê Minh Đức',
      email: 'minh.duc@example.vn',
      stellarAddress: 'GDTLMVUVHBLWRKNKZGWFX3KQFMXUHSJBHRLHVDAEWGKLBWBPECWHQTP',
      passBalance: '0',
      trustlineStatus: 'revoked',
      joinedAt: daysFromNow(-65),
      expiresAt: daysFromNow(-5),
      status: 'lapsed',
    })
    .returning();

  // 4. Trần Bảo Châu — ACTIVE (just joined via SSE), authorized, 30 days
  const [memberChau] = await db
    .insert(schema.members)
    .values({
      venueId: codeAndCoffee.id,
      name: 'Trần Bảo Châu',
      email: 'bao.chau@example.vn',
      stellarAddress: 'GCWMHQDGSTC4MZBTQDKNLQEYHIMX7YQXBQVJRVMKRXPJFLMFAJX5EIVQ',
      passBalance: '1',
      trustlineStatus: 'authorized',
      joinedAt: daysFromNow(-1),
      expiresAt: daysFromNow(30),
      status: 'active',
    })
    .returning();

  // ---------------------------------------------------------------------------
  // FitZone Gym Members
  // ---------------------------------------------------------------------------

  const [memberBudi] = await db
    .insert(schema.members)
    .values({
      venueId: fitZone.id,
      name: 'Siti Rahayu',
      email: 'siti.rahayu@example.id',
      stellarAddress: 'GBQHKNTYKR77YUBKUQCVPSBHWLXVLHVUDSV2P4ZJXQKNCJV7MIQXKNXZ',
      passBalance: '1',
      trustlineStatus: 'authorized',
      joinedAt: daysFromNow(-10),
      expiresAt: daysFromNow(20),
      status: 'active',
    })
    .returning();

  const [memberAgus] = await db
    .insert(schema.members)
    .values({
      venueId: fitZone.id,
      name: 'Agus Santoso',
      email: 'agus.santoso@example.id',
      stellarAddress: 'GDJJPFP3LU7AVBXHCIFK2HWJMJKR6XVRBQ44GEB7EYWVHGEJFBRXY62F',
      passBalance: '1',
      trustlineStatus: 'authorized',
      joinedAt: daysFromNow(-25),
      expiresAt: daysFromNow(5),
      status: 'active',
    })
    .returning();

  const [memberDewi] = await db
    .insert(schema.members)
    .values({
      venueId: fitZone.id,
      name: 'Dewi Kurniawati',
      email: 'dewi.k@example.id',
      stellarAddress: 'GCMBPKF7NQLBHM3X6P46MKQK5HUWQ5NHQN4YUVRGSBMXNF7IYGWUOBNQ',
      passBalance: '0',
      trustlineStatus: 'revoked',
      joinedAt: daysFromNow(-60),
      expiresAt: daysFromNow(-10),
      status: 'lapsed',
    })
    .returning();

  await db.insert(schema.members).values({
    venueId: fitZone.id,
    name: 'Reza Firmansyah',
    email: 'reza.f@example.id',
    stellarAddress: 'GBKHNHTZJ6HXPVUXH7THKSTJMQXPVAQZNQ5FPJGV3HFR6FZUQ3P6YBLQ',
    passBalance: '0',
    trustlineStatus: 'none',
    joinedAt: daysFromNow(-1),
    expiresAt: null,
    status: 'pending',
  });

  // ---------------------------------------------------------------------------
  // Renewals
  // ---------------------------------------------------------------------------
  await db.insert(schema.renewals).values([
    {
      memberId: memberAn.id,
      venueId: codeAndCoffee.id,
      amountUsdc: '15000000',
      txHash: 'tx_an_renewal_001abc123def456789012345678901234567890123456789012345678',
      renewedAt: daysFromNow(-18),
      newExpiresAt: daysFromNow(12),
    },
    {
      memberId: memberHa.id,
      venueId: codeAndCoffee.id,
      amountUsdc: '15000000',
      txHash: 'tx_ha_renewal_001abc123def456789012345678901234567890123456789012345678',
      renewedAt: daysFromNow(-29),
      newExpiresAt: daysFromNow(1),
    },
    {
      memberId: memberBudi.id,
      venueId: fitZone.id,
      amountUsdc: '10000000',
      txHash: 'tx_siti_renewal_001abc123def456789012345678901234567890123456789012345',
      renewedAt: daysFromNow(-10),
      newExpiresAt: daysFromNow(20),
    },
  ]);

  // ---------------------------------------------------------------------------
  // Horizon Events
  // ---------------------------------------------------------------------------
  await db.insert(schema.horizonEvents).values([
    {
      venueId: codeAndCoffee.id,
      memberId: memberChau.id,
      eventType: 'joined',
      txHash: 'tx_chau_join_001abc123def456789012345678901234567890123456789012345678',
      createdAt: daysFromNow(-1),
    },
    {
      venueId: codeAndCoffee.id,
      memberId: memberHa.id,
      eventType: 'renewed',
      txHash: 'tx_ha_renew_001abc123def456789012345678901234567890123456789012345678',
      createdAt: daysFromNow(-29),
    },
    {
      venueId: codeAndCoffee.id,
      memberId: memberDuc.id,
      eventType: 'lapsed',
      txHash: 'tx_duc_lapsed_001abc123def456789012345678901234567890123456789012345678',
      createdAt: daysFromNow(-5),
    },
    {
      venueId: codeAndCoffee.id,
      memberId: memberDuc.id,
      eventType: 'clawback',
      txHash: 'tx_duc_clawback_001abc123def45678901234567890123456789012345678901234567',
      createdAt: daysFromNow(-4),
    },
    {
      venueId: fitZone.id,
      memberId: memberAgus.id,
      eventType: 'joined',
      txHash: 'tx_agus_join_001abc123def456789012345678901234567890123456789012345678',
      createdAt: daysFromNow(-25),
    },
    {
      venueId: fitZone.id,
      memberId: memberDewi.id,
      eventType: 'lapsed',
      txHash: 'tx_dewi_lapsed_001abc123def456789012345678901234567890123456789012345678',
      createdAt: daysFromNow(-10),
    },
  ]);

  console.log('Seed complete!');
  console.log(`  Venues: Bến Thành Co-Work (#${codeAndCoffee.id}), FitZone Gym (#${fitZone.id})`);
  console.log('  Members: 8 total (4 per venue)');
  console.log('  Events: 6 horizon events');

  await pool.end();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
