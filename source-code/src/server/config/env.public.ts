import { z } from 'zod';

const publicEnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  NEXT_PUBLIC_STELLAR_NETWORK: z.string().default('testnet'),
  NEXT_PUBLIC_HORIZON_URL: z.string().default('https://horizon-testnet.stellar.org'),
  NEXT_PUBLIC_APP_URL: z.string().url().default('http://localhost:3001'),
});

const parsed = publicEnvSchema.safeParse({
  NODE_ENV: process.env.NODE_ENV,
  NEXT_PUBLIC_STELLAR_NETWORK: process.env.NEXT_PUBLIC_STELLAR_NETWORK,
  NEXT_PUBLIC_HORIZON_URL: process.env.NEXT_PUBLIC_HORIZON_URL,
  NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
});

if (!parsed.success) {
  throw new Error('Invalid public environment variables');
}

export const publicEnv = parsed.data;
export type PublicEnv = typeof publicEnv;
