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

    const { areaId, categoryId } = await request.json()

    if (!areaId || !categoryId) {
      return NextResponse.json({ error: 'Area ID and Category ID are required' }, { status: 400 })
    }

    // Get area and category
    const area = await db.area.findUnique({
      where: { id: areaId }
    })

    const category = await db.category.findUnique({
      where: { id: categoryId }
    })

    if (!area || !category) {
      return NextResponse.json({ error: 'Area or Category not found' }, { status: 404 })
    }

    // Search for new businesses
    const newPlaces = await googlePlacesService.findNewBusinesses(area, category)

    return NextResponse.json({
      success: true,
      count: newPlaces.length,
      places: newPlaces
    })
  } catch (error) {
    console.error('Error searching Google Places:', error)
    return NextResponse.json(
      { error: 'Failed to search Google Places' },
      { status: 500 }
    )
  }
}