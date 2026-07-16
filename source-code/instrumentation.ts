/**
 * Next.js instrumentation hook — runs once when the server process starts.
 * Reserved for background jobs (membership expiry sweeper, Horizon poller).
 * No background workers are registered in the demo build.
 */
export async function register() {
  // Intentionally empty for the demo deployment.
}
