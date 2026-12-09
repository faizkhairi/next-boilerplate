import { NextResponse } from 'next/server'

/**
 * GET /api/health
 *
 * Liveness probe: answers 200 while the process is serving requests.
 * It never touches the database, so a database outage cannot make an
 * orchestrator restart a healthy process. Use /api/ready for dependency checks.
 *
 * @returns {200} { status: "ok" }
 */
export async function GET() {
  return NextResponse.json({ status: 'ok' }, { status: 200 })
}
