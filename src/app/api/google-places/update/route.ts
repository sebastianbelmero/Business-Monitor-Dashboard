import { NextRequest, NextResponse } from 'next/server'
import { googlePlacesService } from '@/lib/google-places'
import { db } from '@/lib/db'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { businessIds } = await request.json()

    if (!businessIds || !Array.isArray(businessIds)) {
      return NextResponse.json({ error: 'Business IDs are required' }, { status: 400 })
    }

    const updatedBusinesses = []
    const errors = []

    // Update each business
    for (const businessId of businessIds) {
      try {
        const business = await googlePlacesService.updateBusinessData(businessId)
        updatedBusinesses.push(business)
      } catch (error) {
        console.error(`Error updating business ${businessId}:`, error)
        errors.push({
          businessId,
          error: error instanceof Error ? error.message : 'Unknown error'
        })
      }
    }

    return NextResponse.json({
      success: true,
      updated: updatedBusinesses.length,
      errors: errors.length,
      businesses: updatedBusinesses,
      errors: errors
    })
  } catch (error) {
    console.error('Error updating businesses:', error)
    return NextResponse.json(
      { error: 'Failed to update businesses' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get all businesses that haven't been updated in the last 24 hours
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000)

    const businesses = await db.business.findMany({
      where: {
        lastUpdated: {
          lt: oneDayAgo
        }
      },
      select: {
        id: true,
        name: true,
        lastUpdated: true
      }
    })

    return NextResponse.json({
      success: true,
      count: businesses.length,
      businesses: businesses
    })
  } catch (error) {
    console.error('Error getting businesses to update:', error)
    return NextResponse.json(
      { error: 'Failed to get businesses' },
      { status: 500 }
    )
  }
}