import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { logError } from '@/lib/logger'

/**
 * GET /api/ready
 *
 * Readiness probe: runs a cheap query to confirm the database is reachable.
 * Point load balancers and deploy checks here, not liveness checks.
 *
 * @returns {200} { status: "ok" }
 * @returns {503} { status: "error" } - database connection failed (logged)
 */
export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`

    return NextResponse.json({ status: 'ok' }, { status: 200 })
  } catch (error) {
    logError(error instanceof Error ? error : new Error(String(error)), { context: 'ready' })
    return NextResponse.json({ status: 'error' }, { status: 503 })
  }
}
