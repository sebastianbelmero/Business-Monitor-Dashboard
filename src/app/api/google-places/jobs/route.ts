import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get import jobs for the user (or all if admin)
    const jobs = await db.post.findMany({
      where: {
        title: {
          startsWith: 'Import Job:'
        }
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: 20
    })

    // Transform to job format (this is a mock implementation)
    const transformedJobs = jobs.map(job => ({
      id: job.id,
      status: job.published ? 'completed' : 'pending',
      area: 'Unknown',
      category: 'Unknown',
      total: 0,
      processed: 0,
      progress: job.published ? 100 : 0,
      startedAt: job.createdAt.toISOString(),
      completedAt: job.updatedAt.toISOString()
    }))

    return NextResponse.json(transformedJobs)
  } catch (error) {
    console.error('Error fetching import jobs:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
